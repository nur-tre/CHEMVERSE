import { useState } from 'react';
import { motion } from 'framer-motion';
import { Calculator, Scale } from 'lucide-react';
import { useApp } from '../context/useApp.js';
import { PageHeader } from '../components/ui/Common.jsx';
import CalculatorPage from './Calculator.jsx';
import Equations from './Equations.jsx';

export default function Tools() {
  const { t } = useApp();
  const [tab, setTab] = useState('mass');
  const tabs = [
    { id: 'mass', label: t('Molar mass calculator'), icon: Calculator },
    { id: 'equations', label: t('Equation balancer'), icon: Scale },
  ];
  return <div>
    <PageHeader eyebrow="CHEMVERSE · TOOLS" title={t('Lab tools')} subtitle={t('Two quick calculators in one place.')} icon={Calculator} />
    <div className="mb-6 flex flex-wrap gap-2">{tabs.map(({ id, label, icon: Icon }) => (
      <button key={id} onClick={() => setTab(id)} className={`flex items-center gap-2 rounded-2xl px-5 py-3 text-sm font-semibold transition ${tab === id ? 'bg-forest text-white' : 'border border-sand bg-white text-pine hover:bg-cream'}`}>
        <Icon size={16} /> {label}
      </button>
    ))}</div>
    <motion.div key={tab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
      {tab === 'mass' ? <CalculatorPage embedded /> : <Equations embedded />}
    </motion.div>
  </div>;
}
