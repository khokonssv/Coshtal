import { useEffect, useState, type FormEvent } from 'react';
import { Briefcase, Loader2 } from 'lucide-react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { GUEST_TYPE_OPTIONS } from '../config/n8n';
import { getPropertyBySlug } from '../data/properties';
import { BUTTON_HOVER_TRANSITION, presenceFadeUp } from '../lib/motion';
import { submitQuoteRequest } from '../services/quoteService';
import type { PropertyListing } from '../types/property';
import type {
  GuestType,
  QuoteFormErrors,
  QuoteRequestInput,
  QuoteResult,
} from '../types/quote';
import { hasFormErrors, validateQuoteForm } from '../utils/validation';
import { ErrorNotice } from './ErrorNotice';
import { PropertySelector } from './PropertySelector';
import {
  CustomDropdown,
  type CustomDropdownOption,
} from './ui/CustomDropdown';
import { CustomDatePicker } from './ui/CustomDatePicker';
import { FormField } from './ui/FormField';
import {
  TextareaInput,
  TextInput,
} from './ui/InputControls';

function getNextDayIso(dateIso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateIso)) return '';
  const [y, m, d] = dateIso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + 1));
  return dt.toISOString().slice(0, 10);
}

interface QuoteRequestFormProps {
  onQuoteReceived: (quote: QuoteResult, approvalRequestId?: string) => void;
  initialPropertySlug?: string | null;
}

const INITIAL_VALUES: QuoteRequestInput = {
  property: '',
  propertyName: '',
  propertySlug: '',
  checkInDate: '',
  checkOutDate: '',
  fullName: '',
  email: '',
  phone: '',
  guestType: '',
  notes: '',
};

const GUEST_TYPE_DESCRIPTIONS: Record<GuestType, string> = {
  'Business Traveler': 'Corporate assignments, project work, and extended stays',
  'Travel Nurse': '13-week clinical contracts and nearby hospital placements',
  Relocation: 'Transitional furnished housing while moving to the coast',
  'Insurance Housing': 'Temporary accommodation arranged during home repairs',
  Family: 'Extended family visits and multi-week coastal stays',
  Other: 'Sabbaticals, academic terms, or custom stay arrangements',
};

const GUEST_TYPE_DROPDOWN_OPTIONS: ReadonlyArray<CustomDropdownOption> =
  GUEST_TYPE_OPTIONS.map((type) => ({
    value: type,
    label: type,
    description: GUEST_TYPE_DESCRIPTIONS[type],
  }));

const FIELD_ORDER_TO_ID: Array<{
  key: keyof QuoteFormErrors;
  elementId: string;
}> = [
  { key: 'property', elementId: 'quote-property-select' },
  { key: 'checkInDate', elementId: 'check-in-date' },
  { key: 'checkOutDate', elementId: 'check-out-date' },
  { key: 'fullName', elementId: 'full-name' },
  { key: 'email', elementId: 'email-address' },
  { key: 'phone', elementId: 'phone-number' },
  { key: 'guestType', elementId: 'guest-type' },
];

