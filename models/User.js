const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ["User", "Admin"], default: "User" },
    tier: { type: String, enum: ["Free", "VIP"], default: "Free" },
    phone: { type: String },
    photo: { type: String, default: "" },
    hashedResetToken: { type: String },
    resetTokenExpiry: { type: Date },
    weightGoals: {
      goal: {
        type: String,
        enum: ["gain", "loss", "maintain"],
        default: "maintain",
      },
      currentWeight: { type: Number, default: 0 },
      targetWeight: { type: Number, default: 0 },
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function (next) {
  if (!this.isModified("password")) {
    next();
  }
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

const crypto = require("crypto");

userSchema.methods.getResetPasswordToken = function () {
  const resetToken = crypto.randomBytes(20).toString("hex");
  this.hashedResetToken = crypto
    .createHash("sha256")
    .update(resetToken)
    .digest("hex");
  this.resetTokenExpiry = Date.now() + 15 * 60 * 1000; // 15 min
  return resetToken;
};

const User = mongoose.model("User", userSchema);
module.exports = User;
