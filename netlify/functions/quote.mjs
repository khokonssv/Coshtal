const DEFAULT_N8N_ENDPOINT =
  'https://parvj.sg-node8n.serverdoor.com/form/65f620a2-ee26-4a8c-9c68-9cd9b53bc040';

const REQUEST_TIMEOUT_MS = 25000;

const GENERIC_ERROR_MESSAGE =
  'Something went wrong while processing your request. Please contact the Cohostal team.';

const VALID_PROPERTIES = new Set([
  'Unit A',
  'Unit B',
  'The Harbor Timber Loft',
  'Olive Terrace Garden Suite',
  'Mariners Point Townhouse',
  'Cedar Ridge Corner Suite',
  'Pacific Heights Study Flat',
  'Crescent Bay Overlook',
]);

const GUEST_TYPE_TO_N8N = {
  'Business Traveler': 'Corporate',
  'Travel Nurse': 'Travel nurse',
  Relocation: 'Relocation',
  'Insurance Housing': 'Insurance',
  Family: 'Other',
  Other: 'Other',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^\+?[\d\s().-]{7,25}$/;

function isValidPhoneNumber(rawPhone) {
  const trimmed = rawPhone.trim();
  if (!trimmed || !PHONE_ALLOWED_PATTERN.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-store',
};

function jsonResponse(statusCode, payload) {
  return {
    statusCode,
    headers: JSON_HEADERS,
    body: JSON.stringify(payload),
  };
}

function decodeBody(event) {
  if (!event || !event.body) return '';
  if (event.isBase64Encoded) {
    const binary = atob(event.body);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }
  return event.body;
}

function validateInput(body) {
  if (!body || typeof body !== 'object') return null;

  const property =
    typeof body.property === 'string' ? body.property.trim() : '';
  const checkInDate =
    typeof body.checkInDate === 'string' ? body.checkInDate.trim() : '';
  const checkOutDate =
    typeof body.checkOutDate === 'string' ? body.checkOutDate.trim() : '';
  const fullName =
    typeof body.fullName === 'string' ? body.fullName.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim() : '';
  const phone = typeof body.phone === 'string' ? body.phone.trim() : '';
  const guestType =
    typeof body.guestType === 'string' ? body.guestType.trim() : '';
  const propertyName =
    typeof body.propertyName === 'string'
      ? body.propertyName.trim().slice(0, 120)
      : '';
  const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

  if (!VALID_PROPERTIES.has(property)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkOutDate)) return null;
  if (checkOutDate <= checkInDate) return null;
  if (fullName.length < 2) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  if (!isValidPhoneNumber(phone)) return null;
  if (!(guestType in GUEST_TYPE_TO_N8N)) return null;

  return {
    property,
    propertyName: propertyName || undefined,
    checkInDate,
    checkOutDate,
    fullName,
    email,
    phone,
    guestType,
    notes,
  };
}

function buildSubmittedConfirmationQuote(input) {
  const start = Date.parse(`${input.checkInDate}T00:00:00Z`);
  const end = Date.parse(`${input.checkOutDate}T00:00:00Z`);
  const totalNights =
    Number.isFinite(start) && Number.isFinite(end) && end > start
      ? Math.round((end - start) / (1000 * 60 * 60 * 24))
      : null;

  return {
    guestName: input.fullName.trim(),
    guestEmail: input.email.trim(),
    guestPhone: input.phone.trim() || null,
    guestType: GUEST_TYPE_TO_N8N[input.guestType] ?? (input.guestType || null),
    property: input.property,
    checkInDate: input.checkInDate,
    checkOutDate: input.checkOutDate,
    totalNights,
    monthlyRate: null,
    estimatedTotal: null,
    cleaningFee: null,
    deposit: null,
    status: 'Email Sent',
    discountInfo: null,
    exceptionReason: null,
    processedAt: new Date().toISOString(),
  };
}

export async function handler(event) {
  if (event.httpMethod === 'OPTIONS') {
    return {
      statusCode: 204,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Accept',
      },
      body: '',
    };
  }

  if (event.httpMethod !== 'POST') {
    return jsonResponse(405, {
      ok: false,
      userMessage: 'Method not allowed.',
    });
  }

  let parsedBody;
  try {
    parsedBody = JSON.parse(decodeBody(event));
  } catch {
    return jsonResponse(400, {
      ok: false,
      userMessage: 'Please verify all required stay details and try again.',
    });
  }

  const input = validateInput(parsedBody);
  if (!input) {
    return jsonResponse(400, {
      ok: false,
      userMessage: 'Please verify all required stay details and try again.',
    });
  }

  const envEndpoint = globalThis.process?.env?.N8N_QUOTE_ENDPOINT?.trim();
  const endpoint =
    envEndpoint && !envEndpoint.includes('/form-test/')
      ? envEndpoint
      : DEFAULT_N8N_ENDPOINT;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const shouldAnnotateResidence =
      input.propertyName &&
      input.propertyName.toLowerCase() !== input.property.toLowerCase() &&
      !input.propertyName.toLowerCase().startsWith(input.property.toLowerCase());
    const combinedNotes = shouldAnnotateResidence
      ? input.notes
        ? `[Residence: ${input.propertyName}] ${input.notes}`
        : `[Residence: ${input.propertyName}]`
      : input.notes;

    const formData = new FormData();
    formData.append('field-0', input.property);
    formData.append('field-1', input.checkInDate);
    formData.append('field-2', input.checkOutDate);
    formData.append('field-3', input.fullName);
    formData.append('field-4', input.email);
    formData.append('field-5', input.phone);
    formData.append(
      'field-6',
      GUEST_TYPE_TO_N8N[input.guestType] ?? 'Other'
    );
    formData.append('field-7', combinedNotes);

    const n8nRes = await fetch(endpoint, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    if (!n8nRes.ok) {
      console.warn('Netlify quote proxy upstream error:', n8nRes.status);
      return jsonResponse(200, {
        ok: false,
        userMessage: GENERIC_ERROR_MESSAGE,
      });
    }

    await n8nRes.text().catch(() => '');

    return jsonResponse(200, {
      ok: true,
      quote: buildSubmittedConfirmationQuote(input),
    });
  } catch (error) {
    console.warn('Netlify quote proxy error:', error);
    return jsonResponse(200, {
      ok: false,
      userMessage: GENERIC_ERROR_MESSAGE,
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
