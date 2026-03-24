const Workout = require('../models/Workout');

// @desc    Record a completed workout
// @route   POST /api/workouts
// @access  Private
const saveWorkoutSession = async (req, res, next) => {
    try {
        const { sport, durationMinutes, notes, exercises } = req.body;
        const session = await Workout.create({
            user: req.user._id,
            sport,
            durationMinutes,
            notes,
            exercises
        });
        res.status(201).json(session);
    } catch (error) {
        next(error);
    }
};

// @desc    Get user's past workout sessions
// @route   GET /api/workouts
// @access  Private
const getWorkoutSessions = async (req, res, next) => {
    try {
        const sessions = await Workout.find({ user: req.user._id }).sort({ sessionDate: -1 });
        res.json(sessions);
    } catch (error) {
        next(error);
    }
};

module.exports = { saveWorkoutSession, getWorkoutSessions };
