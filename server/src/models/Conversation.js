import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    title: { type: String, default: 'New conversation' },
    language: { type: String, default: 'en' },
    lastMessage: { type: String, default: '' },
  },
  { timestamps: true }
);

conversationSchema.index({ user: 1, updatedAt: -1 });

export const Conversation = mongoose.model('Conversation', conversationSchema);
