import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import App from '../App.jsx';
import { AppProvider } from '../context/AppContext.jsx';

vi.mock('../services/api.js', () => ({
  api: { interceptors: { request: { use: vi.fn() }, response: { use: vi.fn() } } },
  unwrap: (x) => x, errorMessage: (e) => e.message,
  authAPI: { me: vi.fn(() => Promise.reject(new Error('no session'))), login: vi.fn(), logout: vi.fn() },
  contentAPI: { courses: vi.fn(() => Promise.resolve({ courses: [] })), course: vi.fn(), topic: vi.fn(), achievements: vi.fn() },
  progressAPI: { overview: vi.fn(), leaderboard: vi.fn(), notifications: vi.fn(), markRead: vi.fn() },
  quizAPI: { list: vi.fn(() => Promise.resolve({ quizzes: [] })), results: vi.fn(), get: vi.fn(), submit: vi.fn(), generate: vi.fn() },
  aiAPI: { status: vi.fn(), conversations: vi.fn(), conversation: vi.fn(), ask: vi.fn(), analyze: vi.fn(), regenerate: vi.fn() },
  userAPI: { update: vi.fn(), password: vi.fn() },
  adminAPI: {},
}));

const renderAt = (path) => render(<MemoryRouter initialEntries={[path]}><AppProvider><App /></AppProvider></MemoryRouter>);

describe('CHEMVERSE frontend', () => {
  it('renders the login form', async () => {
    renderAt('/login');
    expect(await screen.findByText(/welcome back/i)).toBeInTheDocument();
    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
  });
  it('renders the registration form with email and phone options', async () => {
    renderAt('/register');
    expect(await screen.findByText(/create your account/i)).toBeInTheDocument();
    expect(screen.getByText('Phone')).toBeInTheDocument();
  });
});
