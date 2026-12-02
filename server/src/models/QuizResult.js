import mongoose from 'mongoose';

const quizResultSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    quiz: { type: mongoose.Schema.Types.ObjectId, ref: 'Quiz', required: true },
    score: { type: Number, required: true },
    total: { type: Number, required: true },
    percentage: { type: Number, required: true },
    answers: { type: mongoose.Schema.Types.Mixed, default: {} },
    durationSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

quizResultSchema.index({ user: 1, createdAt: -1 });

export const QuizResult = mongoose.model('QuizResult', quizResultSchema);
