import {
  DEFAULT_SETTINGS,
  inferChapterType,
  toPublishedStory,
  type AnalyticsEventRecord,
  type AnalyticsEventType,
  type CampaignSettings,
  type PublishedStory,
  type StoryChapter,
  type StoryRecord,
} from '../types/wrapped';
import { DEMO_STORIES } from './demoStories';

const SUPABASE_URL = import.meta.env.VITE_SUPABASE_URL || 'https://wfaefpplqllhvztdddpy.supabase.co';
const SUPABASE_KEY = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || '';

async function publicRequest(path: string, init: RequestInit = {}) {
  const response = await fetch(SUPABASE_URL + '/' + path.replace(/^\//, ''), {
    ...init,
    headers: {
      apikey: SUPABASE_KEY,
      Authorization: 'Bearer ' + SUPABASE_KEY,
      ...(init.body ? { 'Content-Type': 'application/json' } : {}),
      ...(init.headers || {}),
    },
  });
  if (!response.ok) throw new Error('Supabase request failed (' + response.status + ').');
  return response.status === 204 ? null : response.json();
}

async function studioRequest<T>(method: 'GET' | 'POST', action: string, body?: unknown): Promise<T> {
  const url = method === 'GET' ? '/api/studio-data?action=' + encodeURIComponent(action) : '/api/studio-data';
  const response = await fetch(url, {
    method,
    credentials: 'same-origin',
    headers: method === 'POST' ? { 'Content-Type': 'application/json' } : undefined,
    body: method === 'POST' ? JSON.stringify({ action, ...(body as object || {}) }) : undefined,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || 'Studio request failed.');
  return payload.data as T;
}

function mapChapterFromData(ch: any, idx: number): StoryChapter {
  return {
    id: ch.id || 'ch-' + (idx + 1),
    chapterNumber: typeof ch.chapterNumber === 'number' ? ch.chapterNumber : idx + 1,
    type: inferChapterType(ch, idx),
    chapterTitle: ch.chapterTitle || 'CHAPTER ' + String(idx + 1).padStart(2, '0'),
    headline: ch.headline || '',
    subtitle: ch.subtitle || '',
    body: ch.body || '',
    highlightedText: ch.highlightedText || '',
    closingNote: ch.closingNote || '',
    animation: ch.animation,
    preset: ch.preset,
    backgroundStyle: ch.backgroundStyle || 'cobalt',
    ...(ch.backgroundColor ? { backgroundColor: ch.backgroundColor } : {}),
    ...(ch.textColor ? { textColor: ch.textColor } : {}),
    ...(ch.accentColor ? { accentColor: ch.accentColor } : {}),
    ...(ch.typography ? { typography: ch.typography } : {}),
    ...(ch.textAlign ? { textAlign: ch.textAlign } : {}),
    ...(ch.layoutVariation ? { layoutVariation: ch.layoutVariation } : {}),
    ...(ch.media ? { media: ch.media } : {}),
    imageUrl: ch.imageUrl || ch.media?.src || '',
    isVisible: ch.isVisible !== false,
  };
}

function mapPublished(data: any): PublishedStory {
  return {
    ...data,
    chapters: Array.isArray(data.chapters) ? data.chapters.map(mapChapterFromData) : [],
    milestones: Array.isArray(data.milestones) ? data.milestones : [],
  } as PublishedStory;
}

export function getSandboxStories(): StoryRecord[] {
  try {
    const raw = localStorage.getItem('branders_wrapped_demo_stories_v2');
    if (!raw) {
      localStorage.setItem('branders_wrapped_demo_stories_v2', JSON.stringify(DEMO_STORIES));
      return DEMO_STORIES;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEMO_STORIES;
  } catch { return DEMO_STORIES; }
}
export function saveSandboxStories(stories: StoryRecord[]) {
  try { localStorage.setItem('branders_wrapped_demo_stories_v2', JSON.stringify(stories)); } catch { /* ignore */ }
}
export function mergeSettingsWithDefaults(raw: Partial<CampaignSettings> | null | undefined): CampaignSettings {
  if (!raw) return DEFAULT_SETTINGS;
  const legacyBrand = raw.brandName === 'Branders' || !raw.brandName;
  const legacyLogo = raw.logoText === 'BRANDERS' || !raw.logoText;
  const legacyShare = !raw.shareMessage || /branders/i.test(raw.shareMessage);
  return {
    ...DEFAULT_SETTINGS,
    ...raw,
    brandName: legacyBrand ? DEFAULT_SETTINGS.brandName : raw.brandName!,
    logoText: legacyLogo ? DEFAULT_SETTINGS.logoText : raw.logoText!,
    shareMessage: legacyShare ? DEFAULT_SETTINGS.shareMessage : raw.shareMessage!,
    officialCampaignUrl: String(raw.officialCampaignUrl || DEFAULT_SETTINGS.officialCampaignUrl),
    brandShareMessage: raw.brandShareMessage || DEFAULT_SETTINGS.brandShareMessage,
    finale: {
      ...DEFAULT_SETTINGS.finale, ...(raw.finale || {}),
      services: Array.isArray(raw.finale?.services) && raw.finale!.services.length > 0 ? raw.finale!.services : DEFAULT_SETTINGS.finale.services,
    },
    enquiry: { ...DEFAULT_SETTINGS.enquiry, ...(raw.enquiry || {}), whatsappDestination: raw.enquiry?.whatsappDestination?.trim() || DEFAULT_SETTINGS.enquiry.whatsappDestination },
    referral: { ...DEFAULT_SETTINGS.referral, ...(raw.referral || {}), futureRewardStatus: 'inactive' },
    offer: { ...DEFAULT_SETTINGS.offer, ...(raw.offer || {}), enabled: Boolean(raw.offer?.enabled) },
    updatedAt: raw.updatedAt || new Date().toISOString(),
  };
}
export function getSandboxSettings(): CampaignSettings {
  try {
    const raw = localStorage.getItem('branders_wrapped_demo_settings_v1');
    return raw ? mergeSettingsWithDefaults(JSON.parse(raw)) : DEFAULT_SETTINGS;
  } catch { return DEFAULT_SETTINGS; }
}
export function saveSandboxSettings(settings: CampaignSettings) {
  try { localStorage.setItem('branders_wrapped_demo_settings_v1', JSON.stringify(settings)); } catch { /* ignore */ }
}
export function getSandboxEvents(): AnalyticsEventRecord[] {
  try { const raw = localStorage.getItem('branders_wrapped_demo_events_v1'); return raw ? JSON.parse(raw) : []; } catch { return []; }
}

export async function fetchPublicCampaignSettings(): Promise<CampaignSettings> {
  try {
    const rows = await publicRequest('rest/v1/brandas_wrapped_campaign_settings?select=settings&id=eq.campaign&limit=1');
    return mergeSettingsWithDefaults(rows?.[0]?.settings || null);
  } catch { return getSandboxSettings(); }
}
export async function fetchPublicDemoStories(): Promise<PublishedStory[]> {
  try {
    const rows = await publicRequest('rest/v1/brandas_wrapped_stories?select=published_data&status=eq.published&is_demo=eq.true&limit=10');
    if (Array.isArray(rows) && rows.length) return rows.map((row: any) => mapPublished(row.published_data));
  } catch { /* built-in demos remain available */ }
  return DEMO_STORIES.map(toPublishedStory);
}
export async function fetchPublishedStoryBySlug(slug: string): Promise<PublishedStory | null> {
  const cleanSlug = slug.toLowerCase().trim();
  if (!cleanSlug || !/^[a-z0-9][a-z0-9-]{2,99}$/.test(cleanSlug)) return null;

  try {
    // Real recipient stories are resolved server-side. The browser never receives
    // direct SELECT access to private columns on the stories table.
    const response = await fetch('/api/public-story?slug=' + encodeURIComponent(cleanSlug), {
      method: 'GET',
      credentials: 'omit',
      cache: 'no-store',
    });
    if (response.status === 404) return null;
    const payload = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(payload.error || 'Could not load this story.');
    return payload.data ? mapPublished(payload.data) : null;
  } catch (error) {
    const demo = DEMO_STORIES.find((story) => story.slug === cleanSlug);
    if (demo) return toPublishedStory(demo);
    throw error;
  }
}
export async function resolveMediaUrl(imageUrl?: string): Promise<string> {
  if (!imageUrl) return '';
  const value = imageUrl.trim();
  if (!value) return '';
  if (/^(https?:\/\/|\/|blob:)/i.test(value)) return value;
  if (value.startsWith('media:')) {
    const mediaId = value.slice(6);
    if (mediaId.startsWith('local_')) {
      try { return localStorage.getItem('branders_media_' + mediaId) || ''; } catch { return ''; }
    }
    return '';
  }
  return value;
}

export async function trackAnalyticsEvent(storyId: string, slug: string, eventType: AnalyticsEventType, chapterNumber = 0, isDemoLocal = false): Promise<void> {
  if (isDemoLocal) return;
  try {
    await fetch('/api/track-event', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ storyId, slug, eventType, chapterNumber }),
      keepalive: true,
    });
  } catch { /* analytics must never interrupt the story */ }
}

