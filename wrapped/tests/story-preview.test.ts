import { describe, expect, test } from 'bun:test';
import {
  createStoryPreview,
  escapeHtml,
  isSocialPreviewBot,
  renderStoryPreviewHtml,
} from '../api/story-preview-utils';

describe('recipient social previews', () => {
  test('builds recipient-specific metadata from the public Supabase projection', () => {
    const preview = createStoryPreview(
      {
        recipientFirstName: 'Ada',
        openingMessage: 'Thank you for making the year meaningful.',
        tagline: 'A note of thanks.',
        personalImage: 'https://images.example.com/ada.jpg',
      },
      'ada-123'
    );

    expect(preview?.recipientName).toBe('Ada');
    expect(preview?.description).toBe('Thank you for making the year meaningful.');
    expect(preview?.canonicalUrl).toBe(
      'https://www.brandas.com.ng/new-year-2027/wrapped/ada-123'
    );
    expect(preview?.imageUrl).toBe('https://images.example.com/ada.jpg');
  });

  test('uses an approved public chapter image when profile images are absent', () => {
    const preview = createStoryPreview(
      {
        recipientFirstName: 'Tunde',
        chapters: [{ media: { src: 'https://images.example.com/chapter.png' } }],
      },
      'tunde-234'
    );
    expect(preview?.imageUrl).toBe('https://images.example.com/chapter.png');
  });

  test('rejects non-HTTPS images and invalid slugs', () => {
    const preview = createStoryPreview(
      {
        recipientFirstName: 'Ada',
        personalImage: 'javascript:alert(1)',
        brandImage: 'http://images.example.com/unsafe.jpg',
      },
      'Ada?secret=true'
    );
    expect(preview).toBeNull();
  });

  test('renders only public preview fields', () => {
    const preview = createStoryPreview(
      { recipientFirstName: 'Ada', openingMessage: 'Wishing you a beautiful year.' },
      'ada-123'
    );
    const html = renderStoryPreviewHtml(preview!);
    expect(html).toContain('Wishing you a beautiful year.');
    expect(html).not.toContain('PRIVATE RAW MESSAGE');
    expect(html).not.toContain('PRIVATE PERSONAL NOTE');
  });

  test('escapes HTML content before inserting it into metadata', () => {
    expect(escapeHtml('<script>"hello" & goodbye</script>')).toBe(
      '&lt;script&gt;&quot;hello&quot; &amp; goodbye&lt;/script&gt;'
    );
  });

  test('recognizes supported social preview crawlers', () => {
    expect(isSocialPreviewBot('WhatsApp/2.24.1')).toBe(true);
    expect(isSocialPreviewBot('facebookexternalhit/1.1')).toBe(true);
    expect(isSocialPreviewBot('Mozilla/5.0 Chrome/120')).toBe(false);
  });
});
