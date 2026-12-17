'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  Download,
  Eye,
  ImagePlus,
  Link2,
  Pencil,
  RefreshCw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  loadGitHubRepoSettings,
  publishImageToGitHub,
  saveGitHubRepoSettings,
  type GitHubRepoSettings,
} from '@/lib/github-publish';
import {
  encodeDataUrlWithCanvas,
  readAndOptimizeImageWithMeta,
  type ImageOutputFormat,
} from '@/lib/image-upload';
import {
  MEDIA_UPDATED_EVENT,
  addMediaItem,
  deleteMediaItem,
  estimateDataUrlKb,
  inferExtFromDataUrl,
  loadStoredMedia,
  saveStoredMedia,
  syncUploadedPostImagesToMedia,
  toSeoImageFilename,
  updateMediaItem,
  type MediaLibraryItem,
} from '@/lib/media-library-schema';

interface WpAdminMediaLibraryProps {
  posts?: { title: string; imageUrl: string; imageAlt?: string }[];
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
  const [uploadFormat, setUploadFormat] = useState<ImageOutputFormat>('webp');
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlNameInput, setUrlNameInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [convertingId, setConvertingId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<MediaLibraryItem | null>(null);

  const [showGithubSync, setShowGithubSync] = useState(false);
  const [ghSettings, setGhSettings] = useState<GitHubRepoSettings>(() =>
    loadGitHubRepoSettings()
  );
  const [ghToken, setGhToken] = useState('');
  const [pushingId, setPushingId] = useState<string | null>(null);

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
        const optimized = await readAndOptimizeImageWithMeta(
          file,
          1200,
          0.84,
          uploadFormat
        );
        const cleanName = file.name.replace(/\.[^/.]+$/, '') || 'Uploaded Photo';
        const seoFilename = toSeoImageFilename(cleanName, optimized.mimeType);
        latestList = addMediaItem(cleanName, optimized.dataUrl, {
          seoFilename,
          altText: cleanName.replace(/[-_]+/g, ' '),
          width: optimized.width,
          height: optimized.height,
        });
        addedCount += 1;
      }
      setItems(latestList);
      setNotice(
        `Converted & saved ${addedCount} ${uploadFormat.toUpperCase()} image${
          addedCount === 1 ? '' : 's'
        }. Download into public/media/ or Push to GitHub for a live URL.`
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

  async function handleConvertFormat(
    item: MediaLibraryItem,
    targetFormat: ImageOutputFormat
  ) {
    if (!item.dataUrl.startsWith('data:image/')) return;
    setConvertingId(item.id);
    setError(null);
    setNotice(null);

    try {
      const converted = await encodeDataUrlWithCanvas(
        item.dataUrl,
        targetFormat,
        1200,
        0.84
      );
      const nextSeoFilename = toSeoImageFilename(
        item.seoFilename,
        converted.mimeType
      );
      const nextKb = estimateDataUrlKb(converted.dataUrl);

      const nextList = loadStoredMedia().map((entry) =>
        entry.id === item.id
          ? {
              ...entry,
              dataUrl: converted.dataUrl,
              seoFilename: nextSeoFilename,
              sizeKb: nextKb,
              width: converted.width || entry.width,
              height: converted.height || entry.height,
              publicPath: undefined,
            }
          : entry
      );
      saveStoredMedia(nextList);
      setItems(nextList);

      if (previewItem?.id === item.id) {
        setPreviewItem(nextList.find((e) => e.id === item.id) ?? null);
      }

      setNotice(
        `Converted to ${targetFormat.toUpperCase()} (${nextSeoFilename} · ${nextKb} KB).`
      );
    } catch {
      setError('Unable to convert this image format.');
    } finally {
      setConvertingId(null);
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
    const label = urlNameInput.trim() || 'External SEO Image';
    const next = addMediaItem(label, cleaned, {
      seoFilename: toSeoImageFilename(label, 'webp'),
      altText: label,
    });
    setItems(next);
    setUrlInput('');
    setUrlNameInput('');
    setNotice('Saved external image URL to your Media Library.');
  }

  function handleDelete(id: string) {
    const next = deleteMediaItem(id);
    setItems(next);
    if (editingId === id) setEditingId(null);
    if (previewItem?.id === id) setPreviewItem(null);
    setNotice('Removed image from Media Library.');
  }

  async function handleCopyCleanUrl(item: MediaLibraryItem) {
    const isExternal =
      item.dataUrl.startsWith('https://') || item.dataUrl.startsWith('http://');
    const cleanTarget = item.publicPath
      ? item.publicPath
      : isExternal
        ? item.dataUrl
        : `/media/${item.seoFilename}`;

    try {
      await navigator.clipboard.writeText(cleanTarget);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
      if (!item.publicPath && !isExternal) {
        setNotice(
          `Copied clean path "${cleanTarget}". Click Download (↓) into public/media/ or Push to GitHub so this URL works live.`
        );
      }
    } catch {
      // Ignore clipboard errors
    }
  }

  function handleDownloadFile(item: MediaLibraryItem) {
    const link = document.createElement('a');
    link.href = item.dataUrl;
    link.download = item.seoFilename || `${item.id}.webp`;
    link.click();
  }

  async function handlePushImageToGitHub(item: MediaLibraryItem) {
    setError(null);
    setNotice(null);

    if (!ghSettings.owner.trim() || !ghToken.trim()) {
      setShowGithubSync(true);
      setError(
        'Enter your GitHub Owner, Repo & Personal Access Token below to publish this image to /public/media/.'
      );
      return;
    }

    saveGitHubRepoSettings(ghSettings);
    setPushingId(item.id);

    const res = await publishImageToGitHub({
      owner: ghSettings.owner,
      repo: ghSettings.repo,
      branch: ghSettings.branch,
      token: ghToken,
      seoFilename: item.seoFilename,
      dataUrl: item.dataUrl,
    });

    if (res.ok) {
      const updated = updateMediaItem(item.id, { publicPath: res.publicPath });
      setItems(updated);
      if (previewItem?.id === item.id) {
        setPreviewItem(updated.find((e) => e.id === item.id) ?? null);
      }
      setNotice(
        `Pushed ${item.seoFilename} to GitHub (${res.commitSha})! Live SEO URL: ${res.publicPath}`
      );
    } else {
      setError(res.error);
    }
    setPushingId(null);
  }

  const totalKb = items.reduce((sum, item) => sum + item.sizeKb, 0);
  const filtered = items.filter((item) => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      item.name.toLowerCase().includes(q) ||
      item.seoFilename.toLowerCase().includes(q) ||
      item.altText.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      {/* Man City Sky-Blue Gradient Header with WebP / JPEG Format Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-jersey-gradient px-5 py-4 text-white">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <ImagePlus className="h-5 w-5" aria-hidden="true" />
            <h2 className="text-lg font-bold tracking-tight">
              {pickerMode
                ? 'Choose SEO Photo from Media Library'
                : 'SEO Media Library'}
            </h2>
          </div>
          <p className="text-xs text-white/90">
            {items.length} asset{items.length === 1 ? '' : 's'} ·{' '}
            {totalKb > 0 ? `~${totalKb} KB` : 'External URLs'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Upload Format Toggle (WebP or JPEG) */}
          <div
            role="group"
            aria-label="Upload image format"
            className="inline-flex rounded-full border border-white/50 bg-white/15 p-0.5 text-[11px] font-bold"
          >
            {(['webp', 'jpeg'] as const).map((fmt) => {
              const active = uploadFormat === fmt;
              return (
                <button
                  key={fmt}
                  type="button"
                  onClick={() => setUploadFormat(fmt)}
                  className={`rounded-full px-3 py-1 uppercase transition-colors ${
                    active ? 'bg-white text-forest' : 'text-white hover:bg-white/15'
                  }`}
                >
                  {fmt}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setShowGithubSync((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/50 bg-white/15 px-3.5 py-2 text-xs font-semibold text-white hover:bg-white/25"
          >
            <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GitHub /public/media/</span>
          </button>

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
            className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/25 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/35 disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {uploading
                ? `Converting ${uploadFormat.toUpperCase()}...`
                : `Upload as ${uploadFormat.toUpperCase()}`}
            </span>
          </button>
        </div>
      </div>

      {/* Collapsible GitHub /public/media/ Credentials */}
      {showGithubSync && (
        <div className="space-y-3 border border-sky-border/50 bg-sky-soft/45 p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-ink">
              Optional: Push Images to GitHub{' '}
              <code className="font-mono text-forest">/public/media/</code> (or
              just click Download ↓ and drop into your project folder)
            </div>
            <button
              type="button"
              onClick={() => setShowGithubSync(false)}
              className="text-ink-muted hover:text-ink"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-4">
            <input
              type="text"
              value={ghSettings.owner}
              onChange={(e) => {
                const next = { ...ghSettings, owner: e.target.value };
                setGhSettings(next);
                saveGitHubRepoSettings(next);
              }}
              placeholder="GitHub Owner (e.g., F1R0S)"
              className="border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
            />
            <input
              type="text"
              value={ghSettings.repo}
              onChange={(e) => {
                const next = { ...ghSettings, repo: e.target.value };
                setGhSettings(next);
                saveGitHubRepoSettings(next);
              }}
              placeholder="Repo (e.g., IQtools)"
              className="border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
            />
            <input
              type="text"
              value={ghSettings.branch}
              onChange={(e) => {
                const next = { ...ghSettings, branch: e.target.value };
                setGhSettings(next);
                saveGitHubRepoSettings(next);
              }}
              placeholder="main"
              className="border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
            />
            <input
              type="password"
              value={ghToken}
              onChange={(e) => setGhToken(e.target.value)}
              placeholder="GitHub Token (memory only)"
              className="border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
            />
          </div>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-semibold text-red-700"
        >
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
            Drag &amp; drop PNG, JPG, or WebP — saving as{' '}
            <span className="text-forest">{uploadFormat.toUpperCase()}</span>
          </div>
          <div className="text-[11px] text-ink-muted">
            To get a clean SEO URL without GitHub, click Download (↓) and place
            the file inside <code>public/media/</code> or upload to Cloudflare R2
            / Cloudinary and paste its URL on the right.
          </div>
        </div>

        <form
          onSubmit={handleAddByUrl}
          className="flex flex-col justify-between space-y-2.5 border border-stone-rule bg-white p-4 lg:col-span-5"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-ink">
            <Link2 className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
            <span>Save External Image URL (No GitHub Needed)</span>
          </div>
          <input
            type="text"
            value={urlNameInput}
            onChange={(e) => setUrlNameInput(e.target.value)}
            placeholder="SEO Label (e.g., Cloudways Speed Chart)"
            className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
          />
          <input
            type="url"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="https://cdn.yoursite.com/image.webp"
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
            placeholder="Search by label, SEO filename, or Alt Text..."
            className="w-full border border-stone-rule bg-white py-1.5 pl-8 pr-3 text-xs text-ink"
          />
        </div>
        <span className="font-mono text-[11px] text-ink-muted">
          Showing {filtered.length} of {items.length}
        </span>
      </div>

      {/* Visual SEO Media Gallery Grid */}
      {filtered.length === 0 ? (
        <div className="border border-stone-rule bg-white p-10 text-center text-xs text-ink-muted">
          No images matched your search.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => {
            const isEditing = editingId === item.id;
            const altLen = item.altText.trim().length;
            const altOptimal = altLen >= 30 && altLen <= 140;
            const currentExt = inferExtFromDataUrl(item.dataUrl);
            const isExternal =
              item.dataUrl.startsWith('https://') ||
              item.dataUrl.startsWith('http://');
            const isLiveUrl = Boolean(item.publicPath || isExternal);
            const oppositeFormat: ImageOutputFormat =
              currentExt === 'jpg' ? 'webp' : 'jpeg';

            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden border border-stone-rule bg-white transition-colors hover:border-sky-jersey"
              >
                <div className="group/img relative aspect-[16/10] w-full overflow-hidden bg-sky-soft/40">
                  <img
                    src={item.dataUrl}
                    alt={item.altText || item.name}
                    className="h-full w-full object-cover"
                  />

                  {/* Clear Status Badge: Live SEO URL vs Browser Draft */}
                  <span
                    className={`absolute left-2 top-2 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs ${
                      isLiveUrl ? 'bg-emerald-600/95' : 'bg-slate-800/85'
                    }`}
                  >
                    {isLiveUrl ? 'Live SEO URL' : `Draft · ${currentExt.toUpperCase()}`}
                  </span>

                  {/* Clean Preview Button */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    title="Preview full image & clean URL"
                    className="absolute right-2 top-2 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-ink shadow-sm transition-opacity hover:bg-white"
                  >
                    <Eye className="h-3 w-3 text-forest" />
                    <span>Preview</span>
                  </button>
                </div>

                <div className="flex flex-1 flex-col justify-between space-y-3 p-3.5">
                  {isEditing ? (
                    <div className="space-y-2.5">
                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-ink">
                          Display Label
                        </label>
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            setItems(
                              updateMediaItem(item.id, { name: e.target.value })
                            )
                          }
                          className="w-full border border-stone-rule px-2 py-1 text-xs font-semibold text-ink"
                        />
                      </div>

                      <div className="space-y-1">
                        <label className="block text-[10px] font-bold text-ink">
                          SEO Filename (hyphenated)
                        </label>
                        <input
                          type="text"
                          value={item.seoFilename}
                          onChange={(e) =>
                            setItems(
                              updateMediaItem(item.id, {
                                seoFilename: e.target.value,
                              })
                            )
                          }
                          onBlur={(e) =>
                            setItems(
                              updateMediaItem(item.id, {
                                seoFilename: toSeoImageFilename(
                                  e.target.value,
                                  currentExt
                                ),
                              })
                            )
                          }
                          className="w-full border border-stone-rule px-2 py-1 font-mono text-[11px] text-forest"
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between text-[10px]">
                          <label className="font-bold text-ink">
                            Google Image Alt Text
                          </label>
                          <span
                            className={`font-mono font-semibold ${
                              altOptimal ? 'text-emerald-600' : 'text-amber-600'
                            }`}
                          >
                            {altLen} chars
                          </span>
                        </div>
                        <textarea
                          rows={2}
                          value={item.altText}
                          onChange={(e) =>
                            setItems(
                              updateMediaItem(item.id, {
                                altText: e.target.value,
                              })
                            )
                          }
                          placeholder="Describe what the image shows naturally..."
                          className="w-full resize-none border border-stone-rule px-2 py-1 text-[11px] text-ink"
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => {
                          setEditingId(null);
                          setNotice(
                            `Saved SEO metadata for ${item.seoFilename}.`
                          );
                        }}
                        className="w-full bg-sky-jersey-gradient py-1.5 text-xs font-bold text-white"
                      >
                        Done Editing
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="truncate text-xs font-bold text-ink">
                            {item.name}
                          </div>
                          <div className="truncate font-mono text-[10px] font-semibold text-forest">
                            {item.publicPath || `/media/${item.seoFilename}`}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setEditingId(item.id)}
                          className="inline-flex shrink-0 items-center gap-1 border border-stone-rule bg-limestone px-2 py-1 text-[10px] font-bold text-ink hover:border-forest hover:text-forest"
                        >
                          <Pencil className="h-2.5 w-2.5" />
                          <span>Rename / SEO</span>
                        </button>
                      </div>

                      <div className="line-clamp-2 text-[11px] text-ink-muted">
                        <span className="font-semibold text-ink">Alt:</span>{' '}
                        {item.altText || 'Missing alt text'}
                      </div>

                      <div className="flex items-center justify-between font-mono text-[10px] text-ink-muted">
                        <span>
                          {item.width && item.height
                            ? `${item.width}×${item.height}`
                            : item.addedAt}
                        </span>
                        <span>
                          {item.sizeKb > 0 ? `${item.sizeKb} KB` : 'External URL'}
                        </span>
                      </div>
                    </div>
                  )}

                  {/* Card Actions */}
                  <div className="flex flex-wrap items-center gap-1.5 border-t border-stone-rule pt-2.5">
                    {pickerMode && onSelectImage ? (
                      <button
                        type="button"
                        onClick={() => onSelectImage(item)}
                        className="flex-1 bg-sky-jersey-gradient px-2.5 py-1.5 text-xs font-bold text-white hover:opacity-95"
                      >
                        Use This SEO Image
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleCopyCleanUrl(item)}
                          className="inline-flex flex-1 items-center justify-center gap-1 border border-stone-rule bg-white px-2 py-1.5 text-[11px] font-semibold text-ink hover:border-forest hover:text-forest"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3 w-3 text-forest" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="h-3 w-3" />
                              <span>{isLiveUrl ? 'Copy URL' : 'Copy Path'}</span>
                            </>
                          )}
                        </button>

                        {item.dataUrl.startsWith('data:image/') && (
                          <>
                            <button
                              type="button"
                              disabled={convertingId === item.id}
                              title={`Convert image to ${oppositeFormat.toUpperCase()}`}
                              onClick={() =>
                                handleConvertFormat(item, oppositeFormat)
                              }
                              className="inline-flex items-center gap-1 border border-stone-rule bg-limestone px-2 py-1.5 text-[10px] font-bold uppercase text-ink hover:border-forest hover:text-forest disabled:opacity-50"
                            >
                              <RefreshCw
                                className={`h-3 w-3 ${
                                  convertingId === item.id ? 'animate-spin' : ''
                                }`}
                              />
                              <span>
                                {oppositeFormat === 'jpeg' ? 'JPG' : 'WEBP'}
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={pushingId === item.id}
                              title="Push to GitHub /public/media/ for live SEO URL"
                              onClick={() => handlePushImageToGitHub(item)}
                              className="inline-flex items-center gap-1 border border-sky-border bg-sky-soft px-2 py-1.5 text-[11px] font-bold text-forest hover:bg-sky-jersey hover:text-white disabled:opacity-60"
                            >
                              <CloudUpload className="h-3 w-3" />
                              <span>
                                {pushingId === item.id ? 'Pushing...' : 'Push'}
                              </span>
                            </button>

                            <button
                              type="button"
                              title={`Download ${item.seoFilename}`}
                              onClick={() => handleDownloadFile(item)}
                              className="flex h-7 w-7 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-forest hover:text-forest"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>
                          </>
                        )}
                      </>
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
            );
          })}
        </div>
      )}

      {/* Clean Lightbox Image Preview Modal (Never Shows Raw Base64 Code) */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/60 p-4 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="w-full max-w-2xl overflow-hidden border border-stone-rule bg-white shadow-2xl">
            <div className="flex items-center justify-between bg-sky-jersey-gradient px-5 py-3 text-white">
              <div className="min-w-0">
                <div className="truncate text-sm font-bold">
                  {previewItem.seoFilename}
                </div>
                <div className="truncate font-mono text-[11px] text-white/90">
                  {previewItem.publicPath || `/media/${previewItem.seoFilename}`}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPreviewItem(null)}
                aria-label="Close preview"
                className="flex h-7 w-7 items-center justify-center rounded-full bg-white/20 text-white hover:bg-white/30"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="bg-[#0F172A] p-4">
              <img
                src={previewItem.dataUrl}
                alt={previewItem.altText || previewItem.name}
                className="mx-auto max-h-[60vh] w-auto object-contain"
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-rule bg-limestone/60 px-5 py-3 text-xs">
              <div className="space-y-0.5">
                <div className="font-semibold text-ink">
                  Alt: {previewItem.altText || 'Missing alt text'}
                </div>
                <div className="font-mono text-[11px] text-ink-muted">
                  {previewItem.width && previewItem.height
                    ? `${previewItem.width}×${previewItem.height} · `
                    : ''}
                  {previewItem.sizeKb > 0
                    ? `${previewItem.sizeKb} KB`
                    : 'External URL'}
                </div>
              </div>

              {previewItem.dataUrl.startsWith('data:image/') && (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      handleConvertFormat(
                        previewItem,
                        inferExtFromDataUrl(previewItem.dataUrl) === 'jpg'
                          ? 'webp'
                          : 'jpeg'
                      )
                    }
                    className="inline-flex items-center gap-1 border border-stone-rule bg-white px-3 py-1.5 text-xs font-bold text-ink hover:border-forest"
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    <span>
                      Convert to{' '}
                      {inferExtFromDataUrl(previewItem.dataUrl) === 'jpg'
                        ? 'WebP'
                        : 'JPEG'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadFile(previewItem)}
                    className="inline-flex items-center gap-1 bg-sky-jersey-gradient px-3.5 py-1.5 text-xs font-bold text-white hover:opacity-95"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Download</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}