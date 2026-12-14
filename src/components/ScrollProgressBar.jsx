import { motion, useScroll, useSpring } from 'framer-motion';

export function ScrollProgressBar() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  return (
    <motion.div
      aria-hidden="true"
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 z-50 h-[2.5px] origin-left bg-gradient-to-r from-emerald-600 via-emerald-500 to-emerald-400 dark:from-emerald-500 dark:via-emerald-400 dark:to-teal-300 shadow-[0_0_10px_rgba(16,185,129,0.5)] pointer-events-none"
    />
  );
}
