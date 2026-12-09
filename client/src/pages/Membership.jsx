import { motion } from 'framer-motion';
import { Check, Crown, Lock, Sparkles, Trophy, Zap } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { Card, PageHeader, ProgressBar } from '../components/ui/Common.jsx';
import { TIERS, tierOf, nextTier, tierProgress } from '../utils/tiers.js';

const ICONS = { Sparkles, Zap, Crown, Trophy };

export default function Membership() {
  const { user, t } = useApp();
  const xp = user?.xp || 0;
  const current = tierOf(xp);
  const next = nextTier(xp);
  return <div>
    <PageHeader eyebrow="CHEMVERSE · LEVELS" title={t('Free · Plus · Pro · Pro Max')} subtitle={t('Every tier is earned with real learning — no payments, just progress.')} icon={Crown} />
    <Card className="mb-6 overflow-hidden !bg-forest p-7 text-white">
      <div className="flex flex-wrap items-center justify-between gap-5">
        <div><p className="text-xs uppercase tracking-widest text-gold">{t('Your current tier')}</p>
          <p className="mt-2 font-display text-4xl font-semibold text-gold">{current.name}</p>
          <p className="mt-1 text-sm text-white/60">{xp} XP total</p></div>
        <div className="w-full max-w-md"><p className="text-xs text-white/60">{next ? `${next.min - xp} XP until ${next.name}` : 'You reached the highest tier!'}</p>
          <div className="mt-3"><ProgressBar value={tierProgress(xp)} color="#C9A227" height={10} /></div></div>
      </div>
    </Card>
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
      {TIERS.map((tier, i) => {
        const Icon = ICONS[tier.icon];
        const unlocked = xp >= tier.min;
        const active = current.name === tier.name;
        return <motion.div key={tier.name} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .07 }}>
          <Card hover className={`h-full p-6 ${active ? '!border-gold' : ''}`}>
            <div className="flex items-center justify-between"><div className={`rounded-2xl p-3 ${tier.color === 'gold' ? 'bg-gold text-pine' : tier.color === 'forest' ? 'bg-forest text-gold' : 'bg-mint text-emerald'}`}><Icon size={22} /></div>
              {unlocked ? <Check size={18} className="text-emerald" /> : <Lock size={16} className="text-pine/30" />}</div>
            <h3 className="mt-5 font-display text-2xl font-semibold text-pine">{tier.name}</h3>
            <p className="text-xs text-pine/50">{tier.min}+ XP</p>
            <ul className="mt-5 space-y-2">{tier.perks.map((p) => <li key={p} className="flex gap-2 text-sm text-pine/65"><Check size={14} className="mt-0.5 shrink-0 text-emerald" /> {p}</li>)}</ul>
            {active && <p className="mt-5 chip !border-emerald !text-emerald">{t('Current tier')}</p>}
          </Card>
        </motion.div>;
      })}
    </div>
  </div>;
}
