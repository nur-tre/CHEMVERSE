import mongoose from 'mongoose';

const vocabularySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    language: { type: String, required: true },
    word: { type: String, required: true },
    translation: { type: String, required: true },
    example: { type: String, default: '' },
    mastery: { type: Number, default: 0, min: 0, max: 5 },
    nextReviewAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

vocabularySchema.index({ user: 1, language: 1, createdAt: -1 });

export const Vocabulary = mongoose.model('Vocabulary', vocabularySchema);
