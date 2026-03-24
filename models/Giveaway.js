const mongoose = require('mongoose');

const giveawaySchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String, required: true },
    prize: { type: String, required: true },
    endDate: { type: Date, required: true },
    participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    isActive: { type: Boolean, default: true }
}, { timestamps: true });

const Giveaway = mongoose.model('Giveaway', giveawaySchema);
module.exports = Giveaway;
