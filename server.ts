import 'dotenv/config';
import crypto from 'node:crypto';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createServer as createViteServer } from 'vite';
import type {
  GuestType,
  PropertyOption,
  QuoteRequestInput,
  QuoteResult,
  QuoteStatus,
} from './src/types/quote';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT =
  Number(process.env.PORT) || Number(process.env.DEFAULT_APP_PORT) || 3000;
const N8N_ENDPOINT =
  process.env.N8N_QUOTE_ENDPOINT?.trim() ||
  'https://parvj.sg-node8n.serverdoor.com/form/65f620a2-ee26-4a8c-9c68-9cd9b53bc040';

const REQUEST_TIMEOUT_MS = 60000;
const STATUS_CHECK_TIMEOUT_MS = 15000;
const POLL_INITIAL_MS = 1000;
const POLL_MAX_MS = 3000;
const PENDING_APPROVAL_TTL_MS = 2 * 60 * 60 * 1000; // 2 hours

const GENERIC_ERROR_MESSAGE =
  'Something went wrong while processing your request. Please contact the Cohostal team.';

const VALID_PROPERTIES: ReadonlySet<string> = new Set<PropertyOption>([
  'Unit A',
  'Unit B',
]);

const GUEST_TYPE_TO_N8N: Record<GuestType, string> = {
  'Business Traveler': 'Corporate',
  Relocation: 'Relocation',
  'Insurance Housing': 'Insurance',
  Family: 'Other',
  Other: 'Other',
};

const VALID_STATUSES: ReadonlySet<QuoteStatus> = new Set([
  'Ready to Send',
  'Pending Owner Approval',
  'Rejected',
  'Error',
]);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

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

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–');
}

function stripHtmlTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, ''));
}

function parseFiniteNumber(value: unknown): number | null {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const cleaned = value.replace(/[$,\s]/g, '');
    if (cleaned.length === 0) return null;
    const match = /-?\d+(?:\.\d+)?/.exec(cleaned);
    if (!match) return null;
    const num = Number(match[0]);
    return Number.isFinite(num) ? num : null;
  }
  return null;
}

function parseNonEmptyString(value: unknown): string | null {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return null;
}

function normalizeStatus(value: unknown): QuoteStatus | null {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (VALID_STATUSES.has(trimmed as QuoteStatus)) {
    return trimmed as QuoteStatus;
  }
  const normalized = trimmed.toLowerCase();
  if (
    normalized === 'rejected' ||
    normalized.includes('not approved') ||
    normalized.includes('rejected') ||
    normalized.includes('declined') ||
    normalized.includes('denied')
  ) {
    return 'Rejected';
  }
  if (
    normalized === 'pending owner approval' ||
    normalized === 'pending_owner_approval' ||
    normalized.includes('pending owner approval') ||
    normalized.includes('pending approval') ||
    normalized === 'pending'
  ) {
    return 'Pending Owner Approval';
  }
  if (
    normalized === 'ready to send' ||
    normalized === 'ready_to_send' ||
    normalized.includes('ready to send') ||
    normalized.includes('approved')
  ) {
    return 'Ready to Send';
  }
  if (normalized === 'error' || normalized.includes('error')) {
    return 'Error';
  }
  return null;
}

