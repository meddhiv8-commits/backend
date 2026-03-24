const User = require("../models/User");
const Giveaway = require("../models/Giveaway");
const Subscription = require("../models/Subscription");
const Workout = require("../models/Workout");
const NutritionPlan = require("../models/NutritionPlan");

// ===== USER MANAGEMENT =====

// @desc    Promote user to Admin
// @route   PUT /api/admin/users/:id/promote
// @access  Private/Admin
const promoteToAdmin = async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role: "Admin" },
      { new: true },
    ).select("-password");

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.json({
      message: `${user.name} has been promoted to Admin`,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users with pagination
// @route   GET /api/admin/users?page=1&limit=10&tier=VIP&search=name
// @access  Private/Admin
const getUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, tier, search } = req.query;
    let query = {};

    if (tier) query.tier = tier;
    if (search)
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
      ];

    const users = await User.find(query)
      .select("-password")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.json({
      users,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single user details
// @route   GET /api/admin/users/:id
// @access  Private/Admin
const getUserDetail = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select("-password");
    const subscription = await Subscription.findOne({ user: req.params.id });
    const workouts = await Workout.countDocuments({ user: req.params.id });
    const nutritionPlans = await NutritionPlan.countDocuments({
      user: req.params.id,
    });

    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    res.json({
      ...user.toObject(),
      subscription,
      stats: { workouts, nutritionPlans },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user tier (Free/VIP)
// @route   PUT /api/admin/users/:id/tier
// @access  Private/Admin
const updateUserTier = async (req, res, next) => {
  try {
    const { tier } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { tier },
      { new: true },
    ).select("-password");

    if (user && tier === "VIP") {
      await Subscription.findOneAndUpdate(
        { user: user._id },
        {
          planType: "Monthly",
          status: "Active",
          endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        },
        { upsert: true, new: true },
      );
    }

    res.json(user);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a user
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error("User not found");
    }

    // Clean up related data
    await Subscription.deleteMany({ user: req.params.id });
    await Workout.deleteMany({ user: req.params.id });
    await NutritionPlan.deleteMany({ user: req.params.id });

    res.json({ message: "User deleted successfully" });
  } catch (error) {
    next(error);
  }
};

// ===== SUBSCRIPTION MANAGEMENT =====

// @desc    Get all subscriptions
// @route   GET /api/admin/subscriptions
// @access  Private/Admin
const getSubscriptions = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    let query = {};
    if (status) query.status = status;

    const subscriptions = await Subscription.find(query)
      .populate("user", "name email tier")
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .sort({ createdAt: -1 });

    const total = await Subscription.countDocuments(query);

    res.json({
      subscriptions,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update subscription status
// @route   PUT /api/admin/subscriptions/:id
// @access  Private/Admin
const updateSubscription = async (req, res, next) => {
  try {
    const { status, endDate } = req.body;
    const subscription = await Subscription.findByIdAndUpdate(
      req.params.id,
      { status, endDate },
      { new: true },
    ).populate("user", "name email");

    res.json(subscription);
  } catch (error) {
    next(error);
  }
};

// ===== GIVEAWAY MANAGEMENT =====

// @desc    Get all giveaways
// @route   GET /api/admin/giveaways
// @access  Private/Admin
const getGiveaways = async (req, res, next) => {
  try {
    const giveaways = await Giveaway.find({})
      .populate("winner", "name email")
      .populate("participants", "name email")
      .sort({ createdAt: -1 });

    res.json(giveaways);
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new giveaway
// @route   POST /api/admin/giveaways
// @access  Private/Admin
const createGiveaway = async (req, res, next) => {
  try {
    const { title, description, prize, endDate } = req.body;

    if (!title || !description || !prize || !endDate) {
      res.status(400);
      throw new Error("All fields are required");
    }

    const giveaway = await Giveaway.create({
      title,
      description,
      prize,
      endDate,
      isActive: true,
    });

    res.status(201).json(giveaway);
  } catch (error) {
    next(error);
  }
};

// @desc    Update giveaway
// @route   PUT /api/admin/giveaways/:id
// @access  Private/Admin
const updateGiveaway = async (req, res, next) => {
  try {
    const { title, description, prize, endDate, isActive } = req.body;
    const giveaway = await Giveaway.findByIdAndUpdate(
      req.params.id,
      { title, description, prize, endDate, isActive },
      { new: true },
    );

    res.json(giveaway);
  } catch (error) {
    next(error);
  }
};

// @desc    Delete giveaway
// @route   DELETE /api/admin/giveaways/:id
// @access  Private/Admin
const deleteGiveaway = async (req, res, next) => {
  try {
    const giveaway = await Giveaway.findByIdAndDelete(req.params.id);
    if (!giveaway) {
      res.status(404);
      throw new Error("Giveaway not found");
    }
    res.json({ message: "Giveaway deleted" });
  } catch (error) {
    next(error);
  }
};

// @desc    Select winner for giveaway
// @route   PUT /api/admin/giveaways/:id/winner
// @access  Private/Admin
const selectWinner = async (req, res, next) => {
  try {
    const { winnerId } = req.body;
    const giveaway = await Giveaway.findByIdAndUpdate(
      req.params.id,
      { winner: winnerId, isActive: false },
      { new: true },
    ).populate("winner", "name email");

    res.json(giveaway);
  } catch (error) {
    next(error);
  }
};

// ===== ANALYTICS & DASHBOARD =====

// @desc    Get admin dashboard statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments();
    const vipUsers = await User.countDocuments({ tier: "VIP" });
    const freeUsers = await User.countDocuments({ tier: "Free" });
    const activeSubscriptions = await Subscription.countDocuments({
      status: "Active",
    });
    const totalWorkouts = await Workout.countDocuments();
    const totalNutritionPlans = await NutritionPlan.countDocuments();

    const recentUsers = await User.find({})
      .sort({ createdAt: -1 })
      .limit(5)
      .select("name email tier createdAt");

    const recentSubscriptions = await Subscription.find({ status: "Active" })
      .populate("user", "name email tier")
      .sort({ startDate: -1 })
      .limit(5);

    res.json({
      stats: {
        totalUsers,
        vipUsers,
        freeUsers,
        activeSubscriptions,
        totalWorkouts,
        totalNutritionPlans,
      },
      recentUsers,
      recentSubscriptions,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  promoteToAdmin,
  getUsers,
  getUserDetail,
  updateUserTier,
  deleteUser,
  getSubscriptions,
  updateSubscription,
  getGiveaways,
  createGiveaway,
  updateGiveaway,
  deleteGiveaway,
  selectWinner,
  getDashboardStats,
};
