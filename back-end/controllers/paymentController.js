const crypto = require("crypto");
const Course = require("../models/Course");
const Payment = require("../models/Payment");
const User = require("../models/User");

const VALID_METHODS = ["upi", "card", "netbanking", "wallet"];

function generateTransactionId() {
  return `TXN_${Date.now()}_${crypto.randomBytes(3).toString("hex").toUpperCase()}`;
}

function validatePaymentInput(method, details = {}) {
  if (!VALID_METHODS.includes(method)) {
    return "Please select a valid payment option (UPI, Card, Net Banking, or Wallet).";
  }

  if (method === "upi") {
    const upiId = (details.upiId || "").trim();
    if (!/^[\w.-]{2,}@[a-zA-Z]{2,}$/.test(upiId)) {
      return "Please enter a valid UPI ID (e.g. yourname@upi).";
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

// Create checkout order summary for a course
const createOrder = async (req, res) => {
  try {
    const { courseId } = req.body;
    const course = await Course.findById(courseId);
    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }

    return res.status(200).json({
      success: true,
      order: {
        courseId: course._id,
        title: course.title,
        amount: course.price || 0,
        currency: "INR",
        paymentMethods: VALID_METHODS,
      },
    });
  } catch (error) {
    console.error("Create Order Error:", error);
    return res.status(500).json({ success: false, message: error.message });
  }
};

// Process course payment and enroll user
const checkoutCourse = async (req, res) => {
  try {
    const { courseId, paymentMethod, paymentDetails } = req.body;
    const userId = req.user.id;

    const [course, user] = await Promise.all([
      Course.findById(courseId),
      User.findById(userId),
    ]);

    if (!course) {
      return res.status(404).json({ success: false, message: "Course not found" });
    }
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    if (user.enrolledCourses.some((id) => id.toString() === courseId.toString())) {
      return res.status(400).json({ success: false, message: "Already enrolled in this course" });
    }

    const amount = Number(course.price) || 0;
    const method = amount === 0 ? "free" : paymentMethod;

    if (amount > 0) {
      const validationError = validatePaymentInput(method, paymentDetails);
      if (validationError) {
        return res.status(400).json({ success: false, message: validationError });
      }
    }

    const payment = await Payment.create({
      userId: user._id,
      courseId: course._id,
      amount,
      currency: "INR",
      paymentMethod: method,
      paymentStatus: "successful",
      transactionId: generateTransactionId(),
      paymentDetails: summarizeDetails(method, paymentDetails),
    });

    user.enrolledCourses.push(course._id);
    await user.save();

    return res.status(200).json({
      success: true,
      message: amount === 0 ? "Enrolled in free course!" : "Payment successful and course unlocked!",
      payment,
      enrolledCourses: user.enrolledCourses,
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
  createOrder,
  checkoutCourse,
  getMyPayments,
  getAllPayments,
};
