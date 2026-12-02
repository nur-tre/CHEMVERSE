import mongoose from 'mongoose';

const speakingSessionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    language: { type: String, required: true },
    topic: { type: String, required: true },
    userText: { type: String, required: true },
    feedback: { type: String, default: '' },
    score: { type: Number, default: 0 },
    correctedText: { type: String, default: '' },
    durationSeconds: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const SpeakingSession = mongoose.model('SpeakingSession', speakingSessionSchema);
