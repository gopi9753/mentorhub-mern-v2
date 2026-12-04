import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const router = express.Router();

const signToken = (user) =>
  jwt.sign(
    { id: user._id, name: user.name, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: '7d' }
  );

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role = 'student', specialty } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ message: 'Email already registered' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: ['admin', 'mentor', 'student'].includes(role) ? role : 'student',
      specialty: specialty || (role === 'mentor' ? 'Senior MERN Architect' : 'Full-Stack Learner')
    });
    res.status(201).json({
      token: signToken(user),
      user: { id: user._id, name: user.name, email: user.email, role: user.role, specialty: user.specialty }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email?.toLowerCase() });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    res.json({
      token: signToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialty: user.specialty,
        streakDays: user.streakDays
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/auth/demo-login (1-Click switch between Admin, Mentor, and Student for live demos)
router.post('/demo-login', async (req, res) => {
  try {
    const { role = 'student' } = req.body;
    const emailMap = {
      admin: 'admin@mentorhub.dev',
      mentor: 'gopichand@mentorhub.dev',
      student: 'clark@mentorhub.dev'
    };
    const email = emailMap[role] || emailMap.student;
    let user = await User.findOne({ email });
    if (!user) {
      const hashedPassword = await bcrypt.hash('Demo@1234', 10);
      user = await User.create({
        name: role === 'admin' ? 'Platform Admin' : role === 'mentor' ? 'Madhamsetty Gopichand' : 'Clark Kent',
        email,
        password: hashedPassword,
        role
      });
    }
    res.json({
      token: signToken(user),
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        specialty: user.specialty,
        streakDays: user.streakDays
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
