import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import { ArrowUpRight, MessageCircle } from 'lucide-react';
import {
  CHAPTER_THEMES,
  CHAPTER_TYPES,
  inferChapterType,
  normalizeAnimation,
  normalizeExternalUrl,
  type CampaignSettings,
  type ChapterMedia,
  type PublishedStory,
  type StoryChapter,
  type TypographyStyle,
} from '../../types/wrapped';
import { resolveMediaUrl } from '../../lib/dataService';
import { StoryBackdrop } from './StoryBackdrop';
import { AnimatedBlock, AnimatedText, EASE_EXPO } from './StoryMotion';

function AnimatedCounter({ value, suffix = '' }: { value: number; suffix?: string }) {
  const prefersReduced = useReducedMotion();
  const [display, setDisplay] = useState(prefersReduced ? value : 0);

  useEffect(() => {
    if (prefersReduced) {
      setDisplay(value);
      return;
    }
    let frame = 0;
    const duration = 1100;
    const start = performance.now() + 240;

    const step = (now: number) => {
      if (now < start) {
        frame = requestAnimationFrame(step);
        return;
      }
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 4);
      setDisplay(Math.round(value * eased));
      if (progress < 1) {
        frame = requestAnimationFrame(step);
      }
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, prefersReduced]);

  return (
    <span className="tabular-nums">
      {display}
      {suffix}
    </span>
  );
}

function useResolvedAsset(src?: string) {
  const [url, setUrl] = useState('');
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let active = true;
    setFailed(false);
    if (!src) {
      setUrl('');
      return;
    }
    resolveMediaUrl(src).then((resolved) => {
      if (active) setUrl(resolved);
    });
    return () => {
      active = false;
    };
  }, [src]);

  return { url, failed, onError: () => setFailed(true) };
}

function getTypographyClasses(style?: TypographyStyle): string {
  switch (style) {
    case 'sans':
      return 'font-sans font-bold tracking-[-0.03em]';
    case 'serif':
      return 'font-display font-medium tracking-[-0.02em]';
    case 'italic-quote':
      return 'font-display italic font-bold tracking-[-0.02em]';
    case 'mono-display':
      return 'font-mono-meta font-medium tracking-[-0.02em] uppercase';
    case 'editorial-bold':
    default:
      return 'font-display font-bold tracking-[-0.028em]';
  }
}

function getTreatmentClasses(media?: ChapterMedia): string {
  switch (media?.treatment) {
    case 'circle':
      return 'rounded-full object-cover aspect-square';
    case 'framed':
      return 'rounded-none border-2 border-current/25 p-1.5 bg-white/10 object-cover';
    case 'duotone':
      return 'rounded-2xl object-cover grayscale contrast-125 mix-blend-luminosity';
    case 'darkened':
      return 'rounded-2xl object-cover brightness-75 contrast-110';
    case 'full-bleed':
      return 'h-full w-full object-cover';
    case 'natural':
      return 'rounded-xl object-contain';
    case 'rounded':
    default:
      return 'rounded-2xl object-cover';
  }
}

interface StoryChapterProps {
  chapter: StoryChapter;
  chapterIndex: number;
  totalChapters: number;
  story: PublishedStory;
  settings: CampaignSettings;
  onContactClick: () => void;
}

