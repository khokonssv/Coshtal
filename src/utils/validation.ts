import type { QuoteFormErrors, QuoteRequestInput } from '../types/quote';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^\+?[\d\s().-]{7,25}$/;

export function isValidPhoneNumber(rawPhone: string): boolean {
  const trimmed = rawPhone.trim();
  if (!trimmed || !PHONE_ALLOWED_PATTERN.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function validateQuoteForm(values: QuoteRequestInput): QuoteFormErrors {
  const errors: QuoteFormErrors = {};

  if (!values.property) {
    errors.property = 'Please select a property.';
  }

  if (!values.checkInDate) {
    errors.checkInDate = 'Please select a check-in date.';
  }

  if (!values.checkOutDate) {
    errors.checkOutDate = 'Please select a check-out date.';
  } else if (values.checkInDate && values.checkOutDate <= values.checkInDate) {
    errors.checkOutDate = 'Check-out date must be later than check-in date.';
  }

  const trimmedName = values.fullName.trim();
  if (!trimmedName) {
    errors.fullName = 'Please enter your full name.';
  } else if (trimmedName.length < 2) {
    errors.fullName = 'Please enter at least 2 characters for your full name.';
  }

  const trimmedEmail = values.email.trim();
  if (!trimmedEmail) {
    errors.email = 'Please enter your email address.';
  } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
    errors.email = 'Please enter a valid email address.';
  }

  const trimmedPhone = values.phone.trim();
  if (!trimmedPhone) {
    errors.phone = 'Please enter your phone number.';
  } else if (!isValidPhoneNumber(trimmedPhone)) {
    errors.phone = 'Please enter a valid phone number.';
  }

  if (!values.guestType) {
    errors.guestType = 'Please select a guest type.';
  }

  return errors;
}

export function hasFormErrors(errors: QuoteFormErrors): boolean {
  return Object.keys(errors).length > 0;
}
