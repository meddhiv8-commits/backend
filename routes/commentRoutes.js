const express = require('express');
const router = express.Router();
const { createComment, getComments } = require('../controllers/commentController');
const { protect } = require('../middleware/authMiddleware');

router.route('/').get(getComments).post(protect, createComment);

module.exports = router;
