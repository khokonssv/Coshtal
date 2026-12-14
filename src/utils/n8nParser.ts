import type { QuoteRequestInput, QuoteResult, QuoteStatus } from '../types/quote.ts';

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
  return decodeHtmlEntities(
    html
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/(?:p|div|li|tr|h[1-6])>/gi, '\n')
      .replace(/<[^>]*>/g, '')
  );
}

function computeNights(checkIn: string, checkOut: string): number | null {
  const start = Date.parse(`${checkIn}T00:00:00Z`);
  const end = Date.parse(`${checkOut}T00:00:00Z`);
  if (!Number.isFinite(start) || !Number.isFinite(end) || end <= start) {
    return null;
  }
  return Math.round((end - start) / (1000 * 60 * 60 * 24));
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

function parseOptionalNoteField(value: unknown): string | null {
  const str = parseNonEmptyString(value);
  if (!str) return null;
  const lower = str.toLowerCase();
  if (
    lower === 'none' ||
    lower === 'null' ||
    lower === 'undefined' ||
    lower === 'n/a' ||
    lower === '-'
  ) {
    return null;
  }
  return str;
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
    normalized.includes('automatically processed') ||
    normalized.includes('approved')
  ) {
    return 'Ready to Send';
  }
  if (normalized === 'error' || normalized.includes('error')) {
    return 'Error';
  }
  return null;
}

