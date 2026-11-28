const express = require("express");
const protect = require("../middlewares/authMiddleware");
const {
  applyCoupon,
  createOrder,
  checkoutCourse,
  getMyPayments,
  getAllPayments,
} = require("../controllers/paymentController");

const router = express.Router();

router.post("/apply-coupon", protect(["learner", "trainer", "admin", "examinee"]), applyCoupon);
router.post("/create-order", protect(["learner", "trainer", "admin", "examinee"]), createOrder);
router.post("/checkout", protect(["learner", "trainer", "admin", "examinee"]), checkoutCourse);
router.get("/my", protect(["learner", "trainer", "admin", "examinee"]), getMyPayments);
router.get("/all", protect(["admin"]), getAllPayments);

module.exports = router;
