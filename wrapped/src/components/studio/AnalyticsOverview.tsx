import { ArrowUpRight, Plus } from 'lucide-react';
import type { AnalyticsEventRecord, StoryRecord } from '../../types/wrapped';

interface AnalyticsOverviewProps {
  stories: StoryRecord[];
  events: AnalyticsEventRecord[];
  onCreateNew: () => void;
  onEditStory: (story: StoryRecord) => void;
  onPreviewStory: (story: StoryRecord) => void;
  onSeedDemos?: () => void;
  isSandbox: boolean;
}

export function AnalyticsOverview({
  stories,
  events,
  onCreateNew,
  onEditStory,
  onPreviewStory,
  onSeedDemos,
  isSandbox,
}: AnalyticsOverviewProps) {
  const totalRecipients = stories.length;
  const publishedCount = stories.filter((s) => s.status === 'published').length;
  const draftCount = stories.filter((s) => s.status === 'draft').length;
  const unpublishedCount = stories.filter((s) => s.status === 'unpublished').length;

  const visitsCount = events.filter((e) => e.eventType === 'story_opened').length;
  const finaleCount = events.filter((e) => e.eventType === 'finale_viewed').length;
  const completedCount = events.filter((e) => e.eventType === 'story_completed').length;
  const sharesCount = events.filter((e) => e.eventType === 'share_clicked').length;
  const brandSharesCount = events.filter((e) => e.eventType === 'brand_share_clicked').length;
  const enquiryCount = events.filter((e) => e.eventType === 'enquiry_clicked').length;
  const referralCount = events.filter((e) => e.eventType === 'referral_clicked').length;
  const contactCount = events.filter((e) => e.eventType === 'contact_clicked').length;

  const recentStories = [...stories]
    .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
    .slice(0, 6);

  const stats = [
    { label: 'Total Recipients', value: totalRecipients },
    { label: 'Published Stories', value: publishedCount },
    { label: 'Drafts', value: draftCount },
    { label: 'Unpublished', value: unpublishedCount },
    { label: 'Story Visits', value: visitsCount },
  ];

  const eventSummary = [
    { label: 'Stories opened', count: visitsCount },
    { label: 'Finale reached (Ch 08)', count: finaleCount },
    { label: 'Completed to finale', count: completedCount },
    { label: 'Personal share clicks', count: sharesCount },
    { label: 'Brand share clicks', count: brandSharesCount },
    { label: 'Business enquiries', count: enquiryCount },
    { label: 'Referral intros', count: referralCount },
    { label: 'Ch 07 contact clicks', count: contactCount },
  ];

  const totalEventsMax = Math.max(1, ...eventSummary.map((e) => e.count));

  return (
    <div className="space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#171717]/12 pb-6">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#171717]/55">
            Campaign Overview
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-medium mt-1">
            Brandas Media Wrapped 2026
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {!isSandbox && stories.length === 0 && onSeedDemos && (
            <button
              type="button"
              onClick={onSeedDemos}
              className="h-10 rounded-full border border-[#171717]/20 bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 transition-colors whitespace-nowrap cursor-pointer"
            >
              Load 3 Demo Stories
            </button>
          )}
          <button
            type="button"
            onClick={onCreateNew}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#253FE0] px-5 text-sm font-medium text-white hover:bg-[#172CB5] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Create Story</span>
          </button>
        </div>
      </div>

      {/* Primary KPI Row (clean hairline dividers, no card sandwiches) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-6">
        {stats.map((stat) => (
          <div key={stat.label} className="border-t border-[#171717]/15 pt-4">
            <p className="font-mono-meta text-[11px] uppercase tracking-[0.1em] text-[#171717]/58">
              {stat.label}
            </p>
            <p className="font-display text-4xl font-medium mt-2 tabular-nums text-[#171717]">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {/* Real Engagement Events */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        <section className="lg:col-span-5">
          <h2 className="text-base font-semibold text-[#171717]">Recorded Engagement</h2>
          <p className="text-xs text-[#171717]/58 mt-1">
            Live counts from tracked public story events only.
          </p>
          <div className="mt-5 space-y-4">
            {eventSummary.map((row) => (
              <div key={row.label}>
                <div className="flex items-center justify-between text-sm mb-1.5">
                  <span className="text-[#171717]/80">{row.label}</span>
                  <span className="font-mono-meta tabular-nums font-medium">{row.count}</span>
                </div>
                <div className="h-2 w-full bg-[#171717]/8 overflow-hidden">
                  <div
                    className="h-full bg-[#253FE0] transition-all duration-300"
                    style={{ width: `${row.count === 0 ? 0 : Math.max(4, (row.count / totalEventsMax) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          {events.length === 0 && (
            <p className="mt-5 text-xs text-[#171717]/55">
              No visitor interactions recorded yet. Open or share a published story to see real events appear here.
            </p>
          )}
        </section>

        {/* Recently Updated Stories */}
        <section className="lg:col-span-7">
          <h2 className="text-base font-semibold text-[#171717]">Recently Updated Stories</h2>
          <p className="text-xs text-[#171717]/58 mt-1">
            Quick access to preview or continue editing your latest editions.
          </p>

          {recentStories.length === 0 ? (
            <div className="mt-5 rounded-xl border border-[#171717]/12 bg-white p-8 text-center">
              <p className="font-display text-xl text-[#171717]">Your studio is ready</p>
              <p className="mt-2 text-sm text-[#171717]/65">
                Create your first recipient story or load the three fictional demonstration editions to explore the engine.
              </p>
              <button
                type="button"
                onClick={onCreateNew}
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-[#171717] px-5 text-sm font-medium text-white hover:bg-[#2a2a2a] cursor-pointer"
              >
                <Plus className="h-4 w-4 text-[#FFD52F]" />
                <span>Create First Story</span>
              </button>
            </div>
          ) : (
            <div className="mt-4 divide-y divide-[#171717]/10 border-t border-b border-[#171717]/10">
              {recentStories.map((story) => (
                <div
                  key={story.id}
                  className="flex items-center justify-between gap-4 py-3.5 hover:bg-[#171717]/[0.02] px-2 -mx-2 transition-colors"
                >
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => onEditStory(story)}
                      className="text-sm font-semibold text-[#171717] hover:text-[#253FE0] truncate block text-left cursor-pointer"
                    >
                      {story.recipientName}
                    </button>
                    <div className="flex flex-wrap items-center gap-x-2 text-xs text-[#171717]/58 mt-0.5">
                      <span>{story.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="capitalize">{story.status}</span>
                      {story.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>Demo</span>
                        </>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPreviewStory(story)}
                      className="inline-flex h-8 items-center gap-1 rounded-full border border-[#171717]/18 px-3 text-xs font-medium text-[#171717] hover:bg-[#171717]/5 whitespace-nowrap cursor-pointer"
                    >
                      <span>Preview</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
