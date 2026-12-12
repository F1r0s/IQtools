'use client';

import { useRef, useState } from 'react';
import { Check, ImagePlus, Link2, Upload, X } from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import { readAndCompressImageFile } from '@/lib/image-upload';

export type InlineEditorTarget =
  | {
      type: 'photo';
      targetLabel: string;
      currentUrl: string;
      onSave: (nextUrl: string) => void;
    }
  | {
      type: 'icon';
      targetLabel: string;
      currentIcon: string;
      currentColor: string;
      onSave: (nextIcon: string, nextColor: string) => void;
    };

interface InlineEditPopoverProps {
  target: InlineEditorTarget | null;
  onClose: () => void;
}

const EXPANDED_GOOGLE_ICONS: { name: string; label: string }[] = [
  { name: 'smart_toy', label: 'Robot' },
  { name: 'psychology', label: 'AI Brain' },
  { name: 'auto_awesome', label: 'Spark' },
  { name: 'bolt', label: 'Automation' },
  { name: 'payments', label: 'Money' },
  { name: 'monetization_on', label: 'Coin' },
  { name: 'savings', label: 'Savings' },
  { name: 'account_balance', label: 'Finance' },
  { name: 'dns', label: 'Hosting' },
  { name: 'cloud', label: 'Cloud' },
  { name: 'speed', label: 'Speed' },
  { name: 'memory', label: 'CPU' },
  { name: 'trending_up', label: 'Trending' },
  { name: 'rocket_launch', label: 'Launch' },
  { name: 'verified', label: 'Verified' },
  { name: 'shield', label: 'Security' },
  { name: 'table_chart', label: 'Table' },
  { name: 'terminal', label: 'Code' },
  { name: 'hub', label: 'Network' },
  { name: 'language', label: 'Web' },
  { name: 'mail', label: 'Mail' },
  { name: 'schedule', label: 'Latest' },
  { name: 'star', label: 'Top Pick' },
  { name: 'article', label: 'Article' },
];

const QUICK_ICON_COLORS = [
  { name: 'Sky Blue', value: '#3898EC' },
  { name: 'Man City Kit', value: '#6CABDD' },
  { name: 'Deep Ocean', value: '#1D5F8A' },
  { name: 'Ink Slate', value: '#0F172A' },
  { name: 'Emerald', value: '#10B981' },
  { name: 'Amber Gold', value: '#F59E0B' },
  { name: 'Coral Red', value: '#EF4444' },
  { name: 'Pure White', value: '#FFFFFF' },
];

function toHex(val: string, fallback = '#3898EC'): string {
  const t = val.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(t)) return t;
  if (/^#[0-9a-fA-F]{3}$/.test(t)) {
    return `#${t[1]}${t[1]}${t[2]}${t[2]}${t[3]}${t[3]}`;
  }
  return fallback;
}

