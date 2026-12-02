import mongoose from 'mongoose';

const languageProgressSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    language: { type: String, required: true },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], default: 'A1' },
    lessonsCompleted: { type: Number, default: 0 },
    wordsLearned: { type: Number, default: 0 },
    speakingMinutes: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
  },
  { timestamps: true }
);

languageProgressSchema.index({ user: 1, language: 1 }, { unique: true });

export const LanguageProgress = mongoose.model('LanguageProgress', languageProgressSchema);
