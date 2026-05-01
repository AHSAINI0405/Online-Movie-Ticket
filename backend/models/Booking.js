const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  show: { type: mongoose.Schema.Types.ObjectId, ref: 'Show', required: true },
  seats: [{ type: String, required: true }],
  total_price: { type: Number, required: true },
  payment_status: {
    type: String,
    enum: ['pending', 'completed', 'failed', 'cancelled'],
    default: 'pending'
  },
  payment_id: { type: String },
  food_items: [{
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' },
    quantity: { type: Number }
  }],
  qr_code: { type: String },
  // Counter booking fields
  booking_type: { type: String, enum: ['online', 'counter'], default: 'online' },
  customer_name:  { type: String },   // Walk-in customer name (counter bookings)
  customer_phone: { type: String },   // WhatsApp number for counter bookings
}, { timestamps: true });

module.exports = mongoose.model('Booking', bookingSchema);
