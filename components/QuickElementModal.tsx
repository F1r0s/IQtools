'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  FileText,
  ImagePlus,
  Type,
  Upload,
  X,
} from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import {
  GOOGLE_ICON_OPTIONS,
  type BlockStyleConfig,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';
import { readAndCompressImageFile } from '@/lib/image-upload';
import type { PageOverridesMap } from '@/lib/page-overrides-schema';
import {
  getArticleHref,
  slugifyTitle,
  type EditorialPost,
} from '@/lib/posts-schema';

export type QuickModalElement =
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

interface QuickElementModalProps {
  isOpen: boolean;
  element: QuickModalElement | null;
  posts: EditorialPost[];
  blocks: HomepageBlock[];
  pageOverrides: PageOverridesMap;
  onClose: () => void;
  onUpdatePost: (postId: string, patch: Partial<EditorialPost>) => void;
  onUpdateBlock: (
    blockId: string,
    patch: Partial<HomepageBlock>,
    stylePatch?: Partial<BlockStyleConfig>
  ) => void;
  onUpdatePageSlot: (
    pageKey: string,
    slotKey: string,
    patch: { text?: string; color?: string; size?: 'sm' | 'md' | 'lg' | 'xl' }
  ) => void;
  onEditFullArticle?: (postId: string) => void;
}

const SIZE_OPTIONS: { id: 'sm' | 'md' | 'lg' | 'xl'; label: string }[] = [
  { id: 'sm', label: 'Small' },
  { id: 'md', label: 'Normal' },
  { id: 'lg', label: 'Large' },
  { id: 'xl', label: 'XL' },
];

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

function toHex(value: string, fallback: string): string {
  const t = value.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t;
  if (/^#[0-9a-fA-F]{3}$/.test(t)) {
    return `#${t[1]}${t[1]}${t[2]}${t[2]}${t[3]}${t[3]}`;
  }
  return fallback;
}

function previewFontSizeClass(size: 'sm' | 'md' | 'lg' | 'xl', isTitle: boolean) {
  if (isTitle) {
    if (size === 'sm') return 'text-base font-bold';
    if (size === 'lg') return 'text-2xl font-bold';
    if (size === 'xl') return 'text-3xl font-bold';
    return 'text-xl font-bold';
  }
  if (size === 'sm') return 'text-xs';
  if (size === 'lg') return 'text-base';
  if (size === 'xl') return 'text-lg';
  return 'text-sm';
}

export default function QuickElementModal({
  isOpen,
  element,
  posts,
  blocks,
  pageOverrides,
  onClose,
  onUpdatePost,
  onUpdateBlock,
  onUpdatePageSlot,
  onEditFullArticle,
}: QuickElementModalProps) {
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !element) return null;

  const handleUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
    postId: string
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setUploadError(null);
    try {
      const dataUrl = await readAndCompressImageFile(file);
      onUpdatePost(postId, { imageUrl: dataUrl });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload photo.'
      );
    } finally {
      setUploadBusy(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  let headerTitle = element.label;
  let bodyContent: React.ReactNode = null;

  if (element.type === 'post-text') {
    const post = posts.find((p) => p.id === element.postId);
    if (!post) return null;

    const colorField =
      element.field === 'title'
        ? 'titleColor'
        : element.field === 'excerpt'
          ? 'excerptColor'
          : element.field === 'author'
            ? 'authorColor'
            : 'iconColor';
    const currentColor =
      post[colorField] ||
      (element.field === 'title'
        ? '#0F172A'
        : element.field === 'tag'
          ? '#3898EC'
          : '#475569');

    const supportsSize =
      element.field === 'title' || element.field === 'excerpt';
    const sizeField = element.field === 'title' ? 'titleSize' : 'excerptSize';
    const currentSize =
      (element.field === 'title' ? post.titleSize : post.excerptSize) ?? 'md';

    headerTitle = `Edit ${element.label}`;

    bodyContent = (
      <div className="space-y-5">
        {/* Big 100% Full-Size Live Preview Strip */}
        <div className="border border-stone-rule bg-limestone/60 p-4">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
            100% Full-Size Live Preview
          </div>
          <div
            className={`leading-snug ${previewFontSizeClass(
              currentSize,
              element.field === 'title'
            )}`}
            style={{ color: currentColor }}
          >
            {post[element.field] || 'Empty text'}
          </div>
        </div>

        {/* Large Textarea */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-ink">
            Replace Text
          </label>
          <textarea
            rows={element.field === 'excerpt' ? 4 : 3}
            value={post[element.field]}
            onChange={(e) => {
              const nextVal =
                element.field === 'tag'
                  ? e.target.value.toUpperCase()
                  : e.target.value;
              onUpdatePost(post.id, { [element.field]: nextVal });
            }}
            className="w-full resize-y border border-stone-rule bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink"
          />
        </div>

        {/* Size + Color Row */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {supportsSize && (
            <div className="space-y-1.5">
              <span className="block text-xs font-bold text-ink">Text Size</span>
              <div className="grid grid-cols-4 border border-stone-rule">
                {SIZE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdatePost(post.id, { [sizeField]: opt.id })
                    }
                    className={`py-2 text-xs font-semibold transition-colors ${
                      currentSize === opt.id
                        ? 'bg-forest text-white'
                        : 'bg-white text-ink-muted hover:text-ink'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-ink">
              Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={toHex(currentColor, '#0F172A')}
                onChange={(e) =>
                  onUpdatePost(post.id, { [colorField]: e.target.value })
                }
                className="h-9 w-11 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) =>
                  onUpdatePost(post.id, { [colorField]: e.target.value })
                }
                className="w-full border border-stone-rule bg-white px-3 py-2 font-mono text-xs text-ink"
              />
            </div>
          </div>
        </div>

        {/* Quick Color Swatches */}
        <div className="flex flex-wrap gap-1.5">
          {QUICK_COLORS.map((swatch) => (
            <button
              key={swatch.value}
              type="button"
              onClick={() =>
                onUpdatePost(post.id, { [colorField]: swatch.value })
              }
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest"
            >
              <span
                className="h-3 w-3 rounded-full border border-slate-300"
                style={{ backgroundColor: swatch.value }}
              />
              <span>{swatch.name}</span>
            </button>
          ))}
        </div>

        {/* Article Link + Jump to Full Blog Writer */}
        <div className="space-y-3 border-t border-stone-rule pt-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold text-ink">
              Visitor Blog Link (Opens When User Clicks Title)
            </label>
            <div className="flex items-center border border-stone-rule bg-limestone/60">
              <span className="shrink-0 px-2.5 font-mono text-[11px] text-ink-muted">
                /article?slug=
              </span>
              <input
                type="text"
                value={post.slug}
                onChange={(e) => {
                  const nextSlug = slugifyTitle(e.target.value);
                  onUpdatePost(post.id, {
                    slug: nextSlug,
                    href: `/article?slug=${encodeURIComponent(nextSlug)}`,
                  });
                }}
                className="w-full bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onEditFullArticle && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEditFullArticle(post.id);
                }}
                className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                <FileText className="h-3.5 w-3.5" />
                <span>Edit Full Blog Article</span>
              </button>
            )}
            <Link
              href={getArticleHref(post)}
              target="_blank"
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-forest hover:border-forest hover:bg-sky-soft/50"
            >
              <span>Open Live Blog Page</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>
    );
  } else if (element.type === 'block-text') {
    const block = blocks.find((b) => b.id === element.blockId);
    if (!block) return null;
    const colorKey = element.field === 'title' ? 'titleColor' : 'bodyColor';
    const currentColor = block.styles[colorKey];

    headerTitle = `Edit ${element.label}`;

    bodyContent = (
      <div className="space-y-5">
        <div
          className="border border-stone-rule p-4"
          style={{
            backgroundColor:
              currentColor.toLowerCase() === '#ffffff' ? '#3898EC' : '#F4F8FB',
          }}
        >
          <div
            className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-wider"
            style={{
              color:
                currentColor.toLowerCase() === '#ffffff'
                  ? '#E8F4FC'
                  : '#64748B',
            }}
          >
            100% Full-Size Live Preview
          </div>
          <div
            className="text-xl font-bold uppercase tracking-wide"
            style={{ color: currentColor }}
          >
            {block[element.field]}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-ink">
            Replace Text
          </label>
          <textarea
            rows={3}
            value={block[element.field]}
            onChange={(e) =>
              onUpdateBlock(block.id, { [element.field]: e.target.value })
            }
            className="w-full resize-y border border-stone-rule bg-white px-3.5 py-2.5 text-sm text-ink"
          />
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-ink">Text Color</label>
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={toHex(currentColor, '#0F172A')}
              onChange={(e) =>
                onUpdateBlock(block.id, {}, { [colorKey]: e.target.value })
              }
              className="h-9 w-11 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
            />
            <input
              type="text"
              value={currentColor}
              onChange={(e) =>
                onUpdateBlock(block.id, {}, { [colorKey]: e.target.value })
              }
              className="w-full border border-stone-rule bg-white px-3 py-2 font-mono text-xs text-ink"
            />
          </div>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {QUICK_COLORS.map((swatch) => (
              <button
                key={swatch.value}
                type="button"
                onClick={() =>
                  onUpdateBlock(block.id, {}, { [colorKey]: swatch.value })
                }
                className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest"
              >
                <span
                  className="h-3 w-3 rounded-full border border-slate-300"
                  style={{ backgroundColor: swatch.value }}
                />
                <span>{swatch.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  } else if (element.type === 'page-slot') {
    const slot = pageOverrides[element.pageKey]?.[element.slotKey];
    const currentText = slot?.text ?? element.defaultText;
    const currentColor = slot?.color ?? element.defaultColor;
    const currentSize = slot?.size ?? 'md';

    headerTitle = `${element.label} (/${element.pageKey})`;

    bodyContent = (
      <div className="space-y-5">
        <div className="border border-stone-rule bg-limestone/60 p-4">
          <div className="mb-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-ink-muted">
            100% Full-Size Live Preview
          </div>
          <div
            className={previewFontSizeClass(
              currentSize,
              element.slotKey.includes('title')
            )}
            style={{ color: currentColor }}
          >
            {currentText}
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-ink">
            Replace Text
          </label>
          <textarea
            rows={4}
            value={currentText}
            onChange={(e) =>
              onUpdatePageSlot(element.pageKey, element.slotKey, {
                text: e.target.value,
              })
            }
            className="w-full resize-y border border-stone-rule bg-white px-3.5 py-2.5 text-sm leading-relaxed text-ink"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <span className="block text-xs font-bold text-ink">Text Size</span>
            <div className="grid grid-cols-4 border border-stone-rule">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdatePageSlot(element.pageKey, element.slotKey, {
                      size: opt.id,
                    })
                  }
                  className={`py-2 text-xs font-semibold ${
                    currentSize === opt.id
                      ? 'bg-forest text-white'
                      : 'bg-white text-ink-muted hover:text-ink'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-ink">
              Text Color
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={toHex(currentColor, '#0F172A')}
                onChange={(e) =>
                  onUpdatePageSlot(element.pageKey, element.slotKey, {
                    color: e.target.value,
                  })
                }
                className="h-9 w-11 shrink-0 cursor-pointer border border-stone-rule bg-white p-0.5"
              />
              <input
                type="text"
                value={currentColor}
                onChange={(e) =>
                  onUpdatePageSlot(element.pageKey, element.slotKey, {
                    color: e.target.value,
                  })
                }
                className="w-full border border-stone-rule bg-white px-3 py-2 font-mono text-xs text-ink"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_COLORS.map((swatch) => (
            <button
              key={swatch.value}
              type="button"
              onClick={() =>
                onUpdatePageSlot(element.pageKey, element.slotKey, {
                  color: swatch.value,
                })
              }
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest"
            >
              <span
                className="h-3 w-3 rounded-full border border-slate-300"
                style={{ backgroundColor: swatch.value }}
              />
              <span>{swatch.name}</span>
            </button>
          ))}
        </div>
      </div>
    );
  } else if (element.type === 'post-photo') {
    const post = posts.find((p) => p.id === element.postId);
    if (!post) return null;

    headerTitle = 'Replace / Upload Photo';

    bodyContent = (
      <div className="space-y-4">
        <div className="overflow-hidden border border-stone-rule bg-limestone">
          <img
            src={post.imageUrl}
            alt={post.title}
            className="h-56 w-full object-cover"
          />
        </div>

        <div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={(e) => handleUpload(e, post.id)}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploadBusy}
            onClick={() => fileRef.current?.click()}
            className="flex w-full items-center justify-center gap-2 border-2 border-dashed border-sky-border bg-sky-soft/70 px-4 py-3.5 text-sm font-bold text-forest hover:bg-sky-soft disabled:opacity-60"
          >
            <Upload className="h-4 w-4" />
            <span>
              {uploadBusy
                ? 'Optimizing photo...'
                : 'Upload Photo from Your Device (PNG, JPG, WebP)'}
            </span>
          </button>
        </div>

        {uploadError && (
          <p className="text-xs font-medium text-red-600">{uploadError}</p>
        )}

        <div className="space-y-1.5 border-t border-stone-rule pt-3">
          <label className="block text-xs font-bold text-ink">
            Or Paste Image URL
          </label>
          <input
            type="url"
            value={post.imageUrl.startsWith('data:image/') ? '' : post.imageUrl}
            onChange={(e) =>
              onUpdatePost(post.id, { imageUrl: e.target.value })
            }
            placeholder="https://example.com/your-photo.jpg"
            className="w-full border border-stone-rule bg-white px-3 py-2 font-mono text-xs text-ink"
          />
        </div>
      </div>
    );
  } else {
    const isPostIcon = element.type === 'post-icon';
    const post = isPostIcon
      ? posts.find((p) => p.id === element.postId)
      : null;
    const block = !isPostIcon
      ? blocks.find((b) => b.id === element.blockId)
      : null;

    const currentIcon = isPostIcon
      ? post?.icon || 'smart_toy'
      : block?.icon || 'auto_awesome';
    const currentColor = isPostIcon
      ? post?.iconColor || '#3898EC'
      : block?.styles.accentColor || '#3898EC';

    const applyIcon = (icon: string, color: string) => {
      if (isPostIcon && post) {
        onUpdatePost(post.id, { icon, iconColor: color });
      } else if (block) {
        onUpdateBlock(block.id, { icon }, { accentColor: color });
      }
    };

    headerTitle = `Customize Icon & Color — ${element.label}`;

    bodyContent = (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border border-stone-rule bg-limestone/60 p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg border border-stone-rule bg-white">
              <MaterialIcon
                name={currentIcon}
                size={28}
                style={{ color: currentColor }}
              />
            </div>
            <div>
              <div className="text-sm font-bold text-ink">{currentIcon}</div>
              <div className="font-mono text-xs text-ink-muted">
                {currentColor}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="color"
              value={toHex(currentColor, '#3898EC')}
              onChange={(e) => applyIcon(currentIcon, e.target.value)}
              className="h-9 w-11 cursor-pointer border border-stone-rule bg-white p-0.5"
            />
            <input
              type="text"
              value={currentColor}
              onChange={(e) => applyIcon(currentIcon, e.target.value)}
              className="w-28 border border-stone-rule bg-white px-2.5 py-2 font-mono text-xs text-ink"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {QUICK_COLORS.map((swatch) => (
            <button
              key={swatch.value}
              type="button"
              onClick={() => applyIcon(currentIcon, swatch.value)}
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-2.5 py-1 text-[11px] font-medium text-ink hover:border-forest"
            >
              <span
                className="h-3 w-3 rounded-full border border-slate-300"
                style={{ backgroundColor: swatch.value }}
              />
              <span>{swatch.name}</span>
            </button>
          ))}
        </div>

        <div className="grid max-h-56 grid-cols-4 gap-1.5 overflow-y-auto pt-1 sm:grid-cols-5">
          {EXPANDED_ICONS.map((item) => {
            const active = currentIcon === item.name;
            return (
              <button
                key={item.name}
                type="button"
                onClick={() => applyIcon(item.name, currentColor)}
                className={`flex flex-col items-center gap-1 border p-2 text-center ${
                  active
                    ? 'border-forest bg-sky-soft text-forest'
                    : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                }`}
              >
                <MaterialIcon
                  name={item.name}
                  size={20}
                  style={active ? { color: currentColor } : undefined}
                />
                <span className="w-full truncate text-[10px] font-medium">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/45 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden border border-stone-rule bg-white shadow-2xl">
        <div className="flex items-center justify-between bg-sky-jersey-gradient px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            {element.type === 'post-photo' ? (
              <ImagePlus className="h-4 w-4" />
            ) : (
              <Type className="h-4 w-4" />
            )}
            <h2 className="text-sm font-bold">{headerTitle}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="max-h-[78vh] overflow-y-auto p-5">{bodyContent}</div>

        <div className="flex items-center justify-between border-t border-stone-rule bg-limestone/60 px-5 py-3">
          <span className="text-[11px] text-ink-muted">
            Changes update live — click <strong>Publish</strong> when finished.
          </span>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-5 py-2 text-xs font-semibold text-white hover:opacity-95"
          >
            <Check className="h-3.5 w-3.5" />
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
}