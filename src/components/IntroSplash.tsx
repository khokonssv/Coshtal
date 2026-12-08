import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  motion,
  useReducedMotion,
  type Transition,
  type Variants,
} from 'motion/react';

const INTRO_STORAGE_KEY = 'cohostal_intro_v2_seen';
const HERO_IMAGE_SRC =
  '/src/assets/images/hero_coastal_residence_1796575783254.jpg';
const HOUSE_OUTLINE_PATH =
  'M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z';

const WORDMARK_LETTERS = 'Cohostal'.split('');

const EASE_ENTRANCE = [0.22, 1, 0.36, 1] as const;
const EASE_EXIT = [0.65, 0, 0.35, 1] as const;

const PRELOAD_CAP_MS = 1200;
const GLIDE_TRIGGER_MS = 2200;
const HERO_REVEAL_OFFSET_MS = 320;
const REDUCED_HOLD_TOTAL_MS = 800; // 0.5s fade-in + 0.3s hold
const HARD_SAFETY_TIMEOUT_MS = 6000;

type IntroStage = 'intro' | 'glide' | 'reducedIn' | 'reducedOut';

type GlideDelta = {
  x: number;
  y: number;
  scale: number;
};

const IDENTITY_DELTA: GlideDelta = { x: 0, y: 0, scale: 1 };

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

function computeGlideDelta(
  slotEl: HTMLElement | null,
  targetSelector: string
): GlideDelta {
  if (!slotEl || typeof document === 'undefined') return IDENTITY_DELTA;
  const targetEl = document.querySelector(targetSelector);
  if (!targetEl) return IDENTITY_DELTA;

  const slotRect = slotEl.getBoundingClientRect();
  const targetRect = targetEl.getBoundingClientRect();
  if (slotRect.width <= 0 || targetRect.width <= 0) return IDENTITY_DELTA;

  const slotCenterX = slotRect.left + slotRect.width / 2;
  const slotCenterY = slotRect.top + slotRect.height / 2;
  const targetCenterX = targetRect.left + targetRect.width / 2;
  const targetCenterY = targetRect.top + targetRect.height / 2;

  return {
    x: targetCenterX - slotCenterX,
    y: targetCenterY - slotCenterY,
    scale: targetRect.width / slotRect.width,
  };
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

  const dismissIntro = useCallback(() => {
    writeIntroSeenFlag();
    clearPendingRootClass();
    setShouldPlay(false);
  }, []);

  return {
    shouldShowIntro: shouldPlay,
    dismissIntro,
  };
}

interface IntroSplashProps {
  onPageRevealStart: () => void;
  onComplete: () => void;
}

const glowVariants: Variants = {
  initial: { opacity: 0, y: 20 },
  intro: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: EASE_ENTRANCE },
  },
  glide: {
    opacity: 0,
    transition: { duration: 0.45, ease: EASE_EXIT },
  },
  reducedIn: {
    opacity: 0.6,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const houseScaleEntranceVariants: Variants = {
  initial: { scale: 0.94, opacity: 1 },
  intro: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.95, ease: EASE_ENTRANCE },
  },
  glide: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.35, ease: EASE_ENTRANCE },
  },
  reducedIn: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  reducedOut: {
    scale: 1,
    opacity: 1,
  },
};

