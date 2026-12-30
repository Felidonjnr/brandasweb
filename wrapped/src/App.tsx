import { useCallback, useEffect, useState } from 'react';
import { DEFAULT_SETTINGS, type CampaignSettings, type PublishedStory } from './types/wrapped';
import {
  fetchPublicCampaignSettings,
  fetchPublicDemoStories,
  fetchPublishedStoryBySlug,
} from './lib/dataService';
import { ErrorBoundary } from './components/ErrorBoundary';
import { EntryShowcase } from './components/EntryShowcase';
import { StoryViewer } from './components/story/StoryViewer';
import { StoryNotFound } from './components/story/StoryNotFound';
import { AdminDashboard } from './components/studio/AdminDashboard';
import { campaignPath, stripCampaignBasePath } from './lib/routes';

type RouteState =
  | { type: 'home' }
  | { type: 'studio' }
  | { type: 'story'; slug: string };

function parseLocationPath(pathname: string): RouteState {
  const clean = stripCampaignBasePath(pathname).replace(/\/+$/, '') || '/';
  if (clean === '/studio' || clean.startsWith('/studio/')) {
    return { type: 'studio' };
  }
  const match = clean.match(/^\/wrapped\/([^/]+)$/);
  if (match && match[1]) {
    try { return { type: 'story', slug: decodeURIComponent(match[1]) }; } catch { return { type: 'home' }; }
  }
  return { type: 'home' };
}

function BrandersApp() {
  const [route, setRoute] = useState<RouteState>(() =>
    parseLocationPath(window.location.pathname)
  );
  const [settings, setSettings] = useState<CampaignSettings>(DEFAULT_SETTINGS);
  const [demoStories, setDemoStories] = useState<PublishedStory[]>([]);
  const [activeStory, setActiveStory] = useState<PublishedStory | null>(null);
  const [storyLoading, setStoryLoading] = useState(false);
  const [storyNotFound, setStoryNotFound] = useState(false);
  const [storyError, setStoryError] = useState(false);

  const navigate = useCallback((path: string) => {
    const targetPath = campaignPath(path);
    window.history.pushState({}, '', targetPath);
    setRoute(parseLocationPath(targetPath));
    window.scrollTo({ top: 0 });
  }, []);

  useEffect(() => {
    const onPopState = () => setRoute(parseLocationPath(window.location.pathname));
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    let active = true;
    Promise.all([fetchPublicCampaignSettings(), fetchPublicDemoStories()]).then(
      ([loadedSettings, loadedDemos]) => {
        if (!active) return;
        setSettings(loadedSettings);
        setDemoStories(loadedDemos);
      }
    );
    return () => {
      active = false;
    };
  }, []);

  // Resolve published story by unique URL slug
  useEffect(() => {
    if (route.type !== 'story') {
      setActiveStory(null);
      setStoryNotFound(false);
      setStoryError(false);
      return;
    }

    let active = true;
    setStoryLoading(true);
    setStoryNotFound(false);
    setStoryError(false);
    setActiveStory(null);

    fetchPublishedStoryBySlug(route.slug)
      .then((found) => {
        if (!active) return;
        if (found) {
          setActiveStory(found);
          document.title = `${found.recipientFirstName} — Brandas Media Wrapped ${found.campaignYear}`;
        } else {
          setActiveStory(null);
          setStoryNotFound(true);
        }
      })
      .catch(() => {
        if (!active) return;
        setActiveStory(null);
        setStoryError(true);
      })
      .finally(() => {
        if (active) setStoryLoading(false);
      });

    return () => {
      active = false;
    };
  }, [route]);

  useEffect(() => {
    if (route.type === 'home') {
      document.title = `${settings.brandName || 'Brandas Media'} Wrapped ${settings.campaignYear || '2026'} — The People Behind the Progress`;
    } else if (route.type === 'studio') {
      document.title = `Story Studio — ${settings.brandName || 'Brandas Media'} Wrapped`;
    }
  }, [route.type, settings.brandName, settings.campaignYear]);

  if (route.type === 'studio') {
    return (
      <AdminDashboard
        onExitStudio={() => navigate('/')}
        onSettingsUpdated={(next) => setSettings(next)}
      />
    );
  }

  if (route.type === 'story') {
    if (storyLoading) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-[#253FE0] text-white">
          <div className="text-center space-y-3">
            <div className="mx-auto h-8 w-8 rounded-full border-2 border-[#FFD52F] border-t-transparent animate-spin" />
            <p className="font-mono-meta text-xs uppercase tracking-[0.16em] text-white/85">
              Opening your story...
            </p>
          </div>
        </div>
      );
    }

    if (storyError) {
      return (
        <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#171717] px-6 text-center text-[#F5F0E7]">
          <p className="font-mono-meta text-xs uppercase tracking-[0.14em] text-[#FFD52F]">Connection problem</p>
          <h1 className="mt-4 font-display text-3xl sm:text-5xl">Your story couldn’t load.</h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F5F0E7]/70">This may be a temporary connection issue. Your story has not been removed.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => { setStoryError(false); setStoryLoading(true); setRoute({ type: 'story', slug: route.slug }); }} className="min-h-11 rounded-full bg-[#FFD52F] px-6 text-sm font-semibold text-[#171717]">Try again</button>
            <button type="button" onClick={() => navigate('/')} className="min-h-11 rounded-full border border-white/30 px-6 text-sm text-white">Back to Wrapped</button>
          </div>
        </div>
      );
    }

    if (storyNotFound || !activeStory) {
      return <StoryNotFound slug={route.slug} onGoHome={() => navigate('/')} />;
    }

    return (
      <StoryViewer
        story={activeStory}
        settings={settings}
        onExit={() => navigate('/')}
      />
    );
  }

  return (
    <EntryShowcase
      settings={settings}
      demoStories={demoStories}
      onOpenStory={(slug) => navigate(`/wrapped/${slug}`)}
    />
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <BrandersApp />
    </ErrorBoundary>
  );
}
