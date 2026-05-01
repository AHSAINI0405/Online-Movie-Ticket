const mongoose = require('mongoose');

const theatreSchema = new mongoose.Schema({
  name: { type: String, required: true },
  city: { type: String, required: true },
  address: { type: String, required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  is_approved: { type: Boolean, default: false } // Admin approval
}, { timestamps: true });

module.exports = mongoose.model('Theatre', theatreSchema);
