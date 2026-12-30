import {
  supabaseRequest,
  type ApiRequest,
  type ApiResponse,
} from '../src/server/studioApi';

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  if (req.method !== 'GET') {
    sendMethodNotAllowed(res);
    return;
  }

  const rawSlug = req.query?.slug;
  const slug = (Array.isArray(rawSlug) ? rawSlug[0] : rawSlug || '').toLowerCase().trim();
  if (!/^[a-z0-9][a-z0-9-]{2,99}$/.test(slug)) {
    res.status(400).json({ error: 'Invalid story link.' });
    return;
  }

  try {
    const rows = await supabaseRequest(
      'rest/v1/brandas_wrapped_stories?select=published_data&slug=eq.' +
        encodeURIComponent(slug) +
        '&status=eq.published&limit=1'
    );
    const publishedData = Array.isArray(rows) ? rows[0]?.published_data : null;
    if (!publishedData) {
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=30');
      res.status(404).json({ error: 'Story not found.' });
      return;
    }

    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.status(200).json({ data: publishedData });
  } catch {
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).json({ error: 'Story is temporarily unavailable. Please try again.' });
  }
}

function sendMethodNotAllowed(res: ApiResponse) {
  res.setHeader('Allow', 'GET');
  res.status(405).json({ error: 'Method not allowed.' });
}
