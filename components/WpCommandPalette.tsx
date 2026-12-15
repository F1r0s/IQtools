'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Command, Search, X } from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import type { EditorialPost } from '@/lib/posts-schema';

export type AdminPaletteAction =
  | { type: 'navigate'; section: string }
  | { type: 'edit-post'; postId: string }
  | { type: 'export-backup' }
  | { type: 'visit-site' };

interface WpCommandPaletteProps {
  isOpen: boolean;
  posts: EditorialPost[];
  onClose: () => void;
  onExecute: (action: AdminPaletteAction) => void;
}

const ADMIN_COMMANDS: {
  id: string;
  label: string;
  hint: string;
  icon: string;
  action: AdminPaletteAction;
}[] = [
  {
    id: 'cmd-dashboard',
    label: 'Go to Dashboard',
    hint: 'Overview, Quick Draft & Activity',
    icon: 'dashboard',
    action: { type: 'navigate', section: 'dashboard' },
  },
  {
    id: 'cmd-posts',
    label: 'Go to Posts & Articles',
    hint: 'Write, Quick Edit, Trash & Revisions',
    icon: 'article',
    action: { type: 'navigate', section: 'posts' },
  },
  {
    id: 'cmd-media',
    label: 'Open Media Library',
    hint: 'Upload & reuse screenshots and banners',
    icon: 'photo_library',
    action: { type: 'navigate', section: 'media' },
  },
  {
    id: 'cmd-builder',
    label: 'Open Page Builder',
    hint: 'Customize Homepage, Navbar & All Pages',
    icon: 'dashboard_customize',
    action: { type: 'navigate', section: 'builder' },
  },
  {
    id: 'cmd-banners',
    label: 'Open Banners & Ads',
    hint: 'Google AdSense & Affiliate placements',
    icon: 'campaign',
    action: { type: 'navigate', section: 'banners' },
  },
  {
    id: 'cmd-affiliates',
    label: 'Open Affiliate & CPA Links',
    hint: 'Manage OGAds, MaxBounty & Hosting links',
    icon: 'link',
    action: { type: 'navigate', section: 'affiliates' },
  },
  {
    id: 'cmd-settings',
    label: 'Open Settings & GitHub Publish',
    hint: '1-Click Cloudflare Auto-Deploy & Backup',
    icon: 'settings',
    action: { type: 'navigate', section: 'settings' },
  },
  {
    id: 'cmd-backup',
    label: 'Export Full JSON Backup',
    hint: 'Download complete IQTools CMS backup',
    icon: 'download',
    action: { type: 'export-backup' },
  },
  {
    id: 'cmd-visit',
    label: 'Visit Live IQTools Website',
    hint: 'Open public homepage in new tab',
    icon: 'open_in_new',
    action: { type: 'visit-site' },
  },
];

export default function WpCommandPalette({
  isOpen,
  posts,
  onClose,
  onExecute,
}: WpCommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    const t = setTimeout(() => inputRef.current?.focus(), 30);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const filteredCommands = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return ADMIN_COMMANDS;
    return ADMIN_COMMANDS.filter(
      (c) =>
        c.label.toLowerCase().includes(q) || c.hint.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredPosts = useMemo(() => {
    const q = query.trim().toLowerCase();
    const active = posts.filter((p) => p.status !== 'trash');
    if (!q) return active.slice(0, 4);
    return active
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.slug.toLowerCase().includes(q)
      )
      .slice(0, 5);
  }, [posts, query]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/55 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="WordPress Admin Command Palette"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-xl overflow-hidden border border-stone-rule bg-white shadow-2xl">
        <div className="flex items-center gap-3 border-b border-stone-rule px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a screen, action, or blog post..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded border border-stone-rule text-ink-muted hover:text-ink"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {filteredCommands.length > 0 && (
            <div className="mb-2">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                Admin Screens &amp; Actions
              </div>
              {filteredCommands.map((cmd) => (
                <button
                  key={cmd.id}
                  type="button"
                  onClick={() => {
                    onExecute(cmd.action);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded px-2.5 py-2 text-left transition-colors hover:bg-sky-soft"
                >
                  <div className="flex items-center gap-2.5">
                    <MaterialIcon
                      name={cmd.icon}
                      size={17}
                      className="text-forest"
                    />
                    <div>
                      <div className="text-xs font-bold text-ink">
                        {cmd.label}
                      </div>
                      <div className="text-[11px] text-ink-muted">
                        {cmd.hint}
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 text-ink-muted" />
                </button>
              ))}
            </div>
          )}

          {filteredPosts.length > 0 && (
            <div className="border-t border-stone-rule pt-2">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                Jump Directly to Article Editor
              </div>
              {filteredPosts.map((post) => (
                <button
                  key={post.id}
                  type="button"
                  onClick={() => {
                    onExecute({ type: 'edit-post', postId: post.id });
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded px-2.5 py-2 text-left transition-colors hover:bg-sky-soft"
                >
                  <div className="min-w-0">
                    <div className="truncate text-xs font-semibold text-ink">
                      {post.title}
                    </div>
                    <div className="font-mono text-[10px] text-ink-muted">
                      {post.category} · {post.status}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-muted" />
                </button>
              ))}
            </div>
          )}

          {filteredCommands.length === 0 && filteredPosts.length === 0 && (
            <div className="px-4 py-8 text-center text-xs text-ink-muted">
              No admin commands or posts matched &ldquo;{query}&rdquo;.
            </div>
          )}
        </div>

        <div className="flex items-center justify-between border-t border-stone-rule bg-limestone/60 px-4 py-2 text-[10px] text-ink-muted">
          <span className="inline-flex items-center gap-1">
            <Command className="h-3 w-3" />
            <span>Shortcut: Ctrl+K / ⌘K</span>
          </span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  );
}