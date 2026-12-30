import {
  ANIMATION_OPTIONS,
  CHAPTER_TYPES,
  FIELD_LIMITS,
  LAYOUT_PRESETS,
  RECIPIENT_CATEGORIES,
  TYPOGRAPHY_OPTIONS,
  generateDocId,
  generateUniqueSlug,
  sanitizeSlug,
  type AnimationConfigObject,
  type AnimationName,
  type CampaignSettings,
  type ChapterAnimation,
  type ChapterBackground,
  type ChapterMedia,
  type ChapterType,
  type LayoutPreset,
  type RecipientCategory,
  type StoryImportJSON,
  type StoryMilestone,
  type StoryRecord,
  type TextAlign,
  type TypographyStyle,
} from '../types/wrapped';

export interface ValidationError {
  path: string;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  stories: StoryImportJSON[];
  errors: ValidationError[];
}

const VALID_CATEGORIES = new Set(RECIPIENT_CATEGORIES.map((c) => c.value));
const VALID_THEMES = new Set<ChapterBackground>(['cobalt', 'deep-blue', 'cream', 'charcoal', 'white']);
const VALID_CHAPTER_TYPES = new Set<ChapterType>(CHAPTER_TYPES.map((c) => c.value));
const VALID_ANIMATIONS = new Set<AnimationName>(ANIMATION_OPTIONS.map((a) => a.value));
const VALID_PRESETS = new Set<LayoutPreset>(LAYOUT_PRESETS.map((p) => p.value));
const VALID_TYPOGRAPHY = new Set<TypographyStyle>(TYPOGRAPHY_OPTIONS.map((t) => t.value));
const VALID_ALIGN = new Set<TextAlign>(['left', 'center', 'right']);
const VALID_PLACEMENTS = new Set(['background', 'right', 'left', 'top', 'bottom', 'center', 'inline']);
const VALID_TREATMENTS = new Set(['natural', 'darkened', 'duotone', 'framed', 'rounded', 'circle', 'full-bleed']);
const HEX_COLOR_RE = /^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;
const SLUG_RE = /^[a-z0-9][a-z0-9-]*$/;

