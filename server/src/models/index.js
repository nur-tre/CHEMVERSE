import mongoose from 'mongoose';
const { Schema } = mongoose;

const codeField = () => ({ codeHash: { type: String, default: null }, expiresAt: { type: Date, default: null }, attempts: { type: Number, default: 0 } });

const userSchema = new Schema({
  fullName: { type: String, required: true, trim: true, maxlength: 100 },
  email: { type: String, unique: true, sparse: true, lowercase: true, trim: true },
  phone: { type: String, unique: true, sparse: true, trim: true },
  googleId: { type: String, unique: true, sparse: true },
  password: { type: String, required: true, select: false, minlength: 8 },
  role: { type: String, enum: ['student', 'admin'], default: 'student', index: true },
  status: { type: String, enum: ['active', 'suspended'], default: 'active' },
  emailVerified: { type: Boolean, default: false },
  phoneVerified: { type: Boolean, default: false },
  emailCode: { type: Schema.Types.Mixed, default: codeField },
  phoneCode: { type: Schema.Types.Mixed, default: codeField },
  resetCode: { type: Schema.Types.Mixed, default: codeField },
  refreshHash: { type: String, default: null },
  avatar: { type: String, default: null },
  level: { type: Number, default: 1 },
  xp: { type: Number, default: 0 },
  streak: { type: Number, default: 0 },
  lastActive: { type: Date, default: Date.now },
  lastLoginAt: { type: Date, default: null },
  preferences: { type: Schema.Types.Mixed, default: { language: 'en', theme: 'light' } },
}, { timestamps: true });

const courseSchema = new Schema({
  title: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  category: { type: String, required: true, index: true },
  description: { type: String, default: '' },
  level: { type: String, enum: ['beginner', 'intermediate', 'advanced'], default: 'beginner' },
  duration: { type: String, default: 'Self-paced' },
  color: { type: String, default: 'emerald' },
  icon: { type: String, default: 'Atom' },
  featured: { type: Boolean, default: false },
  published: { type: Boolean, default: true },
  order: { type: Number, default: 0 },
}, { timestamps: true });

const topicSchema = new Schema({
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true, index: true },
  title: { type: String, required: true },
  slug: { type: String, required: true, lowercase: true },
  order: { type: Number, default: 0 },
  summary: { type: String, default: '' },
  simpleExplanation: { type: String, required: true },
  detailedExplanation: { type: String, default: '' },
  realLifeExamples: { type: [String], default: [] },
  formulas: { type: [String], default: [] },
  modelType: { type: String, enum: ['atom', 'molecule', 'none'], default: 'none' },
  modelData: { type: Schema.Types.Mixed, default: {} },
  demonstration: { type: String, default: '' },
}, { timestamps: true });

const questionSchema = new Schema({
  quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true, index: true },
  type: { type: String, enum: ['mcq', 'truefalse'], default: 'mcq' },
  question: { type: String, required: true },
  options: { type: [String], default: [] },
  correctIndex: { type: Number, default: 0 },
  explanation: { type: String, default: '' },
  points: { type: Number, default: 10 },
  i18n: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

const quizSchema = new Schema({
  title: { type: String, required: true },
  course: { type: Schema.Types.ObjectId, ref: 'Course', default: null, index: true },
  topic: { type: Schema.Types.ObjectId, ref: 'Topic', default: null },
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'easy' },
  timeLimit: { type: Number, default: 120 },
  isGenerated: { type: Boolean, default: false },
  createdBy: { type: Schema.Types.ObjectId, ref: 'User', default: null },
  i18n: { type: Schema.Types.Mixed, default: {} },
}, { timestamps: true });

const quizResultSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  quiz: { type: Schema.Types.ObjectId, ref: 'Quiz', required: true },
  score: { type: Number, required: true },
  total: { type: Number, required: true },
  percentage: { type: Number, required: true },
  answers: { type: Schema.Types.Mixed, default: [] },
  durationSeconds: { type: Number, default: 0 },
}, { timestamps: true });

const progressSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  topic: { type: Schema.Types.ObjectId, ref: 'Topic', required: true },
  course: { type: Schema.Types.ObjectId, ref: 'Course', required: true },
  completed: { type: Boolean, default: false },
  attempts: { type: Number, default: 0 },
  bestScore: { type: Number, default: 0 },
  lastStudiedAt: { type: Date, default: Date.now },
}, { timestamps: true });
progressSchema.index({ user: 1, topic: 1 }, { unique: true });

const achievementSchema = new Schema({
  key: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  description: { type: String, default: '' },
  icon: { type: String, default: 'Trophy' },
  xp: { type: Number, default: 0 },
}, { timestamps: true });

const userAchievementSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  achievement: { type: Schema.Types.ObjectId, ref: 'Achievement', required: true },
  earnedAt: { type: Date, default: Date.now },
}, { timestamps: true });
userAchievementSchema.index({ user: 1, achievement: 1 }, { unique: true });

const notificationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  type: { type: String, enum: ['info', 'success', 'warning', 'achievement'], default: 'info' },
  read: { type: Boolean, default: false },
}, { timestamps: true });

const activitySchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', default: null, index: true },
  action: { type: String, required: true, index: true },
  category: { type: String, default: 'system' },
  details: { type: Schema.Types.Mixed, default: {} },
  ip: { type: String, default: null },
  status: { type: String, default: 'success' },
}, { timestamps: true });

const conversationSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, default: 'New question' },
  lastMessage: { type: String, default: '' },
}, { timestamps: true });

const messageSchema = new Schema({
  conversation: { type: Schema.Types.ObjectId, ref: 'Conversation', required: true, index: true },
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['user', 'assistant'], required: true },
  content: { type: String, required: true },
  imageUrl: { type: String, default: null },
}, { timestamps: true });

export const User = mongoose.model('User', userSchema);
export const Course = mongoose.model('Course', courseSchema);
export const Topic = mongoose.model('Topic', topicSchema);
export const Quiz = mongoose.model('Quiz', quizSchema);
export const Question = mongoose.model('Question', questionSchema);
export const QuizResult = mongoose.model('QuizResult', quizResultSchema);
export const UserProgress = mongoose.model('UserProgress', progressSchema);
export const Achievement = mongoose.model('Achievement', achievementSchema);
export const UserAchievement = mongoose.model('UserAchievement', userAchievementSchema);
export const Notification = mongoose.model('Notification', notificationSchema);
export const ActivityLog = mongoose.model('ActivityLog', activitySchema);
export const Conversation = mongoose.model('Conversation', conversationSchema);
export const Message = mongoose.model('Message', messageSchema);

const flashcardSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  front: { type: String, required: true, maxlength: 300 },
  back: { type: String, required: true, maxlength: 2000 },
  course: { type: Schema.Types.ObjectId, ref: 'Course', default: null },
  box: { type: Number, default: 0, min: 0, max: 5 },
  nextReviewAt: { type: Date, default: Date.now },
}, { timestamps: true });
flashcardSchema.index({ user: 1, nextReviewAt: 1 });
export const Flashcard = mongoose.model('Flashcard', flashcardSchema);

const noteSchema = new Schema({
  user: { type: Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, maxlength: 200 },
  content: { type: String, default: '' },
  topic: { type: String, default: 'General', index: true },
  color: { type: String, default: 'emerald' },
  pinned: { type: Boolean, default: false },
}, { timestamps: true });
noteSchema.index({ user: 1, updatedAt: -1 });
export const Note = mongoose.model('Note', noteSchema);
