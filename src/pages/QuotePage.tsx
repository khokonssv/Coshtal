import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Reveal } from '../components/motion/Reveal';
import { QuoteRequestForm } from '../components/QuoteRequestForm';
import { QuoteResultCard } from '../components/QuoteResultCard';
import { useRouter } from '../context/RouterContext';
import { presenceFadeUp } from '../lib/motion';
import { pollQuoteApprovalStatus } from '../services/quoteService';
import type { QuoteResult } from '../types/quote';

const APPROVAL_POLL_INTERVAL_MS = 3000;

export function QuotePage() {
  const { searchParams } = useRouter();
  const prefersReducedMotion = Boolean(useReducedMotion());
  const requestedPropertySlug = searchParams.get('property');

  const [quoteResult, setQuoteResult] = useState<QuoteResult | null>(null);
  const [approvalRequestId, setApprovalRequestId] = useState<string | null>(
    null
  );
  const [isCheckingApproval, setIsCheckingApproval] = useState(false);
  const formCardRef = useRef<HTMLDivElement | null>(null);

  const checkApprovalOnce = useCallback(
    async (requestId: string, signal?: AbortSignal) => {
      setIsCheckingApproval(true);
      try {
        const result = await pollQuoteApprovalStatus(requestId, signal);
        if (result.state === 'resolved') {
          setQuoteResult(result.quote);
          setApprovalRequestId(null);
        } else if (result.state === 'error') {
          setApprovalRequestId(null);
          setQuoteResult((prev) =>
            prev
              ? {
                  ...prev,
                  status: 'Error',
                }
              : null
          );
        }
      } finally {
        setIsCheckingApproval(false);
      }
    },
    []
  );

  useEffect(() => {
    if (
      !approvalRequestId ||
      quoteResult?.status !== 'Pending Owner Approval'
    ) {
      return;
    }

    const controller = new AbortController();
    let timerId: number | null = null;
    let cancelled = false;

    const scheduleNext = () => {
      if (cancelled) return;
      timerId = window.setTimeout(async () => {
        if (cancelled) return;
        try {
          const result = await pollQuoteApprovalStatus(
            approvalRequestId,
            controller.signal
          );
          if (cancelled) return;
          if (result.state === 'resolved') {
            setQuoteResult(result.quote);
            setApprovalRequestId(null);
            return;
          }
          if (result.state === 'error') {
            setApprovalRequestId(null);
            setQuoteResult((prev) =>
              prev ? { ...prev, status: 'Error' } : null
            );
            return;
          }
          scheduleNext();
        } catch {
          if (!cancelled) {
            scheduleNext();
          }
        }
      }, APPROVAL_POLL_INTERVAL_MS);
    };

    scheduleNext();

    return () => {
      cancelled = true;
      controller.abort();
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
    };
  }, [approvalRequestId, quoteResult?.status]);

  function handleQuoteReceived(quote: QuoteResult, nextApprovalId?: string) {
    setQuoteResult(quote);
    setApprovalRequestId(
      quote.status === 'Pending Owner Approval' && nextApprovalId
        ? nextApprovalId
        : null
    );
    formCardRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  function handleReset() {
    setQuoteResult(null);
    setApprovalRequestId(null);
    formCardRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  }

  const transitionVariants = presenceFadeUp(prefersReducedMotion);

  return (
    <section
      id="quote-form"
      className="mx-auto max-w-[920px] px-4 pt-8 pb-14 sm:px-8 sm:pt-16 sm:pb-24"
    >
      <Reveal immediate distance={16} duration={0.5}>
        <div className="mx-auto max-w-[640px] text-center mb-6 sm:mb-10">
          <h1 className="font-display text-[1.875rem] font-semibold tracking-tight text-[#1C1E1C] sm:text-4xl [text-wrap:balance]">
            Request Your Rental Quote
          </h1>
          <p className="mt-2.5 sm:mt-3 text-base text-[#525651] leading-relaxed">
            Tell us about your stay and we&apos;ll prepare a personalized rental
            quote.
          </p>
        </div>
      </Reveal>

      <Reveal immediate delay={0.08} distance={18} duration={0.55}>
        <div
          ref={formCardRef}
          className="rounded-2xl border border-[#E7E4DC] bg-white p-4 shadow-[var(--shadow-card)] sm:p-10"
        >
          <AnimatePresence mode="wait">
            {quoteResult ? (
              <motion.div
                key="quote-result"
                variants={transitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <QuoteResultCard
                  quote={quoteResult}
                  onReset={handleReset}
                  hasLiveApprovalPolling={Boolean(approvalRequestId)}
                  isCheckingApproval={isCheckingApproval}
                  onCheckApprovalNow={
                    approvalRequestId
                      ? () => void checkApprovalOnce(approvalRequestId)
                      : undefined
                  }
                />
              </motion.div>
            ) : (
              <motion.div
                key="quote-form"
                variants={transitionVariants}
                initial="initial"
                animate="animate"
                exit="exit"
              >
                <QuoteRequestForm
                  onQuoteReceived={handleQuoteReceived}
                  initialPropertySlug={requestedPropertySlug}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  );
}
