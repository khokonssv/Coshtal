import { useRef, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Building2,
  Calculator,
  CalendarClock,
  Wifi,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { Reveal } from '../components/motion/Reveal';
import { ResidencesCarousel } from '../components/ResidencesCarousel';
import { Link } from '../context/RouterContext';
import {
  BUTTON_HOVER_TRANSITION,
  DURATIONS,
  EASE_SMOOTH,
  fadeUp,
  stagger,
  VIEWPORT_ONCE,
} from '../lib/motion';

const VALUE_PILLARS = [
  {
    icon: Building2,
    metric: '8 Residences',
    label: 'Curated Studios to 3-Bed Homes',
    detail: 'Individually designed furnished homes across five coastal neighborhoods.',
  },
  {
    icon: CalendarClock,
    metric: '30+ Nights',
    label: 'Flexible Medium-Term Terms',
    detail: 'Structured for corporate projects, medical contracts, and relocations.',
  },
  {
    icon: Wifi,
    metric: 'All-Inclusive',
    label: 'Utilities & 1 Gbps Fiber',
    detail: 'Electricity, water, municipal services, and workspace internet bundled.',
  },
  {
    icon: Calculator,
    metric: 'Direct Desk',
    label: 'Automated Real-Time Quoting',
    detail: 'Immediate USD rate calculations or direct owner review when needed.',
  },
];

export function HomePage() {
  const [heroImageFailed, setHeroImageFailed] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const heroImageRef = useRef<HTMLDivElement | null>(null);

  const { scrollYProgress } = useScroll({
    target: heroImageRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], [-14, 18]);

  const heroStaggerItem = fadeUp(prefersReducedMotion, {
    distance: 20,
    duration: 0.65,
  });

  const ctaMotionVariants = {
    rest: { y: 0 },
    hover: prefersReducedMotion ? { y: 0 } : { y: -2 },
    tap: prefersReducedMotion ? { scale: 1 } : { scale: 0.985 },
  };

  const arrowNudgeVariants = {
    rest: { x: 0, y: 0 },
    hover: prefersReducedMotion ? { x: 0, y: 0 } : { x: 1.5, y: -1.5 },
  };

  return (
    <div>
      <section className="mx-auto max-w-[1280px] px-4 pt-3 pb-14 sm:px-6 md:pt-0 md:-mt-[74px] sm:pb-18">
        <div
          ref={heroImageRef}
          className="relative min-h-[520px] sm:min-h-[580px] lg:min-h-[650px] overflow-hidden rounded-[26px] bg-[#EFECE5] shadow-[var(--shadow-card)] flex items-center"
        >
          {/* Full-bleed architectural hero photography */}
          {!heroImageFailed ? (
            <motion.div
              style={prefersReducedMotion ? undefined : { y: heroParallaxY }}
              className="absolute -inset-y-6 inset-x-0"
            >
              <motion.img
                src="/src/assets/images/hero_coastal_residence_1796575783254.jpg"
                alt="Sunlit Cohostal furnished residence living room overlooking calm bay water"
                loading="eager"
                decoding="async"
                fetchPriority="high"
                referrerPolicy="no-referrer"
                onError={() => setHeroImageFailed(true)}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 1.09 }
                }
                animate={{
                  opacity: 1,
                  scale: prefersReducedMotion ? 1 : 1.03,
                }}
                transition={{
                  duration: prefersReducedMotion
                    ? DURATIONS.reduced
                    : DURATIONS.heroReveal,
                  ease: EASE_SMOOTH,
                }}
                className="h-full w-full object-cover object-center will-change-transform brightness-[1.03] contrast-[0.96] saturate-[0.88] sepia-[0.07]"
              />
            </motion.div>
          ) : (
            <div className="absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFECE5] to-[#E2DDD0] text-[#525651]">
              <Building2 className="h-8 w-8" aria-hidden="true" />
              <span className="text-sm font-medium">
                Cohostal Coastal Residences
              </span>
            </div>
          )}

          {/* Cohesive warm canvas tint + balanced horizontal & top-notch scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FAF9F6]/22"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#FAF9F6]/86 via-[#FAF9F6]/58 via-48% to-[#FAF9F6]/32"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-28 bg-gradient-to-b from-[#FAF9F6]/82 via-[#FAF9F6]/42 to-transparent md:block"
          />

          {/* Left-aligned hero content */}
          <motion.div
            variants={stagger(DURATIONS.heroStagger, 0.06)}
            initial="hidden"
            animate="visible"
            className="relative z-10 w-full px-7 py-14 sm:px-12 md:pt-28 md:pb-16 lg:px-16"
          >
            <div className="flex max-w-[540px] flex-col gap-5 sm:gap-6">
              <motion.div
                variants={heroStaggerItem}
                className="flex items-center gap-4"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#525651]">
                  Furnished Medium-Term Stays
                </p>
                <span
                  aria-hidden="true"
                  className="hidden h-px w-16 bg-[#1C1E1C]/25 sm:block"
                />
              </motion.div>

              <div className="overflow-hidden">
                <motion.h1
                  variants={{
                    hidden: {
                      opacity: 0,
                      y: prefersReducedMotion ? 0 : 28,
                    },
                    visible: {
                      opacity: 1,
                      y: 0,
                      transition: {
                        duration: prefersReducedMotion ? DURATIONS.reduced : 0.72,
                        ease: EASE_SMOOTH,
                      },
                    },
                  }}
                  className="font-display text-[clamp(2.25rem,4.3vw,3.55rem)] font-semibold leading-[1.08] tracking-tight [text-wrap:balance]"
                >
                  <span className="text-[#1C1E1C]">
                    Turnkey furnished residences{' '}
                  </span>
                  <span className="text-[#1E4D3B]">
                    built for extended living
                  </span>
                </motion.h1>
              </div>

              <motion.p
                variants={heroStaggerItem}
                className="max-w-md text-[15px] sm:text-base text-[#373B36] leading-relaxed"
              >
                Thoughtfully outfitted studios, architectural lofts, and
                multi-bedroom townhomes for business travel, relocations, and
                insurance housing.
              </motion.p>

              <motion.div
                variants={heroStaggerItem}
                className="pt-2 flex flex-wrap items-center gap-4"
              >
                <motion.div
                  className="inline-flex"
                  variants={ctaMotionVariants}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  transition={BUTTON_HOVER_TRANSITION}
                >
                  <Link
                    to="/listings"
                    className="inline-flex min-h-[50px] items-center justify-center gap-3.5 rounded-full bg-[#1E4D3B] pl-6 pr-2 py-1.5 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] whitespace-nowrap shrink-0"
                  >
                    <span>Explore Residences</span>
                    <motion.span
                      variants={arrowNudgeVariants}
                      transition={BUTTON_HOVER_TRANSITION}
                      className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#1E4D3B]"
                    >
                      <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                    </motion.span>
                  </Link>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        </div>

        <motion.div
          variants={stagger(0.09)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="mx-auto mt-12 grid max-w-[1160px] grid-cols-1 gap-6 border-t border-[#E7E4DC] px-1 pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E7E4DC] sm:px-2"
        >
          {VALUE_PILLARS.map((pillar, index) => {
            const Icon = pillar.icon;
            return (
              <motion.div
                key={pillar.metric}
                variants={fadeUp(prefersReducedMotion, {
                  distance: 20,
                  duration: 0.55,
                })}
                className={`flex flex-col gap-1.5 ${
                  index === 0 ? 'lg:pr-6' : 'lg:px-6'
                } ${index === VALUE_PILLARS.length - 1 ? 'lg:pr-0' : ''}`}
              >
                <div className="mb-1 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4F1] text-[#1E4D3B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <span className="font-display text-lg font-semibold text-[#1C1E1C] tabular-nums">
                  {pillar.metric}
                </span>
                <span className="text-sm font-medium text-[#1E4D3B]">
                  {pillar.label}
                </span>
                <p className="mt-0.5 text-xs text-[#525651] leading-relaxed">
                  {pillar.detail}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <ResidencesCarousel />

      <section
        aria-labelledby="quoting-title"
        className="border-t border-[#E7E4DC] bg-[#FAF9F6]"
      >
        <div className="mx-auto flex max-w-[1200px] flex-col gap-12 px-5 py-18 sm:gap-16 sm:px-6 sm:py-24 lg:py-26">
          <Reveal className="flex flex-wrap items-end justify-between gap-8">
            <div className="flex max-w-[640px] flex-1 basis-[420px] flex-col gap-5">
              <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1F4D3F]">
                Quoting
              </span>
              <h2
                id="quoting-title"
                className="font-display text-[clamp(2.25rem,5vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14201C]"
              >
                How Cohostal quoting works
              </h2>
              <p className="text-lg sm:text-[19px] leading-[1.6] text-[#4F5C57]">
                Transparent monthly pricing, calculated by our quoting workflow
                for every guest inquiry. Three steps from browsing to a quote
                you can read line by line.
              </p>
            </div>

            <Link
              to="/how-it-works"
              className="inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-[#CFD8D3] bg-white px-[22px] py-3.5 text-base font-medium text-[#14201C] transition-colors duration-150 hover:border-[#1F4D3F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] whitespace-nowrap shrink-0"
            >
              <span>Read full stay guide</span>
              <ArrowRight className="h-[18px] w-[18px]" aria-hidden="true" />
            </Link>
          </Reveal>

          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="flex flex-wrap items-stretch gap-x-7 gap-y-8"
          >
            {/* Step 01 */}
            <motion.article
              variants={fadeUp(prefersReducedMotion, {
                distance: 24,
                duration: 0.6,
              })}
              className="flex min-w-0 flex-1 basis-[320px] flex-col gap-6"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#1F4D3F] bg-white font-display text-[15px] font-semibold text-[#1F4D3F] tabular-nums">
                  01
                </div>
                <div className="h-px flex-1 bg-[#D5DBD6]" />
              </div>

              <div className="flex flex-1 flex-col gap-7 rounded-[24px] border border-[#E4E1D6] bg-white px-3.5 pt-3.5 pb-8">
                <div className="flex min-h-[200px] flex-col items-start justify-center gap-5 rounded-[14px] bg-[#EAF0EC] p-5 sm:h-[200px] sm:flex-row sm:items-center">
                  <svg
                    width="116"
                    height="116"
                    viewBox="0 0 116 116"
                    fill="none"
                    stroke="#1F4D3F"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="shrink-0"
                    aria-hidden="true"
                  >
                    <rect x="6" y="6" width="104" height="104" rx="4" />
                    <path d="M6 64h44M72 64h38M60 6v36M60 64v46" />
                    <path d="M50 64a10 10 0 0 1 10-10" strokeDasharray="3 3" />
                    <rect
                      x="74"
                      y="78"
                      width="24"
                      height="18"
                      rx="2"
                      fill="#fff"
                    />
                  </svg>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#1F4D3F]">
                      Floorplans
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#1F4D3F]">
                      Neighborhoods
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#1F4D3F]">
                      Workspaces
                    </span>
                    <span className="rounded-full bg-white px-3 py-1.5 text-[13px] font-medium text-[#1F4D3F]">
                      Layouts
                    </span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 px-[18px]">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#14201C]">
                    Explore residences
                  </h3>
                  <p className="text-base leading-[1.65] text-[#4F5C57]">
                    Compare floorplans, neighborhoods, workspaces and layouts
                    across our eight furnished properties.
                  </p>
                </div>
              </div>
            </motion.article>

            {/* Step 02 */}
            <motion.article
              variants={fadeUp(prefersReducedMotion, {
                distance: 24,
                duration: 0.6,
              })}
              className="flex min-w-0 flex-1 basis-[320px] flex-col gap-6"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#1F4D3F] bg-white font-display text-[15px] font-semibold text-[#1F4D3F] tabular-nums">
                  02
                </div>
                <div className="h-px flex-1 bg-[#D5DBD6]" />
              </div>

              <div className="flex flex-1 flex-col gap-7 rounded-[24px] border border-[#E4E1D6] bg-white px-3.5 pt-3.5 pb-8">
                <div className="flex h-[200px] flex-col justify-center gap-2.5 rounded-[14px] bg-[#EAF0EC] p-5">
                  <div className="flex gap-2.5">
                    <div className="flex flex-1 items-center justify-between gap-3 rounded-[10px] bg-white px-3.5 py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                          Check-in
                        </span>
                        <span className="text-[15px] font-medium text-[#14201C]">
                          Select date
                        </span>
                      </div>
                    </div>
                    <div className="flex flex-1 items-center justify-between gap-3 rounded-[10px] bg-white px-3.5 py-2.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                          Check-out
                        </span>
                        <span className="text-[15px] font-medium text-[#14201C]">
                          Select date
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-[10px] bg-white px-3.5 py-2.5">
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                        Stay purpose
                      </span>
                      <span className="text-[15px] font-medium text-[#14201C]">
                        Tell us why you are visiting
                      </span>
                    </div>
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="#1F4D3F"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M6 9l6 6 6-6" />
                    </svg>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 px-[18px]">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#14201C]">
                    Submit stay dates
                  </h3>
                  <p className="text-base leading-[1.65] text-[#4F5C57]">
                    Select your residence, enter check-in and check-out dates,
                    and share your stay purpose so we can prepare your quote.
                  </p>
                </div>
              </div>
            </motion.article>

            {/* Step 03 */}
            <motion.article
              variants={fadeUp(prefersReducedMotion, {
                distance: 24,
                duration: 0.6,
              })}
              className="flex min-w-0 flex-1 basis-[320px] flex-col gap-6"
            >
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border-[1.5px] border-[#1F4D3F] bg-[#1F4D3F] font-display text-[15px] font-semibold text-white tabular-nums">
                  03
                </div>
                <div className="h-px flex-1 bg-[#D5DBD6]" />
              </div>

              <div className="flex flex-1 flex-col gap-7 rounded-[24px] border border-[#E4E1D6] bg-white px-3.5 pt-3.5 pb-8">
                <div className="flex h-[200px] flex-col justify-center rounded-[14px] bg-[#EAF0EC] p-5">
                  <div className="flex flex-col gap-1.5 rounded-[12px] bg-white px-4 py-3.5 text-sm">
                    <div className="flex justify-between">
                      <span className="text-[#4F5C57]">Monthly rate</span>
                      <span className="font-medium text-[#14201C] tabular-nums">
                        $X,XXX
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#4F5C57]">Cleaning fee</span>
                      <span className="font-medium text-[#14201C] tabular-nums">
                        $XXX
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#4F5C57]">Deposit</span>
                      <span className="font-medium text-[#14201C] tabular-nums">
                        $X,XXX
                      </span>
                    </div>
                    <div className="my-1 h-px bg-[#E4E1D6]" />
                    <div className="flex justify-between font-semibold">
                      <span className="text-[#14201C]">
                        Estimated total (USD)
                      </span>
                      <span className="font-semibold text-[#14201C] tabular-nums">
                        $X,XXX
                      </span>
                    </div>
                  </div>
                  <div className="mt-2.5 inline-flex items-center gap-2 self-start text-[13px] font-medium text-[#1F4D3F]">
                    <svg
                      width="16"
                      height="16"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="3" y="5" width="18" height="14" rx="2" />
                      <path d="M3 7l9 6 9-6" />
                    </svg>
                    <span>Quote sent to your email</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 px-[18px]">
                  <h3 className="font-display text-2xl font-semibold tracking-[-0.015em] text-[#14201C]">
                    Check your inbox for the quote
                  </h3>
                  <p className="text-base leading-[1.65] text-[#4F5C57]">
                    We email you the monthly rate, cleaning fee, deposit and
                    estimated total in USD. Check your inbox.
                  </p>
                </div>
              </div>
            </motion.article>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
