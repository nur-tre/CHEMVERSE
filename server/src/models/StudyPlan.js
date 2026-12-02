import mongoose from 'mongoose';

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    subject: { type: String, default: 'General' },
    date: { type: Date, default: Date.now },
    durationMinutes: { type: Number, default: 30 },
    completed: { type: Boolean, default: false },
  },
  { _id: true }
);

const studyPlanSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    subject: { type: String, default: 'General' },
    startDate: { type: Date, default: Date.now },
    endDate: { type: Date, default: null },
    status: { type: String, enum: ['active', 'completed', 'paused'], default: 'active' },
    aiGenerated: { type: Boolean, default: false },
    tasks: { type: [taskSchema], default: [] },
  },
  { timestamps: true }
);

studyPlanSchema.index({ user: 1, createdAt: -1 });

export const StudyPlan = mongoose.model('StudyPlan', studyPlanSchema);
