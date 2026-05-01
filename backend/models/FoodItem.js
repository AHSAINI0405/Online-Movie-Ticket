const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  theatre: { type: mongoose.Schema.Types.ObjectId, ref: 'Theatre', required: true },
  name: { type: String, required: true },
  category: { type: String, enum: ['Snacks', 'Beverages', 'Popcorn', 'Combos'], required: true },
  price: { type: Number, required: true },
  image_url: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('FoodItem', foodItemSchema);
