import { useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MailCheck,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import { GENERIC_SUBMISSION_ERROR_MESSAGE } from '../config/n8n';
import {
  BUTTON_HOVER_TRANSITION,
  EASE_SMOOTH,
  fadeUp,
  stagger,
} from '../lib/motion';
import type { QuoteResult, QuoteStatus } from '../types/quote';
import { formatStayDate, formatUsd } from '../utils/formatters';

interface QuoteResultCardProps {
  quote: QuoteResult;
  onReset: () => void;
  hasLiveApprovalPolling?: boolean;
  isCheckingApproval?: boolean;
  onCheckApprovalNow?: () => void;
}

function AnimatedSuccessSeal({
  variant,
  reduced,
}: {
  variant: 'email' | 'check';
  reduced: boolean;
}) {
  return (
    <div className="relative flex h-12 w-12 shrink-0 items-center justify-center">
      {!reduced && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.85, opacity: 0.45 }}
          animate={{ scale: 1.4, opacity: 0 }}
          transition={{
            duration: 0.95,
            delay: 0.18,
            ease: EASE_SMOOTH,
          }}
          className="pointer-events-none absolute inset-0 rounded-2xl border border-[#1E4D3B]/35 bg-[#1E4D3B]/10"
        />
      )}

      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.82 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: reduced ? 0.15 : 0.42,
          ease: EASE_SMOOTH,
        }}
        className="relative flex h-12 w-12 items-center justify-center rounded-2xl border border-[#CFE2D8] bg-white shadow-[0_2px_10px_rgba(30,77,59,0.08)]"
      >
        {variant === 'email' ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-[#1E4D3B]"
            aria-hidden="true"
          >
            <motion.path
              d="M22 12.5V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v10a2 2 0 0 0 2 2h8.5"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: reduced ? 0.1 : 0.48,
                delay: reduced ? 0 : 0.12,
                ease: EASE_SMOOTH,
              }}
            />
            <motion.path
              d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: reduced ? 0.1 : 0.36,
                delay: reduced ? 0 : 0.26,
                ease: EASE_SMOOTH,
              }}
            />
            <motion.path
              d="m16 19 2 2 4-4"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: reduced ? 0.1 : 0.32,
                delay: reduced ? 0 : 0.42,
                ease: EASE_SMOOTH,
              }}
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-5 w-5 text-[#1E4D3B]"
            aria-hidden="true"
          >
            <motion.circle
              cx="12"
              cy="12"
              r="9.5"
              stroke="currentColor"
              strokeWidth="1.8"
              initial={reduced ? false : { pathLength: 0, opacity: 0.3 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: reduced ? 0.1 : 0.45,
                delay: reduced ? 0 : 0.1,
                ease: EASE_SMOOTH,
              }}
            />
            <motion.path
              d="m8.5 12.2 2.4 2.4 4.8-5"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              initial={reduced ? false : { pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{
                duration: reduced ? 0.1 : 0.32,
                delay: reduced ? 0 : 0.3,
                ease: EASE_SMOOTH,
              }}
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
}

function getStatusMeta(status: QuoteStatus) {
  switch (status) {
    case 'Email Sent':
      return {
        label: 'Quote Request Sent',
        description:
          'Check your email — we sent your detailed rental quote.',
        Icon: MailCheck,
        containerClass: 'border-[#CFE2D8] bg-[#F4F8F5] text-[#173E2F]',
        iconClass: 'text-[#1E4D3B]',
      };
    case 'Ready to Send':
      return {
        label: 'Ready to Send',
        description:
          'Your stay details passed our availability and pricing checks.',
        Icon: CheckCircle2,
        containerClass: 'border-[#CFE2D8] bg-[#F4F8F5] text-[#173E2F]',
        iconClass: 'text-[#1E4D3B]',
      };
    case 'Pending Owner Approval':
      return {
        label: 'Pending Owner Approval',
        description:
          'Your quote requires owner review. The Cohostal team will review your request before confirming it.',
        Icon: Clock,
        containerClass: 'border-[#E6D9B8] bg-[#FCF9F0] text-[#5C4410]',
        iconClass: 'text-[#8A6616]',
      };
    case 'Rejected':
      return {
        label: 'Rejected',
        description:
          'The owner did not approve this quote request for the selected dates or stay parameters.',
        Icon: XCircle,
        containerClass: 'border-[#F0C6C2] bg-[#FEF6F5] text-[#7A1B14]',
        iconClass: 'text-[#B42318]',
      };
    case 'Error':
    default:
      return {
        label: 'Error',
        description: GENERIC_SUBMISSION_ERROR_MESSAGE,
        Icon: AlertCircle,
        containerClass: 'border-[#F0C6C2] bg-[#FEF6F5] text-[#7A1B14]',
        iconClass: 'text-[#B42318]',
      };
  }
}

function formatProcessedQuoteText(quote: QuoteResult): string {
  const totalDisplay =
    quote.estimatedTotal !== null
      ? `$${Number(quote.estimatedTotal).toFixed(2)}`
      : '—';
  const monthlyDisplay =
    quote.monthlyRate !== null ? `$${quote.monthlyRate}` : '—';
  const cleaningDisplay =
    quote.cleaningFee !== null ? `$${quote.cleaningFee}` : '—';
  const depositDisplay = quote.deposit !== null ? `$${quote.deposit}` : '—';

  return [
    '📩 COHOSTAL NEW RENTAL QUOTE — AUTOMATICALLY PROCESSED',
    '',
    `Property: ${quote.property}`,
    `Prospect: ${quote.guestName}`,
    `Email: ${quote.guestEmail || '—'}`,
    `Phone: ${quote.guestPhone || '—'}`,
    `Guest type: ${quote.guestType || '—'}`,
    `Check-in: ${quote.checkInDate}`,
    `Check-out: ${quote.checkOutDate}`,
    `Nights: ${quote.totalNights !== null ? quote.totalNights : '—'}`,
    `Monthly rate: ${monthlyDisplay}`,
    `Total: ${totalDisplay}`,
    `Cleaning fee: ${cleaningDisplay}`,
    `Deposit: ${depositDisplay}`,
    `Exception: ${quote.exceptionReason || 'None'}`,
    `Discounts: ${quote.discountInfo || 'None'}`,
    `Processed at: ${quote.processedAt || new Date().toISOString()}`,
  ].join('\n');
}

export function QuoteResultCard({
  quote,
  onReset,
  hasLiveApprovalPolling = false,
  isCheckingApproval = false,
  onCheckApprovalNow,
}: QuoteResultCardProps) {
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = Boolean(useReducedMotion());
  const statusMeta = getStatusMeta(quote.status);
  const { Icon } = statusMeta;

  if (quote.status === 'Email Sent') {
    const itemVariants = fadeUp(prefersReducedMotion, {
      distance: 10,
      duration: 0.42,
    });

    return (
      <motion.div
        variants={stagger(0.08, 0.02)}
        initial="hidden"
        animate="visible"
        className="flex flex-col gap-7"
      >
        <motion.div
          variants={fadeUp(prefersReducedMotion, {
            distance: 14,
            duration: 0.46,
          })}
          role="status"
          aria-live="polite"
          className={`flex items-start gap-4 rounded-xl border p-5 sm:p-6 ${statusMeta.containerClass}`}
        >
          <AnimatedSuccessSeal variant="email" reduced={prefersReducedMotion} />
          <motion.div
            variants={stagger(0.06, 0.08)}
            initial="hidden"
            animate="visible"
            className="flex flex-col gap-1.5"
          >
            <motion.p
              variants={itemVariants}
              className="font-display text-lg font-semibold text-[#173E2F]"
            >
              Check your email
            </motion.p>
            <motion.p
              variants={itemVariants}
              className="text-sm leading-relaxed text-[#173E2F]"
            >
              Hi <span className="font-semibold">{quote.guestName}</span>, we
              sent detailed quote information to{' '}
              <span className="font-semibold break-all">
                {quote.guestEmail || 'your email address'}
              </span>
              .
            </motion.p>
            <motion.p
              variants={itemVariants}
              className="text-xs leading-relaxed text-[#2C5B48]"
            >
              Please check your inbox (and spam or promotions folder just in
              case) for your itemized stay pricing and availability details.
            </motion.p>
          </motion.div>
        </motion.div>

        <motion.dl
          variants={fadeUp(prefersReducedMotion, {
            distance: 12,
            duration: 0.45,
          })}
          className="grid grid-cols-1 gap-x-8 gap-y-4 rounded-xl border border-[#ECEAE4] bg-[#FAF9F6]/70 p-4 sm:p-5 sm:grid-cols-2"
        >
          <div className="flex flex-col gap-1 min-w-0">
            <dt className="text-xs font-medium text-[#525651]">Name</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] [overflow-wrap:anywhere]">
              {quote.guestName}
            </dd>
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <dt className="text-xs font-medium text-[#525651]">Email</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] break-all">
              {quote.guestEmail || '—'}
            </dd>
          </div>

          {quote.guestPhone && (
            <div className="flex flex-col gap-1 min-w-0">
              <dt className="text-xs font-medium text-[#525651]">Phone</dt>
              <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums [overflow-wrap:anywhere]">
                {quote.guestPhone}
              </dd>
            </div>
          )}

          <div className="flex flex-col gap-1 min-w-0">
            <dt className="text-xs font-medium text-[#525651]">Property</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] [overflow-wrap:anywhere]">
              {quote.property}
            </dd>
          </div>

          {quote.guestType && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium text-[#525651]">Guest type</dt>
              <dd className="text-[15px] font-medium text-[#1C1E1C]">
                {quote.guestType}
              </dd>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">
              Check-In Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkInDate)}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">
              Check-Out Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkOutDate)}
              {quote.totalNights !== null
                ? ` (${quote.totalNights} ${quote.totalNights === 1 ? 'night' : 'nights'})`
                : ''}
            </dd>
          </div>
        </motion.dl>

        <motion.div
          variants={fadeUp(prefersReducedMotion, {
            distance: 8,
            duration: 0.4,
          })}
          className="flex flex-col gap-4 border-t border-[#ECEAE4] pt-6 sm:flex-row sm:items-center sm:justify-between"
        >
          <p className="text-xs text-[#525651]">
            Need to update your dates or try another residence?
          </p>
          <motion.button
            type="button"
            onClick={onReset}
            whileHover={prefersReducedMotion ? undefined : { y: -1 }}
            whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
            transition={BUTTON_HOVER_TRANSITION}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#1C1E1C] transition-colors hover:border-[#BEB9AE] hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Request Another Quote
          </motion.button>
        </motion.div>
      </motion.div>
    );
  }

  if (quote.status === 'Error') {
    return (
      <div className="flex flex-col gap-6">
        <div
          role="alert"
          className={`flex items-start gap-3.5 rounded-xl border p-5 ${statusMeta.containerClass}`}
        >
          <Icon
            aria-hidden="true"
            className={`mt-0.5 h-5 w-5 shrink-0 ${statusMeta.iconClass}`}
          />
          <div className="flex flex-col gap-1">
            <p className="font-display text-base font-semibold">
              Quote Status: {statusMeta.label}
            </p>
            <p className="text-sm leading-relaxed">{statusMeta.description}</p>
          </div>
        </div>

        <div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#1C1E1C] transition-colors hover:border-[#BEB9AE] hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] sm:w-auto cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Quote Form
          </button>
        </div>
      </div>
    );
  }

  const hasPricingBreakdown =
    quote.monthlyRate !== null ||
    quote.estimatedTotal !== null ||
    quote.cleaningFee !== null ||
    quote.deposit !== null;

  const formattedSummaryText = formatProcessedQuoteText(quote);

  async function handleCopySummary() {
    try {
      await navigator.clipboard.writeText(formattedSummaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        className={`flex flex-col gap-3 rounded-xl border p-5 sm:flex-row sm:items-start sm:justify-between ${statusMeta.containerClass}`}
      >
        <div className="flex items-start gap-3.5">
          {quote.status === 'Ready to Send' ? (
            <AnimatedSuccessSeal variant="check" reduced={prefersReducedMotion} />
          ) : (
            <Icon
              aria-hidden="true"
              className={`mt-0.5 h-5 w-5 shrink-0 ${statusMeta.iconClass}`}
            />
          )}
          <div className="flex flex-col gap-1">
            <p className="font-display text-base font-semibold">
              Quote Status: {statusMeta.label}
            </p>
            <p className="text-sm leading-relaxed">{statusMeta.description}</p>
            {quote.status === 'Pending Owner Approval' &&
              hasLiveApprovalPolling && (
                <p className="mt-1 text-xs font-medium opacity-90">
                  Checking automatically for owner approval. This screen will
                  update as soon as a decision is made.
                </p>
              )}
          </div>
        </div>

        {quote.status === 'Pending Owner Approval' &&
          hasLiveApprovalPolling &&
          onCheckApprovalNow && (
            <button
              type="button"
              onClick={onCheckApprovalNow}
              disabled={isCheckingApproval}
              className="inline-flex min-h-[44px] w-full sm:w-auto items-center justify-center gap-2 self-start rounded-lg border border-[#D9C695] bg-white px-4 py-2 text-xs font-medium text-[#5C4410] transition-colors hover:bg-[#FAF4E4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A6616] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RefreshCw
                aria-hidden="true"
                className={`h-3.5 w-3.5 ${isCheckingApproval ? 'animate-spin' : ''}`}
              />
              {isCheckingApproval ? 'Checking...' : 'Check Status'}
            </button>
          )}
      </div>

      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-1 min-w-0">
          <h2 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1C1E1C]">
            Estimated Stay Quote
          </h2>
          <p className="text-sm text-[#525651] [overflow-wrap:anywhere]">
            Prepared for {quote.guestName} · {quote.property}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#ECEAE4] pt-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1 min-w-0">
            <dt className="text-xs font-medium text-[#525651]">Property</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] [overflow-wrap:anywhere]">
              {quote.property}
            </dd>
          </div>

          <div className="flex flex-col gap-1 min-w-0">
            <dt className="text-xs font-medium text-[#525651]">Prospect</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] [overflow-wrap:anywhere]">
              {quote.guestName}
            </dd>
          </div>

          {quote.guestEmail && (
            <div className="flex flex-col gap-1 min-w-0">
              <dt className="text-xs font-medium text-[#525651]">Email</dt>
              <dd className="text-[15px] font-medium text-[#1C1E1C] break-all">
                {quote.guestEmail}
              </dd>
            </div>
          )}

          {quote.guestPhone && (
            <div className="flex flex-col gap-1 min-w-0">
              <dt className="text-xs font-medium text-[#525651]">Phone</dt>
              <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums [overflow-wrap:anywhere]">
                {quote.guestPhone}
              </dd>
            </div>
          )}

          {quote.guestType && (
            <div className="flex flex-col gap-1">
              <dt className="text-xs font-medium text-[#525651]">Guest type</dt>
              <dd className="text-[15px] font-medium text-[#1C1E1C]">
                {quote.guestType}
              </dd>
            </div>
          )}

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">
              Check-In Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkInDate)}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">
              Check-Out Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkOutDate)}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">Nights</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {quote.totalNights !== null
                ? `${quote.totalNights} ${quote.totalNights === 1 ? 'night' : 'nights'}`
                : '—'}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#525651]">Quote Status</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C]">
              {statusMeta.label}
            </dd>
          </div>
        </dl>

        <div className="border-t border-[#ECEAE4] pt-6">
          <h3 className="font-display text-base font-semibold text-[#1C1E1C] mb-4">
            Pricing Breakdown
          </h3>

          {!hasPricingBreakdown ? (
            <p className="rounded-xl border border-[#ECEAE4] bg-[#FAF9F6] p-4 text-sm text-[#525651] leading-relaxed">
              {quote.status === 'Pending Owner Approval'
                ? 'Your stay details have been submitted for owner review. Pricing will appear automatically once approved, or the Cohostal team will follow up with your quote.'
                : 'No pricing breakdown is available for this request.'}
            </p>
          ) : (
            <div className="flex flex-col gap-4">
              <dl className="divide-y divide-[#ECEAE4] rounded-xl border border-[#E7E4DC] bg-[#FAF9F6]/65 px-4 sm:px-5">
                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-sm text-[#525651] min-w-0">Monthly Rate</dt>
                  <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums shrink-0">
                    {quote.monthlyRate !== null
                      ? formatUsd(quote.monthlyRate)
                      : '—'}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-sm text-[#525651] min-w-0">Cleaning Fee</dt>
                  <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums shrink-0">
                    {quote.cleaningFee !== null
                      ? formatUsd(quote.cleaningFee)
                      : '—'}
                  </dd>
                </div>

                <div className="flex items-baseline justify-between gap-4 py-3.5">
                  <dt className="text-sm text-[#525651] min-w-0">Refundable Deposit</dt>
                  <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums shrink-0">
                    {quote.deposit !== null ? formatUsd(quote.deposit) : '—'}
                  </dd>
                </div>

                {quote.discountInfo && (
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 py-3.5">
                    <dt className="text-sm font-medium text-[#1E4D3B] shrink-0">
                      Discounts
                    </dt>
                    <dd className="text-sm font-medium text-[#1E4D3B] sm:text-right [overflow-wrap:anywhere]">
                      {quote.discountInfo}
                    </dd>
                  </div>
                )}

                {quote.exceptionReason && (
                  <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-4 py-3.5">
                    <dt className="text-sm text-[#525651] shrink-0">Exception</dt>
                    <dd className="text-sm font-medium text-[#1C1E1C] sm:text-right [overflow-wrap:anywhere]">
                      {quote.exceptionReason}
                    </dd>
                  </div>
                )}
              </dl>

              <dl className="flex items-baseline justify-between gap-4 rounded-xl border border-[#CFE2D8] bg-[#F4F8F5] px-4 sm:px-5 py-4">
                <dt className="font-display text-base font-semibold text-[#1C1E1C] min-w-0">
                  Estimated Total
                </dt>
                <dd className="font-display text-xl sm:text-2xl font-semibold text-[#1E4D3B] tabular-nums shrink-0">
                  {quote.estimatedTotal !== null
                    ? formatUsd(quote.estimatedTotal)
                    : '—'}
                </dd>
              </dl>

              {quote.status === 'Ready to Send' && (
                <div className="rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] p-4 sm:p-5">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="font-display text-xs font-semibold uppercase tracking-[0.08em] text-[#525651]">
                      Quote Record
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopySummary()}
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#1C1E1C] transition-colors hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#1E4D3B]" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                  <pre className="max-w-full overflow-x-auto whitespace-pre-wrap break-words font-sans text-xs text-[#1C1E1C] leading-relaxed">
                    {formattedSummaryText}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-4 border-t border-[#ECEAE4] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#525651]">
          {quote.status === 'Pending Owner Approval'
            ? 'No payment is collected now. Our team will follow up by email.'
            : 'Pricing is calculated in USD based on your requested dates.'}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#1C1E1C] transition-colors hover:border-[#BEB9AE] hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Request Another Quote
        </button>
      </div>
    </div>
  );
}
