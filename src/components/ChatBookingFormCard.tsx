import { useId, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import {
  BOOKING_ERROR_MESSAGE,
  CHAT_BOOKING_GUEST_TYPES,
  CHAT_BOOKING_PROPERTIES,
  submitChatBooking,
  type ChatBookingGuestType,
  type ChatBookingInput,
  type ChatBookingProperty,
  type ChatBookingResponse,
} from '../services/chatService';

interface ChatBookingFormCardProps {
  onSubmitted?: (result: ChatBookingResponse) => void;
}

interface FormState {
  property: string;
  checkIn: string;
  checkOut: string;
  prospectName: string;
  prospectEmail: string;
  guestType: string;
  notes: string;
}

interface FormErrors {
  property?: string;
  checkIn?: string;
  checkOut?: string;
  prospectName?: string;
  prospectEmail?: string;
  guestType?: string;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function getTodayLocalIso(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getNextDayIso(dateIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return '';
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

function formatDisplayDate(dateStr?: string): string {
  if (!dateStr) return '—';
  if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
    const [y, m, d] = dateStr.split('-').map(Number);
    const dt = new Date(Date.UTC(y, m - 1, d));
    return dt.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      timeZone: 'UTC',
    });
  }
  return dateStr;
}

function formatCurrencyValue(val?: number | string | null): string | null {
  if (val === null || val === undefined || val === '') return null;
  if (typeof val === 'number' && Number.isFinite(val)) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: val % 1 === 0 ? 0 : 2,
    }).format(val);
  }
  const str = String(val).trim();
  if (!str) return null;
  const num = Number(str.replace(/[$,]/g, ''));
  if (Number.isFinite(num) && /^[$]?\s*[\d,]+(\.\d+)?$/.test(str)) {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      maximumFractionDigits: num % 1 === 0 ? 0 : 2,
    }).format(num);
  }
  return str;
}

function validateFields(values: FormState, todayIso: string): FormErrors {
  const errors: FormErrors = {};

  if (!values.property) {
    errors.property = 'Please select a residence.';
  }

  if (!values.checkIn) {
    errors.checkIn = 'Please choose a check-in date.';
  } else if (values.checkIn < todayIso) {
    errors.checkIn = 'Check-in date cannot be in the past.';
  }

  if (!values.checkOut) {
    errors.checkOut = 'Please choose a check-out date.';
  } else if (values.checkIn && values.checkOut <= values.checkIn) {
    errors.checkOut = 'Check-out must be later than check-in.';
  }

  if (!values.prospectName.trim()) {
    errors.prospectName = 'Please enter your full name.';
  } else if (values.prospectName.trim().length < 2) {
    errors.prospectName = 'Please enter at least 2 characters.';
  }

  const email = values.prospectEmail.trim();
  if (!email) {
    errors.prospectEmail = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(email)) {
    errors.prospectEmail = 'Please enter a valid email address.';
  }

  if (!values.guestType) {
    errors.guestType = 'Please select a guest type.';
  }

  return errors;
}

