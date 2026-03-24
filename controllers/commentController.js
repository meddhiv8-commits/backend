const Comment = require('../models/Comment');

// @desc    Create a new community comment
// @route   POST /api/comments
// @access  Private
const createComment = async (req, res, next) => {
    try {
        const { content } = req.body;
        const comment = await Comment.create({
            user: req.user._id,
            content
        });
        
        const populatedComment = await comment.populate('user', 'name tier');
        res.status(201).json(populatedComment);
    } catch (error) {
        next(error);
    }
};

// @desc    Get all active community comments
// @route   GET /api/comments
// @access  Public
const getComments = async (req, res, next) => {
    try {
        const comments = await Comment.find({ status: 'Approved' })
            .populate('user', 'name tier')
            .sort({ createdAt: -1 });
        res.json(comments);
    } catch (error) {
        next(error);
    }
};

module.exports = { createComment, getComments };
