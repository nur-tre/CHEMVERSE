import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const COLORS = ['#C9A227', '#047857', '#0EA5A4', '#F4EFE4'];

export default function ClickSparkles() {
  const [bursts, setBursts] = useState([]);

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onDown = (e) => {
      if (e.target?.closest?.('input, textarea, select')) return;
      const id = Date.now() + Math.random();
      setBursts((b) => [...b, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => setBursts((b) => b.filter((x) => x.id !== id)), 800);
    };
    window.addEventListener('pointerdown', onDown);
    return () => window.removeEventListener('pointerdown', onDown);
  }, []);

  return <div className="pointer-events-none fixed inset-0 z-[118]">
    <AnimatePresence>
      {bursts.map((b) => <div key={b.id} className="absolute" style={{ left: b.x, top: b.y }}>
        <motion.span className="absolute -left-4 -top-4 h-8 w-8 rounded-full border-2 border-gold"
          initial={{ scale: .3, opacity: .9 }} animate={{ scale: 2.4, opacity: 0 }} transition={{ duration: .6, ease: 'easeOut' }} />
        {Array.from({ length: 12 }, (_, i) => {
          const angle = (i / 12) * Math.PI * 2;
          const dist = 34 + (i % 4) * 11;
          return <motion.i key={i} className={`absolute block ${i % 3 === 0 ? 'h-2 w-2 rotate-45' : 'h-1.5 w-1.5 rounded-full'}`}
            style={{ background: COLORS[i % COLORS.length] }}
            initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
            animate={{ x: Math.cos(angle) * dist, y: Math.sin(angle) * dist, opacity: 0, scale: .2, rotate: 180 }}
            transition={{ duration: .75, ease: 'easeOut' }} />;
        })}
      </div>)}
    </AnimatePresence>
  </div>;
}
