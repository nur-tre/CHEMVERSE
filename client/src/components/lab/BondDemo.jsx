import { useState } from 'react';
import { motion } from 'framer-motion';
import { Atom, Link2, Zap } from 'lucide-react';
import { Card } from '../ui/Common.jsx';
import { useApp } from '../../context/useApp.js';

const MODES = {
  ionic: {
    title: 'Ionic bond', subtitle: 'One atom gives, the other takes.',
    left: 'Na', right: 'Cl', leftColor: '#047857', rightColor: '#C9A227',
    text: 'Sodium gives away one electron and becomes Na⁺. Chlorine receives it and becomes Cl⁻. Opposite charges attract — that is an ionic bond.',
  },
  covalent: {
    title: 'Covalent bond', subtitle: 'Two atoms share a pair of electrons.',
    left: 'H', right: 'H', leftColor: '#0EA5A4', rightColor: '#0EA5A4',
    text: 'Two hydrogen atoms each bring one electron. They share the pair, and both feel a stable, full first shell. That shared pair is a covalent bond.',
  },
};

export default function BondDemo() {
  const { t } = useApp();
  const [mode, setMode] = useState('ionic');
  const m = MODES[mode];
  return <Card className="p-6">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="eyebrow">{t('Chemical bonds · interactive')}</p><h2 className="mt-2 font-display text-2xl font-semibold text-pine">{m.title}</h2></div>
      <div className="flex gap-2">{Object.keys(MODES).map((k) => <button key={k} onClick={() => setMode(k)}
        className={`chip ${mode === k ? '!border-emerald !bg-mint !text-emerald' : ''}`}>{MODES[k].title}</button>)}</div>
    </div>
    <div className="mt-6 flex items-center justify-center gap-6 rounded-3xl bg-cream p-8">
      <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2, repeat: Infinity }} className="flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-bold text-white shadow-card" style={{ background: m.leftColor }}>{m.left}</motion.div>
      <div className="relative flex w-24 items-center justify-center">
        <div className="h-1 w-full rounded-full bg-gold" />
        {mode === 'covalent' ? <><motion.span className="absolute h-3 w-3 rounded-full bg-white shadow-card" animate={{ x: [-14, 14, -14] }} transition={{ duration: 2.4, repeat: Infinity }} />
          <motion.span className="absolute h-3 w-3 rounded-full bg-gold" animate={{ x: [14, -14, 14] }} transition={{ duration: 2.4, repeat: Infinity }} /></>
          : <motion.span className="absolute h-3 w-3 rounded-full bg-gold shadow-card" animate={{ x: [-30, 30] }} transition={{ duration: 1.8, repeat: Infinity, repeatType: 'reverse' }} />}
      </div>
      <motion.div animate={{ scale: [1, 1.06, 1] }} transition={{ duration: 2, delay: .3, repeat: Infinity }} className="flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-bold text-white shadow-card" style={{ background: m.rightColor }}>{m.right}</motion.div>
    </div>
    <p className="mt-5 text-sm leading-relaxed text-pine/65">{m.text}</p>
    <div className="mt-4 flex gap-2 text-xs text-pine/45"><Atom size={14} /> {m.subtitle} <Link2 size={14} className="ml-2" /> <Zap size={14} className="ml-2 text-gold" /></div>
  </Card>;
}
