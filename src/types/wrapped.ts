export type RecipientCategory =
  | 'CLIENT'
  | 'REFERRER'
  | 'CONNECTOR'
  | 'COLLABORATOR'
  | 'SUPPORTER';

export type StoryStatus = 'draft' | 'published' | 'unpublished';

export type ChapterBackground =
  | 'cobalt'
  | 'deep-blue'
  | 'cream'
  | 'charcoal'
  | 'white';

export type ChapterType =
  | 'cover'
  | 'connection'
  | 'journey'
  | 'impact'
  | 'personal'
  | 'celebration'
  | 'closing';

export type AnimationName =
  | 'fade-rise'
  | 'typewriter'
  | 'word-reveal'
  | 'slide-left'
  | 'slide-right'
  | 'scale-reveal'
  | 'image-focus'
  | 'split-reveal'
  | 'blur-reveal'
  | 'staggered'
  | 'mask-reveal'
  | 'cinematic'
  | 'none';

export interface AnimationConfigObject {
  type: AnimationName;
  duration?: number;
  delay?: number;
  stagger?: number;
}

export type ChapterAnimation = AnimationName | AnimationConfigObject;

export type LayoutPreset =
  | 'editorial'
  | 'cinematic'
  | 'minimal'
  | 'bold-typographic'
  | 'immersive-photo'
  | 'celebration'
  | 'split-layout';

export type TypographyStyle =
  | 'serif'
  | 'sans'
  | 'editorial-bold'
  | 'italic-quote'
  | 'mono-display';

export type TextAlign = 'left' | 'center' | 'right';

export type ImagePlacement =
  | 'background'
  | 'right'
  | 'left'
  | 'top'
  | 'bottom'
  | 'center'
  | 'inline';

export type ImageTreatment =
  | 'natural'
  | 'darkened'
  | 'duotone'
  | 'framed'
  | 'rounded'
  | 'circle'
  | 'full-bleed';

export interface ChapterMedia {
  type: 'image' | 'logo';
  src: string;
  alt?: string;
  placement?: ImagePlacement;
  dimensions?: string;
  treatment?: ImageTreatment;
  aspectRatio?: string;
}

export type AnalyticsEventType =
  | 'story_opened'
  | 'chapter_viewed'
  | 'finale_viewed'
  | 'story_completed'
  | 'share_clicked'
  | 'brand_share_clicked'
  | 'contact_clicked'
  | 'enquiry_clicked'
  | 'referral_clicked';

export interface StoryMilestone {
  label: string;
  value: string;
  numericValue?: number;
  unit?: string;
}

export interface ShareCardConfig {
  includePrivateQuote: boolean;
  customQuote?: string;
  accentColor?: string;
}

export interface StoryChapter {
  id: string;
  chapterNumber: number;
  type: ChapterType;
  chapterTitle: string;
  headline: string;
  subtitle?: string;
  body: string;
  highlightedText?: string;
  closingNote?: string;
  animation?: ChapterAnimation;
  preset?: LayoutPreset;
  backgroundStyle: ChapterBackground;
  backgroundColor?: string;
  textColor?: string;
  accentColor?: string;
  typography?: TypographyStyle;
  textAlign?: TextAlign;
  layoutVariation?: string;
  media?: ChapterMedia;
  imageUrl?: string;
  isVisible: boolean;
}

