const mongoose = require('mongoose');

const seatHoldSchema = new mongoose.Schema({
  show: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  seat: { type: String, required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  createdAt: { type: Date, default: Date.now, expires: 300 } // 5 minutes TTL
});

// Compound index to ensure a seat in a show can only be held once
seatHoldSchema.index({ show: 1, seat: 1 }, { unique: true });

module.exports = mongoose.model('SeatHold', seatHoldSchema);
