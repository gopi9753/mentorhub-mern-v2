import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import connectDB from './config/db.js';
import User from './models/User.js';
import Course from './models/Course.js';
import Lesson from './models/Lesson.js';
import Enrollment from './models/Enrollment.js';
import Assignment from './models/Assignment.js';
import Submission from './models/Submission.js';
import Session from './models/Session.js';

dotenv.config();
await connectDB();

await Promise.all([
  User.deleteMany({}),
  Course.deleteMany({}),
  Lesson.deleteMany({}),
  Enrollment.deleteMany({}),
  Assignment.deleteMany({}),
  Submission.deleteMany({}),
  Session.deleteMany({})
]);

const password = await bcrypt.hash('Demo@1234', 10);

const [admin, mentorGopi, mentorBhuvana, mentorHardeep, mentorTitus, studentClark] = await User.insertMany([
  { name: 'Platform Admin', email: 'admin@mentorhub.dev', password, role: 'admin', specialty: 'System Operations', experienceYears: 8 },
  { name: 'Madhamsetty Gopichand', email: 'gopichand@mentorhub.dev', password, role: 'mentor', specialty: 'Full-Stack MERN & AI Systems', experienceYears: 5, rating: 4.9 },
  { name: 'Bhuvana Rao', email: 'bhuvana@mentorhub.dev', password, role: 'mentor', specialty: 'React & UI Architecture', experienceYears: 6, rating: 4.8 },
  { name: 'Hardeep Singh', email: 'hardeep@mentorhub.dev', password, role: 'mentor', specialty: 'Node.js & Distributed APIs', experienceYears: 7, rating: 4.9 },
  { name: 'Titus Verma', email: 'titus@mentorhub.dev', password, role: 'mentor', specialty: 'MongoDB Performance & Indexing', experienceYears: 5, rating: 4.8 },
  { name: 'Clark Kent', email: 'clark@mentorhub.dev', password, role: 'student', specialty: 'Aspiring Full-Stack Developer', streakDays: 5 }
]);

const courses = await Course.insertMany([
  {
    title: 'Complete MERN Stack Architecture & REST APIs',
    category: 'Full-Stack',
    level: 'Intermediate',
    description: 'Master MongoDB schemas, Express middleware, JWT RBAC security, and React state architecture from scratch.',
    mentorId: mentorGopi._id,
    mentorName: mentorGopi.name,
    durationHours: 14
  },
  {
    title: 'React.js Component Patterns & Tailwind Dashboard UI',
    category: 'Frontend',
    level: 'Beginner',
    description: 'Build responsive SaaS dashboards with reusable cards, modal workflows, and clean API data synchronization.',
    mentorId: mentorBhuvana._id,
    mentorName: mentorBhuvana.name,
    durationHours: 10
  },
  {
    title: 'Node.js & Express Middleware Security Masterclass',
    category: 'Backend',
    level: 'Intermediate',
    description: 'Implement bcrypt password hashing, JWT verification guards, rate limiting, and structured REST controllers.',
    mentorId: mentorHardeep._id,
    mentorName: mentorHardeep.name,
    durationHours: 12
  },
  {
    title: 'MongoDB Indexing, Aggregation & Schema Modeling',
    category: 'Database',
    level: 'Advanced',
    description: 'Design scalable 7-collection relational-style MongoDB schemas with compound unique indexes.',
    mentorId: mentorTitus._id,
    mentorName: mentorTitus.name,
    durationHours: 9
  }
]);

