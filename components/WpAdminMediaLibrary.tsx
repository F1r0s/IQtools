'use client';

import { useEffect, useRef, useState } from 'react';
import {
  Check,
  CloudUpload,
  Copy,
  Download,
  ImagePlus,
  Link2,
  Pencil,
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
import { readAndOptimizeImageWithMeta } from '@/lib/image-upload';
import {
  MEDIA_UPDATED_EVENT,
  addMediaItem,
  deleteMediaItem,
  loadStoredMedia,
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
  const [searchQuery, setSearchQuery] = useState('');
  const [urlInput, setUrlInput] = useState('');
  const [urlNameInput, setUrlNameInput] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  // GitHub /public/media/ push state (token kept in memory only)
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
        const optimized = await readAndOptimizeImageWithMeta(file, 1200, 0.84);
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
        `Converted & saved ${addedCount} WebP image${addedCount === 1 ? '' : 's'}! Rename the SEO filename & Alt Text on any card below.`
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
    setNotice('Removed image from Media Library.');
  }

  async function handleCopy(item: MediaLibraryItem) {
    try {
      await navigator.clipboard.writeText(item.publicPath || item.dataUrl);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  function handleDownloadWebp(item: MediaLibraryItem) {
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
      {/* Man City Sky-Blue Gradient Media Header */}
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
            {items.length} asset{items.length === 1 ? '' : 's'} · Auto-WebP ·{' '}
            {totalKb > 0 ? `~${totalKb} KB` : 'External URLs'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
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
            <span>{uploading ? 'Converting WebP...' : 'Upload Photos'}</span>
          </button>
        </div>
      </div>

      {/* Collapsible GitHub /public/media/ Credentials */}
      {showGithubSync && (
        <div className="space-y-3 border border-sky-border/50 bg-sky-soft/45 p-4">
          <div className="flex items-center justify-between">
            <div className="text-xs font-bold text-ink">
              Push Images Directly to GitHub{' '}
              <code className="font-mono text-forest">/public/media/</code> (Real
              Google-Indexable URLs on Cloudflare Pages)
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

      {/* Drag & Drop Upload Zone + Quick URL Form */}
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
            Drag &amp; drop PNG, JPG, or WebP images — auto-converted to fast
            WebP
          </div>
          <div className="text-[11px] text-ink-muted">
            Tip: Rename files with descriptive hyphens (e.g.,{' '}
            <code>ogads-approval-guide.webp</code>) and add natural Alt Text for
            Google Images SEO.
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
            placeholder="SEO Label (e.g., Cloudways Speed Benchmark)"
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

            return (
              <div
                key={item.id}
                className="flex flex-col overflow-hidden border border-stone-rule bg-white transition-colors hover:border-sky-jersey"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sky-soft/40">
                  <img
                    src={item.dataUrl}
                    alt={item.altText || item.name}
                    className="h-full w-full object-cover"
                  />
                  {item.publicPath && (
                    <span className="absolute left-2 top-2 rounded-full bg-emerald-600/95 px-2.5 py-0.5 font-mono text-[10px] font-bold text-white shadow-xs">
                      SEO URL Live
                    </span>
                  )}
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
                          SEO Filename (hyphenated .webp)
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
                                seoFilename: toSeoImageFilename(e.target.value),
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
                          setNotice(`Saved SEO metadata for ${item.seoFilename}.`);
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
                            {item.publicPath || item.seoFilename}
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
                          onClick={() => handleCopy(item)}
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
                              <span>Copy URL</span>
                            </>
                          )}
                        </button>

                        {item.dataUrl.startsWith('data:image/') && (
                          <>
                            <button
                              type="button"
                              disabled={pushingId === item.id}
                              title="Upload to GitHub /public/media/ for Google Image indexing"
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
                              title="Download renamed .webp file"
                              onClick={() => handleDownloadWebp(item)}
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
    </div>
  );
}