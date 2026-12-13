'use client';

import { useRef, useState } from 'react';
import {
  Check,
  Eye,
  EyeOff,
  ImagePlus,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import BannerSlotRenderer from '@/components/BannerSlotRenderer';
import BlogArticleClient from '@/components/BlogArticleClient';
import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import MaterialIcon from '@/components/MaterialIcon';
import SecondaryPagePreview from '@/components/SecondaryPagePreview';
import SiteHeader from '@/components/SiteHeader';
import ViewportPreviewFrame, {
  type PreviewDevice,
} from '@/components/ViewportPreviewFrame';
import {
  BANNER_PAGE_OPTIONS,
  BANNER_POSITION_OPTIONS,
  BANNER_SIZE_PRESETS,
  createNewBanner,
  saveStoredBanners,
  type BannerPageTarget,
  type BannerPosition,
  type BannerSizePreset,
  type BannerSlotConfig,
  type BannerType,
} from '@/lib/banners-schema';
import type { BenchmarkRow, EditorialEvaluation } from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';
import type { HomepageBlock } from '@/lib/homepage-layout-schema';
import { readAndCompressImageFile } from '@/lib/image-upload';
import type { NavbarConfig } from '@/lib/navbar-schema';
import { loadPageOverrides } from '@/lib/page-overrides-schema';
import type { EditorialPost } from '@/lib/posts-schema';

interface WpAdminBannersManagerProps {
  banners: BannerSlotConfig[];
  onBannersPublished: (next: BannerSlotConfig[]) => void;
  blocks: HomepageBlock[];
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  posts: EditorialPost[];
  navbarConfig: NavbarConfig;
}

type PreviewPageKey = Exclude<BannerPageTarget, 'all'>;

const PREVIEW_PAGES: { key: PreviewPageKey; label: string }[] = [
  { key: 'home', label: 'Homepage (/)' },
  { key: 'article', label: 'Blog Article (/article)' },
  { key: 'benchmarks', label: 'Benchmarks (/benchmarks)' },
  { key: 'evaluations', label: 'Evaluations (/evaluations)' },
  { key: 'methodology', label: 'Methodology (/methodology)' },
  { key: 'about', label: 'About (/about)' },
  { key: 'disclosure', label: 'Disclosure (/disclosure)' },
  { key: 'privacy', label: 'Privacy (/privacy)' },
  { key: 'contact', label: 'Contact (/contact)' },
];

export default function WpAdminBannersManager({
  banners,
  onBannersPublished,
  blocks,
  lead,
  benchmarks,
  siteConfig,
  posts,
  navbarConfig,
}: WpAdminBannersManagerProps) {
  const uploadInputRef = useRef<HTMLInputElement | null>(null);

  const [draftBanners, setDraftBanners] = useState<BannerSlotConfig[]>(banners);
  const [selectedId, setSelectedId] = useState<string | null>(
    banners[0]?.id ?? null
  );
  const [previewPage, setPreviewPage] = useState<PreviewPageKey>('home');
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [hasUnsaved, setHasUnsaved] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const selectedBanner =
    draftBanners.find((b) => b.id === selectedId) ?? draftBanners[0] ?? null;

  const pageOverrides = typeof window !== 'undefined' ? loadPageOverrides() : {};

  function updateDraft(
    updater: (prev: BannerSlotConfig[]) => BannerSlotConfig[]
  ) {
    setDraftBanners((prev) => updater(prev));
    setHasUnsaved(true);
    setNotice(null);
  }

  function updateSelected(patch: Partial<BannerSlotConfig>) {
    if (!selectedBanner) return;
    updateDraft((prev) =>
      prev.map((b) => (b.id === selectedBanner.id ? { ...b, ...patch } : b))
    );
  }

  function handleAddBanner(type: BannerType, position: BannerPosition = 'top') {
    const created = createNewBanner(type, position);
    if (type === 'adsense' && siteConfig.adsensePublisherId) {
      created.adsenseClient = siteConfig.adsensePublisherId.startsWith('ca-')
        ? siteConfig.adsensePublisherId
        : `ca-${siteConfig.adsensePublisherId}`;
    }
    updateDraft((prev) => [...prev, created]);
    setSelectedId(created.id);
    setUploadError(null);
  }

  function handleDeleteBanner(id: string) {
    const next = draftBanners.filter((b) => b.id !== id);
    setDraftBanners(next);
    setSelectedId(next[0]?.id ?? null);
    setHasUnsaved(true);
    setNotice(null);
  }

  function handleTogglePageTarget(pageKey: BannerPageTarget) {
    if (!selectedBanner) return;
    if (pageKey === 'all') {
      updateSelected({ pages: ['all'] });
      return;
    }

    const withoutAll = selectedBanner.pages.filter((p) => p !== 'all');
    const exists = withoutAll.includes(pageKey);
    const nextPages = exists
      ? withoutAll.filter((p) => p !== pageKey)
      : [...withoutAll, pageKey];

    updateSelected({
      pages: nextPages.length > 0 ? nextPages : ['all'],
    });
  }

  async function handleBannerImageUpload(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file || !selectedBanner) return;
    setUploadBusy(true);
    setUploadError(null);

    try {
      const dataUrl = await readAndCompressImageFile(file, 1400, 0.85);
      updateSelected({ imageUrl: dataUrl });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload banner image.'
      );
    } finally {
      setUploadBusy(false);
      if (uploadInputRef.current) uploadInputRef.current.value = '';
    }
  }

  function handlePublishBanners() {
    saveStoredBanners(draftBanners);
    onBannersPublished(draftBanners);
    setHasUnsaved(false);
    setNotice(
      `Published ${draftBanners.filter((b) => b.enabled).length} active banner(s) live across your targeted pages!`
    );
  }

  function handleDiscardDraft() {
    setDraftBanners(banners);
    setSelectedId(banners[0]?.id ?? null);
    setHasUnsaved(false);
    setNotice('Discarded unsaved draft changes.');
  }

  return (
    <div className="space-y-4">
      {/* Clean Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleAddBanner('affiliate', 'top')}
            className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-hover"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Affiliate Banner</span>
          </button>

          <button
            type="button"
            onClick={() => handleAddBanner('adsense', 'top')}
            className="inline-flex items-center gap-1.5 border border-sky-border bg-sky-soft px-3 py-1.5 text-xs font-semibold text-forest hover:bg-sky-jersey hover:text-white"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Google AdSense</span>
          </button>

          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              hasUnsaved
                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                : 'bg-sky-soft text-forest'
            }`}
          >
            {hasUnsaved ? 'Previewing unsaved changes' : 'Saved ✓'}
          </span>
        </div>

        {/* Right Side: Preview Page + Device Switcher + Save */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1.5 border border-stone-rule bg-limestone px-2.5 py-1">
            <span className="text-[11px] font-bold text-ink-muted">
              Preview Page:
            </span>
            <select
              aria-label="Preview page with banners"
              value={previewPage}
              onChange={(e) =>
                setPreviewPage(e.target.value as PreviewPageKey)
              }
              className="bg-transparent text-xs font-bold text-ink focus:outline-none"
            >
              {PREVIEW_PAGES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label="Preview device"
            className="inline-flex border border-stone-rule bg-white"
          >
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'PC' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = device === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  onClick={() => setDevice(vp.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold ${
                    active
                      ? 'bg-sky-jersey text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{vp.label}</span>
                </button>
              );
            })}
          </div>

          {hasUnsaved && (
            <button
              type="button"
              onClick={handleDiscardDraft}
              className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Discard</span>
            </button>
          )}

          <button
            type="button"
            onClick={handlePublishBanners}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Save &amp; Publish Banners</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center gap-2 border border-forest bg-sky-soft px-4 py-2.5 text-xs font-semibold text-forest">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{notice}</span>
        </div>
      )}

      {/* Main Split: Left Banner Controls + Right Real-Time Live Preview */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {/* Left Panel: Banner List + Selected Banner Settings */}
        <aside className="w-full shrink-0 space-y-4 lg:w-[350px]">
          {/* Active Banner Slots List */}
          <div className="border border-stone-rule bg-white">
            <div className="flex items-center justify-between border-b border-stone-rule bg-limestone px-4 py-2.5">
              <span className="text-xs font-bold text-ink">
                Your Banners ({draftBanners.length})
              </span>
              <span className="text-[11px] text-ink-muted">
                Top · Left · Right · Bottom
              </span>
            </div>

            {draftBanners.length === 0 ? (
              <div className="space-y-3 p-5 text-center text-xs text-ink-muted">
                <MaterialIcon
                  name="campaign"
                  size={28}
                  className="text-sky-border"
                />
                <p className="font-semibold text-ink">No banners added yet</p>
                <p>
                  Click <strong>Add Affiliate Banner</strong> or{' '}
                  <strong>Add Google AdSense</strong> above to place a Top,
                  Left, Right, or Bottom banner and preview it live before
                  saving.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-stone-rule">
                {draftBanners.map((banner) => {
                  const isSelected = selectedBanner?.id === banner.id;
                  return (
                    <div
                      key={banner.id}
                      onClick={() => setSelectedId(banner.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-3.5 py-2.5 transition-colors ${
                        isSelected
                          ? 'bg-sky-soft/90'
                          : 'bg-white hover:bg-limestone/50'
                      } ${!banner.enabled ? 'opacity-50' : ''}`}
                    >
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-ink">
                          {banner.name}
                        </div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-[10px] uppercase text-forest">
                          <span className="rounded bg-sky-soft px-1.5 py-0.5">
                            {banner.position}
                          </span>
                          <span className="text-ink-muted">{banner.type}</span>
                        </div>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label={
                            banner.enabled ? 'Disable banner' : 'Enable banner'
                          }
                          onClick={() =>
                            updateDraft((prev) =>
                              prev.map((b) =>
                                b.id === banner.id
                                  ? { ...b, enabled: !b.enabled }
                                  : b
                              )
                            )
                          }
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          {banner.enabled ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Delete banner"
                          onClick={() => handleDeleteBanner(banner.id)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-red-600"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Selected Banner Configuration Card */}
          {selectedBanner && (
            <div className="space-y-4 border border-stone-rule bg-white p-4">
              <div className="border-b border-stone-rule pb-2.5">
                <h3 className="text-xs font-bold text-ink">
                  Configure Selected Banner
                </h3>
              </div>

              {/* Banner Label */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-ink">
                  Banner Name (Internal Label)
                </label>
                <input
                  type="text"
                  value={selectedBanner.name}
                  onChange={(e) => updateSelected({ name: e.target.value })}
                  className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                />
              </div>

              {/* Banner Type Toggle */}
              <div className="space-y-1.5">
                <span className="block text-[11px] font-bold text-ink">
                  Banner Type
                </span>
                <div className="grid grid-cols-2 border border-stone-rule">
                  {(
                    [
                      { id: 'affiliate', label: 'Affiliate / CPA' },
                      { id: 'adsense', label: 'Google AdSense' },
                    ] as const
                  ).map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => updateSelected({ type: t.id })}
                      className={`py-1.5 text-xs font-semibold ${
                        selectedBanner.type === t.id
                          ? 'bg-forest text-white'
                          : 'bg-white text-ink-muted hover:text-ink'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Position Selector: Top / Left / Right / Bottom */}
              <div className="space-y-1.5 border-t border-stone-rule pt-3">
                <span className="block text-[11px] font-bold text-ink">
                  Placement Position (Blocking)
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {BANNER_POSITION_OPTIONS.map((pos) => {
                    const active = selectedBanner.position === pos.id;
                    return (
                      <button
                        key={pos.id}
                        type="button"
                        onClick={() => {
                          const isRail =
                            pos.id === 'left' || pos.id === 'right';
                          updateSelected({
                            position: pos.id,
                            sizePreset: isRail ? 'skyscraper' : 'leaderboard',
                            adsenseFormat: isRail ? 'vertical' : 'horizontal',
                          });
                        }}
                        className={`flex flex-col items-start border px-2.5 py-2 text-left transition-colors ${
                          active
                            ? 'border-forest bg-sky-soft'
                            : 'border-stone-rule bg-white hover:border-sky-border'
                        }`}
                      >
                        <span className="text-xs font-bold text-ink">
                          {pos.label}
                        </span>
                        <span className="text-[10px] text-ink-muted">
                          {pos.hint}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Size Preset */}
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-ink">
                  Banner Size Preset
                </label>
                <select
                  value={selectedBanner.sizePreset}
                  onChange={(e) =>
                    updateSelected({
                      sizePreset: e.target.value as BannerSizePreset,
                    })
                  }
                  className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                >
                  {BANNER_SIZE_PRESETS.map((sz) => (
                    <option key={sz.id} value={sz.id}>
                      {sz.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* AdSense Fields OR Affiliate Image Upload Fields */}
              {selectedBanner.type === 'adsense' ? (
                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      AdSense Client ID (ca-pub-...)
                    </label>
                    <input
                      type="text"
                      value={selectedBanner.adsenseClient ?? ''}
                      onChange={(e) =>
                        updateSelected({ adsenseClient: e.target.value })
                      }
                      placeholder="ca-pub-0000000000000000"
                      className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      AdSense Slot ID
                    </label>
                    <input
                      type="text"
                      value={selectedBanner.adsenseSlot ?? ''}
                      onChange={(e) =>
                        updateSelected({ adsenseSlot: e.target.value })
                      }
                      placeholder="e.g., 8472910345"
                      className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Ad Format
                    </label>
                    <select
                      value={selectedBanner.adsenseFormat ?? 'auto'}
                      onChange={(e) =>
                        updateSelected({
                          adsenseFormat: e.target.value as
                            | 'auto'
                            | 'horizontal'
                            | 'vertical'
                            | 'rectangle',
                        })
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                    >
                      <option value="auto">Auto Responsive</option>
                      <option value="horizontal">Horizontal</option>
                      <option value="vertical">Vertical</option>
                      <option value="rectangle">Rectangle</option>
                    </select>
                  </div>
                </div>
              ) : (
                <div className="space-y-3 border-t border-stone-rule pt-3">
                  <div className="space-y-1.5">
                    <label className="flex items-center gap-1.5 text-[11px] font-bold text-ink">
                      <ImagePlus className="h-3.5 w-3.5 text-forest" />
                      <span>Affiliate / CPA Banner Image</span>
                    </label>

                    {selectedBanner.imageUrl && (
                      <div className="overflow-hidden border border-stone-rule bg-limestone">
                        <img
                          src={selectedBanner.imageUrl}
                          alt="Banner preview"
                          className="max-h-28 w-full object-contain"
                        />
                      </div>
                    )}

                    <input
                      ref={uploadInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleBannerImageUpload}
                      className="hidden"
                    />
                    <button
                      type="button"
                      disabled={uploadBusy}
                      onClick={() => uploadInputRef.current?.click()}
                      className="flex w-full items-center justify-center gap-1.5 border-2 border-dashed border-sky-border bg-sky-soft/60 px-3 py-2.5 text-xs font-bold text-forest hover:bg-sky-soft"
                    >
                      <Upload className="h-3.5 w-3.5" />
                      <span>
                        {uploadBusy
                          ? 'Uploading banner...'
                          : 'Upload Banner Image from Device'}
                      </span>
                    </button>

                    {uploadError && (
                      <p className="text-[11px] text-red-600">{uploadError}</p>
                    )}

                    <input
                      type="url"
                      value={
                        selectedBanner.imageUrl?.startsWith('data:image/')
                          ? ''
                          : selectedBanner.imageUrl ?? ''
                      }
                      onChange={(e) =>
                        updateSelected({ imageUrl: e.target.value })
                      }
                      placeholder="Or paste banner image URL (https://...)"
                      className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-[11px] text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Affiliate / CPA Destination Link
                    </label>
                    <input
                      type="url"
                      value={selectedBanner.linkUrl ?? ''}
                      onChange={(e) =>
                        updateSelected({ linkUrl: e.target.value })
                      }
                      placeholder="https://network.com/?ref=iqtools"
                      className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Alt Text
                    </label>
                    <input
                      type="text"
                      value={selectedBanner.altText ?? ''}
                      onChange={(e) =>
                        updateSelected({ altText: e.target.value })
                      }
                      placeholder="e.g., Join OGAds CPA Network"
                      className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>
                </div>
              )}

              {/* Show on Which Pages */}
              <div className="space-y-2 border-t border-stone-rule pt-3">
                <span className="block text-[11px] font-bold text-ink">
                  Show On Pages
                </span>
                <div className="grid grid-cols-2 gap-1.5">
                  {BANNER_PAGE_OPTIONS.map((page) => {
                    const checked = selectedBanner.pages.includes(page.key);
                    return (
                      <label
                        key={page.key}
                        className={`flex cursor-pointer items-center gap-1.5 border px-2 py-1 text-[11px] ${
                          checked
                            ? 'border-forest bg-sky-soft font-semibold text-forest'
                            : 'border-stone-rule bg-white text-ink-muted'
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => handleTogglePageTarget(page.key)}
                          className="h-3.5 w-3.5 accent-forest"
                        />
                        <span className="truncate">{page.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <label className="flex items-center gap-2 border-t border-stone-rule pt-3 text-xs text-ink">
                <input
                  type="checkbox"
                  checked={selectedBanner.showAdLabel}
                  onChange={(e) =>
                    updateSelected({ showAdLabel: e.target.checked })
                  }
                  className="h-4 w-4 accent-forest"
                />
                <span>Show &ldquo;Advertisement / Sponsored&rdquo; label</span>
              </label>
            </div>
          )}
        </aside>

        {/* Right Panel: Live Preview Before Saving */}
        <div className="min-w-0 flex-1 border border-stone-rule bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule bg-limestone px-4 py-2 text-xs">
            <span className="font-bold text-ink">
              Live Banner Placement Preview (Before Saving)
            </span>
            <span className="text-[11px] text-ink-muted">
              Left &amp; Right rails show on PC and hide cleanly on Mobile
            </span>
          </div>

          <ViewportPreviewFrame device={device}>
            <SiteHeader configOverride={navbarConfig} isPreview />
            <BannerSlotRenderer
              pathname={previewPage === 'home' ? '/' : `/${previewPage}`}
              bannersOverride={draftBanners}
              pageKeyOverride={previewPage}
              isPreview
              selectedBannerId={selectedBanner?.id ?? null}
              onSelectBanner={(id) => setSelectedId(id)}
            >
              {previewPage === 'home' ? (
                <DynamicHomepageRenderer
                  blocks={blocks}
                  lead={lead}
                  benchmarks={benchmarks}
                  siteConfig={siteConfig}
                  posts={posts}
                  isPreview
                />
              ) : previewPage === 'article' ? (
                <BlogArticleClient
                  previewPost={posts[0]}
                  allPostsOverride={posts}
                  isPreview
                />
              ) : (
                <SecondaryPagePreview
                  pageKey={previewPage}
                  overridesMap={pageOverrides}
                  selectedSlotKey={null}
                  lead={lead}
                  benchmarks={benchmarks}
                  onSelectSlot={() => {}}
                />
              )}
            </BannerSlotRenderer>
          </ViewportPreviewFrame>
        </div>
      </div>
    </div>
  );
}