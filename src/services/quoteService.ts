import {
  GENERIC_SUBMISSION_ERROR_MESSAGE,
  N8N_INTEGRATION_CONFIG,
} from '../config/n8n';
import type {
  QuoteApprovalPollResponse,
  QuoteRequestInput,
  QuoteSubmissionResponse,
} from '../types/quote';

export async function submitQuoteRequest(
  input: QuoteRequestInput
): Promise<QuoteSubmissionResponse> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(
    () => controller.abort(),
    N8N_INTEGRATION_CONFIG.requestTimeoutMs
  );

  try {
    const response = await fetch('/api/quote', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        property: input.property,
        checkInDate: input.checkInDate,
        checkOutDate: input.checkOutDate,
        fullName: input.fullName.trim(),
        email: input.email.trim(),
        guestType: input.guestType,
        notes: input.notes.trim(),
      }),
      signal: controller.signal,
    });

    const contentType = (
      response.headers.get('content-type') ?? ''
    ).toLowerCase();

    if (!contentType.includes('application/json')) {
      return {
        ok: false,
        userMessage: GENERIC_SUBMISSION_ERROR_MESSAGE,
      };
    }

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
    // Keep pending on transient network hiccups so polling recovers cleanly
    return { state: 'pending' };
  }
}
