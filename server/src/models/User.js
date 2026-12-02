import mongoose from 'mongoose';

const verificationSchema = new mongoose.Schema(
  {
    codeHash: { type: String, default: null },
    expiresAt: { type: Date, default: null },
    attempts: { type: Number, default: 0 },
  },
  { _id: false }
);

const resetSchema = new mongoose.Schema(
  {
    codeHash: { type: String, default: null },
    expiresAt: { type: Date, default: null },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true, maxlength: 100 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, select: false, minlength: 8 },
    role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
    status: { type: String, enum: ['active', 'suspended'], default: 'active', index: true },
    isEmailVerified: { type: Boolean, default: false, index: true },
    verification: { type: verificationSchema, default: () => ({}) },
    passwordReset: { type: resetSchema, default: () => ({}) },
    avatar: { type: String, default: null },
    preferences: {
      language: { type: String, default: 'en' },
      theme: { type: String, enum: ['light', 'dark'], default: 'light' },
    },
    streak: { type: Number, default: 0 },
    xp: { type: Number, default: 0 },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

userSchema.index({ createdAt: -1 });

export const User = mongoose.model('User', userSchema);
