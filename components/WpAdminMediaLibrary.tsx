'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  ImagePlus,
  Link2,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { readAndCompressImageFile } from '@/lib/image-upload';
import {
  MEDIA_UPDATED_EVENT,
  addMediaItem,
  deleteMediaItem,
  loadStoredMedia,
  syncUploadedPostImagesToMedia,
  type MediaLibraryItem,
} from '@/lib/media-library-schema';

interface WpAdminMediaLibraryProps {
  posts?: { title: string; imageUrl: string }[];
  pickerMode?: boolean;
  onSelectImage?: (item: MediaLibraryItem) => void;
}

export default function WpAdminMediaLibrary({
  posts = [],
  pickerMode = false,
  onSelectImage,
}: WpAdminMediaLibraryProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [items, setItems] = useState<MediaLibraryItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlNameInput, setUrlNameInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const sync = () => {
      const seeded = syncUploadedPostImagesToMedia(posts);
      setItems(seeded);
    };
    sync();
    window.addEventListener(MEDIA_UPDATED_EVENT, sync);
    return () => window.removeEventListener(MEDIA_UPDATED_EVENT, sync);
  }, [posts]);

  async function processFiles(files: FileList | File[]) {
    const fileArray = Array.from(files);
    if (fileArray.length === 0) return;
    setUploading(true);
    setError(null);
    setNotice(null);

    try {
      let addedCount = 0;
      let latestList = loadStoredMedia();
      for (const file of fileArray) {
        const dataUrl = await readAndCompressImageFile(file, 1200, 0.82);
        const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Uploaded Photo';
        latestList = addMediaItem(cleanName, dataUrl);
        addedCount += 1;
      }
      setItems(latestList);
      setNotice(
        `Uploaded ${addedCount} image${addedCount === 1 ? '' : 's'} to your Media Library.`
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to upload selected file.'
      );
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function handleAddByUrl(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = urlInput.trim();
    if (!cleaned.startsWith('https://') && !cleaned.startsWith('http://')) {
      setError('Enter a valid image URL starting with https:// or http://.');
      return;
    }
    setError(null);
    const next = addMediaItem(
      urlNameInput.trim() || 'External Image',
      cleaned
    );
    setItems(next);
    setUrlInput('');
    setUrlNameInput('');
    setNotice('Saved external image URL to your Media Library.');
  }

  function handleDelete(id: string) {
    const next = deleteMediaItem(id);
    setItems(next);
    setNotice('Removed image from Media Library.');
  }

  async function handleCopy(item: MediaLibraryItem) {
    try {
      await navigator.clipboard.writeText(item.dataUrl);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  const totalKb = items.reduce((sum, item) => sum + item.sizeKb, 0);
  const filtered = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return item.name.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-4">
      {/* Man City Sky-Blue Gradient Media Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-jersey-gradient px-5 py-4 text-white">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold tracking-tight">
              {pickerMode ? 'Choose Photo from Media Library' : 'Media Library'}
            </h2>
          </div>
          <p className="text-xs text-white/90">
            {items.length} saved asset{items.length === 1 ? '' : 's'} ·{' '}
            {totalKb > 0 ? `~${totalKb} KB browser cache` : 'External URLs'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            onChange={(e) => {
              if (e.target.files) processFiles(e.target.files);
            }}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/30 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{uploading ? 'Optimizing...' : 'Upload Photos'}</span>
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" className="border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700">
          {error}
        </div>
      )}

      {notice && (
        <div className="flex items-center gap-2 border border-forest bg-sky-soft px-4 py-2.5 text-xs font-semibold text-forest">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Drag & Drop Upload Zone + Quick External URL Form */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files) processFiles(e.dataTransfer.files);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`flex cursor-pointer flex-col items-center justify-center gap-2 border-2 border-dashed p-6 text-center transition-colors lg:col-span-7 ${
            dragActive
              ? 'border-forest bg-sky-soft'
              : 'border-sky-border/70 bg-sky-soft/35 hover:bg-sky-soft/60'
          }`}
        >
          <Upload className="h-6 w-6 text-forest" aria-hidden="true" />
          <div className="text-xs font-bold text-ink">
            Drag &amp; drop PNG, JPG, or WebP images here — or click to browse
          </div>
          <div className="text-[11px] text-ink-muted">
            Auto-compressed for fast Core Web Vitals &amp; instant reuse across
            all blog posts and affiliate banners.
          </div>
        </div>

        <form
          onSubmit={handleAddByUrl}
          className="flex flex-col justify-between space-y-2.5 border border-stone-rule bg-white p-4 lg:col-span-5"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Link2 className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <span>Save Image by URL</span>
          </div>
          <input
            type="text"
            value={urlNameInput}
            onChange={(e) => setUrlNameInput(e.target.value)}
            placeholder="Label (e.g., Cloudways Speed Chart)"
            className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
          />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://example.com/image.webp"
            className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-[11px] text-ink"
            required
          />
          <button
            type="submit"
            className="w-full bg-sky-jersey-gradient px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
          >
            Add URL to Library
          </button>
        </form>
      </div>

      {/* Search Bar */}
      <div className="flex items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-2.5">
        <div className="relative w-full max-w-sm">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter media by name..."
            className="w-full border border-stone-rule bg-white py-1.5 pl-8 pr-3 text-xs text-ink"
          />
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          Showing {filtered.length} of {items.length}
        </span>
      </div>

      {/* Visual Media Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="border border-stone-rule bg-white p-10 text-center text-xs text-ink-muted">
          No images in your library yet. Upload a screenshot or banner above to
          start reusing assets with 1 click.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="flex flex-col overflow-hidden border border-stone-rule bg-white transition-colors hover:border-sky-jersey"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-sky-soft/40">
                <img
                  src={item.dataUrl}
                  alt={item.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-2.5 p-3">
                <div>
                  <div className="truncate text-xs font-bold text-ink">
                    {item.name}
                  </div>
                  <div className="mt-0.5 flex items-center justify-between font-mono text-[10px] text-ink-muted">
                    <span>{item.addedAt}</span>
                    <span>
                      {item.sizeKb > 0 ? `${item.sizeKb} KB` : 'External URL'}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  {pickerMode && onSelectImage ? (
                    <button
                      type="button"
                      onClick={() => onSelectImage(item)}
                      className="flex-1 bg-sky-jersey-gradient px-2.5 py-1.5 text-xs font-bold text-white hover:opacity-95"
                    >
                      Use This Image
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleCopy(item)}
                      className="inline-flex flex-1 items-center justify-center gap-1 border border-stone-rule bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink hover:border-forest hover:text-forest"
                    >
                      {copiedId === item.id ? (
                        <>
                          <Check className="h-3 w-3 text-forest" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy URL</span>
                        </>
                      )}
                    </button>
                  )}

                  <button
                    type="button"
                    aria-label={`Delete ${item.name}`}
                    onClick={() => handleDelete(item.id)}
                    className="flex h-7 w-7 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-red-300 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}