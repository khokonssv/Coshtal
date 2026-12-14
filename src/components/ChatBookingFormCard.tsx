import { useId, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Loader2,
  ShieldAlert,
} from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { BUTTON_HOVER_TRANSITION, EASE_SMOOTH, fadeUp, stagger } from '../lib/motion';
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
import { isValidPhoneNumber } from '../utils/validation';
import { CustomDatePicker } from './ui/CustomDatePicker';
import { CustomDropdown } from './ui/CustomDropdown';

const CHAT_PROPERTY_OPTIONS = CHAT_BOOKING_PROPERTIES.map((prop) => ({
  value: prop,
  label: prop,
}));

const CHAT_GUEST_TYPE_OPTIONS = CHAT_BOOKING_GUEST_TYPES.map((type) => ({
  value: type,
  label: type,
}));

interface ChatBookingFormCardProps {
  onSubmitted?: (result: ChatBookingResponse) => void;
}

interface FormState {
  property: string;
  checkIn: string;
  checkOut: string;
  prospectName: string;
  prospectEmail: string;
  prospectPhone: string;
  guestType: string;
  notes: string;
}

interface FormErrors {
  property?: string;
  checkIn?: string;
  checkOut?: string;
  prospectName?: string;
  prospectEmail?: string;
  prospectPhone?: string;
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

  const phone = values.prospectPhone.trim();
  if (!phone) {
    errors.prospectPhone = 'Please enter your phone number.';
  } else if (!isValidPhoneNumber(phone)) {
    errors.prospectPhone = 'Please enter a valid phone number.';
  }

  if (!values.guestType) {
    errors.guestType = 'Please select a guest type.';
  }

  return errors;
}

function AnimatedBookingSeal({
  variant,
  reduced,
}: {
  variant: 'email' | 'check';
  reduced: boolean;
}) {
  return (
    <div className="relative flex h-10 w-10 shrink-0 items-center justify-center">
      {!reduced && (
        <motion.span
          aria-hidden="true"
          initial={{ scale: 0.85, opacity: 0.48 }}
          animate={{ scale: 1.45, opacity: 0 }}
          transition={{
            duration: 0.95,
            delay: 0.16,
            ease: EASE_SMOOTH,
          }}
          className="pointer-events-none absolute inset-0 rounded-xl border border-[#1E4D3B]/35 bg-[#1E4D3B]/10"
        />
      )}

      <motion.div
        initial={reduced ? { opacity: 0 } : { opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{
          duration: reduced ? 0.15 : 0.4,
          ease: EASE_SMOOTH,
        }}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-[#CFE2D8] bg-white shadow-[0_2px_10px_rgba(30,77,59,0.08)]"
      >
        {variant === 'email' ? (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[18px] w-[18px] text-[#1E4D3B]"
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
                duration: reduced ? 0.1 : 0.46,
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
                duration: reduced ? 0.1 : 0.34,
                delay: reduced ? 0 : 0.24,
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
                delay: reduced ? 0 : 0.4,
                ease: EASE_SMOOTH,
              }}
            />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            fill="none"
            className="h-[18px] w-[18px] text-[#1E4D3B]"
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
                duration: reduced ? 0.1 : 0.44,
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
                duration: reduced ? 0.1 : 0.3,
                delay: reduced ? 0 : 0.28,
                ease: EASE_SMOOTH,
              }}
            />
          </svg>
        )}
      </motion.div>
    </div>
  );
}

