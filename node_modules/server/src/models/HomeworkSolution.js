import mongoose from 'mongoose';

const homeworkSolutionSchema = new mongoose.Schema(
  {
    homework: { type: mongoose.Schema.Types.ObjectId, ref: 'Homework', required: true, index: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    problem: { type: String, default: '' },
    answer: { type: String, default: '' },
    steps: { type: [String], default: [] },
    explanation: { type: String, default: '' },
    subject: { type: String, default: null },
  },
  { timestamps: true }
);

export const HomeworkSolution = mongoose.model('HomeworkSolution', homeworkSolutionSchema);
