import { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  Download,
  Eye,
  EyeOff,
  Save,
} from 'lucide-react';
import {
  ANIMATION_OPTIONS,
  CHAPTER_TYPES,
  FIELD_LIMITS,
  LAYOUT_PRESETS,
  TYPOGRAPHY_OPTIONS,
  normalizeAnimation,
  generateUniqueSlug,
  sanitizeSlug,
  type AnimationName,
  type CampaignSettings,
  type ChapterMedia,
  type ChapterType,
  type ImagePlacement,
  type ImageTreatment,
  type LayoutPreset,
  type StoryChapter,
  type StoryRecord,
  type TextAlign,
  type TypographyStyle,
} from '../../types/wrapped';
import { storyRecordToExportJson } from '../../lib/storySchema';
import { ThemeSelector } from './ThemeSelector';
import { MediaUploader } from './MediaUploader';

interface StoryEditorProps {
  story: StoryRecord;
  settings: CampaignSettings;
  isSandbox: boolean;
  onSave: (updated: StoryRecord, previousSlug: string) => Promise<void>;
  onPreview: (story: StoryRecord) => void;
  onBack: () => void;
}

export function StoryEditor({
  story,
  settings,
  isSandbox,
  onSave,
  onPreview,
  onBack,
}: StoryEditorProps) {
  const [draft, setDraft] = useState<StoryRecord>(() => ({
    ...story,
    chapters: story.chapters.map((c) => ({
      ...c,
      ...(c.media ? { media: { ...c.media } } : {}),
    })),
  }));
  const [activeChapterIdx, setActiveChapterIdx] = useState(0);
  const [brandOpen, setBrandOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState('');

  const previousSlug = story.slug;
  const activeChapter = draft.chapters[activeChapterIdx];

  const updateChapter = (idx: number, patch: Partial<StoryChapter>) => {
    setDraft((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch, i) => (i === idx ? { ...ch, ...patch } : ch)),
    }));
  };

  const updateChapterMedia = (idx: number, patch: Partial<ChapterMedia>) => {
    setDraft((prev) => ({
      ...prev,
      chapters: prev.chapters.map((ch, i) => {
        if (i !== idx) return ch;
        const src = patch.src !== undefined ? patch.src : ch.media?.src || ch.imageUrl || '';
        if (!src) {
          return { ...ch, media: undefined, imageUrl: '' };
        }
        return {
          ...ch,
          imageUrl: src,
          media: {
            type: ch.media?.type || 'image',
            ...ch.media,
            ...patch,
            src,
          },
        };
      }),
    }));
  };

  const moveChapter = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= draft.chapters.length) return;
    setDraft((prev) => {
      const next = [...prev.chapters];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return {
        ...prev,
        chapters: next.map((c, i) => ({ ...c, chapterNumber: i + 1 })),
      };
    });
    setActiveChapterIdx(target);
  };

  const handleSave = async (nextStatus?: StoryRecord['status']) => {
    setError('');
    const cleanSlug = sanitizeSlug(draft.slug);
    if (cleanSlug.length < 3) {
      setError('Story URL slug must be at least 3 characters (letters, numbers, hyphens).');
      return;
    }

    setSaving(true);
    try {
      const secureSlug = /-[a-f0-9]{32}$/.test(cleanSlug)
        ? cleanSlug
        : generateUniqueSlug(draft.displayName || draft.recipientName);
      const nextStory: StoryRecord = {
        ...draft,
        slug: secureSlug,
        status: nextStatus || draft.status,
        publishedAt:
          (nextStatus || draft.status) === 'published'
            ? draft.publishedAt || new Date().toISOString()
            : draft.publishedAt,
      };
      setDraft(nextStory);
      await onSave(nextStory, previousSlug);
    } catch (err: any) {
      setError(err?.message || 'Could not save changes.');
    } finally {
      setSaving(false);
    }
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/wrapped/${draft.slug}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  const handleExportJson = () => {
    const exported = storyRecordToExportJson(draft, settings);
    const blob = new Blob([JSON.stringify(exported, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${draft.slug || 'story'}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const animCfg = activeChapter
    ? normalizeAnimation(activeChapter.animation, 'fade-rise')
    : { type: 'fade-rise' as AnimationName, duration: 0.65, delay: 0.08, stagger: 0.055 };

  return (
    <div className="space-y-7">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171717]/12 pb-5">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBack}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#171717]/18 bg-white hover:bg-[#171717]/5 cursor-pointer"
            aria-label="Back to recipients"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div className="min-w-0">
            <h1 className="font-display text-2xl sm:text-3xl font-medium truncate">
              {draft.displayName || draft.recipientName}
            </h1>
            <p className="text-xs text-[#171717]/58 font-mono-meta">
              {draft.category}
              {draft.brandName ? ` · ${draft.brandName}` : ''} ·{' '}
              <span className="capitalize">{draft.status}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5 whitespace-nowrap cursor-pointer"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            type="button"
            onClick={() => onPreview(draft)}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5 whitespace-nowrap cursor-pointer"
          >
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => handleSave()}
            disabled={saving}
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5 whitespace-nowrap disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-4 w-4" />
            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
          </button>
          {draft.status === 'published' ? (
            <button
              type="button"
              onClick={() => handleSave('unpublished')}
              disabled={saving}
              className="h-10 rounded-full bg-[#171717] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              Unpublish
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSave('published')}
              disabled={saving}
              className="h-10 rounded-full bg-[#253FE0] px-5 text-xs font-semibold text-white hover:bg-[#172CB5] whitespace-nowrap disabled:opacity-50 cursor-pointer"
            >
              Publish Story
            </button>
          )}
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {/* Story-level Settings */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 border-b border-[#171717]/12 pb-6">
        <div className="md:col-span-5">
          <label htmlFor="story-slug" className="block text-xs font-medium text-[#171717]/75 mb-1.5">
            Secure share link
          </label>
          <div className="flex items-center gap-2">
            <div className="flex h-10 flex-1 items-center rounded-lg border border-[#171717]/18 bg-white overflow-hidden">
              <span className="pl-3 pr-1 font-mono-meta text-xs text-[#171717]/45">/wrapped/</span>
              <input
                id="story-slug"
                type="text"
                maxLength={FIELD_LIMITS.slug}
                value={draft.slug}
                readOnly
                aria-label="Generated secure share link"
                className="h-full w-full pr-3 font-mono-meta text-xs text-[#171717] focus:outline-none"
              />
            </div>
            <button
              type="button"
              onClick={() => setDraft((p) => ({ ...p, slug: generateUniqueSlug(p.displayName || p.recipientName) }))}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#171717]/18 bg-white hover:bg-[#171717]/5 cursor-pointer"
              title="Generate a new share link"
              aria-label="Generate a new share link"
            >
              <span className="text-lg leading-none">↻</span>
            </button>
            <button
              type="button"
              onClick={handleCopyUrl}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-[#171717]/18 bg-white hover:bg-[#171717]/5 cursor-pointer"
              title="Copy link"
            >
              {copied ? <Check className="h-4 w-4 text-[#253FE0]" /> : <Copy className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="md:col-span-4">
          <span className="block text-xs font-medium text-[#171717]/75 mb-1.5">
            Default story & share card theme
          </span>
          <ThemeSelector
            compact
            value={draft.theme}
            onChange={(t) => setDraft((p) => ({ ...p, theme: t }))}
          />
        </div>

        <div className="md:col-span-3 flex items-end pb-1">
          <label className="flex items-center gap-2.5 text-xs text-[#171717]/80 cursor-pointer">
            <input
              type="checkbox"
              checked={Boolean(
                draft.shareCard?.includePrivateQuote ?? draft.includePrivateOnShareCard
              )}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  includePrivateOnShareCard: e.target.checked,
                  shareCard: { ...p.shareCard, includePrivateQuote: e.target.checked },
                }))
              }
              className="h-4 w-4 accent-[#253FE0]"
            />
            <span>Allow quote on share card</span>
          </label>
        </div>
      </div>

      {/* Collapsible Recipient & Brand Identity Panel */}
      <div className="rounded-2xl border border-[#171717]/12 bg-white overflow-hidden">
        <button
          type="button"
          onClick={() => setBrandOpen((o) => !o)}
          className="flex w-full items-center justify-between px-5 py-3.5 text-left hover:bg-[#F5F0E7]/40 transition-colors cursor-pointer"
        >
          <span className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#171717]/75">
            Recipient & Brand Celebration Assets{' '}
            {draft.brandName ? `· ${draft.brandName}` : '· Individual'}
          </span>
          {brandOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>

        {brandOpen && (
          <div className="border-t border-[#171717]/10 p-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.recipientName}
                  value={draft.displayName || draft.recipientName}
                  onChange={(e) => setDraft((p) => ({ ...p, displayName: e.target.value }))}
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Brand / Business Name (Chapter 06 centerpiece)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.brandName}
                  value={draft.brandName || ''}
                  onChange={(e) => setDraft((p) => ({ ...p, brandName: e.target.value }))}
                  placeholder="Leave blank for individual recipients"
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">Brand Logo</span>
                <MediaUploader
                  value={draft.brandLogo}
                  storyId={draft.id}
                  folder="logo"
                  description={`${draft.brandName || draft.recipientName} logo`}
                  isSandbox={isSandbox}
                  onChange={(url) => setDraft((p) => ({ ...p, brandLogo: url }))}
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">
                  Brand Image (Chapter 06 full-bleed)
                </span>
                <MediaUploader
                  value={draft.brandImage}
                  storyId={draft.id}
                  folder="brand"
                  description={`${draft.brandName || draft.recipientName} brand photo`}
                  isSandbox={isSandbox}
                  onChange={(url) => setDraft((p) => ({ ...p, brandImage: url }))}
                />
              </div>
              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">
                  Personal Photo
                </span>
                <MediaUploader
                  value={draft.personalImage}
                  storyId={draft.id}
                  folder="personal"
                  description={draft.recipientName}
                  isSandbox={isSandbox}
                  onChange={(url) => setDraft((p) => ({ ...p, personalImage: url }))}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chapter Rail + Active Chapter Editor */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Chapter Rail */}
        <aside className="lg:col-span-4 space-y-2">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#171717]/55 mb-2">
            Chapters ({draft.chapters.filter((c) => c.isVisible).length} visible)
          </p>
          {draft.chapters.map((ch, idx) => {
            const selected = idx === activeChapterIdx;
            return (
              <div
                key={ch.id || idx}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 transition-colors ${
                  selected
                    ? 'border-[#253FE0] bg-[#253FE0]/6'
                    : 'border-[#171717]/12 bg-white hover:border-[#171717]/28'
                } ${!ch.isVisible ? 'opacity-55' : ''}`}
              >
                <button
                  type="button"
                  onClick={() => setActiveChapterIdx(idx)}
                  className="flex-1 min-w-0 text-left cursor-pointer"
                >
                  <p className="font-mono-meta text-[11px] text-[#171717]/60">
                    {String(idx + 1).padStart(2, '0')} · {ch.chapterTitle}
                  </p>
                  <p className="text-xs font-medium text-[#171717] truncate mt-0.5">
                    {ch.headline || 'Untitled chapter'}
                  </p>
                </button>
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => moveChapter(idx, -1)}
                    disabled={idx === 0}
                    aria-label="Move chapter up"
                    className="p-1 text-[#171717]/45 hover:text-[#171717] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => moveChapter(idx, 1)}
                    disabled={idx === draft.chapters.length - 1}
                    aria-label="Move chapter down"
                    className="p-1 text-[#171717]/45 hover:text-[#171717] disabled:opacity-25 cursor-pointer"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => updateChapter(idx, { isVisible: !ch.isVisible })}
                    title={ch.isVisible ? 'Hide chapter' : 'Show chapter'}
                    aria-label={ch.isVisible ? 'Hide chapter' : 'Show chapter'}
                    className="p-1 text-[#171717]/55 hover:text-[#253FE0] cursor-pointer"
                  >
                    {ch.isVisible ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                  </button>
                </div>
              </div>
            );
          })}
        </aside>

        {/* Chapter Detail Editor */}
        {activeChapter && (
          <section className="lg:col-span-8 space-y-5 rounded-2xl border border-[#171717]/12 bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/10 pb-4">
              <p className="font-mono-meta text-xs uppercase tracking-[0.12em] text-[#253FE0]">
                Editing Chapter {String(activeChapterIdx + 1).padStart(2, '0')}
              </p>
              <label className="flex items-center gap-2 text-xs text-[#171717]/75 cursor-pointer">
                <input
                  type="checkbox"
                  checked={activeChapter.isVisible}
                  onChange={(e) => updateChapter(activeChapterIdx, { isVisible: e.target.checked })}
                  className="h-4 w-4 accent-[#253FE0]"
                />
                <span>Visible to recipient</span>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Chapter Type
                </label>
                <select
                  value={activeChapter.type}
                  onChange={(e) =>
                    updateChapter(activeChapterIdx, { type: e.target.value as ChapterType })
                  }
                  className="h-10 w-full rounded-lg border border-[#171717]/18 bg-white px-3 text-xs focus:border-[#253FE0] focus:outline-none"
                >
                  {CHAPTER_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Chapter pill label (top-left)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.chapterTitle}
                  value={activeChapter.chapterTitle}
                  onChange={(e) =>
                    updateChapter(activeChapterIdx, { chapterTitle: e.target.value.toUpperCase() })
                  }
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 font-mono-meta text-xs uppercase focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Headline statement
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.headline}
                value={activeChapter.headline}
                onChange={(e) => updateChapter(activeChapterIdx, { headline: e.target.value })}
                className="h-11 w-full rounded-lg border border-[#171717]/18 px-3.5 font-display text-lg focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Subtitle (optional)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.subtitle}
                value={activeChapter.subtitle || ''}
                onChange={(e) => updateChapter(activeChapterIdx, { subtitle: e.target.value })}
                className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Body message
              </label>
              <textarea
                rows={4}
                maxLength={FIELD_LIMITS.body}
                value={activeChapter.body}
                onChange={(e) => updateChapter(activeChapterIdx, { body: e.target.value })}
                className="w-full rounded-lg border border-[#171717]/18 p-3.5 text-sm leading-relaxed focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Highlighted phrase / caption
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.highlightedText}
                  value={activeChapter.highlightedText || ''}
                  onChange={(e) =>
                    updateChapter(activeChapterIdx, { highlightedText: e.target.value })
                  }
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Closing note (optional)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.closingNote}
                  value={activeChapter.closingNote || ''}
                  onChange={(e) => updateChapter(activeChapterIdx, { closingNote: e.target.value })}
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            {/* Motion & Layout Preset Controls */}
            <div className="border-t border-[#171717]/10 pt-5 space-y-4">
              <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#171717]/55">
                Motion, Preset & Typography
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                    Animation
                  </label>
                  <select
                    value={animCfg.type}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, {
                        animation: {
                          ...animCfg,
                          type: e.target.value as AnimationName,
                        },
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 bg-white px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  >
                    {ANIMATION_OPTIONS.map((a) => (
                      <option key={a.value} value={a.value}>
                        {a.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                    Layout Preset
                  </label>
                  <select
                    value={activeChapter.preset || 'editorial'}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, { preset: e.target.value as LayoutPreset })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 bg-white px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  >
                    {LAYOUT_PRESETS.map((p) => (
                      <option key={p.value} value={p.value}>
                        {p.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                    Typography
                  </label>
                  <select
                    value={activeChapter.typography || 'editorial-bold'}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, {
                        typography: e.target.value as TypographyStyle,
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 bg-white px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  >
                    {TYPOGRAPHY_OPTIONS.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-[11px] text-[#171717]/65 mb-1">Duration (s)</label>
                  <input
                    type="number"
                    min={0}
                    max={6}
                    step={0.05}
                    value={animCfg.duration}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, {
                        animation: { ...animCfg, duration: Number(e.target.value) || 0.65 },
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#171717]/65 mb-1">Delay (s)</label>
                  <input
                    type="number"
                    min={0}
                    max={3}
                    step={0.05}
                    value={animCfg.delay}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, {
                        animation: { ...animCfg, delay: Number(e.target.value) || 0 },
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#171717]/65 mb-1">Stagger (s)</label>
                  <input
                    type="number"
                    min={0}
                    max={0.5}
                    step={0.01}
                    value={animCfg.stagger}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, {
                        animation: { ...animCfg, stagger: Number(e.target.value) || 0.055 },
                      })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#171717]/65 mb-1">Text Align</label>
                  <select
                    value={activeChapter.textAlign || 'left'}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, { textAlign: e.target.value as TextAlign })
                    }
                    className="h-9 w-full rounded-lg border border-[#171717]/18 bg-white px-2.5 text-xs focus:border-[#253FE0] focus:outline-none"
                  >
                    <option value="left">Left</option>
                    <option value="center">Center</option>
                    <option value="right">Right</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Background Theme + Optional Custom Hex Colors */}
            <div className="space-y-3 border-t border-[#171717]/10 pt-5">
              <span className="block text-xs font-medium text-[#171717]/75">
                Chapter background theme
              </span>
              <ThemeSelector
                value={activeChapter.backgroundStyle}
                onChange={(bg) => updateChapter(activeChapterIdx, { backgroundStyle: bg })}
              />

              <div className="grid grid-cols-3 gap-3 pt-2">
                <div>
                  <label className="block text-[11px] text-[#171717]/60 mb-1">
                    Custom BG Hex
                  </label>
                  <input
                    type="text"
                    placeholder="#253FE0"
                    value={activeChapter.backgroundColor || ''}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, { backgroundColor: e.target.value.trim() })
                    }
                    className="h-8 w-full rounded-md border border-[#171717]/18 px-2.5 font-mono-meta text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#171717]/60 mb-1">
                    Custom Text Hex
                  </label>
                  <input
                    type="text"
                    placeholder="#FFFFFF"
                    value={activeChapter.textColor || ''}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, { textColor: e.target.value.trim() })
                    }
                    className="h-8 w-full rounded-md border border-[#171717]/18 px-2.5 font-mono-meta text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[11px] text-[#171717]/60 mb-1">
                    Custom Accent Hex
                  </label>
                  <input
                    type="text"
                    placeholder="#FFD52F"
                    value={activeChapter.accentColor || ''}
                    onChange={(e) =>
                      updateChapter(activeChapterIdx, { accentColor: e.target.value.trim() })
                    }
                    className="h-8 w-full rounded-md border border-[#171717]/18 px-2.5 font-mono-meta text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* Chapter Media */}
            <div className="border-t border-[#171717]/10 pt-5 space-y-4">
              <span className="block text-xs font-medium text-[#171717]/75">
                Chapter visual / photograph
              </span>
              <MediaUploader
                value={activeChapter.media?.src || activeChapter.imageUrl}
                storyId={draft.id}
                folder="chapters"
                description={activeChapter.media?.alt || activeChapter.headline || draft.recipientName}
                isSandbox={isSandbox}
                onChange={(url) => updateChapterMedia(activeChapterIdx, { src: url })}
              />

              {(activeChapter.media?.src || activeChapter.imageUrl) && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#171717]/65 mb-1">Placement</label>
                    <select
                      value={activeChapter.media?.placement || 'inline'}
                      onChange={(e) =>
                        updateChapterMedia(activeChapterIdx, {
                          placement: e.target.value as ImagePlacement,
                        })
                      }
                      className="h-8 w-full rounded-md border border-[#171717]/18 bg-white px-2 text-xs"
                    >
                      <option value="inline">Inline</option>
                      <option value="right">Right</option>
                      <option value="left">Left</option>
                      <option value="top">Top</option>
                      <option value="bottom">Bottom</option>
                      <option value="center">Center</option>
                      <option value="background">Background</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#171717]/65 mb-1">Treatment</label>
                    <select
                      value={activeChapter.media?.treatment || 'natural'}
                      onChange={(e) =>
                        updateChapterMedia(activeChapterIdx, {
                          treatment: e.target.value as ImageTreatment,
                        })
                      }
                      className="h-8 w-full rounded-md border border-[#171717]/18 bg-white px-2 text-xs"
                    >
                      <option value="natural">Natural</option>
                      <option value="darkened">Darkened</option>
                      <option value="duotone">Duotone</option>
                      <option value="framed">Framed</option>
                      <option value="rounded">Rounded</option>
                      <option value="circle">Circle</option>
                      <option value="full-bleed">Full Bleed</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] text-[#171717]/65 mb-1">Alt Text</label>
                    <input
                      type="text"
                      value={activeChapter.media?.alt || ''}
                      onChange={(e) =>
                        updateChapterMedia(activeChapterIdx, { alt: e.target.value })
                      }
                      className="h-8 w-full rounded-md border border-[#171717]/18 px-2 text-xs"
                    />
                  </div>
                </div>
              )}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