const houseGreenStrokeVariants: Variants = {
  initial: { pathLength: 0, opacity: 1 },
  intro: {
    pathLength: 1,
    opacity: 1,
    transition: {
      pathLength: { duration: 0.95, ease: EASE_ENTRANCE },
    },
  },
  glide: {
    pathLength: 1,
    opacity: 0,
    transition: {
      pathLength: { duration: 0.25, ease: EASE_ENTRANCE },
      opacity: { delay: 0.2, duration: 0.65, ease: EASE_EXIT },
    },
  },
  reducedIn: {
    pathLength: 1,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  reducedOut: {
    pathLength: 1,
    opacity: 1,
  },
};

const houseInkStrokeVariants: Variants = {
  initial: { opacity: 0 },
  intro: { opacity: 0 },
  glide: {
    opacity: 1,
    transition: { delay: 0.2, duration: 0.65, ease: EASE_EXIT },
  },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const houseClipFillVariants: Variants = {
  initial: {
    clipPath: 'inset(100% 0% 0% 0%)',
    opacity: 0,
  },
  intro: {
    clipPath: 'inset(0% 0% 0% 0%)',
    opacity: 1,
    transition: {
      clipPath: { delay: 1.6, duration: 0.65, ease: EASE_ENTRANCE },
      opacity: { delay: 1.6, duration: 0.35, ease: EASE_ENTRANCE },
    },
  },
  glide: {
    opacity: 0,
    transition: { duration: 0.45, ease: EASE_EXIT },
  },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const breathRingVariants: Variants = {
  initial: { scale: 0.92, opacity: 0 },
  intro: {
    scale: 1.72,
    opacity: [0, 1, 0],
    transition: {
      delay: 1.65,
      duration: 0.9,
      times: [0, 0.25, 1],
      ease: EASE_ENTRANCE,
    },
  },
  glide: {
    opacity: 0,
    transition: { duration: 0.2, ease: EASE_EXIT },
  },
  reducedIn: { opacity: 0 },
  reducedOut: { opacity: 0 },
};

const hairlineVariants: Variants = {
  initial: { scaleX: 0, opacity: 0 },
  intro: {
    scaleX: 1,
    opacity: 1,
    transition: { delay: 1.0, duration: 0.7, ease: EASE_ENTRANCE },
  },
  glide: {
    opacity: 0,
    scaleX: 0.75,
    transition: { duration: 0.4, ease: EASE_EXIT },
  },
  reducedIn: {
    scaleX: 1,
    opacity: 1,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const taglineVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  intro: {
    opacity: 1,
    y: 0,
    transition: { delay: 1.2, duration: 0.75, ease: EASE_ENTRANCE },
  },
  glide: {
    opacity: 0,
    y: -4,
    transition: { duration: 0.4, ease: EASE_EXIT },
  },
  reducedIn: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: 'easeOut' },
  },
  reducedOut: {
    opacity: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const progressVariants: Variants = {
  initial: { scaleX: 0, opacity: 1 },
  intro: {
    scaleX: 0.64,
    opacity: 1,
    transition: { duration: 2.2, ease: 'linear' },
  },
  glide: {
    scaleX: 1,
    opacity: 0,
    transition: {
      scaleX: { duration: 0.9, ease: 'linear' },
      opacity: { delay: 0.7, duration: 0.35, ease: EASE_EXIT },
    },
  },
  reducedIn: {
    scaleX: 0.67,
    opacity: 1,
    transition: { duration: 0.8, ease: 'linear' },
  },
  reducedOut: {
    scaleX: 1,
    opacity: 0,
    transition: { duration: 0.4, ease: 'linear' },
  },
};

const skipVariants: Variants = {
  initial: { opacity: 0 },
  intro: { opacity: 1, transition: { delay: 0.25, duration: 0.4, ease: EASE_ENTRANCE } },
  glide: { opacity: 0, transition: { duration: 0.3, ease: EASE_EXIT } },
  reducedIn: { opacity: 1, transition: { duration: 0.35, ease: 'easeOut' } },
  reducedOut: { opacity: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

function makeLetterVariants(index: number): Variants {
  const transition: Transition = {
    delay: 0.5 + index * 0.035,
    duration: 0.72,
    ease: EASE_ENTRANCE,
  };
  return {
    initial: { y: '110%', opacity: 0 },
    intro: { y: '0%', opacity: 1, transition },
    glide: {
      y: '0%',
      opacity: 1,
      transition: { duration: 0.35, ease: EASE_ENTRANCE },
    },
    reducedIn: {
      y: '0%',
      opacity: 1,
      transition: { duration: 0.5, ease: 'easeOut' },
    },
    reducedOut: {
      y: '0%',
      opacity: 1,
    },
  };
}

const LETTER_VARIANTS = WORDMARK_LETTERS.map((_, i) => makeLetterVariants(i));

export function IntroSplash({
  onPageRevealStart,
  onComplete,
}: IntroSplashProps) {
  const hookReduced = useReducedMotion();
  const [initialReduced] = useState<boolean>(getInitialReducedMotion);
  const prefersReducedMotion = hookReduced ?? initialReduced;

  const [stage, setStage] = useState<IntroStage>(() =>
    prefersReducedMotion ? 'reducedIn' : 'intro'
  );
  const [isFastSkip, setIsFastSkip] = useState(false);
  const [markDelta, setMarkDelta] = useState<GlideDelta>(IDENTITY_DELTA);
  const [wordmarkDelta, setWordmarkDelta] =
    useState<GlideDelta>(IDENTITY_DELTA);

  const markSlotRef = useRef<HTMLDivElement | null>(null);
  const wordmarkSlotRef = useRef<HTMLDivElement | null>(null);

  const glideStartedRef = useRef(false);
  const heroRevealTriggeredRef = useRef(false);
  const completedRef = useRef(false);

  const onPageRevealStartRef = useRef(onPageRevealStart);
  const onCompleteRef = useRef(onComplete);
  onPageRevealStartRef.current = onPageRevealStart;
  onCompleteRef.current = onComplete;

  const recomputeTargets = useCallback(() => {
    setMarkDelta(computeGlideDelta(markSlotRef.current, '[data-intro-logo-mark]'));
    setWordmarkDelta(
      computeGlideDelta(wordmarkSlotRef.current, '[data-intro-logo-wordmark]')
    );
  }, []);

  const triggerHeroReveal = useCallback(() => {
    if (heroRevealTriggeredRef.current) return;
    heroRevealTriggeredRef.current = true;
    onPageRevealStartRef.current();
  }, []);

  const finishIntro = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    writeIntroSeenFlag();
    triggerHeroReveal();
    clearPendingRootClass();
    onCompleteRef.current();
  }, [triggerHeroReveal]);

  const startGlide = useCallback(
    (fromUserSkip: boolean) => {
      if (glideStartedRef.current || completedRef.current) return;
      glideStartedRef.current = true;
      writeIntroSeenFlag();
      clearPendingRootClass();

      if (prefersReducedMotion) {
        triggerHeroReveal();
        setStage('reducedOut');
        return;
      }

      recomputeTargets();
      setIsFastSkip(fromUserSkip);
      setStage('glide');

      if (fromUserSkip) {
        triggerHeroReveal();
      } else {
        window.setTimeout(triggerHeroReveal, HERO_REVEAL_OFFSET_MS);
      }
    },
    [prefersReducedMotion, recomputeTargets, triggerHeroReveal]
  );

  // Measure target header logo rects initially and on resize / orientationchange.
  useLayoutEffect(() => {
    recomputeTargets();
  }, [recomputeTargets]);

  useEffect(() => {
    let active = true;
    const handleResize = () => {
      if (!active) return;
      window.requestAnimationFrame(recomputeTargets);
    };
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, {
      passive: true,
    });
    document.fonts?.ready?.then(() => {
      if (active) recomputeTargets();
    });
    return () => {
      active = false;
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, [recomputeTargets]);

  // Lock page scroll cleanly until unmount.
  useEffect(() => {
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

  // Coordinate preload (fonts + hero image capped at 1.2s) + sequence timing + 6s safety failsafe.
  useEffect(() => {
    let cancelled = false;

    const safetyTimer = window.setTimeout(() => {
      if (!cancelled) {
        finishIntro();
      }
    }, HARD_SAFETY_TIMEOUT_MS);

    const sequenceTimer = new Promise<void>((resolve) => {
      window.setTimeout(
        resolve,
        prefersReducedMotion ? REDUCED_HOLD_TOTAL_MS : GLIDE_TRIGGER_MS
      );
    });

    const preloadGate = prefersReducedMotion
      ? Promise.resolve()
      : preloadFontsAndHero();

    Promise.all([sequenceTimer, preloadGate]).then(() => {
      if (!cancelled) {
        startGlide(false);
      }
    });

    return () => {
      cancelled = true;
      window.clearTimeout(safetyTimer);
    };
  }, [finishIntro, prefersReducedMotion, startGlide]);

  // Allow Escape key to jump directly into the smooth glide.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        startGlide(true);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [startGlide]);

  const isGliding = stage === 'glide' || stage === 'reducedOut';
  const glideDuration = isFastSkip ? 0.85 : 1.15;
  const backdropDuration = isFastSkip ? 0.72 : 0.92;
  const backdropDelay = isFastSkip ? 0.08 : 0.3;

  const backdropVariants: Variants = useMemo(
    () => ({
      initial: { opacity: 1 },
      intro: { opacity: 1 },
      glide: {
        opacity: 0,
        transition: {
          delay: backdropDelay,
          duration: backdropDuration,
          ease: EASE_EXIT,
        },
      },
      reducedIn: { opacity: 1 },
      reducedOut: {
        opacity: 0,
        transition: { duration: 0.4, ease: 'easeOut' },
      },
    }),
    [backdropDelay, backdropDuration]
  );

  const reducedContainerVariants: Variants = useMemo(
    () => ({
      initial: { opacity: 0 },
      intro: { opacity: 1 },
      glide: { opacity: 1 },
      reducedIn: {
        opacity: 1,
        transition: { duration: 0.5, ease: 'easeOut' },
      },
      reducedOut: {
        opacity: 0,
        transition: { duration: 0.4, ease: 'easeOut' },
      },
    }),
    []
  );

  const glideTransition: Transition = useMemo(
    () => ({
      duration: glideDuration,
      ease: EASE_EXIT,
    }),
    [glideDuration]
  );

  const animatingWillChange = isGliding || stage === 'intro' ? 'transform, opacity' : 'auto';

  return (
    <motion.div
      role="status"
      aria-label="Loading Cohostal"
      initial="initial"
      animate={stage}
      onClick={() => startGlide(true)}
      className={`fixed inset-0 z-[9999] flex h-dvh min-h-screen w-full items-center justify-center overflow-hidden select-none pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] ${
        isGliding ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* Cream canvas backdrop that dissolves smoothly without hard cuts */}
      <motion.div
        aria-hidden="true"
        variants={backdropVariants}
        style={{ willChange: isGliding ? 'opacity' : 'auto' }}
        onAnimationComplete={(definition) => {
          if (definition === 'glide' || definition === 'reducedOut') {
            finishIntro();
          }
        }}
        className="fixed inset-0 bg-[#FAF9F6]"
      />

      {/* Skip control (first focusable element in DOM order) */}
      <motion.button
        type="button"
        variants={skipVariants}
        onClick={(event) => {
          event.stopPropagation();
          startGlide(true);
        }}
        tabIndex={isGliding ? -1 : 0}
        aria-label="Skip intro animation"
        style={{ willChange: animatingWillChange }}
        className={`fixed bottom-[max(1rem,calc(env(safe-area-inset-bottom)+0.75rem))] right-[max(1rem,calc(env(safe-area-inset-right)+0.75rem))] sm:bottom-7 sm:right-8 z-20 inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full px-4 py-2 text-xs sm:text-sm font-medium tracking-wide text-[#1C1E1C]/60 transition-colors hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] ${
          isGliding ? 'pointer-events-none' : 'cursor-pointer'
        }`}
      >
        Skip
      </motion.button>

      {/* Soft centered green radial glow */}
      <motion.div
        aria-hidden="true"
        variants={glowVariants}
        style={{
          background:
            'radial-gradient(circle, rgba(30,77,59,0.08) 0%, rgba(30,77,59,0.03) 48%, rgba(30,77,59,0) 72%)',
          willChange: animatingWillChange,
        }}
        className="pointer-events-none absolute left-1/2 top-1/2 z-[1] h-[min(78vw,420px)] w-[min(78vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-full"
      />

      {/* Main centered lockup */}
      <motion.div
        variants={reducedContainerVariants}
        className="relative z-10 flex max-w-full flex-col items-center justify-center px-6 text-center gap-3.5 sm:gap-4 [@media(max-height:480px)]:gap-2"
      >
        {/* Static measurement slot for the house mark */}
        <div
          ref={markSlotRef}
          style={{
            width: 'clamp(64px, 20vw, 104px)',
            height: 'clamp(64px, 20vw, 104px)',
          }}
          className="relative flex items-center justify-center [@media(max-height:480px)]:!h-[64px] [@media(max-height:480px)]:!w-[64px]"
        >
          {/* Breath ring expanding outward */}
          <motion.span
            aria-hidden="true"
            variants={breathRingVariants}
            style={{ willChange: animatingWillChange }}
            className="pointer-events-none absolute inset-0 rounded-full border border-[#1E4D3B]/20"
          />

          {/* Shared-geometry glide transform wrapper */}
          <motion.div
            initial={IDENTITY_DELTA}
            animate={
              stage === 'glide'
                ? {
                    x: markDelta.x,
                    y: markDelta.y,
                    scale: markDelta.scale,
                  }
                : IDENTITY_DELTA
            }
            transition={stage === 'glide' ? glideTransition : { duration: 0 }}
            style={{
              transformOrigin: '50% 50%',
              willChange: stage === 'glide' ? 'transform' : 'auto',
            }}
            className="h-full w-full"
          >
            <motion.div
              variants={houseScaleEntranceVariants}
              style={{ willChange: animatingWillChange }}
              className="h-full w-full"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
                className="h-full w-full overflow-visible"
              >
                {/* Bottom-up green clip-path fill for the breath moment */}
                <motion.path
                  d={HOUSE_OUTLINE_PATH}
                  fill="#1E4D3B"
                  variants={houseClipFillVariants}
                />

                {/* Accent green stroke drawing in */}
                <motion.path
                  d={HOUSE_OUTLINE_PATH}
                  stroke="#1E4D3B"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  variants={houseGreenStrokeVariants}
                />

                {/* Header ink stroke cross-fading cleanly during the glide */}
                <motion.path
                  d={HOUSE_OUTLINE_PATH}
                  stroke="#1C1E1C"
                  strokeWidth="1.9"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  variants={houseInkStrokeVariants}
                />
              </svg>
            </motion.div>
          </motion.div>
        </div>

        {/* Wordmark + hairline + tagline stack */}
        <div className="flex flex-col items-center gap-2 sm:gap-2.5 [@media(max-height:480px)]:gap-1.5">
          {/* Static measurement slot matching Header wordmark typography */}
          <div ref={wordmarkSlotRef} className="inline-flex items-center justify-center">
            <motion.div
              initial={IDENTITY_DELTA}
              animate={
                stage === 'glide'
                  ? {
                      x: wordmarkDelta.x,
                      y: wordmarkDelta.y,
                      scale: wordmarkDelta.scale,
                    }
                  : IDENTITY_DELTA
              }
              transition={stage === 'glide' ? glideTransition : { duration: 0 }}
              style={{
                transformOrigin: '50% 50%',
                willChange: stage === 'glide' ? 'transform' : 'auto',
              }}
            >
              <div aria-label="Cohostal" className="overflow-hidden">
                <div
                  aria-hidden="true"
                  style={{
                    fontSize: 'clamp(30px, 8.5vw, 56px)',
                    lineHeight: 1.4,
                  }}
                  className="inline-flex items-baseline justify-center whitespace-nowrap font-display font-semibold tracking-tight text-[#1C1E1C]"
                >
                  {WORDMARK_LETTERS.map((letter, index) => (
                    <motion.span
                      key={`${letter}-${index}`}
                      variants={LETTER_VARIANTS[index]}
                      style={{ willChange: animatingWillChange }}
                      className="inline-block"
                    >
                      {letter}
                    </motion.span>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>

          {/* Center-out thin green hairline */}
          <motion.div
            aria-hidden="true"
            variants={hairlineVariants}
            style={{ willChange: animatingWillChange }}
            className="h-px w-24 sm:w-32 origin-center bg-[#1E4D3B]/35"
          />

          {/* Tagline */}
          <motion.p
            variants={taglineVariants}
            style={{ willChange: animatingWillChange }}
            className="max-w-[260px] sm:max-w-none text-center font-sans text-[13px] sm:text-sm font-medium tracking-[0.06em] text-[#1C1E1C]/65 leading-snug"
          >
            Furnished stays, ready to live in.
          </motion.p>
        </div>
      </motion.div>

      {/* Subtle 2px green progress hairline along bottom */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-20 h-[2px] w-full overflow-hidden"
      >
        <motion.div
          variants={progressVariants}
          style={{ willChange: animatingWillChange }}
          className="h-full w-full origin-left bg-[#1E4D3B]/20"
        />
      </div>
    </motion.div>
  );
}
