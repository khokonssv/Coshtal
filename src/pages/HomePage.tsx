import { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Building2,
} from 'lucide-react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import { FaqSection } from '../components/FaqSection';
import { HighlightsSection } from '../components/HighlightsSection';
import { QuotingFlipSection } from '../components/QuotingFlipSection';
import { ResidencesCarousel } from '../components/ResidencesCarousel';
import { useIntro } from '../context/IntroContext';
import { Link } from '../context/RouterContext';
import {
  BUTTON_HOVER_TRANSITION,
  DURATIONS,
  EASE_SMOOTH,
  fadeUp,
  stagger,
} from '../lib/motion';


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
      <section className="mx-auto max-w-[1280px] px-4 pt-3 pb-4 sm:px-6 sm:pt-4 md:pt-0 md:-mt-[74px] sm:pb-6">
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

      </section>

      <HighlightsSection />

      <ResidencesCarousel />

      <QuotingFlipSection />

      <FaqSection />
    </div>
  );
}
