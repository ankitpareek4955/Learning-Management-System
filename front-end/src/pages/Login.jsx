import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { loginUser, loginWithOtp, sendOtp, resetAuthState } from "../redux/authSlice";
import { toast } from "react-toastify";

function Login({ isOpen, onClose, onRegisterClick }) {
  const [authMode, setAuthMode] = useState("password"); // "password" | "otp"
  const [otpChannel, setOtpChannel] = useState("email"); // "email" | "mobile"
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [sendingOtp, setSendingOtp] = useState(false);
  const [demoOtpHint, setDemoOtpHint] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, success } = useSelector((state) => state.auth);

  useEffect(() => {
    if (success) {
      toast.success("Logged in successfully!");
      onClose();
      dispatch(resetAuthState());
    }
  }, [success, dispatch, onClose]);

  const handlePasswordLogin = (e) => {
    e.preventDefault();
    dispatch(loginUser({ identifier, password }));
  };

  const handleSendLoginOtp = async () => {
    if (!identifier.trim()) {
      toast.error(otpChannel === "email" ? "Enter your email first." : "Enter your mobile number first.");
      return;
    }
    setSendingOtp(true);
    setDemoOtpHint("");
    try {
      const res = await dispatch(
        sendOtp({ identifier, channel: otpChannel, purpose: "login" })
      ).unwrap();
      setOtpSent(true);
      if (res.demoOtp) {
        setDemoOtpHint(res.demoOtp);
        toast.info(`Demo OTP: ${res.demoOtp}`);
      } else {
        toast.success(res.message || "OTP sent!");
      }
    } catch (err) {
      toast.error(err?.message || "Failed to send OTP.");
    } finally {
      setSendingOtp(false);
    }
  };

  const handleOtpLogin = (e) => {
    e.preventDefault();
    dispatch(loginWithOtp({ identifier, channel: otpChannel, otp }));
  };

  const handleForgotPassword = () => {
    onClose();
    navigate("/forgot-password");
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black/40 backdrop-blur-md z-50 p-4">
      <motion.div
        initial={{ opacity: 0, y: -40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -40 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
        className="bg-white w-full max-w-md p-6 rounded-xl shadow-2xl"
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-900">Login to PareekHub</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 text-2xl leading-none">
            &times;
          </button>
        </div>

        {/* Auth Mode Tabs */}
        <div className="grid grid-cols-2 gap-2 mb-4 bg-gray-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => {
              setAuthMode("password");
              dispatch(resetAuthState());
            }}
            className={`py-2 text-sm font-semibold rounded-md transition ${
              authMode === "password" ? "bg-white text-blue-600 shadow" : "text-gray-600"
            }`}
          >
            Password Login
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode("otp");
              dispatch(resetAuthState());
            }}
            className={`py-2 text-sm font-semibold rounded-md transition ${
              authMode === "otp" ? "bg-white text-blue-600 shadow" : "text-gray-600"
            }`}
          >
            OTP Login
          </button>
        </div>

        {error && (
          <p className="text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 text-sm mb-3">
            {error.message || error.error || "Authentication failed"}
          </p>
        )}

        {authMode === "password" ? (
          <form onSubmit={handlePasswordLogin} className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email or Mobile Number
              </label>
              <input
                type="text"
                className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="ankitpareek2005@gmail.com or 7023350404"
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
              <input
                type="password"
                className="w-full p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <div className="text-right mt-1">
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 transition"
            >
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleOtpLogin} className="space-y-3">
            {/* Channel Selector */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => {
                  setOtpChannel("email");
                  setOtpSent(false);
                  setDemoOtpHint("");
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded border ${
                  otpChannel === "email"
                    ? "bg-blue-50 border-blue-600 text-blue-700"
                    : "border-gray-300 text-gray-600"
                }`}
              >
                Email OTP
              </button>
              <button
                type="button"
                onClick={() => {
                  setOtpChannel("mobile");
                  setOtpSent(false);
                  setDemoOtpHint("");
                }}
                className={`flex-1 py-1.5 text-xs font-semibold rounded border ${
                  otpChannel === "mobile"
                    ? "bg-blue-50 border-blue-600 text-blue-700"
                    : "border-gray-300 text-gray-600"
                }`}
              >
                Mobile OTP
              </button>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {otpChannel === "email" ? "Registered Email" : "Registered Mobile Number"}
              </label>
              <div className="flex gap-2">
                <input
                  type={otpChannel === "email" ? "email" : "tel"}
                  className="flex-1 p-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder={otpChannel === "email" ? "ankitpareek2005@gmail.com" : "7023350404"}
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  required
                />
                <button
                  type="button"
                  onClick={handleSendLoginOtp}
                  disabled={sendingOtp}
                  className="px-3 py-2 bg-gray-900 text-white text-xs font-semibold rounded-md hover:bg-gray-800 whitespace-nowrap"
                >
                  {sendingOtp ? "Sending..." : otpSent ? "Resend OTP" : "Send OTP"}
                </button>
              </div>
            </div>

            {demoOtpHint && (
              <p className="text-xs text-blue-700 bg-blue-50 border border-blue-200 rounded px-2.5 py-1.5">
                Verification OTP: <strong className="font-mono">{demoOtpHint}</strong>
              </p>
            )}

            {otpSent && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Enter 6-Digit OTP
                </label>
                <input
                  type="text"
                  maxLength={6}
                  className="w-full p-2.5 border border-gray-300 rounded-md tracking-widest font-mono text-center text-lg focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  placeholder="123456"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={!otpSent || loading}
              className="w-full bg-blue-600 text-white py-2.5 rounded-md font-semibold hover:bg-blue-700 disabled:opacity-50 transition"
            >
              {loading ? "Verifying..." : "Verify OTP & Login"}
            </button>
          </form>
        )}

        <div className="mt-4 text-center text-sm">
          <p>
            Don&apos;t have an account?{" "}
            <button onClick={onRegisterClick} className="text-blue-600 underline font-medium">
              Register
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
}

export default Login;
