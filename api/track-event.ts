import { createHmac, randomUUID } from 'node:crypto';
import {
  clientIp,
  supabaseRequest,
  type ApiRequest,
  type ApiResponse,
} from '../src/server/studioApi';

const ALLOWED_EVENTS = [
  'story_opened',
  'chapter_viewed',
  'finale_viewed',
  'story_completed',
  'share_clicked',
  'brand_share_clicked',
  'contact_clicked',
  'enquiry_clicked',
  'referral_clicked',
];

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  const body = req.body || {};
  const slug = String(body.slug || '').toLowerCase().trim();
  const storyId = String(body.storyId || '').trim();
  const eventType = String(body.eventType || '');
  const chapterNumber = Number(body.chapterNumber ?? 0);

  if (
    !/^[a-z0-9][a-z0-9-]{2,99}$/.test(slug) ||
    !/^[a-zA-Z0-9_-]{1,128}$/.test(storyId) ||
    !ALLOWED_EVENTS.includes(eventType) ||
    !Number.isInteger(chapterNumber) ||
    chapterNumber < 0 ||
    chapterNumber > 12
  ) {
    res.status(400).json({ error: 'Invalid analytics event.' });
    return;
  }

  const secret = process.env.STUDIO_SESSION_SECRET || '';
  if (secret.length < 32) {
    res.status(503).json({ error: 'Analytics is temporarily unavailable.' });
    return;
  }

  try {
    const ipHash = createHmac('sha256', secret)
      .update(clientIp(req) || 'unknown')
      .digest('hex');

    const quota = await supabaseRequest('rest/v1/rpc/consume_brandas_wrapped_event_quota', {
      method: 'POST',
      body: JSON.stringify({
        p_ip_hash: ipHash,
        p_limit: 40,
        p_window_seconds: 60,
      }),
    });

    if (quota === false || (Array.isArray(quota) && quota[0] === false)) {
      res.status(429).json({ error: 'Too many events. Please try again shortly.' });
      return;
    }
    if (quota !== true && !(Array.isArray(quota) && quota[0] === true)) {
      throw new Error('Analytics quota check returned an unexpected result.');
    }

    const matchingStories = await supabaseRequest(
      'rest/v1/brandas_wrapped_stories?select=id&slug=eq.' +
        encodeURIComponent(slug) +
        '&id=eq.' +
        encodeURIComponent(storyId) +
        '&status=eq.published&limit=1'
    );
    if (!Array.isArray(matchingStories) || !matchingStories.length) {
      res.status(404).json({ error: 'Published story not found.' });
      return;
    }

    await supabaseRequest('rest/v1/brandas_wrapped_analytics_events', {
      method: 'POST',
      headers: { Prefer: 'return=minimal' },
      body: JSON.stringify({
        id: 'evt_' + randomUUID(),
        story_id: storyId,
        slug,
        event_type: eventType,
        chapter_number: chapterNumber,
      }),
    });
    res.status(204).end?.();
  } catch {
    res.status(503).json({ error: 'Analytics is temporarily unavailable.' });
  }
}
