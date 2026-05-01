const mongoose = require('mongoose');

const showSchema = new mongoose.Schema({
  screen: { type: mongoose.Schema.Types.ObjectId, ref: 'Screen', required: true },
  movie: { type: mongoose.Schema.Types.ObjectId, ref: 'Movie', required: true },
  date: { type: Date, required: true },
  start_time: { type: String, required: true },
  prices: {
    normal: { type: Number, required: true },
    vip: { type: Number, required: true }
  },
  // We can track individual booked seats here
  booked_seats: [{ type: String }] // e.g. ["A1", "A2", "B5"]
}, { timestamps: true });

module.exports = mongoose.model('Show', showSchema);
