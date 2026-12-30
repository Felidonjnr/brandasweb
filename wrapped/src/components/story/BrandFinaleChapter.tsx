import { useEffect, useState } from 'react';
import { motion, useMotionValue, useReducedMotion, useSpring } from 'framer-motion';
import {
  ArrowUpRight,
  Check,
  Copy,
  MessageCircle,
  UserPlus,
} from 'lucide-react';
import {
  DEFAULT_SETTINGS,
  buildWhatsAppDestination,
  isOfferActive,
  normalizeExternalUrl,
  type CampaignSettings,
} from '../../types/wrapped';
import { resolveMediaUrl } from '../../lib/dataService';
import { StoryBackdrop } from './StoryBackdrop';
import { EASE_EXPO } from './StoryMotion';

interface BrandFinaleChapterProps {
  settings: CampaignSettings;
  campaignYear: string;
  onEnquiryClick: () => void;
  onReferralClick: () => void;
}

export function BrandFinaleChapter({
  settings,
  campaignYear,
  onEnquiryClick,
  onReferralClick,
}: BrandFinaleChapterProps) {
  const prefersReduced = useReducedMotion();
  const [logoUrl, setLogoUrl] = useState('');
  const [brandBgUrl, setBrandBgUrl] = useState('');
  const [logoFailed, setLogoFailed] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const [copiedReferral, setCopiedReferral] = useState(false);

  const finale = settings.finale || DEFAULT_SETTINGS.finale;
  const enquiry = settings.enquiry || DEFAULT_SETTINGS.enquiry;
  const referral = settings.referral || DEFAULT_SETTINGS.referral;
  const offer = settings.offer || DEFAULT_SETTINGS.offer;

  const fromYear = finale.fromYear || campaignYear || '2026';
  const toYear = finale.toYear || '2027';

  const enquiryHref = buildWhatsAppDestination(
    enquiry.whatsappDestination,
    enquiry.preparedMessage
  );
  const referralHref = buildWhatsAppDestination(
    enquiry.whatsappDestination,
    referral.preparedMessage
  );
  const showOffer = isOfferActive(offer);
  const offerHref = normalizeExternalUrl(offer.ctaDestination);

  // Subtle desktop pointer parallax for brand image backdrop
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const px = useSpring(rawX, { stiffness: 90, damping: 24 });
  const py = useSpring(rawY, { stiffness: 90, damping: 24 });

  useEffect(() => {
    let active = true;
    setLogoFailed(false);
    if (!finale.logoUrl) {
      setLogoUrl('');
      return;
    }
    resolveMediaUrl(finale.logoUrl).then((url) => {
      if (active) setLogoUrl(url);
    });
    return () => {
      active = false;
    };
  }, [finale.logoUrl]);

  useEffect(() => {
    let active = true;
    setBgFailed(false);
    if (!finale.brandImageUrl) {
      setBrandBgUrl('');
      return;
    }
    resolveMediaUrl(finale.brandImageUrl).then((url) => {
      if (active) setBrandBgUrl(url);
    });
    return () => {
      active = false;
    };
  }, [finale.brandImageUrl]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReduced || e.pointerType !== 'mouse') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    rawX.set(nx * -18);
    rawY.set(ny * -14);
  };

  const handleCopyReferral = async () => {
    try {
      await navigator.clipboard.writeText(referral.preparedMessage);
      setCopiedReferral(true);
      onReferralClick();
      window.setTimeout(() => setCopiedReferral(false), 2600);
    } catch {
      // Fallback ignored cleanly
    }
  };

  const services =
    Array.isArray(finale.services) && finale.services.length > 0
      ? finale.services
      : DEFAULT_SETTINGS.finale.services;

  return (
    <div
      onPointerMove={handlePointerMove}
      className="relative flex min-h-full w-full flex-col overflow-hidden bg-[#0E1330] text-white"
    >
      <StoryBackdrop backgroundStyle="deep-blue" variant="finale" />

      {/* Optional centrally configured brand image backdrop with subtle parallax & dark scrim */}
      {brandBgUrl && !bgFailed && (
        <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden" aria-hidden="true">
          <motion.img
            src={brandBgUrl}
            alt={`${settings.brandName || 'Brandas Media'} backdrop`}
            onError={() => setBgFailed(true)}
            referrerPolicy="no-referrer"
            style={prefersReduced ? undefined : { x: px, y: py, scale: 1.07 }}
            initial={prefersReduced ? false : { opacity: 0, scale: 1.12 }}
            animate={{ opacity: 0.28, scale: 1.06 }}
            transition={{ duration: 1.2, ease: EASE_EXPO }}
            className="h-full w-full object-cover"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, rgba(11,16,52,0.8) 0%, rgba(11,16,52,0.9) 55%, rgba(10,12,24,0.97) 100%)',
            }}
          />
        </div>
      )}

      {/* Main Scrollable Finale Canvas */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-1 flex-col justify-center px-6 sm:px-10 lg:px-14 story-content-top-space story-content-bottom-space space-y-12 sm:space-y-14">
        {/* Stage 1: Cinematic 2026 → 2027 Year Transition */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <motion.span
              initial={prefersReduced ? false : { opacity: 1, scale: 1, y: 0 }}
              animate={{ opacity: 0.42, scale: 0.88, y: -4 }}
              transition={{ duration: 1.1, delay: 0.35, ease: EASE_EXPO }}
              className="font-mono-meta text-2xl sm:text-4xl font-medium tabular-nums line-through decoration-[#FFD52F]/60"
            >
              {fromYear}
            </motion.span>

            <motion.span
              initial={prefersReduced ? false : { scaleX: 0, opacity: 0 }}
              animate={{ scaleX: 1, opacity: 1 }}
              transition={{ duration: 0.75, delay: 0.65, ease: EASE_EXPO }}
              style={{ originX: 0 }}
              className="h-[2px] w-12 sm:w-20 bg-[#FFD52F]"
              aria-hidden="true"
            />

            <motion.span
              initial={prefersReduced ? false : { opacity: 0, y: 24, scale: 0.9, filter: 'blur(8px)' }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
              transition={{ duration: 0.95, delay: 0.85, ease: EASE_EXPO }}
              className="font-display text-4xl sm:text-6xl font-bold tracking-[-0.03em] text-[#FFD52F] tabular-nums"
            >
              {toYear}
            </motion.span>
          </div>

          {/* Stage 2: Brandas Media Identity */}
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 1.25, ease: EASE_EXPO }}
            className="flex flex-wrap items-center gap-4 pt-2"
          >
            {logoUrl && !logoFailed ? (
              <img
                src={logoUrl}
                alt={settings.brandName || 'Brandas Media'}
                onError={() => setLogoFailed(true)}
                referrerPolicy="no-referrer"
                className="h-10 sm:h-12 w-auto max-w-[200px] object-contain"
              />
            ) : (
              <span className="font-mono-meta text-xs sm:text-sm font-medium uppercase tracking-[0.2em] text-white/88">
                {settings.logoText || 'BRANDAS MEDIA'}
              </span>
            )}
            <span aria-hidden="true" className="text-[#FFD52F]">·</span>
            <span className="font-mono-meta text-xs uppercase tracking-[0.16em] text-white/68">
              Campaign Finale
            </span>
          </motion.div>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.82, delay: 1.48, ease: EASE_EXPO }}
            className="font-display text-[clamp(2.4rem,6.5vw,5rem)] font-bold leading-[1.02] tracking-[-0.028em] max-w-4xl text-balance"
          >
            {finale.headline}
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.72, delay: 1.75, ease: EASE_EXPO }}
            className="text-lg sm:text-xl leading-[1.62] text-white/88 max-w-[60ch]"
          >
            {finale.supportingMessage}
          </motion.p>
        </section>

        {/* Stage 3: Simple Brandas Media Overview Cards */}
        <motion.section
          initial={prefersReduced ? false : { opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.72, delay: 1.95, ease: EASE_EXPO }}
          aria-label="About Brandas Media"
          className="border-t border-white/16 pt-8"
        >
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[#FFD52F] mb-5">
            About {settings.brandName || 'Brandas Media'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {services.slice(0, 4).map((service, idx) => (
              <motion.div
                key={`${service.title}-${idx}`}
                initial={prefersReduced ? false : { opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.52, delay: 2.08 + idx * 0.1, ease: EASE_EXPO }}
                className="group flex flex-col justify-between rounded-2xl border border-white/14 bg-white/[0.045] p-5 sm:p-6 transition-colors hover:border-[#FFD52F]/55 hover:bg-white/[0.065]"
              >
                <div>
                  <p className="font-mono-meta text-[11px] text-white/50 mb-3 tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </p>
                  <h2 className="font-display text-lg sm:text-xl font-bold leading-snug text-white group-hover:text-[#FFD52F] transition-colors text-balance">
                    {service.title}
                  </h2>
                </div>
                <p className="mt-3 text-sm leading-relaxed text-white/75">
                  {service.description}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Stage 4: Bold Yellow Business Enquiry CTA + Simple Referral Button */}
        <motion.section
          initial={prefersReduced ? false : { opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.65, delay: 2.5, ease: EASE_EXPO }}
          className="border-t border-white/16 pt-8 grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10 items-start"
        >
          {/* Primary Action: Bold Yellow Business Enquiry Button */}
          <div className="space-y-3.5">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#FFD52F]">
              Work with us
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white text-balance">
              {enquiry.heading}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-white/78 max-w-[48ch]">
              {enquiry.supportingCopy}
            </p>
            {enquiryHref && (
              <div className="pt-2">
                <motion.a
                  href={enquiryHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onEnquiryClick}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="inline-flex h-12 sm:h-[52px] items-center justify-center gap-2.5 rounded-full bg-[#FFD52F] px-8 text-sm font-bold text-[#171717] shadow-[0_12px_30px_rgba(255,213,47,0.28)] hover:brightness-95 transition-all whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>{enquiry.ctaLabel || 'Create This for My Business'}</span>
                </motion.a>
              </div>
            )}
          </div>

          {/* Secondary Action: Referral Pathway (strictly zero rewards/discounts promised) */}
          <div className="space-y-3.5">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-white/62">
              Make an introduction
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold leading-tight text-white text-balance">
              {referral.heading}
            </h3>
            <p className="text-sm sm:text-base leading-relaxed text-white/78 max-w-[48ch]">
              {referral.supportingCopy}
            </p>
            <div className="pt-2 flex flex-wrap items-center gap-2.5">
              {referralHref && (
                <motion.a
                  href={referralHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={onReferralClick}
                  whileHover={{ scale: 1.03, y: -1 }}
                  whileTap={{ scale: 0.96 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  className="inline-flex h-12 sm:h-[52px] items-center justify-center gap-2 rounded-full border border-white/35 bg-white/10 px-6 text-sm font-semibold text-white hover:bg-white/20 transition-colors whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD52F]"
                >
                  <UserPlus className="h-4 w-4 text-[#FFD52F]" />
                  <span>{referral.ctaLabel || 'Introduce Someone'}</span>
                </motion.a>
              )}
              <motion.button
                type="button"
                onClick={handleCopyReferral}
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium text-white/90 hover:bg-white/10 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFD52F] ${
                  referralHref ? 'h-12 sm:h-[52px] border-white/22' : 'h-12 sm:h-[52px] border-white/35 bg-white/10 px-6 font-semibold'
                }`}
              >
                {copiedReferral ? (
                  <>
                    <Check className="h-4 w-4 text-[#FFD52F]" />
                    <span>Intro Message Copied</span>
                  </>
                ) : (
                  <>
                    {referralHref ? <Copy className="h-4 w-4" /> : <UserPlus className="h-4 w-4 text-[#FFD52F]" />}
                    <span>{referralHref ? 'Copy Intro Note' : referral.ctaLabel || 'Introduce Someone'}</span>
                  </>
                )}
              </motion.button>
            </div>
          </div>
        </motion.section>

        {/* Stage 6: Optional Promotional Offer — Renders ONLY when explicitly enabled & valid */}
        {showOffer && (
          <motion.section
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 3.25, ease: EASE_EXPO }}
            className="border border-[#FFD52F]/45 bg-[#FFD52F]/10 rounded-2xl p-6 sm:p-7 space-y-3"
          >
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.16em] text-[#FFD52F]">
              {toYear} Offer
              {offer.endDate ? ` · Valid through ${offer.endDate}` : ''}
            </p>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {offer.title}
            </h3>
            <p className="text-sm sm:text-base text-white/86 leading-relaxed max-w-[60ch]">
              {offer.description}
            </p>
            {offer.eligibleServices && (
              <p className="font-mono-meta text-xs text-white/70">
                Eligible services: {offer.eligibleServices}
              </p>
            )}
            {offer.terms && (
              <p className="text-xs text-white/62 leading-relaxed">{offer.terms}</p>
            )}
            {offerHref && offer.ctaLabel && (
              <div className="pt-2">
                <a
                  href={offerHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-full bg-[#FFD52F] px-6 text-xs font-bold text-[#171717] hover:brightness-95 transition-all whitespace-nowrap"
                >
                  <span>{offer.ctaLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )}
          </motion.section>
        )}

        {/* Quiet Finale Sign-Off */}
        <footer className="border-t border-white/14 pt-6 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-meta text-white/55">
          <span>
            {settings.brandName || 'Brandas Media'} · {settings.tagline}
          </span>
          <span>
            {fromYear} → {toYear}
          </span>
        </footer>
      </div>
    </div>
  );
}
