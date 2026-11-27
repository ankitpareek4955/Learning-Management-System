import React, { useEffect, useState } from "react";
import axios from "axios";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { API_BASE_URL } from "../config/api";

const PaymentsPage = ({ adminMode = false }) => {
  const { token, user } = useSelector((state) => state.auth);
  const [payments, setPayments] = useState([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPayments = async () => {
      if (!token) {
        setError("Please login to view payments.");
        setLoading(false);
        return;
      }

      try {
        const endpoint = adminMode ? `${API_BASE_URL}/api/payments/all` : `${API_BASE_URL}/api/payments/my`;
        const res = await axios.get(endpoint, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPayments(res.data.payments || []);
        setTotalRevenue(res.data.totalRevenue || 0);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load payment records.");
      } finally {
        setLoading(false);
      }
    };

    fetchPayments();
  }, [token, adminMode]);

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 md:px-10">
      <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-lg p-6 md:p-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b pb-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">
              {adminMode ? "Platform Payments & Revenue" : "My Payment History"}
            </h1>
            <p className="text-gray-600 text-sm mt-1">
              {adminMode
                ? "Track all course checkouts and transaction statuses across PareekHub."
                : "View your course enrollment receipts and transaction IDs."}
            </p>
          </div>
          <div className="flex gap-3">
            {adminMode && user?.role === "admin" && (
              <Link
                to="/admin/Dash"
                className="px-4 py-2 bg-gray-800 text-white rounded-md hover:bg-gray-900 text-sm font-medium"
              >
                Admin Dashboard
              </Link>
            )}
            <Link
              to="/courses"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-sm font-medium"
            >
              Browse Courses
            </Link>
          </div>
        </div>

        {adminMode && !loading && !error && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-blue-700">₹{totalRevenue}</p>
            </div>
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <p className="text-sm text-gray-600">Total Transactions</p>
              <p className="text-2xl font-bold text-green-700">{payments.length}</p>
            </div>
          </div>
        )}

        {loading && <p className="text-center text-gray-600 py-8">Loading payments...</p>}
        {error && <p className="text-center text-red-600 py-6">{error}</p>}

        {!loading && !error && payments.length === 0 && (
          <div className="text-center py-10 space-y-3">
            <p className="text-gray-600 text-lg">No payment transactions recorded yet.</p>
            <Link
              to="/courses"
              className="inline-block px-5 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
            >
              Explore Courses
            </Link>
          </div>
        )}

        {!loading && !error && payments.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-100 text-gray-700 text-sm uppercase">
                  <th className="p-3 border-b">Transaction ID</th>
                  <th className="p-3 border-b">Item</th>
                  {adminMode && <th className="p-3 border-b">Learner</th>}
                  <th className="p-3 border-b">Method</th>
                  <th className="p-3 border-b">Amount</th>
                  <th className="p-3 border-b">Status</th>
                  <th className="p-3 border-b">Date</th>
                </tr>
              </thead>
              <tbody className="divide-y text-sm">
                {payments.map((payment) => (
                  <tr key={payment._id} className="hover:bg-gray-50">
                    <td className="p-3 font-mono text-xs text-gray-700">{payment.transactionId}</td>
                    <td className="p-3">
                      {payment.itemType === "exam" && payment.examId?._id ? (
                        <Link
                          to={`/exam/start/${payment.examId._id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          <span className="mr-2 px-1.5 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                            Test
                          </span>
                          {payment.examId.title}
                        </Link>
                      ) : payment.courseId?._id ? (
                        <Link
                          to={`/CourseDetails/${payment.courseId._id}`}
                          className="text-blue-600 hover:underline font-medium"
                        >
                          <span className="mr-2 px-1.5 py-0.5 text-xs bg-blue-100 text-blue-700 rounded">
                            Course
                          </span>
                          {payment.courseId.title}
                        </Link>
                      ) : (
                        "Item removed"
                      )}
                    </td>
                    {adminMode && (
                      <td className="p-3 text-gray-700">
                        {payment.userId?._id ? (
                          <Link to={`/users/${payment.userId._id}`} className="text-blue-600 hover:underline">
                            {payment.userId.fullName || payment.userId.username || payment.userId.email}
                          </Link>
                        ) : (
                          "Unknown user"
                        )}
                      </td>
                    )}
                    <td className="p-3 text-gray-700">
                      {payment.paymentDetails || payment.paymentMethod?.toUpperCase()}
                    </td>
                    <td className="p-3 font-semibold text-gray-900">
                      {payment.amount === 0 ? "Free" : `₹${payment.amount}`}
                    </td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold ${
                          payment.paymentStatus === "successful"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>
                    <td className="p-3 text-gray-600">
                      {payment.createdAt ? new Date(payment.createdAt).toLocaleDateString() : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentsPage;
