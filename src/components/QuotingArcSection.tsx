import { type PointerEvent, useRef, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const ARC_EASE = [0.2, 0.7, 0.2, 1] as const;
const DRAW_EASE = [0.4, 0.1, 0.2, 1] as const;

interface ArcStep {
  num: string;
  title: string;
  description: string;
  xPercent: string;
  yPercent: string;
  delay: number;
}

const ARC_STEPS: readonly ArcStep[] = [
  {
    num: '01',
    title: 'Explore residences',
    description:
      'Compare floorplans, neighborhoods, workspaces and layouts across our eight furnished properties.',
    xPercent: '46.82%',
    yPercent: '27.03%',
    delay: 0.75,
  },
  {
    num: '02',
    title: 'Submit stay dates',
    description:
      'Select your residence, enter check-in and check-out dates, and share your stay purpose so we can prepare your quote.',
    xPercent: '48.37%',
    yPercent: '50%',
    delay: 1.05,
  },
  {
    num: '03',
    title: 'Check your inbox for the quote',
    description:
      'We email you the monthly rate, cleaning fee, deposit and estimated total in USD. Check your inbox.',
    xPercent: '46.82%',
    yPercent: '72.97%',
    delay: 1.35,
  },
];

export function QuotingArcSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeStep, setActiveStep] = useState<number | null>(null);

  const show = isInView || prefersReducedMotion;

  return (
    <section
      ref={sectionRef}
      id="quoting"
      aria-labelledby="ar-title"
      className="w-full scroll-mt-20 overflow-hidden border-t border-[#E4E1D6] bg-[#FAF9F6] text-[#1F4D3F]"
    >
      <div className="page-container">
        <div className="relative flex w-full flex-col gap-9 py-16 sm:py-20 lg:block lg:aspect-[1280/740] lg:p-0">
        {/* Sweeping architectural SVG arc on desktop */}
        <svg
          viewBox="0 0 1280 740"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 hidden h-full w-full overflow-visible lg:block"
        >
          <motion.path
            d="M520 0A740 740 0 0 1 520 740"
            fill="none"
            stroke="#1F4D3F"
            strokeWidth={1.2}
            vectorEffect="non-scaling-stroke"
            initial={prefersReducedMotion ? false : { pathLength: 0 }}
            animate={show ? { pathLength: 1 } : { pathLength: 0 }}
            transition={{
              duration: prefersReducedMotion ? 0.1 : 2.2,
              delay: prefersReducedMotion ? 0 : 0.2,
              ease: DRAW_EASE,
            }}
          />
        </svg>

        {/* Editorial Headline & CTA */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{
            duration: prefersReducedMotion ? 0.12 : 0.85,
            delay: prefersReducedMotion ? 0 : 0.1,
            ease: ARC_EASE,
          }}
          className="flex flex-col gap-4 lg:absolute lg:top-[14.5%] lg:left-0 lg:w-[37%] lg:gap-5"
        >
          <span className="font-sans text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
            Quoting
          </span>
          <h2
            id="ar-title"
            className="font-display text-[34px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14201C] sm:text-[42px] lg:text-[clamp(34px,3.6vw,52px)] [text-wrap:balance]"
          >
            How Cohostal quoting works
          </h2>
          <Link
            to="/how-it-works"
            className="group inline-flex min-h-[44px] self-start items-center gap-2 font-sans text-[15px] font-medium text-[#1F4D3F] transition-colors hover:text-[#14201C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF9F6] rounded-sm"
          >
            <span className="border-b border-current pb-0.5">
              Read full stay guide
            </span>
            <ArrowRight
              className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.2,0.7,0.2,1)] group-hover:translate-x-1.5"
              aria-hidden="true"
            />
          </Link>
        </motion.div>

        {/* Architectural Cottage & Dispatch Envelope Illustration */}
        <motion.svg
          viewBox="0 0 560 400"
          fill="none"
          stroke="#1F4D3F"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          initial={prefersReducedMotion ? false : { opacity: 0, y: 20 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }}
          transition={{
            duration: prefersReducedMotion ? 0.12 : 0.95,
            delay: prefersReducedMotion ? 0 : 0.35,
            ease: ARC_EASE,
          }}
          className="h-auto w-full max-w-[420px] self-center overflow-visible lg:absolute lg:bottom-[9%] lg:left-0 lg:w-[40%] lg:max-w-none"
        >
          <path d="M20 360H540M20 378H330" vectorEffect="non-scaling-stroke" />
          <rect
            x="150"
            y="212"
            width="220"
            height="148"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="318"
            y="126"
            width="30"
            height="52"
            fill="#FAF9F6"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M126 218L260 112L394 218Z"
            fill="#1F4D3F"
            vectorEffect="non-scaling-stroke"
          />
          <circle
            cx="260"
            cy="182"
            r="16"
            fill="#FAF9F6"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M260 166V198M244 182H276"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="172"
            y="246"
            width="48"
            height="48"
            fill="#FAF9F6"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M196 246V294M172 270H220"
            vectorEffect="non-scaling-stroke"
          />
          <rect
            x="300"
            y="246"
            width="48"
            height="48"
            fill="#FAF9F6"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M324 246V294M300 270H348"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M236 360V300A24 24 0 0 1 284 300V360Z"
            fill="#1F4D3F"
            vectorEffect="non-scaling-stroke"
          />
          <circle cx="272" cy="334" r="2.5" fill="#FAF9F6" stroke="none" />
          <path
            d="M352 262C410 252 400 214 430 204"
            strokeDasharray="3 7"
            vectorEffect="non-scaling-stroke"
          />

          <motion.g
            animate={prefersReducedMotion ? undefined : { y: [0, -8, 0] }}
            transition={
              prefersReducedMotion
                ? undefined
                : {
                    duration: 4.5,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }
            }
          >
            <rect
              x="428"
              y="148"
              width="96"
              height="66"
              rx="6"
              fill="#FAF9F6"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M428 156L476 192L524 156"
              vectorEffect="non-scaling-stroke"
            />
            <path
              d="M452 130V118M476 126V110M500 130V118"
              vectorEffect="non-scaling-stroke"
            />
          </motion.g>

          <path
            d="M60 360V318H110V360M72 318V302M98 318V302"
            vectorEffect="non-scaling-stroke"
          />
          <path
            d="M62 302C62 288 82 288 82 302M88 302C88 288 108 288 108 302"
            vectorEffect="non-scaling-stroke"
          />
        </motion.svg>

        {/* Three Interactive Timeline Nodes Along the Arc */}
        <div className="relative flex flex-col gap-8 lg:contents">
          {ARC_STEPS.map((step, index) => {
            const isActive = activeStep === index;

            const hoverHandlers = {
              onPointerEnter: (e: PointerEvent<HTMLDivElement>) => {
                if (e.pointerType !== 'touch') {
                  setActiveStep(index);
                }
              },
              onPointerLeave: () => {
                setActiveStep((prev) => (prev === index ? null : prev));
              },
              onFocus: () => setActiveStep(index),
              onBlur: () =>
                setActiveStep((prev) => (prev === index ? null : prev)),
            };

            return (
              <div
                key={step.num}
                className="group relative flex items-start gap-5 lg:contents"
              >
                {index < ARC_STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute top-12 -bottom-8 left-[23.5px] w-px bg-[#1F4D3F]/35 lg:hidden"
                  />
                )}
                {/* Node on Desktop Arc */}
                <div
                  {...hoverHandlers}
                  tabIndex={0}
                  aria-label={`Step ${step.num}: ${step.title}`}
                  style={{ left: step.xPercent, top: step.yPercent }}
                  className="hidden outline-none lg:block lg:absolute lg:-translate-x-1/2 lg:-translate-y-1/2 lg:pointer-events-auto focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#FAF9F6] rounded-full"
                >
                  <motion.div
                    initial={
                      prefersReducedMotion
                        ? false
                        : { opacity: 0, scale: 0.55 }
                    }
                    animate={
                      show
                        ? {
                            opacity: 1,
                            scale: isActive ? 1.1 : 1,
                          }
                        : { opacity: 0, scale: 0.55 }
                    }
                    transition={{
                      opacity: {
                        duration: prefersReducedMotion ? 0.1 : 0.65,
                        delay: prefersReducedMotion ? 0 : step.delay,
                        ease: ARC_EASE,
                      },
                      scale: {
                        duration: prefersReducedMotion ? 0.1 : 0.45,
                        delay:
                          show && isActive
                            ? 0
                            : prefersReducedMotion
                              ? 0
                              : step.delay,
                        ease: ARC_EASE,
                      },
                    }}
                    className={`grid h-[5.2vw] min-h-[52px] w-[5.2vw] min-w-[52px] max-h-[70px] max-w-[70px] cursor-default place-items-center rounded-full border border-[#1F4D3F] font-display text-[clamp(16px,1.45vw,21px)] font-medium tabular-nums transition-colors duration-300 ${
                      isActive
                        ? 'bg-[#1F4D3F] text-white'
                        : 'bg-[#FAF9F6] text-[#1F4D3F]'
                    }`}
                  >
                    {step.num}
                  </motion.div>
                </div>

                {/* Node on Mobile/Tablet Stack */}
                <div
                  {...hoverHandlers}
                  className={`relative z-[1] grid h-12 w-12 shrink-0 place-items-center rounded-full border border-[#1F4D3F] font-display text-[15px] font-medium tabular-nums transition-[background-color,color,transform] duration-300 lg:hidden ${
                    isActive
                      ? 'scale-[1.08] bg-[#1F4D3F] text-white'
                      : 'bg-[#FAF9F6] text-[#1F4D3F]'
                  }`}
                >
                  {step.num}
                </div>

                {/* Step Copy */}
                <div
                  {...hoverHandlers}
                  style={{
                    left: `calc(${step.xPercent} + 5%)`,
                    top: step.yPercent,
                  }}
                  className="min-w-0 flex-1 pt-0.5 lg:pointer-events-auto lg:absolute lg:right-0 lg:w-auto lg:-translate-y-[1.8vw] lg:pt-0"
                >
                  <motion.div
                    initial={
                      prefersReducedMotion ? false : { opacity: 0, y: 18 }
                    }
                    animate={
                      show ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.12 : 0.85,
                      delay: prefersReducedMotion ? 0 : step.delay + 0.14,
                      ease: ARC_EASE,
                    }}
                    className="flex flex-col gap-1.5 lg:gap-2.5"
                  >
                    <motion.h3
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : { x: isActive ? 7 : 0 }
                      }
                      transition={{
                        duration: prefersReducedMotion ? 0.1 : 0.4,
                        ease: ARC_EASE,
                      }}
                      className="font-display text-[22px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#14201C] sm:text-[24px] lg:text-[clamp(20px,2.05vw,30px)]"
                    >
                      {step.title}
                    </motion.h3>
                    <p className="font-sans text-[15px] leading-[1.6] text-[#4F5C57] sm:text-base lg:text-[clamp(14px,1.08vw,16px)] lg:leading-[1.62]">
                      {step.description}
                    </p>
                  </motion.div>
                </div>
              </div>
            );
          })}
        </div>
        </div>
      </div>
    </section>
  );
}
