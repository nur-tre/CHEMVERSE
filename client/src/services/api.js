import axios from 'axios';

// The XHR adapter intermittently hangs against the Vite dev proxy on Windows;
// the native fetch adapter is reliable for both dev and production.
const api = axios.create({ baseURL: import.meta.env.VITE_API_URL || '/api', timeout: 90000, withCredentials: true, adapter: 'fetch' });
api.interceptors.request.use((c) => {
  const t = localStorage.getItem('cv_access');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});
api.interceptors.response.use(
  (r) => r.data?.data !== undefined ? r.data.data : r.data,
  (e) => {
    e.message = e.response?.data?.message || e.message || 'Something went wrong';
    e.status = e.response?.status;
    if (e.status === 401 && !e.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('cv_access');
      window.dispatchEvent(new Event('cv:unauthorized'));
    }
    return Promise.reject(e);
  }
);

export const unwrap = (p) => p;
export const errorMessage = (e) => e.message || 'Something went wrong';

export const authAPI = {
  registerEmail: (d) => api.post('/auth/register/email', d),
  registerPhone: (d) => api.post('/auth/register/phone', d),
  verify: (d) => api.post('/auth/verify', d),
  resend: (d) => api.post('/auth/resend', d),
  login: (d) => api.post('/auth/login', d),
  google: (credential) => api.post('/auth/google', { credential }),
  refresh: (refreshToken) => api.post('/auth/refresh', { refreshToken }),
  logout: () => api.post('/auth/logout'),
  me: () => api.get('/auth/me'),
  forgot: (identifier) => api.post('/auth/forgot', { identifier }),
  reset: (d) => api.post('/auth/reset', d),
};
export const contentAPI = {
  courses: (params) => api.get('/courses', { params }),
  course: (slug) => api.get(`/courses/${slug}`),
  topic: (slug) => api.get(`/topics/${slug}`),
  achievements: () => api.get('/achievements'),
};
export const quizAPI = {
  list: () => api.get('/quizzes'),
  get: (id, language) => api.get(`/quiz/${id}`, { params: { language } }),
  submit: (id, d) => api.post(`/quiz/${id}/submit`, d),
  generate: (d) => api.post('/quiz/generate', d),
  results: () => api.get('/results'),
};
export const progressAPI = {
  overview: () => api.get('/progress'),
  complete: (id) => api.post(`/progress/${id}/complete`),
  leaderboard: () => api.get('/leaderboard'),
  notifications: () => api.get('/notifications'),
  markRead: (id) => api.patch(`/notifications/${id}/read`),
};
export const aiAPI = {
  status: () => api.get('/status'),
  conversations: () => api.get('/ai/conversations'),
  conversation: (id) => api.get(`/ai/conversations/${id}`),
  ask: (d) => api.post('/ai/ask', d),
  analyze: (form) => api.post('/ai/analyze', form, { headers: { 'Content-Type': 'multipart/form-data' } }),
  regenerate: (id) => api.post(`/ai/regenerate/${id}`),
};
export const userAPI = {
  update: (d) => api.patch('/users/me', d),
  password: (d) => api.post('/users/change-password', d),
};
export const remindersAPI = { get: () => api.get('/reminders'), set: (d) => api.put('/reminders', d) };
export const notesAPI = {
  list: (params) => api.get('/notes', { params }), create: (d) => api.post('/notes', d),
  update: (id, d) => api.patch(`/notes/${id}`, d), remove: (id) => api.delete(`/notes/${id}`),
};
export const gameAPI = { bonus: (reason) => api.post('/game/bonus', { reason }) };
export const calculatorAPI = { save: (d) => api.post('/calculator/save', d), history: () => api.get('/calculator/history') };
export const flashcardAPI = {
  list: () => api.get('/flashcards'), create: (d) => api.post('/flashcards', d),
  review: (id, known) => api.patch(`/flashcards/${id}/review`, { known }), remove: (id) => api.delete(`/flashcards/${id}`),
};
export const adminAPI = {
  stats: () => api.get('/admin/stats'),
  users: (params) => api.get('/admin/users', { params }),
  status: (id, status) => api.patch(`/admin/users/${id}/status`, { status }),
  health: () => api.get('/admin/health'),
  content: () => api.get('/admin/content'),
  createCourse: (d) => api.post('/admin/courses', d),
  updateCourse: (id, d) => api.patch(`/admin/courses/${id}`, d),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),
  createTopic: (courseId, d) => api.post(`/admin/courses/${courseId}/topics`, d),
  updateTopic: (id, d) => api.patch(`/admin/topics/${id}`, d),
  deleteTopic: (id) => api.delete(`/admin/topics/${id}`),
  createQuiz: (d) => api.post('/admin/quizzes', d),
  addQuestion: (id, d) => api.post(`/admin/quizzes/${id}/questions`, d),
  deleteQuiz: (id) => api.delete(`/admin/quizzes/${id}`),
  activity: () => api.get('/admin/activity'),
};

export default api;
