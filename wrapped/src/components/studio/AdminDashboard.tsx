import { useCallback, useEffect, useState } from 'react';
import type { StudioUser } from '../../lib/studioAuth';
import { campaignPath } from '../../lib/routes';
import {
  BarChart3,
  ArrowLeft,
  FileUp,
  LogOut,
  Menu,
  Plus,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  generateDocId,
  generateUniqueSlug,
  toPublishedStory,
  type AnalyticsEventRecord,
  type CampaignSettings,
  type PublishedStory,
  type StoryRecord,
} from '../../types/wrapped';
import {
  getStudioSession,
  isAuthorizedAdminUser,
  signInWithStudioPin,
  signOutAdmin,
} from '../../lib/studioAuth';
import {
  deleteStoryAdmin,
  fetchAllStoriesAdmin,
  fetchAnalyticsEventsAdmin,
  fetchPublicCampaignSettings,
  getSandboxEvents,
  getSandboxSettings,
  getSandboxStories,
  saveSandboxSettings,
  saveSandboxStories,
  saveSettingsAdmin,
  saveStoryAdmin,
  seedDemoStoriesAdmin,
} from '../../lib/dataService';
import { importJsonToStoryRecord } from '../../lib/storySchema';
import { AnalyticsOverview } from './AnalyticsOverview';
import { RecipientManager } from './RecipientManager';
import { StoryComposer, type JsonImportAction } from './StoryComposer';
import { StoryEditor } from './StoryEditor';
import { BulkImporter } from './BulkImporter';
import { StudioSettings } from './StudioSettings';
import { StoryViewer } from '../story/StoryViewer';

type StudioView = 'overview' | 'recipients' | 'compose' | 'edit' | 'import' | 'settings';

interface AdminDashboardProps {
  onExitStudio: () => void;
  onSettingsUpdated: (settings: CampaignSettings) => void;
}

