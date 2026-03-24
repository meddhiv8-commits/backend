const express = require("express");
const router = express.Router();
const {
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
} = require("../controllers/adminController");
const { protect } = require("../middleware/authMiddleware");
const { admin } = require("../middleware/roleMiddleware");

// Dashboard stats
router.get("/stats", protect, admin, getDashboardStats);

// User management
router.get("/users", protect, admin, getUsers);
router.get("/users/:id", protect, admin, getUserDetail);
router.put("/users/:id/tier", protect, admin, updateUserTier);
router.put("/users/:id/promote", protect, admin, promoteToAdmin);
router.delete("/users/:id", protect, admin, deleteUser);

// Subscription management
router.get("/subscriptions", protect, admin, getSubscriptions);
router.put("/subscriptions/:id", protect, admin, updateSubscription);

// Giveaway management
router.get("/giveaways", protect, admin, getGiveaways);
router.post("/giveaways", protect, admin, createGiveaway);
router.put("/giveaways/:id", protect, admin, updateGiveaway);
router.delete("/giveaways/:id", protect, admin, deleteGiveaway);
router.put("/giveaways/:id/winner", protect, admin, selectWinner);

module.exports = router;
