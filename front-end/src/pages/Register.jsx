import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { registerUser, sendOtp, verifyOtp, resetAuthState } from "../redux/authSlice";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

function Register({ isOpen, onClose, onLoginClick }) {
  const dispatch = useDispatch();
  const { loading, error, success } = useSelector((state) => state.auth);

  const [formData, setFormData] = useState({
    fullName: "",
    username: "",
    email: "",
    phoneNumber: "",
    password: "",
    role: "learner",
  });

  const [emailOtp, setEmailOtp] = useState("");
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailVerified, setEmailVerified] = useState(false);
  const [emailDemoHint, setEmailDemoHint] = useState("");
  const [emailBusy, setEmailBusy] = useState(false);

  const [mobileOtp, setMobileOtp] = useState("");
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileVerified, setMobileVerified] = useState(false);
  const [mobileDemoHint, setMobileDemoHint] = useState("");
  const [mobileBusy, setMobileBusy] = useState(false);

  useEffect(() => {
    if (success) {
      toast.success("Registered and verified successfully!");
      onClose();
      dispatch(resetAuthState());
    }
  }, [success, dispatch, onClose]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));

    if (name === "email") {
      setEmailVerified(false);
      setEmailOtpSent(false);
      setEmailOtp("");
      setEmailDemoHint("");
    }
    if (name === "phoneNumber") {
      setMobileVerified(false);
      setMobileOtpSent(false);
      setMobileOtp("");
      setMobileDemoHint("");
    }
  };

  const handleSendChannelOtp = async (channel) => {
    const isEmail = channel === "email";
    const identifier = isEmail ? formData.email.trim() : formData.phoneNumber.trim();
    if (!identifier) {
      toast.error(isEmail ? "Enter your email first." : "Enter your mobile number first.");
      return;
    }

    if (isEmail) setEmailBusy(true);
    else setMobileBusy(true);

    try {
      const res = await dispatch(
        sendOtp({ identifier, channel, purpose: "register" })
      ).unwrap();

      if (isEmail) {
        setEmailOtpSent(true);
        setEmailDemoHint(res.demoOtp || "");
      } else {
        setMobileOtpSent(true);
        setMobileDemoHint(res.demoOtp || "");
      }

      if (res.demoOtp) {
        toast.info(`${isEmail ? "Email" : "Mobile"} OTP: ${res.demoOtp}`);
      } else {
        toast.success(res.message || "OTP sent!");
      }
    } catch (err) {
      toast.error(err?.message || "Could not send OTP.");
    } finally {
      if (isEmail) setEmailBusy(false);
      else setMobileBusy(false);
    }
  };

  const handleVerifyChannelOtp = async (channel) => {
    const isEmail = channel === "email";
    const identifier = isEmail ? formData.email.trim() : formData.phoneNumber.trim();
    const otp = (isEmail ? emailOtp : mobileOtp).trim();

    if (!otp) {
      toast.error("Please enter the 6-digit OTP.");
      return;
    }

    if (isEmail) setEmailBusy(true);
    else setMobileBusy(true);

    try {
      const res = await dispatch(
        verifyOtp({ identifier, channel, purpose: "register", otp })
      ).unwrap();

      if (isEmail) setEmailVerified(true);
      else setMobileVerified(true);
      toast.success(res.message || "Verified!");
    } catch (err) {
      toast.error(err?.message || "Invalid OTP.");
    } finally {
      if (isEmail) setEmailBusy(false);
      else setMobileBusy(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!emailVerified || !mobileVerified) {
      toast.error("Please verify both your email and mobile number via OTP first.");
      return;
    }
    dispatch(registerUser(formData));
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white w-full max-w-md p-6 rounded-xl shadow-2xl max-h-[88vh] overflow-y-auto"
            initial={{ y: -40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -40, opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <div className="flex justify-between items-center mb-4">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">Join PareekHub</h2>
                <p className="text-xs text-gray-500">Email &amp; Mobile OTP verified registration</p>
              </div>
              <button
                onClick={onClose}
                className="text-gray-500 hover:text-gray-700 text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            {error && (
              <p className="text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 text-sm mb-3">
                {error.message || error.error || "Registration failed"}
              </p>
            )}

            <form onSubmit={handleSubmit} className="space-y-3">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  name="fullName"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Enter your full name"
                  value={formData.fullName}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Username</label>
                  <input
                    type="text"
                    name="username"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    placeholder="username"
                    value={formData.username}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
                  <select
                    name="role"
                    className="w-full p-2 border border-gray-300 rounded-md"
                    value={formData.role}
                    onChange={handleChange}
                    required
                  >
                    <option value="learner">Learner</option>
                    <option value="examinee">Examinee</option>
                    <option value="trainer">Trainer</option>
                  </select>
                </div>
              </div>

              {/* Email + OTP Verification */}
              <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Email Address</label>
                  {emailVerified && (
                    <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                      ✓ Email Verified
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="email"
                    name="email"
                    className="flex-1 p-2 border border-gray-300 rounded-md bg-white text-sm"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                  {!emailVerified && (
                    <button
                      type="button"
                      onClick={() => handleSendChannelOtp("email")}
                      disabled={emailBusy}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 whitespace-nowrap"
                    >
                      {emailBusy ? "..." : emailOtpSent ? "Resend" : "Send OTP"}
                    </button>
                  )}
                </div>
                {emailDemoHint && !emailVerified && (
                  <p className="text-xs text-blue-700">
                    Email OTP: <strong className="font-mono">{emailDemoHint}</strong>
                  </p>
                )}
                {emailOtpSent && !emailVerified && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={emailOtp}
                      onChange={(e) => setEmailOtp(e.target.value)}
                      placeholder="6-digit Email OTP"
                      className="flex-1 p-2 border border-gray-300 rounded-md bg-white text-sm font-mono tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyChannelOtp("email")}
                      disabled={emailBusy}
                      className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-md hover:bg-emerald-700"
                    >
                      Verify
                    </button>
                  </div>
                )}
              </div>

              {/* Mobile Number + OTP Verification */}
              <div className="p-3 rounded-lg bg-gray-50 border border-gray-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium text-gray-700">Mobile Number</label>
                  {mobileVerified && (
                    <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                      ✓ Mobile Verified
                    </span>
                  )}
                </div>
                <div className="flex gap-2">
                  <input
                    type="tel"
                    name="phoneNumber"
                    className="flex-1 p-2 border border-gray-300 rounded-md bg-white text-sm"
                    placeholder="7023350404 or +917023350404"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                  {!mobileVerified && (
                    <button
                      type="button"
                      onClick={() => handleSendChannelOtp("mobile")}
                      disabled={mobileBusy}
                      className="px-3 py-1.5 bg-blue-600 text-white text-xs font-semibold rounded-md hover:bg-blue-700 whitespace-nowrap"
                    >
                      {mobileBusy ? "..." : mobileOtpSent ? "Resend" : "Send OTP"}
                    </button>
                  )}
                </div>
                {mobileDemoHint && !mobileVerified && (
                  <p className="text-xs text-blue-700">
                    Mobile OTP: <strong className="font-mono">{mobileDemoHint}</strong>
                  </p>
                )}
                {mobileOtpSent && !mobileVerified && (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      maxLength={6}
                      value={mobileOtp}
                      onChange={(e) => setMobileOtp(e.target.value)}
                      placeholder="6-digit Mobile OTP"
                      className="flex-1 p-2 border border-gray-300 rounded-md bg-white text-sm font-mono tracking-widest"
                    />
                    <button
                      type="button"
                      onClick={() => handleVerifyChannelOtp("mobile")}
                      disabled={mobileBusy}
                      className="px-3 py-1.5 bg-emerald-600 text-white text-xs font-semibold rounded-md hover:bg-emerald-700"
                    >
                      Verify
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input
                  type="password"
                  name="password"
                  className="w-full p-2 border border-gray-300 rounded-md"
                  placeholder="Enter password (min 6 chars)"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading || !emailVerified || !mobileVerified}
                className="w-full bg-blue-600 text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
              >
                {loading
                  ? "Registering..."
                  : emailVerified && mobileVerified
                  ? "Complete Registration"
                  : "Verify Email & Mobile OTP to Register"}
              </button>
            </form>

            <p className="text-center text-sm mt-3">
              Already have an account?{" "}
              <button onClick={onLoginClick} className="text-blue-600 hover:underline font-medium">
                Login here
              </button>
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default Register;
