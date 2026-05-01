const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  language: { type: String, required: true },
  genre: { type: String, required: true },
  duration: { type: Number, required: true }, // in minutes
  release_date: { type: Date, required: true },
  poster_url: { type: String, required: true },
  trailer_url: { type: String }, // YouTube URL
  cast: [{ type: String }],     // Actor names
  rating: { type: String, default: 'U/A' }, // CBFC rating: U, U/A, A
  trending: { type: Boolean, default: false },
  status: { type: String, enum: ['Now Showing', 'Coming Soon'], default: 'Now Showing' },
}, { timestamps: true });

module.exports = mongoose.model('Movie', movieSchema);
