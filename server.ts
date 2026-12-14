import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import type {
  GuestType,
  PropertyOption,
  QuoteRequestInput,
  QuoteResult,
} from './src/types/quote.ts';
import {
  buildWaitingStatusUrl,
  normalizeQuoteJson,
  parseN8nWaitingHtml,
} from './src/utils/n8nParser.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT =
  Number(process.env.PORT) || Number(process.env.DEFAULT_APP_PORT) || 3000;
const N8N_ENDPOINT =
  process.env.N8N_QUOTE_ENDPOINT?.trim() ||
  'https://parvj.sg-node8n.serverdoor.com/form/65f620a2-ee26-4a8c-9c68-9cd9b53bc040';
const N8N_CHAT_ENDPOINT =
  process.env.N8N_CHAT_ENDPOINT?.trim() ||
  'https://parvj.sg-node8n.serverdoor.com/webhook/6a273955-887c-4561-b2b0-2875c2e95c8b/chat';
const N8N_CHAT_BOOKING_ENDPOINT =
  process.env.N8N_CHAT_BOOKING_ENDPOINT?.trim() ||
  'https://parvj.sg-node8n.serverdoor.com/webhook/cohostal-chatbot-booking';

const REQUEST_TIMEOUT_MS = 60000;
const STATUS_CHECK_TIMEOUT_MS = 15000;
const POLL_INITIAL_MS = 1000;
const POLL_MAX_MS = 3000;
const PENDING_APPROVAL_TTL_MS = 2 * 60 * 60 * 1000;

const GENERIC_ERROR_MESSAGE =
  'Something went wrong while processing your request. Please contact the Cohostal team.';

const VALID_PROPERTIES: ReadonlySet<string> = new Set<PropertyOption>([
  'Unit A',
  'Unit B',
  'The Harbor Timber Loft',
  'Olive Terrace Garden Suite',
  'Mariners Point Townhouse',
  'Cedar Ridge Corner Suite',
  'Pacific Heights Study Flat',
  'Crescent Bay Overlook',
]);

