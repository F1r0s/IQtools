'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ChevronRight, Search } from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import {
  CATEGORY_HUBS,
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  getArticleHref,
  getCategoryHref,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

function getCategoryIcon(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('ai') || lower.includes('automation')) return 'smart_toy';
  if (lower.includes('host')) return 'dns';
  if (lower.includes('money') || lower.includes('cpa')) return 'payments';
  return 'auto_awesome';
}

export default function LatestArchivePage() {
  const [posts, setPosts] = useState<EditorialPost[]>(DEFAULT_EDITORIAL_POSTS);
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [query, setQuery] = useState('');

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizePosts(JSON.parse(raw));
        if (parsed && parsed.length > 0) setPosts(parsed);
      }
    } catch {
      // Keep default posts
    }
  }, []);

  const filtered = useMemo(() => {
    const published = posts.filter((p) => p.status === 'published');
    const q = query.trim().toLowerCase();
    return published.filter((post) => {
      const matchesCat =
        selectedCategory === 'All' || post.category === selectedCategory;
      if (!matchesCat) return false;
      if (!q) return true;
      return (
        post.title.toLowerCase().includes(q) ||
        post.excerpt.toLowerCase().includes(q) ||
        post.tag.toLowerCase().includes(q) ||
        post.category.toLowerCase().includes(q)
      );
    });
  }, [posts, selectedCategory, query]);

  return (
    <section className="mx-auto max-w-[1160px] px-6 py-10 lg:py-12">
      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-xs text-ink-muted"
      >
        <Link href="/" className="font-semibold text-ink hover:text-forest">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-forest">Latest</span>
      </nav>

      {/* Lifehacker-Style Header */}
      <header className="mb-8 space-y-5 border-b border-stone-rule pb-8">
        <div className="flex items-center gap-3.5">
          <div className="flex shrink-0 items-center gap-2">
            <MaterialIcon name="schedule" size={20} className="text-sky-border" />
            <h1 className="text-2xl font-bold uppercase tracking-[0.06em] text-ink sm:text-3xl">
              Latest 2027 Guides
            </h1>
          </div>
          <div className="h-[2px] flex-1 bg-sky-jersey/55" />
          <span className="shrink-0 font-mono text-xs font-semibold text-forest">
            {filtered.length} articles
          </span>
        </div>

        <p className="max-w-3xl text-sm leading-relaxed text-ink-muted sm:text-base">
          Every new 2027 AI automation audit, web hosting speed test, and CPA
          monetization guide published on IQTools in chronological order.
        </p>

        {/* Filter Pills + Live Search */}
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex flex-wrap items-center gap-2">
            {['All', ...POST_CATEGORIES].map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`border px-3 py-1.5 text-xs font-semibold transition-colors ${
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
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Filter latest guides..."
              className="w-full border border-stone-rule bg-white py-1.5 pl-9 pr-3 text-xs text-ink"
            />
          </div>
        </div>
      </header>

      {/* Main Feed + Topic Hubs Sidebar */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="divide-y divide-stone-rule lg:col-span-8">
          {filtered.length === 0 ? (
            <div className="border border-stone-rule bg-limestone/40 p-8 text-center text-sm text-ink-muted">
              No articles matched your filter.
            </div>
          ) : (
            filtered.map((post) => (
              <article
                key={post.id}
                className="flex flex-col gap-4 py-6 first:pt-0 sm:flex-row sm:items-start"
              >
                {/* Stable Non-Clickable Thumbnail */}
                <div className="aspect-[16/10] w-full shrink-0 overflow-hidden border border-stone-rule bg-sky-soft sm:h-[130px] sm:w-[210px]">
                  <img
                    src={post.imageUrl}
                    alt={post.title}
                    className="h-full w-full object-cover"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-2">
                  <Link
                    href={getCategoryHref(post.category)}
                    className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest hover:underline"
                  >
                    <MaterialIcon
                      name={post.icon || getCategoryIcon(post.category)}
                      size={13}
                    />
                    <span>{post.tag}</span>
                  </Link>

                  <h2 className="text-lg font-bold leading-snug text-ink sm:text-xl">
                    <Link
                      href={getArticleHref(post)}
                      className="hover:text-forest hover:underline hover:underline-offset-4"
                    >
                      {post.title}
                    </Link>
                  </h2>

                  <p className="text-xs leading-relaxed text-ink-muted sm:text-sm">
                    {post.excerpt}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 text-[11px] text-ink-muted">
                    <span className="font-semibold text-ink">{post.author}</span>
                    <span aria-hidden="true">·</span>
                    <span>{post.date}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono">{post.readTime}</span>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>

        {/* Right Sidebar: Browse Topic Hubs */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="border border-stone-rule bg-limestone/40 p-5">
            <h2 className="mb-3 text-xs font-bold uppercase tracking-wider text-ink">
              Browse Topic Hubs
            </h2>
            <div className="space-y-2">
              {CATEGORY_HUBS.map((hub) => (
                <Link
                  key={hub.slug}
                  href={`/category/${hub.slug}`}
                  className="flex items-center justify-between border border-stone-rule bg-white px-3.5 py-2.5 text-xs font-semibold text-ink transition-colors hover:border-sky-jersey hover:text-forest"
                >
                  <span className="inline-flex items-center gap-2">
                    <MaterialIcon
                      name={hub.icon}
                      size={16}
                      className="text-forest"
                    />
                    <span>{hub.category}</span>
                  </span>
                  <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
                </Link>
              ))}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}