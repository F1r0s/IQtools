'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Search, X } from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  getArticleHref,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

interface GlobalSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

function getCategoryIcon(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('ai') || lower.includes('automation')) return 'smart_toy';
  if (lower.includes('host')) return 'dns';
  if (lower.includes('money') || lower.includes('cpa')) return 'payments';
  return 'auto_awesome';
}

export default function GlobalSearchModal({
  isOpen,
  onClose,
}: GlobalSearchModalProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [posts, setPosts] = useState<EditorialPost[]>(DEFAULT_EDITORIAL_POSTS);

  useEffect(() => {
    if (!isOpen) return;
    try {
      const raw = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizePosts(JSON.parse(raw));
        if (parsed && parsed.length > 0) setPosts(parsed);
      }
    } catch {
      // Keep default posts
    }

    const timer = setTimeout(() => inputRef.current?.focus(), 40);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const results = useMemo(() => {
    const published = posts.filter((p) => p.status === 'published');
    const q = query.trim().toLowerCase();
    return published
      .filter((post) => {
        const matchesCat =
          selectedCategory === 'All' || post.category === selectedCategory;
        if (!matchesCat) return false;
        if (!q) return true;
        return (
          post.title.toLowerCase().includes(q) ||
          post.excerpt.toLowerCase().includes(q) ||
          post.tag.toLowerCase().includes(q) ||
          post.category.toLowerCase().includes(q) ||
          (post.focusKeyword ?? '').toLowerCase().includes(q)
        );
      })
      .slice(0, 8);
  }, [posts, query, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-ink/50 px-4 pt-16 backdrop-blur-[2px] sm:pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Search IQTools articles"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl overflow-hidden border border-stone-rule bg-white shadow-2xl">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-stone-rule px-4 py-3.5">
          <Search className="h-5 w-5 shrink-0 text-forest" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 2027 AI automation, web hosting, OGAds, CPA guides..."
            className="w-full bg-transparent text-sm text-ink placeholder:text-ink-muted/75 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-stone-rule text-ink-muted hover:border-ink hover:text-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Category Filter Pills */}
        <div className="flex flex-wrap items-center gap-1.5 border-b border-stone-rule bg-limestone/60 px-4 py-2.5">
          {['All', ...POST_CATEGORIES].map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                  active
                    ? 'bg-forest text-white'
                    : 'border border-stone-rule bg-white text-ink-muted hover:border-sky-border hover:text-ink'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Results List */}
        <div className="max-h-[58vh] divide-y divide-stone-rule overflow-y-auto">
          {results.length === 0 ? (
            <div className="px-6 py-10 text-center text-sm text-ink-muted">
              No 2027 guides matched &ldquo;{query}&rdquo;. Try searching{' '}
              <strong>n8n</strong>, <strong>Cloudways</strong>, or{' '}
              <strong>CPA</strong>.
            </div>
          ) : (
            results.map((post) => (
              <Link
                key={post.id}
                href={getArticleHref(post)}
                onClick={onClose}
                className="group flex items-start gap-3.5 px-4 py-3.5 transition-colors hover:bg-sky-soft/50"
              >
                <div className="h-14 w-20 shrink-0 overflow-hidden border border-stone-rule bg-sky-soft">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest">
                    <MaterialIcon
                      name={post.icon || getCategoryIcon(post.category)}
                      size={12}
                    />
                    <span>{post.tag}</span>
                  </div>
                  <div className="line-clamp-1 text-sm font-bold text-ink group-hover:text-forest group-hover:underline">
                    {post.title}
                  </div>
                  <p className="line-clamp-1 text-xs text-ink-muted">
                    {post.excerpt}
                  </p>
                </div>
                <ArrowRight
                  className="mt-2 h-4 w-4 shrink-0 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-forest"
                  aria-hidden="true"
                />
              </Link>
            ))
          )}
        </div>

        {/* Footer Strip */}
        <div className="flex items-center justify-between border-t border-stone-rule bg-limestone/60 px-4 py-2.5 text-[11px] text-ink-muted">
          <span>Press ESC to close</span>
          <Link
            href="/latest"
            onClick={onClose}
            className="inline-flex items-center gap-1 font-bold text-forest hover:underline"
          >
            <span>Browse All Latest Guides</span>
            <ArrowRight className="h-3 w-3" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </div>
  );
}