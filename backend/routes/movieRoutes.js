const express = require('express');
const router = express.Router();
const { getMovies, getMovieById, addMovie, updateMovie, deleteMovie } = require('../controllers/movieController');
const { protect, admin } = require('../middleware/authMiddleware');

router.route('/').get(getMovies).post(protect, admin, addMovie);
router.route('/:id').get(getMovieById).put(protect, admin, updateMovie).delete(protect, admin, deleteMovie);

module.exports = router;
