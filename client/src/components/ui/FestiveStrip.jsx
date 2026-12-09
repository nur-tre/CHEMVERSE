import { motion } from 'framer-motion';
import { Gift, Snowflake, Sparkles, Star } from 'lucide-react';

export default function FestiveStrip({ text = 'NY 2027 · Learn with a little magic' }) {
  return <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}
    className="mb-6 flex flex-wrap items-center justify-between gap-3 overflow-hidden rounded-2xl border border-gold/30 bg-cream px-5 py-3 text-sm text-pine/70">
    <span className="flex items-center gap-2"><Snowflake size={15} className="text-emerald" /> {text}</span>
    <div className="flex items-center gap-3 text-gold">
      {[Sparkles, Star, Gift, Snowflake].map((Icon, i) => <motion.span key={i}
        animate={{ y: [0, -5, 0], rotate: [0, 20, 0] }} transition={{ duration: 2.5 + i * .4, repeat: Infinity }}>
        <Icon size={16} />
      </motion.span>)}
    </div>
  </motion.div>;
}
