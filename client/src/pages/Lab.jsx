import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Atom, Box, CheckCircle2, Orbit, RotateCcw, Sparkles, Trophy } from 'lucide-react';
import Molecule3D, { Atom3D } from '../components/three/Molecule.jsx';
import { Card, PageHeader } from '../components/ui/Common.jsx';
import { useApp } from '../context/useApp.js';
import { gameAPI, errorMessage } from '../services/api.js';
import Confetti from '../components/ui/Confetti.jsx';
import ReactionSimulator from '../components/lab/ReactionSimulator.jsx';
import BondDemo from '../components/lab/BondDemo.jsx';

import { ELEMENTS } from '../utils/elements.js';

export default function Lab() {
  const [selected, setSelected] = useState(ELEMENTS[6]);
  const [view, setView] = useState('atom');
  const { toast, t } = useApp();
  const [symbol, name, number, mass, config, category] = selected;

  const TARGETS = [
    { key: 'h2o', label: 'Suv · H₂O', need: { H: 2, O: 1 } },
    { key: 'co2', label: 'Karbon dioksid · CO₂', need: { C: 1, O: 2 } },
    { key: 'ch4', label: 'Metan · CH₄', need: { C: 1, H: 4 } },
  ];
  const [target, setTarget] = useState(TARGETS[0]);
  const [built, setBuilt] = useState([]);
  const [celebrate, setCelebrate] = useState(false);
  const required = Object.values(target.need).reduce((a, b) => a + b, 0);
  const complete = built.length === required && Object.entries(target.need).every(([s, n]) => built.filter((x) => x === s).length === n);

  useEffect(() => {
    if (!complete) return;
    setCelebrate(true);
    toast(`Molecule built! Great job.`);
    gameAPI.bonus(`molecule-${target.key}`).then((d) => { if (d.awarded) toast('+25 XP earned and saved!'); }).catch((e) => toast(errorMessage(e), 'error'));
    const t = setTimeout(() => setCelebrate(false), 3500);
    return () => clearTimeout(t);
  }, [complete, target.key]); // eslint-disable-line react-hooks/exhaustive-deps

  const reset = (t = target) => { setTarget(t); setBuilt([]); setCelebrate(false); };
  const add = (s) => { if (built.length < required) setBuilt([...built, s]); };

  // Element roulette
  const [roulette, setRoulette] = useState(null);
  const [spinning, setSpinning] = useState(false);
  const [rAnswer, setRAnswer] = useState(null);
  const [question, setQuestion] = useState(null);
  const spin = () => {
    setSpinning(true); setRAnswer(null); setQuestion(null);
    setTimeout(() => {
      const el = ELEMENTS[Math.floor(Math.random() * ELEMENTS.length)];
      const others = ELEMENTS.filter((x) => x[0] !== el[0]).sort(() => Math.random() - .5).slice(0, 2).map((x) => x[2]);
      const options = [el[2], ...others].sort(() => Math.random() - .5);
      setRoulette(el); setQuestion({ options, correct: el[2] }); setSpinning(false);
    }, 900);
  };
  const answerRoulette = (n) => {
    setRAnswer(n);
    if (n === question.correct) {
      setCelebrate(true);
      gameAPI.bonus('element-roulette').then((d) => { if (d.awarded) toast('+25 XP earned!'); });
      setTimeout(() => setCelebrate(false), 3000);
    }
  };

  return <div>
    <Confetti active={celebrate} />
    <PageHeader eyebrow="CHEMVERSE · 3D LABORATORY" title={t('The virtual chemistry lab')} subtitle={t('Rotate molecules, inspect electron shells and explore elements — safely, as many times as you like.')} icon={FlaskIcon}
      action={<div className="flex gap-2"><button onClick={() => setView('atom')} className={`btn ${view === 'atom' ? 'btn-primary' : 'btn-secondary'}`}><Orbit size={16} /> Atom</button>
        <button onClick={() => setView('molecule')} className={`btn ${view === 'molecule' ? 'btn-primary' : 'btn-secondary'}`}><Box size={16} /> Molecule</button></div>} />
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="overflow-hidden !bg-forest lg:col-span-2">
        <div className="p-4 text-sm text-white/70">{view === 'atom' ? `Drag to rotate ${name}'s electron shells` : 'Drag to rotate this molecule'}</div>
        {view === 'atom' ? <Atom3D shells={String(config).split(',').map(Number).filter(Boolean)} element={symbol} /> : <Molecule3D height={380} />}
      </Card>
      <Card className="p-6">
        <p className="eyebrow">{t('Element card')}</p>
        <div className="mt-4 flex items-end justify-between"><div><p className="font-display text-6xl font-semibold text-emerald">{symbol}</p><p className="mt-1 font-display text-2xl text-pine">{name}</p></div>
          <span className="rounded-2xl bg-mint px-3 py-2 text-xs font-bold text-emerald">{category}</span></div>
        <div className="mt-6 space-y-3 text-sm">
          {[['Atomic number', number], ['Atomic mass', mass], ['Electron configuration', config]].map(([l, v]) => <div key={l} className="flex justify-between border-b border-sand/60 pb-2"><span className="text-pine/50">{l}</span><span className="font-semibold text-pine">{v}</span></div>)}
        </div>
        <p className="mt-5 rounded-2xl bg-cream p-4 text-xs leading-relaxed text-pine/60">{t('Elements are like different Lego bricks. Their number of electrons decides how they connect with others.')}</p>
      </Card>
    </div>
    <Card className="mt-6 overflow-hidden !bg-forest p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">✦ Mini game · element roulette</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">{t('Spin the element. Guess its number.')}</h2></div>
        <motion.button whileTap={{ scale: .93 }} onClick={spin} disabled={spinning} className="btn-gold">↻ {spinning ? 'Spinning…' : 'Spin'}</motion.button>
      </div>
      <div className="mt-6 flex flex-wrap items-center gap-5">
        <motion.div animate={spinning ? { rotate: [0, 180, 360, 540] } : { rotate: 0, scale: 1 }} transition={{ duration: .9 }}
          className="flex h-24 w-24 items-center justify-center rounded-3xl bg-gold font-display text-4xl font-bold text-pine shadow-gold">
          {roulette ? roulette[0] : '?'}
        </motion.div>
        <div className="flex-1">
          {question ? <><p className="text-sm text-white/70">{t('What is the atomic number of')} <b className="text-gold">{roulette[1]}</b>?</p>
            <div className="mt-3 flex flex-wrap gap-2">{question.options.map((n) => <button key={n} onClick={() => answerRoulette(n)}
              className={`rounded-xl border px-4 py-2 text-sm font-semibold ${rAnswer === n ? (n === question.correct ? 'border-emerald bg-emerald/25 text-emerald' : 'border-rose-400 bg-rose-500/20') : 'border-white/20 hover:bg-white/10'}`}>{n}</button>)}</div>
            {rAnswer != null && <p className="mt-2 text-xs text-gold">{rAnswer === question.correct ? 'Correct! Great job 🎉' : `Not quite — it is ${question.correct}.`}</p>}
          </> : <p className="text-sm text-white/50">{t('Press Spin to reveal a random element.')}</p>}
        </div>
      </div>
    </Card>

    <Card className="mt-6 p-6">
      <div className="mb-5 flex items-center justify-between"><div><p className="eyebrow">{t('Periodic table · explorer')}</p><h2 className="mt-2 font-display text-2xl font-semibold text-pine">{t('Click any element')}</h2></div>
        <span className="chip"><Sparkles size={13} className="text-gold" /> {ELEMENTS.length} elements</span></div>
      <div className="grid grid-cols-5 gap-2 sm:grid-cols-7 md:grid-cols-9 lg:grid-cols-10">
        {ELEMENTS.map((el) => <motion.button key={el[0]} whileHover={{ y: -3 }} onClick={() => { setSelected(el); toast(`${el[1]} selected`); }}
          className={`rounded-xl border p-2 text-center transition ${selected[0] === el[0] ? 'border-emerald bg-mint' : 'border-sand bg-white hover:border-emerald'}`}>
          <p className="text-[9px] text-pine/40">{el[2]}</p><p className="font-display text-lg font-semibold text-pine">{el[0]}</p><p className="truncate text-[8px] text-pine/50">{el[1]}</p>
        </motion.button>)}
      </div>
    </Card>

    <Card className="mt-6 overflow-hidden !bg-forest p-6 text-white">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">✦ Mini game · molecule builder</p>
          <h2 className="mt-2 font-display text-2xl font-semibold">{t('Build a molecule, earn 25 XP')}</h2>
          <p className="mt-1 text-sm text-white/60">{t('Choose the atoms in the right amount. Chemistry is just Lego for grown-ups.')}</p></div>
        <Trophy size={32} className="text-gold" />
      </div>
      <div className="mt-6 flex flex-wrap gap-2">
        {TARGETS.map((t) => <button key={t.key} onClick={() => reset(t)} className={`rounded-xl border px-4 py-2 text-sm font-semibold ${target.key === t.key ? 'border-gold bg-gold text-pine' : 'border-white/20 text-white/70 hover:bg-white/10'}`}>{t.label}</button>)}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <p className="text-xs text-white/50">{t('Needed atoms')}</p>
          <div className="mt-3 flex flex-wrap gap-3">
            {Object.entries(target.need).map(([s, n]) => {
              const got = built.filter((x) => x === s).length;
              return <div key={s} className={`flex items-center gap-2 rounded-xl border px-3 py-2 ${got === n ? 'border-emerald bg-emerald/20' : 'border-white/20'}`}>
                <span className="font-display text-lg text-gold">{s}</span><span className="text-sm">{got}/{n}</span>
                {got === n && <CheckCircle2 size={15} className="text-emerald" />}</div>;
            })}
          </div>
          <p className="mt-4 text-xs text-white/50">{t('Tap an atom to add it:')}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {['H', 'O', 'C'].map((s) => <motion.button key={s} whileTap={{ scale: .9 }} onClick={() => add(s)} className="h-12 w-12 rounded-xl bg-gold font-display text-xl font-semibold text-pine shadow-card">{s}</motion.button>)}
          </div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-5">
          <div className="flex items-center justify-between"><p className="text-xs text-white/50">{t('Your molecule')}</p>
            <button onClick={() => reset(target)} className="flex items-center gap-1 text-xs font-semibold text-gold"><RotateCcw size={13} /> Reset</button></div>
          <div className="mt-4 flex min-h-24 flex-wrap items-center gap-3">
            <AnimatePresence>
              {built.length === 0 && <p className="text-sm text-white/40">{t('Nothing yet — add atoms to start.')}</p>}
              {built.map((s, i) => <motion.span key={i} initial={{ scale: 0, y: 12 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0 }}
                className={`flex h-11 w-11 items-center justify-center rounded-full font-display text-lg font-bold text-white shadow-card ${s === 'O' ? 'bg-emerald' : s === 'C' ? 'bg-pine' : 'bg-gold text-pine'}`}>{s}</motion.span>)}
            </AnimatePresence>
          </div>
          {complete && <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="mt-5 flex items-center gap-2 text-sm font-bold text-gold"><Sparkles size={16} /> {t('Perfect! Molecule complete')} 🎉</motion.p>}
        </div>
      </div>
    </Card>

    <div className="mt-6 grid gap-5 lg:grid-cols-2">
      <ReactionSimulator />
      <BondDemo />
    </div>
  </div>;
}
function FlaskIcon(props) { return <Atom {...props} />; }
