import express from 'express';
import Session from '../models/Session.js';
import User from '../models/User.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/sessions
router.get('/', protect, async (req, res) => {
  try {
    const sessions = await Session.find().sort({ date: 1, timeSlot: 1 });
    res.json(sessions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/sessions (Book mentoring session)
router.post('/', protect, async (req, res) => {
  try {
    const { mentorId, topic, date, timeSlot } = req.body;
    const mentor = await User.findById(mentorId);
    if (!mentor) return res.status(404).json({ message: 'Selected mentor not found' });

    const session = await Session.create({
      studentId: req.user.id,
      studentName: req.user.name,
      mentorId: mentor._id,
      mentorName: mentor.name,
      topic: topic || '1-on-1 MERN Architecture & Code Review',
      date,
      timeSlot,
      status: 'Pending'
    });
    res.status(201).json(session);
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: 'Slot already reserved for this mentor! Compound index blocked duplicate booking.'
      });
    }
    res.status(400).json({ message: error.message });
  }
});

// PATCH /api/sessions/:id/status (Mentor accepts or rejects session request)
router.patch('/:id/status', protect, authorizeRoles('mentor', 'admin'), async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Accepted', 'Rejected', 'Pending'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }
    const updated = await Session.findByIdAndUpdate(req.params.id, { status }, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
