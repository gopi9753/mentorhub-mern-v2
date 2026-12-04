import mongoose from 'mongoose';

const lessonSchema = new mongoose.Schema({
  courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  title: { type: String, required: true },
  moduleOrder: { type: Number, default: 1 },
  duration: { type: String, default: '15 mins' },
  codeSnippet: { type: String, default: '' },
  keyTakeaway: { type: String, required: true }
}, { timestamps: true });

export default mongoose.model('Lesson', lessonSchema, 'Lessons');
