import {
  GENERIC_SUBMISSION_ERROR_MESSAGE,
  N8N_FORM_FIELD_NAMES,
  N8N_GUEST_TYPE_MAP,
  N8N_INTEGRATION_CONFIG,
} from '../config/n8n';
import type {
  GuestType,
  QuoteApprovalPollResponse,
  QuoteRequestInput,
  QuoteResult,
  QuoteSubmissionResponse,
} from '../types/quote';
import {
  buildWaitingStatusUrl,
  normalizeQuoteJson,
  parseN8nWaitingHtml,
} from '../utils/n8nParser';

interface DirectPendingSession {
  waitingUrl: string;
  submitted: QuoteRequestInput;
}

const directPendingSessions = new Map<string, DirectPendingSession>();

function sleep(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = window.setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      window.clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

function buildN8nFormData(input: QuoteRequestInput): FormData {
  const formData = new FormData();
  const mappedGuestType =
    N8N_GUEST_TYPE_MAP[input.guestType as GuestType] ?? 'Other';

  formData.append(N8N_FORM_FIELD_NAMES.property, input.property);
  formData.append(N8N_FORM_FIELD_NAMES.checkInDate, input.checkInDate);
  formData.append(N8N_FORM_FIELD_NAMES.checkOutDate, input.checkOutDate);
  formData.append(N8N_FORM_FIELD_NAMES.fullName, input.fullName.trim());
  formData.append(N8N_FORM_FIELD_NAMES.email, input.email.trim());
  formData.append(N8N_FORM_FIELD_NAMES.guestType, mappedGuestType);
  formData.append(N8N_FORM_FIELD_NAMES.notes, input.notes.trim());

  return formData;
}

async function fetchDirectFinalPage(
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

async function resolveDirectWaitingExecution(
  formWaitingUrl: string,
  submitted: QuoteRequestInput,
  signal: AbortSignal
): Promise<{ quote: QuoteResult; approvalRequestId?: string } | null> {
  const { parsedUrl, statusUrl, signature } =
    buildWaitingStatusUrl(formWaitingUrl);
  let intervalMs: number = N8N_INTEGRATION_CONFIG.pollInitialIntervalMs;

  while (!signal.aborted) {
    const statusRes = await fetch(statusUrl.toString(), {
      method: 'GET',
      signal,
    });

    if (!statusRes.ok) {
      return null;
    }

    const statusText = (await statusRes.text()).trim().toLowerCase();

    if (statusText === 'form-waiting' || statusText === 'success') {
      const quote = await fetchDirectFinalPage(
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
          const directId = `direct:${crypto.randomUUID()}`;
          directPendingSessions.set(directId, {
            waitingUrl: formWaitingUrl,
            submitted,
          });
          return {
            approvalRequestId: directId,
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
      return null;
    }

    await sleep(intervalMs, signal);
    intervalMs = Math.min(
      Math.round(intervalMs * 1.15),
      N8N_INTEGRATION_CONFIG.pollMaxIntervalMs
    );
  }

  return null;
}

async function submitDirectToN8n(
  input: QuoteRequestInput,
  signal: AbortSignal
): Promise<QuoteSubmissionResponse> {
  const formData = buildN8nFormData(input);
  const response = await fetch(N8N_INTEGRATION_CONFIG.directEndpoint, {
    method: 'POST',
    body: formData,
    signal,
  });

  if (!response.ok) {
    return {
      ok: false,
      userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
    };
  }

  const contentType = (
    response.headers.get('content-type') ?? ''
  ).toLowerCase();

  if (contentType.includes('application/json')) {
    const rawData: unknown = await response.json();

    if (
      rawData &&
      typeof rawData === 'object' &&
      'formWaitingUrl' in rawData &&
      typeof (rawData as { formWaitingUrl?: unknown }).formWaitingUrl ===
        'string'
    ) {
      const waitingUrl = (rawData as { formWaitingUrl: string }).formWaitingUrl;
      const resolved = await resolveDirectWaitingExecution(
        waitingUrl,
        input,
        signal
      );

      if (!resolved || resolved.quote.status === 'Error') {
        return {
          ok: false,
          userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
        };
      }

      return {
        ok: true,
        quote: resolved.quote,
        approvalRequestId: resolved.approvalRequestId,
      };
    }

    const directQuote = normalizeQuoteJson(rawData);
    if (!directQuote || directQuote.status === 'Error') {
      return {
        ok: false,
        userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
      };
    }

    return {
      ok: true,
      quote: directQuote,
    };
  }

  if (contentType.includes('text/html')) {
    const htmlText = await response.text();
    const parsedQuote = parseN8nWaitingHtml(htmlText, input);
    if (!parsedQuote || parsedQuote.status === 'Error') {
      return {
        ok: false,
        userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
      };
    }
    return {
      ok: true,
      quote: parsedQuote,
    };
  }

  return {
    ok: false,
    userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
  };
}

export async function submitQuoteRequest(
  input: QuoteRequestInput
): Promise<QuoteSubmissionResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    N8N_INTEGRATION_CONFIG.requestTimeoutMs
  );

  try {
    const payload = {
      property: input.property,
      checkInDate: input.checkInDate,
      checkOutDate: input.checkOutDate,
      fullName: input.fullName.trim(),
      email: input.email.trim(),
      guestType: input.guestType,
      notes: input.notes.trim(),
    };

    let shouldFallbackToDirect = false;

    try {
      const response = await fetch(N8N_INTEGRATION_CONFIG.apiEndpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const contentType = (
        response.headers.get('content-type') ?? ''
      ).toLowerCase();

      // Static hosts (e.g. Netlify) return 404/405 or fallback index.html for /api/quote
      if (
        response.status === 404 ||
        response.status === 405 ||
        !contentType.includes('application/json')
      ) {
        shouldFallbackToDirect = true;
      } else {
        const data = (await response.json()) as Partial<QuoteSubmissionResponse>;

        if (response.ok && data.ok === true && data.quote) {
          return {
            ok: true,
            quote: data.quote,
            approvalRequestId:
              typeof data.approvalRequestId === 'string'
                ? data.approvalRequestId
                : undefined,
          };
        }

        return {
          ok: false,
          userMessage:
            data.ok === false && typeof data.userMessage === 'string'
              ? data.userMessage
              : GENERIC_SUBMISSION_ERROR_MESSAGE,
        };
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      shouldFallbackToDirect = true;
    }

    if (shouldFallbackToDirect) {
      return await submitDirectToN8n(input, controller.signal);
    }

    return {
      ok: false,
      userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
    };
  } catch {
    return {
      ok: false,
      userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function pollQuoteApprovalStatus(
  approvalRequestId: string,
  signal?: AbortSignal
): Promise<QuoteApprovalPollResponse> {
  if (approvalRequestId.startsWith('direct:')) {
    const session = directPendingSessions.get(approvalRequestId);
    if (!session) {
      return {
        state: 'error',
        userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
      };
    }

    const effectiveSignal = signal ?? new AbortController().signal;

    try {
      const { parsedUrl, statusUrl, signature } = buildWaitingStatusUrl(
        session.waitingUrl
      );

      const statusRes = await fetch(statusUrl.toString(), {
        method: 'GET',
        signal: effectiveSignal,
      });

      if (!statusRes.ok) {
        return { state: 'pending' };
      }

      const statusText = (await statusRes.text()).trim().toLowerCase();

      if (statusText === 'waiting' || statusText === 'running') {
        return { state: 'pending' };
      }

      if (statusText === 'form-waiting' || statusText === 'success') {
        const finalQuote = await fetchDirectFinalPage(
          parsedUrl,
          signature,
          session.submitted,
          effectiveSignal
        );

        directPendingSessions.delete(approvalRequestId);

        if (!finalQuote || finalQuote.status === 'Error') {
          return {
            state: 'error',
            userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
          };
        }

        return {
          state: 'resolved',
          quote: finalQuote,
        };
      }

      if (
        statusText === 'canceled' ||
        statusText === 'crashed' ||
        statusText === 'error' ||
        statusText === 'null'
      ) {
        directPendingSessions.delete(approvalRequestId);
        return {
          state: 'error',
          userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
        };
      }

      return { state: 'pending' };
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        throw err;
      }
      return { state: 'pending' };
    }
  }

  try {
    const response = await fetch(
      `/api/quote/status/${encodeURIComponent(approvalRequestId)}`,
      {
        method: 'GET',
        headers: {
          Accept: 'application/json',
        },
        signal,
      }
    );

    const contentType = (
      response.headers.get('content-type') ?? ''
    ).toLowerCase();

    if (!contentType.includes('application/json')) {
      return { state: 'pending' };
    }

    const data = (await response.json()) as Partial<QuoteApprovalPollResponse>;

    if (data.state === 'resolved' && data.quote) {
      return {
        state: 'resolved',
        quote: data.quote,
      };
    }

    if (data.state === 'error') {
      return {
        state: 'error',
        userMessage:
          typeof data.userMessage === 'string'
            ? data.userMessage
            : GENERIC_SUBMISSION_ERROR_MESSAGE,
      };
    }

    return { state: 'pending' };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    return { state: 'pending' };
  }
}