export function ChatBookingFormCard({ onSubmitted }: ChatBookingFormCardProps) {
  const formUid = useId();
  const todayIso = getTodayLocalIso();
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [values, setValues] = useState<FormState>({
    property: '',
    checkIn: '',
    checkOut: '',
    prospectName: '',
    prospectEmail: '',
    prospectPhone: '',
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

  function handleResetForm() {
    setConfirmedResult(null);
    setSubmitError(null);
    setHasAttemptedSubmit(false);
    setTouched({});
    setValues({
      property: '',
      checkIn: '',
      checkOut: '',
      prospectName: '',
      prospectEmail: '',
      prospectPhone: '',
      guestType: '',
      notes: '',
    });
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
        prospectPhone: values.prospectPhone.trim(),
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

  const rowVariants = fadeUp(prefersReducedMotion, {
    distance: 6,
    duration: 0.3,
  });

  return (
    <AnimatePresence mode="wait" initial={false}>
      {confirmedResult ? (
        (() => {
          const monthlyRate = formatCurrencyValue(confirmedResult.monthlyRate);
          const estimatedTotal = formatCurrencyValue(confirmedResult.estimatedTotal);
          const cleaningFee = formatCurrencyValue(confirmedResult.cleaningFee);
          const deposit = formatCurrencyValue(confirmedResult.deposit);

          const guestName =
            confirmedResult.prospectName || values.prospectName.trim();
          const guestEmail =
            confirmedResult.prospectEmail || values.prospectEmail.trim();
          const guestPhone =
            confirmedResult.prospectPhone || values.prospectPhone.trim();
          const guestType = confirmedResult.guestType || values.guestType;
          const notes = confirmedResult.notes ?? values.notes.trim();
          const property = confirmedResult.property || values.property;
          const checkIn = confirmedResult.checkIn || values.checkIn;
          const checkOut = confirmedResult.checkOut || values.checkOut;

          const hasPricingBreakdown = Boolean(
            monthlyRate || cleaningFee || deposit || estimatedTotal
          );
          const isEmailSent =
            confirmedResult.emailConfirmation !== false || !hasPricingBreakdown;

          const nightsNumeric =
            confirmedResult.nights !== null &&
            confirmedResult.nights !== undefined &&
            confirmedResult.nights !== ''
              ? Number(confirmedResult.nights)
              : null;
          const nightsLabel =
            confirmedResult.nights !== null &&
            confirmedResult.nights !== undefined &&
            confirmedResult.nights !== ''
              ? `${confirmedResult.nights} ${
                  nightsNumeric === 1 ? 'night' : 'nights'
                }`
              : null;

          return (
            <motion.div
              ref={(node) => {
                if (!node || node.dataset.scrolled === '1') return;
                node.dataset.scrolled = '1';
                window.requestAnimationFrame(() => {
                  const scroller = node.closest('[role="log"]');
                  if (scroller instanceof HTMLElement) {
                    const deltaTop =
                      node.getBoundingClientRect().top -
                      scroller.getBoundingClientRect().top;
                    const topOffset = Math.max(
                      0,
                      scroller.scrollTop + deltaTop - 12
                    );
                    scroller.scrollTo({
                      top: topOffset,
                      behavior: prefersReducedMotion ? 'auto' : 'smooth',
                    });
                  } else {
                    node.scrollIntoView({
                      behavior: prefersReducedMotion ? 'auto' : 'smooth',
                      block: 'start',
                    });
                  }
                });
              }}
              key="confirmed"
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 12, scale: 0.985 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: -8, scale: 0.985 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.15 : 0.36,
                ease: EASE_SMOOTH,
              }}
              className="w-full scroll-mt-3 rounded-2xl border border-[#CFE2D8] bg-white p-4 shadow-[0_6px_22px_rgba(30,77,59,0.08)] text-[#2B2520]"
            >
              <motion.div
                variants={stagger(0.06, 0.04)}
                initial="hidden"
                animate="visible"
                className="flex flex-col gap-3"
              >
                {/* Confirmation Banner */}
                <motion.div
                  variants={fadeUp(prefersReducedMotion, {
                    distance: 8,
                    duration: 0.36,
                  })}
                  role="status"
                  aria-live="polite"
                  className="flex items-start gap-3 rounded-xl border border-[#CFE2D8] bg-[#F4F8F5] p-3.5"
                >
                  <AnimatedBookingSeal
                    variant={isEmailSent ? 'email' : 'check'}
                    reduced={prefersReducedMotion}
                  />
                  <div className="min-w-0 flex-1">
                    <h3 className="font-display text-sm font-semibold leading-snug text-[#173E2F]">
                      {isEmailSent
                        ? 'We emailed you with all the details'
                        : 'Your rental quote is ready'}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#1E4D3B] [overflow-wrap:anywhere]">
                      {isEmailSent ? (
                        <>
                          Hi{' '}
                          <span className="font-semibold">
                            {guestName || 'there'}
                          </span>
                          , we sent your full stay quote and availability details
                          to{' '}
                          <span className="font-semibold break-all">
                            {guestEmail || 'your email'}
                          </span>
                          .
                        </>
                      ) : (
                        confirmedResult.message ||
                        'Your stay details and itemized estimate are ready below.'
                      )}
                    </p>
                    {isEmailSent && (
                      <p className="mt-1 text-[11.5px] leading-relaxed text-[#356351]">
                        Check your inbox (and spam or promotions folder just in
                        case).
                      </p>
                    )}
                  </div>
                </motion.div>

                {/* Staggered Stay & Quote Summary */}
                <motion.dl
                  variants={stagger(0.04, 0.08)}
                  className="divide-y divide-[#EFECE5] rounded-xl border border-[#E7E4DC] bg-[#FAF9F6] px-3.5 py-1 text-xs"
                >
                  {guestName && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Guest</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] min-w-0 [overflow-wrap:anywhere]">
                        {guestName}
                      </dd>
                    </motion.div>
                  )}

                  {guestEmail && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Email</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] min-w-0 break-all">
                        {guestEmail}
                      </dd>
                    </motion.div>
                  )}

                  {guestPhone && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Phone</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] min-w-0 tabular-nums [overflow-wrap:anywhere]">
                        {guestPhone}
                      </dd>
                    </motion.div>
                  )}

                  <motion.div
                    variants={rowVariants}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <dt className="text-[#615850] shrink-0">Property</dt>
                    <dd className="text-right font-medium text-[#1C1E1C] min-w-0 [overflow-wrap:anywhere]">
                      {property}
                    </dd>
                  </motion.div>

                  {guestType && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Guest type</dt>
                      <dd className="text-right font-medium text-[#1C1E1C]">
                        {guestType}
                      </dd>
                    </motion.div>
                  )}

                  <motion.div
                    variants={rowVariants}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <dt className="text-[#615850] shrink-0">Check-in</dt>
                    <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                      {formatDisplayDate(checkIn)}
                    </dd>
                  </motion.div>

                  <motion.div
                    variants={rowVariants}
                    className="flex items-center justify-between gap-3 py-2"
                  >
                    <dt className="text-[#615850] shrink-0">Check-out</dt>
                    <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                      {formatDisplayDate(checkOut)}
                    </dd>
                  </motion.div>

                  {nightsLabel && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Stay length</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                        {nightsLabel}
                      </dd>
                    </motion.div>
                  )}

                  {monthlyRate && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Monthly rate</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                        {monthlyRate}
                      </dd>
                    </motion.div>
                  )}

                  {cleaningFee && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Cleaning fee</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                        {cleaningFee}
                      </dd>
                    </motion.div>
                  )}

                  {deposit && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2"
                    >
                      <dt className="text-[#615850] shrink-0">Deposit</dt>
                      <dd className="text-right font-medium text-[#1C1E1C] tabular-nums">
                        {deposit}
                      </dd>
                    </motion.div>
                  )}

                  {estimatedTotal && (
                    <motion.div
                      variants={rowVariants}
                      className="flex items-center justify-between gap-3 py-2.5"
                    >
                      <dt className="font-semibold text-[#1C1E1C] shrink-0">
                        Estimated total
                      </dt>
                      <dd className="text-right font-semibold text-[#1E4D3B] tabular-nums">
                        {estimatedTotal}
                      </dd>
                    </motion.div>
                  )}

                  {notes && (
                    <motion.div
                      variants={rowVariants}
                      className="flex flex-col gap-1 py-2"
                    >
                      <dt className="text-[#615850]">Notes</dt>
                      <dd className="font-medium leading-relaxed text-[#1C1E1C] [overflow-wrap:anywhere]">
                        {notes}
                      </dd>
                    </motion.div>
                  )}
                </motion.dl>

                {confirmedResult.availabilityNote && (
                  <motion.p
                    variants={rowVariants}
                    className="text-xs leading-relaxed text-[#4F473F] [overflow-wrap:anywhere]"
                  >
                    {confirmedResult.availabilityNote}
                  </motion.p>
                )}

                <motion.div
                  variants={rowVariants}
                  className="flex items-start gap-2 rounded-xl border border-[#E7E4DC] bg-[#F6F4EE] px-3 py-2 text-[11.5px] leading-relaxed text-[#524940]"
                >
                  <ShieldAlert
                    className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7A6344]"
                    aria-hidden="true"
                  />
                  <span>
                    Availability is subject to confirmation. Your request is not
                    a confirmed reservation.
                  </span>
                </motion.div>

                <motion.button
                  variants={rowVariants}
                  type="button"
                  onClick={handleResetForm}
                  whileHover={prefersReducedMotion ? undefined : { y: -1 }}
                  whileTap={prefersReducedMotion ? undefined : { scale: 0.985 }}
                  transition={BUTTON_HOVER_TRANSITION}
                  className="inline-flex min-h-[44px] sm:min-h-[38px] w-full items-center justify-center gap-1.5 rounded-full border border-[#DCD9D0] bg-white px-4 py-2 text-xs font-medium text-[#1C1E1C] transition-colors hover:border-[#1E4D3B] hover:bg-[#FAF9F6] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Request another quote</span>
                </motion.button>
              </motion.div>
            </motion.div>
          );
        })()
      ) : (
        <motion.form
          key="form"
          initial={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: -8 }}
          transition={{
            duration: prefersReducedMotion ? 0.14 : 0.28,
            ease: EASE_SMOOTH,
          }}
          onSubmit={handleSubmit}
          noValidate
          className="w-full rounded-2xl border border-[#E7E4DC] bg-white p-4 shadow-[0_2px_10px_rgba(28,30,28,0.04)] text-[#2B2520]"
        >
          <div className="border-b border-[#EFECE5] pb-3">
            <h3 className="font-display text-sm font-semibold text-[#1C1E1C]">
              Request Your Rental Quote
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-[#615850]">
              Share a few details about your stay. Our team will process your
              rental quote and confirm availability.
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="mt-3 flex items-start gap-2 rounded-xl border border-[#E5C5C0] bg-[#FDF6F5] px-3 py-2 text-xs text-[#7C2D25]"
            >
              <AlertCircle
                className="mt-0.5 h-3.5 w-3.5 shrink-0"
                aria-hidden="true"
              />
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
              <CustomDropdown
                id={`${formUid}-property`}
                size="sm"
                triggerSurface="canvas"
                maxHeightClassName="max-h-[210px]"
                value={values.property}
                onChange={(val) => updateField('property', val)}
                onBlur={() => markTouched('property')}
                options={CHAT_PROPERTY_OPTIONS}
                placeholder="Select a residence..."
                disabled={isSubmitting}
                hasError={shouldShowError('property')}
                ariaInvalid={shouldShowError('property')}
              />
              {shouldShowError('property') && (
                <span className="text-xs text-[#9B3B31]">
                  {errors.property}
                </span>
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
                <CustomDatePicker
                  id={`${formUid}-checkin`}
                  size="sm"
                  triggerSurface="canvas"
                  align="left"
                  value={values.checkIn}
                  min={todayIso}
                  onChange={(nextVal) => updateField('checkIn', nextVal)}
                  onBlur={() => markTouched('checkIn')}
                  placeholder="Check-in"
                  rangeStart={values.checkIn}
                  rangeEnd={values.checkOut}
                  initialViewDate={values.checkOut || todayIso}
                  disabled={isSubmitting}
                  hasError={shouldShowError('checkIn')}
                  ariaInvalid={shouldShowError('checkIn')}
                  required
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
                <CustomDatePicker
                  id={`${formUid}-checkout`}
                  size="sm"
                  triggerSurface="canvas"
                  align="right"
                  value={values.checkOut}
                  min={minCheckOut}
                  onChange={(nextVal) => updateField('checkOut', nextVal)}
                  onBlur={() => markTouched('checkOut')}
                  placeholder="Check-out"
                  rangeStart={values.checkIn}
                  rangeEnd={values.checkOut}
                  initialViewDate={values.checkIn || todayIso}
                  quickStayBaseDate={values.checkIn || undefined}
                  disabled={isSubmitting}
                  hasError={shouldShowError('checkOut')}
                  ariaInvalid={shouldShowError('checkOut')}
                  required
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

            {/* Phone Number */}
            <div className="flex flex-col gap-1">
              <label
                htmlFor={`${formUid}-phone`}
                className="text-xs font-medium text-[#2B2520]"
              >
                Phone number <span className="text-[#9B3B31]">*</span>
              </label>
              <input
                id={`${formUid}-phone`}
                type="tel"
                inputMode="tel"
                value={values.prospectPhone}
                onChange={(e) => updateField('prospectPhone', e.target.value)}
                onBlur={() => markTouched('prospectPhone')}
                disabled={isSubmitting}
                placeholder="(555) 234-5678"
                autoComplete="tel"
                required
                aria-invalid={shouldShowError('prospectPhone')}
                className={`min-h-[46px] sm:min-h-[38px] w-full rounded-xl border bg-[#FAF9F6] px-3 py-2 sm:py-1.5 text-base sm:text-xs text-[#1C1E1C] placeholder:text-[#8B8278] transition-colors focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#1E4D3B]/15 ${
                  shouldShowError('prospectPhone')
                    ? 'border-[#C96B61] focus:border-[#B84A3E]'
                    : 'border-[#DCD9D0] focus:border-[#1E4D3B]'
                }`}
              />
              {shouldShowError('prospectPhone') && (
                <span className="text-xs text-[#9B3B31]">
                  {errors.prospectPhone}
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
              <CustomDropdown
                id={`${formUid}-guest-type`}
                size="sm"
                triggerSurface="canvas"
                maxHeightClassName="max-h-[210px]"
                value={values.guestType}
                onChange={(val) => updateField('guestType', val)}
                onBlur={() => markTouched('guestType')}
                options={CHAT_GUEST_TYPE_OPTIONS}
                placeholder="Select guest type..."
                disabled={isSubmitting}
                hasError={shouldShowError('guestType')}
                ariaInvalid={shouldShowError('guestType')}
              />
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
                  <Loader2
                    className="h-3.5 w-3.5 animate-spin"
                    aria-hidden="true"
                  />
                  <span>Submitting...</span>
                </>
              ) : (
                <span>Submit Rental Request</span>
              )}
            </button>
          </div>
        </motion.form>
      )}
    </AnimatePresence>
  );
}
