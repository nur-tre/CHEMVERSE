import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

const target = () => {
  const now = new Date();
  const year = now.getMonth() === 11 && now.getDate() >= 25 ? now.getFullYear() + 1 : now.getFullYear() + 1;
  return new Date(`${year}-01-01T00:00:00`);
};

const parts = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return [
    { label: 'Days', value: Math.floor(s / 86400) },
    { label: 'Hours', value: Math.floor((s % 86400) / 3600) },
    { label: 'Mins', value: Math.floor((s % 3600) / 60) },
    { label: 'Secs', value: s % 60 },
  ];
};

export default function NewYearCountdown({ dark = false }) {
  const [left, setLeft] = useState(target() - new Date());
  useEffect(() => { const id = setInterval(() => setLeft(target() - new Date()), 1000); return () => clearInterval(id); }, []);
  const digits = parts(left);
  return <div className={dark ? 'rounded-3xl border border-white/15 bg-white/10 p-5 backdrop-blur' : 'rounded-3xl border border-sand bg-white p-5 shadow-soft'}>

    <div className="mt-4 grid grid-cols-4 gap-2">
      {digits.map((d) => <div key={d.label} className={`rounded-2xl px-2 py-3 text-center ${dark ? 'bg-forest/60' : 'bg-cream'}`}>
        <AnimatePresence mode="popLayout"><motion.p key={d.value} initial={{ y: 14, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -14, opacity: 0 }}
          className={`font-display text-2xl font-semibold tabular-nums ${dark ? 'text-gold' : 'text-pine'}`}>{String(d.value).padStart(2, '0')}</motion.p></AnimatePresence>
        <p className={`mt-1 text-[9px] uppercase tracking-wider ${dark ? 'text-white/50' : 'text-pine/45'}`}>{d.label}</p>
      </div>)}
    </div>
  </div>;
}
