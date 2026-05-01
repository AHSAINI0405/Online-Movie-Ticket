const mongoose = require('mongoose');

const screenSchema = new mongoose.Schema({
  theatre: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre', required: true },
  name: { type: String, required: true },
  seating_capacity: { type: Number, required: true },
  layout: {
    rows: { type: Number, required: true },
    cols: { type: Number, required: true },
    vip_rows: { type: Number, default: 0 } // Top N rows are VIP
  }
}, { timestamps: true });

module.exports = mongoose.model('Screen', screenSchema);