export function ChatBookingFormCard({ onSubmitted }: ChatBookingFormCardProps) {
  const formUid = useId();
  const todayIso = getTodayLocalIso();

  const [values, setValues] = useState<FormState>({
    property: '',
    checkIn: '',
    checkOut: '',
    prospectName: '',
    prospectEmail: '',
    guestType: '',
    notes: '',
  });

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedResult, setConfirmedResult] =
    useState<ChatBookingResponse | null>(null);

  const errors = validateFields(values, todayIso);
  const isFormCompleteAndValid = Object.keys(errors).length === 0;
  const minCheckOut = values.checkIn
    ? getNextDayIso(values.checkIn)
    : getNextDayIso(todayIso);

  function shouldShowError(field: keyof FormErrors): boolean {
    return Boolean((touched[field] || hasAttemptedSubmit) && errors[field]);
  }

  function updateField<K extends keyof FormState>(field: K, nextVal: string) {
    setValues((prev) => ({ ...prev, [field]: nextVal }));
    if (submitError) {
      setSubmitError(null);
    }
  }

  function markTouched(field: keyof FormErrors) {
    setTouched((prev) => (prev[field] ? prev : { ...prev, [field]: true }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (isSubmitting) return;

    setHasAttemptedSubmit(true);
    setSubmitError(null);

    if (!isFormCompleteAndValid) {
      return;
    }

    setIsSubmitting(true);

    try {
      const payload: ChatBookingInput = {
        property: values.property as ChatBookingProperty,
        checkIn: values.checkIn,
        checkOut: values.checkOut,
        prospectName: values.prospectName.trim(),
        prospectEmail: values.prospectEmail.trim(),
        guestType: values.guestType as ChatBookingGuestType,
        notes: values.notes.trim(),
      };

      const res = await submitChatBooking(payload);

      if (res.success) {
        setConfirmedResult(res);
        onSubmitted?.(res);
      } else {
        setSubmitError(res.message || BOOKING_ERROR_MESSAGE);
      }
    } catch {
      setSubmitError(BOOKING_ERROR_MESSAGE);
    } finally {
      setIsSubmitting(false);
    }
  }

  if (confirmedResult) {
    const monthlyRate = formatCurrencyValue(confirmedResult.monthlyRate);
    const estimatedTotal = formatCurrencyValue(confirmedResult.estimatedTotal);
    const cleaningFee = formatCurrencyValue(confirmedResult.cleaningFee);
    const deposit = formatCurrencyValue(confirmedResult.deposit);

    return (
      <div className="w-full rounded-2xl border border-[#DCE6DF] bg-white p-4 shadow-[0_2px_10px_rgba(28,30,28,0.04)] text-[#2B2520]">
        <div className="flex items-start gap-2.5">
          <div className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#EFF4F1] text-[#1E4D3B]">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-display text-sm font-semibold text-[#1C1E1C]">
              Your rental request has been received!
            </h3>
            {confirmedResult.status && (
              <p className="mt-0.5 text-xs font-medium text-[#1E4D3B]">
                Status: {confirmedResult.status}
              </p>
            )}
          </div>
        </div>

        {confirmedResult.message && (
          <p className="mt-2.5 text-xs leading-relaxed text-[#4F473F] [overflow-wrap:anywhere]">
            {confirmedResult.message}
          </p>
        )}

        <dl className="mt-3 divide-y divide-[#EFECE5] rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] px-3 py-1 text-xs">
          <div className="flex items-center justify-between gap-3 py-2">
            <dt className="text-[#615850] shrink-0">Property</dt>
            <dd className="text-right font-medium text-[#1C1E1C] min-w-0 [overflow-wrap:anywhere]">
              {confirmedResult.property || values.property}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2">
            <dt className="text-[#615850] shrink-0">Check-in date</dt>
            <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
              {formatDisplayDate(confirmedResult.checkIn || values.checkIn)}
            </dd>
          </div>
          <div className="flex items-center justify-between gap-3 py-2">
            <dt className="text-[#615850] shrink-0">Check-out date</dt>
            <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
              {formatDisplayDate(confirmedResult.checkOut || values.checkOut)}
            </dd>
          </div>
          {confirmedResult.nights !== null &&
            confirmedResult.nights !== undefined &&
            confirmedResult.nights !== '' && (
              <div className="flex items-center justify-between gap-3 py-2">
                <dt className="text-[#615850] shrink-0">Number of nights</dt>
                <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                  {confirmedResult.nights}
                </dd>
              </div>
            )}
          {monthlyRate && (
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#615850] shrink-0">Monthly rate</dt>
              <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                {monthlyRate}
              </dd>
            </div>
          )}
          {cleaningFee && (
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#615850] shrink-0">Cleaning fee</dt>
              <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                {cleaningFee}
              </dd>
            </div>
          )}
          {deposit && (
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="text-[#615850] shrink-0">Deposit</dt>
              <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                {deposit}
              </dd>
            </div>
          )}
          {estimatedTotal && (
            <div className="flex items-center justify-between gap-3 py-2">
              <dt className="font-semibold text-[#1C1E1C] shrink-0">
                Estimated stay total
              </dt>
              <dd className="text-right font-semibold text-[#1E4D3B] tabular-nums">
                {estimatedTotal}
              </dd>
            </div>
          )}
        </dl>

        {confirmedResult.availabilityNote && (
          <p className="mt-2.5 text-xs leading-relaxed text-[#4F473F] [overflow-wrap:anywhere]">
            {confirmedResult.availabilityNote}
          </p>
        )}

        <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#E7E4DC] bg-[#F6F4EE] px-3 py-2 text-xs leading-relaxed text-[#524940]">
          <ShieldAlert
            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A6344]"
            aria-hidden="true"
          />
          <span>
            Availability is subject to confirmation. Your request is not a
            confirmed reservation.
          </span>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="w-full rounded-2xl border border-[#E7E4DC] bg-white p-4 shadow-[0_2px_10px_rgba(28,30,28,0.04)] text-[#2B2520]"
    >
      <div className="border-b border-[#EFECE5] pb-3">
        <h3 className="font-display text-sm font-semibold text-[#1C1E1C]">
          Request Your Rental Quote
        </h3>
        <p className="mt-1 text-xs leading-relaxed text-[#615850]">
          Share a few details about your stay. Our team will process your rental
          quote and confirm availability.
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2 rounded-xl border border-[#E5C5C0] bg-[#FDF6F5] px-3 py-2 text-xs text-[#7C2D25]"
        >
          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>{submitError}</span>
        </div>
      )}

      <div className="mt-3 flex flex-col gap-3">
        {/* Property */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${formUid}-property`}
            className="text-xs font-medium text-[#2B2520]"
          >
            Property <span className="text-[#9B3B31]">*</span>
          </label>
          <select
            id={`${formUid}-property`}
            value={values.property}
            onChange={(e) => updateField('property', e.target.value)}
            onBlur={() => markTouched('property')}
            disabled={isSubmitting}
            required
            aria-invalid={shouldShowError('property')}
            className={`min-h-[46px] sm:min-h-[38px] w-full rounded-xl border bg-[#FAF9F6] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
              shouldShowError('property')
                ? 'border-[#C96B61] focus:border-[#B84A3E]'
                : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
            }`}
          >
            <option value="">Select a residence...</option>
            {CHAT_BOOKING_PROPERTIES.map((prop) => (
              <option key={prop} value={prop}>
                {prop}
              </option>
            ))}
          </select>
          {shouldShowError('property') && (
            <span className="text-xs text-[#9B3B31]">{errors.property}</span>
          )}
        </div>

        {/* Dates */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${formUid}-checkin`}
              className="text-xs font-medium text-[#2B2520]"
            >
              Check-in date <span className="text-[#9B3B31]">*</span>
            </label>
            <input
              id={`${formUid}-checkin`}
              type="date"
              min={todayIso}
              value={values.checkIn}
              onChange={(e) => updateField('checkIn', e.target.value)}
              onBlur={() => markTouched('checkIn')}
              disabled={isSubmitting}
              required
              aria-invalid={shouldShowError('checkIn')}
              className={`min-h-[46px] sm:min-h-[38px] w-full appearance-none rounded-xl border bg-[#FAF9F6] px-3 sm:px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] tabular-nums [&::-webkit-date-and-time-value]:text-left transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
                shouldShowError('checkIn')
                  ? 'border-[#C96B61] focus:border-[#B84A3E]'
                  : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
              }`}
            />
            {shouldShowError('checkIn') && (
              <span className="text-xs text-[#9B3B31]">
                {errors.checkIn}
              </span>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor={`${formUid}-checkout`}
              className="text-xs font-medium text-[#2B2520]"
            >
              Check-out date <span className="text-[#9B3B31]">*</span>
            </label>
            <input
              id={`${formUid}-checkout`}
              type="date"
              min={minCheckOut}
              value={values.checkOut}
              onChange={(e) => updateField('checkOut', e.target.value)}
              onBlur={() => markTouched('checkOut')}
              disabled={isSubmitting}
              required
              aria-invalid={shouldShowError('checkOut')}
              className={`min-h-[46px] sm:min-h-[38px] w-full appearance-none rounded-xl border bg-[#FAF9F6] px-3 sm:px-2.5 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] tabular-nums [&::-webkit-date-and-time-value]:text-left transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
                shouldShowError('checkOut')
                  ? 'border-[#C96B61] focus:border-[#B84A3E]'
                  : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
              }`}
            />
            {shouldShowError('checkOut') && (
              <span className="text-xs text-[#9B3B31]">
                {errors.checkOut}
              </span>
            )}
          </div>
        </div>

        {/* Full Name */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${formUid}-name`}
            className="text-xs font-medium text-[#2B2520]"
          >
            Full name <span className="text-[#9B3B31]">*</span>
          </label>
          <input
            id={`${formUid}-name`}
            type="text"
            value={values.prospectName}
            onChange={(e) => updateField('prospectName', e.target.value)}
            onBlur={() => markTouched('prospectName')}
            disabled={isSubmitting}
            placeholder="Your full name"
            autoComplete="name"
            required
            aria-invalid={shouldShowError('prospectName')}
            className={`min-h-[46px] sm:min-h-[38px] w-full rounded-xl border bg-[#FAF9F6] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] placeholder:text-[#8B8278] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
              shouldShowError('prospectName')
                ? 'border-[#C96B61] focus:border-[#B84A3E]'
                : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
            }`}
          />
          {shouldShowError('prospectName') && (
            <span className="text-xs text-[#9B3B31]">
              {errors.prospectName}
            </span>
          )}
        </div>

        {/* Email Address */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${formUid}-email`}
            className="text-xs font-medium text-[#2B2520]"
          >
            Email address <span className="text-[#9B3B31]">*</span>
          </label>
          <input
            id={`${formUid}-email`}
            type="email"
            inputMode="email"
            value={values.prospectEmail}
            onChange={(e) => updateField('prospectEmail', e.target.value)}
            onBlur={() => markTouched('prospectEmail')}
            disabled={isSubmitting}
            placeholder="you@example.com"
            autoComplete="email"
            required
            aria-invalid={shouldShowError('prospectEmail')}
            className={`min-h-[46px] sm:min-h-[38px] w-full rounded-xl border bg-[#FAF9F6] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] placeholder:text-[#8B8278] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
              shouldShowError('prospectEmail')
                ? 'border-[#C96B61] focus:border-[#B84A3E]'
                : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
            }`}
          />
          {shouldShowError('prospectEmail') && (
            <span className="text-xs text-[#9B3B31]">
              {errors.prospectEmail}
            </span>
          )}
        </div>

        {/* Guest Type */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${formUid}-guest-type`}
            className="text-xs font-medium text-[#2B2520]"
          >
            Guest type <span className="text-[#9B3B31]">*</span>
          </label>
          <select
            id={`${formUid}-guest-type`}
            value={values.guestType}
            onChange={(e) => updateField('guestType', e.target.value)}
            onBlur={() => markTouched('guestType')}
            disabled={isSubmitting}
            required
            aria-invalid={shouldShowError('guestType')}
            className={`min-h-[46px] sm:min-h-[38px] w-full rounded-xl border bg-[#FAF9F6] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
              shouldShowError('guestType')
                ? 'border-[#C96B61] focus:border-[#B84A3E]'
                : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
            }`}
          >
            <option value="">Select guest type...</option>
            {CHAT_BOOKING_GUEST_TYPES.map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </select>
          {shouldShowError('guestType') && (
            <span className="text-xs text-[#9B3B31]">
              {errors.guestType}
            </span>
          )}
        </div>

        {/* Additional Notes */}
        <div className="flex flex-col gap-1">
          <label
            htmlFor={`${formUid}-notes`}
            className="text-xs font-medium text-[#2B2520]"
          >
            Additional notes{' '}
            <span className="font-normal text-[#7D746B]">(optional)</span>
          </label>
          <textarea
            id={`${formUid}-notes`}
            rows={2}
            value={values.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            disabled={isSubmitting}
            placeholder="Tell us anything else about your stay..."
            maxLength={2000}
            className="min-h-[72px] sm:min-h-[56px] w-full resize-none rounded-xl border border-[#DCD9D0] bg-[#FAF9F6] px-3 py-2.5 sm:py-2 text-base sm:text-xs text-[#1C1E1C] placeholder:text-[#8B8278] transition-colors focus:border-[#1E4D3B] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15"
          />
        </div>

        <button
          type="submit"
          disabled={!isFormCompleteAndValid || isSubmitting}
          className="mt-1 inline-flex min-h-[48px] sm:min-h-[42px] w-full items-center justify-center gap-2 rounded-full bg-[#1E4D3B] px-4 py-2 text-sm sm:text-xs font-medium text-white shadow-xs transition-colors hover:bg-[#163B2D] disabled:cursor-not-allowed disabled:bg-[#C3CDC7] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 cursor-pointer"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <span>Submit Rental Request</span>
          )}
        </button>
      </div>
    </form>
  );
}
