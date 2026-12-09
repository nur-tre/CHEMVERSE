import { useState } from 'react';
import { motion } from 'framer-motion';
import { Check, Scale, Sparkles } from 'lucide-react';
import { Card, PageHeader } from '../components/ui/Common.jsx';
import { balanceEquation } from '../utils/balance.js';
import { useApp } from '../context/useApp.js';

const EXAMPLES = ['Fe + O2 -> Fe2O3', 'H2 + O2 -> H2O', 'C6H12O6 + O2 -> CO2 + H2O', 'Al + HCl -> AlCl3 + H2'];

export default function Equations({ embedded = false }) {
  const { t } = useApp();
  const [input, setInput] = useState('Fe + O2 -> Fe2O3');
  let result = null; let error = null;
  try { result = balanceEquation(input); } catch (e) { error = e.message; }
  return <div>
    {!embedded && <PageHeader eyebrow="CHEMVERSE · LAB TOOLS" title={t('Equation balancer')} subtitle={t('Type an unbalanced reaction — we find the coefficients that make both sides equal.')} icon={Scale} />}
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <label className="label">{t('Chemical equation')}</label>
        <input className="input font-display text-xl" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Fe + O2 -> Fe2O3" />
        <p className="mt-2 text-xs text-pine/50">{t('Use')} <b>-&gt;</b> {t('between sides and')} <b>+</b> {t('between substances.')}</p>
        <div className="mt-4 flex flex-wrap gap-2">{EXAMPLES.map((x) => <button key={x} onClick={() => setInput(x)} className="chip hover:border-emerald">{x}</button>)}</div>
        {result ? <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-7 rounded-3xl bg-forest p-6 text-white">
          <p className="flex items-center gap-2 text-xs uppercase tracking-widest text-gold"><Check size={14} /> {t('Balanced equation')}</p>
          <p className="mt-4 font-display text-2xl leading-relaxed text-white md:text-3xl">{result.left} <span className="text-gold">→</span> {result.right}</p>
          <div className="mt-5 flex flex-wrap gap-2">{result.coefficients.map((c, i) => <span key={i} className="rounded-xl bg-white/10 px-3 py-1.5 text-xs">coefficient {i + 1}: <b className="text-gold">{c}</b></span>)}</div>
        </motion.div> : <div className="mt-7 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          {error || 'Could not balance that equation. Check the formulas and try again.'}
        </div>}
      </Card>
      <Card className="p-6"><p className="eyebrow">{t('How it works')}</p>
        <p className="mt-4 text-sm leading-relaxed text-pine/65">{t('Each element must have the same number of atoms on both sides. We set up a system of linear equations — one per element — and solve it for the smallest whole-number coefficients.')}</p>
        <div className="mt-5 rounded-2xl bg-mint p-4 text-xs text-emerald"><Sparkles size={15} className="mb-2" /> {t('Try the examples to see how coefficients change.')}</div>
      </Card>
    </div>
  </div>;
}
