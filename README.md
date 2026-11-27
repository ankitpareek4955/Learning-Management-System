<h1 align="center">🎓 PareekHub - Learning Management System</h1>

A full-featured Learning Management System (LMS) web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Users can browse and enroll in video courses, take free practice tests and paid certification exams, complete checkout with multiple payment options, and view receipts. Admins and trainers can manage courses, tests, users, and platform revenue.

## 🌐 Live Links

| Resource | URL |
| :--- | :--- |
| **Live App (Vercel)** | [https://front-end-rosy-sigma.vercel.app](https://front-end-rosy-sigma.vercel.app) |
| **Courses Catalog** | [https://front-end-rosy-sigma.vercel.app/courses](https://front-end-rosy-sigma.vercel.app/courses) |
| **Free & Paid Tests** | [https://front-end-rosy-sigma.vercel.app/exams](https://front-end-rosy-sigma.vercel.app/exams) |
| **Payment History** | [https://front-end-rosy-sigma.vercel.app/payments](https://front-end-rosy-sigma.vercel.app/payments) |
| **Backend API (Render)** | [https://learning-management-system-0027.onrender.com](https://learning-management-system-0027.onrender.com) |
| **GitHub Repository** | [https://github.com/ankitpareek4955/Learning-Management-System](https://github.com/ankitpareek4955/Learning-Management-System) |

> **Note:** The Render free-tier backend may take ~30–50 seconds to wake up on the first request after inactivity.

## ✨ Features

- User Authentication & Role-Based Access Control (Learner, Trainer, Examinee, Admin)
- Browse, Search, Filter & Enroll in Courses (Free & Paid)
- Embedded YouTube & Direct Video Lesson Playback
- Free Practice Tests & Paid Certification Exams with Timer, Scoring & Certificates
- Multi-Option Checkout (**UPI**, **Credit/Debit Card**, **Net Banking**, **Wallets**) & Transaction Receipts
- Admin Dashboard for Managing Users, Courses, Exams, and Revenue (`/admin/payments`)

## 🛠️ Tech Stack

### Frontend
- React 18 & Vite
- Redux Toolkit
- React Router
- Tailwind CSS & Framer Motion

### Backend
- Node.js & Express.js
- MongoDB Atlas (Mongoose)
- JWT Authentication & Bcrypt

## 🛠️ Local Installation

### 1. Clone the Repository

```bash
git clone https://github.com/ankitpareek4955/Learning-Management-System.git
cd Learning-Management-System
```

### 2. Configure, Seed & Run Backend

```bash
cd back-end
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, CLIENT_URL (and optional Cloudinary / Brevo SMTP keys)
npm install
node seedCourses.js   # Optional: seed 8 YouTube courses
node seedExams.js     # Optional: seed 3 free + 3 paid tests
npm start
```

### 3. Configure & Run Frontend

```bash
cd ../front-end
cp .env.example .env
# Set VITE_API_URL (e.g. http://localhost:5000 locally or https://learning-management-system-0027.onrender.com)
npm install
npm run dev
```
