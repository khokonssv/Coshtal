import { useEffect, useRef, useState } from 'react';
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
import { useIntro } from '../context/IntroContext';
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
  const [isDesktopParallax, setIsDesktopParallax] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : true
  );
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isHoldingHero, introWasShown } = useIntro();
  const heroImageRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateParallaxFlag = () => {
      setIsDesktopParallax(window.innerWidth >= 768);
    };
    updateParallaxFlag();
    window.addEventListener('resize', updateParallaxFlag, { passive: true });
    return () => window.removeEventListener('resize', updateParallaxFlag);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroImageRef,
    offset: ['start start', 'end start'],
  });
  const heroParallaxY = useTransform(scrollYProgress, [0, 1], [-14, 18]);

  const heroStaggerItem = fadeUp(prefersReducedMotion, {
    distance: introWasShown ? 16 : 20,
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
      <section className="mx-auto max-w-[1280px] px-4 pt-3 pb-10 sm:px-6 sm:pt-4 md:pt-0 md:-mt-[74px] sm:pb-18">
        <div
          ref={heroImageRef}
          className="relative flex min-h-[440px] sm:min-h-[580px] lg:min-h-[650px] items-center overflow-hidden rounded-[22px] sm:rounded-[26px] bg-[#EFECE5] shadow-[var(--shadow-card)]"
        >
          {/* Full-bleed architectural hero photography */}
          {!heroImageFailed ? (
            <motion.div
              style={
                prefersReducedMotion || !isDesktopParallax
                  ? undefined
                  : { y: heroParallaxY }
              }
              className="absolute inset-0 md:-inset-y-6 md:inset-x-0"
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
                animate={
                  isHoldingHero
                    ? prefersReducedMotion
                      ? { opacity: 0 }
                      : { opacity: 0, scale: 1.09 }
                    : {
                        opacity: 1,
                        scale: prefersReducedMotion ? 1 : 1.03,
                      }
                }
                transition={{
                  duration: prefersReducedMotion
                    ? DURATIONS.reduced
                    : DURATIONS.heroReveal,
                  ease: EASE_SMOOTH,
                }}
                className="h-full w-full object-cover object-[62%_center] md:object-center will-change-transform brightness-[1.03] contrast-[0.96] saturate-[0.88] sepia-[0.07]"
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

          {/* Cohesive warm canvas tint + balanced horizontal & mobile scrims */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[#FAF9F6]/22"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#FAF9F6]/90 via-[#FAF9F6]/72 to-[#FAF9F6]/52 md:bg-gradient-to-r md:from-[#FAF9F6]/86 md:via-[#FAF9F6]/58 md:via-48% md:to-[#FAF9F6]/32"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 hidden h-28 bg-gradient-to-b from-[#FAF9F6]/82 via-[#FAF9F6]/42 to-transparent md:block"
          />

          {/* Left-aligned hero content */}
          <motion.div
            variants={stagger(introWasShown ? 0.09 : DURATIONS.heroStagger, 0.06)}
            initial="hidden"
            animate={isHoldingHero ? 'hidden' : 'visible'}
            className="relative z-10 w-full px-5 py-9 sm:px-12 md:pt-28 md:pb-16 lg:px-16"
          >
            <div className="flex max-w-[540px] flex-col gap-4 sm:gap-6">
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
                      y: prefersReducedMotion ? 0 : introWasShown ? 16 : 28,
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
                  className="font-display text-[clamp(1.85rem,5.8vw,2.35rem)] md:text-[clamp(2.25rem,4.3vw,3.55rem)] font-semibold leading-[1.08] tracking-tight [text-wrap:balance]"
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
                className="pt-2 flex flex-col sm:flex-row sm:flex-wrap sm:items-center gap-4"
              >
                <motion.div
                  className="w-full sm:w-auto sm:inline-flex"
                  variants={ctaMotionVariants}
                  initial="rest"
                  whileHover="hover"
                  whileTap="tap"
                  transition={BUTTON_HOVER_TRANSITION}
                >
                  <Link
                    to="/listings"
                    className="inline-flex w-full sm:w-auto min-h-[50px] items-center justify-between sm:justify-center gap-3.5 rounded-full bg-[#1E4D3B] pl-6 pr-2 py-1.5 text-sm font-medium text-white shadow-sm transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] whitespace-nowrap shrink-0"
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
          className="mx-auto mt-9 sm:mt-12 grid max-w-[1160px] grid-cols-1 gap-5 sm:gap-6 border-t border-[#E7E4DC] px-1 pt-8 sm:pt-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-[#E7E4DC] sm:px-2"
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
        <div className="mx-auto flex max-w-[1200px] flex-col gap-9 px-4 py-12 sm:gap-16 sm:px-6 sm:py-24 lg:py-[104px]">
          <Reveal className="flex flex-wrap items-end justify-between gap-5 sm:gap-8">
            <div className="flex max-w-[640px] min-w-0 flex-1 basis-full sm:basis-[420px] flex-col gap-4 sm:gap-5">
              <span className="text-[13px] font-semibold uppercase tracking-[0.12em] text-[#1F4D3F]">
                Quoting
              </span>
              <h2
                id="quoting-title"
                className="font-display text-[clamp(1.65rem,5.5vw,2.25rem)] sm:text-[clamp(2.25rem,5vw,3.25rem)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14201C]"
              >
                How Cohostal quoting works
              </h2>
              <p className="text-base sm:text-[19px] leading-[1.6] text-[#4F5C57]">
                Transparent monthly pricing, calculated by our quoting workflow
                for every guest inquiry. Three steps from browsing to a quote
                you can read line by line.
              </p>
            </div>

            <Link
              to="/how-it-works"
              className="group/link inline-flex w-full sm:w-auto min-h-[44px] items-center justify-center gap-2.5 rounded-full border border-[#CFD8D3] bg-white px-[22px] py-3.5 text-base font-medium text-[#14201C] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#1F4D3F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] whitespace-nowrap shrink-0"
            >
              <span>Read full stay guide</span>
              <ArrowRight
                className="h-[18px] w-[18px] transition-transform duration-200 group-hover/link:translate-x-1"
                aria-hidden="true"
              />
            </Link>
          </Reveal>

          <motion.div
            variants={stagger(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="group/steps flex flex-wrap items-stretch gap-x-14 gap-y-8 px-0 sm:gap-y-10 sm:px-[14px]"
          >
            {[
              {
                number: '01',
                title: 'Explore residences',
                text: 'Compare floorplans, neighborhoods, workspaces and layouts across our eight furnished properties.',
                done: false,
              },
              {
                number: '02',
                title: 'Submit stay dates',
                text: 'Select your residence, enter check-in and check-out dates, and share your stay purpose so we can prepare your quote.',
                done: false,
              },
              {
                number: '03',
                title: 'Check your inbox for the quote',
                text: 'We email you the monthly rate, cleaning fee, deposit and estimated total in USD. Check your inbox.',
                done: true,
              },
            ].map((step) => (
              <motion.article
                key={step.number}
                variants={fadeUp(prefersReducedMotion, {
                  distance: 32,
                  duration: 0.75,
                })}
                className="group/step flex min-w-0 flex-1 basis-full sm:basis-[300px] lg:basis-[320px] flex-col"
              >
                <div className="flex flex-1 flex-col will-change-transform transition-[transform,filter,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/steps:opacity-70 group-hover/step:!opacity-100 group-hover/step:[transform:translateY(-8px)] group-focus-within/step:!opacity-100 group-focus-within/step:[transform:translateY(-8px)] group-hover/step:drop-shadow-[0_20px_24px_rgba(20,32,28,0.14)] group-focus-within/step:drop-shadow-[0_20px_24px_rgba(20,32,28,0.14)] motion-reduce:transition-none motion-reduce:group-hover/step:[transform:none] motion-reduce:group-hover/steps:opacity-100">
                  {/* House roof: pitched gable with the step number inside */}
                  <div className="relative z-[1] mx-0 sm:-mx-[14px] -mb-px h-[68px] sm:h-[76px]">
                    <svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      className="absolute inset-0 h-full w-full overflow-visible"
                    >
                      <polygon
                        points="0,100 50,3 100,100"
                        className="fill-white stroke-[#E4E1D6] stroke-[1] [stroke-linejoin:round] [vector-effect:non-scaling-stroke] transition-colors duration-[320ms] ease-out group-hover/step:stroke-[#1F4D3F] motion-reduce:transition-none"
                      />
                    </svg>
                    <div
                      className={`absolute bottom-[8px] sm:bottom-[10px] left-1/2 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#1F4D3F] font-display text-[15px] font-semibold tabular-nums [transform:translateX(-50%)_scale(1)] transition-[background-color,color,transform] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/step:[transform:translateX(-50%)_scale(1.1)] motion-reduce:transition-none motion-reduce:group-hover/step:[transform:translateX(-50%)_scale(1)] ${
                        step.done
                          ? 'bg-[#1F4D3F] text-white'
                          : 'bg-white text-[#1F4D3F] group-hover/step:bg-[#1F4D3F] group-hover/step:text-white'
                      }`}
                    >
                      {step.number}
                    </div>
                  </div>

                  {/* House walls */}
                  <div className="flex flex-1 flex-col gap-3 rounded-b-[24px] border border-t-0 border-[#E4E1D6] bg-white px-5 pt-7 pb-8 sm:px-8 sm:pt-9 sm:pb-11 transition-colors duration-[320ms] ease-out group-hover/step:border-[#1F4D3F] motion-reduce:transition-none">
                    <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.015em] text-[#14201C] transition-colors duration-[320ms] ease-out group-hover/step:text-[#1F4D3F] motion-reduce:transition-none">
                      {step.title}
                    </h3>
                    <p className="text-base leading-[1.65] text-[#4F5C57]">
                      {step.text}
                    </p>
                  </div>
                </div>
              </motion.article>
            ))}
          </motion.div>
        </div>
      </section>
    </div>
  );
}
