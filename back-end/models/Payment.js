const mongoose = require("mongoose");

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    itemType: { type: String, enum: ["course", "exam"], default: "course" },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
    examId: { type: mongoose.Schema.Types.ObjectId, ref: "Exam" },
    amount: { type: Number, required: true },
    originalAmount: { type: Number },
    discountAmount: { type: Number, default: 0 },
    couponCode: { type: String, default: "" },
    currency: { type: String, default: "INR" },
    paymentMethod: {
      type: String,
      enum: ["upi", "card", "netbanking", "wallet", "free"],
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ["pending", "successful", "failed"],
      default: "pending",
    },
    transactionId: { type: String, required: true, unique: true },
    paymentDetails: { type: String, default: "" },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Payment", paymentSchema);
