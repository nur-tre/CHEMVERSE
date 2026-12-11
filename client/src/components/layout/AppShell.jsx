import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Atom, Bell, BookOpen, Brain, Calculator, ChevronDown, Crown, FlaskConical, GraduationCap, Home, Layers, LayoutDashboard, LogOut, Menu, Moon, NotebookPen, Scale, Sparkles, Sun, Target, Trophy, User, X } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import Navbar from './Navbar.jsx';

const NAV = [
  { to: '/dashboard', label: 'dashboard', icon: Home },
  { to: '/courses', label: 'courses', icon: BookOpen },
  { to: '/lab', label: 'lab', icon: FlaskConical },
  { to: '/tools', label: 'tools', icon: Calculator },
  { to: '/flashcards', label: 'flashcards', icon: Layers },
  { to: '/exam', label: 'exam', icon: GraduationCap },
  { to: '/notes', label: 'notes', icon: NotebookPen },
  { to: '/membership', label: 'membership', icon: Crown },
  { to: '/tutor', label: 'tutor', icon: Brain },
  { to: '/tests', label: 'tests', icon: Target },
  { to: '/progress', label: 'progress', icon: Trophy },
  { to: '/profile', label: 'profile', icon: User },
];

export default function AppShell() {
  const { user, signOut, unread, theme, toggleTheme, t } = useApp();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const loc = useLocation();
  const nav = useNavigate();

  const side = <div className="flex h-full flex-col">
    <div className="flex h-[74px] items-center gap-2 px-5"><div className="rounded-2xl bg-gold p-2 text-pine"><Atom size={20} /></div>
      <div><p className="font-display text-base text-white">CHEMVERSE</p><p className="text-[9px] uppercase tracking-widest text-gold">{t('Student space')}</p></div>
      <button className="ml-auto text-white/60 lg:hidden" onClick={() => setOpen(false)}><X size={18} /></button></div>
    <nav className="flex-1 space-y-1 overflow-y-auto px-3">
      {NAV.map(({ to, label, icon: Icon }) => <NavLink key={to} to={to}
        className={({ isActive }) => `relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold transition ${isActive ? 'text-white' : 'text-white/60 hover:bg-white/5 hover:text-white'}`}>
        {({ isActive }) => <>
          {isActive && <motion.span layoutId="app-nav-pill" className="absolute inset-0 -z-10 rounded-2xl bg-forest shadow-card" transition={{ type: 'spring', stiffness: 420, damping: 34 }} />}
          <Icon size={18} /> {t(label)}
        </>}
      </NavLink>)}
      {user?.role === 'admin' && user?.email === 'nuurtren@gmail.com' && <NavLink to="/adminNurmuhammad" className="mt-4 flex items-center gap-3 rounded-2xl border border-gold/30 px-3 py-3 text-sm font-semibold text-gold"><LayoutDashboard size={18} /> {t('Admin panel')}</NavLink>}
    </nav>
    <div className="border-t border-white/10 p-4 text-[10px] uppercase tracking-widest text-white/40">✦ CHEMVERSE ✦</div>
  </div>;

  return <div className="min-h-screen bg-ivory">
    <aside className="fixed bottom-3 left-3 top-3 z-40 hidden w-[244px] overflow-hidden rounded-3xl bg-pine shadow-lift lg:block">{side}</aside>
    <AnimatePresence>{open && <><motion.div className="fixed inset-0 z-40 bg-pine/40 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} />
      <motion.aside className="fixed bottom-3 left-3 top-3 z-50 w-[268px] overflow-hidden rounded-3xl bg-pine lg:hidden" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}>{side}</motion.aside></>}</AnimatePresence>
    <div className="lg:pl-[268px]">
      <Navbar />
      <div className="mx-auto max-w-7xl px-5 py-8 md:px-8">
        <div className="mb-6 flex items-center gap-3">
          <button className="btn-ghost !p-2.5 lg:hidden" onClick={() => setOpen(true)}><Menu size={20} /></button>
          <div className="flex items-center gap-2 text-xs text-pine/50"><Sparkles size={14} className="text-gold" /> {loc.pathname.replace('/', '').replaceAll('/', ' · ') || 'home'}</div>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={toggleTheme} className="btn-ghost !p-2.5">{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
            <button onClick={() => nav('/progress')} className="btn-ghost relative !p-2.5"><Bell size={17} />{unread > 0 && <span className="absolute right-1 top-1 h-2 w-2 rounded-full bg-gold" />}</button>
            <div className="relative"><button onClick={() => setMenu(!menu)} className="flex items-center gap-2 rounded-2xl border border-sand bg-white px-2 py-1.5"><span className="flex h-7 w-7 items-center justify-center rounded-xl bg-forest text-xs font-bold text-white">{user?.fullName?.[0]}</span><ChevronDown size={14} /></button>
              {menu && <div className="absolute right-0 top-12 z-30 w-44 rounded-2xl border border-sand bg-white p-2 shadow-lift">
                <button className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-mint" onClick={() => { nav('/profile'); setMenu(false); }}>Profile</button>
                <button className="w-full rounded-xl px-3 py-2 text-left text-sm text-emerald hover:bg-mint" onClick={async () => { await signOut(); nav('/'); }}><LogOut size={14} className="mr-2 inline" /> Sign out</button>
              </div>}
            </div>
          </div>
        </div>
        <AnimatePresence mode="wait"><motion.div key={loc.pathname} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: .25 }}><Outlet /></motion.div></AnimatePresence>
      </div>
    </div>
  </div>;
}
