import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2 } from 'lucide-react';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { QuoteRequestForm } from './components/QuoteRequestForm';
import { QuoteResultCard } from './components/QuoteResultCard';
import { PROPERTY_OPTIONS } from './config/n8n';
import { pollQuoteApprovalStatus } from './services/quoteService';
import type { PropertyOption, QuoteResult } from './types/quote';

const PROCESS_STEPS = [
  {
    number: '01',
    title: 'Share Your Stay Details',
    description:
      'Choose your preferred residence, enter your check-in and check-out dates, and let us know who will be staying.',
  },
  {
    number: '02',
    title: 'Automated Pricing Check',
    description:
      'Our pricing workflow verifies stay length requirements, seasonal monthly rates, cleaning fees, and applicable discounts.',
  },
  {
    number: '03',
    title: 'Clear Quote & Confirmation',
    description:
      'Receive an itemized USD estimate right away, or immediate notice when a stay requires owner approval before confirming.',
  },
];

const APPROVAL_POLL_INTERVAL_MS = 3000;

export default function App() {
  const [quoteResult, setQuoteResult] = useState<QuoteResult | null>(null);
  const [approvalRequestId, setApprovalRequestId] = useState<string | null>(
    null
  );
  const [isCheckingApproval, setIsCheckingApproval] = useState(false);
  const [propertySelection, setPropertySelection] = useState<{
    property: PropertyOption;
    nonce: number;
  } | null>(null);
  const [failedSuiteImages, setFailedSuiteImages] = useState<
    Record<string, boolean>
  >({});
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

  function scrollToQuoteForm() {
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleSelectSuite(property: PropertyOption) {
    setQuoteResult(null);
    setApprovalRequestId(null);
    setPropertySelection((prev) => ({
      property,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleQuoteReceived(quote: QuoteResult, nextApprovalId?: string) {
    setQuoteResult(quote);
    setApprovalRequestId(
      quote.status === 'Pending Owner Approval' && nextApprovalId
        ? nextApprovalId
        : null
    );
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleReset() {
    setQuoteResult(null);
    setApprovalRequestId(null);
    setPropertySelection(null);
    formCardRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  return (
    <div id="top" className="flex min-h-screen flex-col bg-[#FAF9F6] text-[#1C1E1C]">
      <Header onRequestQuoteClick={scrollToQuoteForm} />

      <main className="flex-1">
        <section
          id="quote-form"
          className="mx-auto max-w-[920px] px-5 pt-10 pb-14 sm:px-8 sm:pt-14 sm:pb-20"
        >
          <div className="mx-auto max-w-[640px] text-center mb-8 sm:mb-10">
            <h1 className="font-display text-3xl font-semibold tracking-tight text-[#1C1E1C] sm:text-4xl [text-wrap:balance]">
              Request Your Rental Quote
            </h1>
            <p className="mt-3 text-base text-[#575B56] leading-relaxed">
              Tell us about your stay and we&apos;ll prepare a personalized
              rental quote.
            </p>
          </div>

          <div
            ref={formCardRef}
            className="rounded-2xl border border-[#E7E4DC] bg-white p-6 shadow-[0_1px_3px_rgba(28,30,28,0.03),0_12px_32px_rgba(28,30,28,0.04)] sm:p-10"
          >
            {quoteResult ? (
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
            ) : (
              <QuoteRequestForm
                onQuoteReceived={handleQuoteReceived}
                propertySelection={propertySelection}
              />
            )}
          </div>
        </section>

        <section
          id="stay-overview"
          className="border-t border-[#E7E4DC] bg-white/60"
        >
          <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 sm:py-16">
            <div className="max-w-xl mb-10">
              <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C]">
                How Cohostal Quoting Works
              </h2>
              <p className="mt-2 text-sm text-[#575B56] leading-relaxed">
                Designed for business travelers, relocations, insurance
                housing, and families seeking turnkey furnished stays.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              {PROCESS_STEPS.map((step) => (
                <div
                  key={step.number}
                  className="flex flex-col gap-2 border-t border-[#E7E4DC] pt-5"
                >
                  <span className="font-display text-xs font-semibold text-[#1E4D3B] tabular-nums">
                    {step.number}
                  </span>
                  <h3 className="font-display text-base font-semibold text-[#1C1E1C]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#575B56] leading-relaxed">
                    {step.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="suites" className="border-t border-[#E7E4DC]">
          <div className="mx-auto max-w-[1120px] px-5 py-14 sm:px-8 sm:py-16">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-8">
              <div>
                <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C]">
                  Furnished Residences
                </h2>
                <p className="mt-2 text-sm text-[#575B56]">
                  Thoughtfully appointed spaces available for medium-term stays.
                </p>
              </div>
              <button
                type="button"
                onClick={scrollToQuoteForm}
                className="self-start text-sm font-medium text-[#1E4D3B] hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] rounded sm:self-auto whitespace-nowrap shrink-0 cursor-pointer"
              >
                Request quote above
              </button>
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              {PROPERTY_OPTIONS.map((unit) => {
                const isFailed = failedSuiteImages[unit.value];
                return (
                  <div
                    key={unit.value}
                    className="overflow-hidden rounded-2xl border border-[#E7E4DC] bg-white"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE5]">
                      {!isFailed ? (
                        <img
                          src={unit.imageSrc}
                          alt={unit.imageAlt}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedSuiteImages((prev) => ({
                              ...prev,
                              [unit.value]: true,
                            }))
                          }
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFECE5] to-[#E4E0D6] text-[#575B56]">
                          <Building2 className="h-6 w-6" aria-hidden="true" />
                          <span className="text-xs font-medium">
                            {unit.label}
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-4 px-6 py-5">
                      <div>
                        <h3 className="font-display text-lg font-semibold text-[#1C1E1C]">
                          {unit.label}
                        </h3>
                        <p className="mt-1 text-sm text-[#575B56]">
                          {unit.subtitle}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleSelectSuite(unit.value)}
                        className="rounded-xl border border-[#DCD9D0] bg-white px-4 py-2 text-xs font-medium text-[#1C1E1C] transition-colors hover:border-[#1E4D3B] hover:text-[#1E4D3B] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Select {unit.label}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
