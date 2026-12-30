import { afterEach, beforeEach, describe, expect, test } from 'bun:test';
import { verifyStudioPin } from '../src/server/studioApi';

const originalFetch = globalThis.fetch;
const originalPin = process.env.STUDIO_PIN;
const originalSecret = process.env.STUDIO_SESSION_SECRET;
const originalUrl = process.env.SUPABASE_URL;
const originalServiceKey = process.env.SUPABASE_SECRET_KEY;

describe('atomic Studio PIN verification', () => {
  beforeEach(() => {
    process.env.STUDIO_PIN = '12345678901234';
    process.env.STUDIO_SESSION_SECRET = 'b'.repeat(48);
    process.env.SUPABASE_URL = 'https://project.example.supabase.co';
    process.env.SUPABASE_SECRET_KEY = 'server-only-test-secret';
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
    if (originalPin === undefined) delete process.env.STUDIO_PIN;
    else process.env.STUDIO_PIN = originalPin;
    if (originalSecret === undefined) delete process.env.STUDIO_SESSION_SECRET;
    else process.env.STUDIO_SESSION_SECRET = originalSecret;
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalServiceKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = originalServiceKey;
  });

  test('sends only a hashed IP and the PIN validity result to the atomic RPC', async () => {
    let requestedUrl = '';
    let requestBody: any;
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      requestedUrl = String(input);
      requestBody = JSON.parse(String(init?.body || '{}'));
      return new Response(JSON.stringify([{ ok: false, limited: false }]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }) as typeof fetch;

    const result = await verifyStudioPin('wrong-pin-00000', '203.0.113.7');

    expect(result).toEqual({ ok: false, limited: false });
    expect(requestedUrl).toContain('/rpc/record_brandas_wrapped_pin_attempt');
    expect(requestBody.p_ip_hash).toMatch(/^[a-f0-9]{64}$/);
    expect(requestBody.p_ip_hash).not.toBe('203.0.113.7');
    expect(requestBody.p_pin_valid).toBe(false);
    expect(requestBody.p_max_attempts).toBe(5);
    expect(requestBody.p_window_seconds).toBe(900);
  });

  test('accepts the configured PIN only when the database RPC confirms it', async () => {
    globalThis.fetch = (async () => new Response(JSON.stringify([{ ok: true, limited: false }]), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    })) as typeof fetch;

    const result = await verifyStudioPin('12345678901234', '203.0.113.8');
    expect(result).toEqual({ ok: true, limited: false });
  });

  test('fails as unavailable when no sufficiently long PIN is configured', async () => {
    delete process.env.STUDIO_PIN;
    let requested = false;
    globalThis.fetch = (async () => {
      requested = true;
      return new Response('[]', { status: 200 });
    }) as typeof fetch;

    const result = await verifyStudioPin('12345678901234', '203.0.113.9');
    expect(result).toEqual({ ok: false, unavailable: true });
    expect(requested).toBe(false);
  });
});
