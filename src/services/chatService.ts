export const BOOKING_HANDOFF_MARKER = '[[COHOSTAL_BOOKING_FORM]]';

const SESSION_STORAGE_KEY = 'cohostal_support_session_id';

const DEFAULT_DIRECT_CHAT_ENDPOINT =
  'https://parvj.sg-node8n.serverdoor.com/webhook/6a273955-887c-4561-b2b0-2875c2e95c8b/chat';

const DEFAULT_DIRECT_BOOKING_ENDPOINT =
  'https://parvj.sg-node8n.serverdoor.com/webhook/cohostal-chatbot-booking';

const CHAT_API_ENDPOINT = '/api/chat';
const CHAT_BOOKING_API_ENDPOINT = '/api/chat-booking';
const REQUEST_TIMEOUT_MS = 45000;

export const CHAT_ERROR_MESSAGE =
  'We could not reach Cohostal Guest Support right now. Please try again.';

export const BOOKING_ERROR_MESSAGE =
  'We could not process your rental request right now. Please check your details and try again.';

export const CHAT_BOOKING_PROPERTIES = [
  'Unit A',
  'Unit B',
  'The Harbor Timber Loft',
  'Olive Terrace Garden Suite',
  'Mariners Point Townhouse',
  'Cedar Ridge Corner Suite',
  'Pacific Heights Study Flat',
  'Crescent Bay Overlook',
] as const;

export const CHAT_BOOKING_GUEST_TYPES = [
  'Travel nurse',
  'Corporate',
  'Insurance',
  'Relocation',
  'Other',
] as const;

export type ChatBookingProperty = (typeof CHAT_BOOKING_PROPERTIES)[number];
export type ChatBookingGuestType = (typeof CHAT_BOOKING_GUEST_TYPES)[number];

export interface ChatBookingInput {
  property: ChatBookingProperty;
  checkIn: string;
  checkOut: string;
  prospectName: string;
  prospectEmail: string;
  prospectPhone: string;
  guestType: ChatBookingGuestType;
  notes: string;
}

export interface ChatBookingResponse {
  success: boolean;
  status?: string;
  message?: string;
  emailConfirmation?: boolean;
  prospectName?: string;
  prospectEmail?: string;
  prospectPhone?: string;
  guestType?: string;
  notes?: string;
  property?: string;
  checkIn?: string;
  checkOut?: string;
  nights?: number | string | null;
  monthlyRate?: number | string | null;
  estimatedTotal?: number | string | null;
  cleaningFee?: number | string | null;
  deposit?: number | string | null;
  availabilityNote?: string;
}

let memorySessionId: string | null = null;

function resolveDirectChatEndpoint(): string {
  const envUrl = (
    import.meta.env.VITE_N8N_CHAT_ENDPOINT as string | undefined
  )?.trim();
  if (envUrl && envUrl.startsWith('https://')) {
    return envUrl;
  }
  return DEFAULT_DIRECT_CHAT_ENDPOINT;
}

function resolveDirectBookingEndpoint(): string {
  const envUrl = (
    import.meta.env.VITE_N8N_CHAT_BOOKING_ENDPOINT as string | undefined
  )?.trim();
  if (envUrl && envUrl.startsWith('https://')) {
    return envUrl;
  }
  return DEFAULT_DIRECT_BOOKING_ENDPOINT;
}

