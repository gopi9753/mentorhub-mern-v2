import express from 'express';
import User from '../models/User.js';
import { protect, authorizeRoles } from '../middleware/authMiddleware.js';

const router = express.Router();

// GET /api/users/profile
router.get('/profile', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    const mentors = await User.find({ role: 'mentor' }).select('-password');
    res.json({ user, mentors });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/users (Admin user management)
router.get('/', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/users/:id (Admin remove user)
router.delete('/:id', protect, authorizeRoles('admin'), async (req, res) => {
  try {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: 'User removed', id: req.params.id });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
