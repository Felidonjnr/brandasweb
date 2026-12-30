import { useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Download,
  Eye,
  FileJson,
  Plus,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  FIELD_LIMITS,
  RECIPIENT_CATEGORIES,
  generateDocId,
  generateUniqueSlug,
  toPublishedStory,
  type CampaignSettings,
  type PublishedStory,
  type RecipientCategory,
  type StoryImportJSON,
  type StoryMilestone,
  type StoryRecord,
} from '../../types/wrapped';
import { buildDefaultChaptersForCategory } from '../../lib/demoStories';
import {
  importJsonToStoryRecord,
  parseAndValidateStoryImport,
  type ValidationError,
} from '../../lib/storySchema';
import { MediaUploader } from './MediaUploader';
import { StoryViewer } from '../story/StoryViewer';

export type DuplicatePolicy = 'skip' | 'update' | 'duplicate';

export interface JsonImportAction {
  doc: StoryImportJSON;
  policy: DuplicatePolicy;
  existingStory?: StoryRecord;
}

interface StoryComposerProps {
  existingStories: StoryRecord[];
  ownerId: string;
  settings: CampaignSettings;
  isSandbox: boolean;
  onDraftCreated: (story: StoryRecord) => Promise<void>;
  onImportJsonStories: (
    actions: JsonImportAction[]
  ) => Promise<{ created: number; updated: number; skipped: number }>;
  onCancel: () => void;
}

function findDuplicateMatch(
  doc: StoryImportJSON,
  existingStories: StoryRecord[]
): StoryRecord | undefined {
  const slugLower = (doc.story.slug || '').trim().toLowerCase();
  const nameLower = doc.recipient.name.trim().toLowerCase();
  return existingStories.find(
    (s) =>
      (slugLower && s.slug.toLowerCase() === slugLower) ||
      s.recipientName.trim().toLowerCase() === nameLower
  );
}