const GUEST_TYPE_TO_N8N: Record<GuestType, string> = {
  'Business Traveler': 'Corporate',
  'Travel Nurse': 'Travel nurse',
  Relocation: 'Relocation',
  'Insurance Housing': 'Insurance',
  Family: 'Other',
  Other: 'Other',
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_ALLOWED_PATTERN = /^\+?[\d\s().-]{7,25}$/;

function isValidPhoneNumber(rawPhone: string): boolean {
  const trimmed = rawPhone.trim();
  if (!trimmed || !PHONE_ALLOWED_PATTERN.test(trimmed)) {
    return false;
  }
  const digits = trimmed.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

const VALID_CHAT_GUEST_TYPES: ReadonlySet<string> = new Set([
  'Travel nurse',
  'Corporate',
  'Insurance',
  'Relocation',
  'Other',
]);

interface PendingApprovalEntry {
  waitingUrl: string;
  submitted: QuoteRequestInput;
  createdAt: number;
}

const PENDING_APPROVALS_FILE = '/tmp/cohostal-pending-approvals.json';

function loadPendingApprovals(): Map<string, PendingApprovalEntry> {
  try {
    if (!fs.existsSync(PENDING_APPROVALS_FILE)) {
      return new Map();
    }
    const raw = fs.readFileSync(PENDING_APPROVALS_FILE, 'utf8');
    const entries = JSON.parse(raw) as Array<[string, PendingApprovalEntry]>;
    return new Map(Array.isArray(entries) ? entries : []);
  } catch {
    return new Map();
  }
}

function savePendingApprovals(map: Map<string, PendingApprovalEntry>) {
  try {
    fs.writeFileSync(
      PENDING_APPROVALS_FILE,
      JSON.stringify(Array.from(map.entries())),
      'utf8'
    );
  } catch {
    // Non-fatal if /tmp write fails
  }
}

const pendingApprovals = loadPendingApprovals();

function pruneExpiredApprovals() {
  const now = Date.now();
  let changed = false;
  for (const [id, entry] of pendingApprovals.entries()) {
    if (now - entry.createdAt > PENDING_APPROVAL_TTL_MS) {
      pendingApprovals.delete(id);
      changed = true;
    }
  }
  if (changed) {
    savePendingApprovals(pendingApprovals);
  }
}

async function fetchFinalWaitingPage(
  parsedUrl: URL,
  signature: string | null,
  submitted: QuoteRequestInput,
  signal: AbortSignal
): Promise<QuoteResult | null> {
  const pageRes = await fetch(parsedUrl.toString(), {
    method: 'GET',
    signal,
  });

  if (!pageRes.ok) {
    console.error('n8n form-waiting page fetch failed:', pageRes.status);
    return null;
  }

  const contentType = (pageRes.headers.get('content-type') ?? '').toLowerCase();
  if (contentType.includes('application/json')) {
    const jsonData: unknown = await pageRes.json();
    const record =
      jsonData && typeof jsonData === 'object'
        ? (jsonData as Record<string, unknown>)
        : null;
    if (record) {
      for (const key of ['formSubmittedText', 'text', 'output', 'message']) {
        const textVal = record[key];
        if (typeof textVal === 'string') {
          const fromText = parseN8nWaitingHtml(textVal, submitted);
          if (fromText) return fromText;
        }
      }
    }
    return normalizeQuoteJson(jsonData, submitted);
  }

  const htmlText = await pageRes.text();
  const parsedQuote = parseN8nWaitingHtml(htmlText, submitted);
  if (!parsedQuote) {
    console.warn(
      'Unable to parse n8n waiting HTML response (status/pricing missing). Snippet:',
      htmlText.slice(0, 400)
    );
  }

  if (signature) {
    const cleanupUrl = new URL(parsedUrl.toString());
    cleanupUrl.search = `?signature=${encodeURIComponent(signature)}`;
    fetch(cleanupUrl.toString(), {
      method: 'POST',
      body: '',
    }).catch(() => {});
  }

  return parsedQuote;
}

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new Error('Request aborted'));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new Error('Request aborted'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

type WaitingResolutionResult =
  | { ok: true; quote: QuoteResult; approvalRequestId?: string }
  | { ok: false; userMessage: string };

function getUpstreamErrorMessage(statusText: string): string {
  if (statusText === 'canceled') {
    return 'This quote request was canceled before completion. Please try submitting again or contact the Cohostal team.';
  }
  return 'Our automated quoting workflow could not complete the calculation for these stay details. Please verify your dates and property, try again, or contact the Cohostal team.';
}

async function resolveInitialWaitingExecution(
  formWaitingUrl: string,
  submitted: QuoteRequestInput,
  signal: AbortSignal
): Promise<WaitingResolutionResult> {
  const { parsedUrl, statusUrl, signature } =
    buildWaitingStatusUrl(formWaitingUrl);
  let intervalMs = POLL_INITIAL_MS;

  while (!signal.aborted) {
    const statusRes = await fetch(statusUrl.toString(), {
      method: 'GET',
      signal,
    });

    if (!statusRes.ok) {
      console.warn('n8n execution status check failed:', statusRes.status);
      return { ok: false, userMessage: GENERIC_ERROR_MESSAGE };
    }

    const statusText = (await statusRes.text()).trim().toLowerCase();

    if (statusText === 'form-waiting' || statusText === 'success') {
      const quote = await fetchFinalWaitingPage(
        parsedUrl,
        signature,
        submitted,
        signal
      );
      if (!quote || quote.status === 'Error') {
        return {
          ok: false,
          userMessage: getUpstreamErrorMessage('error'),
        };
      }
      return { ok: true, quote };
    }

    if (statusText === 'waiting') {
      await sleep(1500, signal);
      const confirmRes = await fetch(statusUrl.toString(), {
        method: 'GET',
        signal,
      });
      if (confirmRes.ok) {
        const confirmStatus = (await confirmRes.text()).trim().toLowerCase();
        if (
          confirmStatus === 'form-waiting' ||
          confirmStatus === 'success' ||
          confirmStatus === 'running'
        ) {
          continue;
        }
        if (confirmStatus === 'waiting') {
          pruneExpiredApprovals();
          const approvalRequestId = crypto.randomUUID();
          pendingApprovals.set(approvalRequestId, {
            waitingUrl: formWaitingUrl,
            submitted,
            createdAt: Date.now(),
          });
          savePendingApprovals(pendingApprovals);

          return {
            ok: true,
            approvalRequestId,
            quote: {
              guestName: submitted.fullName.trim(),
              guestEmail: submitted.email.trim(),
              guestPhone: submitted.phone.trim() || null,
              guestType:
                GUEST_TYPE_TO_N8N[submitted.guestType as GuestType] ??
                (submitted.guestType || null),
              property: submitted.property,
              checkInDate: submitted.checkInDate,
              checkOutDate: submitted.checkOutDate,
              totalNights: null,
              monthlyRate: null,
              estimatedTotal: null,
              cleaningFee: null,
              deposit: null,
              status: 'Pending Owner Approval',
              discountInfo: null,
              exceptionReason: null,
              processedAt: new Date().toISOString(),
            },
          };
        }
        if (
          confirmStatus === 'canceled' ||
          confirmStatus === 'crashed' ||
          confirmStatus === 'error' ||
          confirmStatus === 'null'
        ) {
          console.warn(
            'n8n execution terminated during confirmation with status:',
            confirmStatus
          );
          return {
            ok: false,
            userMessage: getUpstreamErrorMessage(confirmStatus),
          };
        }
      }
      return { ok: false, userMessage: GENERIC_ERROR_MESSAGE };
    }

    if (
      statusText === 'canceled' ||
      statusText === 'crashed' ||
      statusText === 'error' ||
      statusText === 'null'
    ) {
      console.warn('n8n execution terminated with status:', statusText);
      return {
        ok: false,
        userMessage: getUpstreamErrorMessage(statusText),
      };
    }

    await sleep(intervalMs, signal);
    intervalMs = Math.min(Math.round(intervalMs * 1.15), POLL_MAX_MS);
  }

  return { ok: false, userMessage: GENERIC_ERROR_MESSAGE };
}

function validateInput(body: unknown): QuoteRequestInput | null {
  if (!body || typeof body !== 'object') return null;
  const record = body as Record<string, unknown>;

  const property =
    typeof record.property === 'string' ? record.property.trim() : '';
  const checkInDate =
    typeof record.checkInDate === 'string' ? record.checkInDate.trim() : '';
  const checkOutDate =
    typeof record.checkOutDate === 'string' ? record.checkOutDate.trim() : '';
  const fullName =
    typeof record.fullName === 'string' ? record.fullName.trim() : '';
  const email = typeof record.email === 'string' ? record.email.trim() : '';
  const phone = typeof record.phone === 'string' ? record.phone.trim() : '';
  const guestType =
    typeof record.guestType === 'string' ? record.guestType.trim() : '';
  const propertyName =
    typeof record.propertyName === 'string'
      ? record.propertyName.trim().slice(0, 120)
      : '';
  const notes = typeof record.notes === 'string' ? record.notes.trim() : '';

  if (!VALID_PROPERTIES.has(property)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkOutDate)) return null;
  if (checkOutDate <= checkInDate) return null;
  if (fullName.length < 2) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  if (!isValidPhoneNumber(phone)) return null;
  if (!(guestType in GUEST_TYPE_TO_N8N)) return null;

  return {
    property: property as PropertyOption,
    propertyName: propertyName || undefined,
    checkInDate,
    checkOutDate,
    fullName,
    email,
    phone,
    guestType: guestType as GuestType,
    notes,
  };
}

function buildSubmittedConfirmationQuote(
  input: QuoteRequestInput
): QuoteResult {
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
    guestType:
      GUEST_TYPE_TO_N8N[input.guestType as GuestType] ??
      (input.guestType || null),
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

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.post('/api/quote', async (req, res) => {
    const input = validateInput(req.body);
    if (!input) {
      res.status(400).json({
        ok: false,
        userMessage: 'Please verify all required stay details and try again.',
      });
      return;
    }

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
        GUEST_TYPE_TO_N8N[input.guestType as GuestType] ?? 'Other'
      );
      formData.append('field-7', combinedNotes);

      const n8nRes = await fetch(N8N_ENDPOINT, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      if (!n8nRes.ok) {
        console.warn('n8n POST failed with status:', n8nRes.status);
        res.json({
          ok: false,
          userMessage: GENERIC_ERROR_MESSAGE,
        });
        return;
      }

      // Consume response body cleanly, then confirm email delivery immediately
      await n8nRes.text().catch(() => '');

      res.json({
        ok: true,
        quote: buildSubmittedConfirmationQuote(input),
      });
    } catch (error) {
      console.warn('Quote proxy error:', error);
      res.json({
        ok: false,
        userMessage: GENERIC_ERROR_MESSAGE,
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.get('/api/quote/status/:id', async (req, res) => {
    pruneExpiredApprovals();
    const entry = pendingApprovals.get(req.params.id);
    if (!entry) {
      res.status(404).json({
        state: 'error',
        userMessage: GENERIC_ERROR_MESSAGE,
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(
      () => controller.abort(),
      STATUS_CHECK_TIMEOUT_MS
    );

    try {
      const { parsedUrl, statusUrl, signature } = buildWaitingStatusUrl(
        entry.waitingUrl
      );

      const statusRes = await fetch(statusUrl.toString(), {
        method: 'GET',
        signal: controller.signal,
      });

      if (!statusRes.ok) {
        res.json({ state: 'pending' });
        return;
      }

      const statusText = (await statusRes.text()).trim().toLowerCase();

      if (statusText === 'waiting' || statusText === 'running') {
        res.json({ state: 'pending' });
        return;
      }

      if (statusText === 'form-waiting' || statusText === 'success') {
        const finalQuote = await fetchFinalWaitingPage(
          parsedUrl,
          signature,
          entry.submitted,
          controller.signal
        );

        pendingApprovals.delete(req.params.id);
        savePendingApprovals(pendingApprovals);

        if (!finalQuote || finalQuote.status === 'Error') {
          res.json({
            state: 'error',
            userMessage: GENERIC_ERROR_MESSAGE,
          });
          return;
        }

        res.json({
          state: 'resolved',
          quote: finalQuote,
        });
        return;
      }

      if (
        statusText === 'canceled' ||
        statusText === 'crashed' ||
        statusText === 'error' ||
        statusText === 'null'
      ) {
        pendingApprovals.delete(req.params.id);
        savePendingApprovals(pendingApprovals);
        res.json({
          state: 'error',
          userMessage: getUpstreamErrorMessage(statusText),
        });
        return;
      }

      res.json({ state: 'pending' });
    } catch (error) {
      console.warn('Approval status poll error:', error);
      res.json({ state: 'pending' });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.post('/api/chat', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
    const sessionId =
      body && typeof body.sessionId === 'string' ? body.sessionId.trim() : '';
    const chatInput =
      body && typeof body.chatInput === 'string' ? body.chatInput.trim() : '';

    if (
      !/^[A-Za-z0-9_-]{4,128}$/.test(sessionId) ||
      chatInput.length === 0 ||
      chatInput.length > 2000
    ) {
      res.status(400).json({
        ok: false,
        userMessage: 'Please enter a valid message before sending.',
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
    res.on('close', () => {
      if (!res.writableFinished) {
        controller.abort();
      }
    });

    try {
      const upstreamRes = await fetch(N8N_CHAT_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json, text/event-stream, text/plain',
        },
        body: JSON.stringify({
          action: 'sendMessage',
          sessionId,
          chatInput,
        }),
        signal: controller.signal,
      });

      if (!upstreamRes.ok) {
        res.status(502).json({
          ok: false,
          userMessage:
            'We are having trouble reaching Cohostal Guest Support right now. Please try again.',
        });
        return;
      }

      const contentType =
        upstreamRes.headers.get('content-type') ||
        'application/json; charset=utf-8';
      res.status(200);
      res.setHeader('Content-Type', contentType);
      res.setHeader('Cache-Control', 'no-cache, no-transform');

      if (!upstreamRes.body) {
        const text = await upstreamRes.text();
        res.send(text);
        return;
      }

      const reader = upstreamRes.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value && value.byteLength > 0) {
          res.write(value);
        }
      }
      res.end();
    } catch {
      if (!res.headersSent) {
        res.status(502).json({
          ok: false,
          userMessage:
            'We are having trouble reaching Cohostal Guest Support right now. Please try again.',
        });
      } else if (!res.writableEnded) {
        res.end();
      }
    } finally {
      clearTimeout(timeoutId);
    }
  });

  app.post('/api/chat-booking', async (req, res) => {
    const body = req.body as Record<string, unknown> | undefined;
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
      !VALID_CHAT_GUEST_TYPES.has(guestType)
    ) {
      res.status(400).json({
        success: false,
        message: 'Please review your stay details and try submitting again.',
      });
      return;
    }

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const upstreamRes = await fetch(N8N_CHAT_BOOKING_ENDPOINT, {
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
        res.json({
          success: false,
          message:
            'We could not process your rental request right now. Please try again in a moment.',
        });
        return;
      }

      const trimmedText = rawText.trim();
      if (!trimmedText) {
        res.json({
          success: true,
          status: 'Email Sent',
          emailConfirmation: true,
          message: 'We emailed you with all the details for your stay.',
        });
        return;
      }

      let parsed: unknown;
      try {
        parsed = JSON.parse(trimmedText);
      } catch {
        if (/workflow\s+was\s+started/i.test(trimmedText)) {
          res.json({
            success: true,
            status: 'Email Sent',
            emailConfirmation: true,
            message: 'We emailed you with all the details for your stay.',
          });
          return;
        }
        res.json({
          success: false,
          message:
            'We could not process your rental request right now. Please try again in a moment.',
        });
        return;
      }

      const normalized = Array.isArray(parsed) ? parsed[0] : parsed;
      if (!normalized || typeof normalized !== 'object') {
        res.json({
          success: false,
          message:
            'We could not process your rental request right now. Please try again in a moment.',
        });
        return;
      }

      const record = normalized as Record<string, unknown>;
      const msg = typeof record.message === 'string' ? record.message.trim() : '';
      const explicitFailure =
        record.success === false ||
        record.success === 'false' ||
        record.ok === false ||
        (typeof record.error === 'string' && record.error.trim().length > 0);

      if (!explicitFailure && /workflow\s+was\s+started/i.test(msg)) {
        res.json({
          ...record,
          success: true,
          status:
            typeof record.status === 'string' && record.status.trim()
              ? record.status
              : 'Email Sent',
          emailConfirmation: true,
          message: 'We emailed you with all the details for your stay.',
        });
        return;
      }

      res.json(normalized);
    } catch {
      res.json({
        success: false,
        message:
          'We could not process your rental request right now. Please try again in a moment.',
      });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexPath = path.join(distDir, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Not found');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Cohostal server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Cohostal server:', err);
  process.exit(1);
});
