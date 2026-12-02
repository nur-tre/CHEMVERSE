import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, Check, CheckCircle2, ChevronRight, Copy, Loader2, X } from 'lucide-react';
import { useEffect } from 'react';
import { useApp } from '../../context/AppContext.jsx';
import { errorMessage } from '../../services/api.js';

export const fadeUp = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -8 },
  transition: { duration: 0.28 },
};

export const Card = ({ children, className = '', hover = false, ...props }) => (
  <motion.div
    className={`card ${hover ? 'transition-shadow hover:shadow-lift' : ''} ${className}`}
    {...(hover ? { whileHover: { y: -3 } } : {})}
    {...props}
  >
    {children}
  </motion.div>
);

export const PageHeader = ({ title, subtitle, icon: Icon, action, breadcrumb }) => (
  <motion.div {...fadeUp} className="mb-6 flex flex-wrap items-end justify-between gap-4">
    <div className="flex items-start gap-3">
      {Icon && (
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent">
          <Icon size={21} strokeWidth={1.9} />
        </div>
      )}
      <div>
        {breadcrumb && <div className="mb-1 flex items-center gap-1 text-xs text-muted">{breadcrumb}</div>}
        <h1 className="font-display text-2xl font-bold text-navy md:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 max-w-2xl text-sm text-muted">{subtitle}</p>}
      </div>
    </div>
    {action}
  </motion.div>
);

export const StatCard = ({ label, value, icon: Icon, hint, tone = 'accent', index = 0 }) => {
  const tones = {
    accent: 'bg-accent-soft text-accent',
    blue: 'bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-300',
    green: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300',
    amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/40 dark:text-amber-300',
  };
  return (
    <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: index * 0.05 }}>
      <Card className="p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</p>
            <p className="mt-2 font-display text-2xl font-bold text-navy">{value ?? '—'}</p>
            {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
          </div>
          {Icon && <div className={`rounded-xl p-2.5 ${tones[tone] || tones.accent}`}><Icon size={20} /></div>}
        </div>
      </Card>
    </motion.div>
  );
};

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    {Icon && <div className="mb-4 rounded-2xl bg-subtle p-4 text-muted"><Icon size={26} /></div>}
    <p className="font-display font-semibold text-navy">{title || 'Nothing here yet'}</p>
    {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export const Loader = ({ label = 'Loading...', className = '' }) => (
  <div className={`flex items-center justify-center gap-2 py-10 text-sm text-muted ${className}`}>
    <Loader2 size={18} className="animate-spin" /> {label}
  </div>
);

export const Badge = ({ children, tone = 'accent', className = '' }) => {
  const tones = {
    accent: 'bg-accent-soft text-accent-ink',
    green: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300',
    red: 'bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300',
    gray: 'bg-subtle text-muted',
    amber: 'bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300',
  };
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[tone]} ${className}`}>{children}</span>;
};

export const Field = ({ label, hint, error, children, className = '' }) => (
  <div className={className}>
    {label && <label className="label">{label}</label>}
    {children}
    {error ? <p className="mt-1.5 flex items-center gap-1 text-xs text-rose-600"><AlertCircle size={12} />{error}</p> : hint ? <p className="mt-1.5 text-xs text-muted">{hint}</p> : null}
  </div>
);

export const Modal = ({ open, onClose, title, children, width = 'max-w-lg' }) => (
  <AnimatePresence>
    {open && (
      <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
        <div className="absolute inset-0 bg-navy/40 backdrop-blur-sm" onClick={onClose} />
        <motion.div
          className={`relative z-10 w-full ${width} max-h-[88vh] overflow-y-auto rounded-2xl border border-line bg-surface p-6 shadow-lift`}
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.97, y: 8 }}
          transition={{ duration: 0.2 }}
        >
          <div className="mb-5 flex items-center justify-between">
            <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
            <button onClick={onClose} className="btn-ghost !p-2" aria-label="Close"><X size={18} /></button>
          </div>
          {children}
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

export const Toasts = () => {
  const { toasts } = useApp();
  return (
    <div className="pointer-events-none fixed bottom-5 right-5 z-[100] flex w-80 flex-col gap-2">
      <AnimatePresence>
        {toasts.map((t) => (
          <motion.div key={t.id} {...fadeUp} className={`pointer-events-auto flex items-start gap-3 rounded-xl border border-line bg-surface p-4 shadow-lift ${t.type === 'error' ? 'text-rose-600' : 'text-navy'}`}>
            {t.type === 'error' ? <AlertCircle size={18} className="mt-0.5 shrink-0" /> : <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-500" />}
            <span className="flex-1 text-sm">{t.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
};

export const CopyButton = ({ text, label = 'Copy' }) => {
  const [done, setDone] = useStateLocal(false);
  return (
    <button
      className="btn-ghost !px-2 !py-1.5 text-xs"
      onClick={async () => {
        try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500); } catch { /* ignore */ }
      }}
    >
      {done ? <Check size={14} /> : <Copy size={14} />} {done ? 'Copied' : label}
    </button>
  );
};

// Tiny local state helper to avoid an extra import at every call site.
import { useState } from 'react';
const useStateLocal = useState;

export const ErrorNotice = ({ error, onRetry }) => {
  if (!error) return null;
  const message = errorMessage(error);
  const aiDown = error.status === 503 || message.includes('GEMINI_API_KEY');
  return (
    <div className="mb-4 flex flex-wrap items-center gap-3 rounded-xl border border-amber-300/70 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/30 dark:text-amber-200">
      <AlertCircle size={18} className="shrink-0" />
      <span className="flex-1">{aiDown ? 'ChunmadimAI is not configured on this server. Add GEMINI_API_KEY to server/.env to enable real AI responses.' : message}</span>
      {onRetry && <button className="btn-secondary !py-1.5 !text-xs" onClick={onRetry}>Retry</button>}
    </div>
  );
};

export const LinkArrow = ({ children, ...props }) => (
  <button className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-ink" {...props}>
    {children} <ChevronRight size={15} />
  </button>
);

export const useAutoDismiss = (fn, delay, deps) => {
  useEffect(() => {
    const id = setTimeout(fn, delay);
    return () => clearTimeout(id);
  }, deps);
};
