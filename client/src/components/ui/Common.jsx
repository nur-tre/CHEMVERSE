import { useEffect, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { AlertCircle, CheckCircle2, Copy, Loader2, X } from 'lucide-react';
import { useApp } from '../../context/useApp.js';

export const fadeUp = { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, exit: { opacity: 0, y: -10 }, transition: { duration: .4 } };

export const Card = ({ children, className = '', hover = true, ...p }) => (
  <motion.div
    className={`card ${hover ? 'card-hover' : ''} ${className}`}
    style={{ transformPerspective: 900, transformStyle: 'preserve-3d' }}
    {...(hover ? { whileHover: { rotateX: 2, rotateY: -2, y: -5 }, transition: { type: 'spring', stiffness: 260, damping: 22 } } : {})}
    {...p}
  >{children}</motion.div>
);

/** Button that gently follows the cursor — premium micro-interaction. */
export const Magnetic = ({ children, className = '', ...p }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });
  return <motion.button
    className={className}
    style={{ x: sx, y: sy }}
    onMouseMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - r.left - r.width / 2) * .18);
      y.set((e.clientY - r.top - r.height / 2) * .18);
    }}
    onMouseLeave={() => { x.set(0); y.set(0); }}
    whileTap={{ scale: .96 }}
    {...p}
  >{children}</motion.button>;
};

export const MagneticLink = ({ children, className = '', to, ...p }) => {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 18 });
  const sy = useSpring(y, { stiffness: 220, damping: 18 });
  return <motion.a href={to} className={className} style={{ x: sx, y: sy }}
    onMouseMove={(e) => {
      const r = e.currentTarget.getBoundingClientRect();
      x.set((e.clientX - r.left - r.width / 2) * .18);
      y.set((e.clientY - r.top - r.height / 2) * .18);
    }}
    onMouseLeave={() => { x.set(0); y.set(0); }} whileTap={{ scale: .96 }} {...p}>{children}</motion.a>;
};

/** Animated circular progress ring. */
export const ProgressRing = ({ value = 0, size = 64, color = '#047857', label }) => {
  const r = (size - 8) / 2;
  const c = 2 * Math.PI * r;
  return <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
    <svg width={size} height={size} className="-rotate-90">
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="rgba(217,210,196,.6)" strokeWidth="6" />
      <motion.circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="6" strokeLinecap="round"
        strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c - (c * Math.min(100, value)) / 100 }}
        viewport={{ once: true }} transition={{ duration: 1.4, ease: 'easeOut' }} />
    </svg>
    <span className="absolute font-display text-sm font-semibold text-pine">{label ?? `${Math.round(value)}%`}</span>
  </div>;
};

/** Smooth animated progress bar. */
export const ProgressBar = ({ value = 0, color = 'var(--c-emerald)', height = 8 }) => (
  <div className="w-full overflow-hidden rounded-full bg-cream" style={{ height }}>
    <motion.div className="h-full rounded-full" style={{ background: color }}
      initial={{ width: 0 }} whileInView={{ width: `${Math.min(100, Math.max(0, value))}%` }}
      viewport={{ once: true }} transition={{ duration: 1.1, ease: 'easeOut' }} />
  </div>
);

export const CountUp = ({ value = 0, suffix = '', duration = 1.4 }) => {
  const [v, setV] = useState(0);
  useEffect(() => {
    const c = animate(0, Number(value) || 0, { duration, ease: 'easeOut', onUpdate: (n) => setV(Math.round(n)) });
    return () => c.stop();
  }, [value, duration]);
  return <>{v}{suffix}</>;
};

