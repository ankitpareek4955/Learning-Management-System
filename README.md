<h1 align="center">🎓 LMS - Learning Management System</h1>

A full-featured Learning Management System (LMS) web application built with the **MERN stack** (MongoDB, Express, React, Node.js). Users can browse, enroll in courses, track their progress, and make payments. Admins can manage courses, users, and track enrollments.

### Preview

Here are some screenshots of the Learning Management System:

![Image](https://github.com/user-attachments/assets/5c482ee5-c8be-4796-83f0-e72d8235942f)

![Image](https://github.com/user-attachments/assets/ea83184c-e190-451a-9c06-69a0ae1c2dfd)

![Image](https://github.com/user-attachments/assets/76c764cb-f8f0-457b-a355-0e1de9d86a9a)

![Image](https://github.com/user-attachments/assets/66876e27-6155-4458-8cf9-d1e905983aca)

## Features

- User Authentication (Register/Login)
- Browse and Enroll in Courses
- Course Progress Tracking
- Admin Dashboard for Managing Courses & Users
- Upload Videos, Course Content
- Role-based Access Control

## 🛠️ Tech Stack

### Frontend
- React.js
- Redux Toolkit
- React Router
- Tailwind CSS or Bootstrap

### Backend
- Node.js
- Express.js
- MongoDB (Mongoose)
- JWT for Auth

## 🛠️ Installation

### 1. Clone the Repository

```bash
git clone https://github.com/ankitpareek4955/Learning-Management-System.git
cd Learning-Management-System
```

### 2. Configure & Run Backend
```bash
cd back-end
cp .env.example .env
# Set MONGO_URI, JWT_SECRET, CLIENT_URL (and optional Cloudinary / Brevo SMTP keys)
npm install
npm start
```

### 3. Configure & Run Frontend
```bash
cd ../front-end
cp .env.example .env
# Set VITE_API_URL (e.g. http://localhost:5000 locally or your Render backend URL)
npm install
npm run dev
```

