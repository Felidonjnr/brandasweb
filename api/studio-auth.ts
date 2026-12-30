import {
  clearStudioCookie,
  clientIp,
  isStudioAuthorized,
  getSupabaseConfig,
  issueStudioCookie,
  sendMethodNotAllowed,
  verifyStudioPin,
  type ApiRequest,
  type ApiResponse,
} from '../src/server/studioApi';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('Pragma', 'no-cache');

  if (req.method === 'GET') {
    if (!isStudioAuthorized(req)) {
      res.status(401).json({ authenticated: false });
      return;
    }
    res.status(200).json({ authenticated: true, user: { uid: 'brandas-studio-pin-admin' } });
    return;
  }

  if (req.method === 'DELETE') {
    res.setHeader('Set-Cookie', clearStudioCookie());
    res.status(200).json({ authenticated: false });
    return;
  }

  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, 'GET, POST, DELETE');
    return;
  }

  const pin = typeof req.body?.pin === 'string' ? req.body.pin : '';
  let result: Awaited<ReturnType<typeof verifyStudioPin>>;
  try {
    result = await verifyStudioPin(pin, clientIp(req));
  } catch {
    res.status(503).json({ error: 'Studio authentication is temporarily unavailable. Please try again.' });
    return;
  }

  if (result.unavailable) {
    res.status(503).json({ error: 'Studio PIN authentication is not configured. Add STUDIO_PIN and STUDIO_SESSION_SECRET to the server environment.' });
    return;
  }
  if (result.limited) {
    res.status(429).json({ error: 'Too many attempts. Try again in 15 minutes.' });
    return;
  }
  if (!result.ok) {
    res.status(401).json({ error: 'Incorrect PIN. Please try again.' });
    return;
  }

  try {
    getSupabaseConfig();
    res.setHeader('Set-Cookie', issueStudioCookie());
    res.status(200).json({ authenticated: true, user: { uid: 'brandas-studio-pin-admin' } });
  } catch (error) {
    res.status(503).json({ error: error instanceof Error ? error.message : 'Studio authentication is not configured.' });
  }
}
