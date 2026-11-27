import React, { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { API_BASE_URL } from "../config/api";

const PAYMENT_TABS = [
  { id: "upi", label: "UPI", hint: "Google Pay, PhonePe, Paytm, BHIM" },
  { id: "card", label: "Card", hint: "Credit / Debit Card" },
  { id: "netbanking", label: "Net Banking", hint: "Major Indian Banks" },
  { id: "wallet", label: "Wallet", hint: "Paytm, Amazon Pay, PhonePe" },
];

const BANKS = ["State Bank of India", "HDFC Bank", "ICICI Bank", "Axis Bank", "Kotak Mahindra Bank"];
const WALLETS = ["Paytm Wallet", "Amazon Pay", "PhonePe Wallet", "Mobikwik"];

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
  const [bankName, setBankName] = useState(BANKS[0]);
  const [walletProvider, setWalletProvider] = useState(WALLETS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState(null);

  if (!isOpen || !targetItem) return null;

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white text-gray-900 w-full max-w-lg rounded-xl shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-700 to-blue-500 text-white px-6 py-4 flex justify-between items-center">
          <div>
            <h3 className="text-xl font-bold">
              {isExam ? "Secure Test Checkout" : "Secure Course Checkout"}
            </h3>
            <p className="text-sm text-blue-100 line-clamp-1">{targetItem.title}</p>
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
            <div className="w-14 h-14 mx-auto rounded-full bg-green-100 text-green-600 flex items-center justify-center text-3xl font-bold">
              ✓
            </div>
            <h4 className="text-2xl font-bold text-gray-900">Payment Successful</h4>
            <p className="text-gray-600">
              {isExam ? (
                <>
                  You now have access to start <strong>{targetItem.title}</strong>.
                </>
              ) : (
                <>
                  You now have full access to all lessons in <strong>{targetItem.title}</strong>.
                </>
              )}
            </p>
            <div className="bg-gray-50 border rounded-lg p-4 text-left text-sm space-y-1">
              <p><strong>Transaction ID:</strong> {receipt.transactionId}</p>
              <p><strong>Amount Paid:</strong> ₹{receipt.amount}</p>
              <p><strong>Method:</strong> {receipt.paymentDetails || receipt.paymentMethod?.toUpperCase()}</p>
              <p><strong>Status:</strong> <span className="text-green-600 font-semibold uppercase">{receipt.paymentStatus}</span></p>
            </div>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/payments"
                onClick={onClose}
                className="px-4 py-2 border border-blue-600 text-blue-600 rounded-md hover:bg-blue-50 font-medium"
              >
                View Payment History
              </Link>
              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-semibold"
              >
                {isExam ? "Start Test Now" : "Start Learning"}
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handlePay} className="p-6 space-y-5">
            {/* Price Summary */}
            <div className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-4 py-3">
              <span className="text-sm font-medium text-gray-700">Total Payable</span>
              <span className="text-2xl font-bold text-blue-700">₹{targetItem.price}</span>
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
                    className={`py-2 px-3 rounded-lg border text-sm font-semibold transition ${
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

            {/* Method-Specific Fields */}
            {method === "upi" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  UPI ID
                </label>
                <input
                  type="text"
                  value={upiId}
                  onChange={(e) => setUpiId(e.target.value)}
                  placeholder="yourname@okaxis"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )}

            {method === "card" && (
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
                    placeholder="1234 5678 9012 3456"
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
            )}

            {method === "netbanking" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Your Bank
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {BANKS.map((bank) => (
                    <option key={bank} value={bank}>
                      {bank}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {method === "wallet" && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Select Wallet
                </label>
                <select
                  value={walletProvider}
                  onChange={(e) => setWalletProvider(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {WALLETS.map((wallet) => (
                    <option key={wallet} value={wallet}>
                      {wallet}
                    </option>
                  ))}
                </select>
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
                className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 text-white font-semibold rounded-md hover:bg-blue-700 disabled:opacity-60"
              >
                {submitting ? "Processing..." : `Pay ₹${targetItem.price}`}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default PaymentModal;