export default function InlineEditPopover({
  target,
  onClose,
}: InlineEditPopoverProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [photoUrl, setPhotoUrl] = useState(
    target?.type === 'photo' ? target.currentUrl : ''
  );
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);

  const [selectedIcon, setSelectedIcon] = useState(
    target?.type === 'icon' ? target.currentIcon : 'smart_toy'
  );
  const [selectedColor, setSelectedColor] = useState(
    target?.type === 'icon' ? target.currentColor : '#3898EC'
  );
  const [iconFilter, setIconFilter] = useState('');

  if (!target) return null;

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploadBusy(true);
    setUploadError(null);

    try {
      const dataUrl = await readAndCompressImageFile(file);
      setPhotoUrl(dataUrl);
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload image.'
      );
    } finally {
      setUploadBusy(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }

  const filteredIcons = EXPANDED_GOOGLE_ICONS.filter((item) => {
    const q = iconFilter.trim().toLowerCase();
    if (!q) return true;
    return (
      item.label.toLowerCase().includes(q) ||
      item.name.toLowerCase().includes(q)
    );
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg overflow-hidden border border-stone-rule bg-white shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-stone-rule bg-sky-jersey-gradient px-5 py-3.5 text-white">
          <div className="flex items-center gap-2">
            {target.type === 'photo' ? (
              <ImagePlus className="h-4 w-4" aria-hidden="true" />
            ) : (
              <MaterialIcon name={selectedIcon} size={18} className="text-white" />
            )}
            <h3 className="text-sm font-bold">
              {target.type === 'photo'
                ? `Replace Photo — ${target.targetLabel}`
                : `Customize Icon & Color — ${target.targetLabel}`}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close editor"
            className="flex h-7 w-7 items-center justify-center rounded-full bg-white/15 text-white hover:bg-white/25"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        {target.type === 'photo' ? (
          <div className="space-y-4 p-5">
            {/* Live Photo Preview */}
            <div className="overflow-hidden border border-stone-rule bg-limestone">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Selected preview"
                  className="h-48 w-full object-cover"
                />
              ) : (
                <div className="flex h-48 items-center justify-center text-xs text-ink-muted">
                  No image selected
                </div>
              )}
            </div>

            {/* Direct Upload From Computer / Phone */}
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                disabled={uploadBusy}
                onClick={() => fileInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 border-2 border-dashed border-sky-border bg-sky-soft/60 px-4 py-3 text-xs font-bold text-forest transition-colors hover:bg-sky-soft disabled:opacity-60"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>
                  {uploadBusy
                    ? 'Optimizing uploaded photo...'
                    : 'Upload Photo from Your Device (PNG, JPG, WebP)'}
                </span>
              </button>
            </div>

            {uploadError && (
              <p role="alert" className="text-xs font-medium text-red-600">
                {uploadError}
              </p>
            )}

            {/* Or Paste Any Image URL */}
            <div className="space-y-1.5">
              <label
                htmlFor="inline-photo-url"
                className="flex items-center gap-1.5 text-xs font-bold text-ink"
              >
                <Link2 className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                <span>Or Paste Image URL</span>
              </label>
              <input
                id="inline-photo-url"
                type="url"
                value={photoUrl.startsWith('data:image/') ? '' : photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                placeholder="https://example.com/your-photo.jpg"
                className="w-full border border-stone-rule bg-white px-3 py-2 font-mono text-xs text-ink"
              />
              {photoUrl.startsWith('data:image/') && (
                <p className="text-[11px] font-medium text-forest">
                  Custom uploaded image ready to apply.
                </p>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-stone-rule pt-4">
              <button
                type="button"
                onClick={onClose}
                className="border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-limestone"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!photoUrl.trim() || uploadBusy}
                onClick={() => {
                  target.onSave(photoUrl.trim());
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Apply Photo</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="space-y-4 p-5">
            {/* Live Preview Badge + Color Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border border-stone-rule bg-limestone/60 p-3.5">
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-lg border border-stone-rule bg-white shadow-xs">
                  <MaterialIcon
                    name={selectedIcon}
                    size={26}
                    style={{ color: selectedColor }}
                  />
                </div>
                <div>
                  <div className="text-xs font-bold text-ink">
                    {selectedIcon}
                  </div>
                  <div className="font-mono text-[11px] text-ink-muted">
                    Color: {selectedColor}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="color"
                  aria-label="Pick icon color"
                  value={toHex(selectedColor)}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="h-8 w-9 cursor-pointer border border-stone-rule bg-white p-0.5"
                />
                <input
                  type="text"
                  value={selectedColor}
                  onChange={(e) => setSelectedColor(e.target.value)}
                  className="w-24 border border-stone-rule bg-white px-2 py-1.5 font-mono text-xs text-ink"
                />
              </div>
            </div>

            {/* Quick Swatches */}
            <div className="flex flex-wrap items-center gap-1.5">
              {QUICK_ICON_COLORS.map((swatch) => (
                <button
                  key={swatch.value}
                  type="button"
                  title={swatch.name}
                  onClick={() => setSelectedColor(swatch.value)}
                  className={`flex items-center gap-1.5 border px-2 py-1 text-[10px] font-semibold ${
                    selectedColor.toLowerCase() === swatch.value.toLowerCase()
                      ? 'border-forest bg-sky-soft text-forest'
                      : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                  }`}
                >
                  <span
                    className="h-3 w-3 rounded-full border border-slate-300"
                    style={{ backgroundColor: swatch.value }}
                  />
                  <span>{swatch.name}</span>
                </button>
              ))}
            </div>

            {/* Search + Google Icon Grid */}
            <div className="space-y-2">
              <input
                type="search"
                value={iconFilter}
                onChange={(e) => setIconFilter(e.target.value)}
                placeholder="Search Google icons (robot, money, hosting, bolt...)"
                className="w-full border border-stone-rule bg-white px-3 py-1.5 text-xs text-ink"
              />
              <div className="grid max-h-52 grid-cols-4 gap-1.5 overflow-y-auto pr-1 sm:grid-cols-6">
                {filteredIcons.map((item) => {
                  const active = selectedIcon === item.name;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setSelectedIcon(item.name)}
                      className={`flex flex-col items-center gap-1 border p-2 text-center transition-colors ${
                        active
                          ? 'border-forest bg-sky-soft text-forest'
                          : 'border-stone-rule bg-white text-ink-muted hover:border-sky-border hover:text-ink'
                      }`}
                    >
                      <MaterialIcon
                        name={item.name}
                        size={20}
                        style={active ? { color: selectedColor } : undefined}
                      />
                      <span className="w-full truncate text-[10px] font-medium">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-stone-rule pt-4">
              <button
                type="button"
                onClick={onClose}
                className="border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-limestone"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  target.onSave(selectedIcon, selectedColor);
                  onClose();
                }}
                className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Apply Icon &amp; Color</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}