'use client';

import { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  Code2,
  Copy,
  Eye,
  EyeOff,
  GripVertical,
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
} from 'lucide-react';
import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import InlineEditPopover, {
  type InlineEditorTarget,
} from '@/components/InlineEditPopover';
import MaterialIcon from '@/components/MaterialIcon';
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
import {
  NAVBAR_MESH_PRESETS,
  cloneDefaultNavbarConfig,
  saveStoredNavbarConfig,
  type NavbarConfig,
} from '@/lib/navbar-schema';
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

type InspectorTab = 'blocks' | 'settings' | 'navbar';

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
  const [blocks, setBlocks] = useState<HomepageBlock[]>(initialBlocks);
  const [localNavbar, setLocalNavbar] = useState<NavbarConfig>(
    () => navbarConfig ?? cloneDefaultNavbarConfig()
  );
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBlocks[0]?.id ?? null
  );
  const [inspectorOpen, setInspectorOpen] = useState(true);
  const [inspectorTab, setInspectorTab] = useState<InspectorTab>('blocks');
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [inlineTarget, setInlineTarget] = useState<InlineEditorTarget | null>(
    null
  );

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
    setStatusMessage(`Duplicated "${block.title}".`);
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
    setStatusMessage('Block removed from draft layout.');
  }

  function handleMoveBlock(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= blocks.length) return;
    const next = [...blocks];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    setBlocks(next);
    setStatusMessage(null);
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
    setStatusMessage(null);
  }

  async function handlePublishLayout() {
    setSaving(true);
    setErrorMessage(null);
    setStatusMessage(null);

    try {
      saveStoredNavbarConfig(activeNavbar);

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
          'Published! Navbar, photos, inline edits, and page layout are live.'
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
      setStatusMessage('Published live across IQTools!');
    } catch {
      setErrorMessage('Network error while publishing layout.');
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

      if (storageMode === 'static') {
        const defaults = cloneDefaultBlocks();
        try {
          window.localStorage.removeItem(LOCAL_LAYOUT_STORAGE_KEY);
        } catch {
          // Ignore storage errors
        }
        setBlocks(defaults);
        setSelectedBlockId(defaults[0]?.id ?? null);
        onBlocksSaved(defaults);
        setStatusMessage('Restored default homepage layout & navbar.');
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
      if (!res.ok || !data.blocks) {
        setErrorMessage(data.error || 'Failed to reset layout.');
        return;
      }

      try {
        window.localStorage.removeItem(LOCAL_LAYOUT_STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }

      setBlocks(data.blocks);
      setSelectedBlockId(data.blocks[0]?.id ?? null);
      onBlocksSaved(data.blocks);
      setStatusMessage('Restored default homepage layout & navbar.');
    } catch {
      setErrorMessage('Network error while resetting layout.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Top Builder Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInspectorOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-limestone px-3 py-1.5 text-xs font-semibold text-ink transition-colors hover:border-forest hover:text-forest"
          >
            {inspectorOpen ? (
              <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <PanelLeftOpen className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{inspectorOpen ? 'Hide Panel' : 'Show Panel'}</span>
          </button>

          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAddMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover"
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
                      className="flex w-full flex-col items-start gap-0.5 px-2.5 py-2 text-left transition-colors hover:bg-sky-soft"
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

          <button
            type="button"
            onClick={() => setShowJson((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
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
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink-muted transition-colors hover:border-ink hover:text-ink disabled:opacity-50"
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
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition-opacity hover:opacity-95 disabled:opacity-60"
          >
            <Save className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{saving ? 'Publishing...' : 'Publish Layout'}</span>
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
              IQTools Layout &amp; Navbar Schema ({blocks.length} sections)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(
                  JSON.stringify({ navbar: activeNavbar, blocks }, null, 2)
                );
                setStatusMessage('Copied schema JSON to clipboard.');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy JSON</span>
            </button>
          </div>
          <pre className="max-h-56 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify({ navbar: activeNavbar, blocks }, null, 2)}
          </pre>
        </div>
      )}

      {/* Workspace Split: Collapsible 360px Left Inspector + Full Live Canvas */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start">
        {inspectorOpen && (
          <aside className="w-full shrink-0 border border-stone-rule bg-white lg:w-[360px]">
            {/* 3 Inspector Tabs: Sections | Block Style | Navbar */}
            <div className="grid grid-cols-3 border-b border-stone-rule bg-limestone">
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
                <span>Sections</span>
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
                <span>Block</span>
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
                      onClick={() => selectBlock(block.id, false)}
                      onDoubleClick={() => selectBlock(block.id, true)}
                      className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                        isSelected
                          ? 'bg-sky-soft/90'
                          : 'bg-white hover:bg-limestone/60'
                      } ${!block.visible ? 'opacity-50' : ''}`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <GripVertical
                          className="h-4 w-4 shrink-0 cursor-grab text-ink-muted"
                          aria-hidden="true"
                        />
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
                          onClick={() => selectBlock(block.id, true)}
                          className="border border-stone-rule bg-white px-1.5 py-0.5 text-[10px] font-semibold text-forest hover:border-forest"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          aria-label="Move up"
                          disabled={index === 0}
                          onClick={() => handleMoveBlock(index, -1)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowUp className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Move down"
                          disabled={index === blocks.length - 1}
                          onClick={() => handleMoveBlock(index, 1)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink disabled:opacity-30"
                        >
                          <ArrowDown className="h-3 w-3" aria-hidden="true" />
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
                            <Eye className="h-3 w-3" aria-hidden="true" />
                          ) : (
                            <EyeOff className="h-3 w-3" aria-hidden="true" />
                          )}
                        </button>
                        <button
                          type="button"
                          aria-label="Duplicate"
                          onClick={() => handleDuplicateBlock(block)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete"
                          onClick={() => handleDeleteBlock(block.id)}
                          className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                        >
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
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

                <div className="space-y-1.5 border-t border-stone-rule pt-3">
                  <span className="block text-xs font-bold text-ink">
                    Google Icon
                  </span>
                  <div className="grid grid-cols-4 gap-1">
                    {GOOGLE_ICON_OPTIONS.map((item) => {
                      const active = selectedBlock.icon === item.name;
                      return (
                        <button
                          key={item.name}
                          type="button"
                          onClick={() =>
                            updateBlock(selectedBlock.id, (b) => ({
                              ...b,
                              icon: item.name,
                            }))
                          }
                          className={`flex flex-col items-center gap-0.5 border p-1.5 text-center ${
                            active
                              ? 'border-forest bg-sky-soft text-forest'
                              : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                          }`}
                        >
                          <MaterialIcon name={item.name} size={16} />
                          <span className="w-full truncate text-[9px] font-medium">
                            {item.label}
                          </span>
                        </button>
                      );
                    })}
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
                        {
                          key: 'accentColor',
                          label: 'Line & Accent',
                          fallback: '#3898EC',
                        },
                        {
                          key: 'containerBg',
                          label: 'Section BG',
                          fallback: '#FFFFFF',
                        },
                        {
                          key: 'titleColor',
                          label: 'Title Color',
                          fallback: '#0F172A',
                        },
                        {
                          key: 'bodyColor',
                          label: 'Body Text',
                          fallback: '#475569',
                        },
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

            {/* Navbar Tab: Full Top Navbar Customizer (PC, Tablet & Mobile) */}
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

                {/* CTA Button Text + Icon Picker */}
                <div className="space-y-1.5 border-t border-stone-rule pt-3">
                  <label className="block text-[11px] font-bold text-ink">
                    Glass CTA Button
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      title="Change CTA icon"
                      onClick={() =>
                        setInlineTarget({
                          type: 'icon',
                          targetLabel: 'Navbar CTA Button',
                          currentIcon: activeNavbar.ctaIcon,
                          currentColor: '#FFFFFF',
                          onSave: (icon) =>
                            updateNavbar((n) => ({ ...n, ctaIcon: icon })),
                        })
                      }
                      className="flex h-8 w-8 shrink-0 items-center justify-center border border-stone-rule bg-sky-jersey text-white hover:opacity-90"
                    >
                      <MaterialIcon name={activeNavbar.ctaIcon} size={16} />
                    </button>
                    <input
                      type="text"
                      value={activeNavbar.ctaLabel}
                      onChange={(e) =>
                        updateNavbar((n) => ({ ...n, ctaLabel: e.target.value }))
                      }
                      className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>
                </div>

                {/* Fluid Mesh Gradient Presets + Custom Colors */}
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

                {/* Primary Navigation Links */}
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
                      <Plus className="h-3 w-3" aria-hidden="true" />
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
                          <Trash2 className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Slim Topic Sub-Bar + Icon & Color Pickers */}
                <div className="space-y-2 border-t border-stone-rule pt-3">
                  <div className="flex items-center justify-between">
                    <label className="inline-flex items-center gap-2 text-[11px] font-bold text-ink">
                      <input
                        type="checkbox"
                        checked={activeNavbar.showTopicBar}
                        onChange={(e) =>
                          updateNavbar((n) => ({
                            ...n,
                            showTopicBar: e.target.checked,
                          }))
                        }
                        className="h-3.5 w-3.5 accent-forest"
                      />
                      <span>Topic Sub-Bar</span>
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        updateNavbar((n) => ({
                          ...n,
                          topicLinks: [
                            ...n.topicLinks,
                            {
                              id: `topic-${Math.random().toString(36).slice(2, 6)}`,
                              label: 'New Topic',
                              href: '/benchmarks',
                              icon: 'smart_toy',
                              iconColor: '#3898EC',
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-forest hover:underline"
                    >
                      <Plus className="h-3 w-3" aria-hidden="true" />
                      <span>Add Topic</span>
                    </button>
                  </div>

                  {activeNavbar.showTopicBar && (
                    <div className="space-y-1.5">
                      {activeNavbar.topicLinks.map((topic) => (
                        <div key={topic.id} className="flex items-center gap-1.5">
                          <button
                            type="button"
                            title="Change icon & color"
                            onClick={() =>
                              setInlineTarget({
                                type: 'icon',
                                targetLabel: topic.label,
                                currentIcon: topic.icon,
                                currentColor: topic.iconColor,
                                onSave: (icon, color) =>
                                  updateNavbar((n) => ({
                                    ...n,
                                    topicLinks: n.topicLinks.map((t) =>
                                      t.id === topic.id
                                        ? { ...t, icon, iconColor: color }
                                        : t
                                    ),
                                  })),
                              })
                            }
                            className="flex h-7 w-7 shrink-0 items-center justify-center border border-stone-rule bg-sky-soft/50 hover:border-forest"
                          >
                            <MaterialIcon
                              name={topic.icon}
                              size={15}
                              style={{ color: topic.iconColor }}
                            />
                          </button>
                          <input
                            type="text"
                            value={topic.label}
                            onChange={(e) =>
                              updateNavbar((n) => ({
                                ...n,
                                topicLinks: n.topicLinks.map((t) =>
                                  t.id === topic.id
                                    ? { ...t, label: e.target.value }
                                    : t
                                ),
                              }))
                            }
                            className="min-w-0 flex-1 border border-stone-rule px-2 py-1 text-[11px] text-ink"
                          />
                          <button
                            type="button"
                            aria-label="Remove topic"
                            onClick={() =>
                              updateNavbar((n) => ({
                                ...n,
                                topicLinks: n.topicLinks.filter(
                                  (t) => t.id !== topic.id
                                ),
                              }))
                            }
                            className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink"
                          >
                            <Trash2 className="h-3 w-3" aria-hidden="true" />
                          </button>
                        </div>
                      ))}

                      <div className="pt-1.5">
                        <label className="mb-1 block text-[10px] font-semibold text-ink-muted">
                          Right Tagline (PC only)
                        </label>
                        <input
                          type="text"
                          value={activeNavbar.rightTagline}
                          onChange={(e) =>
                            updateNavbar((n) => ({
                              ...n,
                              rightTagline: e.target.value,
                            }))
                          }
                          className="w-full border border-stone-rule px-2 py-1 font-mono text-[10px] text-ink"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </aside>
        )}

        {/* Right Canvas: Device-Accurate Navbar + Direct Hover/Click-to-Edit Page */}
        <div className="min-w-0 flex-1 border border-stone-rule bg-white">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule bg-white px-4 py-2">
            <span className="text-[11px] text-ink-muted">
              <strong className="text-ink">Direct Edit:</strong> Hover &amp; click
              any <strong>photo</strong> to upload · click any <strong>text</strong>{' '}
              to type inline · click any <strong>icon</strong> to swap icon &amp;
              color · click <strong>Navbar</strong> to customize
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
                onUpdateBrandName={(brandName) =>
                  updateNavbar((n) => ({ ...n, brandName }))
                }
                onEditTopicIcon={(topicId) => {
                  const topic = activeNavbar.topicLinks.find(
                    (t) => t.id === topicId
                  );
                  if (!topic) return;
                  setInlineTarget({
                    type: 'icon',
                    targetLabel: topic.label,
                    currentIcon: topic.icon,
                    currentColor: topic.iconColor,
                    onSave: (icon, color) =>
                      updateNavbar((n) => ({
                        ...n,
                        topicLinks: n.topicLinks.map((t) =>
                          t.id === topicId
                            ? { ...t, icon, iconColor: color }
                            : t
                        ),
                      })),
                  });
                }}
              />

              <DynamicHomepageRenderer
                blocks={blocks}
                lead={lead}
                benchmarks={benchmarks}
                siteConfig={siteConfig}
                posts={posts}
                isPreview
                selectedBlockId={
                  inspectorTab === 'navbar' ? null : (selectedBlock?.id ?? null)
                }
                onSelectBlock={(id) => selectBlock(id, true)}
                onEditPostPhoto={(post) =>
                  setInlineTarget({
                    type: 'photo',
                    targetLabel: post.title.slice(0, 36),
                    currentUrl: post.imageUrl,
                    onSave: (nextUrl) =>
                      updatePostsLive((prev) =>
                        prev.map((p) =>
                          p.id === post.id ? { ...p, imageUrl: nextUrl } : p
                        )
                      ),
                  })
                }
                onEditPostText={(postId, field, value) =>
                  updatePostsLive((prev) =>
                    prev.map((p) =>
                      p.id === postId
                        ? {
                            ...p,
                            [field]:
                              field === 'tag' ? value.toUpperCase() : value,
                          }
                        : p
                    )
                  )
                }
                onEditPostIcon={(post) =>
                  setInlineTarget({
                    type: 'icon',
                    targetLabel: post.tag,
                    currentIcon: post.icon || 'smart_toy',
                    currentColor: post.iconColor || '#3898EC',
                    onSave: (icon, color) =>
                      updatePostsLive((prev) =>
                        prev.map((p) =>
                          p.id === post.id
                            ? { ...p, icon, iconColor: color }
                            : p
                        )
                      ),
                  })
                }
                onEditBlockText={(blockId, field, value) =>
                  updateBlock(blockId, (b) => ({ ...b, [field]: value }))
                }
                onEditBlockIcon={(block) =>
                  setInlineTarget({
                    type: 'icon',
                    targetLabel: block.title,
                    currentIcon: block.icon,
                    currentColor: block.styles.accentColor,
                    onSave: (icon, color) =>
                      updateBlock(block.id, (b) => ({
                        ...b,
                        icon,
                        styles: { ...b.styles, accentColor: color },
                      })),
                  })
                }
              />
            </ViewportPreviewFrame>
          </div>
        </div>
      </div>

      {/* Floating Photo Upload & Icon/Color Popover */}
      <InlineEditPopover
        key={
          inlineTarget
            ? `${inlineTarget.type}-${inlineTarget.targetLabel}`
            : 'closed'
        }
        target={inlineTarget}
        onClose={() => setInlineTarget(null)}
      />
    </div>
  );
}