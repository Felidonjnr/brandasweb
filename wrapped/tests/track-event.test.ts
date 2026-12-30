import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import handler from '../api/track-event';

const originalFetch = globalThis.fetch;
const originalUrl = process.env.SUPABASE_URL;
const originalKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const originalSecret = process.env.STUDIO_SESSION_SECRET;

function createResponse() {
  let statusCode = 200;
  let payload: unknown;
  let ended = false;
  const response = {
    status(code: number) {
      statusCode = code;
      return response;
    },
    setHeader() {},
    json(value: unknown) {
      payload = value;
    },
    end() {
      ended = true;
    },
  };
  return {
    response,
    get statusCode() { return statusCode; },
    get payload() { return payload; },
    get ended() { return ended; },
  };
}

describe('public analytics endpoint', () => {
  beforeEach(() => {
    process.env.SUPABASE_URL = 'https://project.example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'server-only-test-secret';
    process.env.STUDIO_SESSION_SECRET = 'a'.repeat(40);
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    else process.env.SUPABASE_SERVICE_ROLE_KEY = originalKey;
    if (originalSecret === undefined) delete process.env.STUDIO_SESSION_SECRET;
    else process.env.STUDIO_SESSION_SECRET = originalSecret;
  });

  test('checks the global quota, verifies the published story, then records the event', async () => {
    const calls: Array<{ url: string; body: string }> = [];
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      calls.push({ url, body: String(init?.body || '') });
      if (url.includes('/rpc/consume_brandas_wrapped_event_quota')) {
        return new Response('true', { status: 200 });
      }
      if (url.includes('/brandas_wrapped_stories?')) {
        return new Response(JSON.stringify([{ id: 'story_123' }]), { status: 200 });
      }
      if (url.includes('/brandas_wrapped_analytics_events')) {
        return new Response('', { status: 201 });
      }
      return new Response('unexpected request', { status: 500 });
    }) as typeof fetch;

    const res = createResponse();
    await handler({
      method: 'POST',
      body: { storyId: 'story_123', slug: 'recipient-123', eventType: 'story_opened', chapterNumber: 1 },
      headers: { 'x-forwarded-for': '203.0.113.9' },
    }, res.response);

    expect(res.statusCode).toBe(204);
    expect(res.ended).toBe(true);
    expect(calls).toHaveLength(3);
    expect(calls[0].url).toContain('/rpc/consume_brandas_wrapped_event_quota');
    expect(calls[1].url).toContain('status=eq.published');
    expect(calls[1].url).toContain('id=eq.story_123');
    expect(calls[2].url).toContain('/brandas_wrapped_analytics_events');
    const quotaPayload = JSON.parse(calls[0].body);
    expect(quotaPayload.p_ip_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(quotaPayload.p_ip_hash).not.toBe('203.0.113.9');
  });

  test('rejects events when the global quota is exhausted', async () => {
    let requests = 0;
    globalThis.fetch = (async () => {
      requests += 1;
      return new Response('false', { status: 200 });
    }) as typeof fetch;

    const res = createResponse();
    await handler({
      method: 'POST',
      body: { storyId: 'story_123', slug: 'recipient-123', eventType: 'story_opened' },
      headers: { 'x-forwarded-for': '203.0.113.9' },
    }, res.response);

    expect(res.statusCode).toBe(429);
    expect(requests).toBe(1);
  });

  test('does not record events for unpublished or mismatched stories', async () => {
    let requests = 0;
    globalThis.fetch = (async (input: RequestInfo | URL) => {
      requests += 1;
      return String(input).includes('/rpc/')
        ? new Response('true', { status: 200 })
        : new Response('[]', { status: 200 });
    }) as typeof fetch;

    const res = createResponse();
    await handler({
      method: 'POST',
      body: { storyId: 'story_123', slug: 'recipient-123', eventType: 'story_opened' },
      headers: {},
    }, res.response);

    expect(res.statusCode).toBe(404);
    expect(requests).toBe(2);
  });

  test('rejects malformed event payloads before making database requests', async () => {
    let requested = false;
    globalThis.fetch = (async () => {
      requested = true;
      return new Response('true', { status: 200 });
    }) as typeof fetch;

    const res = createResponse();
    await handler({
      method: 'POST',
      body: { storyId: 'story_123', slug: '../private', eventType: 'admin_override' },
      headers: {},
    }, res.response);

    expect(res.statusCode).toBe(400);
    expect(requested).toBe(false);
  });
});
