const express = require('express');
const router = express.Router();
const {
  addTheatre, adminCreateTheatre, getMyTheatres, getAllTheatres, getTheatreById,
  approveTheatre, deleteTheatre,
  addScreen, getScreensByTheatre, deleteScreen,
  addShow, getShowsByTheatre, getShowsByMovie, getShowById, deleteShow,
  getTheatreBookings
} = require('../controllers/theatreController');
const { protect, admin, theatreAdmin } = require('../middleware/authMiddleware');

// ── Static top-level routes (must come BEFORE parameterized /:id routes) ──────
router.route('/').post(protect, theatreAdmin, addTheatre);
router.route('/my').get(protect, theatreAdmin, getMyTheatres);
router.route('/all').get(protect, admin, getAllTheatres);
router.route('/admin-create').post(protect, admin, adminCreateTheatre);

// ── Show sub-routes (static before /:param) ────────────────────────────────
router.route('/shows').post(protect, theatreAdmin, addShow);
router.route('/shows/by-movie').get(getShowsByMovie);
router.route('/shows/:showId').get(getShowById).delete(protect, theatreAdmin, deleteShow);

// ── Parameterized theatre routes ──────────────────────────────────────────
router.route('/:id').get(getTheatreById).delete(protect, admin, deleteTheatre);
router.route('/:id/approve').patch(protect, admin, approveTheatre);

// ── Nested theatre sub-resources ──────────────────────────────────────────
router.route('/:theatreId/screens').post(protect, theatreAdmin, addScreen).get(getScreensByTheatre);
router.route('/:theatreId/screens/:screenId').delete(protect, theatreAdmin, deleteScreen);
router.route('/:theatreId/shows').get(getShowsByTheatre);
router.route('/:theatreId/bookings').get(protect, theatreAdmin, getTheatreBookings);

module.exports = router;
