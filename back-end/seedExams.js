require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const User = require("./models/User");
const Exam = require("./models/Exam");
const Question = require("./models/Question");

const EXAMS_DATA = [
  {
    title: "HTML5 & CSS3 Quick Practice Test",
    code: "PH-HTML-101",
    subject: "Web Design",
    category: "HTML & CSS",
    timeLimit: 10,
    totalMarks: 50,
    price: 0,
    type: "Practice Test",
    questions: [
      {
        text: "Which HTML5 semantic element is best suited for the main navigation links of a site?",
        options: ["<section>", "<nav>", "<aside>", "<header>"],
        correctAnswer: "<nav>",
        marks: 10,
        difficulty: "Easy",
        explanation: "The <nav> element specifically represents a section of a page containing major navigation links.",
      },
      {
        text: "Which CSS property controls the space between an element's border and its inner content?",
        options: ["margin", "padding", "gap", "outline-offset"],
        correctAnswer: "padding",
        marks: 10,
        difficulty: "Easy",
        explanation: "Padding clears an area around the content inside the border.",
      },
      {
        text: "In CSS Flexbox, which property aligns flex items along the cross axis?",
        options: ["justify-content", "align-items", "flex-direction", "order"],
        correctAnswer: "align-items",
        marks: 10,
        difficulty: "Easy",
        explanation: "justify-content aligns along the main axis, whereas align-items aligns along the cross axis.",
      },
      {
        text: "What does the CSS unit 'rem' stand for and reference?",
        options: [
          "Relative to the parent element font size",
          "Relative to the root (html) element font size",
          "Relative to 1% of viewport width",
          "Relative to screen DPI",
        ],
        correctAnswer: "Relative to the root (html) element font size",
        marks: 10,
        difficulty: "Medium",
        explanation: "1rem equals the font size of the root <html> element.",
      },
      {
        text: "Which HTML attribute makes an input field mandatory before form submission?",
        options: ["validate", "mandatory", "required", "placeholder"],
        correctAnswer: "required",
        marks: 10,
        difficulty: "Easy",
        explanation: "The boolean required attribute enforces client-side validation before submitting.",
      },
    ],
  },
  {
    title: "JavaScript Fundamentals Practice Quiz",
    code: "PH-JS-102",
    subject: "JavaScript",
    category: "JavaScript",
    timeLimit: 15,
    totalMarks: 50,
    price: 0,
    type: "Practice Test",
    questions: [
      {
        text: "Which keyword declares a block-scoped variable that cannot be reassigned?",
        options: ["var", "let", "const", "static"],
        correctAnswer: "const",
        marks: 10,
        difficulty: "Easy",
        explanation: "const creates a block-scoped binding that cannot be reassigned.",
      },
      {
        text: "What will `typeof null` return in JavaScript?",
        options: ['"null"', '"undefined"', '"object"', '"boolean"'],
        correctAnswer: '"object"',
        marks: 10,
        difficulty: "Medium",
        explanation: "Due to a historical quirk in JS, typeof null evaluates to 'object'.",
      },
      {
        text: "Which array method returns a new array containing only elements that pass a test function?",
        options: ["map()", "forEach()", "filter()", "reduce()"],
        correctAnswer: "filter()",
        marks: 10,
        difficulty: "Easy",
        explanation: "Array.prototype.filter creates a shallow copy of elements passing the predicate.",
      },
      {
        text: "What does `async` before a JavaScript function guarantee?",
        options: [
          "The function runs on a separate OS thread",
          "The function always returns a Promise",
          "Errors cannot be thrown inside it",
          "It executes synchronously before other code",
        ],
        correctAnswer: "The function always returns a Promise",
        marks: 10,
        difficulty: "Medium",
        explanation: "Async functions wrap return values in a resolved Promise automatically.",
      },
      {
        text: "Which operator checks both value and type equality without type coercion?",
        options: ["==", "===", "=", "!="],
        correctAnswer: "===",
        marks: 10,
        difficulty: "Easy",
        explanation: "Strict equality (===) compares both value and type without implicit conversion.",
      },
    ],
  },
  {
    title: "Python Programming Practice Assessment",
    code: "PH-PY-103",
    subject: "Python",
    category: "Python",
    timeLimit: 15,
    totalMarks: 50,
    price: 0,
    type: "Practice Test",
    questions: [
      {
        text: "Which Python data structure is ordered, mutable, and allows duplicate elements?",
        options: ["tuple", "set", "list", "frozenset"],
        correctAnswer: "list",
        marks: 10,
        difficulty: "Easy",
        explanation: "Lists in Python are ordered, mutable sequences allowing duplicates.",
      },
      {
        text: "What is the output of `len({1, 2, 2, 3})` in Python?",
        options: ["4", "3", "2", "Error"],
        correctAnswer: "3",
        marks: 10,
        difficulty: "Easy",
        explanation: "Sets store only unique items, so {1, 2, 2, 3} contains 3 distinct elements.",
      },
      {
        text: "Which method is automatically called when creating a new instance of a Python class?",
        options: ["__start__", "__init__", "__create__", "__main__"],
        correctAnswer: "__init__",
        marks: 10,
        difficulty: "Easy",
        explanation: "__init__ is Python's initializer method for newly created objects.",
      },
      {
        text: "What does `[x * 2 for x in range(3)]` evaluate to?",
        options: ["[2, 4, 6]", "[0, 2, 4]", "[0, 1, 2]", "(0, 2, 4)"],
        correctAnswer: "[0, 2, 4]",
        marks: 10,
        difficulty: "Medium",
        explanation: "range(3) yields 0, 1, 2; multiplying each by 2 yields [0, 2, 4].",
      },
      {
        text: "Which keyword is used to handle exceptions in Python?",
        options: ["catch", "except", "rescue", "handle"],
        correctAnswer: "except",
        marks: 10,
        difficulty: "Easy",
        explanation: "Python uses try / except blocks to catch and handle exceptions.",
      },
    ],
  },
  {
    title: "React 18 Developer Certification Exam",
    code: "PH-REACT-201",
    subject: "Frontend Engineering",
    category: "React",
    timeLimit: 25,
    totalMarks: 60,
    price: 299,
    type: "Certification Exam",
    questions: [
      {
        text: "Which hook should you use to run side effects like API calls after rendering in React?",
        options: ["useMemo", "useEffect", "useReducer", "useCallback"],
        correctAnswer: "useEffect",
        marks: 10,
        difficulty: "Easy",
        explanation: "useEffect synchronizes a component with external systems or side effects after commit.",
      },
      {
        text: "Why should list items rendered with `.map()` in React include a unique `key` prop?",
        options: [
          "To style items automatically",
          "To help React identify which items changed, added, or removed",
          "To sort items alphabetically",
          "To prevent JSX syntax errors at compile time",
        ],
        correctAnswer: "To help React identify which items changed, added, or removed",
        marks: 10,
        difficulty: "Easy",
        explanation: "Stable keys let React's reconciliation algorithm efficiently track list items.",
      },
      {
        text: "What happens when you call a `useState` setter with the exact same primitive value (Object.is)?",
        options: [
          "React always re-renders all child components",
          "React bails out without re-rendering the component",
          "React throws a warning in strict mode",
          "The component unmounts and remounts",
        ],
        correctAnswer: "React bails out without re-rendering the component",
        marks: 10,
        difficulty: "Medium",
        explanation: "React compares next and previous state using Object.is and skips re-render if equal.",
      },
      {
        text: "Which hook returns a mutable ref object whose `.current` property persists across renders without triggering re-renders?",
        options: ["useState", "useRef", "useContext", "useId"],
        correctAnswer: "useRef",
        marks: 10,
        difficulty: "Medium",
        explanation: "Mutating ref.current does not schedule a re-render.",
      },
      {
        text: "In React Router v6/v7, which hook reads dynamic URL parameters like `/CourseDetails/:id`?",
        options: ["useLocation", "useNavigate", "useParams", "useSearchParams"],
        correctAnswer: "useParams",
        marks: 10,
        difficulty: "Easy",
        explanation: "useParams returns an object of key/value pairs of the dynamic URL params.",
      },
      {
        text: "What is the primary purpose of `React.lazy()` paired with `<Suspense>`?",
        options: [
          "To delay state updates by 1 second",
          "To code-split and load components on demand",
          "To memoize expensive calculations",
          "To manage Redux global state",
        ],
        correctAnswer: "To code-split and load components on demand",
        marks: 10,
        difficulty: "Medium",
        explanation: "React.lazy enables dynamic import code-splitting with a fallback UI via Suspense.",
      },
    ],
  },
  {
    title: "Node.js, Express & MongoDB Certification Exam",
    code: "PH-NODE-202",
    subject: "Backend Engineering",
    category: "Node.js",
    timeLimit: 30,
    totalMarks: 60,
    price: 399,
    type: "Certification Exam",
    questions: [
      {
        text: "In Express.js, what must a middleware function call to pass control to the next middleware?",
        options: ["continue()", "next()", "proceed()", "done()"],
        correctAnswer: "next()",
        marks: 10,
        difficulty: "Easy",
        explanation: "Calling next() hands control to the subsequent middleware or route handler.",
      },
      {
        text: "Which HTTP status code properly indicates that a new resource was created?",
        options: ["200", "201", "204", "301"],
        correctAnswer: "201",
        marks: 10,
        difficulty: "Easy",
        explanation: "201 Created indicates the request succeeded and led to resource creation.",
      },
      {
        text: "Which Mongoose method replaces an ObjectId reference with the referenced document?",
        options: [".join()", ".lookup()", ".populate()", ".expand()"],
        correctAnswer: ".populate()",
        marks: 10,
        difficulty: "Easy",
        explanation: "Mongoose's populate() automatically resolves referenced ObjectIds from other collections.",
      },
      {
        text: "Why should passwords be hashed with `bcrypt` rather than encrypted symmetrically or stored in plain text?",
        options: [
          "Bcrypt is faster than SHA-1",
          "Bcrypt is one-way and includes a per-password salt with configurable work factor",
          "Bcrypt allows admins to recover forgotten passwords",
          "MongoDB requires bcrypt for all string fields",
        ],
        correctAnswer: "Bcrypt is one-way and includes a per-password salt with configurable work factor",
        marks: 10,
        difficulty: "Medium",
        explanation: "Salted adaptive hashing makes brute-force and rainbow-table attacks infeasible.",
      },
      {
        text: "Which HTTP status code should an authentication middleware return when a request lacks valid credentials?",
        options: ["400", "401", "404", "500"],
        correctAnswer: "401",
        marks: 10,
        difficulty: "Easy",
        explanation: "401 Unauthorized indicates missing or invalid authentication credentials.",
      },
      {
        text: "In Node.js, what does `express.json()` middleware do?",
        options: [
          "Converts MongoDB models into JSON files",
          "Parses incoming requests with JSON payloads into `req.body`",
          "Minifies JavaScript responses",
          "Enables CORS headers automatically",
        ],
        correctAnswer: "Parses incoming requests with JSON payloads into `req.body`",
        marks: 10,
        difficulty: "Easy",
        explanation: "express.json() parses JSON request bodies and populates req.body.",
      },
    ],
  },
  {
    title: "Full-Stack & Data Structures Pro Exam",
    code: "PH-PRO-301",
    subject: "Computer Science",
    category: "Computer Science",
    timeLimit: 30,
    totalMarks: 60,
    price: 499,
    type: "Certification Exam",
    questions: [
      {
        text: "What is the average time complexity of searching for a key in a well-distributed hash table?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n log n)"],
        correctAnswer: "O(1)",
        marks: 10,
        difficulty: "Easy",
        explanation: "Hash tables provide constant-time O(1) expected lookups.",
      },
      {
        text: "Which data structure operates in LIFO (Last-In, First-Out) order?",
        options: ["Queue", "Stack", "Min-Heap", "Binary Search Tree"],
        correctAnswer: "Stack",
        marks: 10,
        difficulty: "Easy",
        explanation: "A Stack pushes and pops elements from the top in LIFO order.",
      },
      {
        text: "In SQL, which clause filters grouped rows AFTER `GROUP BY` aggregation?",
        options: ["WHERE", "HAVING", "ORDER BY", "DISTINCT"],
        correctAnswer: "HAVING",
        marks: 10,
        difficulty: "Medium",
        explanation: "WHERE filters individual rows before grouping; HAVING filters aggregated groups.",
      },
      {
        text: "What is the worst-case time complexity of Binary Search on a sorted array of size n?",
        options: ["O(1)", "O(log n)", "O(n)", "O(n^2)"],
        correctAnswer: "O(log n)",
        marks: 10,
        difficulty: "Easy",
        explanation: "Each comparison halves the remaining search interval, giving O(log n).",
      },
      {
        text: "Which Git command creates a new branch and switches to it immediately?",
        options: [
          "git branch -d feature",
          "git checkout -b feature",
          "git merge feature",
          "git reset --hard feature",
        ],
        correctAnswer: "git checkout -b feature",
        marks: 10,
        difficulty: "Easy",
        explanation: "git checkout -b <name> (or git switch -c <name>) creates and checks out the branch.",
      },
      {
        text: "Which traversal of a Binary Search Tree visits nodes in non-decreasing sorted order?",
        options: ["Pre-order", "In-order", "Post-order", "Level-order"],
        correctAnswer: "In-order",
        marks: 10,
        difficulty: "Medium",
        explanation: "In-order traversal (left, root, right) yields BST keys in sorted order.",
      },
    ],
  },
];

