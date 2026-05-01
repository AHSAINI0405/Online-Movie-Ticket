const Theatre = require('../models/Theatre');
const Screen  = require('../models/Screen');
const Show    = require('../models/Show');
const Booking = require('../models/Booking');
const User    = require('../models/User');
const { parseShowDateTime, isShowExpired } = require('../utils/showUtils');

// ─── Theatre CRUD ─────────────────────────────────────────────────────────────

const addTheatre = async (req, res) => {
  try {
    const theatre = new Theatre({ ...req.body, owner: req.user._id });
    const createdTheatre = await theatre.save();
    res.status(201).json(createdTheatre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Admin creates a theatre AND sets up the owner account in one step.
 * - If ownerEmail already exists → update role to 'theatre'
 * - If ownerEmail does NOT exist → create the user with the given name + password
 * Returns credentials so the admin can share them with the theatre owner.
 */
const adminCreateTheatre = async (req, res) => {
  const { name, city, address, ownerName, ownerEmail, ownerPassword } = req.body;
  try {
    let owner = await User.findOne({ email: ownerEmail });
    let isNewUser = false;

    if (!owner) {
      // Create a brand-new user account for the theatre owner
      owner = await User.create({
        name: ownerName || 'Theatre Owner',
        email: ownerEmail,
        password: ownerPassword || '123456',
        role: 'theatre',
      });
      isNewUser = true;
    } else {
      // Existing user – just promote their role
      owner.role = 'theatre';
      await owner.save();
    }

    const theatre = new Theatre({
      name, city, address,
      owner: owner._id,
      is_approved: true,
    });
    await theatre.save();

    res.status(201).json({
      theatre,
      owner: { _id: owner._id, name: owner.name, email: owner.email },
      isNewUser,
      // Return plain-text password only when we just created the account
      credentials: isNewUser
        ? { email: ownerEmail, password: ownerPassword || '123456' }
        : null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getMyTheatres = async (req, res) => {
  try {
    const theatres = await Theatre.find({ owner: req.user._id });
    res.json(theatres);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getAllTheatres = async (req, res) => {
  try {
    const theatres = await Theatre.find()
      .populate('owner', 'name email')
      .sort({ createdAt: -1 });
    res.json(theatres);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getTheatreById = async (req, res) => {
  try {
    const theatre = await Theatre.findById(req.params.id).populate('owner', 'name email');
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });
    res.json(theatre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const approveTheatre = async (req, res) => {
  try {
    const theatre = await Theatre.findByIdAndUpdate(
      req.params.id,
      { is_approved: true },
      { new: true }
    ).populate('owner', 'name email');
    if (!theatre) return res.status(404).json({ message: 'Theatre not found' });
    res.json(theatre);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteTheatre = async (req, res) => {
  try {
    await Theatre.findByIdAndDelete(req.params.id);
    res.json({ message: 'Theatre deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── Screens ──────────────────────────────────────────────────────────────────

const addScreen = async (req, res) => {
  const { theatreId } = req.params;
  try {
    const screen = new Screen({ ...req.body, theatre: theatreId });
    const createdScreen = await screen.save();
    res.status(201).json(createdScreen);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getScreensByTheatre = async (req, res) => {
  try {
    const screens = await Screen.find({ theatre: req.params.theatreId });
    res.json(screens);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteScreen = async (req, res) => {
  try {
    await Screen.findByIdAndDelete(req.params.screenId);
    res.json({ message: 'Screen deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── Shows ────────────────────────────────────────────────────────────────────

const addShow = async (req, res) => {
  try {
    const show = new Show(req.body);
    const createdShow = await show.save();
    const populated = await Show.findById(createdShow._id).populate('movie screen');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/** Get ALL upcoming shows for a theatre (used by theatre dashboard) */
const getShowsByTheatre = async (req, res) => {
  try {
    const screens = await Screen.find({ theatre: req.params.theatreId });
    const screenIds = screens.map(s => s._id);

    const filter = { screen: { $in: screenIds } };
    if (req.query.today === 'true') {
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end   = new Date(); end.setHours(23, 59, 59, 999);
      filter.date = { $gte: start, $lte: end };
    }

    const shows = await Show.find(filter)
      .populate('movie screen')
      .sort({ date: 1, start_time: 1 });

    // Attach is_expired flag for each show
    const enriched = shows.map(s => ({
      ...s.toObject(),
      is_expired: isShowExpired(s.date, s.start_time),
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * Get shows for a movie on a given date (used by MovieDetails page).
 * Only returns shows that have NOT started yet.
 */
const getShowsByMovie = async (req, res) => {
  try {
    const { movieId, date } = req.query;
    const query = { movie: movieId };
    if (date) {
      // Create a date range that covers the entire day in both UTC and local variations
      const start = new Date(date);
      start.setUTCHours(0, 0, 0, 0);
      const end = new Date(date);
      end.setUTCHours(23, 59, 59, 999);
      
      // We also expand the range slightly to catch any timezone-shifted entries
      // that might have been saved as midnight of the requested date.
      query.date = { $gte: start, $lte: end };
    }

    const shows = await Show.find(query)
      .populate({ path: 'screen', populate: { path: 'theatre' } })
      .sort({ date: 1, start_time: 1 });

    // Attach is_expired and filter — include all shows but mark expired ones,
    // so the frontend can visually disable them instead of blank list
    const enriched = shows.map(s => ({
      ...s.toObject(),
      is_expired: isShowExpired(s.date, s.start_time),
    }));

    res.json(enriched);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/** Get a single show by ID (used by SeatSelection). */
const getShowById = async (req, res) => {
  try {
    const show = await Show.findById(req.params.showId)
      .populate('movie')
      .populate({ path: 'screen', populate: { path: 'theatre' } });
    if (!show) return res.status(404).json({ message: 'Show not found' });

    res.json({
      ...show.toObject(),
      is_expired: isShowExpired(show.date, show.start_time),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteShow = async (req, res) => {
  try {
    await Show.findByIdAndDelete(req.params.showId);
    res.json({ message: 'Show cancelled' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/** Today's bookings for a theatre (dashboard view) */
const getTheatreBookings = async (req, res) => {
  try {
    const { theatreId } = req.params;
    const { startDate, endDate, showId } = req.query;

    const screens = await Screen.find({ theatre: theatreId });
    const screenIds = screens.map(s => s._id);

    let showFilter = { screen: { $in: screenIds } };
    
    if (showId) {
      showFilter._id = showId;
    } else if (startDate || endDate) {
      showFilter.date = {};
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        showFilter.date.$gte = start;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        showFilter.date.$lte = end;
      }
    } else {
      // Default: Today's bookings
      const start = new Date(); start.setHours(0, 0, 0, 0);
      const end   = new Date(); end.setHours(23, 59, 59, 999);
      showFilter.date = { $gte: start, $lte: end };
    }

    const shows = await Show.find(showFilter);
    const showIds = shows.map(s => s._id);

    const bookings = await Booking.find({ show: { $in: showIds }, payment_status: 'completed' })
      .populate({ path: 'show', populate: [{ path: 'movie' }, { path: 'screen' }] })
      .populate('user', 'name email')
      .populate('food_items.item')
      .sort({ createdAt: -1 });

    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  addTheatre, adminCreateTheatre, getMyTheatres, getAllTheatres, getTheatreById,
  approveTheatre, deleteTheatre,
  addScreen, getScreensByTheatre, deleteScreen,
  addShow, getShowsByTheatre, getShowsByMovie, getShowById, deleteShow,
  getTheatreBookings,
};