export function normalizeQuoteJson(
  raw: unknown,
  submitted?: QuoteRequestInput
): QuoteResult | null {
  if (typeof raw === 'string' && submitted) {
    return parseN8nWaitingHtml(raw, submitted);
  }
  if (!raw || typeof raw !== 'object') {
    return null;
  }
  const candidate = Array.isArray(raw) ? raw[0] : raw;
  if (!candidate || typeof candidate !== 'object') {
    return null;
  }
  const record = candidate as Record<string, unknown>;

  for (const textKey of ['formSubmittedText', 'text', 'output', 'message']) {
    const val = record[textKey];
    if (typeof val === 'string' && submitted) {
      const parsedFromText = parseN8nWaitingHtml(val, submitted);
      if (parsedFromText) return parsedFromText;
    }
  }

  const data =
    record.quote && typeof record.quote === 'object'
      ? (record.quote as Record<string, unknown>)
      : record;

  const monthlyRate = parseFiniteNumber(data.monthlyRate ?? data.monthly_rate);
  const estimatedTotal = parseFiniteNumber(
    data.estimatedTotal ?? data.total ?? data.estimated_total
  );
  const cleaningFee = parseFiniteNumber(data.cleaningFee ?? data.cleaning_fee);
  const deposit = parseFiniteNumber(data.deposit);
  const exceptionReason = parseOptionalNoteField(
    data.exceptionReason ?? data.exception
  );

  let status = normalizeStatus(
    data.status ?? data.quoteStatus ?? data.quote_status
  );
  if (!status) {
    if (monthlyRate !== null && estimatedTotal !== null) {
      status = 'Ready to Send';
    } else if (exceptionReason) {
      status = 'Pending Owner Approval';
    } else {
      return null;
    }
  }

  if (status === 'Error') {
    return {
      guestName:
        parseNonEmptyString(
          data.guestName ?? data.prospectName ?? data.guest_name
        ) ??
        submitted?.fullName.trim() ??
        '',
      guestEmail:
        parseNonEmptyString(
          data.guestEmail ?? data.prospectEmail ?? data.email
        ) ??
        submitted?.email.trim() ??
        null,
      guestPhone:
        parseNonEmptyString(
          data.guestPhone ?? data.prospectPhone ?? data.phone ?? data.phoneNumber
        ) ??
        (submitted?.phone?.trim() || null),
      guestType:
        parseNonEmptyString(data.guestType ?? data.guest_type) ??
        (submitted?.guestType || null),
      property:
        parseNonEmptyString(data.property) ??
        submitted?.propertyName?.trim() ??
        submitted?.property ??
        '',
      checkInDate:
        parseNonEmptyString(
          data.checkInDate ?? data.checkIn ?? data.check_in_date
        ) ??
        submitted?.checkInDate ??
        '',
      checkOutDate:
        parseNonEmptyString(
          data.checkOutDate ?? data.checkOut ?? data.check_out_date
        ) ??
        submitted?.checkOutDate ??
        '',
      totalNights:
        parseFiniteNumber(
          data.totalNights ?? data.nights ?? data.total_nights
        ) ?? null,
      monthlyRate: monthlyRate ?? null,
      estimatedTotal: estimatedTotal ?? null,
      cleaningFee: cleaningFee ?? null,
      deposit: deposit ?? null,
      status: 'Error',
      discountInfo: parseOptionalNoteField(
        data.discountInfo ??
          data.discountsApplied ??
          data.discount_info ??
          data.discount
      ),
      exceptionReason,
      processedAt: parseNonEmptyString(data.processedAt ?? data.processed_at),
    };
  }

  const guestName =
    parseNonEmptyString(
      data.guestName ?? data.prospectName ?? data.guest_name
    ) ?? submitted?.fullName.trim();
  const property =
    parseNonEmptyString(data.property) ??
    submitted?.propertyName?.trim() ??
    submitted?.property;
  const checkInDate =
    parseNonEmptyString(
      data.checkInDate ?? data.checkIn ?? data.check_in_date
    ) ?? submitted?.checkInDate;
  const checkOutDate =
    parseNonEmptyString(
      data.checkOutDate ?? data.checkOut ?? data.check_out_date
    ) ?? submitted?.checkOutDate;
  const totalNights =
    parseFiniteNumber(
      data.totalNights ?? data.nights ?? data.total_nights
    ) ??
    (checkInDate && checkOutDate
      ? computeNights(checkInDate, checkOutDate)
      : null);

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
    guestEmail:
      parseNonEmptyString(
        data.guestEmail ?? data.prospectEmail ?? data.email
      ) ??
      submitted?.email.trim() ??
      null,
    guestPhone:
      parseNonEmptyString(
        data.guestPhone ?? data.prospectPhone ?? data.phone ?? data.phoneNumber
      ) ??
      (submitted?.phone?.trim() || null),
    guestType:
      parseNonEmptyString(data.guestType ?? data.guest_type) ??
      (submitted?.guestType || null),
    property,
    checkInDate,
    checkOutDate,
    totalNights,
    monthlyRate,
    estimatedTotal,
    cleaningFee,
    deposit,
    status,
    discountInfo: parseOptionalNoteField(
      data.discountInfo ??
        data.discountsApplied ??
        data.discount_info ??
        data.discount
    ),
    exceptionReason,
    processedAt:
      parseNonEmptyString(data.processedAt ?? data.processed_at) ??
      new Date().toISOString(),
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

  const plainText = stripHtmlTags(html);
  for (const rawLine of plainText.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line) continue;
    const idx = line.indexOf(':');
    if (idx > 0 && idx < 40) {
      const key = line.slice(0, idx).trim().toLowerCase();
      const val = line.slice(idx + 1).trim();
      if (key && val && !labeledValues.has(key)) {
        labeledValues.set(key, val);
      }
    }
  }

  const monthlyRate = parseFiniteNumber(labeledValues.get('monthly rate'));
  const estimatedTotal = parseFiniteNumber(
    labeledValues.get('total') ?? labeledValues.get('estimated total')
  );
  const cleaningFee = parseFiniteNumber(labeledValues.get('cleaning fee'));
  const deposit = parseFiniteNumber(labeledValues.get('deposit'));
  const exceptionReason = parseOptionalNoteField(
    labeledValues.get('exception') ?? labeledValues.get('exception reason')
  );

  const hasAutoProcessedHeader =
    /COHOSTAL\s+NEW\s+RENTAL\s+QUOTE/i.test(plainText) ||
    /AUTOMATICALLY\s+PROCESSED/i.test(plainText);

  let status = normalizeStatus(
    labeledValues.get('status') ?? labeledValues.get('quote status')
  );

  if (!status) {
    if (
      hasAutoProcessedHeader ||
      (monthlyRate !== null && estimatedTotal !== null)
    ) {
      status = 'Ready to Send';
    } else {
      return null;
    }
  }

  const checkInDate =
    parseNonEmptyString(labeledValues.get('check-in')) ?? submitted.checkInDate;
  const checkOutDate =
    parseNonEmptyString(labeledValues.get('check-out')) ??
    submitted.checkOutDate;
  const totalNights =
    parseFiniteNumber(
      labeledValues.get('nights') ??
        labeledValues.get('length of stay') ??
        labeledValues.get('total nights')
    ) ?? computeNights(checkInDate, checkOutDate);

  const guestName =
    parseNonEmptyString(
      labeledValues.get('prospect') ?? labeledValues.get('guest name')
    ) ??
    submitted.fullName?.trim() ??
    '';
  const guestEmail =
    parseNonEmptyString(
      labeledValues.get('email') ?? labeledValues.get('prospect email')
    ) ??
    (submitted.email?.trim() || null);
  const guestPhone =
    parseNonEmptyString(
      labeledValues.get('phone') ??
        labeledValues.get('phone number') ??
        labeledValues.get('prospect phone')
    ) ??
    (submitted.phone?.trim() || null);
  const guestType =
    parseNonEmptyString(labeledValues.get('guest type')) ??
    (submitted.guestType || null);
  const propertyLabel =
    parseNonEmptyString(labeledValues.get('property')) ??
    submitted.propertyName?.trim() ??
    submitted.property;
  const processedAt =
    parseNonEmptyString(labeledValues.get('processed at')) ??
    new Date().toISOString();

  if (status === 'Error') {
    return {
      guestName,
      guestEmail,
      guestPhone,
      guestType,
      property: propertyLabel,
      checkInDate,
      checkOutDate,
      totalNights,
      monthlyRate: null,
      estimatedTotal: null,
      cleaningFee: null,
      deposit: null,
      status: 'Error',
      discountInfo: null,
      exceptionReason,
      processedAt,
    };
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
    guestEmail,
    guestPhone,
    guestType,
    property: propertyLabel,
    checkInDate,
    checkOutDate,
    totalNights,
    monthlyRate,
    estimatedTotal,
    cleaningFee,
    deposit,
    status,
    discountInfo: parseOptionalNoteField(
      labeledValues.get('discounts') ??
        labeledValues.get('discount') ??
        labeledValues.get('discount applied') ??
        labeledValues.get('discount information')
    ),
    exceptionReason,
    processedAt,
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
