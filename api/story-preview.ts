import {
  createStoryPreview,
  renderStoryPreviewHtml,
} from './story-preview-utils';
import { supabaseRequest } from '../src/server/studioApi';

interface PreviewRequest {
  method?: string;
  query?: Record<string, string | string[] | undefined>;
}

interface PreviewResponse {
  status(code: number): PreviewResponse;
  setHeader(name: string, value: string): void;
  send(body: string): void;
  end(): void;
}

const FALLBACK_HTML = `<!doctype html><html lang="en"><head><meta charset="utf-8"><title>New Year greetings — BrandAs Media</title><meta name="description" content="A personal New Year greeting from BrandAs Media."></head><body><h1>New Year greetings from BrandAs Media</h1></body></html>`;

export default async function handler(req: PreviewRequest, res: PreviewResponse) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    res.setHeader('Cache-Control', 'no-store');
    res.status(405).send('Method not allowed');
    return;
  }

  const rawSlug = req.query?.slug;
  const slug = (Array.isArray(rawSlug) ? rawSlug[0] : rawSlug || '').toLowerCase().trim();
  if (!/^[a-z0-9][a-z0-9-]{1,98}[a-z0-9]$/.test(slug)) {
    res.setHeader('Cache-Control', 'no-store');
    res.status(400).send('Invalid story link');
    return;
  }


  try {
    const rows = await supabaseRequest(
      'rest/v1/brandas_wrapped_stories?select=published_data&slug=eq.' +
        encodeURIComponent(slug) +
        '&status=eq.published&limit=1'
    );
    const preview = Array.isArray(rows) && rows[0]?.published_data
      ? createStoryPreview(rows[0].published_data, slug)
      : null;

    if (!preview) {
      res.setHeader('Cache-Control', 'public, s-maxage=30, stale-while-revalidate=30');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');
      res.status(404).send(FALLBACK_HTML);
      return;
    }

    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    res.setHeader('Vary', 'User-Agent');
    res.status(200).send(renderStoryPreviewHtml(preview));
  } catch (error) {
    console.error('Story social preview failed:', error);
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.status(503).send(FALLBACK_HTML);
  }
}
