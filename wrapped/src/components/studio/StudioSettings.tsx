import { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, Save } from 'lucide-react';
import {
  DEFAULT_FINALE_SERVICES,
  DEFAULT_SETTINGS,
  buildWhatsAppDestination,
  isOfferActive,
  normalizeExternalUrl,
  type CampaignSettings,
  type FinaleServiceItem,
} from '../../types/wrapped';
import { MediaUploader } from './MediaUploader';
import { ThemeSelector } from './ThemeSelector';

interface StudioSettingsProps {
  settings: CampaignSettings;
  isSandbox: boolean;
  onSave: (next: CampaignSettings) => Promise<void>;
}

function cloneSettings(settings: CampaignSettings): CampaignSettings {
  const finaleServices =
    Array.isArray(settings.finale?.services) && settings.finale.services.length > 0
      ? settings.finale.services.map((s) => ({ ...s }))
      : DEFAULT_FINALE_SERVICES.map((s) => ({ ...s }));

  return {
    ...DEFAULT_SETTINGS,
    ...settings,
    finale: {
      ...DEFAULT_SETTINGS.finale,
      ...(settings.finale || {}),
      services: finaleServices,
    },
    enquiry: {
      ...DEFAULT_SETTINGS.enquiry,
      ...(settings.enquiry || {}),
    },
    referral: {
      ...DEFAULT_SETTINGS.referral,
      ...(settings.referral || {}),
      futureRewardStatus: 'inactive',
    },
    offer: {
      ...DEFAULT_SETTINGS.offer,
      ...(settings.offer || {}),
    },
  };
}

