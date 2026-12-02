import axios from 'axios';

const baseURL = import.meta.env.VITE_API_URL || '/api';

export const api = axios.create({
  baseURL,
  timeout: 90000,
  withCredentials: true,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('classhub_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Something went wrong.';
    error.appMessage = message;
    error.status = error.response?.status;
    if (error.response?.status === 401 && !error.config?.url?.includes('/auth/login')) {
      localStorage.removeItem('classhub_token');
      window.dispatchEvent(new CustomEvent('classhub:unauthorized'));
    }
    return Promise.reject(error);
  }
);

export const unwrap = (response) => response.data?.data ?? response.data;
export const errorMessage = (error) => error.appMessage || error.message || 'Something went wrong.';

export const authAPI = {
  register: (data) => api.post('/auth/register', data).then(unwrap),
  verifyEmail: (data) => api.post('/auth/verify-email', data).then(unwrap),
  resendCode: (email) => api.post('/auth/resend-code', { email }).then(unwrap),
  login: (data) => api.post('/auth/login', data).then(unwrap),
  logout: () => api.post('/auth/logout').then(unwrap),
  me: () => api.get('/auth/me').then(unwrap),
  verifyStatus: (email) => api.get('/auth/verify-status', { params: { email } }).then(unwrap),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }).then(unwrap),
  resetPassword: (data) => api.post('/auth/reset-password', data).then(unwrap),
};

export const chatAPI = {
  conversations: () => api.get('/chat/conversations').then(unwrap),
  createConversation: (data) => api.post('/chat/conversations', data).then(unwrap),
  conversation: (id) => api.get(`/chat/conversations/${id}`).then(unwrap),
  deleteConversation: (id) => api.delete(`/chat/conversations/${id}`).then(unwrap),
  send: (data) => api.post('/chat/message', data).then(unwrap),
  regenerate: (id) => api.post(`/chat/regenerate/${id}`).then(unwrap),
  deleteMessage: (id) => api.delete(`/chat/messages/${id}`).then(unwrap),
};

export const homeworkAPI = {
  analyze: (formData) => api.post('/homework/analyze', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(unwrap),
  list: () => api.get('/homework').then(unwrap),
  get: (id) => api.get(`/homework/${id}`).then(unwrap),
  update: (id, data) => api.patch(`/homework/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/homework/${id}`).then(unwrap),
};

export const quizAPI = {
  generate: (data) => api.post('/quizzes/generate', data).then(unwrap),
  list: () => api.get('/quizzes').then(unwrap),
  get: (id) => api.get(`/quizzes/${id}`).then(unwrap),
  submit: (id, data) => api.post(`/quizzes/${id}/submit`, data).then(unwrap),
  results: () => api.get('/quizzes/results').then(unwrap),
  remove: (id) => api.delete(`/quizzes/${id}`).then(unwrap),
};

export const plannerAPI = {
  list: () => api.get('/planner').then(unwrap),
  create: (data) => api.post('/planner', data).then(unwrap),
  generate: (data) => api.post('/planner/generate', data).then(unwrap),
  update: (id, data) => api.patch(`/planner/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/planner/${id}`).then(unwrap),
};

export const notesAPI = {
  list: (params) => api.get('/notes', { params }).then(unwrap),
  create: (data) => api.post('/notes', data).then(unwrap),
  update: (id, data) => api.patch(`/notes/${id}`, data).then(unwrap),
  remove: (id) => api.delete(`/notes/${id}`).then(unwrap),
};

export const libraryAPI = {
  list: (params) => api.get('/library', { params }).then(unwrap),
  create: (data) => api.post('/library', data).then(unwrap),
  download: (id) => api.post(`/library/${id}/download`).then(unwrap),
  remove: (id) => api.delete(`/library/${id}`).then(unwrap),
};

export const academyAPI = {
  languages: () => api.get('/academy/languages').then(unwrap),
  progress: () => api.get('/academy/progress').then(unwrap),
  setProgress: (data) => api.put('/academy/progress', data).then(unwrap),
  lessons: (params) => api.get('/academy/lessons', { params }).then(unwrap),
  generateLesson: (data) => api.post('/academy/lessons/generate', data).then(unwrap),
  completeLesson: (id) => api.post(`/academy/lessons/${id}/complete`).then(unwrap),
  check: (data) => api.post('/academy/check', data).then(unwrap),
  speaking: (data) => api.post('/academy/speaking', data).then(unwrap),
  sessions: () => api.get('/academy/speaking').then(unwrap),
  vocabulary: (params) => api.get('/academy/vocabulary', { params }).then(unwrap),
  addVocabulary: (data) => api.post('/academy/vocabulary', data).then(unwrap),
  reviewVocabulary: (id, known) => api.patch(`/academy/vocabulary/${id}`, { known }).then(unwrap),
  removeVocabulary: (id) => api.delete(`/academy/vocabulary/${id}`).then(unwrap),
  stats: () => api.get('/academy/stats').then(unwrap),
  transcribe: (formData) => api.post('/academy/transcribe', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then(unwrap),
};

export const notificationsAPI = {
  list: () => api.get('/notifications').then(unwrap),
  markRead: (id) => api.patch(`/notifications/${id}/read`).then(unwrap),
  markAllRead: () => api.patch('/notifications/read-all').then(unwrap),
  remove: (id) => api.delete(`/notifications/${id}`).then(unwrap),
};

export const adminAPI = {
  stats: () => api.get('/admin/stats').then(unwrap),
  users: (params) => api.get('/admin/users', { params }).then(unwrap),
  setStatus: (id, status) => api.patch(`/admin/users/${id}/status`, { status }).then(unwrap),
  activity: () => api.get('/admin/activity').then(unwrap),
  aiUsage: () => api.get('/admin/ai-usage').then(unwrap),
  subjects: () => api.get('/admin/subjects').then(unwrap),
  createSubject: (data) => api.post('/admin/subjects', data).then(unwrap),
  updateSubject: (id, data) => api.patch(`/admin/subjects/${id}`, data).then(unwrap),
  deleteSubject: (id) => api.delete(`/admin/subjects/${id}`).then(unwrap),
  health: () => api.get('/admin/health').then(unwrap),
  registrations: () => api.get('/admin/registrations').then(unwrap),
};

export const miscAPI = {
  status: () => api.get('/status').then(unwrap),
  progress: () => api.get('/progress').then(unwrap),
  updateProfile: (data) => api.patch('/users/me', data).then(unwrap),
  changePassword: (data) => api.post('/users/change-password', data).then(unwrap),
  voice: (data) => api.post('/ai/voice', data).then(unwrap),
};
