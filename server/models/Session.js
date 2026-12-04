import mongoose from 'mongoose';

const sessionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mentorName: { type: String, required: true },
  topic: { type: String, required: true },
  date: { type: String, required: true },
  timeSlot: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Rejected'], default: 'Pending' }
}, { timestamps: true });

// Prevents double booking the exact same mentor + date + timeSlot
sessionSchema.index({ mentorId: 1, date: 1, timeSlot: 1 }, { unique: true });

export default mongoose.model('Session', sessionSchema, 'Sessions');