export function QuoteRequestForm({
  onQuoteReceived,
  initialPropertySlug = null,
}: QuoteRequestFormProps) {
  const [values, setValues] = useState<QuoteRequestInput>(() => {
    if (initialPropertySlug) {
      const matched = getPropertyBySlug(initialPropertySlug);
      if (matched) {
        return {
          ...INITIAL_VALUES,
          property: matched.n8nUnit,
          propertyName: matched.name,
          propertySlug: matched.slug,
        };
      }
    }
    return INITIAL_VALUES;
  });
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const prefersReducedMotion = Boolean(useReducedMotion());

  useEffect(() => {
    if (!initialPropertySlug) return;
    const matched = getPropertyBySlug(initialPropertySlug);
    if (!matched) return;
    setValues((prev) => ({
      ...prev,
      property: matched.n8nUnit,
      propertyName: matched.name,
      propertySlug: matched.slug,
    }));
    setErrors((prev) => {
      if (!prev.property) return prev;
      const next = { ...prev };
      delete next.property;
      return next;
    });
  }, [initialPropertySlug]);

  function updateField<K extends keyof QuoteRequestInput>(
    field: K,
    nextValue: QuoteRequestInput[K]
  ) {
    const nextValues = { ...values, [field]: nextValue };
    setValues(nextValues);

    if (submissionError) {
      setSubmissionError(null);
    }

    if (hasAttemptedSubmit) {
      setErrors(validateQuoteForm(nextValues));
    } else if (errors[field as keyof QuoteFormErrors]) {
      const updatedErrors = validateQuoteForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        [field]: updatedErrors[field as keyof QuoteFormErrors],
      }));
    }
  }

  function handleSelectListing(listing: PropertyListing) {
    const nextValues: QuoteRequestInput = {
      ...values,
      property: listing.n8nUnit,
      propertyName: listing.name,
      propertySlug: listing.slug,
    };
    setValues(nextValues);

    if (submissionError) {
      setSubmissionError(null);
    }

    if (hasAttemptedSubmit) {
      setErrors(validateQuoteForm(nextValues));
    } else if (errors.property) {
      const updatedErrors = validateQuoteForm(nextValues);
      setErrors((prev) => ({
        ...prev,
        property: updatedErrors.property,
      }));
    }
  }

  function focusFirstInvalidField(validationErrors: QuoteFormErrors) {
    for (const { key, elementId } of FIELD_ORDER_TO_ID) {
      if (validationErrors[key]) {
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
            block: 'center',
          });
          element.focus({ preventScroll: true });
        }
        break;
      }
    }
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    setHasAttemptedSubmit(true);
    setSubmissionError(null);

    const validationErrors = validateQuoteForm(values);
    setErrors(validationErrors);

    if (hasFormErrors(validationErrors)) {
      focusFirstInvalidField(validationErrors);
      return;
    }

    setIsSubmitting(true);

    try {
      const result = await submitQuoteRequest(values);
      if (result.ok) {
        onQuoteReceived(result.quote, result.approvalRequestId);
      } else {
        setSubmissionError(result.userMessage);
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-7">
      <AnimatePresence>
        {submissionError && (
          <motion.div
            key="quote-submission-error"
            variants={presenceFadeUp(prefersReducedMotion)}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <ErrorNotice
              message={submissionError}
              onDismiss={() => setSubmissionError(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <PropertySelector
        selectedSlug={values.propertySlug ?? ''}
        onSelectProperty={handleSelectListing}
        disabled={isSubmitting}
        error={errors.property}
      />

      <div className="grid grid-cols-1 gap-5 border-t border-[#ECEAE4] pt-6 sm:grid-cols-2">
        <FormField
          id="check-in-date"
          label="Check-in date"
          required
          error={errors.checkInDate}
        >
          <CustomDatePicker
            id="check-in-date"
            name="checkInDate"
            value={values.checkInDate}
            onChange={(nextDate) => updateField('checkInDate', nextDate)}
            placeholder="Select check-in date..."
            rangeStart={values.checkInDate}
            rangeEnd={values.checkOutDate}
            initialViewDate={values.checkOutDate || undefined}
            disabled={isSubmitting}
            hasError={Boolean(errors.checkInDate)}
            ariaInvalid={Boolean(errors.checkInDate)}
            ariaDescribedBy={
              errors.checkInDate ? 'check-in-date-error' : undefined
            }
            required
          />
        </FormField>

        <FormField
          id="check-out-date"
          label="Check-out date"
          required
          error={errors.checkOutDate}
        >
          <CustomDatePicker
            id="check-out-date"
            name="checkOutDate"
            value={values.checkOutDate}
            min={getNextDayIso(values.checkInDate) || undefined}
            onChange={(nextDate) => updateField('checkOutDate', nextDate)}
            placeholder="Select check-out date..."
            rangeStart={values.checkInDate}
            rangeEnd={values.checkOutDate}
            initialViewDate={values.checkInDate || undefined}
            quickStayBaseDate={values.checkInDate || undefined}
            disabled={isSubmitting}
            hasError={Boolean(errors.checkOutDate)}
            ariaInvalid={Boolean(errors.checkOutDate)}
            ariaDescribedBy={
              errors.checkOutDate ? 'check-out-date-error' : undefined
            }
            required
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-5 border-t border-[#ECEAE4] pt-6 sm:grid-cols-2">
        <FormField
          id="full-name"
          label="Prospect full name"
          required
          error={errors.fullName}
        >
          <TextInput
            id="full-name"
            name="fullName"
            type="text"
            autoComplete="name"
            placeholder="Jordan Alvarez"
            value={values.fullName}
            onChange={(e) => updateField('fullName', e.target.value)}
            disabled={isSubmitting}
            hasError={Boolean(errors.fullName)}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'full-name-error' : undefined}
            required
          />
        </FormField>

        <FormField
          id="email-address"
          label="Email address"
          required
          error={errors.email}
        >
          <TextInput
            id="email-address"
            name="email"
            type="email"
            inputMode="email"
            autoComplete="email"
            placeholder="jordan@example.com"
            value={values.email}
            onChange={(e) => updateField('email', e.target.value)}
            disabled={isSubmitting}
            hasError={Boolean(errors.email)}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'email-address-error' : undefined}
            required
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-5 border-t border-[#ECEAE4] pt-6">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <FormField
            id="phone-number"
            label="Phone number"
            required
            error={errors.phone}
          >
            <TextInput
              id="phone-number"
              name="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="(555) 234-5678"
              value={values.phone}
              onChange={(e) => updateField('phone', e.target.value)}
              disabled={isSubmitting}
              hasError={Boolean(errors.phone)}
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-number-error' : undefined}
              required
            />
          </FormField>

          <FormField
            id="guest-type"
            label="Guest type"
            required
            error={errors.guestType}
          >
            <CustomDropdown
              id="guest-type"
              value={values.guestType}
              onChange={(nextVal) =>
                updateField('guestType', nextVal as GuestType | '')
              }
              options={GUEST_TYPE_DROPDOWN_OPTIONS}
              placeholder="Select stay purpose..."
              menuHeader="Purpose of stay"
              leadingIcon={<Briefcase className="h-4 w-4" />}
              disabled={isSubmitting}
              hasError={Boolean(errors.guestType)}
              ariaInvalid={Boolean(errors.guestType)}
              ariaDescribedBy={
                errors.guestType ? 'guest-type-error' : undefined
              }
            />
          </FormField>
        </div>

        <FormField
          id="additional-notes"
          label="Additional notes"
          optionalLabel="Optional"
          hint="Share arrival timing, parking requests, pets, or employer billing details."
        >
          <TextareaInput
            id="additional-notes"
            name="notes"
            rows={4}
            placeholder="Tell us anything helpful about your upcoming stay..."
            value={values.notes}
            onChange={(e) => updateField('notes', e.target.value)}
            disabled={isSubmitting}
            aria-describedby="additional-notes-hint"
          />
        </FormField>
      </div>

      <div className="flex flex-col gap-4 border-t border-[#ECEAE4] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#525651] leading-relaxed">
          Quotes are reviewed and calculated in real time based on your selected
          residence and stay dates.
        </p>

        <motion.button
          type="submit"
          disabled={isSubmitting}
          whileHover={
            isSubmitting || prefersReducedMotion ? undefined : { y: -1 }
          }
          whileTap={
            isSubmitting || prefersReducedMotion ? undefined : { scale: 0.98 }
          }
          transition={BUTTON_HOVER_TRANSITION}
          className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#1E4D3B] px-7 py-3 text-[15px] font-medium text-white shadow-sm transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:bg-[#5E7D70] sm:w-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isSubmitting ? 'Calculating Quote...' : 'Submit Quote Request'}
          </span>
        </motion.button>
      </div>
    </form>
  );
}
