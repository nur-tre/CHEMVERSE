import { motion } from 'framer-motion';

const COLORS = ['bg-gold', 'bg-emerald', 'bg-white/80', 'bg-forest'];
const BAUBLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  left: `${3 + i * 5.4}%`,
  color: COLORS[i % COLORS.length],
  size: i % 3 === 0 ? 12 : 9,
  drop: i % 2 ? 26 : 36,
}));

export default function Garland() {
  return <div className="garland hidden md:block" aria-hidden="true">
    <div className="garland-line" />
    <motion.div className="absolute left-1/2 top-1 -translate-x-1/2 whitespace-nowrap text-[10px] font-bold uppercase tracking-[0.35em] text-gold"
      animate={{ opacity: [.7, 1, .7], scale: [1, 1.03, 1] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
      ✦ Happy New Year 2027 ✦
    </motion.div>
    {Array.from({ length: 14 }, (_, i) => <motion.div key={`ice-${i}`}
      className="absolute top-3 bg-white/70"
      style={{ left: `${6 + i * 6.8}%`, width: 6, height: 14 + (i % 3) * 7, clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
      animate={{ opacity: [.5, .9, .5], scaleY: [1, 1.15, 1] }}
      transition={{ duration: 3 + (i % 4), delay: i * .1, repeat: Infinity, ease: 'easeInOut' }} />)}
    {BAUBLES.map((b) => <div key={b.id} className="absolute top-0" style={{ left: b.left }}>
      <div className="mx-auto h-3 w-px bg-gold/40" />
      <motion.div className={`rounded-full ${b.color} shadow-card ring-1 ring-gold/30`}
        style={{ width: b.size, height: b.size }}
        animate={{ y: [0, 4, 0], rotate: [0, b.id % 2 ? 8 : -8, 0] }}
        transition={{ duration: 3.5 + (b.id % 5), delay: b.id * .12, repeat: Infinity, ease: 'easeInOut' }}
      />
    </div>)}
  </div>;
}
