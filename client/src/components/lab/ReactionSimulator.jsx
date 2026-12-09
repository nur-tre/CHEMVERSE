import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Beaker, FlaskConical, Play, RotateCcw } from 'lucide-react';
import { Card } from '../ui/Common.jsx';
import { useApp } from '../../context/useApp.js';

const EXPERIMENTS = [
  {
    id: 'neutral', title: 'Acid + Base → Salt + Water', formula: 'HCl + NaOH → NaCl + H₂O',
    color: '#0EA5A4', product: '#D1FAE5',
    steps: ['Pour the acid into the beaker', 'Add the base drop by drop', 'Watch the solution turn neutral', 'Salt water remains — safe and calm'],
  },
  {
    id: 'rust', title: 'Iron + Oxygen → Rust', formula: '4Fe + 3O₂ → 2Fe₂O₃',
    color: '#C9A227', product: '#FED7AA',
    steps: ['Place iron in a humid chamber', 'Oxygen from air meets the surface', 'Over time a reddish layer forms', 'That layer is iron oxide — rust'],
  },
  {
    id: 'water', title: 'Hydrogen + Oxygen → Water', formula: '2H₂ + O₂ → 2H₂O',
    color: '#047857', product: '#BFDBFE',
    steps: ['Two gases enter the chamber', 'A spark starts the reaction', 'Tiny water droplets appear', 'Energy is released as heat'],
  },
  {
    id: 'foam', title: 'Vinegar + Baking soda → CO₂', formula: 'CH₃COOH + NaHCO₃ → CH₃COONa + H₂O + CO₂↑',
    color: '#F59E0B', product: '#FEF3C7',
    steps: ['Pour vinegar into the flask', 'Add a spoon of baking soda', 'Foam rises and carbon dioxide escapes', 'The flask cools — the reaction is endothermic'],
  },
  {
    id: 'magnesium', title: 'Magnesium + Oxygen → Magnesium oxide', formula: '2Mg + O₂ → 2MgO',
    color: '#C9A227', product: '#F8FAFC',
    steps: ['Hold a magnesium ribbon with tongs', 'Light it and watch the white flame', 'A white powder forms — magnesium oxide', 'Energy is released as bright light'],
  },
  {
    id: 'peroxide', title: 'Hydrogen peroxide → Water + Oxygen', formula: '2H₂O₂ → 2H₂O + O₂↑',
    color: '#38BDF8', product: '#E0F2FE',
    steps: ['Add a catalyst to the peroxide', 'Oxygen bubbles start to form', 'The liquid becomes water and oxygen gas', 'This is a decomposition reaction'],
  },
  {
    id: 'precipitate', title: 'Silver nitrate + Sodium chloride → Silver chloride', formula: 'AgNO₃ + NaCl → AgCl↓ + NaNO₃',
    color: '#A78BFA', product: '#EDE9FE',
    steps: ['Mix two clear solutions', 'A white solid appears instantly', 'The precipitate settles at the bottom', 'This is a precipitation reaction'],
  },
  {
    id: 'metal', title: 'Acid + Metal → Salt + Hydrogen', formula: 'Zn + 2HCl → ZnCl₂ + H₂↑',
    color: '#10B981', product: '#D1FAE5',
    steps: ['Drop zinc into hydrochloric acid', 'Bubbles of hydrogen appear', 'Zinc dissolves into zinc chloride', 'Test the gas with a lit splint'],
  },
];

export default function ReactionSimulator() {
  const { t } = useApp();
  const [active, setActive] = useState(EXPERIMENTS[0]);
  const [step, setStep] = useState(-1);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    if (step >= active.steps.length - 1) { setRunning(false); return; }
    const id = setTimeout(() => setStep((s) => s + 1), 900);
    return () => clearTimeout(id);
  }, [running, step, active]);

  const run = () => { setStep(0); setRunning(true); };
  const liquid = step < 0 ? '#E2E8F0' : step < active.steps.length - 1 ? active.color : active.product;

  return <Card className="overflow-hidden !bg-forest p-6 text-white">
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div><p className="text-[11px] font-bold uppercase tracking-[0.2em] text-gold">✦ {t('Virtual experiment')} ✦</p>
        <h2 className="mt-2 font-display text-2xl font-semibold">{t('Reaction simulator')}</h2>
        <p className="mt-1 text-sm text-white/60">{t('Safe, animated chemistry — watch what happens step by step.')}</p></div>
      <FlaskConical size={32} className="text-gold" />
    </div>
    <div className="mt-5 flex flex-wrap gap-2">{EXPERIMENTS.map((e) => <button key={e.id} onClick={() => { setActive(e); setStep(-1); setRunning(false); }}
      className={`rounded-xl border px-3 py-2 text-xs font-semibold ${active.id === e.id ? 'border-gold bg-gold text-pine' : 'border-white/20 text-white/70 hover:bg-white/10'}`}>{t(e.title)}</button>)}</div>
    <div className="mt-6 grid items-center gap-6 md:grid-cols-2">
      <div className="relative flex h-52 items-center justify-center rounded-3xl border border-white/10 bg-white/5">
        <div className="relative h-36 w-28 overflow-hidden rounded-b-3xl rounded-t-lg border-4 border-white/30">
          <motion.div className="absolute inset-x-0 bottom-0" animate={{ height: step < 0 ? '35%' : '72%', backgroundColor: liquid }} transition={{ duration: .8 }} />
          {running && Array.from({ length: 6 }, (_, i) => <motion.span key={i} className="absolute h-2 w-2 rounded-full bg-white/60"
            style={{ left: `${15 + i * 12}%`, bottom: '20%' }}
            animate={{ y: [0, -90], opacity: [1, 0] }} transition={{ duration: 1.4, repeat: Infinity, delay: i * .2 }} />)}
        </div>
        <Beaker size={22} className="absolute right-4 top-4 text-gold/60" />
      </div>
      <div>
        <p className="font-display text-xl text-gold">{active.formula}</p>
        <div className="mt-4 space-y-2">{active.steps.map((s, i) => <motion.div key={i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: step >= i ? 1 : .35, x: 0 }}
          className={`rounded-xl px-3 py-2 text-sm ${step === i ? 'bg-white/15 text-white' : 'text-white/50'}`}>{i + 1}. {t(s)}</motion.div>)}</div>
        <div className="mt-5 flex gap-2"><button onClick={run} className="btn-gold" disabled={running}><Play size={15} /> {t('Run experiment')}</button>
          <button onClick={() => { setStep(-1); setRunning(false); }} className="btn border border-white/20 text-white"><RotateCcw size={15} /> Reset</button></div>
      </div>
    </div>
  </Card>;
}
