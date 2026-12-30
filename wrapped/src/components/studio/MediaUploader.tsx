import { useEffect, useRef, useState } from 'react';
import { ImagePlus, Link2, Loader2, Trash2, Check } from 'lucide-react';
import {
  deleteMediaAsset,
  resolveMediaUrl,
  uploadImageToStorage,
} from '../../lib/dataService';
import { isValidImageReference } from '../../lib/storySchema';

interface MediaUploaderProps {
  value?: string;
  storyId: string;
  folder?: 'brand' | 'logo' | 'personal' | 'chapters';
  description: string;
  helperText?: string;
  isSandbox: boolean;
  onChange: (nextUrl: string) => void;
}

const ACCEPTED_MIME = ['image/jpeg', 'image/png', 'image/webp'];

export function MediaUploader({
  value,
  storyId,
  folder = 'chapters',
  description,
  helperText,
  isSandbox,
  onChange,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [mode, setMode] = useState<'upload' | 'url'>('upload');
  const [urlInput, setUrlInput] = useState(value || '');
  const [preview, setPreview] = useState<string>('');
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  useEffect(() => {
    setUrlInput(value && !value.startsWith('blob:') ? value : '');
  }, [value]);

  useEffect(() => {
    let active = true;
    if (!value) {
      setPreview('');
      return;
    }
    resolveMediaUrl(value).then((url) => {
      if (active) setPreview(url);
    });
    return () => {
      active = false;
    };
  }, [value]);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!ACCEPTED_MIME.includes(file.type)) {
      setError('Please choose a JPG, PNG, or WebP image file.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('Image must be 10 MB or smaller.');
      return;
    }
    setUploading(true);
    setProgress(5);
    setError('');
    try {
      const nextUrl = await uploadImageToStorage(
        file,
        storyId,
        folder,
        isSandbox,
        (pct) => setProgress(pct)
      );
      if (value && value !== nextUrl && value.startsWith('blob:')) {
        await deleteMediaAsset(value, isSandbox);
      }
      onChange(nextUrl);
    } catch (err: any) {
      setError(err?.message || 'Could not upload image.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleApplyUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) {
      onChange('');
      setError('');
      return;
    }
    if (!isValidImageReference(trimmed)) {
      setError('Enter a valid https:// URL or root-relative /path (no Base64 data URLs).');
      return;
    }
    setError('');
    onChange(trimmed);
  };

  const handleRemove = async () => {
    if (!value) return;
    await deleteMediaAsset(value, isSandbox);
    onChange('');
    setUrlInput('');
    setPreview('');
    setError('');
  };

  const isLogo = folder === 'logo';

  return (
    <div className="space-y-2.5">
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFile}
        className="hidden"
      />

      {/* Mode Switch */}
      <div className="inline-flex rounded-full border border-[#171717]/15 bg-[#F5F0E7]/60 p-0.5 text-[11px] font-medium">
        <button
          type="button"
          onClick={() => {
            setMode('upload');
            setError('');
          }}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors cursor-pointer ${
            mode === 'upload' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#171717]/60'
          }`}
        >
          <ImagePlus className="h-3 w-3" />
          <span>Upload</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('url');
            setError('');
          }}
          className={`inline-flex items-center gap-1 rounded-full px-3 py-1 transition-colors cursor-pointer ${
            mode === 'url' ? 'bg-white text-[#171717] shadow-sm' : 'text-[#171717]/60'
          }`}
        >
          <Link2 className="h-3 w-3" />
          <span>Image URL</span>
        </button>
      </div>

      {/* Preview Frame */}
      {preview && (
        <div
          className={`relative overflow-hidden rounded-xl border border-[#171717]/15 ${
            isLogo
              ? 'bg-[#171717]/8 h-24 w-44 flex items-center justify-center p-3'
              : 'bg-[#F5F0E7] aspect-[16/9] max-w-sm'
          }`}
        >
          <img
            src={preview}
            alt={description || 'Uploaded visual'}
            className={isLogo ? 'max-h-full max-w-full object-contain' : 'h-full w-full object-cover'}
            referrerPolicy="no-referrer"
            onError={() => setError('Preview could not load from that URL.')}
          />
          <div className="absolute bottom-2 right-2 flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => (mode === 'upload' ? inputRef.current?.click() : setMode('url'))}
              disabled={uploading}
              className="rounded-full bg-[#171717]/90 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-[#171717] cursor-pointer"
            >
              Replace
            </button>
            <button
              type="button"
              onClick={handleRemove}
              aria-label="Remove image"
              className="flex h-6 w-6 items-center justify-center rounded-full bg-[#171717]/90 text-white hover:bg-red-700 cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>
      )}

      {/* Upload Input or External URL Input */}
      {mode === 'upload' ? (
        !preview && (
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            className="flex w-full max-w-sm flex-col items-center justify-center gap-1.5 rounded-xl border border-dashed border-[#171717]/25 bg-[#F5F0E7]/50 px-4 py-4 text-xs text-[#171717]/75 hover:border-[#253FE0] hover:text-[#253FE0] transition-colors cursor-pointer"
          >
            {uploading ? (
              <div className="w-full space-y-2">
                <div className="flex items-center justify-center gap-2 text-[#253FE0]">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Uploading{isSandbox ? ' preview' : ''}… {progress}%</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#171717]/10">
                  <div
                    className="h-full bg-[#253FE0] transition-all duration-150"
                    style={{ width: `${Math.max(8, progress)}%` }}
                  />
                </div>
              </div>
            ) : (
              <>
                <ImagePlus className="h-4 w-4" />
                <span>Upload JPG, PNG, or WebP</span>
              </>
            )}
          </button>
        )
      ) : (
        <div className="flex max-w-md items-center gap-2">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleApplyUrl();
              }
            }}
            placeholder="https://example.com/photo.jpg or /media/logo.png"
            className="h-9 flex-1 rounded-lg border border-[#171717]/18 bg-white px-3 text-xs text-[#171717] focus:border-[#253FE0] focus:outline-none"
          />
          <button
            type="button"
            onClick={handleApplyUrl}
            className="inline-flex h-9 items-center gap-1 rounded-lg bg-[#171717] px-3 text-xs font-medium text-white hover:bg-[#2a2a2a] cursor-pointer"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Apply</span>
          </button>
        </div>
      )}

      {error && <p className="text-[11px] text-red-700">{error}</p>}
      <p className="text-[11px] text-[#171717]/52">
        {helperText ||
          (isSandbox
            ? 'Demo sandbox stores uploaded previews temporarily. Use an external HTTPS URL for persistent links.'
            : 'Uploaded securely to Supabase Storage. Never uses stock photos or embedded Base64 blobs.')}
      </p>
    </div>
  );
}
