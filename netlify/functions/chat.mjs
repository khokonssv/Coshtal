const DEFAULT_N8N_CHAT_ENDPOINT =
  'https://parvj.sg-node8n.serverdoor.com/webhook/6a273955-887c-4561-b2b0-2875c2e95c8b/chat';

const REQUEST_TIMEOUT_MS = 25000;

const GENERIC_CHAT_ERROR =
  'We are having trouble reaching Cohostal Guest Support right now. Please try again.';

const JSON_HEADERS = {
  'Content-Type': 'application/json; charset=utf-8',
  'Cache-Control': 'no-cache, no-store',
};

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
    return {
      statusCode: 405,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, userMessage: 'Method not allowed.' }),
    };
  }

  let parsedBody;
  try {
    parsedBody = JSON.parse(decodeBody(event));
  } catch {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        userMessage: 'Please enter a valid message before sending.',
      }),
    };
  }

  const sessionId =
    parsedBody && typeof parsedBody.sessionId === 'string'
      ? parsedBody.sessionId.trim()
      : '';
  const chatInput =
    parsedBody && typeof parsedBody.chatInput === 'string'
      ? parsedBody.chatInput.trim()
      : '';

  if (
    !/^[A-Za-z0-9_-]{4,128}$/.test(sessionId) ||
    chatInput.length === 0 ||
    chatInput.length > 2000
  ) {
    return {
      statusCode: 400,
      headers: JSON_HEADERS,
      body: JSON.stringify({
        ok: false,
        userMessage: 'Please enter a valid message before sending.',
      }),
    };
  }

  const envEndpoint = globalThis.process?.env?.N8N_CHAT_ENDPOINT?.trim();
  const endpoint =
    envEndpoint && envEndpoint.startsWith('https://')
      ? envEndpoint
      : DEFAULT_N8N_CHAT_ENDPOINT;

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(endpoint, {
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
      console.warn('Netlify chat proxy upstream error:', upstreamRes.status);
      return {
        statusCode: 502,
        headers: JSON_HEADERS,
        body: JSON.stringify({ ok: false, userMessage: GENERIC_CHAT_ERROR }),
      };
    }

    const bodyText = await upstreamRes.text();
    const contentType =
      upstreamRes.headers.get('content-type') ||
      'application/json; charset=utf-8';

    return {
      statusCode: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'no-cache, no-store',
      },
      body: bodyText,
    };
  } catch (error) {
    console.warn('Netlify chat proxy error:', error);
    return {
      statusCode: 502,
      headers: JSON_HEADERS,
      body: JSON.stringify({ ok: false, userMessage: GENERIC_CHAT_ERROR }),
    };
  } finally {
    clearTimeout(timeoutId);
  }
}
