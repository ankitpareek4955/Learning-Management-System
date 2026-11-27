import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { fetchExams, enrollExam, fetchEnrolledExams } from "../redux/examSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { motion } from "framer-motion";
import PaymentModal from "../components/PaymentModal";

const ExamList = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { exams, enrolledExams, status, error } = useSelector((state) => state.exam);
  const { user, token } = useSelector((state) => state.auth);

  const [selectedType, setSelectedType] = useState("All");
  const [priceFilter, setPriceFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [paymentExam, setPaymentExam] = useState(null);
  const examsPerPage = 6;

  useEffect(() => {
    dispatch(fetchExams());
    if (token) {
      dispatch(fetchEnrolledExams());
    }
  }, [dispatch, token]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const isExamUnlocked = (exam) => {
    const price = Number(exam.price) || 0;
    if (price === 0) return true;
    if (user?.role === "admin" || user?.role === "trainer") return true;
    return enrolledExams?.some((e) => (e._id || e) === exam._id);
  };

  const handleStartOrPay = async (exam) => {
    if (!token) {
      toast.info("Please login to take this test.");
      return;
    }

    const price = Number(exam.price) || 0;
    const unlocked = isExamUnlocked(exam);

    if (price > 0 && !unlocked) {
      setPaymentExam(exam);
      return;
    }

    if (price === 0 && !enrolledExams?.some((e) => (e._id || e) === exam._id)) {
      try {
        await dispatch(enrollExam(exam._id)).unwrap();
        dispatch(fetchEnrolledExams());
      } catch {
        // Already enrolled or trainer/admin; proceed to test
      }
    }

    navigate(`/exam/start/${exam._id}`);
  };

  const filteredExams = exams.filter((exam) => {
    const matchType = selectedType === "All" || exam.type === selectedType;
    const price = Number(exam.price) || 0;
    const matchPrice =
      priceFilter === "All" ||
      (priceFilter === "Free" && price === 0) ||
      (priceFilter === "Paid" && price > 0);
    const matchSearch =
      exam.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.subject?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      exam.category?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchType && matchPrice && matchSearch;
  });

  const indexOfLast = currentPage * examsPerPage;
  const indexOfFirst = indexOfLast - examsPerPage;
  const currentExams = filteredExams.slice(indexOfFirst, indexOfLast);
  const totalPages = Math.ceil(filteredExams.length / examsPerPage);

  if (status === "loading" && exams.length === 0) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <motion.div
          className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin"
          initial={{ scale: 0 }}
          animate={{ scale: 1, rotate: 360 }}
          transition={{ duration: 0.8, ease: "easeInOut", repeat: Infinity }}
        />
      </div>
    );
  }

  if (error && exams.length === 0) {
    const errText = typeof error === "string" ? error : error.message || error.error || "Failed to load tests.";
    return (
      <div className="flex items-center justify-center h-screen">
        <p className="text-red-500 text-lg font-semibold">Error: {errText}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <motion.h2
        className="text-3xl font-bold text-gray-800 mb-3 text-center"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        Explore Available Tests &amp; Exams
      </motion.h2>
      <p className="text-center text-gray-600 mb-8">
        Sharpen your skills with free practice tests or earn verified certificates with pro exams.
      </p>

      {/* Search Bar */}
      <div className="mb-6 flex justify-center">
        <input
          type="text"
          value={searchTerm}
          onChange={handleSearchChange}
          placeholder="Search tests by title, subject, or category..."
          className="w-full sm:w-2/3 lg:w-1/2 px-4 py-2 border border-gray-300 rounded-lg shadow-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Filter Buttons */}
      <div className="flex flex-wrap justify-center gap-3 mb-4">
        {["All", "Practice Test", "Certification Exam"].map((type) => (
          <button
            key={type}
            onClick={() => {
              setSelectedType(type);
              setCurrentPage(1);
            }}
            className={`px-5 py-2 rounded-full text-sm font-medium transition shadow ${
              selectedType === type
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-800 hover:bg-blue-100"
            }`}
          >
            {type}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap justify-center gap-3 mb-10">
        {["All", "Free", "Paid"].map((tier) => (
          <button
            key={tier}
            onClick={() => {
              setPriceFilter(tier);
              setCurrentPage(1);
            }}
            className={`px-4 py-1.5 rounded-full text-xs font-semibold transition border ${
              priceFilter === tier
                ? "bg-gray-900 text-white border-gray-900"
                : "bg-white text-gray-700 border-gray-300 hover:bg-gray-100"
            }`}
          >
            {tier === "All" ? "All Pricing" : `${tier} Tests`}
          </button>
        ))}
      </div>

      {/* Exam Cards */}
      {currentExams.length === 0 ? (
        <p className="text-gray-600 text-center text-lg">No tests found.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
          {currentExams.map((exam) => {
            const price = Number(exam.price) || 0;
            const unlocked = isExamUnlocked(exam);

            return (
              <motion.div
                key={exam._id}
                className="bg-white p-6 rounded-2xl shadow-md hover:shadow-lg transition hover:-translate-y-1 flex flex-col justify-between border border-gray-200"
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                viewport={{ once: true }}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="inline-block px-3 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded-full">
                      {exam.type}
                    </span>
                    <span
                      className={`inline-block px-3 py-1 text-xs font-bold rounded-full ${
                        price === 0
                          ? "bg-green-100 text-green-700"
                          : "bg-amber-100 text-amber-800"
                      }`}
                    >
                      {price === 0 ? "FREE" : `₹${price}`}
                    </span>
                  </div>

                  <h3 className="text-xl font-semibold text-gray-800 mb-2">
                    {exam.title}
                  </h3>
                  <p className="text-sm text-gray-500 mb-1">Code: {exam.code}</p>
                  <p className="text-sm text-gray-500 mb-1">Subject: {exam.subject}</p>
                  <p className="text-sm text-gray-500 mb-1">Category: {exam.category}</p>
                  <p className="text-sm text-gray-500 mb-1">Time Limit: {exam.timeLimit} min</p>
                  <p className="text-sm text-gray-500 mb-1">Questions: {exam.numQuestions}</p>
                  <p className="text-sm text-gray-500">Total Marks: {exam.totalMarks}</p>
                </div>

                <div className="mt-5">
                  <button
                    onClick={() => handleStartOrPay(exam)}
                    className={`w-full py-2.5 text-white font-semibold rounded-lg transition ${
                      price === 0 || unlocked
                        ? "bg-blue-600 hover:bg-blue-700"
                        : "bg-emerald-600 hover:bg-emerald-700"
                    }`}
                  >
                    {price === 0
                      ? "Start Free Test"
                      : unlocked
                      ? "Start Test (Unlocked)"
                      : `Pay ₹${price} & Unlock Test`}
                  </button>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="mt-10 flex flex-col items-center space-y-4">
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className={`px-4 py-2 rounded-md text-sm font-medium border transition ${
                currentPage === 1
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "text-white bg-blue-600 hover:bg-blue-700"
              }`}
            >
              Prev
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className={`px-4 py-2 rounded-md text-sm font-medium border transition ${
                currentPage === totalPages
                  ? "bg-gray-200 text-gray-500 cursor-not-allowed"
                  : "text-white bg-blue-600 hover:bg-blue-700"
              }`}
            >
              Next
            </button>
          </div>
          <p className="text-sm text-gray-600">
            Page <span className="font-semibold">{currentPage}</span> of{" "}
            <span className="font-semibold">{totalPages}</span>
          </p>
        </div>
      )}

      <PaymentModal
        item={paymentExam}
        itemType="exam"
        token={token}
        isOpen={Boolean(paymentExam)}
        onClose={() => {
          const paidExamId = paymentExam?._id;
          const wasUnlocked = paidExamId && enrolledExams?.some((e) => (e._id || e) === paidExamId);
          setPaymentExam(null);
          if (wasUnlocked) {
            navigate(`/exam/start/${paidExamId}`);
          }
        }}
        onSuccess={() => {
          dispatch(fetchEnrolledExams());
        }}
      />
    </div>
  );
};

export default ExamList;
