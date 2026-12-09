import { motion } from 'framer-motion';
import { Bell, Gift, Snowflake, Sparkles, Star, TreePine } from 'lucide-react';

const ITEMS = [
  { icon: Star, x: '6%', y: '10%', color: 'text-gold', size: 22, delay: 0 },
  { icon: Gift, x: '88%', y: '14%', color: 'text-gold', size: 26, delay: .6 },
  { icon: Snowflake, x: '12%', y: '68%', color: 'text-white/60', size: 20, delay: 1.2 },
  { icon: Sparkles, x: '80%', y: '74%', color: 'text-gold', size: 20, delay: .3 },
  { icon: Star, x: '48%', y: '6%', color: 'text-white/50', size: 14, delay: 1.8 },
  { icon: Bell, x: '30%', y: '18%', color: 'text-gold/70', size: 18, delay: 2.2 },
  { icon: TreePine, x: '68%', y: '30%', color: 'text-emerald/70', size: 22, delay: 1.1 },
  { icon: Snowflake, x: '56%', y: '86%', color: 'text-white/50', size: 16, delay: 2.6 },
  { icon: Gift, x: '22%', y: '88%', color: 'text-gold/70', size: 20, delay: .9 },
  { icon: Sparkles, x: '92%', y: '54%', color: 'text-white/50', size: 16, delay: 1.5 },
  { icon: Star, x: '38%', y: '54%', color: 'text-gold/60', size: 14, delay: 2.9 },
  { icon: Bell, x: '72%', y: '92%', color: 'text-gold/60', size: 16, delay: 3.3 },
];

export default function Ornaments({ global = false }) {
  return <div className={global ? 'ornaments-global' : 'pointer-events-none absolute inset-0 overflow-hidden'} aria-hidden="true">
    {ITEMS.map(({ icon: Icon, x, y, color, size, delay }, i) => <motion.div
      key={i} className={`absolute ${color}`} style={{ left: x, top: y }}
      animate={{ y: [0, -16, 0], rotate: [0, i % 2 ? 25 : -25, 0], opacity: [.5, 1, .5] }}
      transition={{ duration: 5 + i, delay, repeat: Infinity, ease: 'easeInOut' }}>
      <Icon size={size} />
    </motion.div>)}
  </div>;
}
