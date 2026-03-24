const mongoose = require('mongoose');

const nutritionPlanSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    calories: { type: Number, required: true },
    protein: { type: Number, required: true },
    carbs: { type: Number, required: true },
    fats: { type: Number, required: true },
    recommendedSupplements: [{ type: String }],
    active: { type: Boolean, default: true }
}, { timestamps: true });

const NutritionPlan = mongoose.model('NutritionPlan', nutritionPlanSchema);
module.exports = NutritionPlan;
