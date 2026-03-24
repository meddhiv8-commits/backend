const express = require("express");
const router = express.Router();
const {
  getUserProfile,
  updateUserProfile,
  updateWeightGoals,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");
const upload = require("../middleware/upload");

router
  .route("/profile")
  .get(protect, getUserProfile)
  .put(protect, updateUserProfile);
router.route("/profile/goals").put(protect, updateWeightGoals);

module.exports = router;
