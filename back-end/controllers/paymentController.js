const crypto = require("crypto");
const Course = require("../models/Course");
const Exam = require("../models/Exam");
const Payment = require("../models/Payment");
const User = require("../models/User");

const VALID_METHODS = ["upi", "card", "netbanking", "wallet"];

const COUPONS = {
  PAREEK10: { discountPercent: 10, label: "10% PareekHub Special" },
  WELCOME20: { discountPercent: 20, label: "20% Welcome Discount" },
  STUDENT50: { discountPercent: 50, label: "50% Student Scholarship" },
};

function generateTransactionId() {
  return `TXN_${Date.now()}_${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function calculatePricing(baseAmount, rawCoupon = "") {
  const originalAmount = Math.max(0, Number(baseAmount) || 0);
  const code = String(rawCoupon || "").trim().toUpperCase();
  if (!code || originalAmount === 0) {
    return { originalAmount, discountAmount: 0, finalAmount: originalAmount, couponCode: "" };
  }
  const coupon = COUPONS[code];
  if (!coupon) {
    return { error: "Invalid coupon code. Try PAREEK10, WELCOME20, or STUDENT50." };
  }
  const discountAmount = Math.round((originalAmount * coupon.discountPercent) / 100);
  const finalAmount = Math.max(1, originalAmount - discountAmount);
  return {
    originalAmount,
    discountAmount,
    finalAmount,
    couponCode: code,
    label: coupon.label,
  };
}

function validatePaymentInput(method, details = {}) {
  if (!VALID_METHODS.includes(method)) {
    return "Please select a valid payment option (UPI, Card, Net Banking, or Wallet).";
  }

  if (method === "upi") {
    const upiId = (details.upiId || "").trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      return "Please enter a valid UPI ID (e.g. yourname@okaxis).";
    }
    return null;
  }

  if (method === "card") {
    const digits = (details.cardNumber || "").replace(/\s+/g, "");
    const expiry = (details.expiry || "").trim();
    const cvv = (details.cvv || "").trim();
    const holder = (details.cardHolder || "").trim();
    if (!/^\d{16}$/.test(digits)) return "Card number must be 16 digits.";
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) return "Expiry must be in MM/YY format.";
    if (!/^\d{3,4}$/.test(cvv)) return "CVV must be 3 or 4 digits.";
    if (!holder) return "Cardholder name is required.";
    return null;
  }

  if (method === "netbanking") {
    if (!(details.bankName || "").trim()) return "Please choose a bank.";
    return null;
  }

  if (method === "wallet") {
    if (!(details.walletProvider || "").trim()) return "Please choose a wallet provider.";
    return null;
  }

  return null;
}

function summarizeDetails(method, details = {}) {
  if (method === "upi") return `UPI (${details.upiId.trim()})`;
  if (method === "card") {
    const digits = details.cardNumber.replace(/\s+/g, "");
    return `Card ending •••• ${digits.slice(-4)}`;
  }
  if (method === "netbanking") return `Net Banking (${details.bankName.trim()})`;
  if (method === "wallet") return `Wallet (${details.walletProvider.trim()})`;
  return "Free Enrollment";
}

async function resolveItem({ courseId, examId }) {
  if (examId) {
    const exam = await Exam.findById(examId);
    return exam ? { itemType: "exam", doc: exam, id: exam._id } : null;
  }
  if (courseId) {
    const course = await Course.findById(courseId);
    return course ? { itemType: "course", doc: course, id: course._id } : null;
  }
  return null;
}

// Validate a promo coupon for checkout preview
const applyCoupon = async (req, res) => {
  try {
    const { courseId, examId, couponCode } = req.body;
    const resolved = await resolveItem({ courseId, examId });
    if (!resolved) {
      return res.status(404).json({ success: false, message: "Course or test not found" });
    }

    const pricing = calculatePricing(resolved.doc.price || 0, couponCode);
    if (pricing.error) {
      return res.status(400).json({ success: false, message: pricing.error });
    }

    return res.status(200).json({
      success: true,
      ...pricing,
      message: pricing.couponCode ? `Applied ${pricing.couponCode} (${pricing.label})` : "No coupon applied",
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Create checkout order summary for a course or exam
const createOrder = async (req, res) => {
  try {
    const resolved = await resolveItem(req.body);
    if (!resolved) {
      return res.status(404).json({ success: false, message: "Course or test not found" });
    }

    return res.status(200).json({
      success: true,
      order: {
        itemType: resolved.itemType,
        itemId: resolved.id,
        title: resolved.doc.title,
        amount: resolved.doc.price || 0,
        currency: "INR",
        paymentMethods: VALID_METHODS,
      },
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Process course or exam payment and enroll user
const checkoutCourse = async (req, res) => {
  try {
    const { courseId, examId, paymentMethod, paymentDetails, couponCode } = req.body;
    const userId = req.user.id;

    const [resolved, user] = await Promise.all([
      resolveItem({ courseId, examId }),
      User.findById(userId),
    ]);

    if (!resolved) {
      return res.status(404).json({ success: false, message: "Course or test not found" });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const isExam = resolved.itemType === "exam";
    const enrolledList = isExam ? user.enrolledExams : user.enrolledCourses;
    if (enrolledList.some((id) => id.toString() === resolved.id.toString())) {
      return res.status(400).json({
        success: false,
        message: isExam ? "Already enrolled in this test" : "Already enrolled in this course",
      });
    }

    const pricing = calculatePricing(resolved.doc.price || 0, couponCode);
    if (pricing.error) {
      return res.status(400).json({ success: false, message: pricing.error });
    }

    const amount = pricing.finalAmount;
    const method = amount === 0 ? "free" : paymentMethod;

    if (amount > 0) {
      const validationError = validatePaymentInput(method, paymentDetails);
      if (validationError) {
        return res.status(400).json({ success: false, message: validationError });
      }
    }

    const payment = await Payment.create({
      userId: user._id,
      itemType: resolved.itemType,
      ...(isExam ? { examId: resolved.id } : { courseId: resolved.id }),
      amount,
      originalAmount: pricing.originalAmount,
      discountAmount: pricing.discountAmount,
      couponCode: pricing.couponCode,
      currency: "INR",
      paymentMethod: method,
      paymentStatus: "successful",
      transactionId: generateTransactionId(),
      paymentDetails: summarizeDetails(method, paymentDetails),
    });

    if (isExam) {
      user.enrolledExams.push(resolved.id);
    } else {
      user.enrolledCourses.push(resolved.id);
    }
    await user.save();

    return res.status(200).json({
      success: true,
      message:
        amount === 0
          ? `Enrolled in free ${isExam ? "test" : "course"}!`
          : `Payment successful and ${isExam ? "test" : "course"} unlocked!`,
      payment,
      enrolledCourses: user.enrolledCourses,
      enrolledExams: user.enrolledExams,
    });
  } catch (error) {
    console.error("Checkout Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Get logged-in user's payment history
const getMyPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ userId: req.user.id })
      .populate("courseId", "title category thumbnail price")
      .populate("examId", "title code subject category price type")
      .sort({ createdAt: -1 });

    return res.status(200).json({ success: true, payments });
  } catch (error) {
    console.error("Get My Payments Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Get all platform payments and revenue summary
const getAllPayments = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ success: false, message: "Admin access required" });
    }

    const payments = await Payment.find()
      .populate("userId", "fullName username email")
      .populate("courseId", "title category price")
      .populate("examId", "title code subject category price type")
      .sort({ createdAt: -1 });

    const totalRevenue = payments
      .filter((p) => p.paymentStatus === "successful")
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);

    return res.status(200).json({
      success: true,
      totalRevenue,
      totalTransactions: payments.length,
      payments,
    });
  } catch (error) {
    console.error("Get All Payments Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  applyCoupon,
  createOrder,
  checkoutCourse,
  getMyPayments,
  getAllPayments,
};