function generateSessionId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `cohostal_${crypto.randomUUID().replace(/-/g, '')}`;
  }
  return `cohostal_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

export function getOrCreateChatSessionId(): string {
  if (memorySessionId) return memorySessionId;
  try {
    const existing = window.localStorage.getItem(SESSION_STORAGE_KEY)?.trim();
    if (existing && /^[A-Za-z0-9_-]{4,128}$/.test(existing)) {
      memorySessionId = existing;
      return existing;
    }
    const created = generateSessionId();
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
    memorySessionId = created;
    return created;
  } catch {
    const created = generateSessionId();
    memorySessionId = created;
    return created;
  }
}

export function resetChatSessionId(): string {
  const created = generateSessionId();
  memorySessionId = created;
  try {
    window.localStorage.setItem(SESSION_STORAGE_KEY, created);
  } catch {
    // Ignore storage errors in restricted contexts
  }
  return created;
}

export function parseBookingHandoffContent(
  rawText: string,
  isStreaming: boolean
): {
  displayText: string;
  hasBookingForm: boolean;
} {
  const hasBookingForm = rawText.includes(BOOKING_HANDOFF_MARKER);
  let cleaned = rawText.split(BOOKING_HANDOFF_MARKER).join('');

  if (isStreaming) {
    for (let len = BOOKING_HANDOFF_MARKER.length - 1; len >= 1; len -= 1) {
      const prefix = BOOKING_HANDOFF_MARKER.slice(0, len);
      if (cleaned.endsWith(prefix)) {
        cleaned = cleaned.slice(0, -len);
        break;
      }
    }
  }

  return {
    displayText: cleaned.replace(/\n{3,}/g, '\n\n').trim(),
    hasBookingForm,
  };
}

function extractTextFromParsedValue(value: unknown): string {
  if (!value) return '';
  if (typeof value === 'string') return value;

  if (Array.isArray(value)) {
    return value.map((item) => extractTextFromParsedValue(item)).join('');
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (record.type === 'item' && typeof record.content === 'string') {
      return record.content;
    }
    for (const key of ['output', 'text', 'response', 'reply', 'message']) {
      if (typeof record[key] === 'string' && record[key].trim().length > 0) {
        return record[key] as string;
      }
    }
    if (record.data && typeof record.data === 'object') {
      return extractTextFromParsedValue(record.data);
    }
  }

  return '';
}

function extractBalancedJsonObjects(buffer: string): {
  objects: unknown[];
  remainder: string;
} {
  const cleaned = buffer.replace(/^\s*data:\s*/gm, '');
  const objects: unknown[] = [];

  let i = 0;
  let lastConsumed = 0;
  const len = cleaned.length;

  while (i < len) {
    const ch = cleaned[i];
    if (ch !== '{' && ch !== '[') {
      i += 1;
      continue;
    }

    const openChar = ch;
    const closeChar = ch === '{' ? '}' : ']';
    let depth = 0;
    let inString = false;
    let escaped = false;
    let j = i;
    let matchedEnd = -1;

    while (j < len) {
      const c = cleaned[j];
      if (escaped) {
        escaped = false;
      } else if (c === '\\' && inString) {
        escaped = true;
      } else if (c === '"') {
        inString = !inString;
      } else if (!inString) {
        if (c === openChar) {
          depth += 1;
        } else if (c === closeChar) {
          depth -= 1;
          if (depth === 0) {
            matchedEnd = j;
            break;
          }
        }
      }
      j += 1;
    }

    if (matchedEnd === -1) {
      break;
    }

    const candidate = cleaned.slice(i, matchedEnd + 1);
    try {
      const parsed = JSON.parse(candidate) as unknown;
      objects.push(parsed);
      lastConsumed = matchedEnd + 1;
    } catch {
      lastConsumed = matchedEnd + 1;
    }
    i = matchedEnd + 1;
  }

  return {
    objects,
    remainder: cleaned.slice(lastConsumed),
  };
}

function handleParsedStreamObjects(
  objects: unknown[],
  state: { accumulated: string; sawStructuredStream: boolean; errorMsg: string | null },
  onToken: (text: string) => void
) {
  for (const obj of objects) {
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      const record = obj as Record<string, unknown>;

      if (record.ok === false && typeof record.userMessage === 'string') {
        state.errorMsg = record.userMessage;
        continue;
      }

      if (record.type === 'error') {
        state.errorMsg =
          typeof record.content === 'string' && record.content.trim()
            ? record.content
            : CHAT_ERROR_MESSAGE;
        continue;
      }

      if (
        record.type === 'begin' ||
        record.type === 'end' ||
        record.type === 'item'
      ) {
        state.sawStructuredStream = true;
        if (record.type === 'item' && typeof record.content === 'string') {
          state.accumulated += record.content;
          onToken(state.accumulated);
        }
        continue;
      }
    }

    const extracted = extractTextFromParsedValue(obj);
    if (extracted) {
      state.accumulated += extracted;
      onToken(state.accumulated);
    }
  }
}

async function consumeChatResponse(
  response: Response,
  onToken: (text: string) => void
): Promise<string> {
  const state = {
    accumulated: '',
    sawStructuredStream: false,
    errorMsg: null as string | null,
  };

  if (!response.body) {
    const raw = await response.text();
    const { objects } = extractBalancedJsonObjects(raw);
    if (objects.length > 0) {
      handleParsedStreamObjects(objects, state, onToken);
    } else if (raw.trim() && !raw.trim().startsWith('<!')) {
      state.accumulated = raw.trim();
      onToken(state.accumulated);
    }
  } else {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';
    let rawAll = '';

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunkText = decoder.decode(value, { stream: true });
      rawAll += chunkText;
      buffer += chunkText;

      const { objects, remainder } = extractBalancedJsonObjects(buffer);
      buffer = remainder;
      if (objects.length > 0) {
        handleParsedStreamObjects(objects, state, onToken);
      }
    }

    const flushed = decoder.decode();
    if (flushed) {
      rawAll += flushed;
      buffer += flushed;
    }

    if (buffer.trim()) {
      const { objects } = extractBalancedJsonObjects(buffer);
      if (objects.length > 0) {
        handleParsedStreamObjects(objects, state, onToken);
      }
    }

    if (
      !state.accumulated &&
      !state.sawStructuredStream &&
      !state.errorMsg &&
      rawAll.trim() &&
      !rawAll.trim().startsWith('<!')
    ) {
      state.accumulated = rawAll
        .replace(/^\s*data:\s*/gm, '')
        .replace(/\[DONE\]/g, '')
        .trim();
      if (state.accumulated) {
        onToken(state.accumulated);
      }
    }
  }

  if (state.errorMsg) {
    throw new Error(state.errorMsg);
  }

  if (!state.accumulated.trim()) {
    throw new Error(CHAT_ERROR_MESSAGE);
  }

  return state.accumulated.trim();
}

export async function sendChatMessage(params: {
  sessionId: string;
  chatInput: string;
  onToken: (partialText: string) => void;
  signal?: AbortSignal;
}): Promise<string> {
  const { sessionId, chatInput, onToken, signal } = params;

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const onExternalAbort = () => controller.abort();
  signal?.addEventListener('abort', onExternalAbort, { once: true });

  const requestPayload = JSON.stringify({
    action: 'sendMessage',
    sessionId,
    chatInput,
  });

  try {
    let shouldFallbackToDirect = false;

    try {
      const proxyRes = await fetch(CHAT_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream, text/plain',
        },
        body: requestPayload,
        signal: controller.signal,
      });

      const contentType = (
        proxyRes.headers.get('content-type') ?? ''
      ).toLowerCase();

      if (
        proxyRes.status === 404 ||
        proxyRes.status === 405 ||
        contentType.includes('text/html')
      ) {
        shouldFallbackToDirect = true;
      } else if (!proxyRes.ok) {
        const errData = (await proxyRes.json().catch(() => null)) as {
          userMessage?: string;
        } | null;
        throw new Error(errData?.userMessage || CHAT_ERROR_MESSAGE);
      } else {
        return await consumeChatResponse(proxyRes, onToken);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      shouldFallbackToDirect = true;
    }

    if (shouldFallbackToDirect) {
      const directRes = await fetch(resolveDirectChatEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream, text/plain',
        },
        body: requestPayload,
        credentials: 'omit',
        signal: controller.signal,
      });

      if (!directRes.ok) {
        throw new Error(CHAT_ERROR_MESSAGE);
      }

      return await consumeChatResponse(directRes, onToken);
    }

    throw new Error(CHAT_ERROR_MESSAGE);
  } finally {
    window.clearTimeout(timeoutId);
    signal?.removeEventListener('abort', onExternalAbort);
  }
}

function hasScalarValue(val: unknown): val is number | string {
  if (typeof val === 'number') return Number.isFinite(val);
  if (typeof val === 'string') return val.trim().length > 0;
  return false;
}

function calculateStayNights(checkIn?: string, checkOut?: string): number | null {
  if (!checkIn || !checkOut) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkIn) || !/^\d{4}-\d{2}-\d{2}$/.test(checkOut)) {
    return null;
  }
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return null;
  }
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
}

function normalizeBookingResponse(
  raw: unknown,
  fallback: ChatBookingInput
): ChatBookingResponse {
  const obj = Array.isArray(raw) ? raw[0] : raw;
  if (!obj || typeof obj !== 'object') {
    return { success: false, message: BOOKING_ERROR_MESSAGE };
  }
  const r = obj as Record<string, unknown>;
  const rawMessage = typeof r.message === 'string' ? r.message.trim() : '';
  const isWorkflowStarted = /workflow\s+was\s+started/i.test(rawMessage);
  const explicitFailure =
    r.success === false ||
    r.success === 'false' ||
    r.ok === false ||
    (typeof r.error === 'string' && r.error.trim().length > 0);

  const hasPricingData =
    hasScalarValue(r.monthlyRate) ||
    hasScalarValue(r.estimatedTotal) ||
    hasScalarValue(r.cleaningFee) ||
    hasScalarValue(r.deposit);

  const success =
    !explicitFailure &&
    (r.success === true ||
      r.success === 'true' ||
      r.ok === true ||
      isWorkflowStarted ||
      hasPricingData ||
      typeof r.status === 'string');

  const emailConfirmation =
    r.emailConfirmation === true ||
    isWorkflowStarted ||
    (!hasPricingData && success);

  const resolvedProperty =
    typeof r.property === 'string' && r.property.trim()
      ? r.property.trim()
      : fallback.property;
  const resolvedCheckIn =
    typeof r.checkIn === 'string' && r.checkIn.trim()
      ? r.checkIn.trim()
      : fallback.checkIn;
  const resolvedCheckOut =
    typeof r.checkOut === 'string' && r.checkOut.trim()
      ? r.checkOut.trim()
      : fallback.checkOut;

  const resolvedNights = hasScalarValue(r.nights)
    ? r.nights
    : calculateStayNights(resolvedCheckIn, resolvedCheckOut);

  const resolvedStatus =
    typeof r.status === 'string' && r.status.trim()
      ? r.status.trim()
      : emailConfirmation
        ? 'Email Sent'
        : undefined;

  const resolvedMessage = isWorkflowStarted
    ? 'We emailed you with all the details for your stay.'
    : rawMessage ||
      (success && emailConfirmation
        ? 'We emailed you with all the details for your stay.'
        : undefined);

  return {
    success,
    status: resolvedStatus,
    message: resolvedMessage,
    emailConfirmation,
    prospectName:
      typeof r.prospectName === 'string' && r.prospectName.trim()
        ? r.prospectName.trim()
        : fallback.prospectName.trim(),
    prospectEmail:
      typeof r.prospectEmail === 'string' && r.prospectEmail.trim()
        ? r.prospectEmail.trim()
        : fallback.prospectEmail.trim(),
    prospectPhone:
      typeof r.prospectPhone === 'string' && r.prospectPhone.trim()
        ? r.prospectPhone.trim()
        : typeof r.phone === 'string' && r.phone.trim()
          ? r.phone.trim()
          : typeof r.phoneNumber === 'string' && r.phoneNumber.trim()
            ? r.phoneNumber.trim()
            : fallback.prospectPhone.trim(),
    guestType:
      typeof r.guestType === 'string' && r.guestType.trim()
        ? r.guestType.trim()
        : fallback.guestType,
    notes:
      typeof r.notes === 'string' ? r.notes.trim() : fallback.notes.trim(),
    property: resolvedProperty,
    checkIn: resolvedCheckIn,
    checkOut: resolvedCheckOut,
    nights: resolvedNights,
    monthlyRate: hasScalarValue(r.monthlyRate) ? r.monthlyRate : null,
    estimatedTotal: hasScalarValue(r.estimatedTotal) ? r.estimatedTotal : null,
    cleaningFee: hasScalarValue(r.cleaningFee) ? r.cleaningFee : null,
    deposit: hasScalarValue(r.deposit) ? r.deposit : null,
    availabilityNote:
      typeof r.availabilityNote === 'string' ? r.availabilityNote : undefined,
  };
}

async function parseBookingPayload(
  response: Response,
  input: ChatBookingInput
): Promise<ChatBookingResponse> {
  const rawText = await response.text();
  const trimmed = rawText.trim();

  if (!trimmed) {
    return normalizeBookingResponse(
      {
        success: true,
        status: 'Email Sent',
        emailConfirmation: true,
        message: 'We emailed you with all the details for your stay.',
      },
      input
    );
  }

  try {
    const parsed: unknown = JSON.parse(trimmed);
    return normalizeBookingResponse(parsed, input);
  } catch {
    if (/workflow\s+was\s+started/i.test(trimmed)) {
      return normalizeBookingResponse(
        {
          success: true,
          status: 'Email Sent',
          emailConfirmation: true,
          message: 'We emailed you with all the details for your stay.',
        },
        input
      );
    }
    return { success: false, message: BOOKING_ERROR_MESSAGE };
  }
}

export async function submitChatBooking(
  input: ChatBookingInput
): Promise<ChatBookingResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  const payload = JSON.stringify({
    property: input.property,
    checkIn: input.checkIn,
    checkOut: input.checkOut,
    prospectName: input.prospectName.trim(),
    prospectEmail: input.prospectEmail.trim(),
    prospectPhone: input.prospectPhone.trim(),
    guestType: input.guestType,
    notes: input.notes.trim(),
  });

  try {
    let shouldFallbackToDirect = false;

    try {
      const proxyRes = await fetch(CHAT_BOOKING_API_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: payload,
        signal: controller.signal,
      });

      const contentType = (
        proxyRes.headers.get('content-type') ?? ''
      ).toLowerCase();

      if (
        proxyRes.status === 404 ||
        proxyRes.status === 405 ||
        contentType.includes('text/html')
      ) {
        shouldFallbackToDirect = true;
      } else if (!proxyRes.ok && proxyRes.status >= 500) {
        shouldFallbackToDirect = true;
      } else {
        return await parseBookingPayload(proxyRes, input);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      shouldFallbackToDirect = true;
    }

    if (shouldFallbackToDirect) {
      const directRes = await fetch(resolveDirectBookingEndpoint(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: payload,
        credentials: 'omit',
        signal: controller.signal,
      });

      if (!directRes.ok) {
        return { success: false, message: BOOKING_ERROR_MESSAGE };
      }

      return await parseBookingPayload(directRes, input);
    }

    return { success: false, message: BOOKING_ERROR_MESSAGE };
  } catch {
    return { success: false, message: BOOKING_ERROR_MESSAGE };
  } finally {
    window.clearTimeout(timeoutId);
  }
}
