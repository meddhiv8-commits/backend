const User = require("../models/User");
const upload = require("../middleware/upload");

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    // Multer middleware handled in route
    if (!req.body.name && !req.body.phone && (!req.files || !req.files.photo)) {
      return next(new Error("No changes provided"));
    }
    const { name, phone } = req.body || {};
    const photo =
      req.files && req.files.photo && req.files.photo[0]
        ? `/uploads/${req.files.photo[0].filename}`
        : req.user?.photo || "";

    const user = await User.findById(req.user._id);
    if (user) {
      user.name = name || user.name;
      user.phone = phone || user.phone;
      user.photo = photo;

      const updatedUser = await user.save();
      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone,
        photo: updatedUser.photo,
      });
    } else {
      return next(new Error("User not found"));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select("-password");
    if (user) {
      res.json(user);
    } else {
      return next(new Error("User not found"));
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user weight goals
// @route   PUT /api/users/profile/goals
// @access  Private
const updateWeightGoals = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.weightGoals.goal = req.body.goal || user.weightGoals.goal;
      user.weightGoals.currentWeight =
        req.body.currentWeight || user.weightGoals.currentWeight;
      user.weightGoals.targetWeight =
        req.body.targetWeight || user.weightGoals.targetWeight;

      const updatedUser = await user.save();

      res.json({
        _id: updatedUser._id,
        name: updatedUser.name,
        email: updatedUser.email,
        weightGoals: updatedUser.weightGoals,
      });
    } else {
      return next(new Error("User not found"));
    }
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, updateUserProfile, updateWeightGoals };
