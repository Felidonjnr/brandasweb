import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

export const STUDIO_COOKIE = 'brandas_studio_session';
const SESSION_SECONDS = 60 * 60 * 8;
const AUTH_MAX_ATTEMPTS = 5;

export interface ApiRequest {
  method?: string;
  body?: any;
  query?: Record<string, string | string[] | undefined>;
  headers: Record<string, string | string[] | undefined>;
}
export interface ApiResponse {
  status(code: number): ApiResponse;
  setHeader(name: string, value: string): void;
  json(body: unknown): void;
  end?(): void;
}

export function getSupabaseConfig() {
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY;
  if (!url || !serviceKey) throw new Error('Supabase server configuration is missing.');
  return { url: url.replace(/\/$/, ''), serviceKey };
}

export async function supabaseRequest(path: string, init: RequestInit = {}) {
  const { url, serviceKey } = getSupabaseConfig();
  const response = await fetch(url + '/' + path.replace(/^\//, ''), {
    ...init,
    headers: {
      apikey: serviceKey,
      Authorization: 'Bearer ' + serviceKey,
      ...(init.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }),
      ...(init.headers || {}),
    },
  });
  const raw = await response.text();
  const data = raw ? (() => { try { return JSON.parse(raw); } catch { return raw; } })() : null;
  if (!response.ok) {
    const message = typeof data === 'object' && data && 'message' in data ? String(data.message) : 'Supabase request failed (' + response.status + ').';
    throw new Error(message);
  }
  return data;
}

function getSecret() {
  const secret = process.env.STUDIO_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error('STUDIO_SESSION_SECRET must contain at least 32 characters.');
  return secret;
}
function signature(payload: string) {
  return createHmac('sha256', getSecret()).update(payload).digest('base64url');
}
function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
function readCookie(req: ApiRequest, name: string) {
  const header = req.headers.cookie;
  const value = Array.isArray(header) ? header[0] : header || '';
  const pair = value.split(';').map((part) => part.trim()).find((part) => part.startsWith(name + '='));
  return pair ? decodeURIComponent(pair.slice(name.length + 1)) : '';
}
export function issueStudioCookie() {
  const expires = Math.floor(Date.now() / 1000) + SESSION_SECONDS;
  const payload = String(expires);
  return STUDIO_COOKIE + '=' + encodeURIComponent(payload + '.' + signature(payload)) + '; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=' + SESSION_SECONDS;
}
export function clearStudioCookie() {
  return STUDIO_COOKIE + '=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';
}
export function isStudioAuthorized(req: ApiRequest) {
  try {
    const token = readCookie(req, STUDIO_COOKIE);
    const parts = token.split('.');
    const expires = parts[0];
    const supplied = parts[1];
    if (!expires || !supplied || Number(expires) <= Math.floor(Date.now() / 1000)) return false;
    return safeEqual(signature(expires), supplied);
  } catch { return false; }
}

/**
 * Persists failed PIN attempts through an atomic Supabase RPC so concurrent
 * serverless requests cannot race the lockout counter.
 */
export async function verifyStudioPin(pin: string, ip: string): Promise<{ ok: boolean; limited?: boolean; unavailable?: boolean }> {
  const configured = process.env.STUDIO_PIN || '';
  if (configured.length < 8) return { ok: false, unavailable: true };

  const ipHash = createHmac('sha256', getSecret()).update(ip || 'unknown').digest('hex');
  const expected = createHash('sha256').update(configured).digest();
  const supplied = createHash('sha256').update(pin).digest();
  const pinValid = pin.length >= 8 && timingSafeEqual(expected, supplied);

  const result = await supabaseRequest('rest/v1/rpc/record_brandas_wrapped_pin_attempt', {
    method: 'POST',
    body: JSON.stringify({
      p_ip_hash: ipHash,
      p_pin_valid: pinValid,
      p_max_attempts: AUTH_MAX_ATTEMPTS,
      p_window_seconds: 15 * 60,
    }),
  });
  const outcome = Array.isArray(result) ? result[0] : result;
  if (!outcome || typeof outcome.ok !== 'boolean' || typeof outcome.limited !== 'boolean') {
    throw new Error('Studio PIN verification returned an unexpected result.');
  }
  return { ok: outcome.ok, limited: outcome.limited };
}
export function clientIp(req: ApiRequest) {
  const forwarded = req.headers['x-forwarded-for'];
  const raw = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (raw || 'unknown').split(',')[0].trim().slice(0, 80);
}
export function sendMethodNotAllowed(res: ApiResponse, allowed: string) {
  res.setHeader('Allow', allowed);
  res.status(405).json({ error: 'Method not allowed' });
}
