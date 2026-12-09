import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Atom, LogOut, Menu, Moon, Sun, User, X } from 'lucide-react';
import { useApp } from '../../context/useApp.js';
import { LANGS } from '../../utils/i18n.js';
import { tierOf } from '../../utils/tiers.js';

const LINKS = [
  { to: '/', label: 'home' }, { to: '/courses', label: 'courses' }, { to: '/lab', label: 'lab' },
  { to: '/tutor', label: 'tutor' }, { to: '/tests', label: 'tests' }, { to: '/about', label: 'about' },
];

export default function Navbar({ transparent = false }) {
  const { user, signOut, theme, toggleTheme, language, setLanguage, t } = useApp();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', on);
    return () => window.removeEventListener('scroll', on);
  }, []);

  return (
    <motion.header initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: .6 }}
      className={`sticky top-0 z-50 ${transparent && !scrolled ? '' : 'glass'} ${scrolled ? 'shadow-soft' : ''}`}>
      <div className="mx-auto flex h-[74px] max-w-7xl items-center gap-6 px-5 md:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-gold shadow-gold"><Atom size={22} /></div>
          <div><p className="font-display text-xl font-semibold leading-none text-pine">CHEMVERSE</p>
            <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-gold">{t('Chemistry, reimagined')}</p></div>
          <span className="ml-2 hidden rounded-full border border-gold/40 px-2 py-1 text-[9px] font-bold tracking-wider text-gold md:inline">✦ NY 2027</span>
        </Link>

        <nav className="ml-6 hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => <NavLink key={l.to} to={l.to} end={l.to === '/'}
            className={({ isActive }) => `rounded-xl px-3 py-2 text-sm font-semibold transition ${isActive ? 'bg-mint text-emerald' : 'text-pine/60 hover:text-pine'}`}>
            {t(l.label)}</NavLink>)}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <select value={language} onChange={(e) => setLanguage(e.target.value)} className="hidden rounded-xl border border-sand bg-white px-2 py-2 text-xs font-semibold text-pine sm:block" aria-label={t('Language')}>
            {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
          </select>
          <button onClick={toggleTheme} className="btn-ghost !p-2.5" aria-label={t('Toggle theme')}>{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
          {user ? (
            <div className="hidden items-center gap-2 sm:flex">
              <button onClick={() => navigate('/membership')} className="chip !py-2 text-xs !text-emerald">✦ {tierOf(user?.xp).name}</button>
              <button onClick={() => navigate('/dashboard')} className="btn-secondary !py-2.5 text-xs"><User size={15} /> {user.fullName.split(' ')[0]}</button>
              <button onClick={async () => { await signOut(); navigate('/'); }} className="btn-ghost !p-2.5" title="Sign out"><LogOut size={17} /></button>
            </div>
          ) : (
            <div className="hidden gap-2 sm:flex">
              <Link to="/login" className="btn-ghost !px-4 !py-2.5 text-xs">{t('login')}</Link>
              <Link to="/register" className="btn-primary !px-4 !py-2.5 text-xs">{t('register')}</Link>
            </div>
          )}
          <button className="btn-ghost !p-2.5 lg:hidden" onClick={() => setOpen(!open)}>{open ? <X size={20} /> : <Menu size={20} />}</button>
        </div>
      </div>
      <AnimatePresence>
        {open && <motion.nav initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="overflow-hidden border-t border-sand/60 bg-white lg:hidden">
          <div className="space-y-1 px-5 py-4">
            {LINKS.map((l) => <Link key={l.to} to={l.to} onClick={() => setOpen(false)} className="block rounded-xl px-3 py-2.5 text-sm font-semibold text-pine/70 hover:bg-mint">{t(l.label)}</Link>)}
            <div className="px-3 py-2 sm:hidden"><select value={language} onChange={(e) => setLanguage(e.target.value)} className="input !py-2 text-xs" aria-label={t('Language')}>
              {LANGS.map((l) => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
            </select></div>
            {!user && <div className="flex gap-2 pt-2"><Link to="/login" className="btn-secondary flex-1">{t('login')}</Link><Link to="/register" className="btn-primary flex-1">{t('register')}</Link></div>}
          </div>
        </motion.nav>}
      </AnimatePresence>
    </motion.header>
  );
}
