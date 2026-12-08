import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { useIntro } from '../context/IntroContext';
import { Link, useRouter } from '../context/RouterContext';
import { EASE_SMOOTH } from '../lib/motion';

const NAV_ITEMS = [
  { label: 'Home', to: '/' },
  { label: 'Residences', to: '/listings' },
  { label: 'How It Works', to: '/how-it-works' },
  { label: 'Quote Request', to: '/quote' },
] as const;

export function Header() {
  const { pathname } = useRouter();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const { isIntroPlaying } = useIntro();
  const headerRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    const handlePointerDown = (event: PointerEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node | null)
      ) {
        setMobileMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('pointerdown', handlePointerDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('pointerdown', handlePointerDown);
    };
  }, [mobileMenuOpen]);

  function isActivePath(to: string): boolean {
    if (to === '/') return pathname === '/';
    if (to === '/listings') {
      return pathname === '/listings' || pathname.startsWith('/properties/');
    }
    return pathname === to;
  }

  const isNotchedHomeTop = pathname === '/' && !isScrolled && !mobileMenuOpen;

  return (
    <>
      <div className="h-[69px] shrink-0 md:hidden" aria-hidden="true" />
      <motion.header
        ref={headerRef}
        initial={
          isIntroPlaying
            ? false
            : prefersReducedMotion
              ? { opacity: 0 }
              : { opacity: 0, y: -8 }
        }
        animate={{ opacity: 1, y: 0 }}
        transition={{
          duration: prefersReducedMotion ? 0.15 : 0.4,
          ease: EASE_SMOOTH,
        }}
        className={`fixed inset-x-0 top-0 z-30 md:sticky transition-[border-color,background-color,box-shadow] duration-200 ${
          isNotchedHomeTop
            ? 'border-b border-[#E7E4DC] bg-[#FAF9F6] md:border-b-0 md:bg-transparent'
            : isScrolled || mobileMenuOpen
              ? 'border-b border-[#E7E4DC] bg-[#FAF9F6]/94 backdrop-blur-md shadow-[0_1px_12px_rgba(28,30,28,0.04)]'
              : 'border-b border-[#E7E4DC]/80 bg-[#FAF9F6]/90 backdrop-blur-md'
        }`}
      >
        <div className="mx-auto max-w-[1280px] pl-[max(0.875rem,env(safe-area-inset-left))] pr-[max(0.875rem,env(safe-area-inset-right))] sm:px-6">
          <div className="flex items-center justify-between gap-2 md:items-stretch">
            {/* Zone 1: Brand Wordmark Wing */}
            <div
              className={`relative flex items-center py-3 transition-colors duration-200 shrink-0 ${
                isNotchedHomeTop
                  ? 'md:rounded-br-[26px] md:bg-[#FAF9F6] md:pl-2 md:pr-8 md:py-4'
                  : 'pr-1 sm:pr-4'
              }`}
            >
              <Link
                to="/"
                data-intro-logo
                onClick={() => setMobileMenuOpen(false)}
                className={`inline-flex min-h-[44px] items-center gap-2 font-display text-[17px] min-[375px]:text-xl font-semibold tracking-tight text-[#1C1E1C] whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] rounded-md px-1 -ml-1 ${
                  isIntroPlaying ? 'opacity-0' : 'opacity-100'
                }`}
              >
                <svg
                  data-intro-logo-mark
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-[#1C1E1C] shrink-0"
                  aria-hidden="true"
                >
                  <path
                    d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-8.5Z"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinejoin="round"
                  />
                </svg>
                <span data-intro-logo-wordmark>Cohostal</span>
              </Link>

              {isNotchedHomeTop && (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 26 26"
                    className="pointer-events-none absolute top-0 left-full hidden h-[26px] w-[26px] md:block"
                  >
                    <path d="M0 0H26A26 26 0 0 0 0 26Z" fill="#FAF9F6" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 26 26"
                    className="pointer-events-none absolute top-full left-0 hidden h-[26px] w-[26px] md:block"
                  >
                    <path d="M0 0H26A26 26 0 0 0 0 26Z" fill="#FAF9F6" />
                  </svg>
                </>
              )}
            </div>

            {/* Zone 2: Centered Navigation Notch */}
            <nav
              aria-label="Primary"
              className="hidden md:flex flex-1 items-center justify-center gap-7 lg:gap-9 px-6 text-sm font-medium"
            >
              {NAV_ITEMS.map((item) => {
                const active = isActivePath(item.to);
                return (
                  <Link
                    key={item.to}
                    to={item.to}
                    aria-current={active ? 'page' : undefined}
                    className={`relative py-2 transition-colors whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] rounded ${
                      active
                        ? 'text-[#1C1E1C] font-semibold after:absolute after:inset-x-0 after:bottom-0.5 after:h-[2px] after:rounded-full after:bg-[#1E4D3B]'
                        : isNotchedHomeTop
                          ? 'text-[#1C1E1C]/85 hover:text-[#1C1E1C]'
                          : 'text-[#525651] hover:text-[#1C1E1C]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Zone 3: Primary CTA Wing */}
            <div
              className={`relative flex items-center gap-1.5 sm:gap-2 py-3 transition-colors duration-200 shrink-0 ${
                isNotchedHomeTop
                  ? 'md:rounded-bl-[26px] md:bg-[#FAF9F6] md:pl-8 md:pr-2 md:py-4'
                  : 'pl-1 sm:pl-4'
              }`}
            >
              {isNotchedHomeTop && (
                <>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 26 26"
                    className="pointer-events-none absolute top-0 right-full hidden h-[26px] w-[26px] md:block"
                  >
                    <path d="M26 0H0A26 26 0 0 1 26 26Z" fill="#FAF9F6" />
                  </svg>
                  <svg
                    aria-hidden="true"
                    viewBox="0 0 26 26"
                    className="pointer-events-none absolute top-full right-0 hidden h-[26px] w-[26px] md:block"
                  >
                    <path d="M26 0H0A26 26 0 0 1 26 26Z" fill="#FAF9F6" />
                  </svg>
                </>
              )}

              <Link
                to="/quote"
                onClick={() => setMobileMenuOpen(false)}
                className="group inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] rounded-full"
              >
                <span className="inline-flex min-h-[44px] md:min-h-[42px] items-center justify-center rounded-full bg-[#1E4D3B] px-3.5 min-[375px]:px-4 sm:px-5 py-2 text-xs sm:text-sm font-medium text-white transition-colors duration-150 group-hover:bg-[#163B2D]">
                  Request Quote
                </span>
                <span
                  aria-hidden="true"
                  className="hidden sm:inline-flex h-[42px] w-[42px] items-center justify-center rounded-full bg-[#1E4D3B] text-white transition-all duration-150 group-hover:bg-[#163B2D] group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </span>
              </Link>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-nav-menu"
                aria-label={
                  mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
                }
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-[#DCD9D0] bg-white text-[#1C1E1C] transition-colors hover:border-[#BEB9AE] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] md:hidden cursor-pointer shrink-0"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" aria-hidden="true" />
                ) : (
                  <Menu className="h-5 w-5" aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              id="mobile-nav-menu"
              aria-label="Mobile Navigation"
              initial={
                prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }
              }
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -6 }}
              transition={{
                duration: prefersReducedMotion ? 0.12 : 0.2,
                ease: EASE_SMOOTH,
              }}
              className="max-h-[calc(100dvh-69px)] overflow-y-auto overscroll-contain border-t border-[#E7E4DC] bg-[#FAF9F6] pl-[max(1.25rem,env(safe-area-inset-left))] pr-[max(1.25rem,env(safe-area-inset-right))] py-4 shadow-[0_12px_32px_rgba(28,30,28,0.12)] md:hidden"
            >
              <div className="flex flex-col gap-1.5">
                {NAV_ITEMS.map((item) => {
                  const active = isActivePath(item.to);
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileMenuOpen(false)}
                      aria-current={active ? 'page' : undefined}
                      className={`flex min-h-[48px] items-center rounded-xl px-3.5 py-3 text-base font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] ${
                        active
                          ? 'bg-[#EFF4F1] text-[#1E4D3B] font-semibold'
                          : 'text-[#525651] hover:bg-[#F1EFE9] hover:text-[#1C1E1C]'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
                <div className="pt-2">
                  <Link
                    to="/quote"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex min-h-[48px] w-full items-center justify-center rounded-full bg-[#1E4D3B] px-4 py-3 text-base font-medium text-white transition-colors hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
                  >
                    Request Quote
                  </Link>
                </div>
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </motion.header>
    </>
  );
}
