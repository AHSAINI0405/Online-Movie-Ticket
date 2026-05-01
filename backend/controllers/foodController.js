const FoodItem = require('../models/FoodItem');

const getFoodByTheatre = async (req, res) => {
  try {
    const { theatreId } = req.query;
    const query = theatreId ? { theatre: theatreId } : {};
    const items = await FoodItem.find(query).sort({ category: 1, name: 1 });
    res.json(items);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const addFoodItem = async (req, res) => {
  try {
    const item = new FoodItem(req.body);
    await item.save();
    res.status(201).json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateFoodItem = async (req, res) => {
  try {
    const item = await FoodItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) return res.status(404).json({ message: 'Food item not found' });
    res.json(item);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const deleteFoodItem = async (req, res) => {
  try {
    await FoodItem.findByIdAndDelete(req.params.id);
    res.json({ message: 'Food item removed' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getFoodByTheatre, addFoodItem, updateFoodItem, deleteFoodItem };
