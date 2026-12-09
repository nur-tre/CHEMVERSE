import { motion } from 'framer-motion';

export default function PageSweep({ route }) {
  return <motion.div key={route} className="pointer-events-none fixed inset-y-0 z-[120] w-full bg-forest"
    initial={{ x: '-100%' }} animate={{ x: '110%' }} exit={{ opacity: 0 }}
    transition={{ duration: .55, ease: [0.76, 0, 0.24, 1] }} />;
}
