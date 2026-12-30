import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, MessageCircle, Share2, X } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  normalizeExternalUrl,
  type CampaignSettings,
  type PublishedStory,
} from '../../types/wrapped';
import { renderShareCardBlob } from '../../lib/shareCard';

export type ShareMode = 'personal' | 'brand';

interface StoryShareProps {
  isOpen: boolean;
  mode: ShareMode;
  onClose: () => void;
  story: PublishedStory;
  settings: CampaignSettings;
  onTrackPersonalShare: () => void;
  onTrackBrandShare: () => void;
}

export function StoryShare({
  isOpen,
  mode,
  onClose,
  story,
  settings,
  onTrackPersonalShare,
  onTrackBrandShare,
}: StoryShareProps) {
  const [copied, setCopied] = useState(false);
  const [cardPreviewUrl, setCardPreviewUrl] = useState<string>('');
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [generating, setGenerating] = useState(false);
  const [feedback, setFeedback] = useState<string>('');

  const isBrandMode = mode === 'brand';
  const officialCampaignUrl = normalizeExternalUrl(settings.officialCampaignUrl);
  const shareUrl = isBrandMode
    ? officialCampaignUrl
    : `${window.location.origin}/wrapped/${story.slug}`;
  const shareMessage = isBrandMode
    ? settings.brandShareMessage ||
      'I recently experienced Brandas Media Wrapped 2026 and thought you might like to discover what Brandas Media is building. They work across creative branding, digital experiences, AI solutions and technology.'
    : settings.shareMessage ||
      'I just experienced my Brandas Media Wrapped 2026. It was a beautiful reminder of the people, projects and moments that made this year meaningful.';
  const whatsappText = shareUrl ? `${shareMessage} ${shareUrl}` : shareMessage;

  useEffect(() => {
    setCopied(false);
    setFeedback('');
  }, [isOpen, mode]);

  useEffect(() => {
    if (!isOpen || isBrandMode) return;
    let active = true;
    let objectUrl = '';

    setGenerating(true);
    renderShareCardBlob(story, settings)
      .then((blob) => {
        if (!active) return;
        objectUrl = URL.createObjectURL(blob);
        setCardBlob(blob);
        setCardPreviewUrl(objectUrl);
      })
      .catch(() => {
        if (!active) return;
        setFeedback('Could not render the share card preview.');
      })
      .finally(() => {
        if (active) setGenerating(false);
      });

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [isOpen, isBrandMode, story, settings]);

  const track = () => {
    if (isBrandMode) onTrackBrandShare();
    else onTrackPersonalShare();
  };

  const handleCopy = async () => {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setFeedback(
        isBrandMode
          ? 'Official Brandas Media link copied.'
          : 'Your personal story link copied.'
      );
      track();
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setFeedback('Could not access clipboard. Select the link below to copy.');
    }
  };

  const handleNativeShare = async () => {
    if (!shareUrl) return;
    track();
    if (navigator.share) {
      try {
        const shareData: ShareData = {
          title: isBrandMode
            ? `${settings.brandName || 'Brandas Media'} Wrapped ${story.campaignYear}`
            : `${story.recipientFirstName} — Brandas Media Wrapped ${story.campaignYear}`,
          text: shareMessage,
          url: shareUrl,
        };
        if (!isBrandMode && cardBlob) {
          const file = new File([cardBlob], `brandas-media-wrapped-${story.slug}.png`, {
            type: 'image/png',
          });
          if (navigator.canShare && navigator.canShare({ files: [file] })) {
            await navigator.share({ ...shareData, files: [file] });
            return;
          }
        }
        await navigator.share(shareData);
      } catch {
        // User canceled native share
      }
    } else {
      await handleCopy();
    }
  };

  const handleDownloadCard = () => {
    if (!cardPreviewUrl || isBrandMode) return;
    onTrackPersonalShare();
    const link = document.createElement('a');
    link.href = cardPreviewUrl;
    link.download = `brandas-media-wrapped-${story.slug}.png`;
    link.click();
    setFeedback('Appreciation card saved.');
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label={isBrandMode ? 'Share Brandas Media' : 'Share My Wrapped'}
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#171717]/75 backdrop-blur-sm"
          />

          <motion.div
            initial={{ opacity: 0, y: 32 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 32 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#F5F0E7] text-[#171717] p-6 sm:p-7 max-h-[90dvh] overflow-y-auto studio-scroll story-safe-bottom"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
                  {isBrandMode ? 'Official campaign share' : 'Personal story share'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-medium mt-1">
                  {isBrandMode ? 'Share Brandas Media' : 'Share My Wrapped'}
                </h2>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close share sheet"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#171717] text-white hover:bg-[#2a2a2a] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {isBrandMode ? (
              <div className="mb-5 rounded-2xl bg-[#172CB5] p-6 text-white space-y-3">
                <p className="font-mono-meta text-[11px] uppercase tracking-[0.18em] text-[#FFD52F]">
                  {settings.logoText || 'BRANDAS MEDIA'} · {story.campaignYear}
                </p>
                <p className="font-display text-2xl font-bold leading-snug">
                  Creative branding, digital experiences, AI solutions and technology.
                </p>
                <p className="text-xs text-white/78 leading-relaxed">
                  This shares the official Brandas Media link — never your personal story URL.
                </p>
              </div>
            ) : (
              <div className="mb-5 flex flex-col items-center">
                <div className="w-full max-w-[260px] aspect-[4/5] rounded-xl overflow-hidden bg-[#253FE0] border border-[#171717]/10 flex items-center justify-center">
                  {generating ? (
                    <p className="font-mono-meta text-xs text-white/80">Preparing card...</p>
                  ) : cardPreviewUrl ? (
                    <img
                      src={cardPreviewUrl}
                      alt={`Brandas Media Wrapped card for ${story.recipientFirstName}`}
                      className="h-full w-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <p className="font-mono-meta text-xs text-white/80 px-4 text-center">
                      Share card unavailable
                    </p>
                  )}
                </div>
                <p className="mt-2.5 text-xs text-[#171717]/60 text-center">
                  {story.includePrivateOnShareCard
                    ? 'Includes admin-approved appreciation quote.'
                    : 'Private message is kept off this share card.'}
                </p>
              </div>
            )}

            {isBrandMode && !shareUrl ? (
              <div className="rounded-xl border border-[#171717]/15 bg-white p-4 text-xs text-[#171717]/75 leading-relaxed">
                The official Brandas Media campaign URL has not been configured yet in Story Studio Settings.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#253FE0] px-5 text-sm font-medium text-white hover:bg-[#172CB5] transition-colors whitespace-nowrap cursor-pointer"
                >
                  {isBrandMode ? <ArrowUpRight className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
                  <span>{isBrandMode ? 'Share Campaign' : 'Share Story'}</span>
                </button>

                {!isBrandMode ? (
                  <button
                    type="button"
                    onClick={handleDownloadCard}
                    disabled={!cardPreviewUrl}
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#171717] px-5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition-colors whitespace-nowrap disabled:opacity-40 cursor-pointer"
                  >
                    <Download className="h-4 w-4 text-[#FFD52F]" />
                    <span>Download Card</span>
                  </button>
                ) : (
                  <a
                    href={shareUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={track}
                    className="flex h-11 items-center justify-center gap-2 rounded-full bg-[#171717] px-5 text-sm font-medium text-white hover:bg-[#2a2a2a] transition-colors whitespace-nowrap"
                  >
                    <ArrowUpRight className="h-4 w-4 text-[#FFD52F]" />
                    <span>Open Official Page</span>
                  </a>
                )}

                <button
                  type="button"
                  onClick={handleCopy}
                  className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#171717]/20 bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 transition-colors whitespace-nowrap cursor-pointer"
                >
                  {copied ? <Check className="h-4 w-4 text-[#253FE0]" /> : <Copy className="h-4 w-4" />}
                  <span>{copied ? 'Link Copied' : 'Copy Link'}</span>
                </button>

                <a
                  href={`https://wa.me/?text=${encodeURIComponent(whatsappText)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={track}
                  className="flex h-11 items-center justify-center gap-2 rounded-full border border-[#171717]/20 bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="h-4 w-4" />
                  <span>WhatsApp</span>
                </a>
              </div>
            )}

            <div className="border-t border-[#171717]/12 pt-3">
              <p className="font-mono-meta text-[11px] text-[#171717]/60 truncate">
                {shareUrl || 'Not configured'}
              </p>
              {feedback && (
                <p className="mt-2 text-xs font-medium text-[#253FE0]" role="status">
                  {feedback}
                </p>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
