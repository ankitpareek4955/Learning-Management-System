require("dotenv").config();
const bcrypt = require("bcryptjs");
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Course = require("./models/Course");
const Lesson = require("./models/Lesson");

const COURSES_DATA = [
  {
    title: "Complete HTML5 & CSS3 Web Design Bootcamp",
    description:
      "Build responsive, accessible, modern websites from scratch using semantic HTML5, CSS3 Flexbox, Grid, and mobile-first layouts.",
    category: "HTML & CSS",
    thumbnail: "https://i.ytimg.com/vi/mU6anWqZJcc/hqdefault.jpg",
    price: 0,
    duration: 6,
    courseLevel: "Beginner",
    certificationAvailable: true,
    prerequisites: ["No prior coding experience required", "Any modern browser & VS Code"],
    syllabus: [
      {
        title: "Module 1: Semantic HTML5 Foundations",
        description:
          "Document structure, headings, links, media tags, forms, tables, and accessibility best practices.",
      },
      {
        title: "Module 2: CSS3 Box Model, Flexbox & Grid",
        description:
          "Selectors, specificity, spacing, responsive Flexbox navigation bars, and multi-column CSS Grid layouts.",
      },
      {
        title: "Module 3: Responsive Design & Portfolio Project",
        description:
          "Media queries, CSS custom properties, transitions, and deploying a complete multi-section landing page.",
      },
    ],
    lessons: [
      {
        title: "HTML5 Crash Course & Semantic Markup",
        description:
          "Learn core HTML5 elements, page structure, forms, and semantic tags by building your first web page.",
        videoUrl: "https://www.youtube.com/watch?v=UB1O30fR-EE",
        unlocked: true,
      },
      {
        title: "CSS3 Styling, Flexbox & Box Model",
        description:
          "Master colors, typography, padding, margins, positioning, and clean layout techniques in CSS3.",
        videoUrl: "https://www.youtube.com/watch?v=yfoY53QXEnI",
        unlocked: false,
      },
      {
        title: "Complete Responsive HTML5 & CSS3 Walkthrough",
        description:
          "Put HTML5 and CSS3 together in a full end-to-end project covering Flexbox, Grid, and responsive breakpoints.",
        videoUrl: "https://www.youtube.com/watch?v=1Rs2ND1ryYc",
        unlocked: false,
      },
    ],
  },
  {
    title: "Modern JavaScript: From Fundamentals to Async",
    description:
      "Master JavaScript ES6+, functions, arrays, objects, DOM manipulation, Promises, async/await, and real-world browser projects.",
    category: "JavaScript",
    thumbnail: "https://i.ytimg.com/vi/PkZNo7MFNFg/hqdefault.jpg",
    price: 799,
    duration: 10,
    courseLevel: "Beginner",
    certificationAvailable: true,
    prerequisites: ["Basic HTML & CSS familiarity"],
    syllabus: [
      {
        title: "Module 1: Variables, Data Types & Control Flow",
        description:
          "let/const, operators, conditionals, loops, functions, scope, and clean ES6 arrow syntax.",
      },
      {
        title: "Module 2: Arrays, Objects & Higher-Order Methods",
        description:
          "map, filter, reduce, destructuring, spread/rest operators, and working with JSON data.",
      },
      {
        title: "Module 3: DOM Events & Asynchronous JavaScript",
        description:
          "Querying and updating the DOM, handling user events, Fetch API, Promises, and async/await.",
      },
    ],
    lessons: [
      {
        title: "JavaScript Core Syntax, Functions & Data Structures",
        description:
          "A complete guided tour through JavaScript fundamentals, variables, loops, objects, and ES6 features.",
        videoUrl: "https://www.youtube.com/watch?v=PkZNo7MFNFg",
        unlocked: true,
      },
      {
        title: "JavaScript Programming & Interactive DOM Projects",
        description:
          "Apply JavaScript in hands-on browser applications with event handling, state updates, and modular code.",
        videoUrl: "https://www.youtube.com/watch?v=jS4aFq5-91M",
        unlocked: false,
      },
    ],
  },
  {
    title: "React 18 & Modern Frontend Engineering",
    description:
      "Build fast, component-driven single-page applications with React 18, hooks, state management, routing, and reusable UI patterns.",
    category: "React",
    thumbnail: "https://i.ytimg.com/vi/bMknfKXIFA8/hqdefault.jpg",
    price: 1499,
    duration: 12,
    courseLevel: "Intermediate",
    certificationAvailable: true,
    prerequisites: ["HTML, CSS, and JavaScript ES6+ fundamentals"],
    syllabus: [
      {
        title: "Module 1: JSX, Components & Props",
        description:
          "Thinking in React, functional components, props composition, conditional rendering, and lists.",
      },
      {
        title: "Module 2: React Hooks & State Lifecycle",
        description:
          "useState, useEffect, useRef, custom hooks, controlled forms, and API data fetching.",
      },
      {
        title: "Module 3: Building Production React Applications",
        description:
          "Multi-component architecture, routing, performance tips, and building real portfolio projects.",
      },
    ],
    lessons: [
      {
        title: "React Components, Props & State Essentials",
        description:
          "Get productive with React quickly by understanding JSX, component trees, props, and state updates.",
        videoUrl: "https://www.youtube.com/watch?v=SqcY0GlETPk",
        unlocked: true,
      },
      {
        title: "Full React Project & Hooks Deep Dive",
        description:
          "Build complete React applications step by step using hooks, dynamic state, and interactive UI patterns.",
        videoUrl: "https://www.youtube.com/watch?v=bMknfKXIFA8",
        unlocked: false,
      },
    ],
  },
  {
    title: "Node.js, Express & RESTful API Architecture",
    description:
      "Design scalable backend services and REST APIs using Node.js, Express middleware, routing, error handling, and MVC structure.",
    category: "Node.js",
    thumbnail: "https://i.ytimg.com/vi/Oe421EPjeBE/hqdefault.jpg",
    price: 1299,
    duration: 9,
    courseLevel: "Intermediate",
    certificationAvailable: true,
    prerequisites: ["JavaScript fundamentals", "Basic understanding of HTTP"],
    syllabus: [
      {
        title: "Module 1: Node.js Runtime & Core Modules",
        description:
          "Event loop, CommonJS/ES modules, file system, streams, HTTP module, and NPM ecosystem.",
      },
      {
        title: "Module 2: Express.js Routing & Middleware",
        description:
          "Creating REST endpoints, custom middleware, request validation, and centralized error handling.",
      },
      {
        title: "Module 3: Production API Projects & Auth",
        description:
          "Structuring controllers, environment variables, JWT authentication, and building real backend services.",
      },
    ],
    lessons: [
      {
        title: "Node.js Runtime, Modules & Event Loop",
        description:
          "Understand how Node.js works under the hood, core built-in modules, and asynchronous I/O.",
        videoUrl: "https://www.youtube.com/watch?v=TlB_eWDSMt4",
        unlocked: true,
      },
      {
        title: "Building REST APIs with Express.js",
        description:
          "Create GET, POST, PUT, and DELETE routes with clean validation and Express middleware.",
        videoUrl: "https://www.youtube.com/watch?v=pKd0Rpw7O48",
        unlocked: false,
      },
      {
        title: "Node.js & Express Full Backend Masterclass",
        description:
          "Architect multi-route production APIs including task management, filtering, and authentication.",
        videoUrl: "https://www.youtube.com/watch?v=Oe421EPjeBE",
        unlocked: false,
      },
    ],
  },
  {
    title: "Python Programming Mastery: Zero to OOP",
    description:
      "Learn Python 3 from scratch—covering variables, data structures, functions, file handling, modules, and object-oriented programming.",
    category: "Python",
    thumbnail: "https://i.ytimg.com/vi/_uQrJ0TkZlc/hqdefault.jpg",
    price: 0,
    duration: 8,
    courseLevel: "Beginner",
    certificationAvailable: true,
    prerequisites: ["No prior programming experience required"],
    syllabus: [
      {
        title: "Module 1: Python Syntax & Control Structures",
        description:
          "Variables, strings, numbers, conditionals, loops, and writing clean Pythonic functions.",
      },
      {
        title: "Module 2: Lists, Dictionaries & File I/O",
        description:
          "Working with core collections, list comprehensions, exception handling, and reading/writing files.",
      },
      {
        title: "Module 3: Object-Oriented Programming & Automation",
        description:
          "Classes, objects, inheritance, standard library packages, and practical mini-projects.",
      },
    ],
    lessons: [
      {
        title: "Python Fundamentals, Loops & Functions",
        description:
          "Start coding in Python from day one with clear examples covering data types, control flow, and functions.",
        videoUrl: "https://www.youtube.com/watch?v=rfscVS0vtbw",
        unlocked: true,
      },
      {
        title: "Object-Oriented Python & Real Projects",
        description:
          "Level up into classes, inheritance, modules, and practical Python automation exercises.",
        videoUrl: "https://www.youtube.com/watch?v=_uQrJ0TkZlc",
        unlocked: false,
      },
    ],
  },
  {
    title: "Full-Stack MERN Development & MongoDB",
    description:
      "Connect MongoDB, Express, React, and Node.js into complete full-stack web applications with schema modeling, API integration, and deployment.",
    category: "Full Stack",
    thumbnail: "https://i.ytimg.com/vi/F9gB5b4jgOI/hqdefault.jpg",
    price: 2499,
    duration: 14,
    courseLevel: "Advance",
    certificationAvailable: true,
    prerequisites: ["React basics", "Node.js & Express fundamentals"],
    syllabus: [
      {
        title: "Module 1: MongoDB & Mongoose Data Modeling",
        description:
          "Collections, documents, CRUD queries, indexing, schemas, and relational references in Mongoose.",
      },
      {
        title: "Module 2: Express + MongoDB REST Backend",
        description:
          "Connecting Express controllers to MongoDB Atlas, handling validation, and securing endpoints.",
      },
      {
        title: "Module 3: End-to-End MERN Deployment",
        description:
          "Connecting a Vite/React frontend to an Express API and deploying full-stack apps to production.",
      },
    ],
    lessons: [
      {
        title: "MongoDB Crash Course & Query Fundamentals",
        description:
          "Learn document databases, filtering, projections, updates, and MongoDB aggregations.",
        videoUrl: "https://www.youtube.com/watch?v=ofme2o29ngU",
        unlocked: true,
      },
      {
        title: "REST API with Node.js, Express & MongoDB",
        description:
          "Wire up Mongoose models and Express routes into a clean REST API backed by MongoDB.",
        videoUrl: "https://www.youtube.com/watch?v=fgTGADljAeg",
        unlocked: false,
      },
      {
        title: "Complete MERN Stack App & Production Deployment",
        description:
          "Build and deploy a full-stack MERN application from database setup to live hosting.",
        videoUrl: "https://www.youtube.com/watch?v=F9gB5b4jgOI",
        unlocked: false,
      },
    ],
  },
  {
    title: "TypeScript & Tailwind CSS Production Workflow",
    description:
      "Write type-safe frontend and backend code with TypeScript and craft responsive, polished user interfaces rapidly using Tailwind CSS.",
    category: "Web Development",
    thumbnail: "https://i.ytimg.com/vi/gp5H0Vw39yw/hqdefault.jpg",
    price: 499,
    duration: 4,
    courseLevel: "Intermediate",
    certificationAvailable: false,
    prerequisites: ["JavaScript & CSS basics"],
    syllabus: [
      {
        title: "Module 1: Tailwind CSS Utility-First Styling",
        description:
          "Spacing, typography, responsive breakpoints, dark mode, hover states, and component layout.",
      },
      {
        title: "Module 2: TypeScript Type System & Generics",
        description:
          "Static types, interfaces, union types, narrowing, enums, and generic helper functions.",
      },
    ],
    lessons: [
      {
        title: "Tailwind CSS Crash Course & Responsive UI",
        description:
          "Design modern responsive cards, navbars, and landing pages quickly with Tailwind utility classes.",
        videoUrl: "https://www.youtube.com/watch?v=UBOj6rqRUME",
        unlocked: true,
      },
      {
        title: "TypeScript Complete Course for Beginners",
        description:
          "Master TypeScript interfaces, type inference, generics, and safer JavaScript tooling.",
        videoUrl: "https://www.youtube.com/watch?v=gp5H0Vw39yw",
        unlocked: false,
      },
    ],
  },
  {
    title: "Data Structures, SQL & Git Engineering Essentials",
    description:
      "Strengthen your computer science and engineering fundamentals across Git version control, relational SQL databases, and core data structures.",
    category: "Computer Science",
    thumbnail: "https://i.ytimg.com/vi/RBSGKlAvoiM/hqdefault.jpg",
    price: 1999,
    duration: 11,
    courseLevel: "Advance",
    certificationAvailable: true,
    prerequisites: ["Basic programming knowledge in any language"],
    syllabus: [
      {
        title: "Module 1: Git & GitHub Collaboration",
        description:
          "Commits, branching, merging, rebasing, pull requests, and resolving merge conflicts.",
      },
      {
        title: "Module 2: Relational Databases & SQL",
        description:
          "Tables, primary/foreign keys, JOINs, aggregations, subqueries, and schema normalization.",
      },
      {
        title: "Module 3: Core Data Structures & Complexity",
        description:
          "Arrays, linked lists, stacks, queues, trees, heaps, hash tables, graphs, and Big-O analysis.",
      },
    ],
    lessons: [
      {
        title: "Git & GitHub Crash Course for Developers",
        description:
          "Learn practical Git workflows, branching strategies, and collaborating through GitHub.",
        videoUrl: "https://www.youtube.com/watch?v=RGOj5yH7evk",
        unlocked: true,
      },
      {
        title: "SQL Full Database Course for Beginners",
        description:
          "Write real SQL queries, design relational schemas, and master JOINs and aggregate functions.",
        videoUrl: "https://www.youtube.com/watch?v=HXV3zeQKqGY",
        unlocked: false,
      },
      {
        title: "Data Structures Easy to Advanced",
        description:
          "Deep dive into classic data structures, pointer implementations, and algorithmic complexity.",
        videoUrl: "https://www.youtube.com/watch?v=RBSGKlAvoiM",
        unlocked: false,
      },
    ],
  },
];

