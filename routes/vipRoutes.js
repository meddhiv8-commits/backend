const express = require("express");
const router = express.Router();
const {
  subscribeToVip,
  getSubscriptionDetails,
  cancelSubscription,
  getVipSupplements,
  getVipVideos,
  aiCoachChat,
  getVipStats,
  getVipPrograms,
} = require("../controllers/vipController");
const { protect } = require("../middleware/authMiddleware");
const { vip } = require("../middleware/roleMiddleware");

// VIP payment and subscription endpoints
router.post("/subscribe", protect, subscribeToVip);
router.get("/subscription", protect, getSubscriptionDetails);
router.post("/cancel", protect, vip, cancelSubscription);

// VIP content endpoints
router.get("/stats", protect, vip, getVipStats);
router.get("/supplements", protect, vip, getVipSupplements);
router.get("/videos", protect, vip, getVipVideos);
router.get("/programs", protect, vip, getVipPrograms);
router.post("/ai-coach", protect, vip, aiCoachChat);

module.exports = router;
