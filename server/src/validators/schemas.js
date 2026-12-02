import { z } from 'zod';

const email = z.string().email('Please provide a valid email address').max(150);
const password = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(100)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/[0-9]/, 'Password must contain a number');
const code = z.string().regex(/^\d{6}$/, 'Code must be 6 digits');

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Name must be at least 2 characters').max(100),
  email,
  password,
  language: z.string().max(10).optional().default('en'),
});

export const loginSchema = z.object({ email, password: z.string().min(1, 'Password is required') });

export const verifyEmailSchema = z.object({ email, code });
export const resendCodeSchema = z.object({ email });
export const forgotPasswordSchema = z.object({ email });
export const resetPasswordSchema = z.object({ email, code, newPassword: password });

export const chatSchema = z.object({
  message: z.string().trim().min(1, 'Message cannot be empty').max(8000),
  conversationId: z.string().regex(/^[a-f\d]{24}$/i).optional().nullable(),
  language: z.string().max(10).optional().default('en'),
  context: z.enum(['chat', 'grammar', 'writing', 'pronunciation', 'speaking', 'general']).optional().default('chat'),
});

export const messageIdSchema = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });

export const quizSchema = z.object({
  topic: z.string().trim().min(2).max(150),
  subject: z.string().trim().max(80).optional().default('General'),
  difficulty: z.enum(['easy', 'medium', 'hard']).default('medium'),
  count: z.number().int().min(2).max(20).default(5),
  language: z.string().max(10).default('en'),
});

export const quizSubmitSchema = z.object({
  answers: z.record(z.union([z.number().int(), z.string()])),
  durationSeconds: z.number().int().min(0).optional().default(0),
});

export const noteSchema = z.object({
  title: z.string().trim().min(1).max(200),
  content: z.string().max(20000).optional().default(''),
  subject: z.string().max(80).optional().default('General'),
  color: z.string().max(30).optional().default('violet'),
  tags: z.array(z.string().max(40)).max(20).optional().default([]),
  pinned: z.boolean().optional().default(false),
});

export const noteUpdateSchema = noteSchema.partial();

export const homeworkUpdateSchema = z.object({
  title: z.string().trim().min(1).max(200).optional(),
  status: z.enum(['pending', 'solved', 'unreadable']).optional(),
});

export const plannerSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().max(2000).optional().default(''),
  subject: z.string().max(80).optional().default('General'),
  startDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  tasks: z
    .array(
      z.object({
        title: z.string().trim().min(1).max(200),
        subject: z.string().max(80).optional(),
        date: z.string().optional(),
        durationMinutes: z.number().int().min(5).max(600).optional(),
      })
    )
    .max(100)
    .optional()
    .default([]),
});

export const plannerGenerateSchema = z.object({
  subjects: z.array(z.string().min(1).max(80)).min(1).max(10),
  hoursPerWeek: z.number().min(1).max(80).default(10),
  goals: z.string().max(1000).optional().default(''),
  language: z.string().max(10).default('en'),
});

export const academyCheckSchema = z.object({
  text: z.string().trim().min(1).max(5000),
  language: z.string().max(30).default('English'),
  type: z.enum(['grammar', 'writing', 'pronunciation', 'vocabulary']).default('grammar'),
});

export const speakingSchema = z.object({
  language: z.string().max(30).default('English'),
  topic: z.string().trim().min(1).max(150),
  text: z.string().trim().min(1).max(5000),
  durationSeconds: z.number().int().min(0).optional().default(0),
});

export const lessonGenerateSchema = z.object({
  language: z.string().max(30).default('English'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).default('A1'),
  topic: z.string().trim().min(2).max(150),
});

export const vocabularySchema = z.object({
  language: z.string().max(30).default('English'),
  word: z.string().trim().min(1).max(150),
  translation: z.string().trim().min(1).max(300),
  example: z.string().max(500).optional().default(''),
});

export const progressSchema = z.object({
  language: z.string().max(30).default('English'),
  level: z.enum(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']).optional(),
});

export const resourceSchema = z.object({
  title: z.string().trim().min(2).max(200),
  description: z.string().max(2000).optional().default(''),
  subject: z.string().max(80).default('General'),
  type: z.enum(['article', 'video', 'book', 'pdf', 'link']).default('link'),
  url: z.string().max(1000).optional().default(''),
  level: z.string().max(20).default('all'),
  language: z.string().max(10).default('en'),
});

export const subjectSchema = z.object({
  name: z.string().trim().min(2).max(80),
  description: z.string().max(500).optional().default(''),
  icon: z.string().max(50).default('BookOpen'),
  color: z.string().max(30).default('violet'),
});

export const adminStatusSchema = z.object({ status: z.enum(['active', 'suspended']) });

export const profileUpdateSchema = z.object({
  fullName: z.string().trim().min(2).max(100).optional(),
  language: z.string().max(10).optional(),
  theme: z.enum(['light', 'dark']).optional(),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1),
  newPassword: password,
});

export const voiceSchema = z.object({
  text: z.string().trim().min(1).max(5000),
  language: z.string().max(20).default('English'),
  mode: z.enum(['assistant', 'translate', 'explain']).default('assistant'),
});

export const idParam = z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) });
