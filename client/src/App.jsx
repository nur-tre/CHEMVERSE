import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence } from 'framer-motion';
import { Loader } from './components/ui/Common.jsx';
import { useApp } from './context/useApp.js';
import Navbar from './components/layout/Navbar.jsx';
import Footer from './components/layout/Footer.jsx';
import AppShell from './components/layout/AppShell.jsx';
import Landing from './pages/Landing.jsx';
import { Login, Register, Verify, Forgot, Reset } from './pages/auth/AuthPages.jsx';
import Dashboard from './pages/Dashboard.jsx';
import { Courses, CourseDetail, TopicDetail } from './pages/Courses.jsx';
import Lab from './pages/Lab.jsx';
import Tools from './pages/Tools.jsx';
import Flashcards from './pages/Flashcards.jsx';
import Notes from './pages/Notes.jsx';
import Exam from './pages/Exam.jsx';
import Membership from './pages/Membership.jsx';
import PageSweep from './components/ui/PageSweep.jsx';
import Monitor from './components/ui/Monitor.jsx';
import Tutor from './pages/Tutor.jsx';
import Tests from './pages/Tests.jsx';
import { ProgressPage, ProfilePage, NotificationsPage, About } from './pages/More.jsx';
import Admin from './pages/Admin.jsx';

const Guard = ({ children, admin = false }) => {
  const { user, loading, t } = useApp();
  if (loading) return <div className="flex min-h-screen items-center justify-center"><Loader label={t('Opening CHEMVERSE…')} /></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (admin && (user.role !== 'admin' || user.email !== 'nuurtren@gmail.com')) return <Navigate to="/dashboard" replace />;
  return children;
};
const Public = () => <Landing />;
const Simple = ({ children }) => <><Navbar /><div className="mx-auto max-w-5xl px-5 py-12 md:px-8">{children}</div><Footer /></>;

export default function App() {
  const location = useLocation();
  return <>
    <Monitor />
    <AnimatePresence mode="wait"><PageSweep key={location.pathname} route={location.pathname} /></AnimatePresence>
    <Routes>
    <Route path="/" element={<Public />} />
    <Route path="/about" element={<Simple><About /></Simple>} />
    <Route path="/login" element={<Login />} />
    <Route path="/register" element={<Register />} />
    <Route path="/verify" element={<Verify />} />
    <Route path="/forgot" element={<Forgot />} />
    <Route path="/reset" element={<Reset />} />
    <Route path="/courses" element={<Simple><Courses /></Simple>} />
    <Route path="/courses/:slug" element={<Simple><CourseDetail /></Simple>} />
    <Route path="/topics/:slug" element={<Simple><TopicDetail /></Simple>} />
    <Route path="/lab" element={<Simple><Lab /></Simple>} />
    <Route path="/tools" element={<Guard><AppShell /></Guard>}><Route index element={<Tools />} /></Route>
    <Route path="/calculator" element={<Navigate to="/tools" replace />} />
    <Route path="/equations" element={<Navigate to="/tools" replace />} />
    <Route path="/flashcards" element={<Guard><AppShell /></Guard>}><Route index element={<Flashcards />} /></Route>
    <Route path="/notes" element={<Guard><AppShell /></Guard>}><Route index element={<Notes />} /></Route>
    <Route path="/exam" element={<Guard><AppShell /></Guard>}><Route index element={<Exam />} /></Route>
    <Route path="/membership" element={<Guard><AppShell /></Guard>}><Route index element={<Membership />} /></Route>
    <Route path="/tutor" element={<Guard><AppShell /></Guard>}>
      <Route index element={<Tutor />} />
    </Route>
    <Route path="/dashboard" element={<Guard><AppShell /></Guard>}><Route index element={<Dashboard />} /></Route>
    <Route path="/tests" element={<Guard><AppShell /></Guard>}><Route index element={<Tests />} /></Route>
    <Route path="/progress" element={<Guard><AppShell /></Guard>}><Route index element={<ProgressPage />} /></Route>
    <Route path="/leaderboard" element={<Navigate to="/progress" replace />} />
    <Route path="/profile" element={<Guard><AppShell /></Guard>}><Route index element={<ProfilePage />} /></Route>
    <Route path="/notifications" element={<Guard><AppShell /></Guard>}><Route index element={<NotificationsPage />} /></Route>
    <Route path="/adminNurmuhammad" element={<Guard admin><AppShell /></Guard>}><Route index element={<Admin />} /></Route>
    <Route path="/admin" element={<Navigate to="/adminNurmuhammad" replace />} />
    <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  </>;
}
