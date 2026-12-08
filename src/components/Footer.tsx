import { ArrowRight, ArrowUp } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const FOOTER_EASE = [0.2, 0.7, 0.2, 1] as const;
const FOOTER_VIEWPORT = { once: true, amount: 0.15 } as const;

const FOOTER_LINKS = [
  { label: 'Home', to: '/', strong: false },
  { label: 'Residences', to: '/listings', strong: false },
  { label: 'How It Works', to: '/how-it-works', strong: false },
  { label: 'Request Quote', to: '/quote', strong: true },
] as const;

const FOOTER_FACTS = [
  '30 to 180 night stays',
  'Utilities and fiber Wi-Fi included',
  'Itemized quote in USD, sent by email',
] as const;

export function Footer() {
  const prefersReducedMotion = Boolean(useReducedMotion());

  function handleBackToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  const columnContainerVariants = prefersReducedMotion
    ? undefined
    : {
        hidden: {},
        visible: {
          transition: {
            staggerChildren: 0.1,
          },
        },
      };

  const columnItemVariants = prefersReducedMotion
    ? undefined
    : {
        hidden: { opacity: 0, y: 24 },
        visible: {
          opacity: 1,
          y: 0,
          transition: {
            duration: 0.8,
            ease: FOOTER_EASE,
          },
        },
      };

  return (
    <footer id="footer" className="bg-[#FAF9F6] text-white">
      {/* Gabled roof edge */}
      <div className="h-[56px] sm:h-[88px] leading-[0]" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon points="0,100 50,8 100,100" className="fill-[#1F4D3F]" />
        </svg>
      </div>

      <div className="-mt-px bg-[#1F4D3F] px-5 pt-6 pb-[calc(5.25rem+env(safe-area-inset-bottom)+var(--mobile-bottom-bar-offset,0px))] sm:px-8 sm:pt-8 sm:pb-[calc(2.5rem+env(safe-area-inset-bottom)+var(--mobile-bottom-bar-offset,0px))]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-10 sm:gap-14">
          {/* Top: headline + CTA */}
          <div className="flex flex-wrap items-end justify-between gap-8 border-b border-white/18 pb-10 sm:pb-14">
            <div className="flex max-w-[620px] flex-col gap-4">
              <h2 className="font-display text-[clamp(32px,4vw,44px)] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                Furnished stays made simple.
              </h2>
              <p className="text-[17px] leading-[1.65] text-white/80">
                Medium-term furnished residences for business travelers,
                relocations, and extended stays.
              </p>
            </div>

            <Link
              to="/quote"
              className="group/fbtn inline-flex min-h-[48px] w-full sm:w-auto items-center justify-center gap-2.5 rounded-full border border-white bg-white px-6 text-[15px] font-semibold text-[#14201C] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(0,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] whitespace-nowrap shrink-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span>Request Quote</span>
              <ArrowRight
                className="h-[18px] w-[18px] transition-transform duration-250 ease-out group-hover/fbtn:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover/fbtn:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </div>

          {/* Columns */}
          <motion.div
            variants={columnContainerVariants}
            initial={prefersReducedMotion ? false : 'hidden'}
            whileInView={prefersReducedMotion ? undefined : 'visible'}
            viewport={FOOTER_VIEWPORT}
            className="flex flex-wrap justify-between gap-x-16 gap-y-10"
          >
            <motion.div
              variants={columnItemVariants}
              className="flex min-w-0 flex-1 basis-[260px] max-w-[360px] flex-col gap-[18px]"
            >
              <Link
                to="/"
                className="inline-flex min-h-[44px] self-start items-center gap-2.5 rounded-md font-display text-[22px] font-semibold tracking-[-0.02em] text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px]"
              >
                <svg
                  width="26"
                  height="26"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                  className="shrink-0"
                >
                  <path d="M3 11l9-7 9 7v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" />
                </svg>
                <span>Cohostal</span>
              </Link>
              <p className="text-[15px] leading-[1.65] text-white/72">
                Eight furnished residences, one transparent quote.
              </p>
            </motion.div>

            <motion.nav
              variants={columnItemVariants}
              aria-label="Footer"
              className="flex flex-initial basis-[200px] flex-col gap-1 sm:gap-2.5"
            >
              <h3 className="mb-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white/62">
                Explore
              </h3>
              {FOOTER_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`relative inline-flex min-h-[44px] sm:min-h-0 items-center self-start rounded-md py-1.5 text-[15.5px] transition-[color,transform] duration-200 ease-[cubic-bezier(.2,.7,.2,1)] after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-[3px] after:h-px after:bg-white after:origin-left after:scale-x-0 after:transition-transform after:duration-300 after:ease-[cubic-bezier(.2,.7,.2,1)] hover:text-white hover:translate-x-[3px] hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] motion-reduce:transition-none motion-reduce:hover:translate-x-0 motion-reduce:after:transition-none ${
                    item.strong
                      ? 'font-semibold text-white'
                      : 'text-white/78'
                  }`}
                >
                  {item.label}
                </Link>
              ))}
            </motion.nav>

            <motion.div
              variants={columnItemVariants}
              className="flex flex-initial basis-[280px] flex-col gap-3.5"
            >
              <h3 className="mb-2 font-display text-[13px] font-semibold uppercase tracking-[0.14em] text-white/62">
                Good to know
              </h3>
              {FOOTER_FACTS.map((fact) => (
                <div
                  key={fact}
                  className="flex items-center gap-3 text-[15.5px] text-white/86"
                >
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 shrink-0 rounded-full bg-white/55"
                  />
                  <span>{fact}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Bottom bar */}
          <div className="flex flex-wrap items-center justify-between gap-5 border-t border-white/18 pt-7 sm:pr-20 min-[1480px]:pr-0">
            <p className="text-sm text-white/70">
              © 2026 Cohostal. Furnished stays made simple.
            </p>
            <button
              type="button"
              onClick={handleBackToTop}
              className="group/totop inline-flex min-h-[44px] items-center gap-2.5 rounded-full border border-white/28 pl-4 pr-1.5 text-sm font-medium text-white transition-colors duration-200 hover:border-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] cursor-pointer motion-reduce:transition-none"
            >
              <span>Back to top</span>
              <span
                aria-hidden="true"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-white/14 transition-[transform,background-color] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] group-hover/totop:-translate-y-[3px] group-hover/totop:bg-white/26 motion-reduce:transition-none motion-reduce:group-hover/totop:translate-y-0"
              >
                <ArrowUp className="h-4 w-4" strokeWidth={2.2} />
              </span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
