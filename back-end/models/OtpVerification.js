const mongoose = require("mongoose");

const otpVerificationSchema = new mongoose.Schema(
  {
    identifier: { type: String, required: true, trim: true },
    channel: { type: String, enum: ["email", "mobile"], required: true },
    purpose: { type: String, enum: ["register", "login"], required: true },
    otpHash: { type: String, required: true },
    verified: { type: Boolean, default: false },
    attempts: { type: Number, default: 0 },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

otpVerificationSchema.index({ identifier: 1, channel: 1, purpose: 1 }, { unique: true });
otpVerificationSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

module.exports = mongoose.model("OtpVerification", otpVerificationSchema);
