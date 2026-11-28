import React, { useState, useMemo } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../config/api";

const PAYMENT_TABS = [
  { id: "upi", label: "UPI & QR", hint: "Instant Scan & Pay or UPI ID" },
  { id: "card", label: "Card", hint: "Live Card Preview · Visa / Master / RuPay" },
  { id: "netbanking", label: "Net Banking", hint: "Direct Bank Transfer" },
  { id: "wallet", label: "Wallets / Pay Later", hint: "Instant Wallets & Zero-Cost Pay Later" },
];

const BANKS = [
  { name: "State Bank of India", code: "SBI", color: "bg-blue-700" },
  { name: "HDFC Bank", code: "HDFC", color: "bg-indigo-700" },
  { name: "ICICI Bank", code: "ICICI", color: "bg-orange-600" },
  { name: "Axis Bank", code: "AXIS", color: "bg-rose-700" },
  { name: "Kotak Mahindra Bank", code: "KOTAK", color: "bg-red-700" },
];

const WALLETS = [
  { name: "Paytm Wallet", badge: "Instant" },
  { name: "Amazon Pay", badge: "5% Cashback" },
  { name: "PhonePe Wallet", badge: "Fast" },
  { name: "Simpl Pay Later", badge: "Pay in 15 Days" },
];

const QUICK_COUPONS = [
  { code: "PAREEK10", label: "10% OFF" },
  { code: "WELCOME20", label: "20% OFF" },
  { code: "STUDENT50", label: "50% OFF" },
];

function detectCardBrand(num) {
  const digits = num.replace(/\s+/g, "");
  if (digits.startsWith("4")) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "MASTERCARD";
  if (/^(60|65|81|82)/.test(digits)) return "RUPAY";
  return "CARD";
}

function formatCardDisplay(num) {
  const digits = num.replace(/\D/g, "").slice(0, 16);
  const padded = digits.padEnd(16, "•");
  return padded.match(/.{1,4}/g).join(" ");
}

