import { useRef, useState } from 'react';
import { ArrowRight, Plus } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const FAQ_EASE = [0.22, 1, 0.36, 1] as const;

const HOME_FAQ_ITEMS = [
  {
    id: 'home-faq-1',
    question: 'What is included in a Cohostal monthly quote?',
    answer:
      'Your quote itemizes the monthly rate, one-time departure cleaning fee, refundable security deposit, applicable length-of-stay discounts, and total estimated stay cost in USD. All utilities and 1 Gbps fiber internet are included.',
  },
  {
    id: 'home-faq-2',
    question: 'What stay lengths do Cohostal residences support?',
    answer:
      'Residences are structured for flexible medium-term stays of 30 to 180 nights—ideal for corporate travel, medical contracts, relocations, and insurance housing. Shorter or custom stays can also be submitted for direct owner review.',
  },
  {
    id: 'home-faq-3',
    question: 'Are furnishings, utilities, and Wi-Fi ready at move-in?',
    answer:
      'Yes. Every residence is turnkey furnished with a full kitchen, linens, dedicated workspace seating, electricity, water, municipal services, and high-speed fiber internet bundled from day one.',
  },
  {
    id: 'home-faq-4',
    question: 'Why do some requests enter Pending Owner Approval?',
    answer:
      'Requests with shorter stay durations, custom arrival windows, or special terms automatically route to a Cohostal owner for quick verification. Once reviewed, your itemized quote is sent to your inbox.',
  },
  {
    id: 'home-faq-5',
    question: 'Do I pay anything when submitting a quote request?',
    answer:
      'No. Submitting a quote request prepares a personalized USD estimate sent by email without collecting payment or locking in a commitment.',
  },
] as const;

export function FaqSection() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(sectionRef, { once: true, amount: 0.08 });
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  function toggleItem(index: number) {
    setOpenIndex((prev) => (prev === index ? null : index));
  }

  return (
    <section
      ref={sectionRef}
      id="faq"
      aria-labelledby="home-faq-title"
      className="border-t border-[#E7E4DC] bg-[#FAF9F6] text-[#14201C]"
    >
      <div className="mx-auto flex max-w-[1200px] flex-wrap items-start gap-x-20 gap-y-8 px-4 py-12 sm:gap-y-12 sm:px-6 sm:py-24 lg:py-[104px]">
        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={
            prefersReducedMotion
              ? undefined
              : isInView
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
          }
          transition={{ duration: 0.7, ease: FAQ_EASE }}
          className="flex max-w-[380px] min-w-0 flex-1 basis-full md:basis-[280px] flex-col gap-3.5 sm:gap-4"
        >
          <span className="text-[13px] font-semibold uppercase tracking-[0.14em] text-[#1F4D3F]">
            FAQ
          </span>
          <h2
            id="home-faq-title"
            className="font-display text-[clamp(1.65rem,5.5vw,2.25rem)] sm:text-[clamp(2rem,4vw,2.75rem)] font-semibold leading-[1.1] tracking-[-0.02em] text-[#14201C]"
          >
            Common questions
          </h2>
          <p className="text-base sm:text-[17px] leading-[1.6] text-[#4F5C57]">
            Quick answers about furnished residences, stay lengths, utilities,
            quotes, and owner approvals.
          </p>
          <div className="pt-1">
            <Link
              to="/quote"
              className="group/faqcta inline-flex min-h-[44px] items-center gap-2 rounded-md text-[15px] font-semibold text-[#1F4D3F] transition-colors duration-200 hover:text-[#14201C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6]"
            >
              <span>Need a custom quote? Request one</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-200 group-hover/faqcta:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover/faqcta:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </div>
        </motion.div>

        <motion.div
          initial={prefersReducedMotion ? false : { opacity: 0, y: 24 }}
          animate={
            prefersReducedMotion
              ? undefined
              : isInView
                ? { opacity: 1, y: 0 }
                : { opacity: 0, y: 24 }
          }
          transition={{ duration: 0.7, delay: 0.1, ease: FAQ_EASE }}
          className="min-w-0 flex-[2] basis-full md:basis-[440px] lg:basis-[520px] border-t border-[#E4E1D6]"
        >
          {HOME_FAQ_ITEMS.map((faq, index) => {
            const isOpen = openIndex === index;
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
                    onClick={() => toggleItem(index)}
                    className="group/faq flex min-h-[44px] w-full cursor-pointer items-center justify-between gap-4 sm:gap-6 py-5 sm:py-[26px] text-left text-[#14201C] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1F4D3F] focus-visible:ring-offset-3 focus-visible:ring-offset-[#FAF9F6]"
                  >
                    <span className="font-display text-base sm:text-[19px] font-semibold tracking-[-0.01em] transition-colors duration-200 group-hover/faq:text-[#1F4D3F]">
                      {faq.question}
                    </span>
                    <span
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full border transition-[rotate,transform,background-color,color,border-color] duration-[350ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                        isOpen
                          ? 'rotate-45 border-[#1F4D3F] bg-[#1F4D3F] text-white'
                          : 'border-[#CFD8D3] text-[#1F4D3F] group-hover/faq:border-[#1F4D3F]'
                      }`}
                    >
                      <Plus
                        className="h-4 w-4"
                        strokeWidth={2.2}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </h3>

                <div
                  id={answerId}
                  role="region"
                  aria-labelledby={questionId}
                  className={`grid transition-[grid-template-rows,opacity] duration-[400ms] ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
                    isOpen
                      ? 'grid-rows-[1fr] opacity-100'
                      : 'grid-rows-[0fr] opacity-0'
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
        </motion.div>
      </div>
    </section>
  );
}