export function StudioSettings({ settings, isSandbox, onSave }: StudioSettingsProps) {
  const [form, setForm] = useState<CampaignSettings>(() => cloneSettings(settings));
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setForm(cloneSettings(settings));
  }, [settings]);

  const officialCampaignValid = Boolean(normalizeExternalUrl(form.officialCampaignUrl));
  const enquiryDestValid = Boolean(
    buildWhatsAppDestination(form.enquiry.whatsappDestination, form.enquiry.preparedMessage)
  );
  const offerCurrentlyVisible = isOfferActive(form.offer);

  const updateService = (idx: number, patch: Partial<FinaleServiceItem>) => {
    setForm((prev) => {
      const next = prev.finale.services.map((item, i) =>
        i === idx ? { ...item, ...patch } : item
      );
      return {
        ...prev,
        finale: { ...prev.finale, services: next },
      };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave({
        ...form,
        referral: {
          ...form.referral,
          futureRewardStatus: 'inactive',
        },
      });
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'h-10 w-full rounded-lg border border-[#171717]/18 bg-white px-3.5 text-sm text-[#171717] focus:border-[#253FE0] focus:outline-none';
  const textareaClass =
    'w-full rounded-lg border border-[#171717]/18 bg-white px-3.5 py-2.5 text-sm text-[#171717] leading-relaxed focus:border-[#253FE0] focus:outline-none';
  const labelClass = 'block text-xs font-medium text-[#171717]/75 mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="max-w-3xl space-y-10 pb-8">
      <div className="border-b border-[#171717]/12 pb-5">
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#171717]/55">
          Campaign Configuration
        </p>
        <h1 className="font-display text-3xl font-medium mt-1">Settings</h1>
        <p className="mt-2 text-xs text-[#171717]/62 max-w-[62ch] leading-relaxed">
          Changes here apply centrally across every recipient story and the shared Chapter 08
          Brandas Media finale.
        </p>
      </div>

      {/* 1. Brand Identity */}
      <section className="space-y-4">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            01 · Brand Identity
          </p>
          <h2 className="font-display text-xl font-medium mt-0.5">Core campaign details</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Brand name</label>
            <input
              type="text"
              required
              maxLength={80}
              value={form.brandName}
              onChange={(e) => setForm((p) => ({ ...p, brandName: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Campaign year</label>
            <input
              type="text"
              required
              maxLength={8}
              value={form.campaignYear}
              onChange={(e) => setForm((p) => ({ ...p, campaignYear: e.target.value }))}
              className={`${inputClass} font-mono-meta`}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Wordmark / logo text</label>
            <input
              type="text"
              maxLength={60}
              value={form.logoText}
              onChange={(e) =>
                setForm((p) => ({ ...p, logoText: e.target.value.toUpperCase() }))
              }
              className={`${inputClass} font-mono-meta uppercase`}
            />
          </div>
          <div>
            <label className={labelClass}>Default story theme</label>
            <ThemeSelector
              compact
              value={form.defaultTheme}
              onChange={(t) => setForm((p) => ({ ...p, defaultTheme: t }))}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Campaign tagline</label>
          <input
            type="text"
            maxLength={160}
            value={form.tagline}
            onChange={(e) => setForm((p) => ({ ...p, tagline: e.target.value }))}
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Supporting statement</label>
          <input
            type="text"
            maxLength={200}
            value={form.supportingStatement}
            onChange={(e) =>
              setForm((p) => ({ ...p, supportingStatement: e.target.value }))
            }
            className={inputClass}
          />
        </div>
      </section>

      {/* 2. Chapter 08 — Brandas Media Finale */}
      <section className="space-y-5 border-t border-[#171717]/12 pt-8">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            02 · Chapter 08 Finale
          </p>
          <h2 className="font-display text-xl font-medium mt-0.5">
            Shared Brandas Media finale
          </h2>
          <p className="text-xs text-[#171717]/60 mt-1">
            Rendered dynamically after every recipient&apos;s Chapter 07 personal thank-you.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-xs">
          <div>
            <label className={labelClass}>From year</label>
            <input
              type="text"
              maxLength={8}
              value={form.finale.fromYear}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  finale: { ...p.finale, fromYear: e.target.value },
                }))
              }
              className={`${inputClass} font-mono-meta`}
            />
          </div>
          <div>
            <label className={labelClass}>To year</label>
            <input
              type="text"
              maxLength={8}
              value={form.finale.toYear}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  finale: { ...p.finale, toYear: e.target.value },
                }))
              }
              className={`${inputClass} font-mono-meta`}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Finale headline</label>
          <input
            type="text"
            maxLength={140}
            value={form.finale.headline}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                finale: { ...p.finale, headline: e.target.value },
              }))
            }
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Finale supporting message</label>
          <textarea
            rows={3}
            maxLength={400}
            value={form.finale.supportingMessage}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                finale: { ...p.finale, supportingMessage: e.target.value },
              }))
            }
            className={textareaClass}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-1">
          <div className="space-y-1.5">
            <label className={labelClass}>Brandas Media logo (optional)</label>
            <MediaUploader
              value={form.finale.logoUrl}
              storyId="campaign-finale"
              folder="logo"
              description="Brandas Media logo"
              isSandbox={isSandbox}
              onChange={(url) =>
                setForm((p) => ({
                  ...p,
                  finale: { ...p.finale, logoUrl: url },
                }))
              }
            />
          </div>

          <div className="space-y-1.5">
            <label className={labelClass}>Finale backdrop image (optional)</label>
            <MediaUploader
              value={form.finale.brandImageUrl}
              storyId="campaign-finale"
              folder="brand"
              description="Brandas Media finale backdrop"
              isSandbox={isSandbox}
              onChange={(url) =>
                setForm((p) => ({
                  ...p,
                  finale: { ...p.finale, brandImageUrl: url },
                }))
              }
            />
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <label className={labelClass}>Four service pillars</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {form.finale.services.slice(0, 4).map((service, idx) => (
              <div
                key={`finale-service-${idx}`}
                className="rounded-xl border border-[#171717]/12 bg-white/80 p-4 space-y-2.5"
              >
                <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#171717]/48">
                  Service {String(idx + 1).padStart(2, '0')}
                </p>
                <input
                  type="text"
                  maxLength={80}
                  value={service.title}
                  placeholder="Service title"
                  onChange={(e) => updateService(idx, { title: e.target.value })}
                  className={inputClass}
                />
                <textarea
                  rows={2}
                  maxLength={180}
                  value={service.description}
                  placeholder="Short description"
                  onChange={(e) => updateService(idx, { description: e.target.value })}
                  className={textareaClass}
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Dual Sharing Pathways */}
      <section className="space-y-4 border-t border-[#171717]/12 pt-8">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            03 · Dual Sharing Pathways
          </p>
          <h2 className="font-display text-xl font-medium mt-0.5">
            Personal story share vs. official brand share
          </h2>
        </div>

        <div>
          <label className={labelClass}>
            Personal &ldquo;Share My Wrapped&rdquo; message
          </label>
          <textarea
            rows={2}
            maxLength={400}
            value={form.shareMessage}
            onChange={(e) => setForm((p) => ({ ...p, shareMessage: e.target.value }))}
            className={textareaClass}
          />
          <p className="mt-1 text-[11px] text-[#171717]/55">
            Always paired with each recipient&apos;s personal /wrapped/:slug URL and PNG card.
          </p>
        </div>

        <div className="pt-2 space-y-3">
          <div>
            <label className={labelClass}>
              Official Brandas Media campaign URL (required to activate &ldquo;Share Brandas Media&rdquo;)
            </label>
            <input
              type="url"
              maxLength={400}
              placeholder="https://brandasmedia.com"
              value={form.officialCampaignUrl}
              onChange={(e) =>
                setForm((p) => ({ ...p, officialCampaignUrl: e.target.value }))
              }
              className={inputClass}
            />
          </div>

          {!officialCampaignValid && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                The <strong>Share Brandas Media</strong> button stays hidden publicly until you
                enter a valid external <code>https://</code> campaign URL. It never falls back
                to a recipient&apos;s personal story link.
              </span>
            </div>
          )}

          <div>
            <label className={labelClass}>
              Official &ldquo;Share Brandas Media&rdquo; message
            </label>
            <textarea
              rows={2}
              maxLength={500}
              value={form.brandShareMessage}
              onChange={(e) =>
                setForm((p) => ({ ...p, brandShareMessage: e.target.value }))
              }
              className={textareaClass}
            />
          </div>
        </div>
      </section>

      {/* 4. Business Enquiry CTA & Referral Pathway */}
      <section className="space-y-6 border-t border-[#171717]/12 pt-8">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
            04 · Enquiries &amp; Introductions
          </p>
          <h2 className="font-display text-xl font-medium mt-0.5">
            WhatsApp destinations, commercial CTA &amp; referrals
          </h2>
        </div>

        {/* Optional Chapter 07 direct contact */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>
              Optional Chapter 07 contact URL (say hello)
            </label>
            <input
              type="url"
              maxLength={300}
              placeholder="https://wa.me/..."
              value={form.whatsappUrl}
              onChange={(e) => setForm((p) => ({ ...p, whatsappUrl: e.target.value }))}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Chapter 07 contact button label</label>
            <input
              type="text"
              maxLength={80}
              value={form.contactLabel}
              onChange={(e) => setForm((p) => ({ ...p, contactLabel: e.target.value }))}
              className={inputClass}
            />
          </div>
        </div>

        {/* Chapter 08 Commercial CTA */}
        <div className="rounded-2xl border border-[#171717]/12 bg-white/75 p-5 space-y-4">
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#171717]/60">
            Commercial CTA — Chapter 08
          </p>

          <div>
            <label className={labelClass}>
              Official WhatsApp number or enquiry URL (leave blank until ready)
            </label>
            <input
              type="text"
              maxLength={300}
              placeholder="https://wa.me/234... or digits with country code"
              value={form.enquiry.whatsappDestination}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  enquiry: { ...p.enquiry, whatsappDestination: e.target.value },
                }))
              }
              className={inputClass}
            />
          </div>

          {!enquiryDestValid && (
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 shrink-0 mt-0.5 text-amber-700" />
              <span>
                No enquiry WhatsApp destination configured yet. The public &ldquo;Create This
                for My Business&rdquo; button stays hidden until a valid number or URL is saved.
              </span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Section heading</label>
              <input
                type="text"
                maxLength={120}
                value={form.enquiry.heading}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    enquiry: { ...p.enquiry, heading: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>CTA button label</label>
              <input
                type="text"
                maxLength={60}
                value={form.enquiry.ctaLabel}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    enquiry: { ...p.enquiry, ctaLabel: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Supporting copy</label>
            <textarea
              rows={2}
              maxLength={320}
              value={form.enquiry.supportingCopy}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  enquiry: { ...p.enquiry, supportingCopy: e.target.value },
                }))
              }
              className={textareaClass}
            />
          </div>

          <div>
            <label className={labelClass}>Prepared WhatsApp enquiry message</label>
            <textarea
              rows={2}
              maxLength={400}
              value={form.enquiry.preparedMessage}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  enquiry: { ...p.enquiry, preparedMessage: e.target.value },
                }))
              }
              className={textareaClass}
            />
          </div>
        </div>

        {/* Chapter 08 Referral Pathway */}
        <div className="rounded-2xl border border-[#171717]/12 bg-white/75 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.12em] text-[#171717]/60">
              Referral / Introduction Pathway — Chapter 08
            </p>
            <span className="font-mono-meta text-[10px] uppercase tracking-[0.12em] text-[#171717]/55">
              Rewards status: inactive
            </span>
          </div>

          <p className="text-xs text-[#171717]/62 leading-relaxed">
            No referral rewards, commissions, or discounts are active or promised. Visitors see a
            simple introduction link (using the configured WhatsApp destination above) plus a
            one-tap copy message fallback.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className={labelClass}>Section heading</label>
              <input
                type="text"
                maxLength={120}
                value={form.referral.heading}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    referral: { ...p.referral, heading: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Button label</label>
              <input
                type="text"
                maxLength={60}
                value={form.referral.ctaLabel}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    referral: { ...p.referral, ctaLabel: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Supporting copy</label>
            <textarea
              rows={2}
              maxLength={320}
              value={form.referral.supportingCopy}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  referral: { ...p.referral, supportingCopy: e.target.value },
                }))
              }
              className={textareaClass}
            />
          </div>

          <div>
            <label className={labelClass}>Prepared introduction message</label>
            <textarea
              rows={2}
              maxLength={400}
              value={form.referral.preparedMessage}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  referral: { ...p.referral, preparedMessage: e.target.value },
                }))
              }
              className={textareaClass}
            />
          </div>
        </div>
      </section>

      {/* 5. Optional 2027 Promotional Offer (Disabled by Default) */}
      <section className="space-y-4 border-t border-[#171717]/12 pt-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#253FE0]">
              05 · Optional 2027 Offer
            </p>
            <h2 className="font-display text-xl font-medium mt-0.5">
              Dormant promotional offer slot
            </h2>
          </div>

          <div
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono-meta text-[11px] ${
              offerCurrentlyVisible
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-[#171717]/15 bg-white text-[#171717]/65'
            }`}
          >
            {offerCurrentlyVisible ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-700" />
                <span>Visible on Ch 08</span>
              </>
            ) : (
              <span>Hidden publicly</span>
            )}
          </div>
        </div>

        <label className="flex items-start gap-3 rounded-xl border border-[#171717]/12 bg-white/80 p-4 cursor-pointer">
          <input
            type="checkbox"
            checked={form.offer.enabled}
            onChange={(e) =>
              setForm((p) => ({
                ...p,
                offer: { ...p.offer, enabled: e.target.checked },
              }))
            }
            className="mt-0.5 h-4 w-4 accent-[#253FE0]"
          />
          <div className="text-xs text-[#171717]/78 leading-relaxed">
            <span className="font-semibold text-[#171717] block">
              Enable 2027 promotional offer on Chapter 08
            </span>
            Keep unchecked until offer terms, eligibility, and dates are formally approved. When
            disabled or outside the date window, nothing renders publicly.
          </div>
        </label>

        {form.offer.enabled && (
          <div className="space-y-4 rounded-xl border border-[#171717]/12 bg-white/75 p-5">
            <div>
              <label className={labelClass}>Offer title</label>
              <input
                type="text"
                maxLength={120}
                value={form.offer.title}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    offer: { ...p.offer, title: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Offer description</label>
              <textarea
                rows={2}
                maxLength={400}
                value={form.offer.description}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    offer: { ...p.offer, description: e.target.value },
                  }))
                }
                className={textareaClass}
              />
            </div>

            <div>
              <label className={labelClass}>Eligible services</label>
              <input
                type="text"
                maxLength={200}
                value={form.offer.eligibleServices}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    offer: { ...p.offer, eligibleServices: e.target.value },
                  }))
                }
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Start date (YYYY-MM-DD, optional)</label>
                <input
                  type="date"
                  value={form.offer.startDate}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      offer: { ...p.offer, startDate: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>End date (YYYY-MM-DD, optional)</label>
                <input
                  type="date"
                  value={form.offer.endDate}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      offer: { ...p.offer, endDate: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Terms &amp; conditions</label>
              <textarea
                rows={2}
                maxLength={400}
                value={form.offer.terms}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    offer: { ...p.offer, terms: e.target.value },
                  }))
                }
                className={textareaClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Offer CTA label (optional)</label>
                <input
                  type="text"
                  maxLength={60}
                  value={form.offer.ctaLabel}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      offer: { ...p.offer, ctaLabel: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Offer CTA URL (optional)</label>
                <input
                  type="url"
                  maxLength={300}
                  placeholder="https://..."
                  value={form.offer.ctaDestination}
                  onChange={(e) =>
                    setForm((p) => ({
                      ...p,
                      offer: { ...p.offer, ctaDestination: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        )}
      </section>

      <div className="pt-2">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex h-11 items-center gap-2 rounded-full bg-[#253FE0] px-7 text-sm font-medium text-white hover:bg-[#172CB5] disabled:opacity-50 cursor-pointer"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving Settings...' : 'Save Settings'}</span>
        </button>
      </div>
    </form>
  );
}
