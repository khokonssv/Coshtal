import { type KeyboardEvent, type PointerEvent, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const FLIP_EASE = [0.2, 0.7, 0.2, 1] as const;

interface FlipCardConfig {
  num: string;
  label: string;
  title: string;
  description: string;
  backEyebrow: string;
  delay: number;
}

const FLIP_CARDS: readonly FlipCardConfig[] = [
  {
    num: '01',
    label: 'Step 01',
    title: 'Explore residences',
    description:
      'Compare floorplans, neighborhoods, workspaces and layouts across our eight furnished properties.',
    backEyebrow: 'Browse by',
    delay: 0.1,
  },
  {
    num: '02',
    label: 'Step 02',
    title: 'Submit stay dates',
    description:
      'Select your residence, enter check-in and check-out dates, and share your stay purpose so we can prepare your quote.',
    backEyebrow: 'Your request',
    delay: 0.22,
  },
  {
    num: '03',
    label: 'Step 03',
    title: 'Check your inbox for the quote',
    description:
      'We email you the monthly rate, cleaning fee, deposit and estimated total in USD. Check your inbox.',
    backEyebrow: 'Quote by email',
    delay: 0.34,
  },
];

function FlipHintIcon({ reduced }: { reduced: boolean }) {
  return (
    <motion.svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      animate={reduced ? undefined : { rotate: [0, 180, 0] }}
      transition={
        reduced
          ? undefined
          : {
              duration: 3.2,
              repeat: Infinity,
              ease: 'easeInOut',
            }
      }
      className="shrink-0"
    >
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M21 12a9 9 0 0 1-15 6.7L3 16M3 21v-5h5" />
    </motion.svg>
  );
}

export function QuotingFlipSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.2 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [focusedIndex, setFocusedIndex] = useState<number | null>(null);
  const [tappedIndex, setTappedIndex] = useState<number | null>(null);

  const show = isInView || prefersReducedMotion;

  function isCardFlipped(index: number): boolean {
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
      <div className="page-container flex flex-col gap-10 py-14 sm:gap-14 sm:py-[72px] lg:py-[104px]">
        {/* Header Row */}
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
          animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
          transition={{
            duration: prefersReducedMotion ? 0.14 : 0.8,
            ease: FLIP_EASE,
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
              Transparent monthly pricing for every guest inquiry. Hover or
              tap a card to see what each step looks like.
            </p>
          </div>

          <Link
            to="/how-it-works"
            className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-[#CFD8D3] bg-white px-[22px] text-base font-medium text-[#14201C] transition-[border-color,transform] duration-200 hover:-translate-y-0.5 hover:border-[#1F4D3F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3 whitespace-nowrap shrink-0"
          >
            Read full stay guide
          </Link>
        </motion.div>

        {/* 3D Flip Card Grid */}
        <div className="mx-auto grid w-full max-w-[480px] grid-cols-1 gap-7 [perspective:1400px] lg:max-w-none lg:grid-cols-3">
          {FLIP_CARDS.map((card, index) => {
            const flipped = isCardFlipped(index);

            return (
              <motion.div
                key={card.num}
                initial={prefersReducedMotion ? false : { opacity: 0, y: 32 }}
                animate={show ? { opacity: 1, y: 0 } : { opacity: 0, y: 32 }}
                transition={{
                  duration: prefersReducedMotion ? 0.14 : 0.8,
                  delay: prefersReducedMotion ? 0 : card.delay,
                  ease: FLIP_EASE,
                }}
              >
                <div
                  role="button"
                  tabIndex={0}
                  aria-pressed={flipped}
                  aria-label={`${card.label}: ${card.title}. Flip to preview details.`}
                  onPointerEnter={(e) => handlePointerEnter(index, e)}
                  onPointerLeave={(e) => handlePointerLeave(index, e)}
                  onFocus={() => setFocusedIndex(index)}
                  onBlur={() =>
                    setFocusedIndex((prev) => (prev === index ? null : prev))
                  }
                  onClick={() => handleCardClick(index)}
                  onKeyDown={(e) => handleCardKeyDown(index, e)}
                  className="group relative h-[356px] sm:h-[364px] lg:h-[396px] cursor-pointer outline-none"
                >
                  <motion.div
                    animate={
                      prefersReducedMotion
                        ? undefined
                        : { rotateY: flipped ? 180 : 0 }
                    }
                    transition={{
                      duration: 0.8,
                      ease: FLIP_EASE,
                    }}
                    style={{ transformStyle: 'preserve-3d' }}
                    className="relative h-full w-full"
                  >
                    {/* Front Face */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                      }}
                      className={`absolute inset-0 flex flex-col overflow-hidden rounded-[28px] border border-[#E4E1D6] bg-white p-7 sm:p-8 shadow-[0_1px_0_rgba(20,32,28,0.03)] group-focus-visible:ring-3 group-focus-visible:ring-[#1F4D3F] transition-opacity duration-200 ${
                        prefersReducedMotion && flipped
                          ? 'pointer-events-none opacity-0'
                          : 'opacity-100'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className="mb-auto font-display text-[78px] sm:text-[90px] lg:text-[96px] font-bold leading-none tracking-[-0.04em] text-transparent [-webkit-text-stroke:1.5px_#1F4D3F] tabular-nums select-none"
                      >
                        {card.num}
                      </span>

                      <span className="mb-2.5 text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
                        {card.label}
                      </span>

                      <h3 className="mb-3 font-display text-[23px] sm:text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#14201C]">
                        {card.title}
                      </h3>

                      <p className="text-[15.5px] sm:text-base leading-[1.6] text-[#4F5C57]">
                        {card.description}
                      </p>

                      <span className="mt-4 sm:mt-5 flex items-center gap-2 text-[13.5px] font-medium text-[#1F4D3F]">
                        <FlipHintIcon reduced={prefersReducedMotion} />
                        <span>Flip to preview</span>
                      </span>
                    </div>

                    {/* Back Face */}
                    <div
                      style={{
                        backfaceVisibility: 'hidden',
                        WebkitBackfaceVisibility: 'hidden',
                        transform: prefersReducedMotion
                          ? undefined
                          : 'rotateY(180deg)',
                      }}
                      className={`absolute inset-0 flex flex-col justify-center gap-3.5 overflow-hidden rounded-[28px] bg-[#1F4D3F] p-7 sm:p-8 text-white group-focus-visible:ring-3 group-focus-visible:ring-[#1F4D3F] group-focus-visible:ring-offset-2 transition-opacity duration-200 ${
                        prefersReducedMotion && !flipped
                          ? 'pointer-events-none opacity-0'
                          : 'opacity-100'
                      }`}
                    >
                      <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#CFE0D8]">
                        {card.backEyebrow}
                      </span>

                      {index === 0 && (
                        <div className="flex flex-wrap gap-2">
                          {[
                            'Floorplans',
                            'Neighborhoods',
                            'Workspaces',
                            'Layouts',
                          ].map((chip) => (
                            <span
                              key={chip}
                              className="inline-block rounded-full border border-white/30 bg-white/14 px-[13px] py-[7px] text-[13.5px] font-medium text-white"
                            >
                              {chip}
                            </span>
                          ))}
                        </div>
                      )}

                      {index === 1 && (
                        <div className="flex flex-col gap-3">
                          <div className="flex gap-2.5">
                            <div className="flex-1 rounded-[12px] bg-white px-3.5 py-2.5 text-[#14201C]">
                              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                                Check-in
                              </span>
                              <span className="mt-0.5 block text-[15px] font-medium">
                                Select date
                              </span>
                            </div>
                            <div className="flex-1 rounded-[12px] bg-white px-3.5 py-2.5 text-[#14201C]">
                              <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                                Check-out
                              </span>
                              <span className="mt-0.5 block text-[15px] font-medium">
                                Select date
                              </span>
                            </div>
                          </div>

                          <div className="rounded-[12px] bg-white px-3.5 py-2.5 text-[#14201C]">
                            <span className="block text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#4F5C57]">
                              Stay purpose
                            </span>
                            <span className="mt-0.5 block text-[15px] font-medium">
                              Tell us why you visit
                            </span>
                          </div>
                        </div>
                      )}

                      {index === 2 && (
                        <div className="rounded-[14px] bg-white px-4 py-3.5 text-[#14201C]">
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
                          <div className="mt-[5px] flex items-center justify-between border-t border-[#CFD8D3] pt-[9px] text-sm font-semibold text-[#14201C]">
                            <span>Est. total (USD)</span>
                            <span className="font-semibold text-[#14201C] tabular-nums">
                              $X,XXX
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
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
