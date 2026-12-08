import { useCallback, useEffect, useRef, useState } from 'react';
import {
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from 'motion/react';

const INTRO_STORAGE_KEY = 'cohostal_intro_seen';
const HERO_IMAGE_SRC =
  '/src/assets/images/hero_coastal_residence_1796575783254.jpg';
const HOUSE_OUTLINE_PATH =
  'M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z';

const WORDMARK_LETTERS = 'Cohostal'.split('');
const EASE_REVEAL = [0.76, 0, 0.24, 1] as const;
const EASE_CALM = [0.22, 1, 0.36, 1] as const;

const PRELOAD_CAP_MS = 1200;
const INTRO_SEQUENCE_MS = 2500;
const REDUCED_HOLD_MS = 600;
const HARD_SAFETY_TIMEOUT_MS = 5000;

type IntroStage = 'intro' | 'reveal' | 'reducedIn' | 'reducedOut';

function readIntroSeenFlag(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.sessionStorage.getItem(INTRO_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

function writeIntroSeenFlag(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(INTRO_STORAGE_KEY, '1');
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

function clearPendingRootClass(): void {
  if (typeof document === 'undefined') return;
  document.documentElement.classList.remove('intro-pending');
}

function getInitialReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function preloadFontsAndHero(): Promise<void> {
  if (typeof window === 'undefined') return Promise.resolve();

  const waitWithCap = (promise: Promise<unknown>, capMs: number) =>
    Promise.race([
      promise.catch(() => undefined),
      new Promise<void>((resolve) => {
        window.setTimeout(resolve, capMs);
      }),
    ]);

  const fontsReady =
    typeof document !== 'undefined' && document.fonts?.ready
      ? waitWithCap(document.fonts.ready, PRELOAD_CAP_MS)
      : Promise.resolve();

  const heroReady = waitWithCap(
    new Promise<void>((resolve) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.src = HERO_IMAGE_SRC;

      const finish = () => resolve();
      if (img.complete) {
        if (typeof img.decode === 'function') {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
        return;
      }

      img.onload = () => {
        if (typeof img.decode === 'function') {
          img.decode().then(finish, finish);
        } else {
          finish();
        }
      };
      img.onerror = finish;
    }),
    PRELOAD_CAP_MS
  );

  return Promise.all([fontsReady, heroReady]).then(() => undefined);
}

/**
 * Tracks whether the opening intro should play for the current browser session.
 * Captures the initial entry route once so internal SPA navigation never replays it.
 */
export function useIntroSeen(initialPathname: string) {
  const [shouldPlay, setShouldPlay] = useState<boolean>(() => {
    if (initialPathname !== '/') return false;
    return !readIntroSeenFlag();
  });

  useEffect(() => {
    if (!shouldPlay) {
      clearPendingRootClass();
    }
  }, [shouldPlay]);

  const markSeen = useCallback(() => {
    writeIntroSeenFlag();
  }, []);

  const dismissIntro = useCallback(() => {
    writeIntroSeenFlag();
    clearPendingRootClass();
    setShouldPlay(false);
  }, []);

  return {
    shouldShowIntro: shouldPlay,
    markSeen,
    dismissIntro,
  };
}

interface IntroSplashProps {
  onRevealStart: () => void;
  onComplete: () => void;
}

const topPanelVariants: Variants = {
  initial: { y: '0%', opacity: 1 },
  intro: { y: '0%', opacity: 1 },
  reveal: {
    y: '-100%',
    opacity: 1,
    transition: { duration: 0.7, ease: EASE_REVEAL },
  },
  reducedIn: { y: '0%', opacity: 1 },
  reducedOut: {
    y: '0%',
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const bottomPanelVariants: Variants = {
  initial: { y: '0%', opacity: 1 },
  intro: { y: '0%', opacity: 1 },
  reveal: {
    y: '100%',
    opacity: 1,
    transition: { duration: 0.7, ease: EASE_REVEAL },
  },
  reducedIn: { y: '0%', opacity: 1 },
  reducedOut: {
    y: '0%',
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const glowVariants: Variants = {
  initial: { opacity: 0, scale: 0.75 },
  intro: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.4, ease: EASE_CALM },
  },
  reveal: {
    opacity: 0,
    scale: 1.15,
    transition: { duration: 0.28, ease: 'easeOut' },
  },
  reducedIn: {
    opacity: 0.85,
    scale: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const houseWrapperVariants: Variants = {
  initial: { scale: 1, opacity: 1 },
  intro: {
    scale: [1, 1.04, 1],
    opacity: 1,
    transition: {
      delay: 2.0,
      duration: 0.5,
      times: [0, 0.45, 1],
      ease: EASE_CALM,
    },
  },
  reveal: {
    scale: 18,
    opacity: [1, 1, 0],
    transition: {
      duration: 0.7,
      times: [0, 0.45, 1],
      ease: EASE_REVEAL,
    },
  },
  reducedIn: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: {
    scale: 1,
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const houseOutlineVariants: Variants = {
  initial: { pathLength: 0, opacity: 0 },
  intro: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { delay: 0.4, duration: 1.0, ease: EASE_CALM },
      opacity: { delay: 0.38, duration: 0.12 },
    },
  },
  reveal: { pathLength: 1, opacity: 1 },
  reducedIn: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: { pathLength: 1, opacity: 0, transition: { duration: 0.3 } },
};

const houseFillVariants: Variants = {
  initial: { opacity: 0 },
  intro: {
    opacity: 1,
    transition: { delay: 2.0, duration: 0.32, ease: EASE_CALM },
  },
  reveal: { opacity: 1 },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const innerKeyCreamVariants: Variants = {
  initial: { opacity: 0 },
  intro: {
    opacity: [0, 1, 1, 0],
    transition: {
      delay: 1.1,
      duration: 1.05,
      times: [0, 0.25, 0.85, 1],
      ease: EASE_CALM,
    },
  },
  reveal: { opacity: 0 },
  reducedIn: {
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: { opacity: 0, transition: { duration: 0.3 } },
};

const innerKeyDarkVariants: Variants = {
  initial: { opacity: 0 },
  intro: {
    opacity: 1,
    transition: { delay: 2.04, duration: 0.28, ease: EASE_CALM },
  },
  reveal: { opacity: 1 },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const ringPulseVariants: Variants = {
  initial: { scale: 0.85, opacity: 0 },
  intro: {
    scale: 1.9,
    opacity: [0, 0.55, 0],
    transition: {
      delay: 2.02,
      duration: 0.52,
      times: [0, 0.2, 1],
      ease: EASE_CALM,
    },
  },
  reveal: { opacity: 0, transition: { duration: 0.15 } },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const dividerLineVariants: Variants = {
  initial: { scaleX: 0, opacity: 0 },
  intro: {
    scaleX: 1,
    opacity: 1,
    transition: { delay: 1.65, duration: 0.35, ease: EASE_CALM },
  },
  reveal: {
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
  reducedIn: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const taglineVariants: Variants = {
  initial: { opacity: 0, y: 6 },
  intro: {
    opacity: 1,
    y: 0,
    transition: { delay: 1.78, duration: 0.28, ease: EASE_CALM },
  },
  reveal: {
    opacity: 0,
    transition: { duration: 0.2, ease: 'easeOut' },
  },
  reducedIn: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const progressVariants: Variants = {
  initial: { scaleX: 0, opacity: 1 },
  intro: {
    scaleX: 0.78,
    opacity: 1,
    transition: { duration: 2.5, ease: 'linear' },
  },
  reveal: {
    scaleX: 1,
    opacity: 0,
    transition: {
      scaleX: { duration: 0.45, ease: 'linear' },
      opacity: { delay: 0.4, duration: 0.25, ease: 'easeOut' },
    },
  },
  reducedIn: {
    scaleX: 0.67,
    opacity: 1,
    transition: { duration: 0.6, ease: 'linear' },
  },
  reducedOut: {
    scaleX: 1,
    opacity: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
};

const skipButtonVariants: Variants = {
  initial: { opacity: 0 },
  intro: { opacity: 1, transition: { delay: 0.25, duration: 0.3 } },
  reveal: { opacity: 0, transition: { duration: 0.18 } },
  reducedIn: { opacity: 1, transition: { duration: 0.25 } },
  reducedOut: { opacity: 0, transition: { duration: 0.2 } },
};

const lockupFadeVariants: Variants = {
  initial: { opacity: 1 },
  intro: { opacity: 1 },
  reveal: { opacity: 1 },
  reducedIn: { opacity: 1 },
  reducedOut: { opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

function makeLetterVariant(index: number): Variants {
  const transition: Transition = {
    delay: 1.3 + index * 0.04,
    duration: 0.42,
    ease: EASE_CALM,
  };
  return {
    initial: { y: '105%', opacity: 0 },
    intro: { y: '0%', opacity: 1, transition },
    reveal: {
      opacity: 0,
      y: '-10px',
      transition: { duration: 0.22, ease: 'easeOut' },
    },
    reducedIn: {
      y: '0%',
      opacity: 1,
      transition: { duration: 0.6, ease: 'easeOut' },
    },
    reducedOut: {
      opacity: 0,
      transition: { duration: 0.3, ease: 'easeOut' },
    },
  };
}

const LETTER_VARIANTS = WORDMARK_LETTERS.map((_, i) => makeLetterVariant(i));

export function IntroSplash({ onRevealStart, onComplete }: IntroSplashProps) {
  const hookReduced = useReducedMotion();
  const [initialReduced] = useState<boolean>(getInitialReducedMotion);
  const prefersReducedMotion = hookReduced ?? initialReduced;

  const [stage, setStage] = useState<IntroStage>(() =>
    prefersReducedMotion ? 'reducedIn' : 'intro'
  );

  const revealTriggeredRef = useRef(false);
  const completedRef = useRef(false);
  const onRevealStartRef = useRef(onRevealStart);
  const onCompleteRef = useRef(onComplete);

  onRevealStartRef.current = onRevealStart;
  onCompleteRef.current = onComplete;

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    clearPendingRootClass();
    onCompleteRef.current();
  }, []);

  const triggerReveal = useCallback(() => {
    if (revealTriggeredRef.current || completedRef.current) return;
    revealTriggeredRef.current = true;
    writeIntroSeenFlag();
    clearPendingRootClass();
    onRevealStartRef.current();
    setStage(prefersReducedMotion ? 'reducedOut' : 'reveal');
  }, [prefersReducedMotion]);

  // Lock page scrolling & mark session flag immediately once the intro starts.
  useEffect(() => {
    writeIntroSeenFlag();
    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflow = 'hidden';

    return () => {
      clearPendingRootClass();
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, []);

  // Orchestrate preload gate, sequence timing, and 5s safety failsafe.
  useEffect(() => {
    let cancelled = false;

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        onRevealStartRef.current();
        finishIntro();
      }
    }, HARD_SAFETY_TIMEOUT_MS);

    const sequenceDelay = new Promise<void>((resolve) => {
      window.setTimeout(
        resolve,
        prefersReducedMotion ? REDUCED_HOLD_MS : INTRO_SEQUENCE_MS
      );
    });

    Promise.all([sequenceDelay, preloadFontsAndHero()]).then(() => {
      if (!cancelled) {
        triggerReveal();
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [finishIntro, prefersReducedMotion, triggerReveal]);

  // Allow Escape key to jump straight to the reveal.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        triggerReveal();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [triggerReveal]);

  const isRevealing = stage === 'reveal' || stage === 'reducedOut';

  return (
    <motion.div
      role="status"
      aria-label="Loading Cohostal"
      initial="initial"
      animate={stage}
      onClick={triggerReveal}
      className={`fixed inset-0 z-[9999] flex h-dvh min-h-screen w-full items-center justify-center overflow-hidden select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${
        isRevealing ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* Top & bottom split reveal panels */}
      <motion.div
        aria-hidden="true"
        variants={topPanelVariants}
        onAnimationComplete={(definition) => {
          if (definition === 'reveal' || definition === 'reducedOut') {
            finishIntro();
          }
        }}
        className="fixed inset-x-0 top-0 h-[calc(50%+1px)] bg-[#1E4D3B] will-change-transform"
      />
      <motion.div
        aria-hidden="true"
        variants={bottomPanelVariants}
        className="fixed inset-x-0 bottom-0 h-[calc(50%+1px)] bg-[#1E4D3B] will-change-transform"
      />

      {/* Skip control (first focusable element in DOM order) */}
      <motion.button
        type="button"
        variants={skipButtonVariants}
        onClick={(event) => {
          event.stopPropagation();
          triggerReveal();
        }}
        tabIndex={isRevealing ? -1 : 0}
        aria-label="Skip intro animation"
        className={`fixed bottom-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] right-[max(1rem,calc(env(safe-area-inset-right)+0.75rem))] sm:bottom-7 sm:right-8 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#FAF9F6]/30 bg-[#1E4D3B]/65 px-4 py-2 text-xs sm:text-sm font-medium tracking-wide text-[#FAF9F6]/90 backdrop-blur-sm transition-colors hover:border-[#FAF9F6]/70 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FAF9F6] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E4D3B] ${
          isRevealing ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        Skip
      </motion.button>

      {/* Center cream radial ambient glow */}
      <motion.div
        aria-hidden="true"
        variants={glowVariants}
        style={{
          background:
            'radial-gradient(circle, rgba(250,249,246,0.16) 0%, rgba(250,249,246,0.06) 45%, rgba(250,249,246,0) 72%)',
        }}
        className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[min(82vw,460px)] w-[min(82vw,460px)] -translate-x-1/2 -translate-y-1/2 rounded-full will-change-[transform,opacity]"
      />

      {/* Centered brand mark + wordmark lockup */}
      <motion.div
        variants={lockupFadeVariants}
        className="relative z-10 flex max-w-full flex-col items-center justify-center px-6 text-center gap-4 sm:gap-5 [@media(max-height:480px)]:gap-2"
      >
        {/* House emblem with ring pulse */}
        <div className="relative flex items-center justify-center">
          <motion.span
            aria-hidden="true"
            variants={ringPulseVariants}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#FAF9F6]/50 will-change-[transform,opacity]"
          />

          <motion.div
            variants={houseWrapperVariants}
            style={{
              width: 'clamp(72px, 22vw, 120px)',
              height: 'clamp(72px, 22vw, 120px)',
            }}
            className="relative flex items-center justify-center will-change-[transform,opacity] [@media(max-height:480px)]:!h-[76px] [@media(max-height:480px)]:!w-[76px]"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="h-full w-full overflow-visible"
            >
              {/* Solid cream house fill emerging at phase 4 */}
              <motion.path
                d={HOUSE_OUTLINE_PATH}
                fill="#FAF9F6"
                variants={houseFillVariants}
              />

              {/* Stroke-by-stroke outline draw */}
              <motion.path
                d={HOUSE_OUTLINE_PATH}
                stroke="#FAF9F6"
                strokeWidth="1.9"
                strokeLinecap="round"
                strokeLinejoin="round"
                variants={houseOutlineVariants}
              />

              {/* Subtle key / doorway detail inside the house (cream while outline, green cutout on fill) */}
              <motion.g variants={innerKeyCreamVariants}>
                <circle
                  cx="12"
                  cy="12.2"
                  r="1.35"
                  stroke="#FAF9F6"
                  strokeWidth="1.4"
                />
                <path
                  d="M12 13.55V17.4M12 15.6H13.45"
                  stroke="#FAF9F6"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </motion.g>

              <motion.g variants={innerKeyDarkVariants}>
                <circle cx="12" cy="12.2" r="1.45" fill="#1E4D3B" />
                <path
                  d="M12 13.55V17.4M12 15.6H13.45"
                  stroke="#1E4D3B"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </motion.g>
            </svg>
          </motion.div>
        </div>

        {/* Masked staggered wordmark */}
        <div className="flex flex-col items-center gap-2.5 sm:gap-3 [@media(max-height:480px)]:gap-1.5">
          <div
            aria-label="Cohostal"
            className="overflow-hidden px-1"
          >
            <div
              aria-hidden="true"
              style={{
                fontSize: 'clamp(32px, 9vw, 64px)',
                lineHeight: 1.08,
              }}
              className="flex items-baseline justify-center font-display font-semibold tracking-[-0.025em] text-[#FAF9F6]"
            >
              {WORDMARK_LETTERS.map((letter, index) => (
                <motion.span
                  key={`${letter}-${index}`}
                  variants={LETTER_VARIANTS[index]}
                  className="inline-block will-change-[transform,opacity]"
                >
                  {letter}
                </motion.span>
              ))}
            </div>
          </div>

          {/* Center-out hairline divider */}
          <motion.div
            aria-hidden="true"
            variants={dividerLineVariants}
            className="h-px w-24 sm:w-36 origin-center bg-[#FAF9F6]/60 will-change-[transform,opacity]"
          />

          {/* Tagline */}
          <motion.p
            variants={taglineVariants}
            className="max-w-[260px] sm:max-w-none text-center font-sans text-[13px] sm:text-sm font-medium tracking-[0.06em] text-[#FAF9F6]/80 leading-snug will-change-[transform,opacity]"
          >
            Furnished stays, ready to live in.
          </motion.p>
        </div>
      </motion.div>

      {/* Bottom 2px progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[2px] w-full bg-[#FAF9F6]/15 overflow-hidden"
      >
        <motion.div
          variants={progressVariants}
          className="h-full w-full origin-left bg-[#FAF9F6]/85 will-change-[transform,opacity]"
        />
      </div>
    </motion.div>
  );
}
