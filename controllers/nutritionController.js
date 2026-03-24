const NutritionPlan = require('../models/NutritionPlan');

// @desc    Get user's active nutrition plan
// @route   GET /api/nutrition
// @access  Private
const getNutritionPlan = async (req, res, next) => {
    try {
        const plan = await NutritionPlan.findOne({ user: req.user._id, active: true });
        if (plan) {
            res.json(plan);
        } else {
            res.status(404);
            throw new Error('Active nutrition plan not found');
        }
    } catch (error) {
        next(error);
    }
};

// @desc    Create or update nutrition plan
// @route   POST /api/nutrition
// @access  Private
const saveNutritionPlan = async (req, res, next) => {
    try {
        const { calories, protein, carbs, fats, recommendedSupplements } = req.body;

        // Deactivate old active plan
        await NutritionPlan.updateMany({ user: req.user._id, active: true }, { active: false });

        const plan = await NutritionPlan.create({
            user: req.user._id,
            calories,
            protein,
            carbs,
            fats,
            recommendedSupplements: recommendedSupplements || []
        });

        res.status(201).json(plan);
    } catch (error) {
        next(error);
    }
};

module.exports = { getNutritionPlan, saveNutritionPlan };