async function seedCourses() {
  await connectDB();

  let trainer = await User.findOne({ email: "instructor@pareekhub.academy" });
  if (!trainer) {
    const hashedPassword = await bcrypt.hash("PareekHub@2026!", 10);
    trainer = await User.create({
      fullName: "PareekHub Curated Faculty",
      username: "pareekhub_faculty",
      email: "instructor@pareekhub.academy",
      password: hashedPassword,
      role: "trainer",
      professionalTitle: "Senior Software Engineering Faculty",
      totalExperience: 8,
      careerDescription:
        "Curating structured full-stack, Python, and computer science learning paths.",
    });
    console.log("Created trainer account:", trainer.email);
  }

  let createdCount = 0;
  let skippedCount = 0;

  for (const item of COURSES_DATA) {
    const existing = await Course.findOne({ title: item.title });
    if (existing) {
      skippedCount += 1;
      continue;
    }

    const course = new Course({
      title: item.title,
      description: item.description,
      category: item.category,
      thumbnail: item.thumbnail,
      price: item.price,
      duration: item.duration,
      prerequisites: item.prerequisites,
      courseLevel: item.courseLevel,
      certificationAvailable: item.certificationAvailable,
      syllabus: item.syllabus,
      status: "approved",
      approvalDate: new Date(),
      trainer: trainer._id,
      lessons: [],
    });

    await course.save();

    const lessonIds = [];
    for (let i = 0; i < item.lessons.length; i++) {
      const lessonData = item.lessons[i];
      const lesson = await Lesson.create({
        course: course._id,
        title: lessonData.title,
        description: lessonData.description,
        videoUrl: lessonData.videoUrl,
        order: i + 1,
        unlocked: lessonData.unlocked,
      });
      lessonIds.push(lesson._id);
    }

    course.lessons = lessonIds;
    await course.save();
    createdCount += 1;
    console.log(`Seeded course: ${course.title} (${lessonIds.length} lessons)`);
  }

  console.log(`Done. Created ${createdCount} courses, skipped ${skippedCount} existing.`);
  await mongoose.disconnect();
}

seedCourses().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