const PaymentModal = ({ course, item, itemType = "course", token, isOpen, onClose, onSuccess }) => {
  const targetItem = item || course;
  const resolvedType = item ? itemType : "course";
  const isExam = resolvedType === "exam";

  const [method, setMethod] = useState("upi");
  const [upiId, setUpiId] = useState("");
  const [cardHolder, setCardHolder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvv, setCvv] = useState("");
  const [bankName, setBankName] = useState(BANKS[0].name);
  const [walletProvider, setWalletProvider] = useState(WALLETS[0].name);

  const [couponInput, setCouponInput] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState(null);
  const [applyingCoupon, setApplyingCoupon] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  const basePrice = Number(targetItem?.price) || 0;
  const finalPrice = appliedCoupon ? appliedCoupon.finalAmount : basePrice;
  const discountAmount = appliedCoupon ? appliedCoupon.discountAmount : 0;

  const cardBrand = useMemo(() => detectCardBrand(cardNumber), [cardNumber]);

  if (!isOpen || !targetItem) return null;

  const handleApplyCoupon = async (codeOverride) => {
    const code = (codeOverride ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponInput(code);
    setApplyingCoupon(true);
    setError("");

    try {
      const res = await axios.post(
        `${API_BASE_URL}/api/payments/apply-coupon`,
        {
          ...(isExam ? { examId: targetItem._id } : { courseId: targetItem._id }),
          couponCode: code,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setAppliedCoupon(res.data);
      toast.success(res.data.message);
    } catch (err) {
      setAppliedCoupon(null);
      const msg = err.response?.data?.message || "Invalid coupon code";
      toast.error(msg);
    } finally {
      setApplyingCoupon(false);
    }
  };

  const handlePay = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    const paymentDetails =
      method === "upi"
        ? { upiId }
        : method === "card"
        ? { cardHolder, cardNumber, expiry, cvv }
        : method === "netbanking"
        ? { bankName }
        : { walletProvider };

    const payload = {
      ...(isExam ? { examId: targetItem._id } : { courseId: targetItem._id }),
      paymentMethod: method,
      paymentDetails,
      couponCode: appliedCoupon?.couponCode || "",
    };

    try {
      const response = await axios.post(`${API_BASE_URL}/api/payments/checkout`, payload, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setReceipt(response.data.payment);
      toast.success(response.data.message || "Payment successful!");
      if (onSuccess) {
        onSuccess(response.data);
      }
    } catch (err) {
      const msg = err.response?.data?.message || "Payment failed. Please check your details.";
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDownloadReceipt = () => {
    if (!receipt) return;
    const text = [
      "PAREEKHUB PAYMENT RECEIPT",
      "====================================",
      `Transaction ID : ${receipt.transactionId}`,
      `Item           : ${targetItem.title} (${resolvedType.toUpperCase()})`,
      `Original Price : INR ${receipt.originalAmount ?? receipt.amount}`,
      `Discount       : INR ${receipt.discountAmount || 0}${receipt.couponCode ? ` (${receipt.couponCode})` : ""}`,
      `Amount Paid    : INR ${receipt.amount}`,
      `Payment Method : ${receipt.paymentDetails || receipt.paymentMethod}`,
      `Status         : ${receipt.paymentStatus.toUpperCase()}`,
      `Date           : ${new Date().toLocaleString()}`,
      "====================================",
      "Support: +91 7023350404 | ankitpareek2005@gmail.com",
    ].join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${receipt.transactionId}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-sm p-4 overflow-y-auto">
      <div className="bg-white text-gray-900 w-full max-w-2xl rounded-2xl shadow-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-800 to-blue-600 text-white px-6 py-4 flex justify-between items-center">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 text-xs font-bold bg-white/20 rounded-full">
                PareekHub Pay
              </span>
              <span className="text-xs text-blue-100">256-bit Encrypted Checkout</span>
            </div>
            <h3 className="text-xl font-bold mt-1 line-clamp-1">{targetItem.title}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/90 hover:text-white text-2xl leading-none"
            aria-label="Close checkout"
          >
            &times;
          </button>
        </div>

        {receipt ? (
          <div className="p-6 space-y-4 text-center">
            <div className="w-16 h-16 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl font-bold">
              ✓
            </div>
            <h4 className="text-2xl font-bold text-gray-900">Payment Confirmed</h4>
            <p className="text-gray-600">
              {isExam ? (
                <>
                  Test unlocked! You can start <strong>{targetItem.title}</strong> immediately.
                </>
              ) : (
                <>
                  Course unlocked! Enjoy full access to all lessons in <strong>{targetItem.title}</strong>.
                </>
              )}
            </p>
            <div className="bg-gray-50 border rounded-xl p-4 text-left text-sm space-y-1.5">
              <p><strong>Transaction ID:</strong> <span className="font-mono">{receipt.transactionId}</span></p>
              <p><strong>Amount Paid:</strong> ₹{receipt.amount} {receipt.couponCode && <span className="text-green-600">(Saved ₹{receipt.discountAmount} with {receipt.couponCode})</span>}</p>
              <p><strong>Method:</strong> {receipt.paymentDetails || receipt.paymentMethod?.toUpperCase()}</p>
              <p><strong>Status:</strong> <span className="text-green-600 font-semibold uppercase">{receipt.paymentStatus}</span></p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={handleDownloadReceipt}
                className="px-4 py-2 border border-gray-300 text-gray-800 rounded-lg hover:bg-gray-100 font-medium text-sm"
              >
                ⬇ Download Receipt
              </button>
              <Link
                to="/payments"
                onClick={onClose}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-lg hover:bg-blue-50 font-medium text-sm"
              >
                View Payment History
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-semibold text-sm"
              >
                {isExam ? "Start Test Now" : "Start Learning"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-6 space-y-5">
            {/* Price & Promo Code Section */}
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs uppercase tracking-wider text-gray-500 font-semibold">
                    {isExam ? "Certification Exam Fee" : "Course Tuition"}
                  </p>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-extrabold text-blue-700">₹{finalPrice}</span>
                    {discountAmount > 0 && (
                      <span className="text-sm line-through text-gray-400">₹{basePrice}</span>
                    )}
                    {discountAmount > 0 && (
                      <span className="text-xs font-semibold text-green-700 bg-green-100 px-2 py-0.5 rounded-full">
                        Saved ₹{discountAmount}
                      </span>
                    )}
                  </div>
                </div>
                {appliedCoupon && (
                  <button
                    type="button"
                    onClick={() => {
                      setAppliedCoupon(null);
                      setCouponInput("");
                    }}
                    className="text-xs text-red-600 hover:underline"
                  >
                    Remove {appliedCoupon.couponCode}
                  </button>
                )}
              </div>

              {/* Coupon Input + Quick Chips */}
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                  placeholder="Promo code (e.g. PAREEK10)"
                  className="flex-1 px-3 py-1.5 text-sm border border-gray-300 rounded-lg bg-white uppercase focus:ring-2 focus:ring-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleApplyCoupon()}
                  disabled={applyingCoupon || !couponInput.trim()}
                  className="px-4 py-1.5 bg-slate-900 text-white text-xs font-semibold rounded-lg hover:bg-slate-800 disabled:opacity-50"
                >
                  {applyingCoupon ? "Applying..." : "Apply"}
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <span className="text-gray-500">Quick offers:</span>
                {QUICK_COUPONS.map((c) => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => handleApplyCoupon(c.code)}
                    className="px-2 py-0.5 bg-blue-50 text-blue-700 border border-blue-200 rounded hover:bg-blue-100 font-medium"
                  >
                    {c.code} ({c.label})
                  </button>
                ))}
              </div>
            </div>

            {/* Method Selector */}
            <div>
              <p className="text-sm font-semibold text-gray-700 mb-2">Choose Payment Option</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {PAYMENT_TABS.map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      setMethod(tab.id);
                      setError("");
                    }}
                    className={`py-2 px-3 rounded-lg border text-xs sm:text-sm font-semibold transition ${
                      method === tab.id
                        ? "bg-blue-600 text-white border-blue-600 shadow"
                        : "bg-gray-50 text-gray-700 border-gray-300 hover:bg-gray-100"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                {PAYMENT_TABS.find((t) => t.id === method)?.hint}
              </p>
            </div>

            {/* UPI + Scan & Pay QR */}
            {method === "upi" && (
              <div className="grid grid-cols-1 sm:grid-cols-5 gap-4 items-center bg-gray-50 border rounded-xl p-4">
                <div className="sm:col-span-2 flex flex-col items-center text-center">
                  <div className="bg-white p-2.5 rounded-lg border shadow-sm">
                    <svg viewBox="0 0 100 100" className="w-24 h-24 text-slate-900" fill="currentColor">
                      <rect x="6" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="13" y="13" width="12" height="12" />
                      <rect x="68" y="6" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="75" y="13" width="12" height="12" />
                      <rect x="6" y="68" width="26" height="26" rx="3" fill="none" stroke="currentColor" strokeWidth="5" />
                      <rect x="13" y="75" width="12" height="12" />
                      <rect x="42" y="10" width="6" height="6" />
                      <rect x="52" y="16" width="8" height="6" />
                      <rect x="40" y="28" width="14" height="6" />
                      <rect x="10" y="42" width="12" height="6" />
                      <rect x="30" y="44" width="14" height="10" />
                      <rect x="52" y="42" width="10" height="8" />
                      <rect x="70" y="44" width="20" height="6" />
                      <rect x="42" y="62" width="12" height="12" />
                      <rect x="62" y="60" width="10" height="8" />
                      <rect x="78" y="62" width="12" height="14" />
                      <rect x="44" y="82" width="18" height="8" />
                      <rect x="68" y="82" width="22" height="8" />
                    </svg>
                  </div>
                  <span className="text-[11px] text-gray-600 mt-1.5 font-medium">
                    Scan with GPay / PhonePe / Paytm
                  </span>
                </div>
                <div className="sm:col-span-3 space-y-2.5">
                  <label className="block text-sm font-medium text-gray-700">
                    Or Enter Your UPI ID
                  </label>
                  <input
                    type="text"
                    value={upiId}
                    onChange={(e) => setUpiId(e.target.value)}
                    placeholder="ankit@okaxis"
                    required
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {["@okaxis", "@ybl", "@paytm", "@oksbi"].map((suffix) => (
                      <button
                        key={suffix}
                        type="button"
                        onClick={() => {
                          const handle = (upiId.split("@")[0] || "pareekhub").trim();
                          setUpiId(`${handle}${suffix}`);
                        }}
                        className="px-2 py-0.5 text-xs bg-white border border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400"
                      >
                        {suffix}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Live 3D Card Preview + Form */}
            {method === "card" && (
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-700 text-white rounded-xl p-5 shadow-lg">
                  <div className="flex justify-between items-center mb-5">
                    <span className="text-xs uppercase tracking-widest text-blue-200">PareekHub Card</span>
                    <span className="text-sm font-extrabold tracking-wider bg-white/15 px-2.5 py-0.5 rounded">
                      {cardBrand}
                    </span>
                  </div>
                  <p className="font-mono text-lg sm:text-xl tracking-widest mb-4">
                    {formatCardDisplay(cardNumber)}
                  </p>
                  <div className="flex justify-between text-xs uppercase text-blue-100">
                    <div>
                      <p className="text-[10px] text-blue-300">Cardholder</p>
                      <p className="font-semibold text-sm">{cardHolder || "YOUR NAME"}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-[10px] text-blue-300">Expires</p>
                      <p className="font-semibold text-sm">{expiry || "MM/YY"}</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cardholder Name
                    </label>
                    <input
                      type="text"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      placeholder="Ankit Pareek"
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Card Number
                    </label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(e.target.value)}
                      placeholder="4111 2222 3333 4444"
                      maxLength={19}
                      required
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Expiry (MM/YY)
                      </label>
                      <input
                        type="text"
                        value={expiry}
                        onChange={(e) => setExpiry(e.target.value)}
                        placeholder="08/28"
                        maxLength={5}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CVV
                      </label>
                      <input
                        type="password"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value)}
                        placeholder="123"
                        maxLength={4}
                        required
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Net Banking */}
            {method === "netbanking" && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {BANKS.map((bank) => (
                    <button
                      key={bank.code}
                      type="button"
                      onClick={() => setBankName(bank.name)}
                      className={`p-2.5 rounded-lg border text-center transition ${
                        bankName === bank.name
                          ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200"
                          : "border-gray-200 hover:bg-gray-50"
                      }`}
                    >
                      <span className={`inline-block px-2 py-0.5 text-xs font-bold text-white rounded ${bank.color}`}>
                        {bank.code}
                      </span>
                      <p className="text-[11px] text-gray-700 mt-1 line-clamp-1">{bank.name}</p>
                    </button>
                  ))}
                </div>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {BANKS.map((bank) => (
                    <option key={bank.name} value={bank.name}>
                      {bank.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Wallets & Pay Later */}
            {method === "wallet" && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {WALLETS.map((wallet) => (
                  <button
                    key={wallet.name}
                    type="button"
                    onClick={() => setWalletProvider(wallet.name)}
                    className={`flex items-center justify-between px-3.5 py-2.5 rounded-lg border text-left transition ${
                      walletProvider === wallet.name
                        ? "border-blue-600 bg-blue-50 ring-2 ring-blue-200"
                        : "border-gray-200 hover:bg-gray-50"
                    }`}
                  >
                    <span className="text-sm font-semibold text-gray-800">{wallet.name}</span>
                    <span className="text-[11px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full">
                      {wallet.badge}
                    </span>
                  </button>
                ))}
              </div>
            )}

            {error && (
              <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2">
                {error}
              </p>
            )}

            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 disabled:opacity-60 shadow"
              >
                {submitting ? "Processing..." : `Pay ₹${finalPrice} Now`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