export const Stat = ({ label, value, suffix, icon: Icon, hint, index = 0 }) => (
  <motion.div initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * .06 }}>
    <Card className="p-5">
      <div className="flex items-start justify-between">
        <div><p className="text-[11px] font-bold uppercase tracking-wider text-pine/45">{label}</p>
          <p className="mt-2 font-display text-3xl font-semibold text-pine"><CountUp value={value} suffix={suffix} /></p>
          {hint && <p className="mt-1 text-xs text-pine/50">{hint}</p>}</div>
        {Icon && <div className="rounded-2xl bg-mint p-2.5 text-emerald"><Icon size={19} /></div>}
      </div>
    </Card>
  </motion.div>
);

export const PageHeader = ({ eyebrow, title, subtitle, action, icon: Icon }) => (
  <motion.div {...fadeUp} className="mb-8 border-b border-sand/70 pb-7">
    <p className="eyebrow mb-3">{eyebrow || 'CHEMVERSE · NY 2027'}</p>
    <div className="flex flex-wrap items-end justify-between gap-5">
      <div className="flex items-start gap-4">
        {Icon && <div className="rounded-2xl bg-forest p-3 text-gold shadow-gold"><Icon size={22} /></div>}
        <div><h1 className="font-display text-4xl font-semibold text-pine md:text-5xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-2xl text-sm leading-relaxed text-pine/55">{subtitle}</p>}</div>
      </div>
      {action}
    </div>
  </motion.div>
);

export const Modal = ({ open, onClose, title, children, wide = '' }) => (
  <AnimatePresence>
    {open && <motion.div className="fixed inset-0 z-[90] flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <div className="absolute inset-0 bg-pine/40 backdrop-blur-sm" onClick={onClose} />
      <motion.div className={`relative z-10 max-h-[88vh] w-full ${wide || 'max-w-lg'} overflow-y-auto rounded-3xl border border-sand bg-white p-7 shadow-lift`}
        initial={{ opacity: 0, scale: .95, y: 16 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: .96, y: 10 }}>
        <div className="mb-5 flex items-center justify-between"><h3 className="font-display text-2xl font-semibold text-pine">{title}</h3>
          <button className="btn-ghost !p-2" onClick={onClose}><X size={18} /></button></div>
        {children}
      </motion.div>
    </motion.div>}
  </AnimatePresence>
);

export const Loader = ({ label = 'Loading…' }) => <div className="flex items-center justify-center gap-2 py-16 text-sm text-pine/50"><Loader2 className="animate-spin" size={18} /> {label}</div>;

export const Empty = ({ icon: Icon, title, desc, action }) => <div className="flex flex-col items-center py-14 text-center">
  {Icon && <div className="mb-3 rounded-2xl bg-mint p-4 text-emerald"><Icon size={24} /></div>}
  <p className="font-display text-lg font-semibold text-pine">{title}</p>
  {desc && <p className="mt-1 max-w-sm text-sm text-pine/50">{desc}</p>}
  {action && <div className="mt-5">{action}</div>}
</div>;

export const Notice = ({ error, retry }) => error ? <div className="mb-5 flex items-center gap-3 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
  <AlertCircle size={17} className="shrink-0" /><span className="flex-1">{error.message || String(error)}</span>
  {retry && <button className="font-bold underline" onClick={retry}>{t('Retry')}</button>}
</div> : null;

export const CopyButton = ({ text }) => {
  const [done, setDone] = useState(false);
  return <button className="text-xs font-semibold text-emerald" onClick={async () => {
    try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* ignore */ }
  }}><Copy size={13} className="mr-1 inline" />{done ? 'Copied' : 'Copy'}</button>;
};

export const Toasts = () => {
  const { toasts } = useApp();
  return <div className="pointer-events-none fixed bottom-5 right-5 z-[120] w-80 space-y-2">
    <AnimatePresence>{toasts.map((t) => <motion.div key={t.id} {...fadeUp} className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-sand bg-white p-4 shadow-lift">
      {t.type === 'error' ? <AlertCircle size={18} className="text-amber-600" /> : <CheckCircle2 size={18} className="text-emerald" />}
      <span className="flex-1 text-sm text-pine">{t.message}</span></motion.div>)}</AnimatePresence>
  </div>;
};
