import { lazy, Suspense, useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ChatWidget } from './components/ChatWidget';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { IntroSplash, useIntroSeen } from './components/IntroSplash';
import { IntroContext } from './context/IntroContext';
import { Link, RouterProvider, useRouter } from './context/RouterContext';
import { PROPERTY_LISTINGS } from './data/properties';
import { pageTransition } from './lib/motion';
import { HomePage } from './pages/HomePage';

const HowItWorksPage = lazy(() =>
  import('./pages/HowItWorksPage').then((m) => ({ default: m.HowItWorksPage }))
);
const ListingsPage = lazy(() =>
  import('./pages/ListingsPage').then((m) => ({ default: m.ListingsPage }))
);
const PropertyDetailsPage = lazy(() =>
  import('./pages/PropertyDetailsPage').then((m) => ({
    default: m.PropertyDetailsPage,
  }))
);
const QuotePage = lazy(() =>
  import('./pages/QuotePage').then((m) => ({ default: m.QuotePage }))
);

function PageView({ pathname }: { pathname: string }) {
  if (pathname === '/') {
    return <HomePage />;
  }

  if (pathname === '/listings') {
    return <ListingsPage />;
  }

  if (pathname === '/how-it-works') {
    return <HowItWorksPage />;
  }

  if (pathname === '/quote') {
    return <QuotePage />;
  }

  if (pathname.startsWith('/properties/')) {
    const slug = decodeURIComponent(pathname.slice('/properties/'.length));
    return <PropertyDetailsPage slug={slug} />;
  }

  return (
    <div className="page-container py-20 text-center">
      <div className="rounded-2xl border border-[#E7E4DC] bg-white px-6 py-14 shadow-[var(--shadow-card)]">
        <h1 className="font-display text-2xl font-semibold text-[#1C1E1C] sm:text-3xl">
          Page Not Found
        </h1>
        <p className="mx-auto mt-3 max-w-md text-base text-[#525651] leading-relaxed">
          We couldn&apos;t locate that page. Explore our {PROPERTY_LISTINGS.length}{' '}
          furnished residences or submit a quote request directly.
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/listings"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1E4D3B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-white"
          >
            Browse Residences
          </Link>
          <Link
            to="/quote"
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-[#DCD9D0] bg-white px-5 py-2.5 text-sm font-medium text-[#1C1E1C] transition-colors hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B]"
          >
            Request Quote
          </Link>
        </div>
      </div>
    </div>
  );
}

function AppShell() {
  const { pathname } = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const [initialPathname] = useState(pathname);
  const { shouldShowIntro, dismissIntro } = useIntroSeen(initialPathname);
  const [introWasShown] = useState(shouldShowIntro);
  const [isHoldingHero, setIsHoldingHero] = useState(shouldShowIntro);

  const handlePageRevealStart = useCallback(() => {
    setIsHoldingHero(false);
  }, []);

  const handleIntroComplete = useCallback(() => {
    setIsHoldingHero(false);
    dismissIntro();
  }, [dismissIntro]);

  const introContextValue = useMemo(
    () => ({
      isIntroPlaying: shouldShowIntro,
      isHoldingHero,
      introWasShown,
    }),
    [shouldShowIntro, isHoldingHero, introWasShown]
  );

  return (
    <IntroContext.Provider value={introContextValue}>
      {shouldShowIntro && initialPathname === '/' && (
        <IntroSplash
          onPageRevealStart={handlePageRevealStart}
          onComplete={handleIntroComplete}
        />
      )}

      <div
        id="top"
        aria-hidden={shouldShowIntro ? true : undefined}
        className="flex min-h-screen min-h-dvh flex-col bg-[#FAF9F6] text-[#1C1E1C]"
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-[#1E4D3B] focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-white focus:shadow-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
          Skip to content
        </a>

        <Header />

        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 overflow-x-clip focus:outline-none"
        >
          <AnimatePresence
            mode="wait"
            onExitComplete={() => {
              window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
            }}
          >
            <motion.div
              key={pathname}
              variants={pageTransition(prefersReducedMotion || pathname === '/')}
              initial="initial"
              animate="animate"
              exit="exit"
            >
              <Suspense fallback={<div className="min-h-[60vh] bg-[#FAF9F6]" />}>
                <PageView pathname={pathname} />
              </Suspense>
            </motion.div>
          </AnimatePresence>
        </main>

        <Footer />
        <ChatWidget />
      </div>
    </IntroContext.Provider>
  );
}

export default function App() {
  return (
    <RouterProvider>
      <AppShell />
    </RouterProvider>
  );
}
