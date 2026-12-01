import type { GuestType, PropertyOption } from '../types/quote';

const PRODUCTION_FORM_URL =
  'https://parvj.sg-node8n.serverdoor.com/form/65f620a2-ee26-4a8c-9c68-9cd9b53bc040';

function resolveDirectEndpoint(): string {
  const envUrl = (
    import.meta.env.VITE_N8N_QUOTE_ENDPOINT as string | undefined
  )?.trim();
  if (envUrl && !envUrl.includes('/form-test/')) {
    return envUrl;
  }
  return PRODUCTION_FORM_URL;
}

/**
 * Integration settings are kept isolated from UI components.
 *
 * - apiEndpoint: Same-origin Express proxy (/api/quote) when running with server.ts.
 * - directEndpoint: Direct production n8n Form Trigger URL used automatically when
 *   deployed to static hosts (e.g., Netlify) where /api/quote is not present.
 */
export const N8N_INTEGRATION_CONFIG = {
  apiEndpoint: '/api/quote',
  directEndpoint: resolveDirectEndpoint(),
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
