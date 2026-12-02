import mongoose from 'mongoose';

const quizSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    subject: { type: String, default: 'General' },
    topic: { type: String, required: true },
    difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
    language: { type: String, default: 'en' },
    questions: [
      {
        _id: { type: mongoose.Schema.Types.ObjectId, auto: true },
        question: { type: String, required: true },
        options: { type: [String], required: true },
        correctIndex: { type: Number, required: true },
        explanation: { type: String, default: '' },
      },
    ],
  },
  { timestamps: true }
);

quizSchema.index({ user: 1, createdAt: -1 });

export const Quiz = mongoose.model('Quiz', quizSchema);
