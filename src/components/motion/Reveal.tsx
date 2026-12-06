import type { ReactNode } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import { fadeUp, VIEWPORT_ONCE } from '../../lib/motion';

interface RevealProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  distance?: number;
  duration?: number;
  immediate?: boolean;
}

export function Reveal({
  children,
  className,
  delay = 0,
  distance = 24,
  duration,
  immediate = false,
}: RevealProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const variants = fadeUp(prefersReducedMotion, {
    delay,
    distance,
    duration,
  });

  if (immediate) {
    return (
      <motion.div
        className={className}
        variants={variants}
        initial="hidden"
        animate="visible"
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_ONCE}
    >
      {children}
    </motion.div>
  );
}