export async function fetchAllStoriesAdmin(): Promise<StoryRecord[]> {
  return studioRequest<StoryRecord[]>('GET', 'stories');
}
export async function fetchAnalyticsEventsAdmin(): Promise<AnalyticsEventRecord[]> {
  return studioRequest<AnalyticsEventRecord[]>('GET', 'analytics');
}
export async function saveStoryAdmin(story: StoryRecord, ownerId: string, previousSlug?: string, isNew = false): Promise<StoryRecord> {
  return studioRequest<StoryRecord>('POST', 'save-story', { story: { ...story, ownerId } });
}
export async function deleteStoryAdmin(story: StoryRecord): Promise<void> {
  await studioRequest('POST', 'delete-story', { id: story.id });
}
export async function seedDemoStoriesAdmin(ownerId: string): Promise<StoryRecord[]> {
  const seeded: StoryRecord[] = [];
  for (const demo of DEMO_STORIES) {
    seeded.push(await saveStoryAdmin({ ...demo, ownerId, status: 'published', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), publishedAt: new Date().toISOString() }, ownerId, undefined, true));
  }
  return seeded;
}
export async function saveSettingsAdmin(settings: CampaignSettings): Promise<CampaignSettings> {
  return studioRequest<CampaignSettings>('POST', 'save-settings', { settings });
}

