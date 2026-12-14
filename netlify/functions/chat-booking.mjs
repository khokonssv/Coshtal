const DEFAULT_N8N_CHAT_BOOKING_ENDPOINT =
  'https://parvj.sg-node8n.serverdoor.com/webhook/cohostal-chatbot-booking';

const REQUEST_TIMEOUT_MS = 25000;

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

const VALID_GUEST_TYPES = new Set([
  'Travel nurse',
  'Corporate',
  'Insurance',
  'Relocation',
  'Other',
]);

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
      success: false,
      message: 'Method not allowed.',
    });
  }

  let body;
  try {
    body = JSON.parse(decodeBody(event));
  } catch {
    return jsonResponse(400, {
      success: false,
      message: 'Please review your stay details and try submitting again.',
    });
  }

  const property =
    body && typeof body.property === 'string' ? body.property.trim() : '';
  const checkIn =
    body && typeof body.checkIn === 'string' ? body.checkIn.trim() : '';
  const checkOut =
    body && typeof body.checkOut === 'string' ? body.checkOut.trim() : '';
  const prospectName =
    body && typeof body.prospectName === 'string'
      ? body.prospectName.trim()
      : '';
  const prospectEmail =
    body && typeof body.prospectEmail === 'string'
      ? body.prospectEmail.trim()
      : '';
  const rawPhone =
    body && typeof body.prospectPhone === 'string'
      ? body.prospectPhone
      : body && typeof body.phone === 'string'
        ? body.phone
        : body && typeof body.phoneNumber === 'string'
          ? body.phoneNumber
          : '';
  const prospectPhone = rawPhone.trim();
  const guestType =
    body && typeof body.guestType === 'string' ? body.guestType.trim() : '';
  const notes =
    body && typeof body.notes === 'string'
      ? body.notes.trim().slice(0, 2000)
      : '';

  const minAllowedIso = new Date(Date.now() - 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  if (
    !VALID_PROPERTIES.has(property) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(checkIn) ||
    !/^\d{4}-\d{2}-\d{2}$/.test(checkOut) ||
    checkIn < minAllowedIso ||
    checkOut <= checkIn ||
    prospectName.length < 2 ||
    prospectName.length > 120 ||
    !EMAIL_PATTERN.test(prospectEmail) ||
    !isValidPhoneNumber(prospectPhone) ||
    !VALID_GUEST_TYPES.has(guestType)
  ) {
    return jsonResponse(400, {
      success: false,
      message: 'Please review your stay details and try submitting again.',
    });
  }

  const envEndpoint =
    globalThis.process?.env?.N8N_CHAT_BOOKING_ENDPOINT?.trim();
  const endpoint =
    envEndpoint && envEndpoint.startsWith('https://')
      ? envEndpoint
      : DEFAULT_N8N_CHAT_BOOKING_ENDPOINT;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        property,
        checkIn,
        checkOut,
        prospectName,
        prospectEmail,
        prospectPhone,
        guestType,
        notes,
      }),
      signal: controller.signal,
    });

    const rawText = await upstreamRes.text();
    if (!upstreamRes.ok) {
      return jsonResponse(200, {
        success: false,
        message:
          'We could not process your rental request right now. Please try again in a moment.',
      });
    }

    const trimmedText = rawText.trim();
    if (!trimmedText) {
      return jsonResponse(200, {
        success: true,
        status: 'Email Sent',
        emailConfirmation: true,
        message: 'We emailed you with all the details for your stay.',
      });
    }

    let parsed;
    try {
      parsed = JSON.parse(trimmedText);
    } catch {
      if (/workflow\s+was\s+started/i.test(trimmedText)) {
        return jsonResponse(200, {
          success: true,
          status: 'Email Sent',
          emailConfirmation: true,
          message: 'We emailed you with all the details for your stay.',
        });
      }
      return jsonResponse(200, {
        success: false,
        message:
          'We could not process your rental request right now. Please try again in a moment.',
      });
    }

    const normalized = Array.isArray(parsed) ? parsed[0] : parsed;
    if (!normalized || typeof normalized !== 'object') {
      return jsonResponse(200, {
        success: false,
        message:
          'We could not process your rental request right now. Please try again in a moment.',
      });
    }

    const msg =
      typeof normalized.message === 'string' ? normalized.message.trim() : '';
    const explicitFailure =
      normalized.success === false ||
      normalized.success === 'false' ||
      normalized.ok === false ||
      (typeof normalized.error === 'string' &&
        normalized.error.trim().length > 0);

    if (!explicitFailure && /workflow\s+was\s+started/i.test(msg)) {
      return jsonResponse(200, {
        ...normalized,
        success: true,
        status:
          typeof normalized.status === 'string' && normalized.status.trim()
            ? normalized.status
            : 'Email Sent',
        emailConfirmation: true,
        message: 'We emailed you with all the details for your stay.',
      });
    }

    return jsonResponse(200, normalized);
  } catch {
    return jsonResponse(200, {
      success: false,
      message:
        'We could not process your rental request right now. Please try again in a moment.',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}
