'use client';

import { useEffect, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  FileEdit,
  GripVertical,
  ImagePlus,
  Layers,
  Monitor,
  Navigation,
  Palette,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import MaterialIcon from '@/components/MaterialIcon';
import SecondaryPagePreview from '@/components/SecondaryPagePreview';
import SiteHeader from '@/components/SiteHeader';
import ViewportPreviewFrame, {
  type PreviewDevice,
} from '@/components/ViewportPreviewFrame';
import type { BenchmarkRow, EditorialEvaluation } from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';
import {
  CATEGORY_OPTIONS,
  GOOGLE_ICON_OPTIONS,
  HEADER_BG_PRESETS,
  LAYOUT_PRESETS,
  LOCAL_LAYOUT_STORAGE_KEY,
  STYLE_THEME_PRESETS,
  cloneDefaultBlocks,
  createNewHomepageBlock,
  type BlockAlignment,
  type BlockLayoutTemplate,
  type BlockSpacing,
  type BlockStyleConfig,
  type BlockTargetCategory,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';
import { readAndCompressImageFile } from '@/lib/image-upload';
import {
  NAVBAR_MESH_PRESETS,
  cloneDefaultNavbarConfig,
  saveStoredNavbarConfig,
  type NavbarConfig,
} from '@/lib/navbar-schema';
import {
  EDITABLE_PAGES,
  loadPageOverrides,
  savePageOverrides,
  updatePageSlot,
  type EditablePageKey,
  type PageOverridesMap,
} from '@/lib/page-overrides-schema';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  type EditorialPost,
} from '@/lib/posts-schema';

interface AdminPageBuilderProps {
  token: string;
  storageMode?: 'server' | 'static';
  initialBlocks: HomepageBlock[];
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  posts?: EditorialPost[];
  navbarConfig?: NavbarConfig;
  onBlocksSaved: (blocks: HomepageBlock[]) => void;
  onPostsChange?: (posts: EditorialPost[]) => void;
  onNavbarChange?: (config: NavbarConfig) => void;
}

type InspectorTab = 'element' | 'blocks' | 'settings' | 'navbar';

type SelectedElement =
  | {
      type: 'post-text';
      key: string;
      postId: string;
      field: 'title' | 'excerpt' | 'tag' | 'author';
      label: string;
    }
  | {
      type: 'block-text';
      key: string;
      blockId: string;
      field: 'title' | 'subtitle';
      label: string;
    }
  | {
      type: 'page-slot';
      key: string;
      pageKey: string;
      slotKey: string;
      label: string;
      defaultText: string;
      defaultColor: string;
    }
  | {
      type: 'post-photo';
      key: string;
      postId: string;
      label: string;
    }
  | {
      type: 'post-icon';
      key: string;
      postId: string;
      label: string;
    }
  | {
      type: 'block-icon';
      key: string;
      blockId: string;
      label: string;
    };

const QUICK_COLORS = [
  { name: 'Sky Blue', value: '#3898EC' },
  { name: 'Man City', value: '#6CABDD' },
  { name: 'Deep Navy', value: '#1D5F8A' },
  { name: 'Dark Ink', value: '#0F172A' },
  { name: 'Slate', value: '#475569' },
  { name: 'White', value: '#FFFFFF' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Amber', value: '#F59E0B' },
  { name: 'Coral', value: '#EF4444' },
];

const EXPANDED_ICONS = [
  ...GOOGLE_ICON_OPTIONS,
  { name: 'psychology', label: 'AI Brain' },
  { name: 'savings', label: 'Savings' },
  { name: 'speed', label: 'Speed' },
  { name: 'shield', label: 'Security' },
  { name: 'terminal', label: 'Code' },
  { name: 'hub', label: 'Network' },
  { name: 'star', label: 'Star' },
  { name: 'schedule', label: 'Latest' },
];

function toColorPickerHex(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`;
  }
  return fallback;
}

export default function AdminPageBuilder({
  token,
  storageMode = 'server',
  initialBlocks,
  lead,
  benchmarks,
  siteConfig,
  posts = DEFAULT_EDITORIAL_POSTS,
  navbarConfig,
  onBlocksSaved,
  onPostsChange,
  onNavbarChange,
}: AdminPageBuilderProps) {
  const photoUploadRef = useRef<HTMLInputElement | null>(null);

  const [activePage, setActivePage] = useState<EditablePageKey>('home');
  const [pageOverrides, setPageOverrides] = useState<PageOverridesMap>({});
  const [blocks, setBlocks] = useState<HomepageBlock[]>(initialBlocks);
  const [localNavbar, setLocalNavbar] = useState<NavbarConfig>(
    () => navbarConfig ?? cloneDefaultNavbarConfig()
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBlocks[0]?.id ?? null
  );
  const [selectedElement, setSelectedElement] =
    useState<SelectedElement | null>(null);
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('blocks');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPageOverrides(loadPageOverrides());
  }, []);

  const activeNavbar = navbarConfig ?? localNavbar;
  const selectedBlock =
    blocks.find((b) => b.id === selectedBlockId) ?? blocks[0] ?? null;

  function updateNavbar(updater: (prev: NavbarConfig) => NavbarConfig) {
    const next = updater(activeNavbar);
    setLocalNavbar(next);
    onNavbarChange?.(next);
    saveStoredNavbarConfig(next);
    setStatusMessage(null);
  }

  function updatePostsLive(updater: (prev: EditorialPost[]) => EditorialPost[]) {
    const next = updater(posts);
    onPostsChange?.(next);
    try {
      window.localStorage.setItem(LOCAL_POSTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }

  function updatePageSlotLive(
    pageKey: string,
    slotKey: string,
    patch: { text?: string; color?: string }
  ) {
    setPageOverrides((prev) => {
      const next = updatePageSlot(prev, pageKey, slotKey, patch);
      savePageOverrides(next);
      return next;
    });
    setStatusMessage(null);
  }

  function openElementInspector(el: SelectedElement) {
    setSelectedElement(el);
    setUploadError(null);
    setInspectorOpen(true);
    setInspectorTab('element');
  }

  function selectBlock(id: string, switchToSettings = false) {
    setSelectedBlockId(id);
    if (switchToSettings) {
      setInspectorOpen(true);
      setInspectorTab('settings');
    }
  }

  function updateBlock(
    id: string,
    updater: (block: HomepageBlock) => HomepageBlock
  ) {
    setBlocks((prev) => prev.map((b) => (b.id === id ? updater(b) : b)));
    setStatusMessage(null);
    setErrorMessage(null);
  }

  function updateBlockStyles(id: string, patch: Partial<BlockStyleConfig>) {
    updateBlock(id, (block) => ({
      ...block,
      styles: { ...block.styles, ...patch },
    }));
  }

  async function handlePanelPhotoUpload(
    event: React.ChangeEvent<HTMLInputElement>,
    postId: string
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setUploadError(null);
    try {
      const dataUrl = await readAndCompressImageFile(file);
      updatePostsLive((prev) =>
        prev.map((p) => (p.id === postId ? { ...p, imageUrl: dataUrl } : p))
      );
      setStatusMessage('Photo uploaded and applied! Click Publish to save.');
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload photo.'
      );
    } finally {
      setUploadBusy(false);
      if (photoUploadRef.current) photoUploadRef.current.value = '';
    }
  }

  function handleAddBlock(layout: BlockLayoutTemplate) {
    const defaultCategory: BlockTargetCategory =
      layout === 'three-column-grid'
        ? 'Best Hosting in 2027'
        : layout === 'category-spotlight'
          ? 'Make Money & CPA Networks'
          : layout === 'top-stories-hero'
            ? 'Latest 2027 Guides'
            : 'All';

    const created = createNewHomepageBlock(layout, defaultCategory);
    setBlocks((prev) => [...prev, created]);
    setActivePage('home');
    selectBlock(created.id, true);
    setShowAddMenu(false);
    setStatusMessage(`Added "${created.title}". Click Publish Layout to push live.`);
  }

  function handleDuplicateBlock(block: HomepageBlock) {
    const copy: HomepageBlock = {
      ...block,
      id: `block-${Math.random().toString(36).slice(2, 7)}`,
      title: `${block.title} (Copy)`,
      anchor: undefined,
      styles: { ...block.styles },
    };
    const index = blocks.findIndex((b) => b.id === block.id);
    const next = [...blocks];
    next.splice(index + 1, 0, copy);
    setBlocks(next);
    selectBlock(copy.id, false);
  }

  function handleDeleteBlock(id: string) {
    if (blocks.length <= 1) {
      setErrorMessage('Keep at least one block on the homepage.');
      return;
    }
    const next = blocks.filter((b) => b.id !== id);
    setBlocks(next);
    if (selectedBlockId === id) {
      setSelectedBlockId(next[0]?.id ?? null);
    }
  }

  function handleMoveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBlocks(next);
  }

  function handleDropOnBlock(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const fromIndex = blocks.findIndex((b) => b.id === draggedId);
    const toIndex = blocks.findIndex((b) => b.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    const next = [...blocks];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setBlocks(next);
    setDraggedId(null);
  }

  async function handlePublishLayout() {
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      saveStoredNavbarConfig(activeNavbar);
      savePageOverrides(pageOverrides);

      try {
        window.localStorage.setItem(
          LOCAL_LAYOUT_STORAGE_KEY,
          JSON.stringify(blocks)
        );
        window.localStorage.setItem(
          LOCAL_POSTS_STORAGE_KEY,
          JSON.stringify(posts)
        );
      } catch {
        // Ignore storage quota errors
      }

      if (storageMode === 'static') {
        onBlocksSaved(blocks);
        setStatusMessage(
          'Published! All page texts, colors, uploaded photos, navbar, and layout blocks are saved live.'
        );
        return;
      }

      const res = await fetch('/api/admin/layout', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ blocks }),
      });
      const data = (await res.json()) as {
        blocks?: HomepageBlock[];
        error?: string;
      };
      if (!res.ok || !data.blocks) {
        setErrorMessage(data.error || 'Failed to save homepage layout.');
        return;
      }

      setBlocks(data.blocks);
      onBlocksSaved(data.blocks);
      setStatusMessage('Published live across all IQTools pages!');
    } catch {
      setErrorMessage('Network error while publishing.');
    } finally {
      setSaving(false);
    }
  }

  async function handleResetLayout() {
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      const defaultNav = cloneDefaultNavbarConfig();
      setLocalNavbar(defaultNav);
      onNavbarChange?.(defaultNav);
      saveStoredNavbarConfig(defaultNav);
      setPageOverrides({});
      savePageOverrides({});

      if (storageMode === 'static') {
        const defaults = cloneDefaultBlocks();
        try {
          window.localStorage.removeItem(LOCAL_LAYOUT_STORAGE_KEY);
        } catch {
          // Ignore
        }
        setBlocks(defaults);
        setSelectedBlockId(defaults[0]?.id ?? null);
        setSelectedElement(null);
        onBlocksSaved(defaults);
        setStatusMessage('Restored default IQTools pages, layout & navbar.');
        return;
      }

      const res = await fetch('/api/admin/layout', {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = (await res.json()) as {
        blocks?: HomepageBlock[];
        error?: string;
      };
      if (res.ok && data.blocks) {
        setBlocks(data.blocks);
        setSelectedBlockId(data.blocks[0]?.id ?? null);
        setSelectedElement(null);
        onBlocksSaved(data.blocks);
        setStatusMessage('Restored default IQTools pages, layout & navbar.');
      }
    } catch {
      setErrorMessage('Network error while resetting.');
    } finally {
      setSaving(false);
    }
  }

  // Render Left Panel Content for Clicked Element (Text + Color / Photo Upload / Icon + Color)
  const renderElementEditor = () => {
    if (!selectedElement) {
      return (
        <div className="space-y-2 p-5 text-center text-xs text-ink-muted">
          <FileEdit className="mx-auto h-6 w-6 text-sky-border" />
          <p className="font-semibold text-ink">No element selected yet</p>
          <p>
            Click any <strong>text</strong>, <strong>photo</strong>, or{' '}
            <strong>icon</strong> on the preview canvas to edit its text, color,
            or upload a new image here.
          </p>
        </div>
      );
    }

    if (selectedElement.type === 'post-text') {
      const post = posts.find((p) => p.id === selectedElement.postId);
      if (!post) return null;
      const colorField =
        selectedElement.field === 'title'
          ? 'titleColor'
          : selectedElement.field === 'excerpt'
            ? 'excerptColor'
            : selectedElement.field === 'author'
              ? 'authorColor'
              : 'iconColor';
      const currentColor =
        post[colorField] ||
        (selectedElement.field === 'title'
          ? '#0F172A'
          : selectedElement.field === 'tag'
            ? '#3898EC'
            : '#475569');

      return (
        <div className="space-y-4 p-4">
          <div className="flex items-center gap-2 border-b border-stone-rule pb-2.5">
            <Type className="h-4 w-4 text-forest" />
            <span className="text-xs font-bold text-ink">
              Edit {selectedElement.label}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Replace Text
            </label>
            <textarea
              rows={selectedElement.field === 'excerpt' ? 4 : 3}
              value={post[selectedElement.field]}
              onChange={(e) => {
                const nextVal =
                  selectedElement.field === 'tag'
                    ? e.target.value.toUpperCase()
                    : e.target.value;
                updatePostsLive((prev) =>
                  prev.map((p) =>
                    p.id === post.id
                      ? { ...p, [selectedElement.field]: nextVal }
                      : p
                  )
                );
              }}
              className="w-full resize-y border border-stone-rule bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div className="space-y-2 border-t border-stone-rule pt-3">
            <label className="block text-[11px] font-bold text-ink">
              Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={toColorPickerHex(currentColor, '#0F172A')}
                onChange={(e) =>
                  updatePostsLive((prev) =>
                    prev.map((p) =>
                      p.id === post.id ? { ...p, [colorField]: e.target.value } : p
                    )
                  )
                }
                className="h-8 w-10 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) =>
                  updatePostsLive((prev) =>
                    prev.map((p) =>
                      p.id === post.id ? { ...p, [colorField]: e.target.value } : p
                    )
                  )
                }
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() =>
                    updatePostsLive((prev) =>
                      prev.map((p) =>
                        p.id === post.id
                          ? { ...p, [colorField]: swatch.value }
                          : p
                      )
                    )
                  }
                  className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-medium text-ink hover:border-forest"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (selectedElement.type === 'block-text') {
      const block = blocks.find((b) => b.id === selectedElement.blockId);
      if (!block) return null;
      const colorKey =
        selectedElement.field === 'title' ? 'titleColor' : 'bodyColor';
      const currentColor = block.styles[colorKey];

      return (
        <div className="space-y-4 p-4">
          <div className="flex items-center gap-2 border-b border-stone-rule pb-2.5">
            <Type className="h-4 w-4 text-forest" />
            <span className="text-xs font-bold text-ink">
              Edit {selectedElement.label}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Replace Text
            </label>
            <textarea
              rows={3}
              value={block[selectedElement.field]}
              onChange={(e) =>
                updateBlock(block.id, (b) => ({
                  ...b,
                  [selectedElement.field]: e.target.value,
                }))
              }
              className="w-full resize-y border border-stone-rule bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div className="space-y-2 border-t border-stone-rule pt-3">
            <label className="block text-[11px] font-bold text-ink">
              Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={toColorPickerHex(currentColor, '#0F172A')}
                onChange={(e) =>
                  updateBlockStyles(block.id, { [colorKey]: e.target.value })
                }
                className="h-8 w-10 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) =>
                  updateBlockStyles(block.id, { [colorKey]: e.target.value })
                }
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() =>
                    updateBlockStyles(block.id, { [colorKey]: swatch.value })
                  }
                  className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-medium text-ink hover:border-forest"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (selectedElement.type === 'page-slot') {
      const slot =
        pageOverrides[selectedElement.pageKey]?.[selectedElement.slotKey];
      const currentText = slot?.text ?? selectedElement.defaultText;
      const currentColor = slot?.color ?? selectedElement.defaultColor;

      return (
        <div className="space-y-4 p-4">
          <div className="flex items-center justify-between border-b border-stone-rule pb-2.5">
            <div className="flex items-center gap-2">
              <Type className="h-4 w-4 text-forest" />
              <span className="text-xs font-bold text-ink">
                {selectedElement.label}
              </span>
            </div>
            <span className="font-mono text-[10px] uppercase text-forest">
              /{selectedElement.pageKey}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Replace Text
            </label>
            <textarea
              rows={4}
              value={currentText}
              onChange={(e) =>
                updatePageSlotLive(
                  selectedElement.pageKey,
                  selectedElement.slotKey,
                  { text: e.target.value }
                )
              }
              className="w-full resize-y border border-stone-rule bg-white px-3 py-2 text-xs text-ink"
            />
          </div>

          <div className="space-y-2 border-t border-stone-rule pt-3">
            <label className="block text-[11px] font-bold text-ink">
              Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={toColorPickerHex(currentColor, '#0F172A')}
                onChange={(e) =>
                  updatePageSlotLive(
                    selectedElement.pageKey,
                    selectedElement.slotKey,
                    { color: e.target.value }
                  )
                }
                className="h-8 w-10 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) =>
                  updatePageSlotLive(
                    selectedElement.pageKey,
                    selectedElement.slotKey,
                    { color: e.target.value }
                  )
                }
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 pt-1">
              {QUICK_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  onClick={() =>
                    updatePageSlotLive(
                      selectedElement.pageKey,
                      selectedElement.slotKey,
                      { color: swatch.value }
                    )
                  }
                  className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-medium text-ink hover:border-forest"
                >
                  <span
                    className="h-2.5 w-2.5 rounded-full border border-slate-300"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.name}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      );
    }

    if (selectedElement.type === 'post-photo') {
      const post = posts.find((p) => p.id === selectedElement.postId);
      if (!post) return null;

      return (
        <div className="space-y-4 p-4">
          <div className="flex items-center gap-2 border-b border-stone-rule pb-2.5">
            <ImagePlus className="h-4 w-4 text-forest" />
            <span className="text-xs font-bold text-ink">
              Replace Photo
            </span>
          </div>

          <div className="overflow-hidden border border-stone-rule bg-limestone">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="h-36 w-full object-cover"
            />
          </div>

          <div>
            <input
              ref={photoUploadRef}
              type="file"
              accept="image/*"
              onChange={(e) => handlePanelPhotoUpload(e, post.id)}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadBusy}
              onClick={() => photoUploadRef.current?.click()}
              className="flex w-full items-center justify-center gap-2 border-2 border-dashed border-sky-border bg-sky-soft/60 px-3 py-3 text-xs font-bold text-forest transition-colors hover:bg-sky-soft disabled:opacity-60"
            >
              <Upload className="h-4 w-4" aria-hidden="true" />
              <span>
                {uploadBusy ? 'Uploading...' : 'Upload Photo from Your Device'}
              </span>
            </button>
          </div>

          {uploadError && (
            <p className="text-xs font-medium text-red-600">{uploadError}</p>
          )}

          <div className="space-y-1.5 border-t border-stone-rule pt-3">
            <label className="block text-[11px] font-bold text-ink">
              Or Paste Image URL
            </label>
            <input
              type="url"
              value={post.imageUrl.startsWith('data:image/') ? '' : post.imageUrl}
              onChange={(e) =>
                updatePostsLive((prev) =>
                  prev.map((p) =>
                    p.id === post.id ? { ...p, imageUrl: e.target.value } : p
                  )
                )
              }
              placeholder="https://example.com/photo.jpg"
              className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-[11px] text-ink"
            />
          </div>
        </div>
      );
    }

    // Icon & Color Editor (Post Icon or Block Icon)
    const isPostIcon = selectedElement.type === 'post-icon';
    const post = isPostIcon
      ? posts.find((p) => p.id === selectedElement.postId)
      : null;
    const block = !isPostIcon
      ? blocks.find((b) => b.id === selectedElement.blockId)
      : null;

    const currentIcon = isPostIcon
      ? post?.icon || 'smart_toy'
      : block?.icon || 'auto_awesome';
    const currentColor = isPostIcon
      ? post?.iconColor || '#3898EC'
      : block?.styles.accentColor || '#3898EC';

    const applyIconAndColor = (icon: string, color: string) => {
      if (isPostIcon && post) {
        updatePostsLive((prev) =>
          prev.map((p) =>
            p.id === post.id ? { ...p, icon, iconColor: color } : p
          )
        );
      } else if (block) {
        updateBlock(block.id, (b) => ({
          ...b,
          icon,
          styles: { ...b.styles, accentColor: color },
        }));
      }
    };

    return (
      <div className="space-y-4 p-4">
        <div className="flex items-center gap-2 border-b border-stone-rule pb-2.5">
          <MaterialIcon
            name={currentIcon}
            size={18}
            style={{ color: currentColor }}
          />
          <span className="text-xs font-bold text-ink">
            Edit Icon &amp; Color — {selectedElement.label}
          </span>
        </div>

        <div className="space-y-2">
          <label className="block text-[11px] font-bold text-ink">
            Icon Color
          </label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={toColorPickerHex(currentColor, '#3898EC')}
              onChange={(e) => applyIconAndColor(currentIcon, e.target.value)}
              className="h-8 w-10 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
            />
            <input
              type="text"
              value={currentColor}
              onChange={(e) => applyIconAndColor(currentIcon, e.target.value)}
              className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
            />
          </div>
          <div className="flex flex-wrap gap-1">
            {QUICK_COLORS.map((swatch) => (
              <button
                key={swatch.value}
                type="button"
                onClick={() => applyIconAndColor(currentIcon, swatch.value)}
                className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-0.5 text-[10px] font-medium text-ink hover:border-forest"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full border border-slate-300"
                  style={{ backgroundColor: swatch.value }}
                />
                <span>{swatch.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1.5 border-t border-stone-rule pt-3">
          <span className="block text-[11px] font-bold text-ink">
            Choose Google Icon
          </span>
          <div className="grid grid-cols-4 gap-1">
            {EXPANDED_ICONS.map((item) => {
              const active = currentIcon === item.name;
              return (
                <button
                  key={item.name}
                  type="button"
                  onClick={() => applyIconAndColor(item.name, currentColor)}
                  className={`flex flex-col items-center gap-0.5 border p-1.5 text-center ${
                    active
                      ? 'border-forest bg-sky-soft text-forest'
                      : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                  }`}
                >
                  <MaterialIcon
                    name={item.name}
                    size={17}
                    style={active ? { color: currentColor } : undefined}
                  />
                  <span className="w-full truncate text-[9px] font-medium">
                    {item.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-4">
      {/* Top Builder Bar with All-Pages Selector + PC/Tablet/Mobile Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectorOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-limestone px-3 py-1.5 text-xs font-semibold text-ink hover:border-forest hover:text-forest"
          >
            {inspectorOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{inspectorOpen ? 'Hide Panel' : 'Show Panel'}</span>
          </button>

          {/* All Pages Selector */}
          <div className="flex items-center gap-1.5 border border-sky-border bg-sky-soft/60 px-2.5 py-1">
            <span className="text-[11px] font-bold text-forest">Page:</span>
            <select
              aria-label="Select page to edit"
              value={activePage}
              onChange={(e) => {
                const nextPage = e.target.value as EditablePageKey;
                setActivePage(nextPage);
                setSelectedElement(null);
                if (nextPage !== 'home') {
                  setInspectorTab('element');
                }
              }}
              className="bg-transparent text-xs font-bold text-ink focus:outline-none"
            >
              {EDITABLE_PAGES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label} ({p.path})
                </option>
              ))}
            </select>
          </div>

          {activePage === 'home' && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setShowAddMenu((prev) => !prev)}
                className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-hover"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Section</span>
              </button>

              {showAddMenu && (
                <div className="absolute left-0 top-full z-40 mt-2 max-h-[70vh] w-80 overflow-y-auto border border-stone-rule bg-white p-2 shadow-xl">
                  <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                    Choose Organized Layout Preset
                  </div>
                  <div className="mt-1 space-y-1">
                    {LAYOUT_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => handleAddBlock(preset.id)}
                        className="flex w-full flex-col items-start gap-0.5 px-2.5 py-2 text-left hover:bg-sky-soft"
                      >
                        <div className="flex w-full items-center justify-between text-xs font-semibold text-ink">
                          <span>{preset.name}</span>
                          <span className="rounded bg-sky-soft px-1.5 py-0.5 font-mono text-[10px] text-forest">
                            {preset.badge}
                          </span>
                        </div>
                        <span className="text-[11px] leading-snug text-ink-muted">
                          {preset.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowJson((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 border px-2.5 py-1.5 text-xs font-semibold ${
              showJson
                ? 'border-ink bg-ink text-white'
                : 'border-stone-rule bg-white text-ink hover:border-forest'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleResetLayout}
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-ink-muted hover:border-ink hover:text-ink disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>

        {/* True PC / Tablet / Mobile Switcher + Publish */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview screen size"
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
                  className={`flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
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

          <button
            type="button"
            disabled={saving}
            onClick={handlePublishLayout}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {errorMessage && (
        <div role="alert" className="border border-ink bg-limestone px-4 py-2.5 text-xs font-medium text-ink">
          {errorMessage}
        </div>
      )}

      {statusMessage && (
        <div className="flex items-center gap-2 border border-forest bg-sky-soft px-4 py-2.5 text-xs font-semibold text-forest">
          <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      {showJson && (
        <div className="border border-stone-rule bg-[#0F172A] p-4 text-xs text-slate-200">
          <div className="mb-2 flex items-center justify-between">
            <span className="font-mono font-semibold text-sky-light">
              IQTools Full Visual Schema (Navbar + Blocks + Page Overrides)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  JSON.stringify(
                    { navbar: activeNavbar, blocks, pageOverrides },
                    null,
                    2
                  )
                );
                setStatusMessage('Copied full schema JSON to clipboard.');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy JSON</span>
            </button>
          </div>
          <pre className="max-h-56 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(
              { navbar: activeNavbar, blocks, pageOverrides },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {/* Workspace Split: Left Inspector + Live Multi-Page Device Preview */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {inspectorOpen && (
          <aside className="w-full shrink-0 border border-stone-rule bg-white lg:w-[360px]">
            {/* 4 Clean Inspector Tabs: Element | Sections | Block | Navbar */}
            <div className="grid grid-cols-4 border-b border-stone-rule bg-limestone">
              <button
                type="button"
                onClick={() => setInspectorTab('element')}
                className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${
                  inspectorTab === 'element'
                    ? 'border-b-2 border-forest bg-white text-forest'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <FileEdit className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('blocks')}
                className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${
                  inspectorTab === 'blocks'
                    ? 'border-b-2 border-forest bg-white text-forest'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Layers className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Blocks</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('settings')}
                className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${
                  inspectorTab === 'settings'
                    ? 'border-b-2 border-forest bg-white text-forest'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Palette className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Style</span>
              </button>
              <button
                type="button"
                onClick={() => setInspectorTab('navbar')}
                className={`flex items-center justify-center gap-1 py-2.5 text-[11px] font-bold transition-colors ${
                  inspectorTab === 'navbar'
                    ? 'border-b-2 border-forest bg-white text-forest'
                    : 'text-ink-muted hover:text-ink'
                }`}
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Navbar</span>
              </button>
            </div>

            {inspectorTab === 'element' && (
              <div className="max-h-[76vh] overflow-y-auto">
                {renderElementEditor()}
              </div>
            )}

            {inspectorTab === 'blocks' && (
              <div className="max-h-[76vh] divide-y divide-stone-rule overflow-y-auto">
                {blocks.map((block, index) => {
                  const isSelected = selectedBlock?.id === block.id;
                  return (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={() => setDraggedId(block.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnBlock(block.id)}
                      onDragEnd={() => setDraggedId(null)}
                      onClick={() => {
                        setActivePage('home');
                        selectBlock(block.id, false);
                      }}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                        isSelected
                          ? 'bg-sky-soft/90'
                          : 'bg-white hover:bg-limestone/60'
                      } ${!block.visible ? 'opacity-50' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <GripVertical className="h-4 w-4 shrink-0 cursor-grab text-ink-muted" />
                        <MaterialIcon
                          name={block.icon}
                          size={16}
                          className="shrink-0 text-forest"
                        />
                        <div className="min-w-0">
                          <div className="truncate text-xs font-semibold text-ink">
                            {block.title}
                          </div>
                          <div className="truncate font-mono text-[10px] text-ink-muted">
                            {block.layout}
                          </div>
                        </div>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-0.5"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActivePage('home');
                            selectBlock(block.id, true);
                          }}
                          className="border border-stone-rule bg-white px-1.5 py-0.5 text-[10px] font-semibold text-forest hover:border-forest"
                        >
                          Style
                        </button>
                        <button
                          type="button"
                          aria-label="Move up"
                          disabled={index === 0}
                          onClick={() => handleMoveBlock(index, -1)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          disabled={index === blocks.length - 1}
                          onClick={() => handleMoveBlock(index, 1)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={block.visible ? 'Hide' : 'Show'}
                          onClick={() =>
                            updateBlock(block.id, (b) => ({
                              ...b,
                              visible: !b.visible,
                            }))
                          }
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          {block.visible ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Duplicate"
                          onClick={() => handleDuplicateBlock(block)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          <Copy className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          onClick={() => handleDeleteBlock(block.id)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            {inspectorTab === 'settings' && selectedBlock && (
              <div className="max-h-[76vh] space-y-4 overflow-y-auto p-4">
                <div className="space-y-1.5">
                  <label htmlFor="pb-layout" className="block text-xs font-bold text-ink">
                    Layout Template
                  </label>
                  <select
                    id="pb-layout"
                    value={selectedBlock.layout}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, (b) => ({
                        ...b,
                        layout: e.target.value as BlockLayoutTemplate,
                      }))
                    }
                    className="w-full border border-stone-rule bg-white px-2.5 py-2 text-xs font-medium text-ink"
                  >
                    {LAYOUT_PRESETS.map((preset) => (
                      <option key={preset.id} value={preset.id}>
                        {preset.name} ({preset.badge})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <div className="space-y-1">
                    <label htmlFor="pb-title" className="block text-xs font-bold text-ink">
                      Section Title
                    </label>
                    <input
                      id="pb-title"
                      type="text"
                      value={selectedBlock.title}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, (b) => ({
                          ...b,
                          title: e.target.value,
                        }))
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="pb-subtitle" className="block text-xs font-bold text-ink">
                      Subtitle / Secondary Heading
                    </label>
                    <input
                      id="pb-subtitle"
                      type="text"
                      value={selectedBlock.subtitle}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, (b) => ({
                          ...b,
                          subtitle: e.target.value,
                        }))
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label htmlFor="pb-category" className="block text-xs font-bold text-ink">
                      Category Feed
                    </label>
                    <select
                      id="pb-category"
                      value={selectedBlock.category}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, (b) => ({
                          ...b,
                          category: e.target.value as BlockTargetCategory,
                        }))
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                    >
                      {CATEGORY_OPTIONS.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 border-t border-stone-rule pt-3">
                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-ink">
                      Alignment
                    </span>
                    <div className="grid grid-cols-3 border border-stone-rule">
                      {(['left', 'center', 'split'] as BlockAlignment[]).map(
                        (align) => (
                          <button
                            key={align}
                            type="button"
                            onClick={() =>
                              updateBlock(selectedBlock.id, (b) => ({
                                ...b,
                                alignment: align,
                              }))
                            }
                            className={`py-1 text-[10px] font-semibold capitalize ${
                              selectedBlock.alignment === align
                                ? 'bg-forest text-white'
                                : 'bg-white text-ink-muted hover:text-ink'
                            }`}
                          >
                            {align}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <span className="block text-[11px] font-bold text-ink">
                      Spacing
                    </span>
                    <div className="grid grid-cols-3 border border-stone-rule">
                      {(['compact', 'standard', 'spacious'] as BlockSpacing[]).map(
                        (space) => (
                          <button
                            key={space}
                            type="button"
                            onClick={() =>
                              updateBlock(selectedBlock.id, (b) => ({
                                ...b,
                                spacing: space,
                              }))
                            }
                            className={`py-1 text-[10px] font-semibold capitalize ${
                              selectedBlock.spacing === space
                                ? 'bg-forest text-white'
                                : 'bg-white text-ink-muted hover:text-ink'
                            }`}
                          >
                            {space}
                          </button>
                        )
                      )}
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <span className="block text-xs font-bold text-ink">
                    Color Presets
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {STYLE_THEME_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          updateBlockStyles(selectedBlock.id, preset.styles)
                        }
                        className="border border-stone-rule bg-limestone px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest hover:bg-sky-soft"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1">
                    {HEADER_BG_PRESETS.map((bg) => (
                      <button
                        key={bg.label}
                        type="button"
                        onClick={() =>
                          updateBlockStyles(selectedBlock.id, {
                            headerBg: bg.value,
                            titleColor:
                              bg.value === 'transparent' ||
                              bg.value === '#EAF5FC'
                                ? '#0F172A'
                                : '#FFFFFF',
                          })
                        }
                        className="border border-stone-rule bg-white px-2 py-0.5 text-[10px] text-ink-muted hover:border-forest hover:text-ink"
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'accentColor', label: 'Line & Accent', fallback: '#3898EC' },
                        { key: 'containerBg', label: 'Section BG', fallback: '#FFFFFF' },
                        { key: 'titleColor', label: 'Title Color', fallback: '#0F172A' },
                        { key: 'bodyColor', label: 'Body Text', fallback: '#475569' },
                      ] as const
                    ).map((field) => (
                      <div key={field.key} className="space-y-1">
                        <label className="block text-[10px] font-semibold text-ink">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="color"
                            aria-label={field.label}
                            value={toColorPickerHex(
                              selectedBlock.styles[field.key],
                              field.fallback
                            )}
                            onChange={(e) =>
                              updateBlockStyles(selectedBlock.id, {
                                [field.key]: e.target.value,
                              })
                            }
                            className="h-7 w-7 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
                          />
                          <input
                            type="text"
                            value={selectedBlock.styles[field.key]}
                            onChange={(e) =>
                              updateBlockStyles(selectedBlock.id, {
                                [field.key]: e.target.value,
                              })
                            }
                            className="w-full border border-stone-rule bg-white px-1.5 py-1 font-mono text-[10px] text-ink"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Navbar Tab (Topic Sub-Bar cleanly removed) */}
            {inspectorTab === 'navbar' && (
              <div className="max-h-[76vh] space-y-4 overflow-y-auto p-4">
                <div className="grid grid-cols-3 gap-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Badge
                    </label>
                    <input
                      type="text"
                      maxLength={4}
                      value={activeNavbar.brandBadge}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          brandBadge: e.target.value,
                        }))
                      }
                      className="w-full border border-stone-rule px-2 py-1.5 text-xs font-bold text-ink"
                    />
                  </div>
                  <div className="col-span-2 space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Brand Title
                    </label>
                    <input
                      type="text"
                      value={activeNavbar.brandName}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          brandName: e.target.value,
                        }))
                      }
                      className="w-full border border-stone-rule px-2.5 py-1.5 text-xs font-semibold text-ink"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 border-t border-stone-rule pt-3">
                  <label className="block text-[11px] font-bold text-ink">
                    Glass CTA Button Label
                  </label>
                  <input
                    type="text"
                    value={activeNavbar.ctaLabel}
                    onChange={(e) =>
                      updateNavbar((n) => ({ ...n, ctaLabel: e.target.value }))
                    }
                    className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                  />
                </div>

                <div className="space-y-2 border-t border-stone-rule pt-3">
                  <span className="block text-[11px] font-bold text-ink">
                    Animated Fluid Mesh Colors
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {NAVBAR_MESH_PRESETS.map((preset) => (
                      <button
                        key={preset.name}
                        type="button"
                        onClick={() =>
                          updateNavbar((n) => ({
                            ...n,
                            meshStart: preset.meshStart,
                            meshMid: preset.meshMid,
                            meshLight: preset.meshLight,
                          }))
                        }
                        className="border border-stone-rule bg-limestone px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest hover:bg-sky-soft"
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {(
                      [
                        { key: 'meshStart', label: 'Deep Sky' },
                        { key: 'meshMid', label: 'Kit Blue' },
                        { key: 'meshLight', label: 'Ice Glow' },
                      ] as const
                    ).map((c) => (
                      <div key={c.key} className="space-y-1">
                        <label className="block text-[10px] font-semibold text-ink-muted">
                          {c.label}
                        </label>
                        <input
                          type="color"
                          value={toColorPickerHex(activeNavbar[c.key], '#3898EC')}
                          onChange={(e) =>
                            updateNavbar((n) => ({
                              ...n,
                              [c.key]: e.target.value,
                            }))
                          }
                          className="h-7 w-full cursor-pointer border border-stone-rule bg-white p-0.5"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-2 border-t border-stone-rule pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-ink">
                      Primary Menu Links
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateNavbar((n) => ({
                          ...n,
                          primaryLinks: [
                            ...n.primaryLinks,
                            {
                              id: `nav-${Math.random().toString(36).slice(2, 6)}`,
                              label: 'New Link',
                              href: '/benchmarks',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-forest hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Link</span>
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {activeNavbar.primaryLinks.map((link) => (
                      <div key={link.id} className="flex items-center gap-1.5">
                        <input
                          type="text"
                          value={link.label}
                          onChange={(e) =>
                            updateNavbar((n) => ({
                              ...n,
                              primaryLinks: n.primaryLinks.map((l) =>
                                l.id === link.id
                                  ? { ...l, label: e.target.value }
                                  : l
                              ),
                            }))
                          }
                          className="w-1/2 border border-stone-rule px-2 py-1 text-[11px] text-ink"
                        />
                        <input
                          type="text"
                          value={link.href}
                          onChange={(e) =>
                            updateNavbar((n) => ({
                              ...n,
                              primaryLinks: n.primaryLinks.map((l) =>
                                l.id === link.id
                                  ? { ...l, href: e.target.value }
                                  : l
                              ),
                            }))
                          }
                          className="w-1/2 border border-stone-rule px-2 py-1 font-mono text-[10px] text-ink-muted"
                        />
                        <button
                          type="button"
                          aria-label="Remove nav link"
                          onClick={() =>
                            updateNavbar((n) => ({
                              ...n,
                              primaryLinks: n.primaryLinks.filter(
                                (l) => l.id !== link.id
                              ),
                            }))
                          }
                          className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Right Canvas: Device-Accurate Navbar + Active Page Preview */}
        <div className="min-w-0 flex-1 border border-stone-rule bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule bg-white px-4 py-2">
            <span className="text-[11px] text-ink-muted">
              <strong className="text-ink">Click to Edit:</strong> Click any{' '}
              <strong>text</strong>, <strong>photo</strong>, or{' '}
              <strong>icon</strong> on the page to replace it &amp; change colors
              in the left <strong>Edit</strong> panel.
            </span>
          </div>

          <div className="max-h-[82vh] overflow-y-auto">
            <ViewportPreviewFrame device={device}>
              <SiteHeader
                configOverride={activeNavbar}
                isPreview
                isNavbarSelected={inspectorTab === 'navbar'}
                onEditNavbar={() => {
                  setInspectorOpen(true);
                  setInspectorTab('navbar');
                }}
              />

              {activePage === 'home' ? (
                <DynamicHomepageRenderer
                  blocks={blocks}
                  lead={lead}
                  benchmarks={benchmarks}
                  siteConfig={siteConfig}
                  posts={posts}
                  isPreview
                  selectedBlockId={
                    inspectorTab === 'navbar'
                      ? null
                      : (selectedBlock?.id ?? null)
                  }
                  selectedElementKey={selectedElement?.key ?? null}
                  onSelectBlock={(id) => selectBlock(id, false)}
                  onSelectPostPhoto={(post) =>
                    openElementInspector({
                      type: 'post-photo',
                      key: `post-photo:${post.id}`,
                      postId: post.id,
                      label: post.title.slice(0, 32),
                    })
                  }
                  onSelectPostText={(payload) =>
                    openElementInspector({
                      type: 'post-text',
                      key: `post-text:${payload.postId}:${payload.field}`,
                      postId: payload.postId,
                      field: payload.field,
                      label: payload.label,
                    })
                  }
                  onSelectPostIcon={(post) =>
                    openElementInspector({
                      type: 'post-icon',
                      key: `post-icon:${post.id}`,
                      postId: post.id,
                      label: post.tag,
                    })
                  }
                  onSelectBlockText={(payload) =>
                    openElementInspector({
                      type: 'block-text',
                      key: `block-text:${payload.blockId}:${payload.field}`,
                      blockId: payload.blockId,
                      field: payload.field,
                      label: payload.label,
                    })
                  }
                  onSelectBlockIcon={(block) =>
                    openElementInspector({
                      type: 'block-icon',
                      key: `block-icon:${block.id}`,
                      blockId: block.id,
                      label: block.title,
                    })
                  }
                />
              ) : (
                <SecondaryPagePreview
                  pageKey={activePage}
                  overridesMap={pageOverrides}
                  selectedSlotKey={selectedElement?.key ?? null}
                  lead={lead}
                  benchmarks={benchmarks}
                  onSelectSlot={(info) =>
                    openElementInspector({
                      type: 'page-slot',
                      key: `page-slot:${info.pageKey}:${info.slotKey}`,
                      pageKey: info.pageKey,
                      slotKey: info.slotKey,
                      label: info.label,
                      defaultText: info.text,
                      defaultColor: info.color,
                    })
                  }
                />
              )}
            </ViewportPreviewFrame>
          </div>
        </div>
      </div>
    </div>
  );
}