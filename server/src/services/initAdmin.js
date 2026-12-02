import bcrypt from 'bcryptjs';
import { User, Subject } from '../models/index.js';
import { env } from '../config/env.js';

const DEFAULT_SUBJECTS = [
  { name: 'Mathematics', icon: 'Calculator', color: 'violet' },
  { name: 'Physics', icon: 'Atom', color: 'blue' },
  { name: 'Chemistry', icon: 'FlaskConical', color: 'emerald' },
  { name: 'Biology', icon: 'Dna', color: 'green' },
  { name: 'History', icon: 'Landmark', color: 'amber' },
  { name: 'English', icon: 'Languages', color: 'rose' },
  { name: 'Computer Science', icon: 'Code2', color: 'indigo' },
  { name: 'Geography', icon: 'Globe2', color: 'cyan' },
];

export const initializeAdmin = async () => {
  const existing = await User.findOne({ email: env.adminEmail.toLowerCase() });
  if (!existing) {
    await User.create({
      fullName: 'ClassHub Administrator',
      email: env.adminEmail.toLowerCase(),
      password: await bcrypt.hash(env.adminPassword, 12),
      role: 'admin',
      status: 'active',
      isEmailVerified: true,
      preferences: { language: 'en', theme: 'light' },
    });
    console.log(`[ClassHub] Admin account created: ${env.adminEmail}`);
  } else if (existing.role !== 'admin') {
    existing.role = 'admin';
    existing.isEmailVerified = true;
    await existing.save({ validateBeforeSave: false });
    console.log(`[ClassHub] Existing account promoted to admin: ${env.adminEmail}`);
  }

  for (const subject of DEFAULT_SUBJECTS) {
    await Subject.findOneAndUpdate(
      { name: subject.name },
      { $setOnInsert: subject },
      { upsert: true }
    );
  }
};
