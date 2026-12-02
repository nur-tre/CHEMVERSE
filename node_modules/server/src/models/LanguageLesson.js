import mongoose from 'mongoose';

const languageLessonSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null, index: true },
    language: { type: String, required: true, index: true },
    level: { type: String, enum: ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'], default: 'A1' },
    topic: { type: String, required: true },
    title: { type: String, required: true },
    content: { type: String, required: true },
    exercises: { type: [mongoose.Schema.Types.Mixed], default: [] },
    vocabulary: { type: [String], default: [] },
    isSystem: { type: Boolean, default: false },
    completed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export const LanguageLesson = mongoose.model('LanguageLesson', languageLessonSchema);
