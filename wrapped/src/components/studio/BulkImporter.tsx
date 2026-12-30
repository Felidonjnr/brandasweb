import { useRef, useState } from 'react';
import Papa from 'papaparse';
import { Upload, AlertCircle, CheckCircle2 } from 'lucide-react';
import {
  generateDocId,
  generateUniqueSlug,
  type CampaignSettings,
  type RecipientCategory,
  type StoryMilestone,
  type StoryRecord,
} from '../../types/wrapped';
import { buildDefaultChaptersForCategory } from '../../lib/demoStories';

const VALID_CATEGORIES: RecipientCategory[] = [
  'CLIENT',
  'REFERRER',
  'CONNECTOR',
  'COLLABORATOR',
  'SUPPORTER',
];

const SAMPLE_CSV = `name,category,raw_message,project_name,services,referral_details,milestones,personal_note
Amaka Nwosu,CLIENT,Amaka trusted us with her skincare packaging redesign in June and gave clear thoughtful feedback.,Solis Botanicals,Packaging · Identity,,2 deliverables,We loved collaborating with you.
Tunde Adeyemi,REFERRER,Tunde introduced us to two founders in September and cheered for our studio all year.,,,2 introductions,2 founders introduced,Your trust means a lot to our team.`;

interface ParsedRow {
  lineNumber: number;
  name: string;
  category: string;
  raw_message: string;
  project_name: string;
  services: string;
  referral_details: string;
  milestones: string;
  personal_note: string;
  error?: string;
  duplicate?: boolean;
}

interface BulkImporterProps {
  existingStories: StoryRecord[];
  ownerId: string;
  settings: CampaignSettings;
  onImportDrafts: (drafts: StoryRecord[]) => Promise<void>;
}

