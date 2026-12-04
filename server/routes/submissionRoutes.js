import express from 'express';
import Submission from '../models/Submission.js';
import Assignment from '../models/Assignment.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/submissions
router.get('/', protect, async (req, res) => {
  try {
    const filter = req.user.role === 'student' ? { studentId: req.user.id } : {};
    const submissions = await Submission.find(filter).sort({ createdAt: -1 });
    res.json(submissions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/submissions (Student submits assignment)
router.post('/', protect, async (req, res) => {
  try {
    const { assignmentId, submissionUrl, notes } = req.body;
    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    const submission = await Submission.create({
      assignmentId,
      assignmentTitle: assignment.title,
      studentId: req.user.id,
      studentName: req.user.name,
      submissionUrl,
      notes: notes || ''
    });
    res.status(201).json(submission);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/submissions/:id/grade (Mentor reviews & grades submission)
router.patch('/:id/grade', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const { score, feedback } = req.body;
    const updated = await Submission.findByIdAndUpdate(
      req.params.id,
      { score, feedback, status: 'Reviewed' },
      { new: true }
    );
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
