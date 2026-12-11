import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { Calendar, Check, Mail } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const RISE_EASE = [0.2, 0.7, 0.2, 1] as const;
const BLOB_EASE = [0.65, 0, 0.2, 1] as const;

interface QuotingStepCard {
  num: string;
  title: string;
  description: string;
  caption: string;
  delay: number;
}

const QUOTING_CARDS: readonly QuotingStepCard[] = [
  {
    num: '01',
    title: 'Explore residences',
    description:
      'Compare floorplans, neighborhoods, workspaces and layouts across our eight furnished properties.',
    caption: 'Eight furnished residences to compare',
    delay: 0.1,
  },
  {
    num: '02',
    title: 'Submit stay dates',
    description:
      'Select your residence, enter check-in and check-out dates, and share your stay purpose so we can prepare your quote.',
    caption: 'Takes about a minute',
    delay: 0.22,
  },
  {
    num: '03',
    title: 'Check your inbox for the quote',
    description:
      'We email you the monthly rate, cleaning fee, deposit and estimated total in USD. Check your inbox.',
    caption: 'Sent to your inbox, not live',
    delay: 0.34,
  },
];

export function QuotingFlipSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.22 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);

  const show = isInView || prefersReducedMotion;

  function isCardActive(index: number): boolean {
    return (
      hoveredIndex === index || focusedIndex === index || tappedIndex === index
    );
  }

  function handlePointerEnter(index: number, e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'touch') {
      setHoveredIndex(index);
    }
  }

  function handlePointerLeave(index: number, e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType !== 'touch') {
      setHoveredIndex((prev) => (prev === index ? null : prev));
    }
  }

  function handleCardClick(index: number) {
    setTappedIndex((prev) => (prev === index ? null : index));
  }

  function handleCardKeyDown(index: number, e: KeyboardEvent<HTMLDivElement>) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setTappedIndex((prev) => (prev === index ? null : index));
    } else if (e.key === 'Escape') {
      setTappedIndex((prev) => (prev === index ? null : prev));
      setFocusedIndex((prev) => (prev === index ? null : prev));
    }
  }

  return (
    <section
      ref={sectionRef}
      id="flip"
      aria-labelledby="quoting-title"
      className="border-t border-[#E4E1D6] bg-[#FAF9F6] text-[#14201C]"
    >
      <div className="mx-auto flex max-w-[1280px] flex-col gap-10 px-5 py-14 sm:gap-14 sm:px-7 sm:py-[72px] lg:px-8 lg:py-[104px]">
        {/* Header Row */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
          transition={{
            duration: prefersReducedMotion ? 0.14 : 0.8,
            ease: RISE_EASE,
          }}
          className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6"
        >
          <div className="flex max-w-[720px] flex-col gap-[18px]">
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              Quoting
            </span>
            <h2
              id="quoting-title"
              className="font-display text-[clamp(30px,4.4vw,50px)] font-semibold leading-[1.08] tracking-[-0.025em] text-[#14201C] [text-wrap:balance]"
            >
              How Cohostal quoting works
            </h2>
            <p className="text-[16.5px] sm:text-[19px] leading-[1.6] text-[#4F5C57]">
              Transparent monthly pricing for every guest inquiry. Hover or tap
              a card to see what each step looks like.
            </p>
          </div>

          <Link
            to="/how-it-works"
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-[#CFD8D3] bg-white px-[22px] text-base font-medium text-[#14201C] transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#1F4D3F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3 whitespace-nowrap shrink-0"
          >
            Read full stay guide
          </Link>
        </motion.div>

        {/* Radial-Reveal Preview Cards */}
        <div className="mx-auto grid w-full max-w-[480px] grid-cols-1 gap-7 lg:max-w-none lg:grid-cols-3">
          {QUOTING_CARDS.map((card, index) => {
            const active = isCardActive(index);

            return (
              <motion.div
                key={card.num}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
                animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
                transition={{
                  duration: prefersReducedMotion ? 0.14 : 0.8,
                  delay: prefersReducedMotion ? 0 : card.delay,
                  ease: RISE_EASE,
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={active}
                  aria-label={`Step ${card.num}: ${card.title}. Preview details.`}
                  onPointerEnter={(e) => handlePointerEnter(index, e)}
                  onPointerLeave={(e) => handlePointerLeave(index, e)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() =>
                    setFocusedIndex((prev) => (prev === index ? null : prev))
                  }
                  onClick={() => handleCardClick(index)}
                  onKeyDown={(e) => handleCardKeyDown(index, e)}
                  className={`relative h-[360px] lg:h-[380px] overflow-hidden rounded-[28px] border bg-white outline-none cursor-pointer [mask-image:radial-gradient(white,black)] transition-[box-shadow,border-color] duration-500 focus-visible:ring-3 focus-visible:ring-[#1F4D3F] ${
                    active
                      ? 'border-[#BFD3C8] shadow-[0_26px_50px_rgba(20,32,28,0.12)]'
                      : 'border-[#E4E1D6] shadow-none'
                  }`}
                >
                  {/* Expanding radial sage blob */}
                  <motion.span
                    aria-hidden="true"
                    animate={{ scale: active ? 6.4 : 1 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 1,
                      ease: BLOB_EASE,
                    }}
                    className="pointer-events-none absolute -top-[100px] -right-[100px] h-[240px] w-[240px] rounded-full bg-[#DCE9E2]"
                  />

                  {/* Front face */}
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? { opacity: active ? 0 : 1 }
                        : { opacity: active ? 0 : 1, y: active ? -14 : 0 }
                    }
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : 0.5,
                      ease: RISE_EASE,
                    }}
                    className="absolute inset-0 flex flex-col p-7 sm:p-8"
                  >
                    <span
                      aria-hidden="true"
                      className="mb-auto font-display text-[84px] sm:text-[96px] font-bold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_#1F4D3F] tabular-nums select-none"
                    >
                      {card.num}
                    </span>

                    <h3 className="mb-3 font-display text-[23px] sm:text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#14201C]">
                      {card.title}
                    </h3>

                    <p className="text-[15.5px] sm:text-base leading-[1.65] text-[#4F5C57]">
                      {card.description}
                    </p>
                  </motion.div>

                  {/* Back preview face */}
                  <motion.div
                    aria-hidden={!active}
                    animate={{ opacity: active ? 1 : 0 }}
                    transition={{
                      duration: prefersReducedMotion ? 0.1 : active ? 0.5 : 0.3,
                      delay: prefersReducedMotion ? 0 : active ? 0.35 : 0,
                      ease: RISE_EASE,
                    }}
                    className="pointer-events-none absolute inset-0 z-[1] flex flex-col justify-between gap-4 px-7 pt-[26px] pb-7"
                  >
                    <div className="flex min-h-[32px] items-center justify-between text-[12.5px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
                      <span>Preview</span>
                    </div>

                    <motion.div
                      animate={
                        prefersReducedMotion ? undefined : { y: active ? 0 : 18 }
                      }
                      transition={{
                        duration: prefersReducedMotion
                          ? 0.1
                          : active
                            ? 0.7
                            : 0.4,
                        delay: prefersReducedMotion ? 0 : active ? 0.4 : 0,
                        ease: RISE_EASE,
                      }}
                      className={`flex flex-col rounded-[18px] bg-white p-4 text-[#14201C] shadow-[0_14px_30px_rgba(20,32,28,0.1)] ${
                        index === 1 ? 'gap-2' : 'gap-2.5'
                      }`}
                    >
                      {index === 0 && (
                        <>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4F5C57]">
                            Browse by
                          </span>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              'Floorplans',
                              'Neighborhoods',
                              'Workspaces',
                              'Layouts',
                            ].map((tag) => (
                              <span
                                key={tag}
                                className="inline-flex items-center gap-1.5 rounded-full bg-[#EAF0EC] py-1.5 pr-[11px] pl-[9px] text-[13px] font-medium text-[#1F4D3F]"
                              >
                                <Check
                                  className="h-[13px] w-[13px] stroke-[3]"
                                  aria-hidden="true"
                                />
                                <span>{tag}</span>
                              </span>
                            ))}
                          </div>
                        </>
                      )}

                      {index === 1 && (
                        <>
                          <span className="text-[11px] font-semibold uppercase tracking-[0.1em] text-[#4F5C57]">
                            Your request
                          </span>
                          <div className="flex gap-2">
                            <div className="relative flex-1 rounded-[12px] bg-[#F3F1EA] px-[13px] py-[9px] text-[#14201C]">
                              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                                Check-in
                              </span>
                              <span className="mt-0.5 block text-[15px] font-medium">
                                Select date
                              </span>
                              <Calendar
                                className="absolute top-[11px] right-[11px] h-4 w-4 text-[#1F4D3F]"
                                aria-hidden="true"
                              />
                            </div>
                            <div className="relative flex-1 rounded-[12px] bg-[#F3F1EA] px-[13px] py-[9px] text-[#14201C]">
                              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                                Check-out
                              </span>
                              <span className="mt-0.5 block text-[15px] font-medium">
                                Select date
                              </span>
                              <Calendar
                                className="absolute top-[11px] right-[11px] h-4 w-4 text-[#1F4D3F]"
                                aria-hidden="true"
                              />
                            </div>
                          </div>
                          <div className="rounded-[12px] bg-[#F3F1EA] px-[13px] py-[9px] text-[#14201C]">
                            <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                              Stay purpose
                            </span>
                            <span className="mt-0.5 block text-[15px] font-medium">
                              Tell us why you visit
                            </span>
                          </div>
                        </>
                      )}

                      {index === 2 && (
                        <>
                          <div className="mb-0.5 flex items-center gap-2.5 border-b border-[#E4E1D6] pb-2 text-[#1F4D3F]">
                            <Mail className="h-[18px] w-[18px]" aria-hidden="true" />
                            <div className="flex flex-col text-[14px] font-semibold leading-[1.2] text-[#14201C]">
                              <span>Cohostal</span>
                              <small className="text-[12px] font-normal text-[#4F5C57]">
                                Your itemized quote
                              </small>
                            </div>
                          </div>
                          <div className="flex items-center justify-between py-[3px] text-sm text-[#4F5C57]">
                            <span>Monthly rate</span>
                            <span className="font-medium text-[#14201C] tabular-nums">
                              $X,XXX
                            </span>
                          </div>
                          <div className="flex items-center justify-between py-[3px] text-sm text-[#4F5C57]">
                            <span>Cleaning fee</span>
                            <span className="font-medium text-[#14201C] tabular-nums">
                              $XXX
                            </span>
                          </div>
                          <div className="flex items-center justify-between py-[3px] text-sm text-[#4F5C57]">
                            <span>Deposit</span>
                            <span className="font-medium text-[#14201C] tabular-nums">
                              $X,XXX
                            </span>
                          </div>
                          <div className="mt-1 flex items-center justify-between border-t border-[#CFD8D3] pt-[9px] text-sm font-semibold text-[#14201C]">
                            <span>Est. total (USD)</span>
                            <span className="font-semibold text-[#14201C] tabular-nums">
                              $X,XXX
                            </span>
                          </div>
                        </>
                      )}
                    </motion.div>

                    <p className="text-center text-[14.5px] text-[#2F5A4A]">
                      {card.caption}
                    </p>
                  </motion.div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
