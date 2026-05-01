const express = require('express');
const router  = express.Router();
const {
  createBooking,
  createCounterBooking,
  getMyBookings,
  getBookingById,
  cancelBooking,
  holdSeats,
} = require('../controllers/bookingController');
const { protect, theatreAdmin } = require('../middleware/authMiddleware');
const { bookingQueueLimiter } = require('../middleware/bookingLimiter');

// Online bookings
router.route('/').post(protect, bookingQueueLimiter, createBooking).get(protect, getMyBookings);
router.route('/hold-seats').post(protect, bookingQueueLimiter, holdSeats);
router.route('/:id').get(protect, getBookingById);
router.route('/:id/cancel').patch(protect, cancelBooking);

// Counter / walk-in bookings (theatre staff only)
router.route('/counter').post(protect, theatreAdmin, createCounterBooking);

module.exports = router;
