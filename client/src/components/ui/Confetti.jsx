import { motion } from 'framer-motion';

const COLORS = ['#C9A227', '#047857', '#0EA5A4', '#F4EFE4', '#064E3B'];
const PIECES = Array.from({ length: 40 }, (_, i) => ({
  id: i,
  left: (i * 37) % 100,
  color: COLORS[i % COLORS.length],
  delay: (i % 8) * .08,
  duration: 2.4 + (i % 5) * .35,
  rotate: i % 2 ? 360 : -360,
}));

export default function Confetti({ active }) {
  if (!active) return null;
  return <div className="pointer-events-none fixed inset-0 z-[110] overflow-hidden" aria-hidden="true">
    {PIECES.map((p) => <motion.i key={p.id}
      className="absolute top-[-20px] block h-3 w-2 rounded-sm"
      style={{ left: `${p.left}%`, background: p.color }}
      initial={{ y: -30, opacity: 0, rotate: 0 }}
      animate={{ y: '105vh', opacity: [0, 1, 1, 0], rotate: p.rotate }}
      transition={{ duration: p.duration, delay: p.delay, ease: 'easeIn' }}
    />)}
  </div>;
}
