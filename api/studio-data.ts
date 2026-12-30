import { toPublishedStory, type StoryRecord } from '../src/types/wrapped';
import {
  isStudioAuthorized,
  sendMethodNotAllowed,
  supabaseRequest,
  type ApiRequest,
  type ApiResponse,
} from '../src/server/studioApi';

function bounded(value: unknown, limit: number) {
  return String(value ?? '').slice(0, limit);
}

function sanitizeStory(input: StoryRecord, now: string): StoryRecord {
  const allowedCategories = ['CLIENT', 'REFERRER', 'CONNECTOR', 'COLLABORATOR', 'SUPPORTER', 'FRIEND'];
  const allowedThemes = ['cobalt', 'deep-blue', 'cream', 'charcoal', 'white'];
  const includePrivate = Boolean(input.shareCard?.includePrivateQuote ?? input.includePrivateOnShareCard);
  const chapters = (Array.isArray(input.chapters) ? input.chapters : []).slice(0, 12).map((chapter: any, index) => ({
    ...chapter,
    id: bounded(chapter.id || 'ch-' + (index + 1), 128),
    chapterNumber: index + 1,
    chapterTitle: bounded(chapter.chapterTitle, 48),
    headline: bounded(chapter.headline, 160),
    subtitle: bounded(chapter.subtitle, 200),
    body: bounded(chapter.body, 1200),
    highlightedText: bounded(chapter.highlightedText, 180),
    closingNote: bounded(chapter.closingNote, 200),
    imageUrl: bounded(chapter.media?.src || chapter.imageUrl || '', 800),
    ...(chapter.media ? { media: { ...chapter.media, src: bounded(chapter.media.src, 800), alt: bounded(chapter.media.alt, 180) } } : {}),
    isVisible: chapter.isVisible !== false,
  }));
  const milestones = (Array.isArray(input.milestones) ? input.milestones : []).slice(0, 8).map((item: any) => ({
    label: bounded(item.label, 60),
    value: bounded(item.value, 40),
    ...(typeof item.numericValue === 'number' && Number.isFinite(item.numericValue) ? { numericValue: item.numericValue } : {}),
    ...(item.unit ? { unit: bounded(item.unit, 20) } : {}),
  }));
  return {
    ...input,
    ownerId: 'brandas-studio-pin-admin',
    recipientName: bounded(input.recipientName || 'Untitled Recipient', 120),
    displayName: bounded(input.displayName || input.recipientName || 'Untitled Recipient', 120),
    slug: bounded(input.slug, 100).toLowerCase().trim(),
    category: (allowedCategories.includes(input.category) ? input.category : 'CLIENT') as StoryRecord['category'],
    brandName: bounded(input.brandName, 120),
    brandLogo: bounded(input.brandLogo, 800),
    brandImage: bounded(input.brandImage, 800),
    personalImage: bounded(input.personalImage, 800),
    status: (['draft', 'published', 'unpublished'].includes(input.status) ? input.status : 'draft') as StoryRecord['status'],
    campaignYear: bounded(input.campaignYear || '2026', 8),
    title: bounded(input.title || (input.recipientName + ' — BrandAs Media Wrapped'), 160),
    tagline: bounded(input.tagline, 200),
    openingMessage: bounded(input.openingMessage, 600),
    theme: (allowedThemes.includes(input.theme) ? input.theme : 'cobalt') as StoryRecord['theme'],
    rawMessage: bounded(input.rawMessage, 4000),
    relationshipHistory: bounded(input.relationshipHistory, 1500),
    projectName: bounded(input.projectName, 160),
    services: bounded(input.services, 300),
    timeline: bounded(input.timeline, 120),
    referralInfo: bounded(input.referralInfo, 1000),
    personalNote: bounded(input.personalNote, 2000),
    includePrivateOnShareCard: includePrivate,
    shareCard: {
      includePrivateQuote: includePrivate,
      customQuote: bounded(input.shareCard?.customQuote, 300),
      accentColor: bounded(input.shareCard?.accentColor, 16),
    },
    milestones,
    chapters,
    isDemo: Boolean(input.isDemo),
    createdAt: input.createdAt || now,
    updatedAt: now,
  };
}