const lessons = await Lesson.insertMany([
  {
    courseId: courses[0]._id,
    title: 'Express Middleware Pipeline & JWT Role Authorization',
    moduleOrder: 1,
    duration: '18 mins',
    codeSnippet: `export const authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Forbidden' });
  }
  next();
};`,
    keyTakeaway: 'Enforce role-based permissions on the server so students cannot trigger mentor-only routes.'
  },
  {
    courseId: courses[0]._id,
    title: 'Designing Normalized 7-Collection Mongoose Models',
    moduleOrder: 2,
    duration: '22 mins',
    codeSnippet: `sessionSchema.index({ mentorId: 1, date: 1, timeSlot: 1 }, { unique: true });`,
    keyTakeaway: 'Compound unique indexes guarantee atomic slot booking at the database layer.'
  },
  {
    courseId: courses[1]._id,
    title: 'Building Bento-Grid Dashboards with Tailwind CSS',
    moduleOrder: 1,
    duration: '16 mins',
    codeSnippet: `<div className="grid grid-cols-1 lg:grid-cols-12 gap-6">...</div>`,
    keyTakeaway: 'Combine soft neutral surfaces (#F5F7F6) with high-contrast forest and lime accents for visual hierarchy.'
  },
  {
    courseId: courses[2]._id,
    title: 'Password Hashing with bcrypt & Bearer Token Verification',
    moduleOrder: 1,
    duration: '15 mins',
    codeSnippet: `const hashedPassword = await bcrypt.hash(password, 10);`,
    keyTakeaway: 'Never store plain-text credentials; always salt and hash passwords before saving to MongoDB.'
  }
]);

await Enrollment.create({
  studentId: studentClark._id,
  courseId: courses[0]._id,
  completedLessonIds: [lessons[0]._id],
  progressPercent: 50,
  status: 'Active'
});

const assignments = await Assignment.insertMany([
  {
    courseId: courses[0]._id,
    courseTitle: courses[0].title,
    mentorId: mentorGopi._id,
    title: 'Design a Sample MERN REST API Architecture',
    instructions: 'Submit a GitHub link implementing JWT login, RBAC middleware, and 7 Mongoose models.',
    dueDate: 'Dec 15, 2026 • 3:00 PM',
    maxScore: 100
  },
  {
    courseId: courses[1]._id,
    courseTitle: courses[1].title,
    mentorId: mentorBhuvana._id,
    title: 'Build a Prototype for Your Mentorship App UI',
    instructions: 'Create a responsive React + Tailwind dashboard with Student, Mentor, and Admin views.',
    dueDate: 'Dec 18, 2026 • 3:00 PM',
    maxScore: 100
  },
  {
    courseId: courses[3]._id,
    courseTitle: courses[3].title,
    mentorId: mentorTitus._id,
    title: 'Draft a Schema Case Study for Compound Indexing',
    instructions: 'Demonstrate preventing double-booked mentorship time slots using unique indexes.',
    dueDate: 'Dec 20, 2026 • 3:00 PM',
    maxScore: 100
  }
]);

await Submission.create({
  assignmentId: assignments[0]._id,
  assignmentTitle: assignments[0].title,
  studentId: studentClark._id,
  studentName: studentClark.name,
  submissionUrl: 'https://github.com/gopi9753/mentorhub-mern',
  notes: 'Implemented all 7 Mongoose collections, JWT auth, and role guards.',
  score: 94,
  feedback: 'Clean folder separation and solid RBAC middleware implementation!',
  status: 'Reviewed'
});

await Session.insertMany([
  {
    studentId: studentClark._id,
    studentName: studentClark.name,
    mentorId: mentorGopi._id,
    mentorName: mentorGopi.name,
    topic: 'Building a Strong Full-Stack Resume & MERN Project',
    date: '2026-12-15',
    timeSlot: '7:00 PM - 8:00 PM',
    status: 'Accepted'
  },
  {
    studentId: studentClark._id,
    studentName: studentClark.name,
    mentorId: mentorBhuvana._id,
    mentorName: mentorBhuvana.name,
    topic: 'React State Management & Tailwind Component Review',
    date: '2026-12-16',
    timeSlot: '8:00 PM - 9:00 PM',
    status: 'Pending'
  }
]);

console.log('Seeded all 7 MongoDB collections successfully!');
process.exit();
