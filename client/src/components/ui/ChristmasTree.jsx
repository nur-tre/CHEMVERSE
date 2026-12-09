import { motion } from 'framer-motion';

const BAUBLES = ['bg-gold', 'bg-emerald', 'bg-white', 'bg-gold/80', 'bg-emerald/80'];
const LEVELS = [
  { w: 150, h: 78, top: 78 },
  { w: 118, h: 72, top: 126 },
  { w: 84, h: 66, top: 172 },
];

export default function ChristmasTree() {
  return <div className="relative mx-auto h-[270px] w-[220px]">
    <motion.div className="absolute left-1/2 top-0 h-16 w-2 -translate-x-1/2 rounded bg-gold" animate={{ rotate: [0, 2, -2, 0] }} transition={{ duration: 4, repeat: Infinity }} />
    {LEVELS.map((l, i) => <motion.div key={i} className="absolute left-1/2 bg-emerald"
      style={{ width: l.w, height: l.h, top: l.top, clipPath: 'polygon(50% 0%, 100% 100%, 0% 100%)', translateX: '-50%' }}
      animate={{ rotate: [0, i % 2 ? 1 : -1, 0] }} transition={{ duration: 5 + i, repeat: Infinity, ease: 'easeInOut' }}>
      {[0, 1, 2].map((j) => <span key={j} className={`absolute h-2.5 w-2.5 rounded-full ${BAUBLES[(i + j) % BAUBLES.length]} shadow-card`}
        style={{ left: `${20 + j * 28}%`, top: `${45 + (j % 2) * 18}%` }} />)}
    </motion.div>)}
    <div className="absolute bottom-0 left-1/2 h-4 w-20 -translate-x-1/2 rounded-full bg-gold/70" />
    {['✦', '✧', '✦'].map((s, i) => <motion.span key={i} className="absolute text-gold text-lg"
      style={{ left: `${8 + i * 38}%`, top: `${18 + (i % 2) * 28}%` }}
      animate={{ opacity: [.3, 1, .3], scale: [.8, 1.2, .8] }} transition={{ duration: 2 + i, repeat: Infinity }}>{s}</motion.span>)}
  </div>;
}
