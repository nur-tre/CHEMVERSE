import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Check, RotateCcw, Save, Sparkles } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { calculatorAPI } from '../services/api.js';
import { Card, Empty, PageHeader } from '../components/ui/Common.jsx';
import { molarMass, ELEMENTS } from '../utils/elements.js';

const EXAMPLES = ['H2O', 'CO2', 'NaCl', 'H2SO4', 'C6H12O6', 'Ca(OH)2'];

export default function CalculatorPage({ embedded = false }) {
  const { toast, t } = useApp();
  const [formula, setFormula] = useState('H2SO4');
  const result = molarMass(formula);
  const [history, setHistory] = useState([]);
  useEffect(() => {
    calculatorAPI.history().then((d) => setHistory(d.history || [])).catch(() => {});
  }, []);
  const save = async () => {
    if (!result) return;
    try { await calculatorAPI.save({ formula, mass: result.mass }); toast(t('Calculation saved to your account.'));
      const d = await calculatorAPI.history(); setHistory(d.history || []); } catch { toast('Could not save.', 'error'); }
  };
  return <div>
    {!embedded && <PageHeader eyebrow="CHEMVERSE · LAB TOOLS" title={t('Molar mass calculator')} subtitle={t('Type a chemical formula — we break it down using real atomic masses.')} icon={Calculator}
      action={<button className="btn-secondary" onClick={() => setFormula('H2SO4')}><RotateCcw size={15} /> {t('Reset')}</button>} />}
    <div className="grid gap-5 lg:grid-cols-3">
      <Card className="p-6 lg:col-span-2">
        <label className="label">{t('Chemical formula')}</label>
        <input className="input font-display text-2xl tracking-wider" value={formula} onChange={(e) => setFormula(e.target.value.toUpperCase())} placeholder="H2SO4" />
        <p className="mt-2 text-xs text-pine/50">{t('Use capital letters for symbols and numbers for counts, e.g. H2SO4, Ca(OH)2.')}</p>
        <div className="mt-4 flex flex-wrap gap-2">{EXAMPLES.map((x) => <button key={x} onClick={() => setFormula(x)} className="chip hover:border-emerald">{x}</button>)}</div>

        {result ? <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-7 rounded-3xl bg-forest p-6 text-white">
          <p className="text-xs uppercase tracking-widest text-gold">Molar mass of {formula}</p>
          <p className="mt-2 font-display text-5xl font-semibold text-gold">{result.mass} <span className="text-2xl text-white/70">g/mol</span></p>
          <div className="mt-6 space-y-2">{result.parts.map((p) => <div key={p.symbol} className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm">
            <span><b className="text-gold">{p.symbol}</b> × {p.count} <span className="text-white/50">({p.mass} g/mol)</span></span><span className="font-semibold">{p.total} g/mol</span></div>)}</div>
          <button onClick={save} className="btn-gold mt-6"><Save size={15} /> {t('Save to my account')}</button>
        </motion.div> : <div className="mt-7 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">I couldn't read that formula. Check element symbols and numbers.</div>}
      </Card>
      <Card className="p-6"><h2 className="font-display text-xl font-semibold text-pine">{t('Saved calculations')}</h2>
        {history.length ? <div className="mt-4 space-y-2">{history.map((h, i) => <div key={i} className="flex items-center justify-between rounded-xl border border-sand p-3">
          <span><b className="text-pine">{h.formula}</b><span className="block text-xs text-pine/50">{new Date(h.at).toLocaleDateString()}</span></span>
          <span className="text-sm font-semibold text-emerald">{h.mass} g/mol</span></div>)}</div>
          : <Empty icon={Sparkles} title={t('Nothing saved yet')} desc={t('Calculate a molar mass and save it here.')} />}
        <p className="mt-5 flex items-center gap-1 text-xs text-pine/45"><Check size={13} /> {ELEMENTS.length} elements available</p>
      </Card>
    </div>
  </div>;
}
