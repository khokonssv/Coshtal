import type { GuestType, PropertyOption } from '../types/quote';

/**
 * Integration settings are kept isolated from UI components.
 *
 * Production n8n Form Trigger URL:
 * https://parvj.sg-node8n.serverdoor.com/form/65f620a2-ee26-4a8c-9c68-9cd9b53bc040
 *
 * Field mapping verified against the live n8n form HTML:
 * - field-0: Property ('Unit A' | 'Unit B')
 * - field-1: Check-in date (YYYY-MM-DD)
 * - field-2: Check-out date (YYYY-MM-DD)
 * - field-3: Prospect name
 * - field-4: Prospect email
 * - field-5: Guest type ('Travel nurse' | 'Corporate' | 'Insurance' | 'Relocation' | 'Other')
 * - field-6: Notes (optional)
 */
export const N8N_INTEGRATION_CONFIG = {
  endpointUrl: '/api/quote',
  requestTimeoutMs: 60000,
  pollInitialIntervalMs: 1000,
  pollMaxIntervalMs: 3000,
} as const;

export const N8N_FORM_FIELD_NAMES = {
  property: 'field-0',
  checkInDate: 'field-1',
  checkOutDate: 'field-2',
  fullName: 'field-3',
  email: 'field-4',
  guestType: 'field-5',
  notes: 'field-6',
} as const;

export const N8N_GUEST_TYPE_MAP: Record<GuestType, string> = {
  'Business Traveler': 'Corporate',
  Relocation: 'Relocation',
  'Insurance Housing': 'Insurance',
  Family: 'Other',
  Other: 'Other',
};

export const PROPERTY_OPTIONS: ReadonlyArray<{
  value: PropertyOption;
  label: string;
  subtitle: string;
  imageSrc: string;
  imageAlt: string;
}> = [
  {
    value: 'Unit A',
    label: 'Unit A',
    subtitle: 'Sunlit living and dining residence',
    imageSrc: '/src/assets/images/unit_a_living_1796127845737.jpg',
    imageAlt: 'Cohostal Unit A furnished living and dining interior',
  },
  {
    value: 'Unit B',
    label: 'Unit B',
    subtitle: 'Quiet studio suite with dedicated desk',
    imageSrc: '/src/assets/images/unit_b_living_1796127846977.jpg',
    imageAlt: 'Cohostal Unit B furnished studio and workspace interior',
  },
];

export const GUEST_TYPE_OPTIONS: ReadonlyArray<GuestType> = [
  'Business Traveler',
  'Relocation',
  'Insurance Housing',
  'Family',
  'Other',
];

export const GENERIC_SUBMISSION_ERROR_MESSAGE =
  'Something went wrong while processing your request. Please contact the Cohostal team.';