function normalizeQuoteJson(raw: unknown): QuoteResult | null {
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }
  const record = candidate as Record<string, unknown>;
  const data =
    record.quote && typeof record.quote === 'object'
      ? (record.quote as Record<string, unknown>)
      : record;

  const status = normalizeStatus(
    data.status ?? data.quoteStatus ?? data.quote_status
  );
  if (!status) {
    return null;
  }

  if (status === 'Error') {
    return {
      guestName: parseNonEmptyString(data.guestName ?? data.guest_name) ?? '',
      property: parseNonEmptyString(data.property) ?? '',
      checkInDate:
        parseNonEmptyString(data.checkInDate ?? data.check_in_date) ?? '',
      checkOutDate:
        parseNonEmptyString(data.checkOutDate ?? data.check_out_date) ?? '',
      totalNights:
        parseFiniteNumber(data.totalNights ?? data.total_nights) ?? null,
      monthlyRate:
        parseFiniteNumber(data.monthlyRate ?? data.monthly_rate) ?? null,
      estimatedTotal:
        parseFiniteNumber(data.estimatedTotal ?? data.estimated_total) ?? null,
      cleaningFee:
        parseFiniteNumber(data.cleaningFee ?? data.cleaning_fee) ?? null,
      deposit: parseFiniteNumber(data.deposit) ?? null,
      status: 'Error',
      discountInfo: parseNonEmptyString(
        data.discountInfo ?? data.discount_info
      ),
    };
  }

  const guestName = parseNonEmptyString(data.guestName ?? data.guest_name);
  const property = parseNonEmptyString(data.property);
  const checkInDate = parseNonEmptyString(
    data.checkInDate ?? data.check_in_date
  );
  const checkOutDate = parseNonEmptyString(
    data.checkOutDate ?? data.check_out_date
  );
  const totalNights = parseFiniteNumber(data.totalNights ?? data.total_nights);
  const monthlyRate = parseFiniteNumber(data.monthlyRate ?? data.monthly_rate);
  const estimatedTotal = parseFiniteNumber(
    data.estimatedTotal ?? data.estimated_total
  );
  const cleaningFee = parseFiniteNumber(data.cleaningFee ?? data.cleaning_fee);
  const deposit = parseFiniteNumber(data.deposit);

  if (!guestName || !property || !checkInDate || !checkOutDate) {
    return null;
  }

  if (
    status === 'Ready to Send' &&
    (totalNights === null ||
      monthlyRate === null ||
      estimatedTotal === null ||
      cleaningFee === null ||
      deposit === null)
  ) {
    return null;
  }

  return {
    guestName,
    property,
    checkInDate,
    checkOutDate,
    totalNights,
    monthlyRate,
    estimatedTotal,
    cleaningFee,
    deposit,
    status,
    discountInfo: parseNonEmptyString(
      data.discountInfo ?? data.discount_info ?? data.discount
    ),
  };
}

function parseN8nWaitingHtml(
  html: string,
  submitted: QuoteRequestInput
): QuoteResult | null {
  const labeledValues = new Map<string, string>();

  // Parse <p><b>Label:</b> Value</p> pairs
  const pMatches = html.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/gi);
  for (const match of pMatches) {
    const inner = match[1];
    const boldMatch = /<(?:b|strong)\b[^>]*>([\s\S]*?)<\/(?:b|strong)>/i.exec(
      inner
    );
    if (!boldMatch) continue;
    const label = stripHtmlTags(boldMatch[1])
      .replace(/:$/, '')
      .trim()
      .toLowerCase();
    const afterBold = inner.slice(boldMatch.index + boldMatch[0].length);
    const value = stripHtmlTags(afterBold).replace(/^:\s*/, '').trim();
    if (label && value) {
      labeledValues.set(label, value);
    }
  }

  // Parse <pre>...</pre> key: value lines
  const preMatch = /<pre\b[^>]*>([\s\S]*?)<\/pre>/i.exec(html);
  if (preMatch) {
    const preText = stripHtmlTags(preMatch[1]);
    for (const line of preText.split(/\r?\n/)) {
      const idx = line.indexOf(':');
      if (idx > 0) {
        const key = line.slice(0, idx).trim().toLowerCase();
        const val = line.slice(idx + 1).trim();
        if (key && val && !labeledValues.has(key)) {
          labeledValues.set(key, val);
        }
      }
    }
  }

  const status = normalizeStatus(
    labeledValues.get('status') ?? labeledValues.get('quote status')
  );
  if (!status) {
    return null;
  }

  if (status === 'Error') {
    return {
      guestName: submitted.fullName.trim(),
      property: submitted.property,
      checkInDate: submitted.checkInDate,
      checkOutDate: submitted.checkOutDate,
      totalNights: null,
      monthlyRate: null,
      estimatedTotal: null,
      cleaningFee: null,
      deposit: null,
      status: 'Error',
      discountInfo: null,
    };
  }

  const monthlyRate = parseFiniteNumber(labeledValues.get('monthly rate'));
  const estimatedTotal = parseFiniteNumber(
    labeledValues.get('total') ?? labeledValues.get('estimated total')
  );
  const cleaningFee = parseFiniteNumber(labeledValues.get('cleaning fee'));
  const deposit = parseFiniteNumber(labeledValues.get('deposit'));
  const totalNights = parseFiniteNumber(
    labeledValues.get('length of stay') ?? labeledValues.get('total nights')
  );

  if (
    status === 'Ready to Send' &&
    (monthlyRate === null ||
      estimatedTotal === null ||
      cleaningFee === null ||
      deposit === null)
  ) {
    return null;
  }

  return {
    guestName: submitted.fullName.trim(),
    property: submitted.property,
    checkInDate:
      parseNonEmptyString(labeledValues.get('check-in')) ??
      submitted.checkInDate,
    checkOutDate:
      parseNonEmptyString(labeledValues.get('check-out')) ??
      submitted.checkOutDate,
    totalNights,
    monthlyRate,
    estimatedTotal,
    cleaningFee,
    deposit,
    status,
    discountInfo: parseNonEmptyString(
      labeledValues.get('discount') ??
        labeledValues.get('discount applied') ??
        labeledValues.get('discount information')
    ),
  };
}

