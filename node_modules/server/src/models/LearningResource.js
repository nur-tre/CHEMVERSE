import mongoose from 'mongoose';

const learningResourceSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String, default: '' },
    subject: { type: String, default: 'General', index: true },
    type: { type: String, enum: ['article', 'video', 'book', 'pdf', 'link'], default: 'link' },
    url: { type: String, default: '' },
    level: { type: String, default: 'all' },
    language: { type: String, default: 'en' },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    downloads: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const LearningResource = mongoose.model('LearningResource', learningResourceSchema);
