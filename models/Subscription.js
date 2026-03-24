const mongoose = require('mongoose');

const subscriptionSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    planType: { type: String, enum: ['Monthly', 'Annual'], default: 'Monthly' },
    status: { type: String, enum: ['Active', 'Pending', 'Cancelled', 'Expired'], default: 'Active' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, required: true }
}, { timestamps: true });

const Subscription = mongoose.model('Subscription', subscriptionSchema);
module.exports = Subscription;
