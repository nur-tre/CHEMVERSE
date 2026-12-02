import mongoose from 'mongoose';

const homeworkSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'Homework analysis' },
    imageUrl: { type: String, default: null },
    imageMime: { type: String, default: null },
    status: { type: String, enum: ['pending', 'solved', 'unreadable'], default: 'pending' },
    extractedText: { type: String, default: '' },
    subject: { type: String, default: null },
    detectedLanguage: { type: String, default: null },
    recommendations: { type: [String], default: [] },
    tokensUsed: { type: Number, default: 0 },
  },
  { timestamps: true }
);

homeworkSchema.index({ user: 1, createdAt: -1 });

export const Homework = mongoose.model('Homework', homeworkSchema);
