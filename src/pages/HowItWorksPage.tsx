import { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Calendar,
  Compass,
  Home,
  Mail,
  Plus,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Reveal } from '../components/motion/Reveal';
import { Link } from '../context/RouterContext';
import { PROPERTY_LISTINGS } from '../data/properties';
import { fadeUp, stagger, VIEWPORT_ONCE } from '../lib/motion';

const PROCESS_STEPS = [
  {
    number: '01',
    icon: Home,
    title: 'Choose your residence',
    description:
      'Browse our portfolio of eight furnished residences, inspect room dimensions and amenities, and pick the layout that fits your household.',
    done: false,
  },
  {
    number: '02',
    icon: Calendar,
    title: 'Submit stay dates & guest profile',
    description:
      'Complete the quote request form with your exact check-in and check-out dates, contact details, and stay purpose.',
    done: false,
  },
  {
    number: '03',
    icon: Mail,
    title: 'Automated pricing & owner review',
    description:
      'Our pricing workflow calculates monthly rates, cleaning fees, refundable deposits and discounts, or routes shorter and custom requests to an owner for prompt approval. Your itemized quote arrives by email.',
    done: true,
  },
] as const;

const USE_CASES = [
  {
    icon: Briefcase,
    title: 'Business travelers',
    description:
      'Quiet workspaces, 1 Gbps fiber internet, ergonomic seating, and streamlined employer invoicing.',
  },
  {
    icon: Compass,
    title: 'Relocations',
    description:
      'Flexible 30-to-180-night stays while purchasing a home, onboarding with a new team, or settling into a neighborhood.',
  },
  {
    icon: ShieldCheck,
    title: 'Insurance housing',
    description:
      'Immediate move-in coordination, step-free and family-sized multi-bedroom layouts, and transparent itemized quotes.',
  },
  {
    icon: Users,
    title: 'Families & sabbaticals',
    description:
      'Fully equipped kitchens, private laundry, residential neighborhoods, and thoughtful furnishings ready from day one.',
  },
] as const;

const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'What is included in a Cohostal monthly quote?',
    answer:
      'Your quote itemizes the monthly rate, one-time departure cleaning fee, refundable security deposit, applicable length-of-stay discounts, and total estimated stay cost in USD. All utilities and fiber Wi-Fi are included.',
  },
  {
    id: 'faq-2',
    question: 'Why do some requests enter Pending Owner Approval?',
    answer:
      'Requests with shorter stay durations, custom arrival windows, or special terms automatically route to a Cohostal owner for quick verification. Once reviewed, your quote is sent to your inbox.',
  },
  {
    id: 'faq-3',
    question: 'Do I pay anything when submitting a quote request?',
    answer:
      'No. Submitting a quote request prepares a personalized estimate without collecting payment or locking in a commitment.',
  },
] as const;

export function HowItWorksPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  function toggleFaq(index: number) {
    setOpenFaqIndex((prev) => (prev === index ? null : index));
  }

  return (
    <div className="bg-[#FAF9F6] text-[#14201C]">
      {/* HERO */}
      <section className="pt-9 pb-10 sm:pt-16 sm:pb-14 md:pt-24 md:pb-[72px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-end justify-between gap-8 sm:gap-12 px-4 sm:px-8">
          <Reveal
            immediate
            distance={24}
            duration={0.65}
            className="flex max-w-[760px] min-w-0 flex-1 basis-full sm:basis-[520px] flex-col gap-4 sm:gap-6"
          >
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              Extended stay process
            </span>
            <h1 className="font-display text-[clamp(2rem,8.5vw,2.75rem)] sm:text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.05] sm:leading-[1.02] tracking-[-0.035em] text-[#14201C]">
              Furnished stays without guesswork
            </h1>
            <p className="max-w-[620px] text-base sm:text-[20px] leading-[1.6] text-[#4F5C57]">
              From browsing our {PROPERTY_LISTINGS.length} residences to
              receiving an itemized USD quote, every step is built for clarity
              and speed.
            </p>
            <div className="mt-2 flex flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link
                to="/quote"
                className="group/btn inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-[#1F4D3F] bg-[#1F4D3F] px-6 text-[15px] font-semibold text-white transition-[transform,background-color,box-shadow] duration-200 hover:-translate-y-0.5 hover:bg-[#173B30] hover:shadow-[0_10px_24px_rgba(31,77,63,0.28)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3 whitespace-nowrap shrink-0"
              >
                <span>Request Quote</span>
                <ArrowRight
                  className="h-[18px] w-[18px] transition-transform duration-200 group-hover/btn:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
              <Link
                to="/listings"
                className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center rounded-full border border-[#CFD8D3] bg-white px-6 text-[15px] font-semibold text-[#14201C] transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#1F4D3F] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3 whitespace-nowrap shrink-0"
              >
                Browse Residences
              </Link>
            </div>
          </Reveal>

          <Reveal
            immediate
            delay={0.1}
            distance={24}
            duration={0.65}
            className="w-full sm:w-auto min-w-0 flex-initial basis-full sm:basis-[380px] rounded-[20px] sm:rounded-[24px] border border-[#E4E1D6] bg-white px-5 sm:px-7 py-1 sm:py-2"
          >
            <div className="flex items-baseline justify-between gap-4 border-b border-[#E4E1D6] py-4 sm:py-[22px]">
              <strong className="font-display text-2xl sm:text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#1F4D3F] tabular-nums shrink-0">
                {PROPERTY_LISTINGS.length}
              </strong>
              <span className="text-sm sm:text-[15px] text-right text-[#4F5C57]">
                furnished residences
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-[#E4E1D6] py-4 sm:py-[22px]">
              <strong className="font-display text-2xl sm:text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#1F4D3F] tabular-nums shrink-0">
                30–180
              </strong>
              <span className="text-sm sm:text-[15px] text-right text-[#4F5C57]">
                night flexible stays
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 py-4 sm:py-[22px]">
              <strong className="font-display text-2xl sm:text-[34px] font-semibold leading-none tracking-[-0.03em] text-[#1F4D3F] tabular-nums shrink-0">
                1 Gbps
              </strong>
              <span className="text-sm sm:text-[15px] text-right text-[#4F5C57]">
                fiber, utilities included
              </span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* STEPS (HOUSES) */}
      <section className="border-y border-[#E4E1D6] bg-[#F3F1EA] py-12 sm:pt-[72px] sm:pb-[104px]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="mb-8 sm:mb-14 flex max-w-[640px] flex-col gap-3 sm:gap-3.5">
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              The process
            </span>
            <h2 className="font-display text-[clamp(1.65rem,5vw,2rem)] sm:text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              Three steps to your quote
            </h2>
          </div>

          <motion.div
            variants={stagger(0.12)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="group/houses flex flex-wrap items-stretch gap-x-14 gap-y-8 sm:gap-y-10 px-0 sm:px-[14px]"
          >
            {PROCESS_STEPS.map((step) => {
              const Icon = step.icon;
              return (
                <motion.article
                  key={step.number}
                  variants={fadeUp(prefersReducedMotion, {
                    distance: 28,
                    duration: 0.75,
                  })}
                  className="group/house flex min-w-0 flex-1 basis-full sm:basis-[300px] lg:basis-[320px] flex-col"
                >
                  <div className="flex flex-1 flex-col will-change-transform transition-[transform,filter,opacity] duration-[380ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/houses:opacity-72 group-hover/house:!opacity-100 group-hover/house:[transform:translateY(-8px)] group-focus-within/house:!opacity-100 group-focus-within/house:[transform:translateY(-8px)] group-hover/house:drop-shadow-[0_20px_24px_rgba(20,32,28,0.14)] group-focus-within/house:drop-shadow-[0_20px_24px_rgba(20,32,28,0.14)] motion-reduce:transition-none motion-reduce:group-hover/house:[transform:none] motion-reduce:group-hover/houses:opacity-100">
                    <div className="relative z-[1] mx-0 sm:-mx-[14px] -mb-px h-[68px] sm:h-[76px]">
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        aria-hidden="true"
                        className="absolute inset-0 h-full w-full overflow-visible"
                      >
                        <polygon
                          points="0,100 50,3 100,100"
                          className="fill-white stroke-[#E4E1D6] stroke-[1] [stroke-linejoin:round] [vector-effect:non-scaling-stroke] transition-colors duration-[320ms] ease-out group-hover/house:stroke-[#1F4D3F] motion-reduce:transition-none"
                        />
                      </svg>
                      <div
                        className={`absolute bottom-[8px] sm:bottom-[10px] left-1/2 flex h-11 w-11 items-center justify-center rounded-full border-[1.5px] border-[#1F4D3F] font-display text-[15px] font-semibold tabular-nums [transform:translateX(-50%)_scale(1)] transition-[background-color,color,transform] duration-[360ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/house:[transform:translateX(-50%)_scale(1.1)] motion-reduce:transition-none motion-reduce:group-hover/house:[transform:translateX(-50%)_scale(1)] ${
                          step.done
                            ? 'bg-[#1F4D3F] text-white'
                            : 'bg-white text-[#1F4D3F] group-hover/house:bg-[#1F4D3F] group-hover/house:text-white'
                        }`}
                      >
                        {step.number}
                      </div>
                    </div>

                    <div className="flex flex-1 flex-col gap-3.5 rounded-b-[24px] border border-t-0 border-[#E4E1D6] bg-white px-5 pt-7 pb-8 sm:px-8 sm:pt-8 sm:pb-10 transition-colors duration-[320ms] ease-out group-hover/house:border-[#1F4D3F] motion-reduce:transition-none">
                      <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EAF0EC] text-[#1F4D3F] transition-[transform,background-color,color] duration-300 ease-out group-hover/house:[transform:rotate(-6deg)_scale(1.06)] motion-reduce:transition-none">
                        <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                      </div>
                      <h3 className="font-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#14201C] transition-colors duration-[320ms] ease-out group-hover/house:text-[#1F4D3F] motion-reduce:transition-none">
                        {step.title}
                      </h3>
                      <p className="text-base leading-[1.65] text-[#4F5C57]">
                        {step.description}
                      </p>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* USE CASES */}
      <section className="py-12 sm:py-[112px]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="mb-8 sm:mb-12 flex max-w-[640px] flex-col gap-3 sm:gap-3.5">
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              Who it is for
            </span>
            <h2 className="font-display text-[clamp(1.65rem,5vw,2rem)] sm:text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              Built for every medium-term need
            </h2>
          </div>

          <motion.div
            variants={stagger(0.1)}
            initial="hidden"
            whileInView="visible"
            viewport={VIEWPORT_ONCE}
            className="flex flex-wrap gap-4 sm:gap-5"
          >
            {USE_CASES.map((item) => {
              const Icon = item.icon;
              return (
                <motion.article
                  key={item.title}
                  variants={fadeUp(prefersReducedMotion, {
                    distance: 28,
                    duration: 0.7,
                  })}
                  className="group/need flex min-w-0 flex-1 basis-full sm:basis-[260px] flex-col"
                >
                  <div className="flex flex-1 flex-col gap-3.5 rounded-[22px] sm:rounded-[24px] border border-[#E4E1D6] bg-white p-6 sm:p-8 will-change-transform transition-[transform,box-shadow,border-color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/need:[transform:translateY(-6px)] group-hover/need:border-[#1F4D3F] group-hover/need:shadow-[0_18px_36px_rgba(20,32,28,0.1)] motion-reduce:transition-none motion-reduce:group-hover/need:[transform:none]">
                    <div className="flex h-12 w-12 items-center justify-center rounded-[14px] bg-[#EAF0EC] text-[#1F4D3F] transition-[transform,background-color,color] duration-300 ease-out group-hover/need:bg-[#1F4D3F] group-hover/need:text-white motion-reduce:transition-none">
                      <Icon className="h-6 w-6" strokeWidth={1.8} aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-lg sm:text-[21px] font-semibold tracking-[-0.02em] text-[#14201C]">
                      {item.title}
                    </h3>
                    <p className="text-[15.5px] leading-[1.65] text-[#4F5C57]">
                      {item.description}
                    </p>
                  </div>
                </motion.article>
              );
            })}
          </motion.div>
        </div>
      </section>

      {/* FAQ */}
      <section className="pt-4 pb-12 sm:pt-6 sm:pb-[112px]">
        <div className="mx-auto flex max-w-[1280px] flex-wrap items-start gap-x-24 gap-y-8 sm:gap-y-12 px-4 sm:px-8">
          <div className="flex max-w-[380px] min-w-0 flex-1 basis-full md:basis-[280px] flex-col gap-3 sm:gap-3.5">
            <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
              FAQ
            </span>
            <h2 className="font-display text-[clamp(1.65rem,5vw,2rem)] sm:text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]">
              Common questions
            </h2>
            <p className="text-base sm:text-[17px] leading-[1.6] text-[#4F5C57]">
              Quick answers about quotes, approvals and payment.
            </p>
          </div>

          <div className="min-w-0 flex-[2] basis-full md:basis-[440px] lg:basis-[480px] border-t border-[#E4E1D6]">
            {FAQ_ITEMS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              const questionId = `${faq.id}-q`;
              const answerId = `${faq.id}-a`;

              return (
                <div key={faq.id} className="border-b border-[#E4E1D6]">
                  <h3>
                    <button
                      type="button"
                      id={questionId}
                      aria-expanded={isOpen}
                      aria-controls={answerId}
                      onClick={() => toggleFaq(index)}
                      className="group/faq flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 sm:gap-6 py-5 sm:py-[26px] text-left text-[#14201C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3"
                    >
                      <span className="font-display text-base sm:text-[19px] font-semibold tracking-[-0.01em] transition-colors duration-200 group-hover/faq:text-[#1F4D3F]">
                        {faq.question}
                      </span>
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,color,border-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                          isOpen
                            ? 'rotate-45 border-[#1F4D3F] bg-[#1F4D3F] text-white'
                            : 'border-[#CFD8D3] text-[#1F4D3F]'
                        }`}
                      >
                        <Plus className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                      </span>
                    </button>
                  </h3>

                  <div
                    id={answerId}
                    role="region"
                    aria-labelledby={questionId}
                    className={`grid transition-[grid-template-rows] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                      isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
                    }`}
                  >
                    <div className="min-h-0 overflow-hidden">
                      <p className="pb-6 sm:pb-7 pr-0 text-base sm:text-[16.5px] leading-[1.7] text-[#4F5C57] sm:pr-[60px]">
                        {faq.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pb-12 sm:pb-[112px]">
        <div className="mx-auto max-w-[1280px] px-4 sm:px-8">
          <div className="relative flex flex-wrap items-center justify-between gap-7 sm:gap-10 overflow-hidden rounded-[22px] bg-[#1F4D3F] px-6 py-9 text-white sm:rounded-[32px] sm:px-16 sm:py-[72px]">
            <svg
              viewBox="0 0 200 200"
              fill="none"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="2"
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -bottom-[70px] h-[240px] w-[240px] sm:h-[360px] sm:w-[360px]"
            >
              <path d="M10 100L100 20l90 80" />
              <path d="M30 90v100h140V90" />
              <path d="M85 190v-60h30v60" />
            </svg>

            <div className="relative flex max-w-[560px] flex-col gap-3 sm:gap-3.5">
              <h2 className="font-display text-[clamp(1.65rem,5vw,2rem)] sm:text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-white">
                Ready to price your stay?
              </h2>
              <p className="text-base sm:text-lg leading-[1.6] text-white/82">
                Select one of our {PROPERTY_LISTINGS.length} residences or jump
                straight to the quote form.
              </p>
            </div>

            <div className="relative flex w-full sm:w-auto flex-col sm:flex-row sm:flex-wrap gap-3">
              <Link
                to="/listings"
                className="inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center rounded-full border border-white/45 bg-transparent px-6 text-[15px] font-semibold text-white transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-white focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-3 focus-visible:ring-offset-[#1F4D3F] whitespace-nowrap shrink-0"
              >
                Browse Residences
              </Link>
              <Link
                to="/quote"
                className="group/cta inline-flex w-full sm:w-auto min-h-[48px] items-center justify-center gap-2.5 rounded-full border border-white bg-white px-6 text-[15px] font-semibold text-[#14201C] transition-[transform,box-shadow] duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.25)] focus:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-3 focus-visible:ring-offset-[#1F4D3F] whitespace-nowrap shrink-0"
              >
                <span>Request Quote</span>
                <ArrowRight
                  className="h-[18px] w-[18px] transition-transform duration-200 group-hover/cta:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
