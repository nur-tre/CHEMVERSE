import { Link } from 'react-router-dom';
import { Atom, Heart, Mail, MapPin } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

const COLS = [
  { title: 'Learn', links: [['Courses', '/courses'], ['3D Lab', '/lab'], ['AI Tutor', '/tutor'], ['Tests', '/tests']] },
  { title: 'Platform', links: [['About', '/about'], ['Dashboard', '/dashboard'], ['Register', '/register'], ['Log in', '/login']] },
];

export default function Footer() {
  const { t } = useApp();
  return (
    <footer className="border-t border-sand/70 bg-pine text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 md:grid-cols-4 md:px-8">
        <div className="md:col-span-2">
          <div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gold text-pine"><Atom size={22} /></div>
            <div><p className="font-display text-xl">CHEMVERSE</p><p className="text-[10px] uppercase tracking-widest text-gold">{t('A universe of chemistry')}</p></div></div>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-white/60">{t('Making chemistry feel like exploration — with 3D models, simple explanations and an AI tutor that never gets tired.')}</p>
          <div className="mt-6 flex flex-wrap gap-4 text-xs text-white/60">
            <span className="flex items-center gap-2"><Mail size={14} className="text-gold" /> hello@chemverse.app</span>
            <span className="flex items-center gap-2"><MapPin size={14} className="text-gold" /> {t('Tashkent, Uzbekistan')}</span>
          </div>
        </div>
        {COLS.map((c) => <div key={c.title}>
          <p className="mb-4 text-xs font-bold uppercase tracking-widest text-gold">{t(c.title)}</p>
          <div className="space-y-2">{c.links.map(([label, to]) => <Link key={label} to={to} className="block text-sm text-white/65 hover:text-white">{t(label)}</Link>)}</div>
        </div>)}
      </div>
      <div className="border-t border-white/10 px-5 py-3 text-center text-xs text-white/40">© {new Date().getFullYear()} CHEMVERSE · {t('Built with care')} <Heart size={12} className="inline text-gold" /></div>
    </footer>
  );
}
