import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  type CampaignSettings,
  type ChapterBackground,
  type PublishedStory,
} from '../types/wrapped';
import { StoryBackdrop } from './story/StoryBackdrop';

interface EntryShowcaseProps {
  settings: CampaignSettings;
  demoStories: PublishedStory[];
  onOpenStory: (slug: string) => void;
}

const EASE_EXPO: [number, number, number, number] = [0.22, 1, 0.36, 1];

const CARD_GRADIENTS: Record<ChapterBackground, string> = {
  cobalt:
    'linear-gradient(145deg, #2D4BFF 0%, #253FE0 48%, #101C78 100%)',
  'deep-blue':
    'linear-gradient(145deg, #1E36CC 0%, #142494 52%, #0A1142 100%)',
  charcoal:
    'linear-gradient(145deg, #242429 0%, #171717 55%, #0B0D14 100%)',
  cream:
    'linear-gradient(145deg, #FAF6EE 0%, #F5F0E7 55%, #E7DCCB 100%)',
  white:
    'linear-gradient(145deg, #FFFFFF 0%, #F4F1EA 100%)',
};

export function EntryShowcase({
  settings,
  demoStories,
  onOpenStory,
}: EntryShowcaseProps) {
  const featured = demoStories[0];
  const prefersReduced = useReducedMotion();
  const heroWords = ['The', 'people', 'behind', 'the', 'progress.'];

  return (
    <div className="min-h-[100dvh] w-full bg-[#F5F0E7] text-[#171717] flex flex-col">
      {/* Electric Cobalt Atmospheric Hero Band */}
      <div className="relative w-full text-white overflow-hidden">
        <StoryBackdrop backgroundStyle="cobalt" variant="hero" />

        {/* Clean 3-Zone Top Bar Contract */}
        <motion.header
          initial={prefersReduced ? false : { opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: EASE_EXPO }}
          className="relative z-10 mx-auto flex w-full max-w-6xl items-center justify-between gap-8 px-6 sm:px-10 py-6"
        >
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="font-mono-meta text-sm font-medium tracking-[0.18em] uppercase text-white whitespace-nowrap shrink-0 cursor-pointer"
          >
            {settings.logoText || 'BRANDAS MEDIA'}
          </button>

          <nav className="hidden md:flex items-center gap-7 text-sm font-semibold text-white/90">
            <a href="#stories" className="hover:text-[#FFD52F] transition-colors whitespace-nowrap shrink-0">
              Demo Stories
            </a>
            <a href="#how-it-works" className="hover:text-[#FFD52F] transition-colors whitespace-nowrap shrink-0">
              How It Works
            </a>
          </nav>

          <a
            href="#stories"
            className="inline-flex h-10 items-center rounded-full bg-[#FFD52F] px-5 text-xs font-bold text-[#171717] shadow-[0_8px_24px_rgba(255,213,47,0.28)] hover:brightness-95 transition-all whitespace-nowrap shrink-0"
          >
            Explore greetings
          </a>
        </motion.header>

        {/* Hero Statement */}
        <section className="relative z-10 mx-auto w-full max-w-6xl px-6 sm:px-10 pt-10 pb-24 sm:pt-16 sm:pb-32">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.08, ease: EASE_EXPO }}
            className="font-mono-meta text-xs sm:text-[13px] font-medium tracking-[0.18em] uppercase text-[#FFD52F]"
          >
            {settings.logoText || 'BRANDAS MEDIA'} WRAPPED {settings.campaignYear || '2026'}
          </motion.p>

          <h1 className="mt-5 font-display text-[clamp(3.1rem,8.4vw,6.4rem)] font-bold leading-[0.98] tracking-[-0.03em] max-w-4xl">
            {heroWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className="inline-block overflow-hidden align-bottom mr-[0.24em] pb-[0.06em]"
              >
                <motion.span
                  className={`inline-block ${idx === heroWords.length - 1 ? 'text-[#FFD52F]' : ''}`}
                  initial={prefersReduced ? false : { y: '108%', opacity: 0, rotate: 1.5 }}
                  animate={{ y: '0%', opacity: 1, rotate: 0 }}
                  transition={{
                    duration: 0.65,
                    delay: 0.14 + idx * 0.065,
                    ease: EASE_EXPO,
                  }}
                >
                  {word}
                </motion.span>
              </span>
            ))}
          </h1>

          <motion.div
            initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
            animate={{ scaleX: 1, opacity: 1 }}
            transition={{ duration: 0.68, delay: 0.52, ease: EASE_EXPO }}
            style={{ originX: 0 }}
            className="mt-8 mb-7 h-[4px] w-28 rounded-full bg-[#FFD52F]"
            aria-hidden="true"
          />

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.58, delay: 0.62, ease: EASE_EXPO }}
            className="text-lg sm:text-xl md:text-[22px] text-white/92 max-w-[54ch] leading-[1.56]"
          >
            {settings.supportingStatement || 'Your story. Our gratitude. One shared journey.'}{' '}
            A personalized appreciation experience celebrating clients, referrers, connectors,
            collaborators, and supporters across Brandas Media.
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.56, delay: 0.78, ease: EASE_EXPO }}
            className="mt-10 flex flex-wrap items-center gap-5"
          >
            {featured && (
              <motion.button
                type="button"
                onClick={() => onOpenStory(featured.slug)}
                whileHover={{ scale: 1.04, y: -1 }}
                whileTap={{ scale: 0.96 }}
                className="inline-flex h-12 sm:h-[54px] items-center gap-2.5 rounded-full bg-[#171717] px-8 text-sm font-bold text-white shadow-[0_14px_34px_rgba(0,0,0,0.3)] hover:bg-[#242429] transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Experience a Story</span>
                <ArrowRight className="h-4 w-4 text-[#FFD52F]" />
              </motion.button>
            )}
            <a
              href="#stories"
              className="inline-flex h-12 items-center text-sm font-semibold text-white hover:text-[#FFD52F] transition-colors underline underline-offset-4 whitespace-nowrap"
            >
              Browse demo editions
            </a>
          </motion.div>
        </section>
      </div>

      {/* Three Demonstration Stories */}
      <main id="stories" className="mx-auto w-full max-w-6xl px-6 sm:px-10 py-16 sm:py-24 flex-1">
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55, ease: EASE_EXPO }}
          className="flex flex-wrap items-end justify-between gap-4 border-b border-[#171717]/15 pb-6"
        >
          <div>
            <p className="font-mono-meta text-xs font-medium uppercase tracking-[0.16em] text-[#253FE0]">
              Fictional demonstrations
            </p>
            <h2 className="font-display text-3xl sm:text-5xl font-bold tracking-[-0.024em] mt-2">
              Different relationships. Distinct narratives.
            </h2>
          </div>
          <p className="text-sm sm:text-base text-[#171717]/75 max-w-sm leading-relaxed">
            Each edition opens a unique animated story URL built from the same shared engine.
          </p>
        </motion.div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
          {demoStories.map((story, idx) => {
            const isLight = story.theme === 'cream' || story.theme === 'white';
            return (
              <motion.button
                key={story.storyId}
                type="button"
                onClick={() => onOpenStory(story.slug)}
                initial={prefersReduced ? false : { opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.56, delay: idx * 0.12, ease: EASE_EXPO }}
                whileHover={prefersReduced ? undefined : { y: -6, scale: 1.015 }}
                whileTap={{ scale: 0.98 }}
                style={{ background: CARD_GRADIENTS[story.theme] || CARD_GRADIENTS.cobalt }}
                className={`group relative overflow-hidden rounded-2xl flex flex-col justify-between p-7 sm:p-8 text-left cursor-pointer min-h-[360px] shadow-[0_18px_46px_rgba(23,23,23,0.16)] ${
                  isLight ? 'text-[#171717]' : 'text-white'
                }`}
              >
                {/* Soft ambient hover glow inside each story poster */}
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-48 w-48 rounded-full blur-2xl opacity-55 transition-opacity duration-500 group-hover:opacity-95"
                  style={{
                    background: isLight
                      ? 'radial-gradient(circle, rgba(37,63,224,0.22) 0%, transparent 70%)'
                      : 'radial-gradient(circle, rgba(255,213,47,0.34) 0%, transparent 70%)',
                  }}
                  aria-hidden="true"
                />
                <div className="story-grain pointer-events-none absolute inset-0 opacity-20 mix-blend-soft-light" aria-hidden="true" />

                <div className="relative z-10 flex items-start justify-between gap-4">
                  <span
                    className={`font-mono-meta text-xs font-medium tracking-[0.14em] uppercase ${
                      isLight ? 'text-[#253FE0]' : 'text-[#FFD52F]'
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')} · {story.category}
                  </span>
                  <ArrowUpRight
                    className={`h-5 w-5 shrink-0 transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 ${
                      isLight ? 'text-[#171717]' : 'text-[#FFD52F]'
                    }`}
                  />
                </div>

                <div className="relative z-10 my-10">
                  <h3 className="font-display text-3xl sm:text-4xl font-bold leading-[1.06] tracking-[-0.02em]">
                    {story.recipientName}
                  </h3>
                  <p
                    className={`mt-3 text-base leading-relaxed ${
                      isLight ? 'text-[#171717]/80' : 'text-white/88'
                    }`}
                  >
                    {story.title}
                  </p>
                </div>

                <div
                  className={`relative z-10 border-t pt-4 flex items-center justify-between gap-2 text-xs font-mono-meta font-medium ${
                    isLight
                      ? 'border-[#171717]/15 text-[#171717]/70'
                      : 'border-white/20 text-white/80'
                  }`}
                >
                  <span className="truncate">/wrapped/{story.slug}</span>
                  <span>Demo</span>
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* How It Works Editorial Strip */}
        <section id="how-it-works" className="mt-20 sm:mt-24 border-t border-[#171717]/15 pt-14">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                num: '01',
                title: 'Structured JSON or manual',
                desc: 'Prepare each recipient story externally as structured JSON or compose directly inside the Brandas Media Story Studio.',
              },
              {
                num: '02',
                title: 'Seven personal chapters + finale',
                desc: 'Every story pairs seven choreographed personal chapters with a shared, centrally configured Brandas Media Finale.',
              },
              {
                num: '03',
                title: 'One unique link',
                desc: 'Publish selectively to a dedicated shareable URL with a downloadable appreciation card and distinct promotional sharing.',
              },
            ].map((item, idx) => (
              <motion.div
                key={item.num}
                initial={prefersReduced ? false : { opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.52, delay: idx * 0.1, ease: EASE_EXPO }}
              >
                <p className="font-mono-meta text-xs font-medium text-[#253FE0]">{item.num}</p>
                <h3 className="font-display text-2xl sm:text-3xl font-bold tracking-[-0.02em] mt-2">
                  {item.title}
                </h3>
                <p className="mt-3 text-sm sm:text-base leading-relaxed text-[#171717]/78">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </section>
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-[#171717]/12 bg-white">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-6 sm:px-10 py-6 text-xs text-[#171717]/65">
          <span className="font-mono-meta tracking-[0.12em] uppercase">
            {settings.brandName || 'Brandas Media'} Wrapped {settings.campaignYear || '2026'} · {settings.tagline}
          </span>
          <a
            href="#stories"
            className="font-bold text-[#171717] hover:text-[#253FE0]"
          >
            Explore greetings
          </a>
        </div>
      </footer>
    </div>
  );
}
