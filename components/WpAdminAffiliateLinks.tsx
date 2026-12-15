'use client';

import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  Code2,
  Copy,
  Link2,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import {
  AFFILIATE_CATEGORIES,
  cloneDefaultAffiliateLinks,
  createNewAffiliateLink,
  saveStoredAffiliateLinks,
  type AffiliateCategory,
  type AffiliateLinkItem,
} from '@/lib/affiliate-links-schema';

interface WpAdminAffiliateLinksProps {
  links: AffiliateLinkItem[];
  onLinksChange: (next: AffiliateLinkItem[]) => void;
}

function getCategoryIcon(cat: AffiliateCategory): string {
  if (cat === 'CPA Network') return 'payments';
  if (cat === 'Web Hosting') return 'dns';
  if (cat === 'AI & SaaS') return 'smart_toy';
  return 'link';
}

export default function WpAdminAffiliateLinks({
  links,
  onLinksChange,
}: WpAdminAffiliateLinksProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [editing, setEditing] = useState<AffiliateLinkItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function persist(next: AffiliateLinkItem[], message?: string) {
    onLinksChange(next);
    saveStoredAffiliateLinks(next);
    if (message) setNotice(message);
  }

  function handleSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const cleanUrl = editing.destinationUrl.trim();
    if (
      !cleanUrl.startsWith('https://') &&
      !cleanUrl.startsWith('http://') &&
      !cleanUrl.startsWith('/')
    ) {
      setNotice('Destination URL must start with https:// or http://.');
      return;
    }

    const updatedItem: AffiliateLinkItem = {
      ...editing,
      name: editing.name.trim() || 'Partner Link',
      slug:
        editing.slug
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '-')
          .replace(/-+/g, '-')
          .replace(/^-|-$/g, '') || editing.id,
      destinationUrl: cleanUrl,
      commissionNote: editing.commissionNote.trim(),
      notes: editing.notes?.trim() || '',
      updatedAt: new Date().toISOString().slice(0, 10),
    };

    const next = isNew
      ? [updatedItem, ...links]
      : links.map((l) => (l.id === updatedItem.id ? updatedItem : l));

    persist(
      next,
      isNew
        ? `Added "${updatedItem.name}" to your Affiliate Links manager.`
        : `Updated "${updatedItem.name}".`
    );
    setEditing(null);
    setIsNew(false);
  }

  function handleDelete(id: string, name: string) {
    const next = links.filter((l) => l.id !== id);
    if (editing?.id === id) {
      setEditing(null);
      setIsNew(false);
    }
    persist(next, `Removed "${name}".`);
  }

  async function handleCopyText(key: string, value: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Ignore clipboard errors
    }
  }

  function handleResetDefaults() {
    const defaults = cloneDefaultAffiliateLinks();
    persist(defaults, 'Restored default 2027 CPA, Hosting & AI affiliate partners.');
    setEditing(null);
    setIsNew(false);
  }

  const filtered = links.filter((item) => {
    const matchesCat =
      categoryFilter === 'All' || item.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      item.name.toLowerCase().includes(q) ||
      item.slug.toLowerCase().includes(q) ||
      item.commissionNote.toLowerCase().includes(q) ||
      item.destinationUrl.toLowerCase().includes(q);
    return matchesCat && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {/* Man City Sky-Blue Gradient Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-jersey-gradient px-5 py-4 text-white">
        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <Link2 className="h-5 w-5" aria-hidden="true" />
            <h1 className="text-lg font-bold tracking-tight">
              Affiliate &amp; CPA Link Manager
            </h1>
          </div>
          <p className="text-xs text-white/90">
            Keep all your 2027 OGAds, MaxBounty, Hosting &amp; AI referral links
            in one central vault with 1-click Copy URL &amp; Markdown.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setEditing(createNewAffiliateLink('CPA Network'));
              setIsNew(true);
              setNotice(null);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/20 px-4 py-2 text-xs font-bold text-white backdrop-blur-sm transition-colors hover:bg-white/30"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add Affiliate Link</span>
          </button>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/10 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {notice && (
        <div className="flex items-center justify-between gap-2 border border-forest bg-sky-soft px-4 py-2.5 text-xs font-semibold text-forest">
          <div className="flex items-center gap-2">
            <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{notice}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotice(null)}
            aria-label="Dismiss"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Filter Pills + Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {['All', ...AFFILIATE_CATEGORIES].map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`border px-3 py-1 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-forest bg-forest text-white'
                    : 'border-stone-rule bg-white text-ink-muted hover:border-sky-border hover:text-forest'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full sm:w-64">
          <Search
            className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search partner or commission..."
            className="w-full border border-stone-rule bg-white py-1.5 pl-8 pr-3 text-xs text-ink"
          />
        </div>
      </div>

      {/* Main Split: Links Table + Add/Edit Drawer */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className={editing ? 'xl:col-span-7' : 'xl:col-span-12'}>
          <div className="overflow-x-auto border border-stone-rule bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-rule bg-limestone text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Partner</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Commission / Payout</th>
                  <th className="px-4 py-3 text-right">Quick Copy &amp; Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-rule">
                {filtered.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-10 text-center text-ink-muted"
                    >
                      No affiliate links match your filter.
                    </td>
                  </tr>
                ) : (
                  filtered.map((item) => (
                    <tr
                      key={item.id}
                      className={`align-middle transition-colors hover:bg-sky-soft/35 ${
                        !item.active ? 'opacity-50' : ''
                      }`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-ink">{item.name}</span>
                          <span className="rounded bg-limestone px-1.5 py-0.5 font-mono text-[10px] text-forest">
                            /{item.slug}
                          </span>
                        </div>
                        <div className="mt-0.5 max-w-xs truncate font-mono text-[10px] text-ink-muted">
                          {item.destinationUrl}
                        </div>
                      </td>

                      <td className="whitespace-nowrap px-3 py-3.5">
                        <span className="inline-flex items-center gap-1 rounded bg-sky-soft px-2 py-0.5 text-[10px] font-bold text-forest">
                          <MaterialIcon
                            name={getCategoryIcon(item.category)}
                            size={12}
                          />
                          <span>{item.category}</span>
                        </span>
                      </td>

                      <td className="px-3 py-3.5">
                        <div className="font-semibold text-ink">
                          {item.commissionNote || '—'}
                        </div>
                        {item.notes && (
                          <div className="mt-0.5 line-clamp-1 text-[10px] text-ink-muted">
                            {item.notes}
                          </div>
                        )}
                      </td>

                      <td className="whitespace-nowrap px-4 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              handleCopyText(`url-${item.id}`, item.destinationUrl)
                            }
                            className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-forest hover:text-forest"
                          >
                            {copiedKey === `url-${item.id}` ? (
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

                          <button
                            type="button"
                            title="Copy Markdown Link for Blog Content"
                            onClick={() =>
                              handleCopyText(
                                `md-${item.id}`,
                                `[${item.name}](${item.destinationUrl})`
                              )
                            }
                            className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[11px] font-semibold text-forest hover:border-forest hover:bg-sky-soft"
                          >
                            {copiedKey === `md-${item.id}` ? (
                              <Check className="h-3 w-3" />
                            ) : (
                              <Code2 className="h-3 w-3" />
                            )}
                            <span>MD</span>
                          </button>

                          <a
                            href={item.destinationUrl}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            title="Test partner link"
                            className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-forest hover:text-forest"
                          >
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>

                          <button
                            type="button"
                            aria-label={`Edit ${item.name}`}
                            onClick={() => {
                              setEditing({ ...item });
                              setIsNew(false);
                            }}
                            className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-forest hover:text-forest"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            aria-label={`Delete ${item.name}`}
                            onClick={() => handleDelete(item.id, item.name)}
                            className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-red-300 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add / Edit Affiliate Partner Drawer */}
        {editing && (
          <form
            onSubmit={handleSave}
            className="space-y-4 border border-stone-rule bg-white p-5 xl:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-stone-rule pb-3">
              <h2 className="text-sm font-bold text-ink">
                {isNew ? 'Add New Affiliate / CPA Partner' : 'Edit Partner Link'}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsNew(false);
                }}
                aria-label="Close"
                className="flex h-7 w-7 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-ink">
                  Partner Name
                </label>
                <input
                  type="text"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  placeholder="e.g., OGAds Network"
                  className="w-full border border-stone-rule px-3 py-1.5 text-xs font-semibold text-ink"
                  required
                />
              </div>
              <div className="space-y-1">
                <label className="block text-xs font-bold text-ink">
                  Short Key / Slug
                </label>
                <input
                  type="text"
                  value={editing.slug}
                  onChange={(e) =>
                    setEditing({ ...editing, slug: e.target.value })
                  }
                  placeholder="ogads"
                  className="w-full border border-stone-rule px-3 py-1.5 font-mono text-xs text-ink"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-ink">
                Category
              </label>
              <select
                value={editing.category}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    category: e.target.value as AffiliateCategory,
                  })
                }
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
              >
                {AFFILIATE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-ink">
                Your Affiliate / CPA Referral URL
              </label>
              <input
                type="url"
                value={editing.destinationUrl}
                onChange={(e) =>
                  setEditing({ ...editing, destinationUrl: e.target.value })
                }
                placeholder="https://network.com/?ref=your-id"
                className="w-full border border-stone-rule px-3 py-1.5 font-mono text-xs text-ink"
                required
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-ink">
                Commission / Payout Terms
              </label>
              <input
                type="text"
                value={editing.commissionNote}
                onChange={(e) =>
                  setEditing({ ...editing, commissionNote: e.target.value })
                }
                placeholder="e.g., Weekly Payout ($100 Min) or 30% Recurring"
                className="w-full border border-stone-rule px-3 py-1.5 text-xs text-ink"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-ink">
                Private Notes (Optional)
              </label>
              <textarea
                rows={2}
                value={editing.notes ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, notes: e.target.value })
                }
                placeholder="Manager contact, cookie window, best GEOs..."
                className="w-full resize-none border border-stone-rule px-3 py-1.5 text-xs text-ink"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-ink">
              <input
                type="checkbox"
                checked={editing.active}
                onChange={(e) =>
                  setEditing({ ...editing, active: e.target.checked })
                }
                className="h-4 w-4 accent-forest"
              />
              <span>Active partner link</span>
            </label>

            <div className="flex items-center justify-end gap-2 border-t border-stone-rule pt-4">
              <button
                type="button"
                onClick={() => {
                  setEditing(null);
                  setIsNew(false);
                }}
                className="border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-limestone"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-sky-jersey-gradient px-5 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                {isNew ? 'Save Partner Link' : 'Update Link'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}