async function seedExams() {
  await connectDB();

  let trainer = await User.findOne({ email: "instructor@pareekhub.academy" });
  if (!trainer) {
    trainer = await User.findOne({ role: "trainer" });
  }
  if (!trainer) {
    throw new Error("No trainer found. Run seedCourses.js first.");
  }

  let createdCount = 0;
  let skippedCount = 0;

  for (const item of EXAMS_DATA) {
    const existing = await Exam.findOne({ code: item.code });
    if (existing) {
      skippedCount += 1;
      continue;
    }

    const exam = await Exam.create({
      title: item.title,
      code: item.code,
      subject: item.subject,
      category: item.category,
      timeLimit: item.timeLimit,
      numQuestions: item.questions.length,
      totalMarks: item.totalMarks,
      price: item.price,
      type: item.type,
      createdBy: trainer._id,
      questions: [],
    });

    const questionDocs = await Question.insertMany(
      item.questions.map((q) => ({ ...q, exam: exam._id }))
    );

    exam.questions = questionDocs.map((q) => q._id);
    await exam.save();
    createdCount += 1;
    console.log(
      `Seeded ${item.price === 0 ? "FREE" : "PAID (₹" + item.price + ")"} test: ${exam.title} (${questionDocs.length} questions)`
    );
  }

  console.log(`Done. Created ${createdCount} tests, skipped ${skippedCount} existing.`);
  await mongoose.disconnect();
}

seedExams().catch((err) => {
  console.error("Seed exams failed:", err);
  process.exit(1);
});
