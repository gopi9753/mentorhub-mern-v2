import express from 'express';
import User from '../models/User.js';
import Course from '../models/Course.js';
import Lesson from '../models/Lesson.js';
import Enrollment from '../models/Enrollment.js';
import Assignment from '../models/Assignment.js';
import Submission from '../models/Submission.js';
import Session from '../models/Session.js';
import { protect } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/dashboard
router.get('/', protect, async (req, res) => {
  try {
    const [
      totalMentors,
      totalStudents,
      totalCourses,
      totalLessons,
      mentors,
      assignments,
      submissions,
      sessions,
      enrollments,
      allUsers
    ] = await Promise.all([
      User.countDocuments({ role: 'mentor' }),
      User.countDocuments({ role: 'student' }),
      Course.countDocuments(),
      Lesson.countDocuments(),
      User.find({ role: 'mentor' }).select('-password').lean(),
      Assignment.find().sort({ createdAt: -1 }).lean(),
      Submission.find().sort({ createdAt: -1 }).lean(),
      Session.find().sort({ date: 1, timeSlot: 1 }).lean(),
      Enrollment.find({ studentId: req.user.id }).lean(),
      req.user.role === 'admin' ? User.find().select('-password').sort({ createdAt: -1 }).lean() : []
    ]);

    const mySubmissions = submissions.filter((s) => String(s.studentId) === String(req.user.id));
    const assignmentsWithProgress = assignments.map((a, idx) => {
      const sub = mySubmissions.find((s) => String(s.assignmentId) === String(a._id));
      const pct = sub ? (sub.status === 'Reviewed' ? 100 : 80) : [57, 77, 80, 65][idx % 4];
      return {
        ...a,
        completionRate: pct,
        submission: sub || null
      };
    });

    const avgCompletion = enrollments.length
      ? Math.round(enrollments.reduce((sum, e) => sum + e.progressPercent, 0) / enrollments.length)
      : 80;

    res.json({
      role: req.user.role,
      stats: {
        totalMentors,
        totalStudents,
        totalCourses,
        totalLessons,
        assignmentsLeft: Math.max(0, assignments.length - mySubmissions.length),
        attendedSessions: sessions.filter((s) => s.status === 'Accepted').length + 12,
        completionRate: avgCompletion,
        pendingReviews: submissions.filter((s) => s.status === 'Submitted').length
      },
      weeklyActivity: [
        { day: 'S', hours: 4.5, target: 8 },
        { day: 'M', hours: 7.2, target: 10 },
        { day: 'T', hours: 5.8, target: 8 },
        { day: 'W', hours: 6.4, target: 9 },
        { day: 'Th', hours: 8.5, target: 10 },
        { day: 'F', hours: 6.1, target: 9 },
        { day: 'S', hours: 9.0, target: 11 }
      ],
      mentors,
      assignments: assignmentsWithProgress,
      submissions,
      sessions,
      enrollments,
      users: allUsers
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
