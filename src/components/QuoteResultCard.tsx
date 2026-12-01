import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  RefreshCw,
  XCircle,
} from 'lucide-react';
import { GENERIC_SUBMISSION_ERROR_MESSAGE } from '../config/n8n';
import type { QuoteResult, QuoteStatus } from '../types/quote';
import { formatStayDate, formatUsd } from '../utils/formatters';

interface QuoteResultCardProps {
  quote: QuoteResult;
  onReset: () => void;
  hasLiveApprovalPolling?: boolean;
  isCheckingApproval?: boolean;
  onCheckApprovalNow?: () => void;
}

function getStatusMeta(status: QuoteStatus) {
  switch (status) {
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

export function QuoteResultCard({
  quote,
  onReset,
  hasLiveApprovalPolling = false,
  isCheckingApproval = false,
  onCheckApprovalNow,
}: QuoteResultCardProps) {
  const statusMeta = getStatusMeta(quote.status);
  const { Icon } = statusMeta;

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
            className="inline-flex items-center gap-2 rounded-xl border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#1C1E1C] transition-colors hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Return to Quote Form
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <div
        className={`flex flex-col gap-3 rounded-xl border p-5 sm:flex-row sm:items-start sm:justify-between ${statusMeta.containerClass}`}
      >
        <div className="flex items-start gap-3.5">
          <Icon
            aria-hidden="true"
            className={`mt-0.5 h-5 w-5 shrink-0 ${statusMeta.iconClass}`}
          />
          <div className="flex flex-col gap-1">
            <p className="font-display text-base font-semibold">
              Quote Status: {statusMeta.label}
            </p>
            <p className="text-sm leading-relaxed">{statusMeta.description}</p>
            {quote.status === 'Pending Owner Approval' &&
              hasLiveApprovalPolling && (
                <p className="mt-1 text-xs opacity-85">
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
              className="inline-flex items-center gap-2 self-start rounded-lg border border-[#D9C695] bg-white px-3.5 py-2 text-xs font-medium text-[#5C4410] transition-colors hover:bg-[#FAF4E4] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8A6616] disabled:opacity-60 whitespace-nowrap shrink-0 cursor-pointer"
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
        <div className="flex flex-col gap-1">
          <h2 className="font-display text-2xl font-semibold tracking-tight text-[#1C1E1C]">
            Estimated Stay Quote
          </h2>
          <p className="text-sm text-[#575B56]">
            Prepared for {quote.guestName} · {quote.property}
          </p>
        </div>

        <dl className="grid grid-cols-1 gap-x-8 gap-y-4 border-t border-[#ECEAE4] pt-6 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">Guest Name</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C]">
              {quote.guestName}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">Property</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C]">
              {quote.property}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">
              Check-In Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkInDate)}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">
              Check-Out Date
            </dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {formatStayDate(quote.checkOutDate)}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">Total Nights</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C] tabular-nums">
              {quote.totalNights !== null
                ? `${quote.totalNights} ${quote.totalNights === 1 ? 'night' : 'nights'}`
                : '—'}
            </dd>
          </div>

          <div className="flex flex-col gap-1">
            <dt className="text-xs font-medium text-[#6B706B]">Quote Status</dt>
            <dd className="text-[15px] font-medium text-[#1C1E1C]">
              {statusMeta.label}
            </dd>
          </div>
        </dl>

        <div className="border-t border-[#ECEAE4] pt-6">
          <h3 className="font-display text-base font-semibold text-[#1C1E1C] mb-4">
            Pricing Breakdown
          </h3>

          {quote.monthlyRate === null &&
          quote.estimatedTotal === null &&
          quote.cleaningFee === null &&
          quote.deposit === null ? (
            <p className="text-sm text-[#575B56] leading-relaxed">
              {quote.status === 'Pending Owner Approval'
                ? 'Your stay details have been submitted for owner review. Pricing will appear automatically once approved, or the Cohostal team will follow up with your quote.'
                : 'No pricing breakdown is available for this request.'}
            </p>
          ) : (
            <dl className="flex flex-col gap-3.5">
              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-[#575B56]">Monthly Rate</dt>
                <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums">
                  {quote.monthlyRate !== null ? formatUsd(quote.monthlyRate) : '—'}
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-[#575B56]">Cleaning Fee</dt>
                <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums">
                  {quote.cleaningFee !== null ? formatUsd(quote.cleaningFee) : '—'}
                </dd>
              </div>

              <div className="flex items-baseline justify-between gap-4">
                <dt className="text-sm text-[#575B56]">Refundable Deposit</dt>
                <dd className="text-sm font-medium text-[#1C1E1C] tabular-nums">
                  {quote.deposit !== null ? formatUsd(quote.deposit) : '—'}
                </dd>
              </div>

              {quote.discountInfo && (
                <div className="flex items-baseline justify-between gap-4">
                  <dt className="text-sm text-[#1E4D3B] font-medium">
                    Discount Applied
                  </dt>
                  <dd className="text-sm font-medium text-[#1E4D3B] text-right">
                    {quote.discountInfo}
                  </dd>
                </div>
              )}

              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-[#E6E4DC] pt-4">
                <dt className="font-display text-base font-semibold text-[#1C1E1C]">
                  Estimated Total
                </dt>
                <dd className="font-display text-2xl font-semibold text-[#1C1E1C] tabular-nums">
                  {quote.estimatedTotal !== null
                    ? formatUsd(quote.estimatedTotal)
                    : '—'}
                </dd>
              </div>
            </dl>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-[#ECEAE4] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#6B706B]">
          {quote.status === 'Pending Owner Approval'
            ? 'No payment is collected now. Our team will follow up by email.'
            : 'Pricing is calculated in USD based on your requested dates.'}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#1C1E1C] transition-colors hover:bg-[#F5F4F0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Request Another Quote
        </button>
      </div>
    </div>
  );
}
