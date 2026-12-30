import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import handler from '../api/public-story';

const originalFetch = globalThis.fetch;
const originalUrl = process.env.SUPABASE_URL;
const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function createResponse() {
  let statusCode = 200;
  let payload: unknown;
  const headers: Record<string, string> = {};
  const response = {
    status(code: number) {
      statusCode = code;
      return response;
    },
    setHeader(name: string, value: string) {
      headers[name.toLowerCase()] = value;
    },
    json(value: unknown) {
      payload = value;
    },
  };
  return {
    response,
    get statusCode() { return statusCode; },
    get payload() { return payload; },
    headers,
  };
}

describe('public recipient story endpoint', () => {
  beforeEach(() => {
    process.env.SUPABASE_URL = 'https://project.example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'server-only-test-secret';
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
  });

  test('returns only published_data and uses the server-only key', async () => {
    const published = { slug: 'recipient-123', title: 'A public thank-you', chapters: [] };
    let requestedUrl = '';
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      requestedUrl = String(input);
      const headers = new Headers(init?.headers);
      expect(headers.get('apikey')).toBe('server-only-test-secret');
      expect(headers.get('authorization')).toBe('Bearer server-only-test-secret');
      return new Response(JSON.stringify([{
        published_data: published,
        story_data: { rawMessage: 'PRIVATE RAW MESSAGE' },
      }]), { status: 200, headers: { 'Content-Type': 'application/json' } });
    }) as typeof fetch;

    const res = createResponse();
    await handler({ method: 'GET', query: { slug: 'recipient-123' }, headers: {} }, res.response);

    expect(res.statusCode).toBe(200);
    expect(res.payload).toEqual({ data: published });
    expect(JSON.stringify(res.payload)).not.toContain('PRIVATE RAW MESSAGE');
    expect(requestedUrl).toContain('status=eq.published');
    expect(requestedUrl).toContain('select=published_data');
  });

  test('does not return drafts or unknown slugs', async () => {
    globalThis.fetch = (async () => new Response('[]', {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

    const res = createResponse();
    await handler({ method: 'GET', query: { slug: 'unknown-recipient' }, headers: {} }, res.response);

    expect(res.statusCode).toBe(404);
    expect(res.payload).toEqual({ error: 'Story not found.' });
  });

  test('rejects malformed slugs before querying Supabase', async () => {
    let requested = false;
    globalThis.fetch = (async () => {
      requested = true;
      return new Response('[]', { status: 200 });
    }) as typeof fetch;

    const res = createResponse();
    await handler({ method: 'GET', query: { slug: '../private' }, headers: {} }, res.response);

    expect(res.statusCode).toBe(400);
    expect(requested).toBe(false);
  });
});
