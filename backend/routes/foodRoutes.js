const express = require('express');
const router = express.Router();
const { getFoodByTheatre, addFoodItem, updateFoodItem, deleteFoodItem } = require('../controllers/foodController');
const { protect, theatreAdmin } = require('../middleware/authMiddleware');

router.route('/').get(getFoodByTheatre).post(protect, theatreAdmin, addFoodItem);
router.route('/:id').put(protect, theatreAdmin, updateFoodItem).delete(protect, theatreAdmin, deleteFoodItem);

module.exports = router;
