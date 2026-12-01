import type { QuoteRequestInput, QuoteResult, QuoteStatus } from '../types/quote';

const VALID_STATUSES: ReadonlySet<QuoteStatus> = new Set([
  'Ready to Send',
  'Pending Owner Approval',
  'Rejected',
  'Error',
]);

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

export function parseFiniteNumber(value: unknown): number | null {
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

export function parseNonEmptyString(value: unknown): string | null {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value.trim();
  }
  return null;
}

export function normalizeStatus(value: unknown): QuoteStatus | null {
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

export function normalizeQuoteJson(raw: unknown): QuoteResult | null {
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
    (monthlyRate === null ||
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

export function parseN8nWaitingHtml(
  html: string,
  submitted: QuoteRequestInput
): QuoteResult | null {
  const labeledValues = new Map<string, string>();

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

export function buildWaitingStatusUrl(formWaitingUrl: string): {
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
