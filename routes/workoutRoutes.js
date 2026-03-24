const express = require('express');
const router = express.Router();
const { saveWorkoutSession, getWorkoutSessions } = require('../controllers/workoutController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(protect, getWorkoutSessions).post(protect, saveWorkoutSession);

module.exports = router;
