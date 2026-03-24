const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    sport: { type: String, required: true }, // e.g., 'Weightlifting', 'Cardio', 'Yoga'
    durationMinutes: { type: Number, required: true },
    sessionDate: { type: Date, default: Date.now },
    notes: { type: String },
    exercises: [{
        name: { type: String },
        sets: { type: Number },
        reps: { type: Number },
        weight: { type: Number }
    }]
}, { timestamps: true });

const Workout = mongoose.model('Workout', workoutSchema);
module.exports = Workout;