export function AdminDashboard({ onExitStudio, onSettingsUpdated }: AdminDashboardProps) {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<StudioUser | null>(null);
  const [pin, setPin] = useState('');
  const [pinSubmitting, setPinSubmitting] = useState(false);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [authError, setAuthError] = useState('');

  const [view, setView] = useState<StudioView>('overview');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [stories, setStories] = useState<StoryRecord[]>([]);
  const [events, setEvents] = useState<AnalyticsEventRecord[]>([]);
  const [settings, setSettings] = useState<CampaignSettings>(() => getSandboxSettings());
  const [loadingData, setLoadingData] = useState(false);

  const [editingStory, setEditingStory] = useState<StoryRecord | null>(null);
  const [previewStory, setPreviewStory] = useState<PublishedStory | null>(null);
  const [toast, setToast] = useState<string>('');

  const isAdmin = isAuthorizedAdminUser(user);
  const canAccessStudio = isAdmin || isDemoMode;
  const isSandbox = !isAdmin && isDemoMode;
  const ownerId = isAdmin && user ? user.uid : 'demo_studio';

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3200);
  }, []);

  useEffect(() => {
    let active = true;
    getStudioSession()
      .then((nextUser) => { if (active) setUser(nextUser); })
      .catch(() => { if (active) setUser(null); })
      .finally(() => { if (active) setAuthReady(true); });
    return () => { active = false; };
  }, []);

  const loadStudioData = useCallback(async () => {
    if (!canAccessStudio) return;
    setLoadingData(true);
    try {
      if (isSandbox) {
        setStories(getSandboxStories());
        setEvents(getSandboxEvents());
        setSettings(getSandboxSettings());
      } else {
        const [loadedStories, loadedEvents, loadedSettings] = await Promise.all([
          fetchAllStoriesAdmin(),
          fetchAnalyticsEventsAdmin(),
          fetchPublicCampaignSettings(),
        ]);
        setStories(loadedStories);
        setEvents(loadedEvents);
        setSettings(loadedSettings);
      }
    } catch (err: any) {
      showToast('Could not load some studio data. Please retry.');
    } finally {
      setLoadingData(false);
    }
  }, [canAccessStudio, isSandbox, showToast]);

  useEffect(() => {
    void loadStudioData();
  }, [loadStudioData]);

  const handlePinSignIn = async () => {
    if (pin.length < 8 || pinSubmitting) return;
    setAuthError('');
    setPinSubmitting(true);
    try {
      const signedIn = await signInWithStudioPin(pin);
      setUser(signedIn);
      setPin('');
      setIsDemoMode(false);
    } catch (err: any) {
      setAuthError(err?.message || 'PIN verification failed. Please try again.');
    } finally {
      setPinSubmitting(false);
    }
  };

  const handleSaveStory = async (updated: StoryRecord, previousSlug: string, isNew = false) => {
    if (isSandbox) {
      const next = isNew
        ? [{ ...updated, updatedAt: new Date().toISOString() }, ...stories]
        : stories.map((s) => (s.id === updated.id ? { ...updated, updatedAt: new Date().toISOString() } : s));
      setStories(next);
      saveSandboxStories(next);
      setEditingStory(next.find((s) => s.id === updated.id) || null);
      showToast(updated.status === 'published' ? 'Published in Demo Studio.' : 'Draft saved in Demo Studio.');
      return;
    }

    const saved = await saveStoryAdmin(updated, ownerId, previousSlug, isNew);
    setStories((prev) =>
      isNew ? [saved, ...prev] : prev.map((s) => (s.id === saved.id ? saved : s))
    );
    setEditingStory(saved);
    showToast(saved.status === 'published' ? 'Story published live.' : 'Changes saved.');
  };

  const handleDraftCreated = async (draft: StoryRecord) => {
    await handleSaveStory(draft, draft.slug, true);
    setEditingStory(draft);
    setView('edit');
  };

  const handleDuplicate = async (story: StoryRecord) => {
    const now = new Date().toISOString();
    const copy: StoryRecord = {
      ...story,
      id: generateDocId('story'),
      ownerId,
      recipientName: `${story.recipientName} (Copy)`,
      slug: generateUniqueSlug(story.recipientName),
      status: 'draft',
      isDemo: false,
      publishedAt: null,
      createdAt: now,
      updatedAt: now,
    };
    await handleSaveStory(copy, copy.slug, true);
    showToast('Duplicated as draft.');
  };

  const handleTogglePublish = async (story: StoryRecord) => {
    const nextStatus = story.status === 'published' ? 'unpublished' : 'published';
    const updated: StoryRecord = {
      ...story,
      status: nextStatus,
      publishedAt: nextStatus === 'published' ? story.publishedAt || new Date().toISOString() : story.publishedAt,
    };
    await handleSaveStory(updated, story.slug, false);
  };

  const handleDelete = async (story: StoryRecord) => {
    if (isSandbox) {
      const next = stories.filter((s) => s.id !== story.id);
      setStories(next);
      saveSandboxStories(next);
      showToast('Story deleted.');
      return;
    }
    await deleteStoryAdmin(story);
    setStories((prev) => prev.filter((s) => s.id !== story.id));
    showToast('Story deleted.');
  };

  const handleCopyLink = async (story: StoryRecord) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}${campaignPath(`/wrapped/${story.slug}`)}`);
      showToast('Unique story URL copied.');
    } catch {
      showToast('Could not copy link.');
    }
  };

  const handleImportDrafts = async (drafts: StoryRecord[]) => {
    if (isSandbox) {
      const next = [...drafts, ...stories];
      setStories(next);
      saveSandboxStories(next);
      return;
    }
    const savedBatch: StoryRecord[] = [];
    for (const d of drafts) {
      const saved = await saveStoryAdmin(d, ownerId, undefined, true);
      savedBatch.push(saved);
    }
    setStories((prev) => [...savedBatch, ...prev]);
  };

  const handleImportJsonStories = async (actions: JsonImportAction[]) => {
    let created = 0;
    let updated = 0;
    let skipped = 0;
    let workingList = [...stories];

    for (const action of actions) {
      if (action.existingStory && action.policy === 'skip') {
        skipped += 1;
        continue;
      }

      if (action.existingStory && action.policy === 'update') {
        const nextDraft = importJsonToStoryRecord(action.doc, ownerId, settings, {
          id: action.existingStory.id,
          slug: action.existingStory.slug,
        });
        nextDraft.createdAt = action.existingStory.createdAt;
        if (isSandbox) {
          workingList = workingList.map((s) => (s.id === nextDraft.id ? nextDraft : s));
        } else {
          const saved = await saveStoryAdmin(nextDraft, ownerId, action.existingStory.slug, false);
          workingList = workingList.map((s) => (s.id === saved.id ? saved : s));
        }
        updated += 1;
        continue;
      }

      const freshDraft = importJsonToStoryRecord(action.doc, ownerId, settings, {
        forceUniqueSlug: Boolean(action.existingStory),
      });
      if (isSandbox) {
        workingList = [freshDraft, ...workingList];
      } else {
        const saved = await saveStoryAdmin(freshDraft, ownerId, undefined, true);
        workingList = [saved, ...workingList];
      }
      created += 1;
    }

    setStories(workingList);
    if (isSandbox) {
      saveSandboxStories(workingList);
    }
    showToast(
      `Imported JSON: ${created} created, ${updated} updated, ${skipped} skipped.`
    );
    return { created, updated, skipped };
  };

  const handleSaveSettings = async (next: CampaignSettings) => {
    if (isSandbox) {
      saveSandboxSettings(next);
      setSettings(next);
      onSettingsUpdated(next);
      showToast('Settings saved for Demo Studio.');
      return;
    }
    const saved = await saveSettingsAdmin(next);
    setSettings(saved);
    onSettingsUpdated(saved);
    showToast('Campaign settings updated.');
  };

  const handleSeedDemos = async () => {
    if (isSandbox) return;
    try {
      setLoadingData(true);
      const seeded = await seedDemoStoriesAdmin(ownerId);
      setStories((prev) => [...seeded, ...prev]);
      showToast('Loaded 3 fictional demonstration stories.');
    } catch {
      showToast('Could not seed demo stories.');
    } finally {
      setLoadingData(false);
    }
  };

  // Sign-In / Demo Bypass Gate
  if (!authReady) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#F5F0E7] text-[#171717]">
        <p className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#171717]/60">
          Loading Story Studio...
        </p>
      </div>
    );
  }

  if (!canAccessStudio) {
    return (
      <div className="flex min-h-[100dvh] w-full flex-col justify-between bg-[#F5F0E7] text-[#171717] px-6 py-8">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
          <button
            type="button"
            onClick={onExitStudio}
            className="inline-flex items-center gap-2 text-sm font-medium text-[#171717]/75 hover:text-[#171717] cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Wrapped</span>
          </button>
          <span className="font-mono-meta text-xs tracking-[0.14em] uppercase text-[#171717]/55">
            Brandas Media Story Studio
          </span>
        </div>

        <main className="mx-auto my-auto w-full max-w-md py-12">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            Private administration
          </p>
          <h1 className="font-display text-4xl font-medium leading-tight mt-2">
            Brandas Media Story Studio
          </h1>
          <p className="mt-4 text-sm text-[#171717]/72 leading-relaxed">
            Create recipient records, import structured JSON stories, customize 7 personal chapters
            plus the shared Chapter 08 finale, import CSV batches, and publish unique URLs from one workspace.
          </p>

          {authError && (
            <div className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
              {authError}
            </div>
          )}

          <div className="mt-8 space-y-3">
            <label className="block space-y-2">
              <span className="text-xs font-medium text-[#171717]/70">Studio PIN</span>
              <input
                type="password"
                inputMode="numeric"
                autoComplete="current-password"
                value={pin}
                onChange={(event) => setPin(event.target.value)}
                placeholder="Enter your Studio PIN"
                className="h-12 w-full rounded-xl border border-[#171717]/20 bg-white px-4 text-sm outline-none focus:border-[#253FE0]"
              />
            </label>
            <button
              type="button"
              onClick={handlePinSignIn}
              disabled={pin.length < 8 || pinSubmitting}
              className="flex h-12 w-full items-center justify-center rounded-full bg-[#253FE0] px-6 text-sm font-medium text-white hover:bg-[#172CB5] transition-colors disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pinSubmitting ? 'Verifying PIN…' : 'Unlock Story Studio'}
            </button>

            <button
              type="button"
              onClick={() => setIsDemoMode(true)}
              className="flex h-12 w-full items-center justify-center rounded-full border border-[#171717]/22 bg-white px-6 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 transition-colors cursor-pointer"
            >
              Explore Demo Studio (Sandbox)
            </button>
          </div>

          <p className="mt-5 text-xs text-[#171717]/55 leading-relaxed">
            Unlock the private Studio with your administrator PIN, or use Demo Studio to test workflows locally in this browser.
          </p>
        </main>

        <footer className="mx-auto w-full max-w-5xl text-xs font-mono-meta text-[#171717]/45">
          {settings.tagline}
        </footer>
      </div>
    );
  }

  const navItems: Array<{ id: StudioView; label: string; icon: typeof BarChart3 }> = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'recipients', label: 'Recipients', icon: Users },
    { id: 'compose', label: 'Create Story', icon: Plus },
    { id: 'import', label: 'Bulk CSV Import', icon: FileUp },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleNav = (id: StudioView) => {
    setView(id);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F0E7] text-[#171717] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-[#171717]/12 bg-white p-6">
        <div className="space-y-8">
          <div>
            <button
              type="button"
              onClick={onExitStudio}
              className="font-mono-meta text-xs font-medium tracking-[0.16em] uppercase text-[#253FE0] cursor-pointer"
            >
              {settings.logoText || 'BRANDAS MEDIA'}
            </button>
            <p className="font-display text-xl font-medium mt-1">Story Studio</p>
          </div>

          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = view === item.id || (view === 'edit' && item.id === 'recipients');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNav(item.id)}
                  className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#253FE0] text-white'
                      : 'text-[#171717]/75 hover:bg-[#F5F0E7] hover:text-[#171717]'
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span className="whitespace-nowrap">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t border-[#171717]/10 pt-5">
          <div className="text-xs text-[#171717]/60 truncate">
            {isSandbox ? 'Demo Studio Mode (Local)' : 'PIN-authenticated administrator'}
          </div>
          {isSandbox ? (
            <button
              type="button"
              onClick={handlePinSignIn}
              className="w-full h-9 rounded-full bg-[#171717] text-xs font-medium text-white hover:bg-[#2a2a2a] cursor-pointer"
            >
              Unlock Live Studio
            </button>
          ) : (
            <button
              type="button"
              onClick={async () => {
                await signOutAdmin();
                setUser(null);
                setIsDemoMode(false);
              }}
              className="inline-flex items-center gap-2 text-xs font-medium text-[#171717]/70 hover:text-[#171717] cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign out</span>
            </button>
          )}
          <button
            type="button"
            onClick={onExitStudio}
            className="flex items-center gap-2 text-xs text-[#171717]/60 hover:text-[#253FE0] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Public Showcase</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile Header */}
        <header className="lg:hidden sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-[#171717]/12 bg-white px-5 h-14">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            aria-label="Open menu"
            className="p-2 -ml-2 text-[#171717] cursor-pointer"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-lg font-medium">Story Studio</span>
          <button
            type="button"
            onClick={onExitStudio}
            className="text-xs font-medium text-[#253FE0] whitespace-nowrap cursor-pointer"
          >
            Exit
          </button>
        </header>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-[#171717]/60"
              onClick={() => setMobileMenuOpen(false)}
            />
            <div className="relative z-10 w-64 max-w-[82vw] bg-white p-6 flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <span className="font-display text-xl font-medium">Story Studio</span>
                  <button
                    type="button"
                    onClick={() => setMobileMenuOpen(false)}
                    aria-label="Close menu"
                    className="p-1.5 cursor-pointer"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </div>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const Icon = item.icon;
                    const active = view === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleNav(item.id)}
                        className={`flex w-full items-center gap-3 rounded-lg px-3.5 py-2.5 text-sm font-medium cursor-pointer ${
                          active ? 'bg-[#253FE0] text-white' : 'text-[#171717]/80'
                        }`}
                      >
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>
              <div className="border-t border-[#171717]/10 pt-4 text-xs text-[#171717]/60">
                {isSandbox ? 'Demo Studio Mode' : 'PIN-authenticated administrator'}
              </div>
            </div>
          </div>
        )}

        <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 lg:px-12 py-8 sm:py-10">
          {isSandbox && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#171717]/12 pb-4 text-xs text-[#171717]/75">
              <span>
                Demo Studio sandbox · Changes save locally in this browser.
              </span>
              <button
                type="button"
                onClick={handlePinSignIn}
                className="font-medium text-[#253FE0] hover:underline cursor-pointer whitespace-nowrap"
              >
                Unlock with Studio PIN
              </button>
            </div>
          )}

          {loadingData && stories.length === 0 ? (
            <div className="space-y-4 py-10">
              <div className="h-8 w-56 rounded bg-[#171717]/8 animate-pulse" />
              <div className="h-24 w-full rounded bg-[#171717]/6 animate-pulse" />
              <div className="h-24 w-full rounded bg-[#171717]/6 animate-pulse" />
            </div>
          ) : (
            <>
              {view === 'overview' && (
                <AnalyticsOverview
                  stories={stories}
                  events={events}
                  isSandbox={isSandbox}
                  onCreateNew={() => setView('compose')}
                  onEditStory={(s) => {
                    setEditingStory(s);
                    setView('edit');
                  }}
                  onPreviewStory={(s) => setPreviewStory(toPublishedStory(s))}
                  onSeedDemos={handleSeedDemos}
                />
              )}

              {view === 'recipients' && (
                <RecipientManager
                  stories={stories}
                  onCreateNew={() => setView('compose')}
                  onEdit={(s) => {
                    setEditingStory(s);
                    setView('edit');
                  }}
                  onPreview={(s) => setPreviewStory(toPublishedStory(s))}
                  onDuplicate={handleDuplicate}
                  onTogglePublish={handleTogglePublish}
                  onDelete={handleDelete}
                  onCopyLink={handleCopyLink}
                />
              )}

              {view === 'compose' && (
                <StoryComposer
                  existingStories={stories}
                  ownerId={ownerId}
                  settings={settings}
                  isSandbox={isSandbox}
                  onDraftCreated={handleDraftCreated}
                  onImportJsonStories={handleImportJsonStories}
                  onCancel={() => setView('overview')}
                />
              )}

              {view === 'edit' && editingStory && (
                <StoryEditor
                  key={editingStory.id}
                  story={editingStory}
                  settings={settings}
                  isSandbox={isSandbox}
                  onSave={(updated, prevSlug) => handleSaveStory(updated, prevSlug, false)}
                  onPreview={(s) => setPreviewStory(toPublishedStory(s))}
                  onBack={() => setView('recipients')}
                />
              )}

              {view === 'import' && (
                <BulkImporter
                  existingStories={stories}
                  ownerId={ownerId}
                  settings={settings}
                  onImportDrafts={handleImportDrafts}
                />
              )}

              {view === 'settings' && (
                <StudioSettings
                  settings={settings}
                  isSandbox={isSandbox}
                  onSave={handleSaveSettings}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Full-Screen Live Story Preview */}
      {previewStory && (
        <StoryViewer
          story={previewStory}
          settings={settings}
          isPreview
          onExit={() => setPreviewStory(null)}
        />
      )}

      {/* Toast Confirmation */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 rounded-full bg-[#171717] px-5 py-3 text-sm font-medium text-white border border-white/15"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
