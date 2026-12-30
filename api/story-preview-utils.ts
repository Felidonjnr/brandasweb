export interface PublishedStoryPreviewData {
  recipientFirstName?: string;
  recipientName?: string;
  displayName?: string;
  title?: string;
  openingMessage?: string;
  tagline?: string;
  personalImage?: string;
  brandImage?: string;
  brandLogo?: string;
  chapters?: Array<{
    imageUrl?: string;
    media?: { src?: string };
  }>;
}

export interface StoryPreview {
  recipientName: string;
  title: string;
  description: string;
  canonicalUrl: string;
  imageUrl: string;
}

const BRAND_NAME = 'BrandAs Media';
const CAMPAIGN_URL = 'https://www.brandas.com.ng/new-year-2027/';

function safeImageUrl(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) return '';
  try {
    const url = new URL(value.trim());
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    return url.toString();
  } catch {
    return '';
  }
}

function findChapterImage(chapters: PublishedStoryPreviewData['chapters']): string {
  for (const chapter of chapters || []) {
    const safe = safeImageUrl(chapter?.media?.src || chapter?.imageUrl);
    if (safe) return safe;
  }
  return '';
}

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    const entities: Record<string, string> = {
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    };
    return entities[character] || character;
  });
}

/**
 * Builds social metadata only from the public published_data projection.
 * Private Studio fields are never read.
 */
export function createStoryPreview(
  data: PublishedStoryPreviewData | null,
  slug: string
): StoryPreview | null {
  if (!data || !/^[a-z0-9][a-z0-9-]{1,98}[a-z0-9]$/.test(slug)) return null;

  const recipientName = String(
    data.recipientFirstName || data.displayName || data.recipientName || 'Friend'
  ).trim().slice(0, 120) || 'Friend';
  const title = `${recipientName} — A New Year Greeting from ${BRAND_NAME}`;
  const description = String(
    data.openingMessage || data.tagline || 'A personal note of appreciation from BrandAs Media.'
  ).replace(/\s+/g, ' ').trim().slice(0, 220);
  const canonicalUrl = new URL(
    `wrapped/${encodeURIComponent(slug)}`,
    CAMPAIGN_URL
  ).toString();
  const imageUrl =
    safeImageUrl(data.personalImage) ||
    safeImageUrl(data.brandImage) ||
    safeImageUrl(data.brandLogo) ||
    findChapterImage(data.chapters);

  return { recipientName, title, description, canonicalUrl, imageUrl };
}

export function renderStoryPreviewHtml(preview: StoryPreview): string {
  const title = escapeHtml(preview.title);
  const description = escapeHtml(preview.description);
  const canonicalUrl = escapeHtml(preview.canonicalUrl);
  const imageMeta = preview.imageUrl
    ? `<meta property="og:image" content="${escapeHtml(preview.imageUrl)}">
    <meta property="og:image:secure_url" content="${escapeHtml(preview.imageUrl)}">
    <meta name="twitter:image" content="${escapeHtml(preview.imageUrl)}">`
    : '';

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <link rel="canonical" href="${canonicalUrl}">
  <meta property="og:type" content="website">
  <meta property="og:site_name" content="${BRAND_NAME}">
  <meta property="og:url" content="${canonicalUrl}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  ${imageMeta}
  <meta name="twitter:card" content="${preview.imageUrl ? 'summary_large_image' : 'summary'}">
  <meta name="twitter:title" content="${title}">
  <meta name="twitter:description" content="${description}">
  <meta name="theme-color" content="#253FE0">
</head>
<body>
  <main>
    <h1>${title}</h1>
    <p>${description}</p>
    <a href="${canonicalUrl}">Open your New Year greeting</a>
  </main>
</body>
</html>`;
}

export function isSocialPreviewBot(userAgent: string): boolean {
  return /(facebookexternalhit|facebot|whatsapp|twitterbot|linkedinbot|telegrambot|slackbot|discordbot|pinterest|skypeuripreview)/i.test(
    userAgent
  );
}
