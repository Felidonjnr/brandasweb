import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { X } from 'lucide-react';
import {
  CHAPTER_THEMES,
  type CampaignSettings,
  type PublishedStory,
} from '../../types/wrapped';
import { trackAnalyticsEvent } from '../../lib/dataService';
import { BrandFinaleChapter } from './BrandFinaleChapter';
import { ChapterProgress } from './ChapterProgress';
import { StoryChapter } from './StoryChapter';
import { StoryNavigation } from './StoryNavigation';

interface StoryViewerProps {
  story: PublishedStory;
  settings: CampaignSettings;
  onExit: () => void;
  isPreview?: boolean;
}

const EASE_STORY: [number, number, number, number] = [0.22, 1, 0.36, 1];

export function StoryViewer({
  story,
  settings,
  onExit,
  isPreview = false,
}: StoryViewerProps) {
  const chapters = story.chapters.length > 0 ? story.chapters : [];
  const totalStages = chapters.length > 0 ? chapters.length + 1 : 0;
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef<number | null>(null);
  const touchStartY = useRef<number | null>(null);
  const viewedSet = useRef<Set<number>>(new Set());
  const openedTracked = useRef(false);
  const finaleTracked = useRef(false);
  const completedTracked = useRef(false);
  const prefersReduced = useReducedMotion();

  const isFinale = totalStages > 0 && index === chapters.length;
  const currentChapter = !isFinale ? chapters[index] || chapters[0] : chapters[chapters.length - 1];
  const theme = isFinale
    ? { darkChrome: true }
    : CHAPTER_THEMES[currentChapter?.backgroundStyle || 'cobalt'];
  const stageNumber = index + 1;

  const goNext = useCallback(() => {
    setDirection(1);
    setIndex((prev) => Math.min(Math.max(0, totalStages - 1), prev + 1));
  }, [totalStages]);

  const goPrev = useCallback(() => {
    setDirection(-1);
    setIndex((prev) => Math.max(0, prev - 1));
  }, []);

  useEffect(() => {
    if (isPreview || openedTracked.current) return;
    openedTracked.current = true;
    void trackAnalyticsEvent(story.storyId, story.slug, 'story_opened', 1, story.isDemo);
  }, [isPreview, story.storyId, story.slug, story.isDemo]);

  useEffect(() => {
    if (isPreview || totalStages === 0) return;
    if (isFinale) {
      if (!finaleTracked.current) {
        finaleTracked.current = true;
        void trackAnalyticsEvent(
          story.storyId,
          story.slug,
          'finale_viewed',
          stageNumber,
          story.isDemo
        );
      }
      if (!completedTracked.current) {
        completedTracked.current = true;
        void trackAnalyticsEvent(
          story.storyId,
          story.slug,
          'story_completed',
          stageNumber,
          story.isDemo
        );
      }
      return;
    }

    if (currentChapter && !viewedSet.current.has(currentChapter.chapterNumber)) {
      viewedSet.current.add(currentChapter.chapterNumber);
      void trackAnalyticsEvent(
        story.storyId,
        story.slug,
        'chapter_viewed',
        currentChapter.chapterNumber,
        story.isDemo
      );
    }
  }, [isPreview, isFinale, totalStages, currentChapter, stageNumber, story.storyId, story.slug, story.isDemo]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, onExit]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null || touchStartY.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    const dy = e.changedTouches[0].clientY - touchStartY.current;
    touchStartX.current = null;
    touchStartY.current = null;
    if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.4) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  if (totalStages === 0 || !currentChapter) {
    return (
      <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#171717] text-[#F5F0E7] p-8 text-center">
        <p className="font-display text-3xl font-bold">No visible chapters yet.</p>
        <button
          type="button"
          onClick={onExit}
          className="mt-6 rounded-full bg-[#FFD52F] px-6 py-2.5 text-sm font-semibold text-[#171717] cursor-pointer"
        >
          Back
        </button>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-40 h-[100dvh] w-full overflow-hidden select-none bg-[#171717]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Edge Segmented 8-Stage Story Progress Bars */}
      <div
        className="fixed top-0 left-0 right-0 z-40 flex items-center gap-1.5 px-4 sm:px-8 pt-2.5 pointer-events-none"
        aria-hidden="true"
      >
        {Array.from({ length: totalStages }).map((_, i) => {
          const filled = i <= index;
          return (
            <div
              key={`stage-bar-${i}`}
              className={`h-[3px] flex-1 rounded-full overflow-hidden ${
                theme.darkChrome ? 'bg-white/22' : 'bg-[#171717]/15'
              }`}
            >
              <motion.div
                className={`h-full rounded-full ${
                  theme.darkChrome ? 'bg-[#FFD52F]' : 'bg-[#253FE0]'
                }`}
                initial={false}
                animate={{ scaleX: filled ? 1 : 0 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.48, ease: EASE_STORY }}
              />
            </div>
          );
        })}
      </div>

      {/* Top Bar: Chapter Identifier (left) + Circular Dark Close Button (right) */}
      <header className="fixed top-0 left-0 right-0 z-30 story-safe-top pointer-events-none">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8 pt-3.5">
          <ChapterProgress
            currentIndex={index}
            totalChapters={totalStages}
            chapterTitle={
              isFinale
                ? `${settings.brandName || 'Brandas Media'} Finale`
                : currentChapter.chapterTitle
            }
            darkChrome={theme.darkChrome}
          />

          <motion.button
            type="button"
            onClick={onExit}
            whileHover={{ scale: 1.08, rotate: 90 }}
            whileTap={{ scale: 0.92 }}
            transition={{ type: 'spring', stiffness: 380, damping: 22 }}
            aria-label={isPreview ? 'Close preview' : 'Close story'}
            className="pointer-events-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#171717]/92 backdrop-blur-md text-white border border-white/20 shadow-[0_8px_24px_rgba(0,0,0,0.28)] hover:bg-[#242429] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD52F] cursor-pointer"
          >
            <X className="h-5 w-5" />
          </motion.button>
        </div>
      </header>

      {/* Full-Screen Cinematic Chapter Transition */}
      <AnimatePresence mode="wait" custom={direction}>
        <motion.div
          key={isFinale ? 'brandas-media-finale' : currentChapter.id || index}
          custom={direction}
          initial={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, x: direction > 0 ? 72 : -72, scale: 0.975 }
          }
          animate={prefersReduced ? { opacity: 1 } : { opacity: 1, x: 0, scale: 1 }}
          exit={
            prefersReduced
              ? { opacity: 0 }
              : { opacity: 0, x: direction > 0 ? -72 : 72, scale: 0.975 }
          }
          transition={{ duration: 0.42, ease: EASE_STORY }}
          className="h-full w-full overflow-y-auto"
        >
          {isFinale ? (
            <BrandFinaleChapter
              settings={settings}
              campaignYear={story.campaignYear}
              onEnquiryClick={() => {
                if (!isPreview) {
                  void trackAnalyticsEvent(
                    story.storyId,
                    story.slug,
                    'enquiry_clicked',
                    stageNumber,
                    story.isDemo
                  );
                }
              }}
              onReferralClick={() => {
                if (!isPreview) {
                  void trackAnalyticsEvent(
                    story.storyId,
                    story.slug,
                    'referral_clicked',
                    stageNumber,
                    story.isDemo
                  );
                }
              }}
            />
          ) : (
            <StoryChapter
              chapter={currentChapter}
              chapterIndex={index}
              totalChapters={totalStages}
              story={story}
              settings={settings}
              onContactClick={() => {
                if (!isPreview) {
                  void trackAnalyticsEvent(
                    story.storyId,
                    story.slug,
                    'contact_clicked',
                    currentChapter.chapterNumber,
                    story.isDemo
                  );
                }
              }}
            />
          )}
        </motion.div>
      </AnimatePresence>

      {/* Fixed Bottom Navigation */}
      <StoryNavigation
        currentIndex={index}
        totalChapters={totalStages}
        onPrev={goPrev}
        onNext={goNext}
      />
    </div>
  );
}
