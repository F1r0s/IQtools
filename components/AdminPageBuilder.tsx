'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  FileText,
  Check,
  ChevronRight,
  Code2,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
  ImagePlus,
  Maximize2,
  Minimize2,
  Monitor,
  MoreVertical,
  Navigation,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
  Type,
  Undo2,
  Upload,
} from 'lucide-react';
import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import {
  RecipeBlueprintPicker,
  SectionLayoutBlueprintGrid,
} from '@/components/LayoutBlueprintCards';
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
  HOMEPAGE_RECIPES,
  LAYOUT_PRESETS,
  LOCAL_LAYOUT_STORAGE_KEY,
  STYLE_THEME_PRESETS,
  cloneDefaultBlocks,
  cloneRecipeBlocks,
  createNewHomepageBlock,
  type BlockAlignment,
  type BlockLayoutTemplate,
  type BlockSpacing,
  type BlockStyleConfig,
  type BlockTargetCategory,
  type HomepageBlock,
  type HomepageRecipe,
} from '@/lib/homepage-layout-schema';
import { readAndCompressImageFile } from '@/lib/image-upload';
import {
  NAVBAR_LAYOUT_MODES,
  NAVBAR_MESH_PRESETS,
  cloneDefaultNavbarConfig,
  saveStoredNavbarConfig,
  type NavbarConfig,
  type NavbarLayoutMode,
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
  getArticleHref,
  slugifyTitle,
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
  onEditFullArticle?: (postId: string) => void;
}