function buildStatusUrl(formWaitingUrl: string): {
  parsedUrl: URL;
  statusUrl: URL;
  signature: string | null;
} {
  const parsedUrl = new URL(formWaitingUrl);
  const signature = parsedUrl.searchParams.get('signature');
  const statusUrl = new URL(parsedUrl.toString());
  statusUrl.pathname = `${parsedUrl.pathname.replace(/\/$/, '')}/n8n-execution-status`;
  if (signature) {
    statusUrl.searchParams.set('signature', signature);
  }
  return { parsedUrl, statusUrl, signature };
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
    if (record && typeof record.formSubmittedText === 'string') {
      const fromText = parseN8nWaitingHtml(record.formSubmittedText, submitted);
      if (fromText) return fromText;
    }
    return normalizeQuoteJson(jsonData);
  }

  const htmlText = await pageRes.text();
  const parsedQuote = parseN8nWaitingHtml(htmlText, submitted);
  if (!parsedQuote) {
    console.error(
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

async function resolveInitialWaitingExecution(
  formWaitingUrl: string,
  submitted: QuoteRequestInput,
  signal: AbortSignal
): Promise<{ quote: QuoteResult; approvalRequestId?: string } | null> {
  const { parsedUrl, statusUrl, signature } = buildStatusUrl(formWaitingUrl);
  let intervalMs = POLL_INITIAL_MS;

  while (!signal.aborted) {
    const statusRes = await fetch(statusUrl.toString(), {
      method: 'GET',
      signal,
    });

    if (!statusRes.ok) {
      console.error('n8n execution status check failed:', statusRes.status);
      return null;
    }

    const statusText = (await statusRes.text()).trim().toLowerCase();

    if (statusText === 'form-waiting' || statusText === 'success') {
      const quote = await fetchFinalWaitingPage(
        parsedUrl,
        signature,
        submitted,
        signal
      );
      return quote ? { quote } : null;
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
            approvalRequestId,
            quote: {
              guestName: submitted.fullName.trim(),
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
            },
          };
        }
      }
      return null;
    }

    if (
      statusText === 'canceled' ||
      statusText === 'crashed' ||
      statusText === 'error' ||
      statusText === 'null'
    ) {
      console.error('n8n execution terminated with status:', statusText);
      return null;
    }

    await sleep(intervalMs, signal);
    intervalMs = Math.min(Math.round(intervalMs * 1.15), POLL_MAX_MS);
  }

  return null;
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
  const guestType =
    typeof record.guestType === 'string' ? record.guestType.trim() : '';
  const notes = typeof record.notes === 'string' ? record.notes.trim() : '';

  if (!VALID_PROPERTIES.has(property)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkInDate)) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(checkOutDate)) return null;
  if (checkOutDate <= checkInDate) return null;
  if (fullName.length < 2) return null;
  if (!EMAIL_PATTERN.test(email)) return null;
  if (!(guestType in GUEST_TYPE_TO_N8N)) return null;

  return {
    property: property as PropertyOption,
    checkInDate,
    checkOutDate,
    fullName,
    email,
    guestType: guestType as GuestType,
    notes,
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
      const formData = new FormData();
      formData.append('field-0', input.property);
      formData.append('field-1', input.checkInDate);
      formData.append('field-2', input.checkOutDate);
      formData.append('field-3', input.fullName);
      formData.append('field-4', input.email);
      formData.append(
        'field-5',
        GUEST_TYPE_TO_N8N[input.guestType as GuestType] ?? 'Other'
      );
      formData.append('field-6', input.notes);

      const n8nRes = await fetch(N8N_ENDPOINT, {
        method: 'POST',
        body: formData,
        signal: controller.signal,
      });

      if (!n8nRes.ok) {
        console.error('n8n POST failed with status:', n8nRes.status);
        res.status(502).json({
          ok: false,
          userMessage: GENERIC_ERROR_MESSAGE,
        });
        return;
      }

      const contentType = (
        n8nRes.headers.get('content-type') ?? ''
      ).toLowerCase();

      if (contentType.includes('application/json')) {
        const rawData: unknown = await n8nRes.json();

        if (
          rawData &&
          typeof rawData === 'object' &&
          'formWaitingUrl' in rawData &&
          typeof (rawData as { formWaitingUrl?: unknown }).formWaitingUrl ===
            'string'
        ) {
          const waitingUrl = (rawData as { formWaitingUrl: string })
            .formWaitingUrl;
          const resolved = await resolveInitialWaitingExecution(
            waitingUrl,
            input,
            controller.signal
          );

          if (!resolved || resolved.quote.status === 'Error') {
            res.status(502).json({
              ok: false,
              userMessage: GENERIC_ERROR_MESSAGE,
            });
            return;
          }

          res.json({
            ok: true,
            quote: resolved.quote,
            approvalRequestId: resolved.approvalRequestId,
          });
          return;
        }

        const directQuote = normalizeQuoteJson(rawData);
        if (!directQuote || directQuote.status === 'Error') {
          res.status(502).json({
            ok: false,
            userMessage: GENERIC_ERROR_MESSAGE,
          });
          return;
        }

        res.json({ ok: true, quote: directQuote });
        return;
      }

      if (contentType.includes('text/html')) {
        const htmlText = await n8nRes.text();
        const parsedQuote = parseN8nWaitingHtml(htmlText, input);
        if (!parsedQuote || parsedQuote.status === 'Error') {
          res.status(502).json({
            ok: false,
            userMessage: GENERIC_ERROR_MESSAGE,
          });
          return;
        }
        res.json({ ok: true, quote: parsedQuote });
        return;
      }

      res.status(502).json({
        ok: false,
        userMessage: GENERIC_ERROR_MESSAGE,
      });
    } catch (error) {
      console.error('Quote proxy error:', error);
      res.status(502).json({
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
      const { parsedUrl, statusUrl, signature } = buildStatusUrl(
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
          userMessage: GENERIC_ERROR_MESSAGE,
        });
        return;
      }

      res.json({ state: 'pending' });
    } catch (error) {
      console.error('Approval status poll error:', error);
      res.json({ state: 'pending' });
    } finally {
      clearTimeout(timeoutId);
    }
  });

  if (process.env.NODE_ENV !== 'production') {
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