export function StoryComposer({
  existingStories,
  ownerId,
  settings,
  isSandbox,
  onDraftCreated,
  onImportJsonStories,
  onCancel,
}: StoryComposerProps) {
  const [mode, setMode] = useState<'json' | 'manual'>('json');
  const [previewStory, setPreviewStory] = useState<PublishedStory | null>(null);

  // ---- JSON Import State ----
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [jsonText, setJsonText] = useState('');
  const [validatedDocs, setValidatedDocs] = useState<StoryImportJSON[]>([]);
  const [validationErrors, setValidationErrors] = useState<ValidationError[]>([]);
  const [hasValidated, setHasValidated] = useState(false);
  const [policies, setPolicies] = useState<Record<number, DuplicatePolicy>>({});
  const [importing, setImporting] = useState(false);
  const [importSummary, setImportSummary] = useState('');

  // ---- Manual Builder State ----
  const [draftId] = useState(() => generateDocId('story'));
  const [recipientName, setRecipientName] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [category, setCategory] = useState<RecipientCategory>('CLIENT');
  const [brandName, setBrandName] = useState('');
  const [brandLogo, setBrandLogo] = useState('');
  const [brandImage, setBrandImage] = useState('');
  const [personalImage, setPersonalImage] = useState('');
  const [openingMessage, setOpeningMessage] = useState('');
  const [rawMessage, setRawMessage] = useState('');
  const [relationshipHistory, setRelationshipHistory] = useState('');
  const [projectName, setProjectName] = useState('');
  const [services, setServices] = useState('');
  const [timeline, setTimeline] = useState('');
  const [referralInfo, setReferralInfo] = useState('');
  const [personalNote, setPersonalNote] = useState('');
  const [milestones, setMilestones] = useState<StoryMilestone[]>([]);
  const [creatingManual, setCreatingManual] = useState(false);
  const [manualError, setManualError] = useState('');

  const duplicateMatches = useMemo(
    () => validatedDocs.map((doc) => findDuplicateMatch(doc, existingStories)),
    [validatedDocs, existingStories]
  );

  const runValidation = (raw: string) => {
    setImportSummary('');
    setHasValidated(true);
    const res = parseAndValidateStoryImport(raw);
    setValidationErrors(res.errors);
    if (res.valid) {
      setValidatedDocs(res.stories);
      const nextPolicies: Record<number, DuplicatePolicy> = {};
      res.stories.forEach((doc, idx) => {
        if (findDuplicateMatch(doc, existingStories)) {
          nextPolicies[idx] = 'skip';
        }
      });
      setPolicies(nextPolicies);
    } else {
      setValidatedDocs([]);
      setPolicies({});
    }
  };

  const handleJsonFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = String(reader.result || '');
      setJsonText(content);
      runValidation(content);
    };
    reader.readAsText(file);
    if (fileRef.current) fileRef.current.value = '';
  };

  const handleLoadExampleTemplate = async () => {
    try {
      const res = await fetch('/templates/branders-wrapped-example.json');
      if (!res.ok) throw new Error('Could not load example template.');
      const text = await res.text();
      setJsonText(text);
      runValidation(text);
    } catch (err: any) {
      setValidationErrors([
        { path: 'template', message: err?.message || 'Failed to fetch example JSON template.' },
      ]);
      setHasValidated(true);
    }
  };

  const handleCommitJsonImport = async () => {
    if (validatedDocs.length === 0) return;
    setImporting(true);
    setImportSummary('');
    try {
      const actions: JsonImportAction[] = validatedDocs.map((doc, idx) => {
        const existing = duplicateMatches[idx];
        return {
          doc,
          existingStory: existing,
          policy: existing ? policies[idx] || 'skip' : 'duplicate',
        };
      });
      const summary = await onImportJsonStories(actions);
      const parts: string[] = [];
      if (summary.created) parts.push(`${summary.created} draft${summary.created === 1 ? '' : 's'} created`);
      if (summary.updated) parts.push(`${summary.updated} existing draft${summary.updated === 1 ? '' : 's'} updated`);
      if (summary.skipped) parts.push(`${summary.skipped} skipped`);
      setImportSummary(
        `Import complete: ${parts.join(', ') || 'no changes made'}. All imported stories stay as drafts until approved.`
      );
      setValidatedDocs([]);
      setJsonText('');
      setHasValidated(false);
    } catch (err: any) {
      setValidationErrors([
        { path: 'import', message: err?.message || 'Failed to save imported stories.' },
      ]);
    } finally {
      setImporting(false);
    }
  };

  const applyAllDuplicatePolicy = (policy: DuplicatePolicy) => {
    const next: Record<number, DuplicatePolicy> = {};
    duplicateMatches.forEach((match, idx) => {
      if (match) next[idx] = policy;
    });
    setPolicies(next);
  };

  const handleAddMilestone = () => {
    if (milestones.length >= FIELD_LIMITS.maxMilestones) return;
    setMilestones((prev) => [...prev, { label: '', value: '' }]);
  };

  const updateMilestone = (idx: number, patch: Partial<StoryMilestone>) => {
    setMilestones((prev) =>
      prev.map((m, i) => {
        if (i !== idx) return m;
        const next = { ...m, ...patch };
        if (patch.value !== undefined) {
          const numeric = /\d/.test(patch.value)
            ? Number(patch.value.replace(/[^\d.]/g, ''))
            : undefined;
          if (typeof numeric === 'number' && Number.isFinite(numeric)) {
            next.numericValue = numeric;
          } else {
            delete next.numericValue;
          }
        }
        return next;
      })
    );
  };

  const handleCreateManualDraft = async (e: React.FormEvent) => {
    e.preventDefault();
    setManualError('');
    if (!recipientName.trim()) {
      setManualError('Recipient full name is required.');
      return;
    }
    setCreatingManual(true);
    try {
      const now = new Date().toISOString();
      const cleanName = recipientName.trim();
      const cleanMilestones = milestones
        .map((m) => ({ ...m, label: m.label.trim(), value: m.value.trim() }))
        .filter((m) => m.label && m.value);

      const story: StoryRecord = {
        id: draftId,
        ownerId,
        recipientName: cleanName,
        displayName: displayName.trim() || cleanName,
        slug: generateUniqueSlug(brandName.trim() || cleanName),
        category,
        brandName: brandName.trim(),
        brandLogo,
        brandImage,
        personalImage,
        status: 'draft',
        campaignYear: settings.campaignYear || '2026',
        title: `This year had your name in it, ${(displayName.trim() || cleanName).split(/\s+/)[0]}`,
        tagline: settings.supportingStatement || 'Your story. Our gratitude. One shared journey.',
        openingMessage: openingMessage.trim(),
        theme: settings.defaultTheme || 'cobalt',
        rawMessage: rawMessage.trim(),
        relationshipHistory: relationshipHistory.trim(),
        projectName: projectName.trim(),
        services: services.trim(),
        timeline: timeline.trim() || settings.campaignYear || '2026',
        referralInfo: referralInfo.trim(),
        personalNote: personalNote.trim(),
        includePrivateOnShareCard: false,
        shareCard: { includePrivateQuote: false },
        isDemo: false,
        milestones: cleanMilestones,
        chapters: buildDefaultChaptersForCategory(
          displayName.trim() || cleanName,
          category,
          settings.campaignYear || '2026',
          rawMessage.trim(),
          brandName.trim()
        ),
        publishedAt: null,
        createdAt: now,
        updatedAt: now,
      };
      await onDraftCreated(story);
    } catch (err: any) {
      setManualError(err?.message || 'Could not create draft story.');
    } finally {
      setCreatingManual(false);
    }
  };

  const hasDuplicates = duplicateMatches.some(Boolean);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#171717]/12 pb-5">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            Data-Driven Story Engine
          </p>
          <h1 className="font-display text-3xl font-medium mt-1">Create or Import Story</h1>
          <p className="mt-1.5 text-sm text-[#171717]/68 max-w-2xl">
            Import structured JSON recipient stories or build a 7-chapter draft manually. Nothing is
            ever published automatically.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <a
            href="/templates/branders-wrapped-example.json"
            download="branders-wrapped-example.json"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Example JSON</span>
          </a>
          <a
            href="/schemas/branders-wrapped-story.schema.json"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5"
          >
            <FileJson className="h-3.5 w-3.5" />
            <span>JSON Schema</span>
          </a>
        </div>
      </div>

      {/* Mode Switch Tabs */}
      <div className="inline-flex rounded-full border border-[#171717]/15 bg-white p-1">
        <button
          type="button"
          onClick={() => setMode('json')}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'json' ? 'bg-[#253FE0] text-white' : 'text-[#171717]/70 hover:text-[#171717]'
          }`}
        >
          Import JSON (Single or Bulk)
        </button>
        <button
          type="button"
          onClick={() => setMode('manual')}
          className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
            mode === 'manual' ? 'bg-[#253FE0] text-white' : 'text-[#171717]/70 hover:text-[#171717]'
          }`}
        >
          Manual Story Builder
        </button>
      </div>

      {/* ================= JSON IMPORT MODE ================= */}
      {mode === 'json' && (
        <div className="space-y-5">
          <div className="rounded-2xl border border-[#171717]/12 bg-white p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <input
                ref={fileRef}
                type="file"
                accept=".json,application/json"
                onChange={handleJsonFile}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="inline-flex h-10 items-center gap-2 rounded-full bg-[#171717] px-5 text-xs font-semibold text-white hover:bg-[#2a2a2a] cursor-pointer"
              >
                <Upload className="h-4 w-4 text-[#FFD52F]" />
                <span>Upload .JSON File</span>
              </button>
              <button
                type="button"
                onClick={handleLoadExampleTemplate}
                className="inline-flex h-10 items-center gap-2 rounded-full border border-[#171717]/20 bg-white px-5 text-xs font-semibold text-[#171717] hover:bg-[#171717]/5 cursor-pointer"
              >
                <FileJson className="h-4 w-4 text-[#253FE0]" />
                <span>Load Example Template</span>
              </button>
            </div>

            <p className="font-mono-meta text-[11px] text-[#171717]/55">
              Accepts a single story object, an array of stories, or{' '}
              <code>{`{ "stories": [...] }`}</code>. Images must use HTTPS URLs or root-relative
              paths (no Base64).
            </p>

            <textarea
              rows={10}
              value={jsonText}
              onChange={(e) => setJsonText(e.target.value)}
              placeholder='Paste structured recipient JSON here...'
              className="w-full rounded-xl border border-[#171717]/18 bg-[#F5F0E7]/35 p-4 font-mono-meta text-xs text-[#171717] focus:border-[#253FE0] focus:outline-none"
            />

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => runValidation(jsonText)}
                disabled={!jsonText.trim()}
                className="h-10 rounded-full bg-[#253FE0] px-6 text-xs font-semibold text-white hover:bg-[#172CB5] disabled:opacity-40 cursor-pointer"
              >
                Validate & Preview JSON
              </button>
              <button
                type="button"
                onClick={onCancel}
                className="h-10 rounded-full px-4 text-xs font-medium text-[#171717]/65 hover:text-[#171717] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          </div>

          {/* Validation Errors */}
          {hasValidated && validationErrors.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-5 space-y-2.5">
              <div className="flex items-center gap-2 text-sm font-semibold text-red-900">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>
                  {validationErrors.length} validation{' '}
                  {validationErrors.length === 1 ? 'error' : 'errors'} found — fix and re-validate
                </span>
              </div>
              <ul className="space-y-1.5 text-xs text-red-800 max-h-60 overflow-y-auto pr-2">
                {validationErrors.map((err, i) => (
                  <li key={`${err.path}-${i}`} className="font-mono-meta">
                    <strong className="font-semibold">{err.path}</strong>: {err.message}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Validated Preview & Duplicate Resolution */}
          {validatedDocs.length > 0 && validationErrors.length === 0 && (
            <div className="rounded-2xl border border-[#253FE0]/25 bg-white p-5 sm:p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#171717]/10 pb-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#171717]">
                  <CheckCircle2 className="h-4 w-4 text-[#253FE0]" />
                  <span>
                    Validated {validatedDocs.length}{' '}
                    {validatedDocs.length === 1 ? 'story' : 'stories'} ready to import as drafts
                  </span>
                </div>

                {hasDuplicates && (
                  <div className="flex flex-wrap items-center gap-2 text-[11px]">
                    <span className="text-[#171717]/60">All duplicates:</span>
                    <button
                      type="button"
                      onClick={() => applyAllDuplicatePolicy('skip')}
                      className="rounded-full border border-[#171717]/20 px-2.5 py-1 hover:bg-[#171717]/5 cursor-pointer"
                    >
                      Skip
                    </button>
                    <button
                      type="button"
                      onClick={() => applyAllDuplicatePolicy('update')}
                      className="rounded-full border border-[#171717]/20 px-2.5 py-1 hover:bg-[#171717]/5 cursor-pointer"
                    >
                      Update Existing
                    </button>
                    <button
                      type="button"
                      onClick={() => applyAllDuplicatePolicy('duplicate')}
                      className="rounded-full border border-[#171717]/20 px-2.5 py-1 hover:bg-[#171717]/5 cursor-pointer"
                    >
                      Create Duplicate
                    </button>
                  </div>
                )}
              </div>

              <div className="divide-y divide-[#171717]/10">
                {validatedDocs.map((doc, idx) => {
                  const match = duplicateMatches[idx];
                  const policy = policies[idx] || 'skip';
                  return (
                    <div
                      key={`${doc.recipient.name}-${idx}`}
                      className="py-4 flex flex-wrap items-center justify-between gap-4"
                    >
                      <div className="min-w-0 space-y-1">
                        <p className="text-sm font-semibold text-[#171717]">
                          {doc.recipient.displayName || doc.recipient.name}
                          {doc.recipient.brandName ? (
                            <span className="font-normal text-[#171717]/60">
                              {' '}
                              · {doc.recipient.brandName}
                            </span>
                          ) : null}
                        </p>
                        <p className="font-mono-meta text-[11px] text-[#171717]/55">
                          {doc.recipient.category} · {doc.chapters.length} chapters ·{' '}
                          {doc.story.theme || settings.defaultTheme} theme
                          {doc.story.slug ? ` · /wrapped/${doc.story.slug}` : ''}
                        </p>
                        {match && (
                          <div className="flex flex-wrap items-center gap-2 pt-1.5">
                            <span className="text-[11px] font-medium text-[#9A3412]">
                              Matches existing “{match.recipientName}” ({match.status}):
                            </span>
                            <select
                              value={policy}
                              onChange={(e) =>
                                setPolicies((prev) => ({
                                  ...prev,
                                  [idx]: e.target.value as DuplicatePolicy,
                                }))
                              }
                              className="h-7 rounded-md border border-[#171717]/20 bg-[#F5F0E7]/60 px-2 text-[11px] font-medium focus:border-[#253FE0] focus:outline-none"
                            >
                              <option value="skip">Skip this story</option>
                              <option value="update">Update existing as draft</option>
                              <option value="duplicate">Create new duplicate draft</option>
                            </select>
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          const temp = importJsonToStoryRecord(doc, ownerId, settings, {
                            forceUniqueSlug: true,
                          });
                          setPreviewStory(toPublishedStory(temp));
                        }}
                        className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border border-[#171717]/20 bg-white px-4 text-xs font-medium text-[#171717] hover:bg-[#171717]/5 cursor-pointer"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Live Preview</span>
                      </button>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 border-t border-[#171717]/10 pt-4">
                <button
                  type="button"
                  onClick={handleCommitJsonImport}
                  disabled={importing}
                  className="h-11 rounded-full bg-[#253FE0] px-7 text-sm font-semibold text-white hover:bg-[#172CB5] disabled:opacity-45 cursor-pointer"
                >
                  {importing ? 'Saving Drafts...' : 'Import Approved Drafts'}
                </button>
              </div>
            </div>
          )}

          {importSummary && (
            <div className="rounded-2xl border border-[#253FE0]/25 bg-[#253FE0]/6 px-5 py-4 text-sm text-[#171717]">
              {importSummary}
            </div>
          )}
        </div>
      )}

      {/* ================= MANUAL BUILDER MODE ================= */}
      {mode === 'manual' && (
        <form onSubmit={handleCreateManualDraft} className="space-y-6">
          {manualError && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {manualError}
            </div>
          )}

          {/* Section A: Recipient & Brand Identity */}
          <section className="rounded-2xl border border-[#171717]/12 bg-white p-5 sm:p-6 space-y-5">
            <h2 className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#253FE0]">
              A · Recipient & Brand Identity
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  maxLength={FIELD_LIMITS.recipientName}
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  placeholder="e.g. Michael James"
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Display Name (optional)
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.recipientName}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Defaults to full name"
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Recipient Category *
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as RecipientCategory)}
                  className="h-10 w-full rounded-lg border border-[#171717]/18 bg-white px-3 text-sm focus:border-[#253FE0] focus:outline-none"
                >
                  {RECIPIENT_CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Business / Brand Name (optional — showcased in Chapter 06 Celebration)
              </label>
              <input
                type="text"
                maxLength={FIELD_LIMITS.brandName}
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                placeholder="Leave blank for individual recipients"
                className="h-10 w-full max-w-md rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 pt-2">
              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">
                  Brand Logo (optional)
                </span>
                <MediaUploader
                  value={brandLogo}
                  storyId={draftId}
                  folder="logo"
                  description={`${brandName || recipientName} logo`}
                  helperText="Transparent PNG or WebP works best."
                  isSandbox={isSandbox}
                  onChange={setBrandLogo}
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">
                  Brand Image (Chapter 06 backdrop)
                </span>
                <MediaUploader
                  value={brandImage}
                  storyId={draftId}
                  folder="brand"
                  description={`${brandName || recipientName} brand visual`}
                  helperText="Shown darkened behind bold brand name."
                  isSandbox={isSandbox}
                  onChange={setBrandImage}
                />
              </div>

              <div>
                <span className="block text-xs font-medium text-[#171717]/75 mb-2">
                  Personal Photo (optional)
                </span>
                <MediaUploader
                  value={personalImage}
                  storyId={draftId}
                  folder="personal"
                  description={recipientName || 'Recipient photo'}
                  helperText="Optional portrait or personal moment."
                  isSandbox={isSandbox}
                  onChange={setPersonalImage}
                />
              </div>
            </div>
          </section>

          {/* Section B: Story Content */}
          <section className="rounded-2xl border border-[#171717]/12 bg-white p-5 sm:p-6 space-y-5">
            <h2 className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#253FE0]">
              B · Story Content & Verified Milestones
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Opening Message
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.openingMessage}
                  value={openingMessage}
                  onChange={(e) => setOpeningMessage(e.target.value)}
                  placeholder="Some partnerships leave a lasting impression."
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Timeline
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.timeline}
                  value={timeline}
                  onChange={(e) => setTimeline(e.target.value)}
                  placeholder="e.g. March – July 2026"
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Appreciation Message
              </label>
              <textarea
                rows={4}
                maxLength={FIELD_LIMITS.rawMessage}
                value={rawMessage}
                onChange={(e) => setRawMessage(e.target.value)}
                placeholder="Write the authentic story or appreciation message you want reflected in Chapter 05..."
                className="w-full rounded-lg border border-[#171717]/18 p-3.5 text-sm leading-relaxed focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Project / Collaboration Name
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.projectName}
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Services Provided
                </label>
                <input
                  type="text"
                  maxLength={FIELD_LIMITS.services}
                  value={services}
                  onChange={(e) => setServices(e.target.value)}
                  className="h-10 w-full rounded-lg border border-[#171717]/18 px-3.5 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Relationship History
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.relationshipHistory}
                  value={relationshipHistory}
                  onChange={(e) => setRelationshipHistory(e.target.value)}
                  className="w-full rounded-lg border border-[#171717]/18 p-3 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                  Referral Details (private record)
                </label>
                <textarea
                  rows={2}
                  maxLength={FIELD_LIMITS.referralInfo}
                  value={referralInfo}
                  onChange={(e) => setReferralInfo(e.target.value)}
                  className="w-full rounded-lg border border-[#171717]/18 p-3 text-sm focus:border-[#253FE0] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#171717]/75 mb-1.5">
                Private Personal Note (optional, excluded from public projection unless share quote enabled)
              </label>
              <textarea
                rows={2}
                maxLength={FIELD_LIMITS.personalNote}
                value={personalNote}
                onChange={(e) => setPersonalNote(e.target.value)}
                className="w-full rounded-lg border border-[#171717]/18 p-3 text-sm focus:border-[#253FE0] focus:outline-none"
              />
            </div>

            {/* Verified Statistics */}
            <div className="space-y-3 border-t border-[#171717]/10 pt-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[#171717]/75">
                  Verified Statistics (only real numbers)
                </span>
                <button
                  type="button"
                  onClick={handleAddMilestone}
                  disabled={milestones.length >= FIELD_LIMITS.maxMilestones}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#253FE0] hover:underline disabled:opacity-40 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  <span>Add Metric</span>
                </button>
              </div>
              {milestones.map((m, idx) => (
                <div key={idx} className="flex flex-wrap items-center gap-2">
                  <input
                    type="text"
                    placeholder="Value (e.g. 3 or 100%)"
                    value={m.value}
                    onChange={(e) => updateMilestone(idx, { value: e.target.value })}
                    className="h-9 w-36 rounded-lg border border-[#171717]/18 px-3 text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                  <input
                    type="text"
                    placeholder="Label (e.g. Projects Completed)"
                    value={m.label}
                    onChange={(e) => updateMilestone(idx, { label: e.target.value })}
                    className="h-9 flex-1 min-w-[180px] rounded-lg border border-[#171717]/18 px-3 text-xs focus:border-[#253FE0] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setMilestones((prev) => prev.filter((_, i) => i !== idx))}
                    aria-label="Remove metric"
                    className="p-2 text-[#171717]/50 hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </section>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              className="h-11 rounded-full border border-[#171717]/20 bg-white px-6 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={creatingManual}
              className="h-11 rounded-full bg-[#253FE0] px-7 text-sm font-semibold text-white hover:bg-[#172CB5] disabled:opacity-45 cursor-pointer"
            >
              {creatingManual ? 'Creating Draft...' : 'Create 7-Chapter Draft & Edit'}
            </button>
          </div>
        </form>
      )}

      {/* Full-Screen Preview Modal */}
      {previewStory && (
        <StoryViewer
          story={previewStory}
          settings={settings}
          isPreview
          onExit={() => setPreviewStory(null)}
        />
      )}
    </div>
  );
}