export async function compressImageToBlob(file: File, maxDim = 1600, quality = 0.84): Promise<{ blob: Blob; contentType: string; ext: string }> {
  const isPng = file.type === 'image/png';
  const isWebp = file.type === 'image/webp';
  const outputType = isPng ? 'image/png' : isWebp ? 'image/webp' : 'image/jpeg';
  const ext = isPng ? 'png' : isWebp ? 'webp' : 'jpg';
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image format.'));
      img.onload = () => {
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        if (!ctx) { reject(new Error('Image processing unavailable in this browser.')); return; }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (!blob) { reject(new Error('Failed to optimize image.')); return; }
          resolve({ blob, contentType: outputType, ext });
        }, outputType, isPng ? undefined : quality);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export async function uploadImageToStorage(file: File, storyId: string, folder: 'brand' | 'logo' | 'personal' | 'chapters', isSandbox: boolean, onProgress?: (percent: number) => void): Promise<string> {
  const maxDim = folder === 'logo' ? 800 : 1600;
  const quality = folder === 'logo' ? 0.9 : 0.82;
  const { blob, contentType } = await compressImageToBlob(file, maxDim, quality);
  if (isSandbox) return URL.createObjectURL(blob);
  if (blob.size > 3 * 1024 * 1024) throw new Error('Optimized image is over 3 MB. Choose a smaller image.');
  const bytes = new Uint8Array(await blob.arrayBuffer());
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize));
  }
  const base64 = btoa(binary);
  onProgress?.(15);
  const response = await fetch('/api/studio-media', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ storyId, folder, contentType, base64 }),
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok || !payload.url) throw new Error(payload.error || 'Image upload failed.');
  onProgress?.(100);
  return payload.url;
}

export async function deleteMediaAsset(imageUrl: string, isSandbox: boolean): Promise<void> {
  if (!imageUrl) return;
  if (imageUrl.startsWith('blob:')) { try { URL.revokeObjectURL(imageUrl); } catch { /* ignore */ } return; }
  const marker = '/storage/v1/object/public/brandas-wrapped-media/';
  const index = imageUrl.indexOf(marker);
  if (index < 0 || isSandbox) return;
  const path = imageUrl.slice(index + marker.length);
  try {
    await fetch('/api/studio-media', {
      method: 'DELETE',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path }),
    });
  } catch { /* cleanup failure is non-fatal */ }
}