export interface StoryRecord {
  id: string;
  ownerId: string;
  recipientName: string;
  displayName?: string;
  slug: string;
  category: RecipientCategory;
  brandName?: string;
  brandLogo?: string;
  brandImage?: string;
  personalImage?: string;
  status: StoryStatus;
  campaignYear: string;
  title: string;
  tagline: string;
  openingMessage?: string;
  theme: ChapterBackground;
  rawMessage: string;
  relationshipHistory?: string;
  projectName: string;
  services: string;
  timeline: string;
  referralInfo: string;
  personalNote: string;
  includePrivateOnShareCard: boolean;
  shareCard?: ShareCardConfig;
  isDemo: boolean;
  milestones: StoryMilestone[];
  chapters: StoryChapter[];
  publishedAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PublishedStory {
  storyId: string;
  slug: string;
  recipientFirstName: string;
  recipientName: string;
  displayName: string;
  category: RecipientCategory;
  brandName: string;
  brandLogo: string;
  brandImage: string;
  personalImage: string;
  campaignYear: string;
  title: string;
  tagline: string;
  openingMessage: string;
  theme: ChapterBackground;
  projectName: string;
  services: string;
  timeline: string;
  includePrivateOnShareCard: boolean;
  shareCardQuote: string;
  isDemo: boolean;
  milestones: StoryMilestone[];
  chapters: StoryChapter[];
  publishedAt: string;
  updatedAt: string;
}

export interface FinaleServiceItem {
  title: string;
  description: string;
}

export interface FinaleSettings {
  headline: string;
  supportingMessage: string;
  logoUrl: string;
  brandImageUrl: string;
  fromYear: string;
  toYear: string;
  services: FinaleServiceItem[];
}

export interface EnquirySettings {
  heading: string;
  supportingCopy: string;
  ctaLabel: string;
  whatsappDestination: string;
  preparedMessage: string;
}

export interface ReferralSettings {
  heading: string;
  supportingCopy: string;
  ctaLabel: string;
  preparedMessage: string;
  futureRewardStatus: 'inactive';
}

export interface OfferSettings {
  enabled: boolean;
  title: string;
  description: string;
  eligibleServices: string;
  startDate: string;
  endDate: string;
  terms: string;
  ctaLabel: string;
  ctaDestination: string;
}

export interface CampaignSettings {
  brandName: string;
  campaignYear: string;
  tagline: string;
  supportingStatement: string;
  primaryColor: string;
  deepBlueColor: string;
  accentColor: string;
  defaultTheme: ChapterBackground;
  logoText: string;
  whatsappUrl: string;
  contactLabel: string;
  shareMessage: string;
  officialCampaignUrl: string;
  brandShareMessage: string;
  finale: FinaleSettings;
  enquiry: EnquirySettings;
  referral: ReferralSettings;
  offer: OfferSettings;
  updatedAt: string;
}

export interface AnalyticsEventRecord {
  id: string;
  storyId: string;
  slug: string;
  eventType: AnalyticsEventType;
  chapterNumber: number;
  createdAt: string;
}

// External human-readable JSON import/export document shape
export interface StoryImportJSON {
  campaign?: {
    brandName?: string;
    year?: string;
    campaignTitle?: string;
  };
  recipient: {
    name: string;
    displayName?: string;
    category: RecipientCategory;
    brandName?: string;
    brandLogo?: string;
    brandImage?: string;
    personalImage?: string;
  };
  story: {
    slug?: string;
    title: string;
    tagline?: string;
    theme?: ChapterBackground;
    openingMessage?: string;
    appreciationMessage?: string;
    relationshipHistory?: string;
    projectName?: string;
    services?: string;
    timeline?: string;
    referralInfo?: string;
    personalNote?: string;
    milestones?: Array<{
      label: string;
      value: string | number;
      numericValue?: number;
      unit?: string;
    }>;
    statistics?: Array<{
      label: string;
      value: string | number;
      numericValue?: number;
      unit?: string;
    }>;
    shareCard?: {
      includePrivateQuote?: boolean;
      customQuote?: string;
      accentColor?: string;
    };
  };
  chapters: Array<{
    number: number;
    type: ChapterType;
    chapterTitle?: string;
    title: string;
    subtitle?: string;
    body: string;
    highlightedText?: string;
    closingNote?: string;
    animation?: ChapterAnimation;
    preset?: LayoutPreset;
    background?: ChapterBackground;
    backgroundColor?: string;
    textColor?: string;
    accentColor?: string;
    typography?: TypographyStyle;
    textAlign?: TextAlign;
    layoutVariation?: string;
    media?: ChapterMedia;
    isVisible?: boolean;
  }>;
}

export const CHAPTER_TYPES: Array<{
  value: ChapterType;
  label: string;
  defaultTitle: string;
  defaultAnimation: AnimationName;
  defaultPreset: LayoutPreset;
  defaultBg: ChapterBackground;
}> = [
  {
    value: 'cover',
    label: '01 · Introduction',
    defaultTitle: 'THE INTRODUCTION',
    defaultAnimation: 'word-reveal',
    defaultPreset: 'bold-typographic',
    defaultBg: 'cobalt',
  },
  {
    value: 'connection',
    label: '02 · Connection',
    defaultTitle: 'THE CONNECTION',
    defaultAnimation: 'slide-left',
    defaultPreset: 'split-layout',
    defaultBg: 'cream',
  },
  {
    value: 'journey',
    label: '03 · Journey',
    defaultTitle: 'THE JOURNEY',
    defaultAnimation: 'image-focus',
    defaultPreset: 'editorial',
    defaultBg: 'white',
  },
  {
    value: 'impact',
    label: '04 · Impact',
    defaultTitle: 'THE IMPACT',
    defaultAnimation: 'staggered',
    defaultPreset: 'cinematic',
    defaultBg: 'deep-blue',
  },
  {
    value: 'personal',
    label: '05 · Personal Touch',
    defaultTitle: 'THE PERSONAL TOUCH',
    defaultAnimation: 'typewriter',
    defaultPreset: 'minimal',
    defaultBg: 'charcoal',
  },
  {
    value: 'celebration',
    label: '06 · Brand Celebration',
    defaultTitle: 'THE CELEBRATION',
    defaultAnimation: 'scale-reveal',
    defaultPreset: 'celebration',
    defaultBg: 'cobalt',
  },
  {
    value: 'closing',
    label: '07 · Closing',
    defaultTitle: 'THE CLOSING',
    defaultAnimation: 'blur-reveal',
    defaultPreset: 'cinematic',
    defaultBg: 'deep-blue',
  },
];

export const ANIMATION_OPTIONS: Array<{
  value: AnimationName;
  label: string;
  hint: string;
}> = [
  { value: 'fade-rise', label: 'Fade Rise', hint: 'Soft upward fade entrance' },
  { value: 'typewriter', label: 'Typewriter', hint: 'Character-by-character typing reveal' },
  { value: 'word-reveal', label: 'Word Reveal', hint: 'Sequential masked headline words' },
  { value: 'slide-left', label: 'Slide Left', hint: 'Enters gracefully from the left' },
  { value: 'slide-right', label: 'Slide Right', hint: 'Enters gracefully from the right' },
  { value: 'scale-reveal', label: 'Scale Reveal', hint: 'Scales cleanly into focal view' },
  { value: 'image-focus', label: 'Image Focus', hint: 'Media resolves from soft focus' },
  { value: 'split-reveal', label: 'Split Reveal', hint: 'Separate staged headline and copy' },
  { value: 'blur-reveal', label: 'Blur Reveal', hint: 'Soft blur sharpening into crisp text' },
  { value: 'staggered', label: 'Staggered', hint: 'Sequential rhythmic element reveal' },
  { value: 'mask-reveal', label: 'Mask Reveal', hint: 'Editorial clipping wipe transition' },
  { value: 'cinematic', label: 'Cinematic', hint: 'Layered multi-stage deliberate entrance' },
  { value: 'none', label: 'None', hint: 'Instant display without motion' },
];

export const LAYOUT_PRESETS: Array<{
  value: LayoutPreset;
  label: string;
  description: string;
}> = [
  { value: 'editorial', label: 'Editorial', description: 'Balanced gallery reading grid' },
  { value: 'cinematic', label: 'Cinematic', description: 'Expansive contrast & dramatic scale' },
  { value: 'minimal', label: 'Minimal', description: 'Quiet spacious single-column focus' },
  { value: 'bold-typographic', label: 'Bold Typographic', description: 'Oversized headline centerpiece' },
  { value: 'immersive-photo', label: 'Immersive Photo', description: 'Full-bleed visual with contrast scrim' },
  { value: 'celebration', label: 'Celebration', description: 'Centered focal tribute framing' },
  { value: 'split-layout', label: 'Split Layout', description: 'Two-column balanced composition' },
];

export const TYPOGRAPHY_OPTIONS: Array<{ value: TypographyStyle; label: string }> = [
  { value: 'editorial-bold', label: 'Editorial Bold Serif' },
  { value: 'serif', label: 'Classic Serif' },
  { value: 'sans', label: 'Modern Sans' },
  { value: 'italic-quote', label: 'Italic Quote Serif' },
  { value: 'mono-display', label: 'Mono Display' },
];

export const FIELD_LIMITS = {
  recipientName: 120,
  brandName: 120,
  slug: 100,
  title: 160,
  tagline: 200,
  openingMessage: 600,
  rawMessage: 4000,
  relationshipHistory: 1500,
  projectName: 160,
  services: 300,
  timeline: 120,
  referralInfo: 1000,
  personalNote: 2000,
  headline: 160,
  subtitle: 200,
  chapterTitle: 48,
  body: 1200,
  highlightedText: 180,
  closingNote: 200,
  url: 800,
  maxMilestones: 8,
  maxChapters: 12,
} as const;

export const RECIPIENT_CATEGORIES: Array<{
  value: RecipientCategory;
  label: string;
  description: string;
}> = [
  {
    value: 'CLIENT',
    label: 'Client',
    description: 'Trust, patronage, collaboration, and delivered work.',
  },
  {
    value: 'REFERRER',
    label: 'Referrer',
    description: 'Recommendations, introductions, and referrals created.',
  },
  {
    value: 'CONNECTOR',
    label: 'Connector',
    description: 'Bridging Brandas Media to key people, rooms, or opportunities.',
  },
  {
    value: 'COLLABORATOR',
    label: 'Collaborator',
    description: 'Shared creativity, teamwork, and creative partnerships.',
  },
  {
    value: 'SUPPORTER',
    label: 'Supporter',
    description: 'Encouragement, belief, advocacy, and meaningful backing.',
  },
];

export const CHAPTER_THEMES: Record<
  ChapterBackground,
  {
    label: string;
    bg: string;
    text: string;
    mutedText: string;
    accent: string;
    accentText: string;
    hairline: string;
    swatch: string;
    darkChrome: boolean;
  }
> = {
  cobalt: {
    label: 'Electric Cobalt',
    bg: 'bg-[#253FE0]',
    text: 'text-[#FFFFFF]',
    mutedText: 'text-[#FFFFFF]/88',
    accent: 'text-[#FFD52F]',
    accentText: 'text-[#171717]',
    hairline: 'border-[#FFFFFF]/22',
    swatch: '#253FE0',
    darkChrome: true,
  },
  'deep-blue': {
    label: 'Deep Blue',
    bg: 'bg-[#172CB5]',
    text: 'text-[#FFFFFF]',
    mutedText: 'text-[#FFFFFF]/88',
    accent: 'text-[#FFD52F]',
    accentText: 'text-[#171717]',
    hairline: 'border-[#FFFFFF]/22',
    swatch: '#172CB5',
    darkChrome: true,
  },
  cream: {
    label: 'Warm Cream',
    bg: 'bg-[#F5F0E7]',
    text: 'text-[#171717]',
    mutedText: 'text-[#171717]/80',
    accent: 'text-[#253FE0]',
    accentText: 'text-[#FFFFFF]',
    hairline: 'border-[#171717]/15',
    swatch: '#F5F0E7',
    darkChrome: false,
  },
  charcoal: {
    label: 'Charcoal',
    bg: 'bg-[#171717]',
    text: 'text-[#F5F0E7]',
    mutedText: 'text-[#F5F0E7]/85',
    accent: 'text-[#FFD52F]',
    accentText: 'text-[#171717]',
    hairline: 'border-[#FFFFFF]/18',
    swatch: '#171717',
    darkChrome: true,
  },
  white: {
    label: 'Gallery White',
    bg: 'bg-[#FFFFFF]',
    text: 'text-[#171717]',
    mutedText: 'text-[#171717]/78',
    accent: 'text-[#253FE0]',
    accentText: 'text-[#FFFFFF]',
    hairline: 'border-[#171717]/12',
    swatch: '#FFFFFF',
    darkChrome: false,
  },
};

export function normalizeAnimation(
  anim: ChapterAnimation | undefined,
  fallback: AnimationName
): Required<AnimationConfigObject> {
  if (!anim) {
    return { type: fallback, duration: 0.65, delay: 0.08, stagger: 0.055 };
  }
  if (typeof anim === 'string') {
    return {
      type: anim,
      duration: anim === 'typewriter' ? 1.45 : anim === 'cinematic' ? 0.9 : 0.65,
      delay: 0.08,
      stagger: anim === 'staggered' ? 0.11 : 0.055,
    };
  }
  return {
    type: anim.type || fallback,
    duration: typeof anim.duration === 'number' ? anim.duration : 0.65,
    delay: typeof anim.delay === 'number' ? anim.delay : 0.08,
    stagger: typeof anim.stagger === 'number' ? anim.stagger : 0.055,
  };
}

export function inferChapterType(ch: Partial<StoryChapter>, index: number): ChapterType {
  if (
    ch.type &&
    ['cover', 'connection', 'journey', 'impact', 'personal', 'celebration', 'closing'].includes(
      ch.type
    )
  ) {
    return ch.type;
  }
  const title = String(ch.chapterTitle || '').toUpperCase();
  if (title.includes('INTRO') || title.includes('OPENING') || index === 0) return 'cover';
  if (title.includes('CONNECTION') || index === 1) return 'connection';
  if (title.includes('JOURNEY') || title.includes('CREATED') || title.includes('MOTION') || title.includes('SHOWED') || index === 2) return 'journey';
  if (title.includes('IMPACT') || index === 3) return 'impact';
  if (title.includes('PERSONAL') || title.includes('HUMAN') || index === 4) return 'personal';
  if (title.includes('CELEBRAT') || title.includes('NEXT') || index === 5) return 'celebration';
  return 'closing';
}

export function sanitizeSlug(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
}

function secureRandomHex(byteLength: number): string {
  const bytes = new Uint8Array(byteLength);
  if (typeof globalThis.crypto?.getRandomValues !== 'function') {
    throw new Error('Secure link generation requires a browser with Web Crypto support.');
  }
  globalThis.crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function generateUniqueSlug(_name: string): string {
  // Do not expose recipient names or predictable metadata in a public share URL.
  return `greeting-${secureRandomHex(16)}`;
}

export function generateDocId(prefix = 'story'): string {
  const ts = Date.now().toString(36);
  return `${prefix}_${ts}_${secureRandomHex(8)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] || fullName.trim() || 'Friend';
}

export function toPublishedStory(story: StoryRecord): PublishedStory {
  const visibleChapters = [...(story.chapters || [])]
    .filter((ch) => ch.isVisible !== false)
    .sort((a, b) => a.chapterNumber - b.chapterNumber)
    .map((ch, idx) => {
      const animation = typeof ch.animation === 'string'
        ? ch.animation
        : ch.animation
          ? {
              type: ch.animation.type,
              ...(typeof ch.animation.duration === 'number' ? { duration: ch.animation.duration } : {}),
              ...(typeof ch.animation.delay === 'number' ? { delay: ch.animation.delay } : {}),
              ...(typeof ch.animation.stagger === 'number' ? { stagger: ch.animation.stagger } : {}),
            }
          : undefined;
      const media = ch.media
        ? {
            type: ch.media.type,
            src: ch.media.src,
            ...(ch.media.alt ? { alt: ch.media.alt } : {}),
            ...(ch.media.placement ? { placement: ch.media.placement } : {}),
            ...(ch.media.dimensions ? { dimensions: ch.media.dimensions } : {}),
            ...(ch.media.treatment ? { treatment: ch.media.treatment } : {}),
            ...(ch.media.aspectRatio ? { aspectRatio: ch.media.aspectRatio } : {}),
          }
        : undefined;

      return {
        id: ch.id,
        chapterNumber: idx + 1,
        type: inferChapterType(ch, idx),
        chapterTitle: ch.chapterTitle,
        headline: ch.headline,
        subtitle: ch.subtitle || '',
        body: ch.body || '',
        highlightedText: ch.highlightedText || '',
        closingNote: ch.closingNote || '',
        ...(animation ? { animation } : {}),
        ...(ch.preset ? { preset: ch.preset } : {}),
        backgroundStyle: ch.backgroundStyle,
        ...(ch.backgroundColor ? { backgroundColor: ch.backgroundColor } : {}),
        ...(ch.textColor ? { textColor: ch.textColor } : {}),
        ...(ch.accentColor ? { accentColor: ch.accentColor } : {}),
        ...(ch.typography ? { typography: ch.typography } : {}),
        ...(ch.textAlign ? { textAlign: ch.textAlign } : {}),
        ...(ch.layoutVariation ? { layoutVariation: ch.layoutVariation } : {}),
        ...(media ? { media } : {}),
        ...(ch.imageUrl ? { imageUrl: ch.imageUrl } : {}),
        isVisible: true,
      };
    });

  const personalCh =
    visibleChapters.find((ch) => ch.type === 'personal') || visibleChapters[4];

  const shareCardAllowed = Boolean(
    story.shareCard?.includePrivateQuote ?? story.includePrivateOnShareCard
  );
  const quoteSource = shareCardAllowed
    ? (
        story.shareCard?.customQuote ||
        personalCh?.highlightedText ||
        story.personalNote ||
        story.rawMessage ||
        ''
      ).slice(0, 280)
    : '';

  return {
    storyId: story.id,
    slug: story.slug,
    recipientFirstName: getFirstName(story.displayName || story.recipientName),
    recipientName: story.recipientName,
    displayName: story.displayName || story.recipientName,
    category: story.category,
    brandName: story.brandName || '',
    brandLogo: story.brandLogo || '',
    brandImage: story.brandImage || '',
    personalImage: story.personalImage || '',
    campaignYear: story.campaignYear,
    title: story.title,
    tagline: story.tagline || 'Your story. Our gratitude. One shared journey.',
    openingMessage: story.openingMessage || '',
    theme: story.theme,
    projectName: story.projectName || '',
    services: story.services || '',
    timeline: story.timeline || '',
    includePrivateOnShareCard: shareCardAllowed,
    shareCardQuote: quoteSource,
    isDemo: Boolean(story.isDemo),
    milestones: (story.milestones || []).slice(0, 8).map((item) => ({
      label: item.label,
      value: item.value,
      ...(typeof item.numericValue === 'number' ? { numericValue: item.numericValue } : {}),
      ...(item.unit ? { unit: item.unit } : {}),
    })),
    chapters: visibleChapters,
    publishedAt: story.publishedAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export function normalizeExternalUrl(raw?: string): string {
  const trimmed = String(raw || '').trim();
  if (!trimmed) return '';
  if (/^(javascript|data|vbscript):/i.test(trimmed)) return '';
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return '';
  } catch {
    return '';
  }
}

export function buildWhatsAppDestination(destination?: string, message?: string): string {
  const raw = String(destination || '').trim();
  if (!raw) return '';

  // Accept raw international phone number (digits, +, spaces, hyphens)
  if (/^\+?[\d\s\-()]{7,20}$/.test(raw)) {
    const digits = raw.replace(/\D/g, '');
    if (digits.length < 7) return '';
    const base = `https://wa.me/${digits}`;
    return message?.trim() ? `${base}?text=${encodeURIComponent(message.trim())}` : base;
  }

  // Or accept verified https://wa.me/... or https://api.whatsapp.com/... or custom enquiry HTTPS URL
  const safe = normalizeExternalUrl(raw);
  if (!safe) return '';
  try {
    const parsed = new URL(safe);
    if (
      message?.trim() &&
      (parsed.hostname === 'wa.me' || parsed.hostname.endsWith('whatsapp.com'))
    ) {
      parsed.searchParams.set('text', message.trim());
      return parsed.toString();
    }
    return safe;
  } catch {
    return '';
  }
}

export function isOfferActive(offer?: OfferSettings | null): boolean {
  if (!offer || !offer.enabled) return false;
  if (!offer.title?.trim() || !offer.description?.trim()) return false;
  const now = Date.now();
  if (offer.startDate) {
    const startMs = Date.parse(offer.startDate);
    if (Number.isFinite(startMs) && now < startMs) return false;
  }
  if (offer.endDate) {
    const endMs = Date.parse(offer.endDate);
    // Treat end date inclusive through end of day UTC
    if (Number.isFinite(endMs) && now > endMs + 86_400_000) return false;
  }
  return true;
}

export const DEFAULT_FINALE_SERVICES: FinaleServiceItem[] = [
  {
    title: 'Creative branding and design',
    description: 'Distinctive brand identities, visual systems, and creative direction built to endure.',
  },
  {
    title: 'Websites and digital experiences',
    description: 'Fast, expressive digital platforms and interactive brand stories tailored for every screen.',
  },
  {
    title: 'AI and intelligent solutions',
    description: 'Practical AI-enabled workflows and intelligent tools shaped around real business needs.',
  },
  {
    title: 'Technology and innovation',
    description: 'Custom digital products and forward-thinking engineering that move organizations ahead.',
  },
];

export const DEFAULT_SETTINGS: CampaignSettings = {
  brandName: 'Brandas Media',
  campaignYear: '2026',
  tagline: 'THE PEOPLE BEHIND THE PROGRESS.',
  supportingStatement: 'Your story. Our gratitude. One shared journey.',
  primaryColor: '#253FE0',
  deepBlueColor: '#172CB5',
  accentColor: '#FFD52F',
  defaultTheme: 'cobalt',
  logoText: 'BRANDAS MEDIA',
  whatsappUrl: '',
  contactLabel: 'Say hello',
  shareMessage:
    'I just experienced my Brandas Media Wrapped 2026. It was a beautiful reminder of the people, projects and moments that made this year meaningful.',
  officialCampaignUrl: 'https://www.brandas.com.ng/new-year-2027/',
  brandShareMessage:
    'I recently experienced Brandas Media Wrapped 2026 and thought you might like to discover what Brandas Media is building. They work across creative branding, digital experiences, AI solutions and technology.',
  finale: {
    headline: 'The next chapter is ours to create.',
    supportingMessage:
      "Thank you for being part of our journey. As we step into 2027, we're excited about the ideas, businesses, relationships and possibilities ahead.",
    logoUrl: '',
    brandImageUrl: '',
    fromYear: '2026',
    toYear: '2027',
    services: DEFAULT_FINALE_SERVICES,
  },
  enquiry: {
    heading: 'Create an experience like this for your business.',
    supportingCopy:
      'Want to make your customers, clients or team feel special? Imagine giving them a personalised experience like this to celebrate your business relationships, milestones and achievements. Brandas Media can create one for your business.',
    ctaLabel: 'Create This for My Business',
    whatsappDestination: '',
    preparedMessage:
      "Hello! I saw the Brandas Media Wrapped experience and I'm interested in creating something similar for my business. I'd like to know more.",
  },
  referral: {
    heading: 'Know someone who could use what we do?',
    supportingCopy:
      "If someone comes to mind, we'd appreciate an introduction. Your recommendation could help us connect with a business or individual who needs the kind of work we do.",
    ctaLabel: 'Introduce Someone',
    preparedMessage:
      "Hello! I'd like to introduce you to Brandas Media. They work across branding, creative design, websites, digital experiences and AI-powered solutions. I thought their work might be relevant to something you're exploring.",
    futureRewardStatus: 'inactive',
  },
  offer: {
    enabled: false,
    title: '',
    description: '',
    eligibleServices: '',
    startDate: '',
    endDate: '',
    terms: '',
    ctaLabel: '',
    ctaDestination: '',
  },
  updatedAt: new Date().toISOString(),
};
