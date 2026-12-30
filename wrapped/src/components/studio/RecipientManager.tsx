import { useState } from 'react';
import {
  Copy,
  Edit3,
  ExternalLink,
  Eye,
  Plus,
  Search,
  Trash2,
  CopyPlus,
} from 'lucide-react';
import {
  RECIPIENT_CATEGORIES,
  type RecipientCategory,
  type StoryRecord,
  type StoryStatus,
} from '../../types/wrapped';

interface RecipientManagerProps {
  stories: StoryRecord[];
  onCreateNew: () => void;
  onEdit: (story: StoryRecord) => void;
  onPreview: (story: StoryRecord) => void;
  onDuplicate: (story: StoryRecord) => void;
  onTogglePublish: (story: StoryRecord) => void;
  onDelete: (story: StoryRecord) => void;
  onCopyLink: (story: StoryRecord) => void;
}

export function RecipientManager({
  stories,
  onCreateNew,
  onEdit,
  onPreview,
  onDuplicate,
  onTogglePublish,
  onDelete,
  onCopyLink,
}: RecipientManagerProps) {
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'ALL' | RecipientCategory>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | StoryStatus>('ALL');
  const [confirmDelete, setConfirmDelete] = useState<StoryRecord | null>(null);

  const filtered = stories.filter((s) => {
    const q = search.toLowerCase().trim();
    const matchesSearch =
      !q ||
      s.recipientName.toLowerCase().includes(q) ||
      s.slug.toLowerCase().includes(q) ||
      s.category.toLowerCase().includes(q);
    const matchesCat = categoryFilter === 'ALL' || s.category === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || s.status === statusFilter;
    return matchesSearch && matchesCat && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#171717]/12 pb-5">
        <div>
          <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#171717]/55">
            Recipients & URLs
          </p>
          <h1 className="font-display text-3xl font-medium mt-1">
            All Stories ({stories.length})
          </h1>
        </div>

        <button
          type="button"
          onClick={onCreateNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-[#253FE0] px-5 text-sm font-medium text-white hover:bg-[#172CB5] transition-colors whitespace-nowrap cursor-pointer"
        >
          <Plus className="h-4 w-4" />
          <span>New Story</span>
        </button>
      </div>

      {/* Filters Toolbar */}
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-sm">
          <Search className="h-4 w-4 text-[#171717]/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name or URL slug..."
            className="h-10 w-full rounded-lg border border-[#171717]/18 bg-white pl-10 pr-4 text-sm text-[#171717] placeholder:text-[#171717]/45 focus:border-[#253FE0] focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value as 'ALL' | RecipientCategory)}
            aria-label="Filter by category"
            className="h-10 rounded-lg border border-[#171717]/18 bg-white px-3 text-xs font-medium text-[#171717] focus:border-[#253FE0] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Categories</option>
            {RECIPIENT_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>
                {c.label}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | StoryStatus)}
            aria-label="Filter by status"
            className="h-10 rounded-lg border border-[#171717]/18 bg-white px-3 text-xs font-medium text-[#171717] focus:border-[#253FE0] focus:outline-none cursor-pointer"
          >
            <option value="ALL">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="unpublished">Unpublished</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {filtered.length === 0 ? (
        <div className="rounded-xl border border-[#171717]/12 bg-white p-10 text-center">
          <p className="font-display text-xl">No matching recipients</p>
          <p className="mt-2 text-sm text-[#171717]/60">
            Adjust your search filter or create a new personalized appreciation story.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto border-t border-b border-[#171717]/12 bg-white">
          <table className="w-full min-w-[780px] text-left border-collapse">
            <thead>
              <tr className="border-b border-[#171717]/10 font-mono-meta text-[11px] uppercase tracking-[0.1em] text-[#171717]/55">
                <th className="py-3 pl-4 pr-3 font-medium">Recipient</th>
                <th className="py-3 px-3 font-medium">Category</th>
                <th className="py-3 px-3 font-medium">Status</th>
                <th className="py-3 px-3 font-medium">Unique URL</th>
                <th className="py-3 px-3 font-medium">Updated</th>
                <th className="py-3 pl-3 pr-4 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#171717]/8 text-sm">
              {filtered.map((story) => {
                const isPublished = story.status === 'published';
                return (
                  <tr key={story.id} className="hover:bg-[#F5F0E7]/45 transition-colors">
                    <td className="py-3.5 pl-4 pr-3">
                      <button
                        type="button"
                        onClick={() => onEdit(story)}
                        className="font-semibold text-[#171717] hover:text-[#253FE0] cursor-pointer text-left"
                      >
                        {story.recipientName}
                      </button>
                      {story.isDemo && (
                        <span className="ml-2 text-xs text-[#171717]/48">Demo</span>
                      )}
                    </td>
                    <td className="py-3.5 px-3 text-xs text-[#171717]/75">
                      {story.category}
                    </td>
                    <td className="py-3.5 px-3 text-xs capitalize">
                      <span
                        className={
                          isPublished
                            ? 'text-[#253FE0] font-medium'
                            : story.status === 'draft'
                            ? 'text-[#171717]/65'
                            : 'text-[#9A3412]'
                        }
                      >
                        {story.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-3 font-mono-meta text-xs text-[#171717]/68">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate max-w-[180px]">/wrapped/{story.slug}</span>
                        <button
                          type="button"
                          onClick={() => onCopyLink(story)}
                          title="Copy story URL"
                          aria-label={`Copy link for ${story.recipientName}`}
                          className="p-1 text-[#171717]/50 hover:text-[#253FE0] cursor-pointer"
                        >
                          <Copy className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-3 font-mono-meta text-xs text-[#171717]/55 tabular-nums whitespace-nowrap">
                      {new Date(story.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 pl-3 pr-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => onTogglePublish(story)}
                          className={`h-8 rounded-full px-3 text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                            isPublished
                              ? 'border border-[#171717]/20 text-[#171717] hover:bg-[#171717]/5'
                              : 'bg-[#171717] text-white hover:bg-[#2a2a2a]'
                          }`}
                        >
                          {isPublished ? 'Unpublish' : 'Publish'}
                        </button>
                        <button
                          type="button"
                          onClick={() => onPreview(story)}
                          title="Preview full-screen story"
                          aria-label={`Preview ${story.recipientName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717]/70 hover:bg-[#171717]/8 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        {isPublished && (
                          <a
                            href={`/wrapped/${story.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Open public URL"
                            aria-label={`Open live URL for ${story.recipientName}`}
                            className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717]/70 hover:bg-[#171717]/8"
                          >
                            <ExternalLink className="h-4 w-4" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => onEdit(story)}
                          title="Edit story"
                          aria-label={`Edit ${story.recipientName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717]/70 hover:bg-[#171717]/8 cursor-pointer"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDuplicate(story)}
                          title="Duplicate as draft"
                          aria-label={`Duplicate ${story.recipientName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717]/70 hover:bg-[#171717]/8 cursor-pointer"
                        >
                          <CopyPlus className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDelete(story)}
                          title="Delete story"
                          aria-label={`Delete ${story.recipientName}`}
                          className="flex h-8 w-8 items-center justify-center rounded-full text-[#171717]/55 hover:text-red-700 hover:bg-red-50 cursor-pointer"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171717]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-2xl bg-white p-6 border border-[#171717]/12">
            <h3 className="font-display text-2xl font-medium">Delete this story?</h3>
            <p className="mt-2 text-sm text-[#171717]/70">
              This will permanently remove <strong>{confirmDelete.recipientName}</strong> and
              take <span className="font-mono-meta text-xs">/wrapped/{confirmDelete.slug}</span>{' '}
              offline.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmDelete(null)}
                className="h-10 rounded-full border border-[#171717]/20 px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = confirmDelete;
                  setConfirmDelete(null);
                  onDelete(target);
                }}
                className="h-10 rounded-full bg-red-700 px-5 text-sm font-medium text-white hover:bg-red-800 cursor-pointer"
              >
                Delete Story
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