type PanelView = 'overview' | 'block' | 'element' | 'navbar';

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
  onEditFullArticle,
}: AdminPageBuilderProps) {
  const photoUploadRef = useRef<HTMLInputElement | null>(null);

  const [activePage, setActivePage] = useState<EditablePageKey>('home');
  const [pageOverrides, setPageOverrides] = useState<PageOverridesMap>({});
  const [blocks, setBlocks] = useState<HomepageBlock[]>(initialBlocks);
  const [undoStack, setUndoStack] = useState<HomepageBlock[][]>([]);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  const [localNavbar, setLocalNavbar] = useState<NavbarConfig>(
    () => navbarConfig ?? cloneDefaultNavbarConfig()
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBlocks[0]?.id ?? null
  );
  const [selectedElement, setSelectedElement] =
    useState<SelectedElement | null>(null);
  const [panelView, setPanelView] = useState<PanelView>('overview');
  const [fullScreenPreview, setFullScreenPreview] = useState(false);

  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showRecipes, setShowRecipes] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    setPageOverrides(loadPageOverrides());
  }, []);

  useEffect(() => {
    setBlocks((prev) => {
      const prevSig = prev.map((b) => `${b.id}:${b.layout}`).join('|');
      const nextSig = initialBlocks.map((b) => `${b.id}:${b.layout}`).join('|');
      return prevSig === nextSig ? prev : initialBlocks;
    });
  }, [initialBlocks]);

  const activeNavbar = navbarConfig ?? localNavbar;
    const selectedBlock =
      blocks.find((b) => b.id === selectedBlockId) ?? blocks[0] ?? null;

    const currentLayoutSig = blocks.map((b) => b.layout).join(',');
    const activeRecipeId =
      HOMEPAGE_RECIPES.find(
        (r) => r.blocks.map((b) => b.layout).join(',') === currentLayoutSig
      )?.id ?? null;

    function pushUndoSnapshot(snapshot: HomepageBlock[]) {

  const currentLayoutSig = blocks.map((b) => b.layout).join(',');
  const activeRecipeId =
    HOMEPAGE_RECIPES.find(
      (r) => r.blocks.map((b) => b.layout).join(',') === currentLayoutSig
    )?.id ?? null;

  function pushUndoSnapshot(snapshot: HomepageBlock[]) {
    setUndoStack((prev) => [
      ...prev.slice(-14),
      snapshot.map((b) => ({ ...b, styles: { ...b.styles } })),
    ]);
  }

  function handleUndo() {
    if (undoStack.length === 0) return;
    const previous = undoStack[undoStack.length - 1];
    setUndoStack((prev) => prev.slice(0, -1));
    setBlocks(previous);
    setHasUnsavedChanges(true);
    setStatusMessage('Undid last layout change.');
  }

  function updateNavbar(updater: (prev: NavbarConfig) => NavbarConfig) {
    const next = updater(activeNavbar);
    setLocalNavbar(next);
    onNavbarChange?.(next);
    saveStoredNavbarConfig(next);
    setHasUnsavedChanges(true);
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
    setHasUnsavedChanges(true);
  }

  function updatePageSlotLive(
    pageKey: string,
    slotKey: string,
    patch: { text?: string; color?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }
  ) {
    setPageOverrides((prev) => {
      const next = updatePageSlot(prev, pageKey, slotKey, patch);
      savePageOverrides(next);
      return next;
    });
    setHasUnsavedChanges(true);
    setStatusMessage(null);
  }

  function openElementInspector(el: SelectedElement) {
    setSelectedElement(el);
    setUploadError(null);
    setFullScreenPreview(false);
    setPanelView('element');
  }

  function openBlockEditor(id: string) {
    setSelectedBlockId(id);
    setSelectedElement(null);
    setFullScreenPreview(false);
    setPanelView('block');
  }

  function updateBlock(
    id: string,
    updater: (block: HomepageBlock) => HomepageBlock,
    recordUndo = false
  ) {
    if (recordUndo) pushUndoSnapshot(blocks);
    setBlocks((prev) => prev.map((b) => (b.id === id ? updater(b) : b)));
    setHasUnsavedChanges(true);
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
      setStatusMessage('Photo uploaded! Click Publish to save.');
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload photo.'
      );
    } finally {
      setUploadBusy(false);
      if (photoUploadRef.current) photoUploadRef.current.value = '';
    }
  }

  function handleApplyRecipe(recipeId: HomepageRecipe['id']) {
    pushUndoSnapshot(blocks);
    const nextBlocks = cloneRecipeBlocks(recipeId);
    setBlocks(nextBlocks);
    setSelectedBlockId(nextBlocks[0]?.id ?? null);
    setActivePage('home');

    if (storageMode === 'static') {
      try {
        window.localStorage.setItem(
          LOCAL_LAYOUT_STORAGE_KEY,
          JSON.stringify(nextBlocks)
        );
      } catch {
        // Ignore storage quota errors
      }
      onBlocksSaved(nextBlocks);
      setHasUnsavedChanges(false);
      setStatusMessage(
        'Layout applied live! Switch between recipes anytime or click Undo to revert.'
      );
    } else {
      onBlocksSaved(nextBlocks);
      setHasUnsavedChanges(true);
      setStatusMessage(
        'Layout applied in preview! Click Publish to save to server or Undo to revert.'
      );
    }
  }

  function handleAddBlock(layout: BlockLayoutTemplate) {
    const defaultCategory: BlockTargetCategory =
      layout === 'three-column-grid' || layout === 'compact-list'
        ? 'Best Hosting in 2027'
        : layout === 'category-spotlight' || layout === 'bento-grid'
          ? 'Make Money & CPA Networks'
          : layout === 'top-stories-hero'
            ? 'Latest 2027 Guides'
            : 'All';

    pushUndoSnapshot(blocks);
    const created = createNewHomepageBlock(layout, defaultCategory);
    setBlocks((prev) => [...prev, created]);
    setActivePage('home');
    openBlockEditor(created.id);
    setShowAddMenu(false);
    setHasUnsavedChanges(true);
    setStatusMessage(`Added "${created.title}" section.`);
  }

  function handleDuplicateBlock(block: HomepageBlock) {
    pushUndoSnapshot(blocks);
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
    setSelectedBlockId(copy.id);
    setHasUnsavedChanges(true);
  }

  function handleDeleteBlock(id: string) {
    if (blocks.length <= 1) {
      setErrorMessage('Keep at least one section on the homepage.');
      return;
    }
    pushUndoSnapshot(blocks);
    const next = blocks.filter((b) => b.id !== id);
    setBlocks(next);
    setSelectedBlockId(next[0]?.id ?? null);
    setPanelView('overview');
    setHasUnsavedChanges(true);
  }

  function handleMoveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    pushUndoSnapshot(blocks);
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBlocks(next);
    setHasUnsavedChanges(true);
  }

  function handleDropOnBlock(targetId: string) {
    if (!draggedId || draggedId === targetId) return;
    const fromIndex = blocks.findIndex((b) => b.id === draggedId);
    const toIndex = blocks.findIndex((b) => b.id === targetId);
    if (fromIndex === -1 || toIndex === -1) return;
    pushUndoSnapshot(blocks);
    const next = [...blocks];
    const [moved] = next.splice(fromIndex, 1);
    next.splice(toIndex, 0, moved);
    setBlocks(next);
    setDraggedId(null);
    setHasUnsavedChanges(true);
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
        setHasUnsavedChanges(false);
        setStatusMessage('All changes published and saved!');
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
        setErrorMessage(data.error || 'Failed to publish layout.');
        return;
      }

      setBlocks(data.blocks);
      onBlocksSaved(data.blocks);
      setHasUnsavedChanges(false);
      setStatusMessage('All changes published live across IQTools!');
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
    setShowMoreMenu(false);

    try {
      pushUndoSnapshot(blocks);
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
        setPanelView('overview');
        onBlocksSaved(defaults);
        setHasUnsavedChanges(false);
        setStatusMessage('Restored default IQTools design.');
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
        setPanelView('overview');
        onBlocksSaved(data.blocks);
        setHasUnsavedChanges(false);
        setStatusMessage('Restored default IQTools design.');
      }
    } catch {
      setErrorMessage('Network error while resetting.');
    } finally {
      setSaving(false);
    }
  }

  // Element Editor Body (Text + Color / Upload Photo / Icon + Color)
  const renderElementEditor = () => {
    if (!selectedElement) return null;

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
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <Type className="h-4 w-4 text-forest" />
            <span>Editing: {selectedElement.label}</span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Text Content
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

                            {(selectedElement.field === 'title' ||
                              selectedElement.field === 'excerpt') && (
                              <div className="space-y-1.5 border-t border-stone-rule pt-3">
                                <span className="block text-[11px] font-bold text-ink">
                                  Text Size
                                </span>
                                <div className="grid grid-cols-4 border border-stone-rule">
                                  {(
                                    [
                                      { id: 'sm', label: 'Small' },
                                      { id: 'md', label: 'Normal' },
                                      { id: 'lg', label: 'Large' },
                                      { id: 'xl', label: 'XL' },
                                    ] as const
                                  ).map((opt) => {
                                    const sizeField =
                                      selectedElement.field === 'title'
                                        ? 'titleSize'
                                        : 'excerptSize';
                                    const activeSize =
                                      (selectedElement.field === 'title'
                                        ? post.titleSize
                                        : post.excerptSize) ?? 'md';
                                    return (
                                      <button
                                        key={opt.id}
                                        type="button"
                                        onClick={() =>
                                          updatePostsLive((prev) =>
                                            prev.map((p) =>
                                              p.id === post.id
                                                ? { ...p, [sizeField]: opt.id }
                                                : p
                                            )
                                          )
                                        }
                                        className={`py-1.5 text-[11px] font-semibold ${
                                          activeSize === opt.id
                                            ? 'bg-forest text-white'
                                            : 'bg-white text-ink-muted hover:text-ink'
                                        }`}
                                      >
                                        {opt.label}
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            )}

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
                      p.id === post.id
                        ? { ...p, [colorField]: e.target.value }
                        : p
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
                      p.id === post.id
                        ? { ...p, [colorField]: e.target.value }
                        : p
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

          {/* Article Destination Link & Quick Actions */}
          <div className="space-y-3 border-t border-stone-rule pt-4">
            <div className="space-y-1">
              <label className="block text-[11px] font-bold text-ink">
                Visitor Article Link (Opens on Click)
              </label>
              <div className="flex items-center border border-stone-rule bg-limestone/60">
                <span className="shrink-0 px-2 font-mono text-[10px] text-ink-muted">
                  /article?slug=
                </span>
                <input
                  type="text"
                  value={post.slug}
                  onChange={(e) => {
                    const nextSlug = slugifyTitle(e.target.value);
                    updatePostsLive((prev) =>
                      prev.map((p) =>
                        p.id === post.id
                          ? {
                              ...p,
                              slug: nextSlug,
                              href: `/article?slug=${encodeURIComponent(nextSlug)}`,
                            }
                          : p
                      )
                    );
                  }}
                  className="w-full bg-white px-2 py-1.5 font-mono text-[11px] text-ink"
                />
              </div>
              <p className="text-[10px] leading-snug text-ink-muted">
                When a real visitor clicks this title on your homepage, it opens
                this full blog reading page.
              </p>
            </div>

            <div className="flex flex-col gap-2">
              {onEditFullArticle && (
                <button
                  type="button"
                  onClick={() => onEditFullArticle(post.id)}
                  className="inline-flex w-full items-center justify-center gap-1.5 bg-sky-jersey-gradient px-3 py-2 text-xs font-semibold text-white shadow-xs transition-opacity hover:opacity-95"
                >
                  <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Edit Full Blog Article</span>
                </button>
              )}

              <Link
                href={getArticleHref(post)}
                target="_blank"
                className="inline-flex w-full items-center justify-center gap-1.5 border border-stone-rule bg-white px-3 py-2 text-xs font-semibold text-forest transition-colors hover:border-forest hover:bg-sky-soft/50"
              >
                <span>Open Live Blog Page</span>
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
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
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <Type className="h-4 w-4 text-forest" />
            <span>Editing: {selectedElement.label}</span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Text Content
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
          <div className="flex items-center justify-between text-xs font-bold text-ink">
            <span className="inline-flex items-center gap-1.5">
              <Type className="h-4 w-4 text-forest" />
              <span>{selectedElement.label}</span>
            </span>
            <span className="font-mono text-[10px] uppercase text-forest">
              /{selectedElement.pageKey}
            </span>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[11px] font-bold text-ink">
              Text Content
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

                            <div className="space-y-1.5 border-t border-stone-rule pt-3">
                              <span className="block text-[11px] font-bold text-ink">
                                Text Size
                              </span>
                              <div className="grid grid-cols-4 border border-stone-rule">
                                {(
                                  [
                                    { id: 'sm', label: 'Small' },
                                    { id: 'md', label: 'Normal' },
                                    { id: 'lg', label: 'Large' },
                                    { id: 'xl', label: 'XL' },
                                  ] as const
                                ).map((opt) => {
                                  const activeSize = slot?.size ?? 'md';
                                  return (
                                    <button
                                      key={opt.id}
                                      type="button"
                                      onClick={() =>
                                        updatePageSlotLive(
                                          selectedElement.pageKey,
                                          selectedElement.slotKey,
                                          { size: opt.id }
                                        )
                                      }
                                      className={`py-1.5 text-[11px] font-semibold ${
                                        activeSize === opt.id
                                          ? 'bg-forest text-white'
                                          : 'bg-white text-ink-muted hover:text-ink'
                                      }`}
                                    >
                                      {opt.label}
                                    </button>
                                  );
                                })}
                              </div>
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
          <div className="flex items-center gap-2 text-xs font-bold text-ink">
            <ImagePlus className="h-4 w-4 text-forest" />
            <span>Replace Photo</span>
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
              className="flex w-full items-center justify-center gap-2 border-2 border-dashed border-sky-border bg-sky-soft/60 px-3 py-3 text-xs font-bold text-forest hover:bg-sky-soft disabled:opacity-60"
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

    // Icon & Color Editor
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
        <div className="flex items-center gap-2 text-xs font-bold text-ink">
          <MaterialIcon
            name={currentIcon}
            size={18}
            style={{ color: currentColor }}
          />
          <span>Icon &amp; Color — {selectedElement.label}</span>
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
      {/* ONE Calm WordPress Top Bar (4 Clear Controls + Quiet More Menu) */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Page Selector */}
          <div className="flex items-center gap-1.5 border border-stone-rule bg-limestone px-2.5 py-1.5">
            <span className="text-[11px] font-bold text-ink-muted">Page:</span>
            <select
              aria-label="Select page to customize"
              value={activePage}
              onChange={(e) => {
                const nextPage = e.target.value as EditablePageKey;
                setActivePage(nextPage);
                setSelectedElement(null);
                setPanelView('overview');
              }}
              className="bg-transparent text-xs font-bold text-ink focus:outline-none"
            >
              {EDITABLE_PAGES.map((p) => (
                <option key={p.key} value={p.key}>
                  {p.label}
                </option>
              ))}
            </select>
          </div>

          {/* Save Status Indicator */}
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
              hasUnsavedChanges
                ? 'bg-amber-50 text-amber-700 ring-1 ring-amber-200'
                : 'bg-sky-soft text-forest'
            }`}
          >
            {hasUnsavedChanges ? (
              <span>Unsaved changes</span>
            ) : (
              <>
                <Check className="h-3 w-3" />
                <span>Saved</span>
              </>
            )}
          </span>

          {/* Simple 1-Click Undo */}
          <button
            type="button"
            disabled={undoStack.length === 0}
            onClick={handleUndo}
            title="Undo last layout change"
            className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-forest disabled:opacity-35"
          >
            <Undo2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
        </div>

        {/* Right Side: Device Switcher + Full-Screen + Quiet More + Publish */}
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
            onClick={() => setFullScreenPreview((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
              fullScreenPreview
                ? 'border-forest bg-sky-soft text-forest'
                : 'border-stone-rule bg-white text-ink hover:border-forest'
            }`}
          >
            {fullScreenPreview ? (
              <>
                <Minimize2 className="h-3.5 w-3.5" />
                <span>Show Controls</span>
              </>
            ) : (
              <>
                <Maximize2 className="h-3.5 w-3.5" />
                <span>Full Preview</span>
              </>
            )}
          </button>

          {/* Quiet More Menu (Hides JSON & Reset) */}
          <div className="relative">
            <button
              type="button"
              aria-label="More options"
              onClick={() => setShowMoreMenu((prev) => !prev)}
              className="flex h-8 w-8 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink"
            >
              <MoreVertical className="h-4 w-4" />
            </button>

            {showMoreMenu && (
              <div className="absolute right-0 top-full z-40 mt-1.5 w-48 border border-stone-rule bg-white py-1 shadow-lg">
                <button
                  type="button"
                  onClick={() => {
                    setShowJson((prev) => !prev);
                    setShowMoreMenu(false);
                  }}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-ink hover:bg-sky-soft"
                >
                  <Code2 className="h-3.5 w-3.5 text-forest" />
                  <span>{showJson ? 'Hide JSON Code' : 'View JSON Code'}</span>
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleResetLayout}
                  className="flex w-full items-center gap-2 px-3 py-2 text-left text-xs font-medium text-red-600 hover:bg-red-50"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Reset to Default</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handlePublishLayout}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Publishing...' : 'Publish'}</span>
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
              IQTools Layout JSON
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
                setStatusMessage('Copied JSON to clipboard.');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
            >
              <Copy className="h-3 w-3" />
              <span>Copy</span>
            </button>
          </div>
          <pre className="max-h-52 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(
              { navbar: activeNavbar, blocks, pageOverrides },
              null,
              2
            )}
          </pre>
        </div>
      )}

      {/* Calm Progressive Sticky Left Panel + Clean Live Preview */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {!fullScreenPreview && (
          <aside className="w-full shrink-0 border border-stone-rule bg-white lg:sticky lg:top-14 lg:max-h-[calc(100vh-72px)] lg:w-[320px] lg:overflow-y-auto">
            {/* Drill-Down Header when editing a specific Block, Element, or Navbar */}
            {panelView !== 'overview' ? (
              <div className="border-b border-stone-rule bg-limestone px-3.5 py-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setPanelView('overview');
                    setSelectedElement(null);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-forest hover:underline"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Back to Page Structure</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center justify-between border-b border-stone-rule bg-limestone px-4 py-3">
                <span className="text-xs font-bold text-ink">
                  Page Structure
                </span>
                {activePage === 'home' && (
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setShowAddMenu((prev) => !prev)}
                      className="inline-flex items-center gap-1 rounded bg-forest px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-forest-hover"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Section</span>
                    </button>

                    {showAddMenu && (
                      <div className="absolute right-0 top-full z-40 mt-2 max-h-[65vh] w-72 overflow-y-auto border border-stone-rule bg-white p-2 shadow-xl">
                        <div className="px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                          Choose Section Layout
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
              </div>
            )}

            {/* VIEW 1: Clean Plain-English Page Structure List */}
            {panelView === 'overview' && (
              <div className="divide-y divide-stone-rule">
                {/* 1-Click Whole Homepage Organization Recipes */}
                {activePage === 'home' && (
                  <div className="bg-sky-soft/45 p-3">
                    <button
                      type="button"
                      onClick={() => setShowRecipes((prev) => !prev)}
                      className="flex w-full items-center justify-between gap-2 border border-sky-border/60 bg-white px-3 py-2 text-left transition-colors hover:border-forest"
                    >
                      <div>
                        <div className="text-xs font-bold text-forest">
                          1-Click Page Layout Recipes
                        </div>
                        <div className="text-[10px] text-ink-muted">
                          Switch between Compact Sidebar, Bento, or Broadsheet
                        </div>
                      </div>
                      <ChevronRight
                        className={`h-4 w-4 text-forest transition-transform ${
                          showRecipes ? 'rotate-90' : ''
                        }`}
                      />
                    </button>

                    {showRecipes && (
                      <div className="mt-2.5">
                        <RecipeBlueprintPicker
                          activeRecipeId={activeRecipeId}
                          onSelectRecipe={handleApplyRecipe}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Top Navbar Card */}
                <button
                  type="button"
                  onClick={() => setPanelView('navbar')}
                  className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left transition-colors hover:bg-sky-soft/50"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-7 w-7 items-center justify-center rounded bg-sky-soft text-forest">
                      <Navigation className="h-3.5 w-3.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-ink">
                        Top Navbar
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        Logo, links &amp; sky-blue colors
                      </div>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-ink-muted" />
                </button>

                {activePage === 'home' ? (
                  blocks.map((block, index) => (
                    <div
                      key={block.id}
                      draggable
                      onDragStart={() => setDraggedId(block.id)}
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={() => handleDropOnBlock(block.id)}
                      onDragEnd={() => setDraggedId(null)}
                      onClick={() => openBlockEditor(block.id)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition-colors hover:bg-sky-soft/50 ${
                        !block.visible ? 'opacity-50' : ''
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <GripVertical className="h-3.5 w-3.5 shrink-0 cursor-grab text-ink-muted" />
                        <span className="w-4 shrink-0 font-mono text-[11px] text-ink-muted">
                          {index + 1}.
                        </span>
                        <MaterialIcon
                          name={block.icon}
                          size={16}
                          className="shrink-0 text-forest"
                        />
                        <span className="truncate text-xs font-semibold text-ink">
                          {block.title}
                        </span>
                      </div>

                      <div
                        className="flex shrink-0 items-center gap-1"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          aria-label="Move up"
                          disabled={index === 0}
                          onClick={() => handleMoveBlock(index, -1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-25"
                        >
                          <ArrowUp className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          disabled={index === blocks.length - 1}
                          onClick={() => handleMoveBlock(index, 1)}
                          className="flex h-6 w-6 items-center justify-center rounded border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-25"
                        >
                          <ArrowDown className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label={block.visible ? 'Hide section' : 'Show section'}
                          onClick={() =>
                            updateBlock(
                              block.id,
                              (b) => ({ ...b, visible: !b.visible }),
                              true
                            )
                          }
                          className="flex h-6 w-6 items-center justify-center rounded border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          {block.visible ? (
                            <Eye className="h-3 w-3" />
                          ) : (
                            <EyeOff className="h-3 w-3" />
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="p-4 text-xs leading-relaxed text-ink-muted">
                    Click any heading or paragraph on the{' '}
                    <strong className="text-ink">/{activePage}</strong> preview
                    to replace its text or change its color.
                  </div>
                )}

                <div className="bg-sky-soft/40 p-3.5 text-[11px] leading-relaxed text-ink-muted">
                  <strong className="text-ink">Quick Tip:</strong> Click any{' '}
                  <strong>text</strong>, <strong>photo</strong>, or{' '}
                  <strong>icon</strong> right on the preview to edit it directly.
                </div>
              </div>
            )}

            {/* VIEW 2: Clicked Element Editor (Text + Color / Photo Upload / Icon) */}
            {panelView === 'element' && renderElementEditor()}

            {/* VIEW 3: Single Section Settings */}
            {panelView === 'block' && selectedBlock && (
              <div className="space-y-4 p-4">
                <div className="space-y-2">
                  <span className="block text-xs font-bold text-ink">
                    Choose Visual Section Layout
                  </span>
                  <SectionLayoutBlueprintGrid
                    value={selectedBlock.layout}
                    onChange={(nextLayout) =>
                      updateBlock(
                        selectedBlock.id,
                        (b) => ({
                          ...b,
                          layout: nextLayout,
                        }),
                        true
                      )
                    }
                  />
                </div>

                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-ink">
                      Section Title
                    </label>
                    <input
                      type="text"
                      value={selectedBlock.title}
                      onChange={(e) =>
                        updateBlock(selectedBlock.id, (b) => ({
                          ...b,
                          title: e.target.value,
                        }))
                      }
                      className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-bold text-ink">
                      Category Feed
                    </label>
                    <select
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
                    Section Style &amp; Colors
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
                        { key: 'accentColor', label: 'Accent Line', fallback: '#3898EC' },
                        { key: 'containerBg', label: 'Background', fallback: '#FFFFFF' },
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
                            className="w-full border border-stone-rule px-1.5 py-1 font-mono text-[10px] text-ink"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Duplicate & Delete Actions */}
                <div className="flex items-center justify-between gap-2 border-t border-stone-rule pt-3">
                  <button
                    type="button"
                    onClick={() => handleDuplicateBlock(selectedBlock)}
                    className="inline-flex items-center gap-1 border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:border-forest"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Duplicate</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteBlock(selectedBlock.id)}
                    className="inline-flex items-center gap-1 border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete Section</span>
                  </button>
                </div>
              </div>
            )}

            {/* VIEW 4: Top Navbar Settings */}
            {panelView === 'navbar' && (
              <div className="space-y-4 p-4">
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
                      Brand Name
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

                {/* Navbar Layout Position */}
                <div className="space-y-1.5 border-t border-stone-rule pt-3">
                  <span className="block text-[11px] font-bold text-ink">
                    Navbar Layout Position
                  </span>
                  <div className="grid grid-cols-1 gap-1.5">
                    {NAVBAR_LAYOUT_MODES.map((mode) => {
                      const active = activeNavbar.layoutMode === mode.id;
                      return (
                        <button
                          key={mode.id}
                          type="button"
                          onClick={() =>
                            updateNavbar((n) => ({
                              ...n,
                              layoutMode: mode.id as NavbarLayoutMode,
                            }))
                          }
                          className={`flex flex-col items-start border px-2.5 py-1.5 text-left transition-colors ${
                            active
                              ? 'border-forest bg-sky-soft'
                              : 'border-stone-rule bg-white hover:border-sky-border'
                          }`}
                        >
                          <span className="text-[11px] font-bold text-ink">
                            {mode.label}
                          </span>
                          <span className="text-[10px] text-ink-muted">
                            {mode.hint}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bubble & Text Colors */}
                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <span className="block text-[11px] font-bold text-ink">
                    Bubble &amp; Text Colors
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        {
                          key: 'brandPillColor',
                          label: 'Brand Bubble',
                          fallback: '#FFFFFF',
                        },
                        {
                          key: 'brandTextColor',
                          label: 'Brand Text',
                          fallback: '#FFFFFF',
                        },
                        {
                          key: 'navPillColor',
                          label: 'Menu Bubble',
                          fallback: '#FFFFFF',
                        },
                        {
                          key: 'navTextColor',
                          label: 'Menu Text',
                          fallback: '#FFFFFF',
                        },
                      ] as const
                    ).map((field) => (
                      <div key={field.key} className="space-y-1">
                        <label className="block text-[10px] font-semibold text-ink-muted">
                          {field.label}
                        </label>
                        <div className="flex items-center gap-1">
                          <input
                            type="color"
                            value={toColorPickerHex(
                              activeNavbar[field.key],
                              field.fallback
                            )}
                            onChange={(e) =>
                              updateNavbar((n) => ({
                                ...n,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="h-7 w-7 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
                          />
                          <input
                            type="text"
                            value={activeNavbar[field.key]}
                            onChange={(e) =>
                              updateNavbar((n) => ({
                                ...n,
                                [field.key]: e.target.value,
                              }))
                            }
                            className="w-full border border-stone-rule px-1.5 py-1 font-mono text-[10px] text-ink"
                          />
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="flex items-center justify-between text-[10px]">
                      <span className="font-semibold text-ink-muted">
                        Bubble Fill Opacity (Glass → Solid)
                      </span>
                      <span className="font-mono font-bold text-forest">
                        {activeNavbar.pillOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={activeNavbar.pillOpacity}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          pillOpacity: Number(e.target.value),
                        }))
                      }
                      className="w-full accent-forest"
                    />
                  </div>
                </div>

                <div className="space-y-2 border-t border-stone-rule pt-3">
                  <span className="block text-[11px] font-bold text-ink">
                    Navbar Sky-Blue Gradient Colors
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
                      Menu Links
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
                    {activeNavbar.primaryLinks.map((link, idx) => (
                      <div key={link.id} className="flex items-center gap-1">
                        <button
                          type="button"
                          aria-label="Move link left"
                          disabled={idx === 0}
                          onClick={() =>
                            updateNavbar((n) => {
                              const next = [...n.primaryLinks];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx - 1, 0, moved);
                              return { ...n, primaryLinks: next };
                            })
                          }
                          className="flex h-6 w-5 shrink-0 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink disabled:opacity-25"
                        >
                          <ArrowLeft className="h-3 w-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move link right"
                          disabled={idx === activeNavbar.primaryLinks.length - 1}
                          onClick={() =>
                            updateNavbar((n) => {
                              const next = [...n.primaryLinks];
                              const [moved] = next.splice(idx, 1);
                              next.splice(idx + 1, 0, moved);
                              return { ...n, primaryLinks: next };
                            })
                          }
                          className="flex h-6 w-5 shrink-0 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink disabled:opacity-25"
                        >
                          <ArrowRight className="h-3 w-3" />
                        </button>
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
                          aria-label="Remove link"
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

                {/* Custom Action Buttons (Add / Edit / Color / Delete Freely) */}
                <div className="space-y-2 border-t border-stone-rule pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-ink">
                      Custom Navbar Buttons ({activeNavbar.actionButtons.length})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateNavbar((n) => ({
                          ...n,
                          actionButtons: [
                            ...n.actionButtons,
                            {
                              id: `btn-${Math.random().toString(36).slice(2, 6)}`,
                              label: 'Get Started',
                              href: '/category/make-money-cpa',
                              bgColor: '#FFFFFF',
                              textColor: '#1D5F8A',
                              icon: 'rocket_launch',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-forest hover:underline"
                    >
                      <Plus className="h-3 w-3" />
                      <span>Add Button</span>
                    </button>
                  </div>

                  {activeNavbar.actionButtons.length === 0 ? (
                    <p className="text-[11px] text-ink-muted">
                      No extra button shown. Click &ldquo;Add Button&rdquo; above
                      if you want to place a custom CTA pill in the navbar.
                    </p>
                  ) : (
                    <div className="space-y-2.5">
                      {activeNavbar.actionButtons.map((btn) => (
                        <div
                          key={btn.id}
                          className="space-y-2 border border-stone-rule bg-limestone/40 p-2.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={btn.label}
                              onChange={(e) =>
                                updateNavbar((n) => ({
                                  ...n,
                                  actionButtons: n.actionButtons.map((b) =>
                                    b.id === btn.id
                                      ? { ...b, label: e.target.value }
                                      : b
                                  ),
                                }))
                              }
                              placeholder="Button text"
                              className="w-1/2 border border-stone-rule bg-white px-2 py-1 text-[11px] font-semibold text-ink"
                            />
                            <input
                              type="text"
                              value={btn.href}
                              onChange={(e) =>
                                updateNavbar((n) => ({
                                  ...n,
                                  actionButtons: n.actionButtons.map((b) =>
                                    b.id === btn.id
                                      ? { ...b, href: e.target.value }
                                      : b
                                  ),
                                }))
                              }
                              placeholder="https://... or /..."
                              className="w-1/2 border border-stone-rule bg-white px-2 py-1 font-mono text-[10px] text-ink-muted"
                            />
                            <button
                              type="button"
                              aria-label="Remove button"
                              onClick={() =>
                                updateNavbar((n) => ({
                                  ...n,
                                  actionButtons: n.actionButtons.filter(
                                    (b) => b.id !== btn.id
                                  ),
                                }))
                              }
                              className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-red-600"
                            >
                              <Trash2 className="h-3 w-3" />
                            </button>
                          </div>

                          <div className="grid grid-cols-2 gap-2">
                            <label className="flex items-center gap-1.5 text-[10px] font-semibold text-ink-muted">
                              <input
                                type="color"
                                value={toColorPickerHex(btn.bgColor, '#FFFFFF')}
                                onChange={(e) =>
                                  updateNavbar((n) => ({
                                    ...n,
                                    actionButtons: n.actionButtons.map((b) =>
                                      b.id === btn.id
                                        ? { ...b, bgColor: e.target.value }
                                        : b
                                    ),
                                  }))
                                }
                                className="h-6 w-6 cursor-pointer border border-stone-rule bg-white p-0.5"
                              />
                              <span>Bubble Color</span>
                            </label>
                            <label className="flex items-center gap-1.5 text-[10px] font-semibold text-ink-muted">
                              <input
                                type="color"
                                value={toColorPickerHex(
                                  btn.textColor,
                                  '#1D5F8A'
                                )}
                                onChange={(e) =>
                                  updateNavbar((n) => ({
                                    ...n,
                                    actionButtons: n.actionButtons.map((b) =>
                                      b.id === btn.id
                                        ? { ...b, textColor: e.target.value }
                                        : b
                                    ),
                                  }))
                                }
                                className="h-6 w-6 cursor-pointer border border-stone-rule bg-white p-0.5"
                              />
                              <span>Text Color</span>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Search Bar & Top-Right Mobile Dropdown Controls */}
                <div className="space-y-2.5 border-t border-stone-rule pt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-ink">
                      Search &amp; Mobile Dropdown
                    </span>
                    <button
                      type="button"
                      onClick={() => setDevice('mobile')}
                      className="text-[10px] font-bold text-forest hover:underline"
                    >
                      Preview Mobile
                    </button>
                  </div>

                  <label className="flex items-center gap-2 text-[11px] text-ink">
                    <input
                      type="checkbox"
                      checked={activeNavbar.showSearchButton !== false}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          showSearchButton: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-forest"
                    />
                    <span>Show search bar button in navbar</span>
                  </label>

                  <label className="flex items-center gap-2 text-[11px] text-ink">
                    <input
                      type="checkbox"
                      checked={activeNavbar.showMobileSearch !== false}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          showMobileSearch: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-forest"
                    />
                    <span>Live search bar in mobile menu</span>
                  </label>

                  <label className="flex items-center gap-2 text-[11px] text-ink">
                    <input
                      type="checkbox"
                      checked={activeNavbar.showMobileTopics !== false}
                      onChange={(e) =>
                        updateNavbar((n) => ({
                          ...n,
                          showMobileTopics: e.target.checked,
                        }))
                      }
                      className="h-3.5 w-3.5 accent-forest"
                    />
                    <span>Show topic shortcuts in mobile menu</span>
                  </label>

                  <div className="grid grid-cols-2 gap-1.5 pt-1">
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold text-ink-muted">
                        Mobile Highlight Button
                      </label>
                      <input
                        type="text"
                        value={activeNavbar.mobileCtaLabel}
                        onChange={(e) =>
                          updateNavbar((n) => ({
                            ...n,
                            mobileCtaLabel: e.target.value,
                          }))
                        }
                        placeholder="Top Deals (or leave empty)"
                        className="w-full border border-stone-rule px-2 py-1 text-[11px] text-ink"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[10px] font-semibold text-ink-muted">
                        Button Link
                      </label>
                      <input
                        type="text"
                        value={activeNavbar.mobileCtaHref}
                        onChange={(e) =>
                          updateNavbar((n) => ({
                            ...n,
                            mobileCtaHref: e.target.value,
                          }))
                        }
                        placeholder="/#deals"
                        className="w-full border border-stone-rule px-2 py-1 font-mono text-[10px] text-ink-muted"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Right Canvas: Clean Single-Scroll Live Device Preview */}
        <div className="min-w-0 flex-1 border border-stone-rule bg-white">
          <ViewportPreviewFrame device={device}>
            <SiteHeader
              configOverride={activeNavbar}
              isPreview
              isNavbarSelected={panelView === 'navbar'}
              onEditNavbar={() => {
                setFullScreenPreview(false);
                setPanelView('navbar');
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
                  panelView === 'block' ? (selectedBlock?.id ?? null) : null
                }
                selectedElementKey={selectedElement?.key ?? null}
                onSelectBlock={(id) => openBlockEditor(id)}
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
  );
}