export function isValidImageReference(src: string): boolean {
  const trimmed = src.trim();
  if (!trimmed) return true;
  if (trimmed.length > FIELD_LIMITS.url) return false;
  if (/^javascript:/i.test(trimmed)) return false;
  if (/^data:/i.test(trimmed)) return false; // Never embed Base64 images in JSON / Firestore
  if (trimmed.startsWith('/')) return true;
  if (trimmed.startsWith('media:')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function validateAnimationField(
  anim: unknown,
  path: string,
  errors: ValidationError[]
): ChapterAnimation | undefined {
  if (anim === undefined || anim === null || anim === '') return undefined;
  if (typeof anim === 'string') {
    if (!VALID_ANIMATIONS.has(anim as AnimationName)) {
      errors.push({
        path,
        message: `Invalid animation "${anim}". Allowed: ${Array.from(VALID_ANIMATIONS).join(', ')}.`,
      });
      return undefined;
    }
    return anim as AnimationName;
  }
  if (typeof anim === 'object' && !Array.isArray(anim)) {
    const obj = anim as Record<string, unknown>;
    if (typeof obj.type !== 'string' || !VALID_ANIMATIONS.has(obj.type as AnimationName)) {
      errors.push({
        path: `${path}.type`,
        message: `Invalid animation type "${String(obj.type ?? '')}". Allowed: ${Array.from(VALID_ANIMATIONS).join(', ')}.`,
      });
      return undefined;
    }
    const clean: AnimationConfigObject = { type: obj.type as AnimationName };
    if (obj.duration !== undefined) {
      if (typeof obj.duration !== 'number' || obj.duration < 0 || obj.duration > 6) {
        errors.push({ path: `${path}.duration`, message: 'Animation duration must be a number between 0 and 6 seconds.' });
      } else {
        clean.duration = obj.duration;
      }
    }
    if (obj.delay !== undefined) {
      if (typeof obj.delay !== 'number' || obj.delay < 0 || obj.delay > 3) {
        errors.push({ path: `${path}.delay`, message: 'Animation delay must be a number between 0 and 3 seconds.' });
      } else {
        clean.delay = obj.delay;
      }
    }
    if (obj.stagger !== undefined) {
      if (typeof obj.stagger !== 'number' || obj.stagger < 0 || obj.stagger > 0.5) {
        errors.push({ path: `${path}.stagger`, message: 'Animation stagger must be a number between 0 and 0.5 seconds.' });
      } else {
        clean.stagger = obj.stagger;
      }
    }
    return clean;
  }
  errors.push({ path, message: 'Animation must be a string name or an object with a "type" field.' });
  return undefined;
}

function validateSingleStory(
  raw: unknown,
  prefix: string,
  errors: ValidationError[]
): StoryImportJSON | null {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    errors.push({ path: prefix || 'root', message: 'Story must be a JSON object.' });
    return null;
  }

  const doc = raw as Record<string, any>;
  const p = (field: string) => (prefix ? `${prefix}.${field}` : field);
  const startErrorCount = errors.length;

  // Validate recipient
  if (!doc.recipient || typeof doc.recipient !== 'object') {
    errors.push({ path: p('recipient'), message: 'Missing required "recipient" object.' });
  } else {
    if (typeof doc.recipient.name !== 'string' || !doc.recipient.name.trim()) {
      errors.push({ path: p('recipient.name'), message: 'Recipient name is required.' });
    } else if (doc.recipient.name.length > FIELD_LIMITS.recipientName) {
      errors.push({ path: p('recipient.name'), message: `Recipient name cannot exceed ${FIELD_LIMITS.recipientName} characters.` });
    }

    const cat = String(doc.recipient.category || '').toUpperCase();
    if (!VALID_CATEGORIES.has(cat as RecipientCategory)) {
      errors.push({
        path: p('recipient.category'),
        message: `Invalid category "${String(doc.recipient.category ?? '')}". Use CLIENT, REFERRER, CONNECTOR, COLLABORATOR, or SUPPORTER.`,
      });
    }

    for (const imgField of ['brandLogo', 'brandImage', 'personalImage'] as const) {
      const val = doc.recipient[imgField];
      if (val !== undefined && val !== null && val !== '') {
        if (typeof val !== 'string' || !isValidImageReference(val)) {
          errors.push({
            path: p(`recipient.${imgField}`),
            message: 'Must be a valid http(s) URL or root-relative "/..." path. Base64 data URLs are not allowed.',
          });
        }
      }
    }
  }

  // Validate story wrapper
  if (!doc.story || typeof doc.story !== 'object') {
    errors.push({ path: p('story'), message: 'Missing required "story" object.' });
  } else {
    if (typeof doc.story.title !== 'string' || !doc.story.title.trim()) {
      errors.push({ path: p('story.title'), message: 'Story title is required.' });
    }
    if (doc.story.slug !== undefined && doc.story.slug !== '') {
      if (typeof doc.story.slug !== 'string' || !SLUG_RE.test(doc.story.slug)) {
        errors.push({ path: p('story.slug'), message: 'Slug must use lowercase letters, numbers, and hyphens only.' });
      }
    }
    if (doc.story.theme !== undefined && !VALID_THEMES.has(doc.story.theme)) {
      errors.push({
        path: p('story.theme'),
        message: `Invalid theme "${String(doc.story.theme)}". Allowed: cobalt, deep-blue, cream, charcoal, white.`,
      });
    }

    for (const statKey of ['statistics', 'milestones'] as const) {
      const list = doc.story[statKey];
      if (list !== undefined) {
        if (!Array.isArray(list)) {
          errors.push({ path: p(`story.${statKey}`), message: `${statKey} must be an array.` });
        } else if (list.length > FIELD_LIMITS.maxMilestones) {
          errors.push({ path: p(`story.${statKey}`), message: `Maximum ${FIELD_LIMITS.maxMilestones} ${statKey} allowed.` });
        } else {
          list.forEach((item: any, idx: number) => {
            if (!item || typeof item !== 'object' || !String(item.label ?? '').trim() || item.value === undefined) {
              errors.push({
                path: p(`story.${statKey}[${idx}]`),
                message: 'Each statistic must include both "label" and "value".',
              });
            }
          });
        }
      }
    }
  }

  // Validate chapters
  if (!Array.isArray(doc.chapters) || doc.chapters.length === 0) {
    errors.push({ path: p('chapters'), message: 'At least one chapter is required inside the "chapters" array.' });
  } else if (doc.chapters.length > FIELD_LIMITS.maxChapters) {
    errors.push({ path: p('chapters'), message: `Maximum ${FIELD_LIMITS.maxChapters} chapters allowed.` });
  } else {
    doc.chapters.forEach((ch: any, idx: number) => {
      const cp = p(`chapters[${idx}]`);
      if (!ch || typeof ch !== 'object') {
        errors.push({ path: cp, message: 'Chapter must be a JSON object.' });
        return;
      }
      if (typeof ch.number !== 'number' || !Number.isInteger(ch.number) || ch.number < 1) {
        errors.push({ path: `${cp}.number`, message: 'Chapter number must be a positive integer.' });
      }
      if (!ch.type || !VALID_CHAPTER_TYPES.has(ch.type)) {
        errors.push({
          path: `${cp}.type`,
          message: `Unsupported chapter type "${String(ch.type ?? '')}". Allowed: ${Array.from(VALID_CHAPTER_TYPES).join(', ')}.`,
        });
      }
      if (typeof ch.title !== 'string' || !ch.title.trim()) {
        errors.push({ path: `${cp}.title`, message: 'Chapter title (headline) is required.' });
      }
      if (ch.body !== undefined && typeof ch.body !== 'string') {
        errors.push({ path: `${cp}.body`, message: 'Chapter body must be a string.' });
      }
      if (ch.background !== undefined && !VALID_THEMES.has(ch.background)) {
        errors.push({ path: `${cp}.background`, message: `Invalid background theme "${String(ch.background)}".` });
      }
      if (ch.preset !== undefined && !VALID_PRESETS.has(ch.preset)) {
        errors.push({
          path: `${cp}.preset`,
          message: `Invalid preset "${String(ch.preset)}". Allowed: ${Array.from(VALID_PRESETS).join(', ')}.`,
        });
      }
      if (ch.typography !== undefined && !VALID_TYPOGRAPHY.has(ch.typography)) {
        errors.push({ path: `${cp}.typography`, message: `Invalid typography style "${String(ch.typography)}".` });
      }
      if (ch.textAlign !== undefined && !VALID_ALIGN.has(ch.textAlign)) {
        errors.push({ path: `${cp}.textAlign`, message: `Invalid textAlign "${String(ch.textAlign)}". Use left, center, or right.` });
      }
      for (const colorKey of ['backgroundColor', 'textColor', 'accentColor'] as const) {
        if (ch[colorKey] !== undefined && ch[colorKey] !== '' && !HEX_COLOR_RE.test(String(ch[colorKey]))) {
          errors.push({ path: `${cp}.${colorKey}`, message: `Color "${String(ch[colorKey])}" must be a valid hex code (e.g. #253FE0).` });
        }
      }
      validateAnimationField(ch.animation, `${cp}.animation`, errors);

      if (ch.media !== undefined && ch.media !== null) {
        if (typeof ch.media !== 'object' || Array.isArray(ch.media)) {
          errors.push({ path: `${cp}.media`, message: 'Media must be an object with "type" and "src".' });
        } else {
          if (ch.media.type !== 'image' && ch.media.type !== 'logo') {
            errors.push({ path: `${cp}.media.type`, message: 'Media type must be "image" or "logo".' });
          }
          if (typeof ch.media.src !== 'string' || !ch.media.src.trim() || !isValidImageReference(ch.media.src)) {
            errors.push({
              path: `${cp}.media.src`,
              message: 'Media src must be a valid http(s) URL or root-relative "/..." path. Base64 data URLs are not allowed.',
            });
          }
          if (ch.media.placement && !VALID_PLACEMENTS.has(ch.media.placement)) {
            errors.push({ path: `${cp}.media.placement`, message: `Invalid media placement "${String(ch.media.placement)}".` });
          }
          if (ch.media.treatment && !VALID_TREATMENTS.has(ch.media.treatment)) {
            errors.push({ path: `${cp}.media.treatment`, message: `Invalid media treatment "${String(ch.media.treatment)}".` });
          }
        }
      }
    });
  }

  if (errors.length > startErrorCount) {
    return null;
  }

  return doc as StoryImportJSON;
}

export function parseAndValidateStoryImport(rawText: string): ValidationResult {
  const errors: ValidationError[] = [];
  if (!rawText.trim()) {
    return {
      valid: false,
      stories: [],
      errors: [{ path: 'json', message: 'Paste or upload a JSON story document first.' }],
    };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch (err: any) {
    return {
      valid: false,
      stories: [],
      errors: [{ path: 'json', message: `Malformed JSON: ${err?.message || 'Could not parse input.'}` }],
    };
  }

  const stories: StoryImportJSON[] = [];

  if (Array.isArray(parsed)) {
    if (parsed.length === 0) {
      return { valid: false, stories: [], errors: [{ path: 'root', message: 'JSON array must contain at least one story.' }] };
    }
    parsed.forEach((item, idx) => {
      const validDoc = validateSingleStory(item, `[${idx}]`, errors);
      if (validDoc) stories.push(validDoc);
    });
  } else if (parsed && typeof parsed === 'object' && Array.isArray((parsed as any).stories)) {
    const list = (parsed as any).stories as unknown[];
    if (list.length === 0) {
      return { valid: false, stories: [], errors: [{ path: 'stories', message: '"stories" collection must contain at least one story.' }] };
    }
    list.forEach((item, idx) => {
      const validDoc = validateSingleStory(item, `stories[${idx}]`, errors);
      if (validDoc) stories.push(validDoc);
    });
  } else {
    const single = validateSingleStory(parsed, '', errors);
    if (single) stories.push(single);
  }

  return {
    valid: errors.length === 0 && stories.length > 0,
    stories,
    errors,
  };
}

export function importJsonToStoryRecord(
  doc: StoryImportJSON,
  ownerId: string,
  settings: CampaignSettings,
  overrides?: { id?: string; slug?: string; forceUniqueSlug?: boolean }
): StoryRecord {
  const now = new Date().toISOString();
  const recipientName = doc.recipient.name.trim();
  const category = String(doc.recipient.category).toUpperCase() as RecipientCategory;
  const campaignYear = doc.campaign?.year || settings.campaignYear || '2026';

  const baseSlug = doc.story.slug ? sanitizeSlug(doc.story.slug) : '';
  const slug = overrides?.forceUniqueSlug
    ? generateUniqueSlug(doc.recipient.brandName || recipientName)
    : overrides?.slug || (baseSlug.length >= 3 ? baseSlug : generateUniqueSlug(recipientName));

  const rawStats = [...(doc.story.statistics || []), ...(doc.story.milestones || [])].slice(
    0,
    FIELD_LIMITS.maxMilestones
  );
  const milestones: StoryMilestone[] = rawStats.map((s) => {
    const valueStr = String(s.value ?? '').slice(0, 40);
    const parsedNum =
      typeof s.numericValue === 'number'
        ? s.numericValue
        : typeof s.value === 'number'
        ? s.value
        : /\d/.test(valueStr)
        ? Number(valueStr.replace(/[^\d.]/g, ''))
        : undefined;
    return {
      label: String(s.label).trim().slice(0, 60),
      value: valueStr,
      ...(typeof parsedNum === 'number' && Number.isFinite(parsedNum)
        ? { numericValue: parsedNum }
        : {}),
      ...(s.unit ? { unit: String(s.unit).slice(0, 20) } : {}),
    };
  });

  const sortedChapters = [...doc.chapters]
    .sort((a, b) => a.number - b.number)
    .slice(0, FIELD_LIMITS.maxChapters)
    .map((ch, idx) => {
      const meta = CHAPTER_TYPES.find((t) => t.value === ch.type) || CHAPTER_TYPES[Math.min(idx, 6)];
      const media: ChapterMedia | undefined = ch.media
        ? {
            type: ch.media.type,
            src: ch.media.src.trim(),
            alt: ch.media.alt || ch.title,
            ...(ch.media.placement ? { placement: ch.media.placement } : {}),
            ...(ch.media.dimensions ? { dimensions: ch.media.dimensions } : {}),
            ...(ch.media.treatment ? { treatment: ch.media.treatment } : {}),
            ...(ch.media.aspectRatio ? { aspectRatio: ch.media.aspectRatio } : {}),
          }
        : undefined;

      return {
        id: `ch-${idx + 1}`,
        chapterNumber: idx + 1,
        type: ch.type,
        chapterTitle: (ch.chapterTitle || meta.defaultTitle).toUpperCase().slice(0, FIELD_LIMITS.chapterTitle),
        headline: ch.title.trim().slice(0, FIELD_LIMITS.headline),
        subtitle: (ch.subtitle || '').slice(0, FIELD_LIMITS.subtitle),
        body: (ch.body || '').slice(0, FIELD_LIMITS.body),
        highlightedText: (ch.highlightedText || '').slice(0, FIELD_LIMITS.highlightedText),
        closingNote: (ch.closingNote || '').slice(0, FIELD_LIMITS.closingNote),
        animation: ch.animation || meta.defaultAnimation,
        preset: ch.preset || meta.defaultPreset,
        backgroundStyle: ch.background || meta.defaultBg,
        ...(ch.backgroundColor ? { backgroundColor: ch.backgroundColor } : {}),
        ...(ch.textColor ? { textColor: ch.textColor } : {}),
        ...(ch.accentColor ? { accentColor: ch.accentColor } : {}),
        ...(ch.typography ? { typography: ch.typography } : {}),
        ...(ch.textAlign ? { textAlign: ch.textAlign } : {}),
        ...(ch.layoutVariation ? { layoutVariation: ch.layoutVariation } : {}),
        ...(media ? { media, imageUrl: media.src } : { imageUrl: '' }),
        isVisible: ch.isVisible !== false,
      };
    });

  const includeQuote = Boolean(doc.story.shareCard?.includePrivateQuote);

  return {
    id: overrides?.id || generateDocId('story'),
    ownerId,
    recipientName,
    displayName: (doc.recipient.displayName || recipientName).slice(0, FIELD_LIMITS.recipientName),
    slug,
    category,
    brandName: (doc.recipient.brandName || '').slice(0, FIELD_LIMITS.brandName),
    brandLogo: doc.recipient.brandLogo || '',
    brandImage: doc.recipient.brandImage || '',
    personalImage: doc.recipient.personalImage || '',
    status: 'draft', // NEVER auto-publish imported records
    campaignYear,
    title: doc.story.title.trim().slice(0, FIELD_LIMITS.title),
    tagline: (doc.story.tagline || settings.supportingStatement || '').slice(0, FIELD_LIMITS.tagline),
    openingMessage: (doc.story.openingMessage || '').slice(0, FIELD_LIMITS.openingMessage),
    theme: doc.story.theme || settings.defaultTheme || 'cobalt',
    rawMessage: (doc.story.appreciationMessage || '').slice(0, FIELD_LIMITS.rawMessage),
    relationshipHistory: (doc.story.relationshipHistory || '').slice(0, FIELD_LIMITS.relationshipHistory),
    projectName: (doc.story.projectName || '').slice(0, FIELD_LIMITS.projectName),
    services: (doc.story.services || '').slice(0, FIELD_LIMITS.services),
    timeline: (doc.story.timeline || '').slice(0, FIELD_LIMITS.timeline),
    referralInfo: (doc.story.referralInfo || '').slice(0, FIELD_LIMITS.referralInfo),
    personalNote: (doc.story.personalNote || '').slice(0, FIELD_LIMITS.personalNote),
    includePrivateOnShareCard: includeQuote,
    shareCard: {
      includePrivateQuote: includeQuote,
      customQuote: doc.story.shareCard?.customQuote || '',
      accentColor: doc.story.shareCard?.accentColor || '',
    },
    isDemo: false,
    milestones,
    chapters: sortedChapters,
    publishedAt: null,
    createdAt: now,
    updatedAt: now,
  };
}

export function storyRecordToExportJson(story: StoryRecord, settings: CampaignSettings): StoryImportJSON {
  return {
    campaign: {
      brandName: settings.brandName || 'Brandas Media',
      year: story.campaignYear,
      campaignTitle: `${settings.brandName || 'Brandas Media'} Wrapped ${story.campaignYear}`,
    },
    recipient: {
      name: story.recipientName,
      displayName: story.displayName || story.recipientName,
      category: story.category,
      brandName: story.brandName || '',
      brandLogo: story.brandLogo || '',
      brandImage: story.brandImage || '',
      personalImage: story.personalImage || '',
    },
    story: {
      slug: story.slug,
      title: story.title,
      tagline: story.tagline,
      theme: story.theme,
      openingMessage: story.openingMessage || '',
      appreciationMessage: story.rawMessage || '',
      relationshipHistory: story.relationshipHistory || '',
      projectName: story.projectName || '',
      services: story.services || '',
      timeline: story.timeline || '',
      referralInfo: story.referralInfo || '',
      personalNote: story.personalNote || '',
      statistics: story.milestones || [],
      shareCard: {
        includePrivateQuote: Boolean(story.shareCard?.includePrivateQuote ?? story.includePrivateOnShareCard),
        customQuote: story.shareCard?.customQuote || '',
      },
    },
    chapters: story.chapters.map((ch, idx) => ({
      number: idx + 1,
      type: ch.type,
      chapterTitle: ch.chapterTitle,
      title: ch.headline,
      subtitle: ch.subtitle || '',
      body: ch.body,
      highlightedText: ch.highlightedText || '',
      closingNote: ch.closingNote || '',
      animation: ch.animation,
      preset: ch.preset,
      background: ch.backgroundStyle,
      ...(ch.backgroundColor ? { backgroundColor: ch.backgroundColor } : {}),
      ...(ch.textColor ? { textColor: ch.textColor } : {}),
      ...(ch.accentColor ? { accentColor: ch.accentColor } : {}),
      ...(ch.typography ? { typography: ch.typography } : {}),
      ...(ch.textAlign ? { textAlign: ch.textAlign } : {}),
      ...(ch.media ? { media: ch.media } : {}),
      isVisible: ch.isVisible,
    })),
  };
}
