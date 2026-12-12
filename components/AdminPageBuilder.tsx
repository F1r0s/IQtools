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
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
  Trash2,
} from 'lucide-react';
import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import MaterialIcon from '@/components/MaterialIcon';
import {
  LATEST_BRIEFINGS,
  TOP_2027_PICKS,
  type BenchmarkRow,
  type EditorialEvaluation,
} from '@/lib/editorial-data';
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

interface AdminPageBuilderProps {
  token: string;
  storageMode?: 'server' | 'static';
  initialBlocks: HomepageBlock[];
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  onBlocksSaved: (blocks: HomepageBlock[]) => void;
}

type ViewportSize = 'desktop' | 'tablet' | 'mobile';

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
  onBlocksSaved,
}: AdminPageBuilderProps) {
  const [blocks, setBlocks] = useState<HomepageBlock[]>(initialBlocks);
  const [selectedBlockId, setSelectedBlockId] = useState<string | null>(
    initialBlocks[0]?.id ?? null
  );
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [viewport, setViewport] = useState<ViewportSize>('desktop');
  const [showAddMenu, setShowAddMenu] = useState(false);
  const [showJson, setShowJson] = useState(false);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const selectedBlock =
    blocks.find((b) => b.id === selectedBlockId) ?? blocks[0] ?? null;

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
        : layout === 'featured-split'
          ? 'Make Money & CPA Networks'
          : layout === 'benchmark-matrix'
            ? 'All'
            : layout === 'editorial-hero'
              ? 'Latest 2027 Guides'
              : 'All';

    const created = createNewHomepageBlock(layout, defaultCategory);
    setBlocks((prev) => [...prev, created]);
    setSelectedBlockId(created.id);
    setShowAddMenu(false);
    setStatusMessage(`Added "${created.title}" block. Click Publish Layout to push live.`);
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
    setSelectedBlockId(copy.id);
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
      try {
        window.localStorage.setItem(
          LOCAL_LAYOUT_STORAGE_KEY,
          JSON.stringify(blocks)
        );
      } catch {
        // Ignore storage quota errors
      }

      if (storageMode === 'static') {
        onBlocksSaved(blocks);
        setStatusMessage(
          'Layout saved to browser storage! Open View Live Site to see your changes, or open JSON Schema to copy for GitHub.'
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
      setStatusMessage('Homepage layout published live across IQTools.');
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
        setStatusMessage('Restored default IQTools homepage layout.');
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
      setStatusMessage('Restored default IQTools homepage layout.');
    } catch {
      setErrorMessage('Network error while resetting layout.');
    } finally {
      setSaving(false);
    }
  }

  const previewWidthClass =
    viewport === 'mobile'
      ? 'max-w-[390px]'
      : viewport === 'tablet'
        ? 'max-w-[768px]'
        : 'max-w-full';

  return (
    <div className="space-y-6">
      {/* WordPress-Style Top Builder Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-limestone px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowAddMenu((prev) => !prev)}
              className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3.5 py-2 text-xs font-semibold text-white transition-colors duration-150 hover:bg-forest-hover"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Add Block</span>
            </button>

            {showAddMenu && (
              <div className="absolute left-0 top-full z-30 mt-2 w-80 border border-stone-rule bg-white p-2 shadow-lg">
                <div className="px-2 py-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Choose Layout Template
                </div>
                <div className="mt-1 space-y-1">
                  {LAYOUT_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handleAddBlock(preset.id)}
                      className="flex w-full flex-col items-start gap-0.5 px-2.5 py-2 text-left transition-colors duration-150 hover:bg-sky-soft"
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
            className={`inline-flex items-center gap-1.5 border px-3 py-2 text-xs font-semibold transition-colors duration-150 ${
              showJson
                ? 'border-ink bg-ink text-white'
                : 'border-stone-rule bg-white text-ink hover:border-forest'
            }`}
          >
            <Code2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{showJson ? 'Hide JSON' : 'JSON Schema'}</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handleResetLayout}
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-3 py-2 text-xs font-semibold text-ink-muted transition-colors duration-150 hover:border-ink hover:text-ink disabled:opacity-50"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Default</span>
          </button>
        </div>

        {/* Viewport Switcher + Publish */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Preview screen size"
            className="inline-flex border border-stone-rule bg-white"
          >
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map((vp) => {
              const Icon = vp.icon;
              const active = viewport === vp.id;
              return (
                <button
                  key={vp.id}
                  type="button"
                  title={`${vp.label} preview`}
                  onClick={() => setViewport(vp.id)}
                  className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-sky-jersey text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">{vp.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={handlePublishLayout}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-2 text-xs font-semibold text-white shadow-sm transition-opacity duration-150 hover:opacity-95 disabled:opacity-60"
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
              homepage-layout.json ({blocks.length} blocks)
            </span>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard?.writeText(JSON.stringify(blocks, null, 2));
                setStatusMessage('Copied layout JSON schema to clipboard.');
              }}
              className="inline-flex items-center gap-1 rounded border border-slate-600 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-slate-800"
            >
              <Copy className="h-3 w-3" aria-hidden="true" />
              <span>Copy JSON</span>
            </button>
          </div>
          <pre className="max-h-64 overflow-auto font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(blocks, null, 2)}
          </pre>
        </div>
      )}

      {/* Main Split Workspace: Left Controls (5 cols) + Right Live Preview (7 cols) */}
      <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
        {/* Left Sidebar: Block Layers + Block Inspector */}
        <div className="space-y-6 xl:col-span-5">
          {/* 1. Reorderable Block Layers (Drag & Drop + Up/Down) */}
          <div className="border border-stone-rule bg-white">
            <div className="flex items-center justify-between border-b border-stone-rule bg-limestone px-4 py-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                Page Blocks ({blocks.length})
              </h3>
              <span className="text-[11px] text-ink-muted">
                Drag or use arrows to reorder
              </span>
            </div>

            <div className="divide-y divide-stone-rule">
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
                    onClick={() => setSelectedBlockId(block.id)}
                    className={`flex cursor-pointer items-center justify-between gap-2 px-3 py-2.5 transition-colors ${
                      isSelected
                        ? 'bg-sky-soft/80'
                        : 'bg-white hover:bg-limestone/60'
                    } ${!block.visible ? 'opacity-55' : ''}`}
                  >
                    <div className="flex min-w-0 items-center gap-2">
                      <GripVertical
                        className="h-4 w-4 shrink-0 cursor-grab text-ink-muted"
                        aria-hidden="true"
                      />
                      <MaterialIcon
                        name={block.icon}
                        size={17}
                        className="shrink-0 text-forest"
                      />
                      <div className="min-w-0">
                        <div className="truncate text-xs font-semibold text-ink">
                          {block.title}
                        </div>
                        <div className="truncate font-mono text-[10px] text-ink-muted">
                          {block.layout} · {block.category}
                        </div>
                      </div>
                    </div>

                    <div
                      className="flex shrink-0 items-center gap-1"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label="Move block up"
                        disabled={index === 0}
                        onClick={() => handleMoveBlock(index, -1)}
                        className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink disabled:opacity-35"
                      >
                        <ArrowUp className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Move block down"
                        disabled={index === blocks.length - 1}
                        onClick={() => handleMoveBlock(index, 1)}
                        className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink disabled:opacity-35"
                      >
                        <ArrowDown className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label={block.visible ? 'Hide block' : 'Show block'}
                        onClick={() =>
                          updateBlock(block.id, (b) => ({
                            ...b,
                            visible: !b.visible,
                          }))
                        }
                        className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink"
                      >
                        {block.visible ? (
                          <Eye className="h-3 w-3" aria-hidden="true" />
                        ) : (
                          <EyeOff className="h-3 w-3" aria-hidden="true" />
                        )}
                      </button>
                      <button
                        type="button"
                        aria-label="Duplicate block"
                        onClick={() => handleDuplicateBlock(block)}
                        className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink"
                      >
                        <Copy className="h-3 w-3" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        aria-label="Delete block"
                        onClick={() => handleDeleteBlock(block.id)}
                        className="flex h-6 w-6 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Selected Block Settings Inspector */}
          {selectedBlock && (
            <div className="space-y-5 border border-stone-rule bg-white p-5">
              <div className="flex items-center justify-between border-b border-stone-rule pb-3">
                <div className="flex items-center gap-2">
                  <MaterialIcon
                    name={selectedBlock.icon}
                    size={18}
                    className="text-forest"
                  />
                  <h3 className="text-sm font-bold text-ink">
                    Block Settings
                  </h3>
                </div>
                <span className="font-mono text-[10px] text-ink-muted">
                  ID: {selectedBlock.id}
                </span>
              </div>

              {/* Layout Template Selector (4 Presets + Newsletter) */}
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-ink">
                  Layout Template
                </label>
                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {LAYOUT_PRESETS.map((preset) => {
                    const active = selectedBlock.layout === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() =>
                          updateBlock(selectedBlock.id, (b) => ({
                            ...b,
                            layout: preset.id,
                          }))
                        }
                        className={`flex flex-col items-start gap-0.5 border p-2.5 text-left transition-colors ${
                          active
                            ? 'border-forest bg-sky-soft'
                            : 'border-stone-rule bg-white hover:border-sky-border'
                        }`}
                      >
                        <span className="text-xs font-semibold text-ink">
                          {preset.name.replace(/^Layout \d — |^Bonus — /, '')}
                        </span>
                        <span className="font-mono text-[10px] text-forest">
                          {preset.badge}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Content Fields */}
              <div className="space-y-3 border-t border-stone-rule pt-4">
                <div className="space-y-1">
                  <label
                    htmlFor="pb-title"
                    className="block text-xs font-semibold text-ink"
                  >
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
                    className="w-full border border-stone-rule bg-white px-3 py-1.5 text-sm text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="pb-subtitle"
                    className="block text-xs font-semibold text-ink"
                  >
                    Subtitle / Description
                  </label>
                  <textarea
                    id="pb-subtitle"
                    rows={2}
                    value={selectedBlock.subtitle}
                    onChange={(e) =>
                      updateBlock(selectedBlock.id, (b) => ({
                        ...b,
                        subtitle: e.target.value,
                      }))
                    }
                    className="w-full resize-none border border-stone-rule bg-white px-3 py-1.5 text-xs text-ink"
                  />
                </div>

                <div className="space-y-1">
                  <label
                    htmlFor="pb-category"
                    className="block text-xs font-semibold text-ink"
                  >
                    Target Category Feed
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
                    className="w-full border border-stone-rule bg-white px-3 py-1.5 text-xs text-ink"
                  >
                    {CATEGORY_OPTIONS.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Alignment & Spacing */}
              <div className="grid grid-cols-2 gap-3 border-t border-stone-rule pt-4">
                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-ink">
                    Header Alignment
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
                          className={`py-1.5 text-[11px] font-semibold capitalize ${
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

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-ink">
                    Block Size / Spacing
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
                          className={`py-1.5 text-[11px] font-semibold capitalize ${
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

              {/* Google Material Icons Picker (Robot, Money, Hosting, etc.) */}
              <div className="space-y-2 border-t border-stone-rule pt-4">
                <span className="block text-xs font-semibold text-ink">
                  Google Icon (Robot, Money, Hosting…)
                </span>
                <div className="grid grid-cols-4 gap-1.5">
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
                        className={`flex flex-col items-center gap-1 border p-2 text-center transition-colors ${
                          active
                            ? 'border-forest bg-sky-soft text-forest'
                            : 'border-stone-rule bg-white text-ink-muted hover:border-sky-border hover:text-ink'
                        }`}
                      >
                        <MaterialIcon name={item.name} size={18} />
                        <span className="truncate text-[10px] font-medium">
                          {item.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom Color & Styling Controls */}
              <div className="space-y-3 border-t border-stone-rule pt-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-ink">
                    Block Color &amp; Theme Presets
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {STYLE_THEME_PRESETS.map((preset) => (
                    <button
                      key={preset.name}
                      type="button"
                      onClick={() =>
                        updateBlockStyles(selectedBlock.id, preset.styles)
                      }
                      className="border border-stone-rule bg-limestone px-2.5 py-1 text-[11px] font-semibold text-ink transition-colors hover:border-forest hover:bg-sky-soft"
                    >
                      {preset.name}
                    </button>
                  ))}
                </div>

                {/* Header Background Presets + Color Picker */}
                <div className="space-y-1.5">
                  <label className="block text-[11px] font-semibold text-ink">
                    Section Header Background
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {HEADER_BG_PRESETS.map((bg) => (
                      <button
                        key={bg.label}
                        type="button"
                        onClick={() =>
                          updateBlockStyles(selectedBlock.id, {
                            headerBg: bg.value,
                            titleColor:
                              bg.value === '#EAF5FC' ||
                              bg.value === '#F4F8FB' ||
                              bg.value === 'transparent'
                                ? '#0F172A'
                                : '#FFFFFF',
                          })
                        }
                        className="border border-stone-rule bg-white px-2 py-1 text-[10px] font-medium text-ink-muted hover:border-forest hover:text-ink"
                      >
                        {bg.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      aria-label="Header background color picker"
                      value={toColorPickerHex(
                        selectedBlock.styles.headerBg,
                        '#3898EC'
                      )}
                      onChange={(e) =>
                        updateBlockStyles(selectedBlock.id, {
                          headerBg: e.target.value,
                        })
                      }
                      className="h-8 w-10 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
                    />
                    <input
                      type="text"
                      value={selectedBlock.styles.headerBg}
                      onChange={(e) =>
                        updateBlockStyles(selectedBlock.id, {
                          headerBg: e.target.value,
                        })
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-[11px] text-ink"
                    />
                  </div>
                </div>

                {/* 4 Color Pickers Grid */}
                <div className="grid grid-cols-2 gap-3">
                  {(
                    [
                      {
                        key: 'containerBg',
                        label: 'Container Background',
                        fallback: '#FFFFFF',
                      },
                      {
                        key: 'titleColor',
                        label: 'Title Text Color',
                        fallback: '#FFFFFF',
                      },
                      {
                        key: 'bodyColor',
                        label: 'Body Text Color',
                        fallback: '#475569',
                      },
                      {
                        key: 'accentColor',
                        label: 'Accent / Badge Color',
                        fallback: '#1D5F8A',
                      },
                    ] as const
                  ).map((field) => (
                    <div key={field.key} className="space-y-1">
                      <label className="block text-[11px] font-semibold text-ink">
                        {field.label}
                      </label>
                      <div className="flex items-center gap-1.5">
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
                          className="h-7 w-8 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
                        />
                        <input
                          type="text"
                          value={selectedBlock.styles[field.key]}
                          onChange={(e) =>
                            updateBlockStyles(selectedBlock.id, {
                              [field.key]: e.target.value,
                            })
                          }
                          className="w-full border border-stone-rule bg-white px-2 py-1 font-mono text-[11px] text-ink"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Pane: Real-Time Interactive Preview Canvas */}
        <div className="xl:col-span-7">
          <div className="sticky top-24 border border-stone-rule bg-limestone">
            <div className="flex items-center justify-between border-b border-stone-rule bg-white px-4 py-2.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-sky-jersey" />
                <span className="text-xs font-bold text-ink">
                  Live Homepage Preview
                </span>
                <span className="font-mono text-[10px] text-ink-muted">
                  (Click any block to edit)
                </span>
              </div>
              <span className="font-mono text-[11px] uppercase text-forest">
                {viewport}
              </span>
            </div>

            <div className="max-h-[82vh] overflow-y-auto p-3 sm:p-4">
              <div
                className={`mx-auto w-full overflow-hidden border border-stone-rule bg-white shadow-sm transition-all duration-300 ${previewWidthClass}`}
              >
                <DynamicHomepageRenderer
                  blocks={blocks}
                  lead={lead}
                  benchmarks={benchmarks}
                  siteConfig={siteConfig}
                  latestBriefings={LATEST_BRIEFINGS}
                  topPicks={TOP_2027_PICKS}
                  isPreview
                  selectedBlockId={selectedBlock?.id ?? null}
                  onSelectBlock={(id) => setSelectedBlockId(id)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}