export function BulkImporter({
  existingStories,
  ownerId,
  settings,
  onImportDrafts,
}: BulkImporterProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [csvText, setCsvText] = useState('');
  const [rows, setRows] = useState<ParsedRow[]>([]);
  const [importing, setImporting] = useState(false);
  const [resultMessage, setResultMessage] = useState('');

  const parseCsv = (text: string) => {
    setResultMessage('');
    const result = Papa.parse<Record<string, string>>(text.trim(), {
      header: true,
      skipEmptyLines: true,
      transformHeader: (h) => h.trim().toLowerCase(),
    });

    const existingNames = new Set(existingStories.map((s) => s.recipientName.trim().toLowerCase()));
    const seenInBatch = new Set<string>();

    const mapped: ParsedRow[] = result.data.map((row, idx) => {
      const name = String(row.name || '').trim();
      const category = String(row.category || '').trim().toUpperCase();
      const rawMessage = String(row.raw_message || '').trim();
      const lowerName = name.toLowerCase();

      let error: string | undefined;
      if (!name) error = 'Missing recipient name.';
      else if (!VALID_CATEGORIES.includes(category as RecipientCategory)) {
        error = `Invalid category "${category}". Use CLIENT, REFERRER, CONNECTOR, COLLABORATOR, or SUPPORTER.`;
      } else if (!rawMessage) {
        error = 'Missing raw_message appreciation note.';
      }

      const duplicate = Boolean(name && (existingNames.has(lowerName) || seenInBatch.has(lowerName)));
      if (name) seenInBatch.add(lowerName);

      return {
        lineNumber: idx + 2,
        name,
        category,
        raw_message: rawMessage,
        project_name: String(row.project_name || '').trim(),
        services: String(row.services || '').trim(),
        referral_details: String(row.referral_details || '').trim(),
        milestones: String(row.milestones || '').trim(),
        personal_note: String(row.personal_note || '').trim(),
        error,
        duplicate,
      };
    });

    setRows(mapped);
  };

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || '');
      setCsvText(text);
      parseCsv(text);
    };
    reader.readAsText(file);
  };

  const validRows = rows.filter((r) => !r.error);

  const handleCommit = async () => {
    if (validRows.length === 0) return;
    setImporting(true);
    setResultMessage('');
    try {
      const now = new Date().toISOString();
      const drafts: StoryRecord[] = validRows.map((row) => {
        const cat = row.category as RecipientCategory;
        const parsedMilestones: StoryMilestone[] = row.milestones
          ? row.milestones
              .split(/[;|]/)
              .map((part) => part.trim())
              .filter(Boolean)
              .slice(0, 6)
              .map((part) => {
                const match = part.match(/(\d+)/);
                return {
                  label: part.slice(0, 60),
                  value: match ? match[1] : part.slice(0, 20),
                  ...(match ? { numericValue: Number(match[1]) } : {}),
                };
              })
          : [];

        return {
          id: generateDocId('story'),
          ownerId,
          recipientName: row.name,
          slug: generateUniqueSlug(row.name),
          category: cat,
          status: 'draft', // NEVER auto-publish imported records
          campaignYear: settings.campaignYear || '2026',
          title: `This year had your name in it, ${row.name.split(/\s+/)[0]}`,
          tagline: settings.supportingStatement || 'Your story. Our gratitude. One shared journey.',
          theme: settings.defaultTheme || 'cobalt',
          rawMessage: row.raw_message,
          projectName: row.project_name,
          services: row.services,
          timeline: settings.campaignYear || '2026',
          referralInfo: row.referral_details,
          personalNote: row.personal_note,
          includePrivateOnShareCard: false,
          isDemo: false,
          milestones: parsedMilestones,
          chapters: buildDefaultChaptersForCategory(row.name, cat, settings.campaignYear, row.raw_message),
          publishedAt: null,
          createdAt: now,
          updatedAt: now,
        };
      });

      await onImportDrafts(drafts);
      setResultMessage(`Created ${drafts.length} draft ${drafts.length === 1 ? 'story' : 'stories'}. Review each draft before publishing.`);
      setRows([]);
      setCsvText('');
    } catch (err: any) {
      setResultMessage(err?.message || 'Import failed. Please review your CSV and retry.');
    } finally {
      setImporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-[#171717]/12 pb-5">
        <p className="font-mono-meta text-[11px] uppercase tracking-[0.14em] text-[#171717]/55">
          Bulk Creation
        </p>
        <h1 className="font-display text-3xl font-medium mt-1">CSV Bulk Import</h1>
        <p className="mt-2 text-sm text-[#171717]/68 max-w-2xl">
          Upload or paste a spreadsheet to create dozens of recipient drafts at once. Imported
          records are always saved as drafts and never published automatically.
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-3">
          <input ref={fileRef} type="file" accept=".csv,text/csv" onChange={handleFile} className="hidden" />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex h-10 items-center gap-2 rounded-full bg-[#171717] px-5 text-sm font-medium text-white hover:bg-[#2a2a2a] cursor-pointer"
          >
            <Upload className="h-4 w-4 text-[#FFD52F]" />
            <span>Upload CSV File</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setCsvText(SAMPLE_CSV);
              parseCsv(SAMPLE_CSV);
            }}
            className="h-10 rounded-full border border-[#171717]/20 bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 cursor-pointer"
          >
            Load Sample Format
          </button>
        </div>

        <p className="font-mono-meta text-[11px] text-[#171717]/58">
          Expected headers: name, category, raw_message, project_name, services, referral_details, milestones, personal_note
        </p>

        <textarea
          rows={6}
          value={csvText}
          onChange={(e) => setCsvText(e.target.value)}
          placeholder="Or paste CSV contents directly here..."
          className="w-full rounded-xl border border-[#171717]/18 bg-white p-4 font-mono-meta text-xs text-[#171717] focus:border-[#253FE0] focus:outline-none"
        />

        <button
          type="button"
          onClick={() => parseCsv(csvText)}
          disabled={!csvText.trim()}
          className="h-10 rounded-full border border-[#171717]/20 bg-white px-5 text-sm font-medium text-[#171717] hover:bg-[#171717]/5 disabled:opacity-40 cursor-pointer"
        >
          Validate CSV Rows
        </button>
      </div>

      {rows.length > 0 && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-sm text-[#171717]/80">
              Parsed <strong className="tabular-nums">{rows.length}</strong> rows ·{' '}
              <strong className="text-[#253FE0] tabular-nums">{validRows.length}</strong> ready to import as drafts ·{' '}
              <strong className="text-red-700 tabular-nums">{rows.length - validRows.length}</strong> errors
            </p>
            <button
              type="button"
              onClick={handleCommit}
              disabled={validRows.length === 0 || importing}
              className="h-10 rounded-full bg-[#253FE0] px-6 text-sm font-medium text-white hover:bg-[#172CB5] disabled:opacity-40 cursor-pointer"
            >
              {importing ? 'Importing Drafts...' : `Import ${validRows.length} Drafts`}
            </button>
          </div>

          <div className="overflow-x-auto border-t border-b border-[#171717]/12 bg-white">
            <table className="w-full min-w-[680px] text-left text-xs">
              <thead>
                <tr className="border-b border-[#171717]/10 font-mono-meta uppercase tracking-[0.08em] text-[#171717]/55">
                  <th className="py-2.5 pl-4 pr-2">Row</th>
                  <th className="py-2.5 px-2">Name</th>
                  <th className="py-2.5 px-2">Category</th>
                  <th className="py-2.5 pl-2 pr-4">Validation</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#171717]/8">
                {rows.map((r) => (
                  <tr key={r.lineNumber}>
                    <td className="py-2.5 pl-4 pr-2 font-mono-meta tabular-nums text-[#171717]/55">
                      {r.lineNumber}
                    </td>
                    <td className="py-2.5 px-2 font-medium">{r.name || '—'}</td>
                    <td className="py-2.5 px-2">{r.category || '—'}</td>
                    <td className="py-2.5 pl-2 pr-4">
                      {r.error ? (
                        <span className="inline-flex items-center gap-1.5 text-red-700">
                          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                          <span>{r.error}</span>
                        </span>
                      ) : r.duplicate ? (
                        <span className="text-[#9A3412]">
                          Possible duplicate name (will still import with a unique slug)
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 text-[#253FE0]">
                          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                          <span>Ready as draft</span>
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {resultMessage && (
        <div className="rounded-xl border border-[#253FE0]/25 bg-[#253FE0]/6 px-4 py-3 text-sm text-[#171717]">
          {resultMessage}
        </div>
      )}
    </div>
  );
}