function fail(res: ApiResponse, error: unknown) {
  res.status(500).json({ error: error instanceof Error ? error.message : 'Studio request failed.' });
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  if (!isStudioAuthorized(req)) {
    res.status(401).json({ error: 'Studio session expired. Unlock the Studio again.' });
    return;
  }

  if (req.method === 'GET') {
    const action = String(req.query?.action || '');
    try {
      if (action === 'stories') {
        const rows = await supabaseRequest('rest/v1/brandas_wrapped_stories?select=id,owner_id,recipient_name,slug,status,is_demo,campaign_year,story_data,published_at,created_at,updated_at&order=updated_at.desc&limit=200');
        const stories = (Array.isArray(rows) ? rows : []).map((row: any) => ({
          ...(row.story_data || {}),
          id: row.id,
          ownerId: row.owner_id,
          recipientName: row.recipient_name,
          slug: row.slug,
          status: row.status,
          isDemo: row.is_demo,
          campaignYear: row.campaign_year,
          publishedAt: row.published_at,
          createdAt: row.created_at,
          updatedAt: row.updated_at,
        }));
        res.status(200).json({ data: stories });
        return;
      }
      if (action === 'analytics') {
        const rows = await supabaseRequest('rest/v1/brandas_wrapped_analytics_events?select=id,story_id,slug,event_type,chapter_number,created_at&order=created_at.desc&limit=500');
        const events = (Array.isArray(rows) ? rows : []).map((row: any) => ({
          id: row.id,
          storyId: row.story_id,
          slug: row.slug,
          eventType: row.event_type,
          chapterNumber: Number(row.chapter_number || 0),
          createdAt: row.created_at,
        }));
        res.status(200).json({ data: events });
        return;
      }
      if (action === 'settings') {
        const rows = await supabaseRequest('rest/v1/brandas_wrapped_campaign_settings?select=settings&id=eq.campaign&limit=1');
        res.status(200).json({ data: rows?.[0]?.settings || null });
        return;
      }
      res.status(400).json({ error: 'Unknown Studio data action.' });
    } catch (error) {
      fail(res, error);
    }
    return;
  }

  if (req.method !== 'POST') {
    sendMethodNotAllowed(res, 'GET, POST');
    return;
  }

  const action = String(req.body?.action || '');
  try {
    if (action === 'save-story') {
      const story = req.body?.story as StoryRecord | undefined;
      if (!story || typeof story.id !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(story.id)) {
        res.status(400).json({ error: 'Invalid story payload.' });
        return;
      }
      const now = new Date().toISOString();
      const safeStory = sanitizeStory(story, now);
      if (!/^[a-z0-9][a-z0-9-]{2,99}$/.test(safeStory.slug)) {
        res.status(400).json({ error: 'Story slug must contain 3–100 lowercase letters, numbers, or hyphens.' });
        return;
      }
      const published = safeStory.status === 'published' ? toPublishedStory(safeStory) : null;
      const row = {
        id: safeStory.id,
        owner_id: safeStory.ownerId,
        recipient_name: safeStory.recipientName,
        slug: safeStory.slug,
        status: safeStory.status,
        is_demo: Boolean(safeStory.isDemo),
        campaign_year: String(safeStory.campaignYear || '2026').slice(0, 8),
        story_data: safeStory,
        published_data: published,
        published_at: safeStory.status === 'published' ? (safeStory.publishedAt || now) : null,
        updated_at: now,
        created_at: safeStory.createdAt,
      };
      await supabaseRequest('rest/v1/brandas_wrapped_stories?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify(row),
      });
      res.status(200).json({ data: { ...safeStory, updatedAt: now, publishedAt: row.published_at } });
      return;
    }

    if (action === 'delete-story') {
      const id = String(req.body?.id || '');
      if (!/^[a-zA-Z0-9_-]{1,128}$/.test(id)) {
        res.status(400).json({ error: 'Invalid story ID.' });
        return;
      }
      await supabaseRequest('rest/v1/brandas_wrapped_stories?id=eq.' + encodeURIComponent(id), { method: 'DELETE' });
      res.status(200).json({ success: true });
      return;
    }

    if (action === 'save-settings') {
      const settings = req.body?.settings;
      if (!settings || typeof settings !== 'object') {
        res.status(400).json({ error: 'Invalid campaign settings.' });
        return;
      }
      const now = new Date().toISOString();
      await supabaseRequest('rest/v1/brandas_wrapped_campaign_settings?on_conflict=id', {
        method: 'POST',
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ id: 'campaign', settings: { ...settings, updatedAt: now }, updated_at: now }),
      });
      res.status(200).json({ data: { ...settings, updatedAt: now } });
      return;
    }

    res.status(400).json({ error: 'Unknown Studio write action.' });
  } catch (error) {
    fail(res, error);
  }
}
