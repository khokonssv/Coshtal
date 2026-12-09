import { type PointerEvent, useRef, useState } from 'react';
import { Calendar, Home, Mail } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'motion/react';

const PROCESS_EASE = [0.2, 0.7, 0.2, 1] as const;
const HOVER_EASE = [0.22, 1, 0.36, 1] as const;
const SMOKE_DELAYS = [0, 1, 2, 3] as const;

const PROCESS_STEPS = [
  {
    number: '01',
    icon: Home,
    title: 'Choose your residence',
    description:
      'Browse our portfolio of eight furnished residences, inspect room dimensions and amenities, and pick the layout that fits your household.',
  },
  {
    number: '02',
    icon: Calendar,
    title: 'Submit stay dates & guest profile',
    description:
      'Complete the quote request form with your exact check-in and check-out dates, contact details, and stay purpose.',
  },
  {
    number: '03',
    icon: Mail,
    title: 'Automated pricing & owner review',
    description:
      'Our pricing workflow calculates monthly rates, cleaning fees, refundable deposits and discounts, or routes shorter and custom requests to an owner for prompt approval. Your itemized quote arrives by email.',
  },
] as const;

const STEP_DELAYS = [0.1, 0.22, 0.34] as const;

export function ProcessCottagesSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.15 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  return (
    <section
      ref={sectionRef}
      id="process"
      aria-labelledby="process-title"
      className="border-y border-[#E4E1D6] bg-[#F3F1EA] px-5 py-16 text-[#14201C] sm:px-8 sm:pt-[88px] sm:pb-[104px]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
          animate={
            prefersReducedMotion
              ? undefined
              : isInView
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 32 }
          }
          transition={{ duration: 0.8, ease: PROCESS_EASE }}
          className="flex max-w-[640px] flex-col gap-3.5"
        >
          <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
            The process
          </span>
          <h2
            id="process-title"
            className="font-display text-[clamp(32px,4vw,44px)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]"
          >
            Three steps to your quote
          </h2>
        </motion.div>

        <div
          onPointerLeave={() => setActiveIndex(null)}
          className="flex flex-wrap items-stretch gap-x-14 gap-y-10 px-[14px]"
        >
          {PROCESS_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isActive = activeIndex === idx;
            const isDimmed = activeIndex !== null && !isActive;

            return (
              <motion.div
                key={step.number}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
                animate={
                  prefersReducedMotion
                    ? undefined
                    : isInView
                      ? { opacity: 1, y: 0 }
                      : { opacity: 0, y: 32 }
                }
                transition={{
                  duration: 0.8,
                  delay: STEP_DELAYS[idx],
                  ease: PROCESS_EASE,
                }}
                className="flex min-w-0 flex-1 basis-full sm:basis-[300px] lg:basis-[320px] flex-col"
              >
                <motion.article
                  tabIndex={0}
                  onPointerEnter={(e: PointerEvent<HTMLElement>) => {
                    if (e.pointerType !== 'touch') {
                      setActiveIndex(idx);
                    }
                  }}
                  onPointerLeave={() => {
                    setActiveIndex((prev) => (prev === idx ? null : prev));
                  }}
                  onFocus={() => setActiveIndex(idx)}
                  onBlur={() => {
                    setActiveIndex((prev) => (prev === idx ? null : prev));
                  }}
                  animate={
                    prefersReducedMotion
                      ? { opacity: isDimmed ? 0.72 : 1 }
                      : {
                          y: isActive ? -8 : 0,
                          opacity: isDimmed ? 0.72 : 1,
                          filter: isActive
                            ? 'drop-shadow(0 22px 26px rgba(20, 32, 28, 0.16))'
                            : 'drop-shadow(0 0px 0px rgba(20, 32, 28, 0))',
                        }
                  }
                  transition={{
                    duration: prefersReducedMotion ? 0.15 : 0.4,
                    ease: HOVER_EASE,
                  }}
                  style={{ willChange: 'transform, opacity' }}
                  className="flex flex-1 flex-col rounded-b-[24px] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-4 focus-visible:ring-offset-[#F3F1EA]"
                >
                  {/* Roof, chimney, attic window */}
                  <div className="relative z-[1] -mx-[14px] -mb-px h-[112px]">
                    {/* Chimney with animated smoke */}
                    <div
                      aria-hidden="true"
                      className="absolute top-0 right-[23%] z-0 h-[84px] w-6"
                    >
                      {!prefersReducedMotion &&
                        SMOKE_DELAYS.map((delay) => (
                          <motion.span
                            key={delay}
                            initial={{ opacity: 0, x: 0, y: 8, scale: 0.5 }}
                            animate={{
                              opacity: [0, 0.95, 0],
                              x: [0, 20],
                              y: [8, -46],
                              scale: [0.5, 2],
                            }}
                            transition={{
                              duration: 4,
                              delay,
                              times: [0, 0.12, 1],
                              repeat: Infinity,
                              ease: 'easeOut',
                            }}
                            className="absolute top-3 left-1 h-4 w-4 rounded-full border border-[#1F4D3F]/25 bg-[#8FA89B]"
                          />
                        ))}
                      <span className="absolute top-5 -right-[3px] -left-[3px] h-[6px] rounded-[3px] bg-[#16362C]" />
                      <span className="absolute top-6 right-0 bottom-0 left-0 rounded-t-[3px] bg-[#183C31]" />
                    </div>

                    {/* Pitched roof polygon */}
                    <motion.svg
                      viewBox="0 0 100 100"
                      preserveAspectRatio="none"
                      aria-hidden="true"
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              filter: isActive
                                ? 'brightness(0.84)'
                                : 'brightness(1)',
                            }
                      }
                      transition={{ duration: 0.35, ease: 'easeOut' }}
                      className="absolute top-7 right-0 left-0 h-[84px] w-full overflow-visible"
                    >
                      <polygon
                        points="0,100 50,4 100,100"
                        className="fill-[#1F4D3F] stroke-[#1F4D3F] stroke-[1] [stroke-linejoin:round] [vector-effect:non-scaling-stroke]"
                      />
                    </motion.svg>

                    {/* Circular attic step badge */}
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              scale: isActive ? 1.1 : 1,
                              boxShadow: isActive
                                ? '0 0 0 7px rgba(255, 255, 255, 0.28)'
                                : '0 0 0 4px rgba(255, 255, 255, 0.22)',
                            }
                      }
                      transition={{ duration: 0.35, ease: PROCESS_EASE }}
                      className="absolute bottom-[10px] left-1/2 z-[2] flex h-[46px] w-[46px] -translate-x-1/2 items-center justify-center rounded-full bg-white font-display text-[15px] font-semibold text-[#1F4D3F] tabular-nums"
                    >
                      {step.number}
                    </motion.div>
                  </div>

                  {/* Cottage walls + front door */}
                  <div
                    className={`relative flex flex-1 flex-col gap-3.5 rounded-b-[24px] border border-t-0 bg-white px-6 pt-7 pb-[104px] transition-colors duration-300 sm:px-8 sm:pt-8 sm:pb-[112px] motion-reduce:transition-none ${
                      isActive ? 'border-[#1F4D3F]' : 'border-[#E4E1D6]'
                    }`}
                  >
                    <motion.div
                      animate={
                        prefersReducedMotion
                          ? undefined
                          : {
                              rotate: isActive ? -6 : 0,
                              scale: isActive ? 1.06 : 1,
                            }
                      }
                      transition={{ duration: 0.3, ease: HOVER_EASE }}
                      className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EAF0EC] text-[#1F4D3F]"
                    >
                      <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                    </motion.div>

                    <h3
                      className={`font-display text-2xl font-semibold tracking-[-0.02em] transition-colors duration-300 motion-reduce:transition-none ${
                        isActive ? 'text-[#1F4D3F]' : 'text-[#14201C]'
                      }`}
                    >
                      {step.title}
                    </h3>

                    <p className="text-base leading-[1.65] text-[#4F5C57]">
                      {step.description}
                    </p>

                    {/* Arched front door: opens on hover to reveal warm interior glow */}
                    <div
                      aria-hidden="true"
                      className="absolute bottom-0 left-1/2 h-[74px] w-[56px] -translate-x-1/2 overflow-hidden rounded-t-[28px] bg-[#F4DFAF] shadow-[0_0_0_3px_#EAF0EC]"
                    >
                      <motion.span
                        animate={
                          prefersReducedMotion
                            ? undefined
                            : { scaleX: isActive ? 0.26 : 1 }
                        }
                        transition={{ duration: 0.65, ease: PROCESS_EASE }}
                        className="absolute inset-0 origin-left bg-[#1F4D3F]"
                      >
                        <motion.span
                          animate={
                            prefersReducedMotion
                              ? undefined
                              : { opacity: isActive ? 0 : 1 }
                          }
                          transition={{ duration: 0.2, ease: 'easeOut' }}
                          className="absolute top-[46px] right-[9px] h-[6px] w-[6px] rounded-full bg-[#EAF0EC]"
                        />
                      </motion.span>
                    </div>
                  </div>
                </motion.article>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
