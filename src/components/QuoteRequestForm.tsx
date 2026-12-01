import { useEffect, useState, type FormEvent } from 'react';
import { Loader2 } from 'lucide-react';
import { GUEST_TYPE_OPTIONS } from '../config/n8n';
import { submitQuoteRequest } from '../services/quoteService';
import type {
  GuestType,
  PropertyOption,
  QuoteFormErrors,
  QuoteRequestInput,
  QuoteResult,
} from '../types/quote';
import { hasFormErrors, validateQuoteForm } from '../utils/validation';
import { ErrorNotice } from './ErrorNotice';
import { PropertySelector } from './PropertySelector';
import { FormField } from './ui/FormField';
import {
  DateInput,
  SelectInput,
  TextareaInput,
  TextInput,
} from './ui/InputControls';

interface QuoteRequestFormProps {
  onQuoteReceived: (quote: QuoteResult, approvalRequestId?: string) => void;
  propertySelection?: { property: PropertyOption; nonce: number } | null;
}

const INITIAL_VALUES: QuoteRequestInput = {
  property: '',
  checkInDate: '',
  checkOutDate: '',
  fullName: '',
  email: '',
  guestType: '',
  notes: '',
};

export function QuoteRequestForm({
  onQuoteReceived,
  propertySelection = null,
}: QuoteRequestFormProps) {
  const [values, setValues] = useState<QuoteRequestInput>(INITIAL_VALUES);
  const [errors, setErrors] = useState<QuoteFormErrors>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submissionError, setSubmissionError] = useState<string | null>(null);

  useEffect(() => {
    if (!propertySelection) return;
    setValues((prev) => ({
      ...prev,
      property: propertySelection.property,
    }));
    setErrors((prev) => {
      if (!prev.property) return prev;
      const next = { ...prev };
      delete next.property;
      return next;
    });
  }, [propertySelection]);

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

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    // Prevent duplicate submissions while a request is already in flight
    if (isSubmitting) {
      return;
    }

    setHasAttemptedSubmit(true);
    setSubmissionError(null);

    const validationErrors = validateQuoteForm(values);
    setErrors(validationErrors);

    if (hasFormErrors(validationErrors)) {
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
      {submissionError && (
        <ErrorNotice
          message={submissionError}
          onDismiss={() => setSubmissionError(null)}
        />
      )}

      <PropertySelector
        value={values.property}
        onChange={(property: PropertyOption) =>
          updateField('property', property)
        }
        disabled={isSubmitting}
        error={errors.property}
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <FormField
          id="check-in-date"
          label="Check-in date"
          required
          error={errors.checkInDate}
        >
          <DateInput
            id="check-in-date"
            name="checkInDate"
            value={values.checkInDate}
            onChange={(e) => updateField('checkInDate', e.target.value)}
            disabled={isSubmitting}
            hasError={Boolean(errors.checkInDate)}
            aria-invalid={Boolean(errors.checkInDate)}
            aria-describedby={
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
          <DateInput
            id="check-out-date"
            name="checkOutDate"
            value={values.checkOutDate}
            min={values.checkInDate || undefined}
            onChange={(e) => updateField('checkOutDate', e.target.value)}
            disabled={isSubmitting}
            hasError={Boolean(errors.checkOutDate)}
            aria-invalid={Boolean(errors.checkOutDate)}
            aria-describedby={
              errors.checkOutDate ? 'check-out-date-error' : undefined
            }
            required
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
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

      <FormField
        id="guest-type"
        label="Guest type"
        required
        error={errors.guestType}
      >
        <SelectInput
          id="guest-type"
          name="guestType"
          value={values.guestType}
          onChange={(e) =>
            updateField('guestType', e.target.value as GuestType | '')
          }
          disabled={isSubmitting}
          hasError={Boolean(errors.guestType)}
          aria-invalid={Boolean(errors.guestType)}
          aria-describedby={errors.guestType ? 'guest-type-error' : undefined}
          required
        >
          <option value="" disabled>
            Select stay purpose
          </option>
          {GUEST_TYPE_OPTIONS.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </SelectInput>
      </FormField>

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
        />
      </FormField>

      <div className="flex flex-col gap-4 border-t border-[#ECEAE4] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#6B706B] leading-relaxed">
          Quotes are reviewed and calculated in real time based on your selected
          residence and stay dates.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-[48px] items-center justify-center gap-2.5 rounded-xl bg-[#1E4D3B] px-7 py-3 text-[15px] font-medium text-white transition-colors duration-150 hover:bg-[#163B2D] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1E4D3B] focus-visible:ring-offset-2 focus-visible:ring-offset-white disabled:cursor-not-allowed disabled:bg-[#5E7D70] whitespace-nowrap shrink-0 cursor-pointer"
        >
          {isSubmitting && (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
          )}
          <span>
            {isSubmitting ? 'Calculating Quote...' : 'Submit Quote Request'}
          </span>
        </button>
      </div>
    </form>
  );
}
