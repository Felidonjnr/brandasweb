import type { CampaignSettings, PublishedStory } from '../types/wrapped';

function wrapCanvasText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (ctx.measureText(next).width <= maxWidth) {
      current = next;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines - 1) break;
    }
  }

  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  return lines;
}

export async function renderShareCardBlob(
  story: PublishedStory,
  settings: CampaignSettings
): Promise<Blob> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  const width = 1080;
  const height = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');

  const isDeep = story.theme === 'deep-blue';
  const isCharcoal = story.theme === 'charcoal';

  // Full-bleed solid editorial background
  ctx.fillStyle = isCharcoal ? '#171717' : isDeep ? '#172CB5' : '#253FE0';
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural hairline grid accent
  ctx.strokeStyle = 'rgba(255,255,255,0.12)';
  ctx.lineWidth = 2;
  ctx.strokeRect(64, 64, width - 128, height - 128);

  // Signature yellow geometric mark top-right
  ctx.fillStyle = '#FFD52F';
  ctx.beginPath();
  ctx.arc(width - 150, 150, 38, 0, Math.PI * 2);
  ctx.fill();

  // Top-left campaign header
  ctx.fillStyle = '#FFD52F';
  ctx.fillRect(104, 134, 16, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText(
    `${settings.logoText || 'BRANDAS MEDIA'} WRAPPED ${story.campaignYear}`,
    136,
    150
  );

  // Main recipient greeting
  ctx.fillStyle = 'rgba(255,255,255,0.75)';
  ctx.font = '500 26px "DM Sans", sans-serif';
  ctx.fillText('A personal edition for', 104, 380);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '600 120px "Playfair Display", Georgia, serif';
  ctx.fillText(story.recipientFirstName, 100, 505);

  if (story.brandName) {
    ctx.fillStyle = '#FFD52F';
    ctx.font = '500 28px "DM Mono", monospace';
    ctx.fillText(story.brandName.toUpperCase().slice(0, 36), 104, 548);
  }

  // Yellow horizontal rule
  ctx.fillStyle = '#FFD52F';
  ctx.fillRect(104, story.brandName ? 580 : 560, 160, 8);

  // Headline statement
  ctx.fillStyle = '#F5F0E7';
  ctx.font = '500 58px "Playfair Display", Georgia, serif';
  const headlineLines = wrapCanvasText(
    ctx,
    'Thank you for being part of our story.',
    width - 208,
    3
  );
  headlineLines.forEach((line, idx) => {
    ctx.fillText(line, 104, 665 + idx * 72);
  });

  // Optional admin-approved quote (strictly omitted unless explicitly enabled)
  if (story.includePrivateOnShareCard && story.shareCardQuote) {
    ctx.fillStyle = 'rgba(245,240,231,0.88)';
    ctx.font = 'italic 400 32px "Playfair Display", Georgia, serif';
    const quoteLines = wrapCanvasText(ctx, `“${story.shareCardQuote}”`, width - 220, 4);
    quoteLines.forEach((line, idx) => {
      ctx.fillText(line, 104, 920 + idx * 46);
    });
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    ctx.font = '400 30px "DM Sans", sans-serif';
    ctx.fillText(settings.supportingStatement || 'Your story. Our gratitude. One shared journey.', 104, 920);
  }

  // Bottom footer bar
  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(104, 1140);
  ctx.lineTo(width - 104, 1140);
  ctx.stroke();

  ctx.fillStyle = '#FFD52F';
  ctx.font = '500 22px "DM Mono", monospace';
  ctx.fillText(settings.tagline || 'THE PEOPLE BEHIND THE PROGRESS.', 104, 1200);

  ctx.fillStyle = 'rgba(255,255,255,0.72)';
  ctx.font = '400 22px "DM Mono", monospace';
  ctx.fillText(`${story.category} EDITION · ${story.campaignYear}`, 104, 1244);

  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error('Could not export card image.'));
    }, 'image/png');
  });
}
