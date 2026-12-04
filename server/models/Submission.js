import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema({
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  assignmentTitle: { type: String, required: true },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  studentName: { type: String, required: true },
  submissionUrl: { type: String, required: true },
  notes: { type: String, default: '' },
  score: { type: Number, default: null },
  feedback: { type: String, default: '' },
  status: { type: String, enum: ['Submitted', 'Reviewed'], default: 'Submitted' }
}, { timestamps: true });

export default mongoose.model('Submission', submissionSchema, 'Submissions');
