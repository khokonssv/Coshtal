import { useRef } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { Link } from '../context/RouterContext';

const FOOTER_EASE = [0.2, 0.7, 0.2, 1] as const;

const FOOTER_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Residences', to: '/listings' },
  { label: 'How It Works', to: '/how-it-works' },
] as const;

export function Footer() {
  const footerRef = useRef<HTMLElement | null>(null);
  const isInView = useInView(footerRef, { once: true, amount: 0.05 });
  const prefersReducedMotion = Boolean(useReducedMotion());

  function handleBackToTop() {
    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
    });
  }

  function rowMotion(delaySeconds: number) {
    if (prefersReducedMotion) return {};
    return {
      initial: { opacity: 0, y: 16 },
      animate: isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 16 },
      transition: {
        duration: 0.7,
        delay: delaySeconds,
        ease: FOOTER_EASE,
      },
    };
  }

  return (
    <footer ref={footerRef} id="footer" className="bg-[#FAF9F6] text-white">
      {/* Gabled roof edge */}
      <div className="h-[28px] md:h-[40px] leading-[0]" aria-hidden="true">
        <svg
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
          className="block h-full w-full"
        >
          <polygon points="0,100 50,6 100,100" className="fill-[#1F4D3F]" />
        </svg>
      </div>

      <div className="-mt-px bg-[#1F4D3F] px-5 pt-3 pb-[calc(5.25rem+env(safe-area-inset-bottom)+var(--mobile-bottom-bar-offset,0px))] md:px-8 md:pt-3 md:pb-[calc(1.25rem+env(safe-area-inset-bottom)+var(--mobile-bottom-bar-offset,0px))]">
        <div className="mx-auto flex max-w-[1280px] flex-col gap-[18px]">
          {/* Main row: brand, links, CTA */}
          <motion.div
            {...rowMotion(0)}
            className="flex flex-col items-start justify-between gap-x-8 gap-y-4 border-b border-white/18 pb-[18px] md:flex-row md:flex-wrap md:items-center"
          >
            <div className="flex flex-wrap items-center gap-3 sm:gap-4">
              <Link
                to="/"
                className="inline-flex min-h-[44px] items-center gap-2.5 rounded-md font-display text-[21px] font-semibold tracking-[-0.02em] text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px]"
              >
                <svg
                  width="24"
                  height="24"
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
              <span
                className="hidden min-[380px]:block h-5 w-px bg-white/28"
                aria-hidden="true"
              />
              <p className="text-[14.5px] text-white/78">
                Furnished stays made simple.
              </p>
            </div>

            <nav
              aria-label="Footer"
              className="flex flex-wrap items-center gap-x-7 gap-y-1"
            >
              {FOOTER_LINKS.map((item) => (
                <Link
                  key={item.to}
                  to={item.to}
                  className='relative inline-flex min-h-[44px] md:min-h-0 items-center rounded-md py-1.5 text-[15px] text-white/80 transition-colors duration-200 hover:text-white after:content-[""] after:absolute after:left-0 after:right-0 after:bottom-[2px] after:h-px after:bg-white after:origin-left after:scale-x-0 after:transition-transform after:duration-300 after:ease-[cubic-bezier(.2,.7,.2,1)] hover:after:scale-x-100 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] motion-reduce:transition-none motion-reduce:after:transition-none'
                >
                  {item.label}
                </Link>
              ))}
            </nav>

            <Link
              to="/quote"
              className="group/fbtn inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 rounded-full border border-white bg-white px-5 text-[14.5px] font-semibold text-[#14201C] transition-[transform,box-shadow] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_8px_20px_rgba(0,0,0,0.28)] focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] whitespace-nowrap shrink-0 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              <span>Request Quote</span>
              <ArrowRight
                className="h-4 w-4 transition-transform duration-250 ease-out group-hover/fbtn:translate-x-[3px] motion-reduce:transition-none motion-reduce:group-hover/fbtn:translate-x-0"
                aria-hidden="true"
              />
            </Link>
          </motion.div>

          {/* Bottom line */}
          <motion.div
            {...rowMotion(0.12)}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2.5 sm:pr-20 min-[1480px]:pr-0"
          >
            <p className="text-[13.5px] text-white/72">
              © 2026 Cohostal · Developed by Khokon
            </p>
            <button
              type="button"
              onClick={handleBackToTop}
              className="group/totop inline-flex min-h-[44px] md:min-h-0 items-center gap-2 rounded-md text-[13.5px] text-white/80 transition-colors duration-200 hover:text-white focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-[3px] cursor-pointer motion-reduce:transition-none"
            >
              <span>Back to top</span>
              <span
                aria-hidden="true"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/14 transition-[transform,background-color] duration-300 ease-[cubic-bezier(.2,.7,.2,1)] group-hover/totop:-translate-y-[3px] group-hover/totop:bg-white/26 motion-reduce:transition-none motion-reduce:group-hover/totop:translate-y-0"
              >
                <ArrowUp className="h-3.5 w-3.5" strokeWidth={2.2} />
              </span>
            </button>
          </motion.div>
        </div>
      </div>
    </footer>
  );
}
