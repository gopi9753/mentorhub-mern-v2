import express from 'express';
import Assignment from '../models/Assignment.js';
import Course from '../models/Course.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/assignments
router.get('/', protect, async (req, res) => {
  try {
    const assignments = await Assignment.find().sort({ createdAt: -1 });
    res.json(assignments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/assignments (Mentor / Admin only)
router.post('/', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const { courseId, title, instructions, dueDate, maxScore } = req.body;
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: 'Course not found' });

    const assignment = await Assignment.create({
      courseId,
      courseTitle: course.title,
      mentorId: req.user.id,
      title,
      instructions,
      dueDate: dueDate || '2026-12-15',
      maxScore: maxScore || 100
    });
    res.status(201).json(assignment);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
