import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'mentor', 'student'], default: 'student' },
  specialty: { type: String, default: 'Full-Stack MERN Developer' },
  experienceYears: { type: Number, default: 5 },
  rating: { type: Number, default: 4.9 },
  streakDays: { type: Number, default: 5 },
  avatarColor: { type: String, default: '#16302B' }
}, { timestamps: true });

export default mongoose.model('User', userSchema, 'Users');
