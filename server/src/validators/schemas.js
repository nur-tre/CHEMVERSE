import { z } from 'zod';

const email = z.string().email().max(150).transform((v) => v.trim().toLowerCase());
const phone = z.string().regex(/^\+?[0-9]{9,15}$/, 'Enter a valid phone number').transform((v) => v.replace(/[^\d+]/g, ''));
const password = z.string().min(8).max(100).regex(/[A-Za-z]/).regex(/[0-9]/);
const code = z.string().regex(/^\d{6}$/);

export const registerEmailSchema = z.object({ fullName: z.string().trim().min(2).max(100), email, password });
export const registerPhoneSchema = z.object({ fullName: z.string().trim().min(2).max(100), phone, password });
export const loginSchema = z.object({ identifier: z.string().trim().min(3), password: z.string().min(1) });
export const googleSchema = z.object({ credential: z.string().min(10) });
export const verifyCodeSchema = z.object({ identifier: z.string().trim().min(3), code, channel: z.enum(['email', 'phone']).default('email') });
export const requestCodeSchema = z.object({ identifier: z.string().trim().min(3), channel: z.enum(['email', 'phone']).default('email') });
export const forgotSchema = z.object({ identifier: z.string().trim().min(3) });
export const resetSchema = z.object({ identifier: z.string().trim().min(3), code, newPassword: password });
export const refreshSchema = z.object({ refreshToken: z.string().min(10) });
export const profileSchema = z.object({ fullName: z.string().trim().min(2).max(100).optional(), language: z.string().max(10).optional(), theme: z.enum(['light', 'dark']).optional() });

export const courseSchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(150).regex(/^[a-z0-9-]+$/),
  category: z.string().trim().min(2).max(80),
  description: z.string().max(2000).optional().default(''),
  level: z.enum(['beginner', 'intermediate', 'advanced']).default('beginner'),
  duration: z.string().max(60).optional().default('Self-paced'),
  color: z.string().max(30).optional().default('emerald'),
  icon: z.string().max(40).optional().default('Atom'),
  featured: z.boolean().optional().default(false),
  published: z.boolean().optional().default(true),
  order: z.number().int().optional().default(0),
});
export const courseUpdateSchema = courseSchema.partial();

export const topicSchema = z.object({
  title: z.string().trim().min(2).max(150),
  slug: z.string().trim().min(2).max(150).regex(/^[a-z0-9-]+$/),
  order: z.number().int().optional().default(0),
  summary: z.string().max(500).optional().default(''),
  simpleExplanation: z.string().min(10),
  detailedExplanation: z.string().optional().default(''),
  realLifeExamples: z.array(z.string()).optional().default([]),
  formulas: z.array(z.string()).optional().default([]),
  modelType: z.enum(['atom', 'molecule', 'none']).optional().default('none'),
  modelData: z.record(z.unknown()).optional().default({}),
  demonstration: z.string().optional().default(''),
});

export const questionSchema = z.object({
  type: z.enum(['mcq', 'truefalse']).default('mcq'),
  question: z.string().min(3),
  options: z.array(z.string()).default([]),
  correctIndex: z.number().int().min(0).default(0),
  explanation: z.string().optional().default(''),
  points: z.number().int().min(1).optional().default(10),
});
export const quizSchema = z.object({
  title: z.string().min(2),
  course: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  topic: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'),
  timeLimit: z.number().int().min(30).max(3600).optional().default(120),
});
export const submitSchema = z.object({ answers: z.record(z.number().int()), durationSeconds: z.number().int().optional().default(0) });
export const chatSchema = z.object({ message: z.string().trim().min(1).max(5000), conversationId: z.string().optional().nullable(), level: z.string().max(20).optional().default('beginner'), language: z.enum(['en', 'uz', 'ru']).optional().default('en') });
export const generateQuizSchema = z.object({ topic: z.string().min(2).max(150), difficulty: z.enum(['easy', 'medium', 'hard']).default('easy'), count: z.number().int().min(3).max(15).default(5), level: z.string().max(20).optional().default('beginner'), language: z.enum(['en', 'uz', 'ru']).optional().default('en') });
export const idParam = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });
