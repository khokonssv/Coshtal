import {
  ArrowRight,
  Briefcase,
  CalendarCheck2,
  Compass,
  FileCheck2,
  Home,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Reveal } from '../components/motion/Reveal';
import { Link } from '../context/RouterContext';
import { PROPERTY_LISTINGS } from '../data/properties';
import {
  BUTTON_HOVER_TRANSITION,
  fadeUp,
  stagger,
  VIEWPORT_ONCE,
} from '../lib/motion';

const STAY_AUDIENCES = [
  {
    icon: Briefcase,
    title: 'Business Travelers',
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
    title: 'Insurance Housing',
    description:
      'Immediate move-in coordination, step-free and family-sized multi-bedroom layouts, and transparent itemized quotes.',
  },
  {
    icon: Users,
    title: 'Families & Sabbaticals',
    description:
      'Fully equipped kitchens, private laundry, residential neighborhoods, and thoughtful furnishings ready from day one.',
  },
];

const WORKFLOW_STEPS = [
  {
    icon: Home,
    number: '01',
    title: 'Choose Your Residence',
    description:
      'Browse our portfolio of eight furnished residences, inspect room dimensions and amenities, and pick the layout that fits your household.',
  },
  {
    icon: CalendarCheck2,
    number: '02',
    title: 'Submit Stay Dates & Guest Profile',
    description:
      'Complete the quote request form with your exact check-in and check-out dates, contact details, and stay purpose.',
  },
  {
    icon: FileCheck2,
    number: '03',
    title: 'Automated Pricing & Owner Review',
    description:
      'Our pricing workflow calculates monthly rates, cleaning fees, refundable deposits, and discounts—or routes shorter/custom requests for prompt owner approval.',
  },
];

const FAQ_ITEMS = [
  {
    question: 'What is included in a Cohostal monthly quote?',
    answer:
      'Your quote itemizes the monthly rate, one-time departure cleaning fee, refundable security deposit, applicable length-of-stay discounts, and total estimated stay cost in USD. All utilities and fiber Wi-Fi are included.',
  },
  {
    question: 'Why do some requests enter Pending Owner Approval?',
    answer:
      'Requests with shorter stay durations, custom arrival windows, or special terms automatically route to a Cohostal owner for quick verification. Once reviewed, your quote updates directly on screen.',
  },
  {
    question: 'Do I pay anything when submitting a quote request?',
    answer:
      'No. Submitting a quote request prepares a personalized estimate without collecting payment or locking in a commitment.',
  },
];

export function HowItWorksPage() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  return (
    <div className="mx-auto max-w-[1160px] px-5 pt-12 pb-16 sm:px-8 sm:pt-16 sm:pb-24">
      <Reveal immediate distance={18} duration={0.5}>
        <div className="max-w-2xl border-b border-[#E7E4DC] pb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#1E4D3B]">
            Extended Stay Process
          </p>
          <h1 className="mt-2.5 font-display text-3xl font-semibold tracking-tight text-[#1C1E1C] sm:text-4xl [text-wrap:balance]">
            Furnished stays without guesswork
          </h1>
          <p className="mt-3 max-w-[65ch] text-base text-[#525651] leading-relaxed">
            From browsing our {PROPERTY_LISTINGS.length} residences to receiving an
            itemized USD quote, every step is built for clarity and speed.
          </p>
        </div>
      </Reveal>

      <section className="py-14 sm:py-18">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C] mb-10">
            Three Steps to Your Quote
          </h2>
        </Reveal>
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="relative grid grid-cols-1 gap-8 md:grid-cols-3"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-5 right-1/6 left-5 hidden h-px bg-[#DCD9D0] md:block"
          />
          {WORKFLOW_STEPS.map((step) => {
            const Icon = step.icon;
            return (
              <motion.div
                key={step.number}
                variants={fadeUp(prefersReducedMotion, {
                  distance: 24,
                  duration: 0.6,
                })}
                className="relative flex flex-col gap-3 rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-[var(--shadow-card)] md:border-transparent md:bg-transparent md:p-0 md:shadow-none"
              >
                <div className="flex items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DCD9D0] bg-[#FAF9F6] font-display text-xs font-semibold text-[#1E4D3B] ring-4 ring-[#FAF9F6] tabular-nums">
                    {step.number}
                  </span>
                  <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFF4F1] text-[#1E4D3B]">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <h3 className="mt-1 font-display text-lg font-semibold text-[#1C1E1C]">
                  {step.title}
                </h3>
                <p className="text-sm text-[#525651] leading-relaxed">
                  {step.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section className="border-t border-[#E7E4DC] py-14 sm:py-18">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C] mb-8">
            Built for Every Medium-Term Need
          </h2>
        </Reveal>
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT_ONCE}
          className="grid grid-cols-1 gap-6 sm:grid-cols-2"
        >
          {STAY_AUDIENCES.map((item) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                variants={fadeUp(prefersReducedMotion, {
                  distance: 22,
                  duration: 0.55,
                })}
                className="rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-[var(--shadow-card)]"
              >
                <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#EFF4F1] text-[#1E4D3B]">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-semibold text-[#1C1E1C]">
                  {item.title}
                </h3>
                <p className="mt-2 max-w-[65ch] text-sm text-[#525651] leading-relaxed">
                  {item.description}
                </p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <section className="border-t border-[#E7E4DC] py-14 sm:py-18">
        <Reveal>
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C] mb-8">
            Common Questions
          </h2>
        </Reveal>
        <Reveal>
          <div className="flex flex-col divide-y divide-[#E7E4DC] rounded-2xl border border-[#E7E4DC] bg-white px-6 shadow-[var(--shadow-card)] sm:px-8">
            {FAQ_ITEMS.map((faq) => (
              <div key={faq.question} className="py-6 sm:py-7">
                <h3 className="font-display text-base font-semibold text-[#1C1E1C]">
                  {faq.question}
                </h3>
                <p className="mt-2 max-w-[65ch] text-sm text-[#525651] leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </Reveal>
      </section>

      <Reveal>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-6 rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-[var(--shadow-card)] sm:p-8">
          <div>
            <h2 className="font-display text-xl font-semibold text-[#1C1E1C]">
              Ready to price your stay?
            </h2>
            <p className="mt-1.5 text-sm text-[#525651]">
              Select one of our {PROPERTY_LISTINGS.length} residences or jump
              straight to the quote form.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <motion.div
              className="inline-flex"
              whileHover={prefersReducedMotion ? undefined : { y: -2 }}
              whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
              transition={BUTTON_HOVER_TRANSITION}
            >
              <Link
                to="/listings"
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DCD9D0] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1E1C] transition-colors hover:border-[#BEB9AE] hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0"
              >
                Browse Residences
              </Link>
            </motion.div>
            <motion.div
              className="inline-flex"
              variants={{
                rest: { y: 0 },
                hover: prefersReducedMotion ? { y: 0 } : { y: -2 },
                tap: prefersReducedMotion ? { scale: 1 } : { scale: 0.98 },
              }}
              initial="rest"
              whileHover="hover"
              whileTap="tap"
              transition={BUTTON_HOVER_TRANSITION}
            >
              <Link
                to="/quote"
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-white whitespace-nowrap shrink-0"
              >
                <span>Request Quote</span>
                <motion.span
                  variants={{
                    rest: { x: 0 },
                    hover: prefersReducedMotion ? { x: 0 } : { x: 4 },
                  }}
                  transition={BUTTON_HOVER_TRANSITION}
                  className="inline-flex"
                >
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </motion.span>
              </Link>
            </motion.div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}
