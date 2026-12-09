import { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';
import { Snowflake, Star } from 'lucide-react';

export default function SparkleCursor() {
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const sx = useSpring(x, { stiffness: 150, damping: 18, mass: .4 });
  const sy = useSpring(y, { stiffness: 150, damping: 18, mass: .4 });
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(pointer: fine)').matches) return;
    setEnabled(true);
    const move = (e) => { x.set(e.clientX); y.set(e.clientY); };
    window.addEventListener('pointermove', move);
    return () => window.removeEventListener('pointermove', move);
  }, [x, y]);

  if (!enabled) return null;
  return <motion.div className="pointer-events-none fixed left-0 top-0 z-[117]" style={{ x: sx, y: sy }}>
    <motion.div className="absolute -left-5 -top-5 flex h-10 w-10 items-center justify-center rounded-full border border-gold/50 bg-forest/20 backdrop-blur-sm"
      animate={{ scale: [1, 1.12, 1], rotate: [0, 15, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
      <Star size={15} className="text-gold" fill="currentColor" />
    </motion.div>
    {[0, 1, 2, 3].map((i) => <motion.span key={i} className="absolute block h-1 w-1 rounded-full bg-gold"
      style={{ left: -12 + i * 8, top: -12 + i * 8 }}
      animate={{ opacity: [.2, 1, .2], scale: [.6, 1.5, .6] }}
      transition={{ duration: 1.6, repeat: Infinity, delay: i * .2 }} />)}
    <motion.div className="absolute left-3 top-3 text-emerald/70"
      animate={{ rotate: 360 }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}>
      <Snowflake size={9} />
    </motion.div>
  </motion.div>;
}
