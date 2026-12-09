import { describe, it, expect } from 'vitest';
import request from 'supertest';
import app from '../src/app.js';
import { User, Course, Topic } from '../src/models/index.js';

const api = () => request(app);
let n = 0;
const email = () => `chem${Date.now()}${n++}@example.com`;
const phone = () => `+99890${String(1000000 + n++).slice(0, 7)}`;

const registerEmail = async () => {
  const e = email();
  const res = await api().post('/api/auth/register/email').send({ fullName: 'Test Student', email: e, password: 'Chem@123' });
  return { email: e, code: res.body.data.devCode, res };
};
const verifiedStudent = async () => {
  const u = await registerEmail();
  const v = await api().post('/api/auth/verify').send({ identifier: u.email, code: u.code, channel: 'email' });
  return { ...u, token: v.body.data.access, refresh: v.body.data.refresh };
};
const auth = (t) => ({ Authorization: `Bearer ${t}` });

describe('CHEMVERSE authentication', () => {
  it('registers and verifies an email account', async () => {
    const u = await registerEmail();
    expect(u.res.status).toBe(201);
    expect(u.code).toMatch(/^\d{6}$/);
    const user = await User.findOne({ email: u.email }).select('+password');
    expect(user.emailVerified).toBe(false);
    expect(user.password).not.toContain('Chem@123');
    const v = await api().post('/api/auth/verify').send({ identifier: u.email, code: u.code, channel: 'email' });
    expect(v.status).toBe(200);
    expect(v.body.data.access).toBeTruthy();
  });

  it('blocks login before verification', async () => {
    const u = await registerEmail();
    const login = await api().post('/api/auth/login').send({ identifier: u.email, password: 'Chem@123' });
    expect(login.status).toBe(403);
  });

  it('registers and verifies a phone account with SMS code', async () => {
    const p = phone();
    const res = await api().post('/api/auth/register/phone').send({ fullName: 'Phone Student', phone: p, password: 'Chem@123' });
    expect(res.status).toBe(201);
    const v = await api().post('/api/auth/verify').send({ identifier: p, code: res.body.data.devCode, channel: 'phone' });
    expect(v.status).toBe(200);
    const login = await api().post('/api/auth/login').send({ identifier: p, password: 'Chem@123' });
    expect(login.status).toBe(200);
  });

  it('logs in, refreshes tokens and logs out', async () => {
    const u = await verifiedStudent();
    const login = await api().post('/api/auth/login').send({ identifier: u.email, password: 'Chem@123' });
    expect(login.status).toBe(200);
    const ref = await api().post('/api/auth/refresh').send({ refreshToken: login.body.data.refresh });
    expect(ref.status).toBe(200);
    const out = await api().post('/api/auth/logout').set(auth(ref.body.data.access));
    expect(out.status).toBe(200);
    const denied = await api().post('/api/auth/refresh').send({ refreshToken: login.body.data.refresh });
    expect(denied.status).toBe(401);
  });

  it('protects routes and enforces admin role', async () => {
    const u = await verifiedStudent();
    expect((await api().get('/api/progress')).status).toBe(401);
    expect((await api().get('/api/admin/stats').set(auth(u.token))).status).toBe(403);
    const admin = await api().post('/api/auth/login').send({ identifier: 'admin@chemverse.local', password: 'Admin@12345' });
    expect(admin.status).toBe(200);
    expect((await api().get('/api/admin/stats').set(auth(admin.body.data.access))).status).toBe(200);
  });

  it('resets a password with a code', async () => {
    const u = await registerEmail();
    await api().post('/api/auth/verify').send({ identifier: u.email, code: u.code, channel: 'email' });
    const req = await api().post('/api/auth/forgot').send({ identifier: u.email });
    const reset = await api().post('/api/auth/reset').send({ identifier: u.email, code: req.body.data.devCode, newPassword: 'NewChem@1' });
    expect(reset.status).toBe(200);
    expect((await api().post('/api/auth/login').send({ identifier: u.email, password: 'NewChem@1' })).status).toBe(200);
  });
});

describe('CHEMVERSE learning', () => {
  it('lists seeded courses, topics and quiz questions', async () => {
    const c = await api().get('/api/courses');
    expect(c.status).toBe(200);
    expect(c.body.data.courses.length).toBeGreaterThanOrEqual(10);
    const course = await api().get('/api/courses/atomic-structure');
    expect(course.body.data.topics.length).toBeGreaterThan(0);
    const q = await api().get('/api/quizzes');
    expect(q.status).toBe(200);
    expect(q.body.data.quizzes.length).toBeGreaterThan(0);
  });

  it('completes a topic and saves progress with XP', async () => {
    const u = await verifiedStudent();
    const topic = await Topic.findOne({ slug: 'atoms-and-elements' });
    const res = await api().post(`/api/progress/${topic._id}/complete`).set(auth(u.token));
    expect(res.status).toBe(200);
    const p = await api().get('/api/progress').set(auth(u.token));
    expect(p.body.data.overview.topicsCompleted).toBe(1);
    expect(p.body.data.overview.xp).toBeGreaterThan(0);
  });

  it('generates a quiz with AI and submits answers', async () => {
    const u = await verifiedStudent();
    const gen = await api().post('/api/quiz/generate').set(auth(u.token)).send({ topic: 'Atomic structure', difficulty: 'easy', count: 3, level: 'beginner' });
    expect(gen.status).toBe(201);
    const quiz = gen.body.data.quiz;
    expect(quiz.questions.length).toBe(3);
    const answers = {};
    quiz.questions.forEach((q) => { answers[q._id] = q.correctIndex; });
    const sub = await api().post(`/api/quiz/${quiz._id}/submit`).set(auth(u.token)).send({ answers, durationSeconds: 30 });
    expect(sub.status).toBe(200);
    expect(sub.body.data.result.percentage).toBe(100);
  });

  it('admin creates, updates and deletes a course', async () => {
    const admin = await api().post('/api/auth/login').send({ identifier: 'admin@chemverse.local', password: 'Admin@12345' });
    const t = auth(admin.body.data.access);
    const created = await api().post('/api/admin/courses').set(t).send({ title: 'Test Course', slug: 'test-course', category: 'Test', description: 'x' });
    expect(created.status).toBe(201);
    const updated = await api().patch(`/api/admin/courses/${created.body.data.course._id}`).set(t).send({ title: 'Updated Course' });
    expect(updated.body.data.course.title).toBe('Updated Course');
    const del = await api().delete(`/api/admin/courses/${created.body.data.course._id}`).set(t);
    expect(del.status).toBe(200);
    expect(await Course.findById(created.body.data.course._id)).toBeNull();
  });

  it('AI tutor answers with real provider path and validates missing image', async () => {
    const u = await verifiedStudent();
    const ask = await api().post('/api/ai/ask').set(auth(u.token)).send({ message: 'Explain atoms simply', level: 'beginner' });
    expect(ask.status).toBe(200);
    expect(ask.body.data.assistantMessage.content).toContain('Lego');
    expect((await api().post('/api/ai/analyze').set(auth(u.token))).status).toBe(400);
  });
});
