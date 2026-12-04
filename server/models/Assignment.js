import mongoose from 'mongoose';

const assignmentSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
  courseTitle: { type: String, required: true },
  mentorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  instructions: { type: String, required: true },
  dueDate: { type: String, required: true },
  maxScore: { type: Number, default: 100 }
}, { timestamps: true });

export default mongoose.model('Assignment', assignmentSchema, 'Assignments');
