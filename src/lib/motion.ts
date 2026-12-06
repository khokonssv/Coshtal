import type { Transition, Variants } from 'motion/react';

export const EASE_SMOOTH = [0.22, 1, 0.36, 1] as const;

export const DURATIONS = {
  pageEnter: 0.45,
  pageExit: 0.25,
  heroStagger: 0.1,
  heroReveal: 1.1,
  sectionReveal: 0.6,
  cardHover: 0.28,
  feedback: 0.25,
  reduced: 0.15,
} as const;

export const VIEWPORT_ONCE = {
  once: true,
  margin: '-80px',
} as const;

export function pageTransition(reduced: boolean): Variants {
  return {
    initial: {
      opacity: 0,
      y: reduced ? 0 : 16,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? DURATIONS.reduced : DURATIONS.pageEnter,
        ease: EASE_SMOOTH,
      },
    },
    exit: {
      opacity: 0,
      y: reduced ? 0 : -8,
      transition: {
        duration: reduced ? DURATIONS.reduced : DURATIONS.pageExit,
        ease: EASE_SMOOTH,
      },
    },
  };
}

export function fadeUp(
  reduced: boolean,
  options?: {
    delay?: number;
    distance?: number;
    duration?: number;
  }
): Variants {
  const delay = options?.delay ?? 0;
  const distance = options?.distance ?? 24;
  const duration = options?.duration ?? DURATIONS.sectionReveal;

  return {
    hidden: {
      opacity: 0,
      y: reduced ? 0 : distance,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? DURATIONS.reduced : duration,
        delay: reduced ? 0 : delay,
        ease: EASE_SMOOTH,
      },
    },
  };
}

export function stagger(
  staggerChildren = 0.09,
  delayChildren = 0
): Variants {
  return {
    hidden: {},
    visible: {
      transition: {
        staggerChildren,
        delayChildren,
      },
    },
  };
}

export function presenceFadeUp(reduced: boolean): Variants {
  return {
    initial: {
      opacity: 0,
      y: reduced ? 0 : 12,
    },
    animate: {
      opacity: 1,
      y: 0,
      transition: {
        duration: reduced ? DURATIONS.reduced : 0.35,
        ease: EASE_SMOOTH,
      },
    },
    exit: {
      opacity: 0,
      y: reduced ? 0 : -8,
      transition: {
        duration: reduced ? DURATIONS.reduced : 0.2,
        ease: EASE_SMOOTH,
      },
    },
  };
}

export const BUTTON_HOVER_TRANSITION: Transition = {
  duration: 0.2,
  ease: EASE_SMOOTH,
};