export function StoryChapter({
  chapter,
  chapterIndex,
  story,
  settings,
  onContactClick,
}: StoryChapterProps) {
  const prefersReduced = useReducedMotion();
  const chapterType = inferChapterType(chapter, chapterIndex);
  const typeMeta = CHAPTER_TYPES.find((t) => t.value === chapterType) || CHAPTER_TYPES[0];
  const anim = normalizeAnimation(chapter.animation, typeMeta.defaultAnimation);
  const preset = chapter.preset || typeMeta.defaultPreset;
  const theme = CHAPTER_THEMES[chapter.backgroundStyle] || CHAPTER_THEMES.cobalt;
  const isLight = !theme.darkChrome;

  // Resolve chapter image, brand photo, brand logo, and personal photo safely
  const chapterMediaSrc = chapter.media?.src || chapter.imageUrl || '';
  const chapterAsset = useResolvedAsset(chapterMediaSrc);
  const brandPhotoAsset = useResolvedAsset(story.brandImage);
  const brandLogoAsset = useResolvedAsset(story.brandLogo);
  const personalPhotoAsset = useResolvedAsset(story.personalImage);

  // Align controls & preset overrides
  const textAlign =
    chapter.textAlign ||
    (preset === 'celebration' ? 'center' : 'left');
  const alignClass =
    textAlign === 'center'
      ? 'text-center items-center mx-auto'
      : textAlign === 'right'
      ? 'text-right items-end ml-auto'
      : 'text-left items-start';

  const typoClass = getTypographyClasses(chapter.typography);

  // Optional JSON color overrides
  const customContainerStyle: React.CSSProperties = {
    ...(chapter.backgroundColor ? { backgroundColor: chapter.backgroundColor } : {}),
    ...(chapter.textColor ? { color: chapter.textColor } : {}),
  };
  const customAccentStyle: React.CSSProperties | undefined = chapter.accentColor
    ? { color: chapter.accentColor }
    : undefined;

  const bodyTextClass = chapter.textColor
    ? 'opacity-90'
    : isLight
    ? 'text-[#171717]/88 font-medium'
    : 'text-white/92 font-normal';
  const subtleMetaClass = chapter.textColor
    ? 'opacity-78'
    : isLight
    ? 'text-[#171717]/72'
    : 'text-white/84';

  const numericMilestones = (story.milestones || []).filter(
    (m) => typeof m.numericValue === 'number' && Number.isFinite(m.numericValue)
  );

  // CHAPTER 06 — SPECIAL BRAND CELEBRATION priority logic
  const hasBrandName = Boolean(story.brandName && story.brandName.trim());
  const celebrationTitle = hasBrandName
    ? story.brandName.trim()
    : story.displayName || story.recipientName;
  const celebrationBgSrc =
    chapterAsset.url && !chapterAsset.failed && chapter.media?.type !== 'logo'
      ? chapterAsset.url
      : brandPhotoAsset.url && !brandPhotoAsset.failed
      ? brandPhotoAsset.url
      : '';
  const celebrationLogoSrc =
    chapterAsset.url && !chapterAsset.failed && chapter.media?.type === 'logo'
      ? chapterAsset.url
      : brandLogoAsset.url && !brandLogoAsset.failed
      ? brandLogoAsset.url
      : '';

  const backdropVariant =
    chapterType === 'cover'
      ? 'opening'
      : chapterType === 'connection'
      ? 'connection'
      : chapterType === 'journey'
      ? 'showcase'
      : chapterType === 'impact'
      ? 'impact'
      : chapterType === 'personal'
      ? 'human'
      : chapterType === 'celebration'
      ? 'celebration'
      : 'closing';

  // Subtle desktop pointer parallax for Chapter 03 visual and Chapter 06 celebration backdrop
  const rawParallaxX = useMotionValue(0);
  const rawParallaxY = useMotionValue(0);
  const parallaxX = useSpring(rawParallaxX, { stiffness: 95, damping: 24 });
  const parallaxY = useSpring(rawParallaxY, { stiffness: 95, damping: 24 });

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    if (chapterType !== 'journey' && chapterType !== 'celebration') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawParallaxX.set(nx * -16);
    rawParallaxY.set(ny * -12);
  };

  const safeClosingWhatsappUrl = normalizeExternalUrl(settings.whatsappUrl);

  const isImmersivePhoto =
    preset === 'immersive-photo' && Boolean(chapterAsset.url && !chapterAsset.failed);

  return (
    <div
      onPointerMove={handlePointerMove}
      className={`relative flex min-h-full w-full flex-col justify-between overflow-hidden ${theme.text}`}
      style={customContainerStyle}
    >
      {/* Atmospheric Backdrop (skipped when solid custom backgroundColor overrides) */}
      {!chapter.backgroundColor && (
        <StoryBackdrop
          backgroundStyle={chapter.backgroundStyle}
          variant={backdropVariant}
        />
      )}

      {/* Optional full-bleed backdrop image for immersive-photo preset */}
      {chapterType !== 'celebration' && isImmersivePhoto && (
        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
          <motion.img
            src={chapterAsset.url}
            alt={chapter.media?.alt || chapter.headline}
            onError={chapterAsset.onError}
            referrerPolicy="no-referrer"
            initial={prefersReduced ? false : { scale: 1.08, opacity: 0.6 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 1.15, ease: EASE_EXPO }}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#171717]/88 via-[#171717]/62 to-[#171717]/50" />
        </div>
      )}

      {/* CHAPTER 06 — Full-bleed darkened brand image behind bold brand name */}
      {chapterType === 'celebration' && celebrationBgSrc && (
        <div className="pointer-events-none absolute inset-0 z-[1]" aria-hidden="true">
          <motion.img
            src={celebrationBgSrc}
            alt={`${celebrationTitle} celebration visual`}
            referrerPolicy="no-referrer"
            style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY, scale: 1.07 }}
            initial={
              prefersReduced
                ? false
                : { scale: 1.12, opacity: 0.4, filter: 'blur(8px)' }
            }
            animate={{ scale: 1.05, opacity: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.15, ease: EASE_EXPO }}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(16,18,36,0.68) 0%, rgba(16,18,36,0.78) 52%, rgba(16,18,36,0.88) 100%)',
            }}
          />
        </div>
      )}

      {/* Main Content Container */}
      <div
        className={`relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 sm:px-10 lg:px-14 story-content-top-space story-content-bottom-space ${
          textAlign === 'center' ? 'items-center text-center' : ''
        }`}
      >
        {/* ─── CHAPTER 01: THE INTRODUCTION (cover) ─── */}
        {chapterType === 'cover' && (
          <div className={`flex flex-col w-full max-w-4xl ${alignClass}`}>
            <AnimatedBlock animation="fade-rise" delay={0.04} duration={0.48}>
              <p
                className={`font-mono-meta text-xs sm:text-[13px] font-medium tracking-[0.18em] uppercase mb-5 ${theme.accent}`}
                style={customAccentStyle}
              >
                {settings.logoText || 'BRANDAS MEDIA'} WRAPPED {story.campaignYear} · {story.category}
              </p>
            </AnimatedBlock>

            {((chapterAsset.url && !chapterAsset.failed) ||
              (personalPhotoAsset.url && !personalPhotoAsset.failed)) &&
              !isImmersivePhoto && (
                <AnimatedBlock animation="image-focus" delay={0.14} duration={0.8} className="mb-6">
                  <img
                    src={chapterAsset.url && !chapterAsset.failed ? chapterAsset.url : personalPhotoAsset.url}
                    alt={chapter.media?.alt || story.displayName || story.recipientName}
                    onError={chapterAsset.onError}
                    referrerPolicy="no-referrer"
                    className={`h-24 w-24 sm:h-28 sm:w-28 border-2 border-[#FFD52F]/70 shadow-xl ${
                      chapter.media?.treatment ? getTreatmentClasses(chapter.media) : 'rounded-full object-cover'
                    }`}
                  />
                </AnimatedBlock>
              )}

            <AnimatedText
              as="h1"
              text={chapter.headline}
              animation={anim.type}
              duration={anim.duration}
              delay={anim.delay}
              stagger={anim.stagger}
              accentLastWord
              accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
              accentStyle={customAccentStyle}
              className={`${typoClass} text-[clamp(2.85rem,8vw,6rem)] leading-[0.99]`}
            />

            <motion.div
              initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.42, ease: EASE_EXPO }}
              style={{
                originX: textAlign === 'center' ? 0.5 : 0,
                backgroundColor: chapter.accentColor || (isLight ? '#253FE0' : '#FFD52F'),
              }}
              className="mt-7 mb-6 h-[4px] w-24 rounded-full"
              aria-hidden="true"
            />

            <AnimatedBlock animation={anim.type === 'none' ? 'none' : 'fade-rise'} delay={0.48} duration={0.56}>
              <p className={`text-lg sm:text-xl md:text-[22px] leading-[1.55] max-w-[52ch] ${bodyTextClass}`}>
                {chapter.body || story.openingMessage}
              </p>
            </AnimatedBlock>

            <AnimatedBlock animation={anim.type === 'none' ? 'none' : 'fade-rise'} delay={0.62} duration={0.5}>
              <div className={`mt-9 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-sm font-mono-meta font-medium ${subtleMetaClass}`}>
                <span className="font-semibold">{story.displayName || story.recipientName}</span>
                {story.brandName && (
                  <>
                    <span aria-hidden="true" style={customAccentStyle} className={theme.accent}>·</span>
                    <span>{story.brandName}</span>
                  </>
                )}
              </div>
              {story.isDemo && (
                <p className={`mt-3 font-mono-meta text-[11px] font-medium uppercase tracking-[0.16em] ${theme.accent}`}>
                  Fictional demonstration story
                </p>
              )}
            </AnimatedBlock>
          </div>
        )}

        {/* ─── CHAPTER 02: THE CONNECTION ─── */}
        {chapterType === 'connection' && (
          <div className={preset === 'minimal' ? 'max-w-3xl w-full' : 'grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full'}>
            <div className={preset === 'minimal' ? '' : 'lg:col-span-7'}>
              <AnimatedBlock animation="fade-rise" delay={0.05} duration={0.45}>
                <p
                  className={`font-mono-meta text-xs sm:text-[13px] font-medium tracking-[0.16em] uppercase mb-4 ${theme.accent}`}
                  style={customAccentStyle}
                >
                  {chapter.subtitle || story.timeline || `Campaign ${story.campaignYear}`}
                </p>
              </AnimatedBlock>

              <AnimatedText
                text={chapter.headline}
                animation={anim.type}
                duration={anim.duration}
                delay={anim.delay}
                stagger={anim.stagger}
                accentLastWord
                accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
                accentStyle={customAccentStyle}
                className={`${typoClass} text-[clamp(2.4rem,5.8vw,4.5rem)] leading-[1.03]`}
              />

              <AnimatedBlock animation="fade-rise" delay={0.4} duration={0.55}>
                <p className={`mt-6 text-lg sm:text-xl leading-[1.6] max-w-[52ch] ${bodyTextClass}`}>
                  {chapter.body}
                </p>
              </AnimatedBlock>
            </div>

            {preset !== 'minimal' && (
              <AnimatedBlock
                animation="slide-right"
                delay={0.32}
                duration={0.62}
                className="lg:col-span-5"
              >
                <div
                  className={`relative rounded-2xl border p-6 sm:p-7 backdrop-blur-md ${
                    isLight
                      ? 'border-[#171717]/12 bg-white/70 shadow-[0_14px_40px_rgba(37,63,224,0.08)]'
                      : 'border-white/16 bg-white/8 shadow-[0_16px_44px_rgba(0,0,0,0.2)]'
                  }`}
                >
                  <motion.div
                    initial={prefersReduced ? false : { scaleY: 0 }}
                    animate={{ scaleY: 1 }}
                    transition={{ duration: 0.78, delay: 0.5, ease: EASE_EXPO }}
                    style={{ originY: 0 }}
                    className={`absolute left-[34px] sm:left-[38px] top-[52px] bottom-[52px] w-[2px] ${
                      isLight
                        ? 'bg-gradient-to-b from-[#253FE0] to-[#FFD52F]'
                        : 'bg-gradient-to-b from-[#FFD52F] to-white/60'
                    }`}
                    aria-hidden="true"
                  />

                  <div className="relative space-y-9">
                    <div className="flex items-start gap-4">
                      <div
                        className={`mt-1 h-4 w-4 shrink-0 rounded-full ring-4 ${
                          isLight
                            ? 'bg-[#253FE0] ring-[#253FE0]/20'
                            : 'bg-[#FFD52F] ring-[#FFD52F]/25'
                        }`}
                      />
                      <div>
                        <p className={`font-mono-meta text-[11px] font-medium uppercase tracking-[0.12em] ${subtleMetaClass}`}>
                          Initial Connection
                        </p>
                        <p className="mt-1 text-lg font-bold">
                          {chapter.highlightedText || `${story.campaignYear} · Our paths crossed`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-4">
                      <div
                        className={`mt-1 h-4 w-4 shrink-0 rounded-[4px] ring-4 ${
                          isLight
                            ? 'bg-[#FFD52F] ring-[#FFD52F]/35 border border-[#171717]/20'
                            : 'bg-white ring-white/25'
                        }`}
                      />
                      <div>
                        <p className={`font-mono-meta text-[11px] font-medium uppercase tracking-[0.12em] ${subtleMetaClass}`}>
                          Relationship
                        </p>
                        <p className="mt-1 text-lg font-bold">
                          {story.category.charAt(0) + story.category.slice(1).toLowerCase()}
                          {story.brandName ? ` · ${story.brandName}` : ` · ${story.recipientName}`}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </AnimatedBlock>
            )}
          </div>
        )}

        {/* ─── CHAPTER 03: THE JOURNEY ─── */}
        {chapterType === 'journey' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
            <div className={chapter.media?.placement === 'left' ? 'lg:col-span-6 lg:order-2' : 'lg:col-span-6'}>
              <AnimatedBlock animation="fade-rise" delay={0.05} duration={0.45}>
                <p
                  className={`font-mono-meta text-xs font-medium tracking-[0.16em] uppercase mb-4 ${theme.accent}`}
                  style={customAccentStyle}
                >
                  {chapter.subtitle || story.projectName || 'Shared Journey'}
                </p>
              </AnimatedBlock>

              <AnimatedText
                text={chapter.headline}
                animation={anim.type}
                duration={anim.duration}
                delay={anim.delay}
                stagger={anim.stagger}
                accentLastWord
                accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
                accentStyle={customAccentStyle}
                className={`${typoClass} text-[clamp(2.3rem,5.4vw,4.3rem)] leading-[1.03]`}
              />

              <AnimatedBlock animation="fade-rise" delay={0.38} duration={0.55}>
                <p className={`mt-5 text-lg sm:text-xl leading-[1.58] max-w-[50ch] ${bodyTextClass}`}>
                  {chapter.body}
                </p>
              </AnimatedBlock>

              {(story.projectName || story.services) && (
                <AnimatedBlock animation="fade-rise" delay={0.54} duration={0.48}>
                  <div className={`mt-7 border-t ${theme.hairline} pt-5 space-y-1.5`}>
                    {story.projectName && <p className="text-base font-bold">{story.projectName}</p>}
                    {story.services && (
                      <p className={`font-mono-meta text-xs font-medium ${subtleMetaClass}`}>
                        {story.services}
                      </p>
                    )}
                  </div>
                </AnimatedBlock>
              )}
            </div>

            <AnimatedBlock
              animation={anim.type === 'none' ? 'none' : 'image-focus'}
              delay={0.28}
              duration={0.85}
              className={chapter.media?.placement === 'left' ? 'lg:col-span-6 lg:order-1' : 'lg:col-span-6'}
            >
              {chapterAsset.url && !chapterAsset.failed && !isImmersivePhoto ? (
                <motion.div
                  style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY }}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#171717]/15 shadow-[0_24px_60px_rgba(23,23,23,0.18)] bg-[#171717]"
                >
                  <img
                    src={chapterAsset.url}
                    alt={chapter.media?.alt || story.projectName || chapter.headline}
                    onError={chapterAsset.onError}
                    referrerPolicy="no-referrer"
                    className={`h-full w-full ${getTreatmentClasses(chapter.media)}`}
                  />
                </motion.div>
              ) : (
                <motion.div
                  style={prefersReduced ? undefined : { x: parallaxX, y: parallaxY }}
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl p-7 sm:p-9 flex flex-col justify-between text-white shadow-[0_28px_70px_rgba(23,44,181,0.28)]"
                >
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(135deg, #171717 0%, #161E4A 54%, #253FE0 100%)',
                    }}
                    aria-hidden="true"
                  />
                  <div className="story-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-soft-light" aria-hidden="true" />
                  <div className="relative z-10 flex items-start justify-between gap-4">
                    <span className="font-mono-meta text-[11px] font-medium uppercase tracking-[0.16em] text-[#FFD52F]">
                      {story.category} · {story.campaignYear}
                    </span>
                    <ArrowUpRight className="h-5 w-5 text-[#FFD52F]" aria-hidden="true" />
                  </div>

                  <div className="relative z-10 my-auto py-4">
                    <div className="grid grid-cols-12 gap-2 mb-6" aria-hidden="true">
                      <motion.div
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.7, delay: 0.45, ease: EASE_EXPO }}
                        style={{ originX: 0 }}
                        className="col-span-7 h-2 rounded-full bg-[#253FE0]"
                      />
                      <motion.div
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.65, delay: 0.58, ease: EASE_EXPO }}
                        style={{ originX: 0 }}
                        className="col-span-3 h-2 rounded-full bg-[#FFD52F]"
                      />
                      <motion.div
                        initial={prefersReduced ? false : { scaleX: 0 }}
                        animate={{ scaleX: 1 }}
                        transition={{ duration: 0.6, delay: 0.7, ease: EASE_EXPO }}
                        style={{ originX: 0 }}
                        className="col-span-2 h-2 rounded-full bg-white/35"
                      />
                    </div>
                    <p className="font-display text-3xl sm:text-4xl font-bold leading-[1.08] tracking-[-0.02em] text-white">
                      {story.projectName || story.brandName || chapter.highlightedText || story.recipientName}
                    </p>
                  </div>

                  <div className="relative z-10 border-t border-white/20 pt-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono-meta font-medium text-white/85">
                    <span className="truncate">{chapter.highlightedText || story.services || 'Shared Milestone'}</span>
                    <span className="text-[#FFD52F]">{story.timeline || story.campaignYear}</span>
                  </div>
                </motion.div>
              )}
            </AnimatedBlock>
          </div>
        )}

        {/* ─── CHAPTER 04: THE IMPACT ─── */}
        {chapterType === 'impact' && (
          <div className={`max-w-4xl w-full flex flex-col ${alignClass}`}>
            <AnimatedBlock animation="fade-rise" delay={0.05} duration={0.45}>
              <p
                className={`font-mono-meta text-xs font-medium tracking-[0.16em] uppercase mb-4 ${theme.accent}`}
                style={customAccentStyle}
              >
                {chapter.subtitle || 'Verified milestones'}
              </p>
            </AnimatedBlock>

            <AnimatedText
              text={chapter.headline}
              animation={anim.type}
              duration={anim.duration}
              delay={anim.delay}
              stagger={anim.stagger}
              accentLastWord
              accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
              accentStyle={customAccentStyle}
              className={`${typoClass} text-[clamp(2.5rem,6.4vw,5rem)] leading-[1.02]`}
            />

            <AnimatedBlock animation="fade-rise" delay={0.38} duration={0.55}>
              <p className={`mt-5 text-lg sm:text-xl leading-[1.58] max-w-[54ch] ${bodyTextClass}`}>
                {chapter.body}
              </p>
            </AnimatedBlock>

            {numericMilestones.length > 0 ? (
              <div className={`mt-10 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7 sm:gap-9 border-t ${theme.hairline} pt-8`}>
                {numericMilestones.slice(0, 6).map((m, idx) => (
                  <AnimatedBlock
                    key={`${m.label}-${idx}`}
                    animation={anim.type === 'none' ? 'none' : 'scale-reveal'}
                    delay={0.42 + idx * 0.14}
                    duration={0.52}
                  >
                    <p
                      className={`font-display text-6xl sm:text-7xl font-bold leading-none ${theme.accent}`}
                      style={customAccentStyle}
                    >
                      <AnimatedCounter value={m.numericValue || 0} suffix={m.unit || ''} />
                    </p>
                    <motion.div
                      initial={prefersReduced ? false : { scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ duration: 0.68, delay: 0.58 + idx * 0.14, ease: EASE_EXPO }}
                      style={{
                        originX: 0,
                        backgroundColor: chapter.accentColor || (isLight ? '#253FE0' : '#FFD52F'),
                      }}
                      className="mt-3 mb-2.5 h-[3px] w-14 rounded-full"
                      aria-hidden="true"
                    />
                    <p className={`text-sm sm:text-base font-medium ${bodyTextClass}`}>{m.label}</p>
                  </AnimatedBlock>
                ))}
              </div>
            ) : (
              <AnimatedBlock animation="fade-rise" delay={0.5} className={`mt-10 w-full border-t ${theme.hairline} pt-7`}>
                <p
                  className={`font-display italic font-bold text-2xl sm:text-4xl ${theme.accent}`}
                  style={customAccentStyle}
                >
                  “{chapter.highlightedText || 'Every real milestone starts with someone showing up.'}”
                </p>
              </AnimatedBlock>
            )}
          </div>
        )}

        {/* ─── CHAPTER 05: THE PERSONAL TOUCH ─── */}
        {chapterType === 'personal' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center w-full">
            <div className={(chapterAsset.url && !chapterAsset.failed) || (personalPhotoAsset.url && !personalPhotoAsset.failed) ? 'lg:col-span-7' : 'lg:col-span-10 max-w-3xl'}>
              <AnimatedBlock animation="fade-rise" delay={0.05} duration={0.45}>
                <p
                  className={`font-mono-meta text-xs font-medium tracking-[0.18em] uppercase mb-5 ${theme.accent}`}
                  style={customAccentStyle}
                >
                  {chapter.subtitle || 'A personal note'}
                </p>
              </AnimatedBlock>

              <AnimatedText
                text={chapter.headline}
                animation={anim.type}
                duration={anim.duration}
                delay={anim.delay}
                stagger={anim.stagger}
                accentLastWord
                accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
                accentStyle={customAccentStyle}
                className={`${typoClass} text-[clamp(2.45rem,6.2vw,4.8rem)] leading-[1.03]`}
              />

              <motion.div
                initial={prefersReduced ? false : { scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.36, ease: EASE_EXPO }}
                style={{ originX: 0 }}
                className={`mt-7 h-px w-full ${isLight ? 'bg-[#171717]/18' : 'bg-white/24'}`}
                aria-hidden="true"
              />

              <AnimatedBlock animation="fade-rise" delay={0.48} duration={0.6}>
                <p className={`mt-7 text-lg sm:text-xl md:text-[22px] leading-[1.68] max-w-[56ch] ${bodyTextClass}`}>
                  {chapter.body}
                </p>
              </AnimatedBlock>

              {chapter.highlightedText && (
                <AnimatedBlock animation="blur-reveal" delay={0.68} duration={0.6}>
                  <p
                    className={`mt-7 font-display italic font-bold text-2xl sm:text-4xl leading-tight ${theme.accent}`}
                    style={customAccentStyle}
                  >
                    “{chapter.highlightedText}”
                  </p>
                </AnimatedBlock>
              )}

              {chapter.closingNote && (
                <AnimatedBlock animation="fade-rise" delay={0.82} duration={0.45}>
                  <p className={`mt-4 font-mono-meta text-xs uppercase tracking-[0.12em] ${subtleMetaClass}`}>
                    {chapter.closingNote}
                  </p>
                </AnimatedBlock>
              )}
            </div>

            {((chapterAsset.url && !chapterAsset.failed) ||
              (personalPhotoAsset.url && !personalPhotoAsset.failed)) &&
              !isImmersivePhoto && (
                <AnimatedBlock animation="image-focus" delay={0.3} duration={0.85} className="lg:col-span-5">
                  <div className="relative aspect-[4/5] w-full max-w-sm mx-auto overflow-hidden rounded-2xl border border-white/15 shadow-2xl bg-[#171717]">
                    <img
                      src={chapterAsset.url && !chapterAsset.failed ? chapterAsset.url : personalPhotoAsset.url}
                      alt={story.displayName || story.recipientName}
                      onError={chapterAsset.onError}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                </AnimatedBlock>
              )}
          </div>
        )}

        {/* ─── CHAPTER 06: THE SPECIAL BRAND CELEBRATION ─── */}
        {chapterType === 'celebration' && (
          <div className="flex flex-col items-center text-center max-w-5xl w-full py-6">
            {/* Priority 2: Brand logo displayed prominently when no full-bleed photo (or paired cleanly above brand name) */}
            {celebrationLogoSrc && (
              <AnimatedBlock animation="scale-reveal" delay={0.08} duration={0.65} className="mb-7">
                <img
                  src={celebrationLogoSrc}
                  alt={`${celebrationTitle} logo`}
                  referrerPolicy="no-referrer"
                  className="h-20 sm:h-24 w-auto max-w-[260px] object-contain mx-auto drop-shadow-[0_12px_28px_rgba(0,0,0,0.3)]"
                />
              </AnimatedBlock>
            )}

            <AnimatedBlock animation="fade-rise" delay={0.12} duration={0.5}>
              <p
                className={`font-mono-meta text-xs sm:text-sm font-medium tracking-[0.22em] uppercase mb-5 ${
                  celebrationBgSrc ? 'text-[#FFD52F]' : theme.accent
                }`}
                style={customAccentStyle}
              >
                {chapter.headline || 'Today, we celebrate'}
              </p>
            </AnimatedBlock>

            {/* Focal Point: Brand Name (or Personal Name fallback) in monumental bold typography */}
            <AnimatedText
              as="h2"
              text={celebrationTitle.toUpperCase()}
              animation={anim.type}
              duration={anim.duration}
              delay={anim.delay + 0.08}
              stagger={anim.stagger}
              className={`font-display font-bold uppercase tracking-[-0.02em] leading-[0.98] text-[clamp(2.65rem,9.2vw,6.8rem)] ${
                celebrationBgSrc ? 'text-white drop-shadow-[0_12px_40px_rgba(0,0,0,0.5)]' : ''
              }`}
            />

            <motion.div
              initial={prefersReduced ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.72, delay: 0.48, ease: EASE_EXPO }}
              style={{
                originX: 0.5,
                backgroundColor: chapter.accentColor || '#FFD52F',
              }}
              className="my-8 h-[4px] w-28 rounded-full"
              aria-hidden="true"
            />

            <AnimatedBlock animation="fade-rise" delay={0.58} duration={0.55}>
              <p
                className={`text-xl sm:text-2xl font-medium max-w-[46ch] leading-snug ${
                  celebrationBgSrc ? 'text-white/95' : bodyTextClass
                }`}
              >
                {chapter.subtitle || 'Thank you for being part of our journey.'}
              </p>
            </AnimatedBlock>

            {chapter.body && (
              <AnimatedBlock animation="fade-rise" delay={0.72} duration={0.55}>
                <p
                  className={`mt-4 text-base sm:text-lg max-w-[50ch] leading-relaxed ${
                    celebrationBgSrc ? 'text-white/82' : subtleMetaClass
                  }`}
                >
                  {chapter.body}
                </p>
              </AnimatedBlock>
            )}
          </div>
        )}

        {/* ─── CHAPTER 07: THE CLOSING ─── */}
        {chapterType === 'closing' && (
          <div className={`max-w-3xl w-full flex flex-col ${alignClass}`}>
            <AnimatedBlock animation="fade-rise" delay={0.05} duration={0.45}>
              <p
                className={`font-mono-meta text-xs font-medium tracking-[0.18em] uppercase mb-5 ${theme.accent}`}
                style={customAccentStyle}
              >
                {settings.tagline || 'THE PEOPLE BEHIND THE PROGRESS.'}
              </p>
            </AnimatedBlock>

            <AnimatedText
              text={chapter.headline}
              animation={anim.type}
              duration={anim.duration}
              delay={anim.delay}
              stagger={anim.stagger}
              accentLastWord
              accentClassName={isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'}
              accentStyle={customAccentStyle}
              className={`${typoClass} text-[clamp(2.6rem,6.8vw,5.2rem)] leading-[1.01]`}
            />

            <AnimatedBlock animation="fade-rise" delay={0.45} duration={0.55}>
              <p className={`mt-6 text-lg sm:text-xl md:text-[22px] leading-[1.58] max-w-[52ch] ${bodyTextClass}`}>
                {chapter.body}
              </p>
            </AnimatedBlock>

            {safeClosingWhatsappUrl && (
              <AnimatedBlock animation="scale-reveal" delay={0.62} duration={0.5} className="mt-9 flex flex-wrap items-center gap-3.5">
                <motion.a
                  href={safeClosingWhatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onContactClick}
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  className="flex h-12 sm:h-[52px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/12 backdrop-blur-md px-7 text-sm font-semibold text-white transition-colors hover:bg-white/22 whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{settings.contactLabel || 'Say hello'}</span>
                </motion.a>
              </AnimatedBlock>
            )}

            <AnimatedBlock animation="fade-rise" delay={0.78} duration={0.5} className={`mt-11 w-full border-t ${theme.hairline} pt-6`}>
              <p className="font-display italic font-bold text-2xl sm:text-3xl">
                {chapter.highlightedText || `With gratitude, ${settings.brandName || 'Brandas Media'}`}
              </p>
              <p className={`font-mono-meta text-xs uppercase tracking-[0.14em] mt-1.5 ${subtleMetaClass}`}>
                {settings.logoText || 'BRANDAS MEDIA'} · {story.campaignYear}
              </p>
            </AnimatedBlock>
          </div>
        )}
      </div>
    </div>
  );
}
