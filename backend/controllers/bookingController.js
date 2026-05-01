const Booking = require('../models/Booking');
const Show    = require('../models/Show');
const SeatHold = require('../models/SeatHold');
const QRCode  = require('qrcode');
const sendEmail = require('../utils/sendEmail');
const { parseShowDateTime, isShowExpired } = require('../utils/showUtils');

// ─── Online Booking ────────────────────────────────────────────────────────────

const createBooking = async (req, res) => {
  const { showId, seats, total_price, food_items } = req.body;

  try {
    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ message: 'Show not found' });

    // ✋ Prevent booking if show has already started
    if (isShowExpired(show.date, show.start_time)) {
      return res.status(400).json({
        message: 'Booking closed. This show has already started or ended.'
      });
    }

    // Check if seats are already booked
    const alreadyBooked = seats.some(seat => show.booked_seats.includes(seat));
    if (alreadyBooked) {
      return res.status(400).json({ message: 'One or more seats are already booked' });
    }

    // Check if seats are currently held by ANOTHER user
    const existingHolds = await SeatHold.find({ show: showId, seat: { $in: seats } });
    const heldByOthers = existingHolds.some(hold => hold.user.toString() !== req.user._id.toString());
    if (heldByOthers) {
      return res.status(400).json({ message: 'One or more seats are currently held by another user' });
    }

    const booking = new Booking({
      user: req.user._id,
      show: showId,
      seats,
      total_price,
      food_items,
      payment_status: 'completed',
      booking_type: 'online',
    });

    show.booked_seats.push(...seats);
    await show.save();

    const qrText = `CineTick Ticket\nBooking ID: ${booking._id}\nSeats: ${seats.join(', ')}\nTotal: Rs.${total_price}\nName: ${req.user.name}`;
    booking.qr_code = await QRCode.toDataURL(qrText);
    await booking.save();

    // Remove the seat holds since the booking is successful
    await SeatHold.deleteMany({ show: showId, seat: { $in: seats } });

    if (req.user?.email) {
      await sendEmail({
        email: req.user.email,
        subject: 'Your CineTick Booking Confirmation!',
        message: `Hello ${req.user.name},\n\nYour tickets have been confirmed!\nSeats: ${seats.join(', ')}\nTotal Paid: Rs.${total_price}.\n\nBooking ID: ${booking._id}`,
        bookingId: booking._id,
      });
    }

    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'screen', populate: { path: 'theatre' } }] })
      .populate('food_items.item');

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── Counter Booking (walk-in at theatre) ─────────────────────────────────────

const createCounterBooking = async (req, res) => {
  const { showId, seats, total_price, customerName, customerPhone } = req.body;

  try {
    const show = await Show.findById(showId)
      .populate('movie')
      .populate({ path: 'screen', populate: { path: 'theatre' } });

    if (!show) return res.status(404).json({ message: 'Show not found' });

    // Counter bookings are still allowed during the show (helpful for staff editing),
    // but we stop once the show date is in the PAST (prior day).
    const showDate = new Date(show.date);
    showDate.setHours(23, 59, 59, 999);
    if (showDate < new Date()) {
      return res.status(400).json({ message: 'Cannot book for a past show.' });
    }

    const alreadyBooked = seats.some(seat => show.booked_seats.includes(seat));
    if (alreadyBooked) {
      return res.status(400).json({ message: 'One or more seats are already booked' });
    }

    const booking = new Booking({
      user: req.user._id,   // Theatre admin who issued the ticket
      show: showId,
      seats,
      total_price,
      payment_status: 'completed',
      booking_type: 'counter',
      customer_name:  customerName,
      customer_phone: customerPhone,
    });

    show.booked_seats.push(...seats);
    await show.save();

    // Generate QR with customer info
    const qrText = [
      'CineTick Counter Ticket',
      `Customer: ${customerName}`,
      `Movie: ${show.movie?.title}`,
      `Seats: ${seats.join(', ')}`,
      `Date: ${new Date(show.date).toLocaleDateString('en-IN')} ${show.start_time}`,
      `Theatre: ${show.screen?.theatre?.name}`,
      `Total: Rs.${total_price}`,
      `Booking ID: ${booking._id}`,
    ].join('\n');

    booking.qr_code = await QRCode.toDataURL(qrText);
    await booking.save();

    const populatedBooking = await Booking.findById(booking._id)
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'screen', populate: { path: 'theatre' } }] });

    res.status(201).json(populatedBooking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── Getters ──────────────────────────────────────────────────────────────────

const getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id, booking_type: { $ne: 'counter' } })
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'screen', populate: { path: 'theatre' } }] })
      .populate('food_items.item')
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'screen', populate: { path: 'theatre' } }] })
      .populate('user', 'name email')
      .populate('food_items.item');
    if (!booking) return res.status(404).json({ message: 'Booking not found' });
    res.json(booking);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: 'Booking not found' });

    if (booking.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to cancel this booking' });
    }
    if (booking.payment_status === 'cancelled') {
      return res.status(400).json({ message: 'Booking already cancelled' });
    }

    const show = await Show.findById(booking.show);
    if (show) {
      show.booked_seats = show.booked_seats.filter(s => !booking.seats.includes(s));
      await show.save();
    }

    booking.payment_status = 'cancelled';
    await booking.save();

    res.json({ message: 'Booking cancelled successfully', booking });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const holdSeats = async (req, res) => {
  const { showId, seats } = req.body;
  try {
    const show = await Show.findById(showId);
    if (!show) return res.status(404).json({ message: 'Show not found' });

    // Ensure they aren't already booked
    const alreadyBooked = seats.some(seat => show.booked_seats.includes(seat));
    if (alreadyBooked) {
      return res.status(400).json({ message: 'Seats are already booked' });
    }

    // Check for existing holds
    const existingHolds = await SeatHold.find({ show: showId, seat: { $in: seats } });
    const heldByOthers = existingHolds.some(hold => hold.user.toString() !== req.user._id.toString());
    
    if (heldByOthers) {
      return res.status(400).json({ message: 'Seats are currently held by another user' });
    }

    // Refresh or create holds for this user
    await SeatHold.deleteMany({ show: showId, seat: { $in: seats }, user: req.user._id });
    
    const holdsToCreate = seats.map(seat => ({
      show: showId,
      seat: seat,
      user: req.user._id,
    }));
    await SeatHold.insertMany(holdsToCreate);

    res.json({ message: 'Seats held successfully for 5 minutes' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  createBooking,
  createCounterBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  holdSeats,
};
