const express = require('express');
const router = express.Router();
const { getNutritionPlan, saveNutritionPlan } = require('../controllers/nutritionController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getNutritionPlan).post(protect, saveNutritionPlan);

module.exports = router;
