import { type PointerEvent, useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const HIGHLIGHTS_EASE = [0.2, 0.7, 0.2, 1] as const;
const HIGHLIGHTS_HOVER_EASE = [0.22, 1, 0.36, 1] as const;

const TWINKLE_WINDOWS = [
  { x: 7, y: 7.5, w: 2, h: 2, delay: 0 },
  { x: 10, y: 7.5, w: 2, h: 2, delay: 0.5 },
  { x: 7, y: 11, w: 2, h: 2, delay: 1.1 },
  { x: 10, y: 11, w: 2, h: 2, delay: 1.7 },
  { x: 7, y: 14.5, w: 2, h: 2, delay: 2.2 },
  { x: 10, y: 14.5, w: 2, h: 2, delay: 0.8 },
  { x: 16.2, y: 13, w: 1.8, h: 2, delay: 1.4 },
  { x: 16.2, y: 16.5, w: 1.8, h: 2, delay: 2.6 },
] as const;

const KEYPAD_DOTS = [
  { cx: 9, cy: 11, delay: 0 },
  { cx: 12, cy: 11, delay: 0.3 },
  { cx: 15, cy: 11, delay: 0.6 },
  { cx: 9, cy: 14.5, delay: 1.5 },
  { cx: 12, cy: 14.5, delay: 1.2 },
  { cx: 15, cy: 14.5, delay: 0.9 },
  { cx: 9, cy: 18, delay: 1.8 },
  { cx: 12, cy: 18, delay: 2.1 },
  { cx: 15, cy: 18, delay: 2.4 },
] as const;

function easeOutCubicBezier(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

function useCountUp(
  target: number,
  active: boolean,
  durationMs: number,
  delayMs: number,
  reducedMotion: boolean
): number {
  const [value, setValue] = useState(() => (reducedMotion ? target : 0));

  useEffect(() => {
    if (reducedMotion) {
      setValue(target);
      return;
    }
    if (!active) return;

    let rafId = 0;
    const timeoutId = window.setTimeout(() => {
      const start = performance.now();
      const tick = (now: number) => {
        const progress = Math.min(1, (now - start) / durationMs);
        const eased = easeOutCubicBezier(progress);
        setValue(Math.round(target * eased));
        if (progress < 1) {
          rafId = window.requestAnimationFrame(tick);
        }
      };
      rafId = window.requestAnimationFrame(tick);
    }, delayMs);

    return () => {
      window.clearTimeout(timeoutId);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [active, delayMs, durationMs, reducedMotion, target]);

  return value;
}

export function HighlightsSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [hoveredCard, setHoveredCard] = useState<number | null>(null);
  const nightsHovered = hoveredCard === 1;

  const countResidences = useCountUp(
    8,
    isInView,
    1400,
    500,
    prefersReducedMotion
  );
  const countNights = useCountUp(
    30,
    isInView,
    1600,
    600,
    prefersReducedMotion
  );

  function cardEntrance(delaySeconds: number) {
    if (prefersReducedMotion) return {};
    return {
      initial: { opacity: 0, y: 32 },
      animate: isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 },
      transition: {
        duration: 0.8,
        delay: delaySeconds,
        ease: HIGHLIGHTS_EASE,
      },
    };
  }

  function cardHoverMotion(idx: number) {
    const isHovered = hoveredCard === idx;
    const isDimmed = hoveredCard !== null && !isHovered;
    return {
      onPointerEnter: (e: PointerEvent<HTMLElement>) => {
        if (e.pointerType !== 'touch') {
          setHoveredCard(idx);
        }
      },
      onPointerLeave: () => {
        setHoveredCard((prev) => (prev === idx ? null : prev));
      },
      animate: prefersReducedMotion
        ? {
            opacity: isDimmed ? 0.78 : 1,
            borderColor: isHovered ? '#1F4D3F' : '#E4E1D6',
          }
        : {
            y: isHovered ? -8 : 0,
            opacity: isDimmed ? 0.78 : 1,
            borderColor: isHovered ? '#1F4D3F' : '#E4E1D6',
            boxShadow: isHovered
              ? '0 22px 40px rgba(20, 32, 28, 0.12)'
              : '0 0 0 rgba(20, 32, 28, 0)',
          },
      transition: {
        duration: prefersReducedMotion ? 0.15 : 0.44,
        ease: HIGHLIGHTS_HOVER_EASE,
      },
    };
  }

  function topBarMotion(idx: number) {
    const isHovered = hoveredCard === idx;
    return {
      animate: prefersReducedMotion
        ? undefined
        : { scaleX: isHovered ? 1 : 0.2 },
      transition: {
        duration: 0.5,
        ease: HIGHLIGHTS_HOVER_EASE,
      },
    };
  }

  function iconBadgeMotion(idx: number) {
    const isHovered = hoveredCard === idx;
    return {
      animate: prefersReducedMotion
        ? {
            backgroundColor: isHovered ? '#1F4D3F' : '#EAF0EC',
            color: isHovered ? '#FFFFFF' : '#1F4D3F',
          }
        : {
            rotate: isHovered ? -6 : 0,
            scale: isHovered ? 1.06 : 1,
            backgroundColor: isHovered ? '#1F4D3F' : '#EAF0EC',
            color: isHovered ? '#FFFFFF' : '#1F4D3F',
          },
      transition: {
        duration: prefersReducedMotion ? 0.15 : 0.42,
        ease: HIGHLIGHTS_HOVER_EASE,
      },
    };
  }

  return (
    <section
      ref={sectionRef}
      id="highlights"
      aria-labelledby="highlights-title"
      className="bg-[#FAF9F6] px-5 pt-10 pb-[72px] text-[#14201C] sm:px-8 sm:pt-16 sm:pb-[104px]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 sm:gap-14">
        {/* Header */}
        <div className="flex flex-col gap-7">
          <motion.div
            aria-hidden="true"
            initial={prefersReducedMotion ? false : { scaleX: 0 }}
            animate={
              prefersReducedMotion
                ? undefined
                : isInView
                  ? { scaleX: 1 }
                  : { scaleX: 0 }
            }
            transition={{
              duration: 1.2,
              delay: 0.1,
              ease: HIGHLIGHTS_EASE,
            }}
            className="h-px origin-left bg-[#D5DBD6]"
          />

          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
            animate={
              prefersReducedMotion
                ? undefined
                : isInView
                  ? { opacity: 1, y: 0 }
                  : { opacity: 0, y: 32 }
            }
            transition={{ duration: 0.8, ease: HIGHLIGHTS_EASE }}
            className="flex max-w-[640px] flex-col gap-3"
          >
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              At a glance
            </span>
            <h2
              id="highlights-title"
              className="font-display text-[clamp(30px,4vw,40px)] font-semibold leading-[1.12] tracking-[-0.02em] text-[#14201C]"
            >
              The essentials, up front
            </h2>
          </motion.div>
        </div>

        {/* Cards */}
        <div
          onPointerLeave={() => setHoveredCard(null)}
          className="flex flex-wrap gap-5"
        >
          {/* Card 1: 8 Residences */}
          <motion.div
            {...cardEntrance(0.15)}
            className="flex min-w-0 flex-1 basis-full sm:basis-[250px]"
          >
            <motion.article
              {...cardHoverMotion(0)}
              style={{ willChange: 'transform, opacity' }}
              className="relative flex w-full flex-col gap-3.5 overflow-hidden rounded-[24px] border border-[#E4E1D6] bg-white px-6 pt-9 pb-8 sm:px-7 sm:pt-10"
            >
              <motion.span
                aria-hidden="true"
                {...topBarMotion(0)}
                className="absolute top-0 left-0 h-[3px] w-full origin-left bg-[#1F4D3F]"
              />
              <motion.div
                {...iconBadgeMotion(0)}
                className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF0EC] text-[#1F4D3F]"
              >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M4 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16M14 21V10h5a1 1 0 0 1 1 1v10M3 21h18" />
                <g fill="currentColor" stroke="none">
                  {TWINKLE_WINDOWS.map((win, idx) => (
                    <motion.rect
                      key={idx}
                      x={win.x}
                      y={win.y}
                      width={win.w}
                      height={win.h}
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: [0.25, 1, 0.25] }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              duration: 3.2,
                              delay: win.delay,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                    />
                  ))}
                </g>
              </svg>
              </motion.div>
            <h3 className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              <span className="sr-only">8</span>
              <span aria-hidden="true" className="tabular-nums">
                {countResidences}
              </span>{' '}
              Residences
            </h3>
            <p
              className={`text-[17px] font-medium transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                hoveredCard === 0 ? 'text-[#14201C]' : 'text-[#1F4D3F]'
              }`}
            >
              Curated studios to 3-bed homes
            </p>
            <p className="text-[15.5px] leading-[1.65] text-[#4F5C57]">
              Individually designed furnished homes across five coastal
              neighborhoods.
            </p>
            </motion.article>
          </motion.div>

          {/* Card 2: 30+ Nights */}
          <motion.div
            {...cardEntrance(0.27)}
            className="flex min-w-0 flex-1 basis-full sm:basis-[250px]"
          >
            <motion.article
              {...cardHoverMotion(1)}
              style={{ willChange: 'transform, opacity' }}
              className="relative flex w-full flex-col gap-3.5 overflow-hidden rounded-[24px] border border-[#E4E1D6] bg-white px-6 pt-9 pb-8 sm:px-7 sm:pt-10"
            >
              <motion.span
                aria-hidden="true"
                {...topBarMotion(1)}
                className="absolute top-0 left-0 h-[3px] w-full origin-left bg-[#1F4D3F]"
              />
              <motion.div
                {...iconBadgeMotion(1)}
                className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF0EC] text-[#1F4D3F]"
              >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="3" y="4" width="18" height="17" rx="2" />
                <path d="M3 9h18M8 2.5v3M16 2.5v3" />
                <circle cx="12" cy="15" r="3.6" />
                <path d="M12 15h1.5" />
                <motion.path
                  d="M12 15v-2.1"
                  style={{ transformOrigin: '12px 15px' }}
                  animate={
                    prefersReducedMotion ? undefined : { rotate: 360 }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: nightsHovered ? 1.2 : 6,
                          repeat: Infinity,
                          ease: 'linear',
                        }
                  }
                />
              </svg>
              </motion.div>
            <h3 className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              <span className="sr-only">30+</span>
              <span aria-hidden="true" className="tabular-nums">
                {countNights}+
              </span>{' '}
              Nights
            </h3>
            <p
              className={`text-[17px] font-medium transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                hoveredCard === 1 ? 'text-[#14201C]' : 'text-[#1F4D3F]'
              }`}
            >
              Flexible medium-term terms
            </p>
            <p className="text-[15.5px] leading-[1.65] text-[#4F5C57]">
              Structured for corporate projects, medical contracts, and
              relocations.
            </p>
            </motion.article>
          </motion.div>

          {/* Card 3: All-inclusive */}
          <motion.div
            {...cardEntrance(0.39)}
            className="flex min-w-0 flex-1 basis-full sm:basis-[250px]"
          >
            <motion.article
              {...cardHoverMotion(2)}
              style={{ willChange: 'transform, opacity' }}
              className="relative flex w-full flex-col gap-3.5 overflow-hidden rounded-[24px] border border-[#E4E1D6] bg-white px-6 pt-9 pb-8 sm:px-7 sm:pt-10"
            >
              <motion.span
                aria-hidden="true"
                {...topBarMotion(2)}
                className="absolute top-0 left-0 h-[3px] w-full origin-left bg-[#1F4D3F]"
              />
              <motion.div
                {...iconBadgeMotion(2)}
                className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF0EC] text-[#1F4D3F]"
              >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <motion.path
                  d="M1.42 9a16 16 0 0 1 21.16 0"
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: [0.2, 1, 0.2] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 2.4,
                          delay: 0.5,
                          times: [0, 0.3, 1],
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                />
                <motion.path
                  d="M5 12.55a11 11 0 0 1 14.08 0"
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: [0.2, 1, 0.2] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 2.4,
                          delay: 0.25,
                          times: [0, 0.3, 1],
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                />
                <motion.path
                  d="M8.53 16.11a6 6 0 0 1 6.95 0"
                  animate={
                    prefersReducedMotion
                      ? { opacity: 1 }
                      : { opacity: [0.2, 1, 0.2] }
                  }
                  transition={
                    prefersReducedMotion
                      ? undefined
                      : {
                          duration: 2.4,
                          delay: 0,
                          times: [0, 0.3, 1],
                          repeat: Infinity,
                          ease: 'easeInOut',
                        }
                  }
                />
                <circle cx="12" cy="20" r="1" fill="currentColor" />
              </svg>
              </motion.div>
            <h3 className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              All-inclusive
            </h3>
            <p
              className={`text-[17px] font-medium transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                hoveredCard === 2 ? 'text-[#14201C]' : 'text-[#1F4D3F]'
              }`}
            >
              Utilities &amp; 1 Gbps fiber
            </p>
            <p className="text-[15.5px] leading-[1.65] text-[#4F5C57]">
              Electricity, water, municipal services, and workspace internet
              bundled.
            </p>
            </motion.article>
          </motion.div>

          {/* Card 4: Direct desk */}
          <motion.div
            {...cardEntrance(0.51)}
            className="flex min-w-0 flex-1 basis-full sm:basis-[250px]"
          >
            <motion.article
              {...cardHoverMotion(3)}
              style={{ willChange: 'transform, opacity' }}
              className="relative flex w-full flex-col gap-3.5 overflow-hidden rounded-[24px] border border-[#E4E1D6] bg-white px-6 pt-9 pb-8 sm:px-7 sm:pt-10"
            >
              <motion.span
                aria-hidden="true"
                {...topBarMotion(3)}
                className="absolute top-0 left-0 h-[3px] w-full origin-left bg-[#1F4D3F]"
              />
              <motion.div
                {...iconBadgeMotion(3)}
                className="mb-2.5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EAF0EC] text-[#1F4D3F]"
              >
              <svg
                width="28"
                height="28"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.7"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <rect x="5" y="2.5" width="14" height="19" rx="2" />
                <path d="M8.5 6.5h7" />
                <g fill="currentColor" stroke="none">
                  {KEYPAD_DOTS.map((dot, idx) => (
                    <motion.circle
                      key={idx}
                      cx={dot.cx}
                      cy={dot.cy}
                      r="1"
                      animate={
                        prefersReducedMotion
                          ? { opacity: 1 }
                          : { opacity: [0.25, 1, 0.25] }
                      }
                      transition={
                        prefersReducedMotion
                          ? undefined
                          : {
                              duration: 3.6,
                              delay: dot.delay,
                              times: [0, 0.15, 1],
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }
                      }
                    />
                  ))}
                </g>
              </svg>
              </motion.div>
            <h3 className="font-display text-[30px] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              Direct desk
            </h3>
            <p
              className={`text-[17px] font-medium transition-colors duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                hoveredCard === 3 ? 'text-[#14201C]' : 'text-[#1F4D3F]'
              }`}
            >
              Automated quoting
            </p>
            <p className="text-[15.5px] leading-[1.65] text-[#4F5C57]">
              Itemized USD rate calculations sent by email, or direct owner
              review when needed.
            </p>
            </motion.article>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
