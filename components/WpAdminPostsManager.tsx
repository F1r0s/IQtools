'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  Flame,
  Heading2,
  List,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import { readAndCompressImageFile } from '@/lib/image-upload';
import {
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  cloneDefaultPosts,
  createEmptyPost,
  getArticleHref,
  slugifyTitle,
  type ArticleFaqItem,
  type EditorialPost,
  type PostCategory,
} from '@/lib/posts-schema';

interface WpAdminPostsManagerProps {
  posts: EditorialPost[];
  onPostsChange: (next: EditorialPost[]) => void;
}

function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 210));
  return `${mins} min read`;
}

export default function WpAdminPostsManager({
  posts,
  onPostsChange,
}: WpAdminPostsManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<
    'all' | 'published' | 'draft'
  >('all');
  const [editingPost, setEditingPost] = useState<EditorialPost | null>(null);
  const [prosDraft, setProsDraft] = useState('');
  const [consDraft, setConsDraft] = useState('');
  const [faqsDraft, setFaqsDraft] = useState<ArticleFaqItem[]>([]);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function openEditor(post: EditorialPost, isNew: boolean) {
    setEditingPost({ ...post });
    setProsDraft((post.pros ?? []).join('\n'));
    setConsDraft((post.cons ?? []).join('\n'));
    setFaqsDraft((post.faqs ?? []).map((f) => ({ ...f })));
    setIsCreatingNew(isNew);
    setUploadError(null);
    setNotice(null);
  }

  function closeEditor() {
    setEditingPost(null);
    setIsCreatingNew(false);
    setUploadError(null);
  }

  function persistPosts(next: EditorialPost[], message?: string) {
    onPostsChange(next);
    try {
      window.localStorage.setItem(LOCAL_POSTS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
    if (message) setNotice(message);
  }

  function handleStartNew() {
    const fresh = createEmptyPost('AI & Automation');
    openEditor(fresh, true);
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editingPost) return;
    setUploadBusy(true);
    setUploadError(null);

    try {
      const dataUrl = await readAndCompressImageFile(file);
      setEditingPost({ ...editingPost, imageUrl: dataUrl });
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : 'Unable to upload image.'
      );
    } finally {
      setUploadBusy(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  function appendContentSnippet(snippet: string) {
    if (!editingPost) return;
    const base = editingPost.content.trimEnd();
    const nextContent = base ? `${base}\n\n${snippet}` : snippet;
    setEditingPost({
      ...editingPost,
      content: nextContent,
      readTime: estimateReadTime(nextContent),
    });
  }

  function handleSavePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingPost) return;

    const cleanTitle = editingPost.title.trim() || 'Untitled 2027 Guide';
    const cleanSlug = slugifyTitle(editingPost.slug || cleanTitle);
    const cleanContent =
      editingPost.content.trim() ||
      `## Overview\n\n${editingPost.excerpt.trim() || cleanTitle}`;

    const pros = prosDraft
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const cons = consDraft
      .split(/\r?\n/)
      .map((line) => line.trim())
      .filter(Boolean);
    const faqs = faqsDraft
      .map((item) => ({
        question: item.question.trim(),
        answer: item.answer.trim(),
      }))
      .filter((item) => item.question.length > 0 && item.answer.length > 0);

    const cleaned: EditorialPost = {
      ...editingPost,
      title: cleanTitle,
      slug: cleanSlug,
      excerpt: editingPost.excerpt.trim(),
      content: cleanContent,
      verdict: editingPost.verdict?.trim() || undefined,
      pros: pros.length > 0 ? pros : undefined,
      cons: cons.length > 0 ? cons : undefined,
      ctaLabel: editingPost.ctaLabel?.trim() || undefined,
      ctaUrl: editingPost.ctaUrl?.trim() || undefined,
      faqs: faqs.length > 0 ? faqs : undefined,
      tag:
        editingPost.tag.trim().toUpperCase() ||
        editingPost.category.toUpperCase(),
      author: editingPost.author.trim() || 'Salim Conte',
      readTime: editingPost.readTime.trim() || estimateReadTime(cleanContent),
      href: `/article?slug=${encodeURIComponent(cleanSlug)}`,
      imageUrl:
        editingPost.imageUrl.trim() ||
        `https://picsum.photos/seed/${editingPost.id}/800/500`,
      badge: editingPost.badge?.trim() || undefined,
    };

    const next = isCreatingNew
      ? [cleaned, ...posts]
      : posts.map((p) => (p.id === cleaned.id ? cleaned : p));

    persistPosts(
      next,
      isCreatingNew
        ? `Published "${cleaned.title}" — live at /article?slug=${cleaned.slug}`
        : `Updated "${cleaned.title}" — live at /article?slug=${cleaned.slug}`
    );
    closeEditor();
  }

  function handleDeletePost(id: string, title: string) {
    if (posts.length <= 1) {
      setNotice('Keep at least 1 post so homepage sections have content.');
      return;
    }
    const next = posts.filter((p) => p.id !== id);
    if (editingPost?.id === id) {
      closeEditor();
    }
    persistPosts(next, `Moved "${title}" to trash.`);
  }

  function handleToggleFlag(id: string, field: 'featured' | 'trending') {
    const next = posts.map((p) =>
      p.id === id ? { ...p, [field]: !p[field] } : p
    );
    persistPosts(next);
  }

  function handleResetSamplePosts() {
    const defaults = cloneDefaultPosts();
    try {
      window.localStorage.removeItem(LOCAL_POSTS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
    onPostsChange(defaults);
    closeEditor();
    setNotice('Restored default 2027 IQTools sample articles.');
  }

  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;

  const filteredPosts = posts.filter((post) => {
    const matchesStatus =
      statusFilter === 'all' || post.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'All' || post.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      post.title.toLowerCase().includes(q) ||
      post.slug.toLowerCase().includes(q) ||
      post.tag.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {/* WordPress Posts Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-bold text-ink">Blog Posts &amp; Articles</h2>
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Write New Article</span>
          </button>
          <button
            type="button"
            onClick={handleResetSamplePosts}
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink-muted hover:border-ink hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset Defaults</span>
          </button>
        </div>

        <div className="flex items-center gap-3 text-xs">
          {(
            [
              { id: 'all', label: `All (${posts.length})` },
              { id: 'published', label: `Published (${publishedCount})` },
              { id: 'draft', label: `Drafts (${draftCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`font-semibold transition-colors ${
                statusFilter === tab.id
                  ? 'text-forest underline underline-offset-4'
                  : 'text-ink-muted hover:text-ink'
              }`}
            >
              {tab.label}
            </button>
          ))}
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
            aria-label="Dismiss notice"
            className="text-forest hover:opacity-75"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-limestone px-4 py-2.5">
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="wp-cat-filter"
            className="text-xs font-semibold text-ink"
          >
            Category:
          </label>
          <select
            id="wp-cat-filter"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
          >
            <option value="All">All Categories</option>
            {POST_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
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
            placeholder="Search articles or slugs..."
            className="w-full border border-stone-rule bg-white py-1.5 pl-8 pr-3 text-xs text-ink"
          />
        </div>
      </div>

      {/* Main Split: Posts Table + Full WordPress Article Editor */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className={editingPost ? 'xl:col-span-6' : 'xl:col-span-12'}>
          <div className="overflow-x-auto border border-stone-rule bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-rule bg-limestone text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Article</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Flags</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-rule">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-8 text-center text-ink-muted"
                    >
                      No posts match your filter.
                    </td>
                  </tr>
                ) : (
                  filteredPosts.map((post) => {
                    const isSelected = editingPost?.id === post.id;
                    return (
                      <tr
                        key={post.id}
                        className={`align-middle transition-colors ${
                          isSelected ? 'bg-sky-soft/60' : 'hover:bg-limestone/40'
                        }`}
                      >
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-3">
                            <img
                              src={post.imageUrl}
                              alt={post.title}
                              className="h-11 w-16 shrink-0 border border-stone-rule object-cover"
                            />
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => openEditor(post, false)}
                                className="line-clamp-1 text-left text-xs font-bold text-ink hover:text-forest hover:underline"
                              >
                                {post.title}
                              </button>
                              <div className="mt-0.5 truncate font-mono text-[10px] text-ink-muted">
                                /article?slug={post.slug}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <span className="inline-flex items-center gap-1 rounded bg-sky-soft px-2 py-0.5 text-[10px] font-bold text-forest">
                            <MaterialIcon
                              name={
                                post.category.includes('AI')
                                  ? 'smart_toy'
                                  : post.category.includes('Hosting')
                                    ? 'dns'
                                    : post.category.includes('Money')
                                      ? 'payments'
                                      : 'article'
                              }
                              size={12}
                            />
                            <span>{post.category}</span>
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3">
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              title="Toggle Featured"
                              onClick={() => handleToggleFlag(post.id, 'featured')}
                              className={`flex h-6 w-6 items-center justify-center border ${
                                post.featured
                                  ? 'border-sky-border bg-sky-soft text-forest'
                                  : 'border-stone-rule bg-white text-ink-muted/40 hover:text-ink'
                              }`}
                            >
                              <Star className="h-3 w-3" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              title="Toggle Trending"
                              onClick={() => handleToggleFlag(post.id, 'trending')}
                              className={`flex h-6 w-6 items-center justify-center border ${
                                post.trending
                                  ? 'border-sky-border bg-sky-soft text-forest'
                                  : 'border-stone-rule bg-white text-ink-muted/40 hover:text-ink'
                              }`}
                            >
                              <Flame className="h-3 w-3" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <Link
                              href={getArticleHref(post)}
                              target="_blank"
                              title="Open live article"
                              className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-forest hover:border-forest hover:bg-sky-soft"
                            >
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                            <button
                              type="button"
                              aria-label={`Edit ${post.title}`}
                              onClick={() => openEditor(post, false)}
                              className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-forest hover:text-forest"
                            >
                              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${post.title}`}
                              onClick={() => handleDeletePost(post.id, post.title)}
                              className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-ink hover:text-ink"
                            >
                              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Full WordPress Blog Article Editor Drawer */}
        {editingPost && (
          <form
            onSubmit={handleSavePost}
            className="max-h-[82vh] space-y-4 overflow-y-auto border border-stone-rule bg-white p-5 xl:col-span-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-rule pb-3">
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-bold text-ink">
                  {isCreatingNew ? 'Write New Blog Article' : 'Edit Blog Article'}
                </h3>
                {!isCreatingNew && (
                  <Link
                    href={getArticleHref(editingPost)}
                    target="_blank"
                    className="inline-flex items-center gap-1 rounded bg-sky-soft px-2 py-0.5 text-[10px] font-bold text-forest hover:underline"
                  >
                    <span>Open Live Page</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </Link>
                )}
              </div>
              <button
                type="button"
                onClick={closeEditor}
                aria-label="Close editor"
                className="flex h-7 w-7 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {/* Title & Slug */}
            <div className="space-y-3">
              <div className="space-y-1">
                <label
                  htmlFor="wp-post-title"
                  className="block text-xs font-bold text-ink"
                >
                  Article Headline
                </label>
                <input
                  id="wp-post-title"
                  type="text"
                  value={editingPost.title}
                  onChange={(e) => {
                    const nextTitle = e.target.value;
                    setEditingPost({
                      ...editingPost,
                      title: nextTitle,
                      slug: isCreatingNew
                        ? slugifyTitle(nextTitle)
                        : editingPost.slug,
                    });
                  }}
                  className="w-full border border-stone-rule bg-white px-3 py-2 text-sm font-semibold text-ink"
                  required
                />
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label
                    htmlFor="wp-post-slug"
                    className="text-xs font-bold text-ink"
                  >
                    Article URL Slug
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingPost({
                        ...editingPost,
                        slug: slugifyTitle(editingPost.title),
                      })
                    }
                    className="text-[10px] font-bold text-forest hover:underline"
                  >
                    Generate from title
                  </button>
                </div>
                <div className="flex items-center border border-stone-rule bg-limestone/60">
                  <span className="px-2.5 font-mono text-[11px] text-ink-muted">
                    /article?slug=
                  </span>
                  <input
                    id="wp-post-slug"
                    type="text"
                    value={editingPost.slug}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        slug: slugifyTitle(e.target.value),
                      })
                    }
                    className="w-full bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
                    required
                  />
                </div>
              </div>
            </div>

            {/* Featured Photo Upload + URL */}
            <div className="space-y-2 border-t border-stone-rule pt-3">
              <label className="block text-xs font-bold text-ink">
                Featured Blog Image (Stable Hero Photo)
              </label>
              <div className="flex flex-col gap-3 sm:flex-row">
                <img
                  src={editingPost.imageUrl}
                  alt="Hero preview"
                  className="h-24 w-36 shrink-0 border border-stone-rule object-cover"
                />
                <div className="flex-1 space-y-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    disabled={uploadBusy}
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex w-full items-center justify-center gap-1.5 border border-dashed border-sky-border bg-sky-soft/60 px-3 py-2 text-xs font-bold text-forest hover:bg-sky-soft"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>
                      {uploadBusy ? 'Optimizing...' : 'Upload Photo from Device'}
                    </span>
                  </button>
                  <input
                    type="url"
                    value={
                      editingPost.imageUrl.startsWith('data:image/')
                        ? ''
                        : editingPost.imageUrl
                    }
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, imageUrl: e.target.value })
                    }
                    placeholder="Or paste image URL (https://...)"
                    className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-[11px] text-ink"
                  />
                  {uploadError && (
                    <p className="text-[11px] text-red-600">{uploadError}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Excerpt & Category Metadata */}
            <div className="space-y-3 border-t border-stone-rule pt-3">
              <div className="space-y-1">
                <label
                  htmlFor="wp-post-excerpt"
                  className="block text-xs font-bold text-ink"
                >
                  Short Intro / Excerpt (Shown on Homepage &amp; Article Top)
                </label>
                <textarea
                  id="wp-post-excerpt"
                  rows={2}
                  value={editingPost.excerpt}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, excerpt: e.target.value })
                  }
                  className="w-full resize-none border border-stone-rule bg-white px-3 py-2 text-xs text-ink"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Category
                  </label>
                  <select
                    value={editingPost.category}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        category: e.target.value as PostCategory,
                      })
                    }
                    className="w-full border border-stone-rule bg-white px-2 py-1.5 text-xs text-ink"
                  >
                    {POST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Tag Label
                  </label>
                  <input
                    type="text"
                    value={editingPost.tag}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, tag: e.target.value })
                    }
                    className="w-full border border-stone-rule px-2 py-1.5 text-xs text-ink"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Status
                  </label>
                  <select
                    value={editingPost.status}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        status: e.target.value === 'draft' ? 'draft' : 'published',
                      })
                    }
                    className="w-full border border-stone-rule bg-white px-2 py-1.5 text-xs text-ink"
                  >
                    <option value="published">Published</option>
                    <option value="draft">Draft</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Full Blog Content Writer */}
            <div className="space-y-2 border-t border-stone-rule pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label
                  htmlFor="wp-post-content"
                  className="text-xs font-bold text-ink"
                >
                  Full Blog Article Body
                </label>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      appendContentSnippet('## New Section Heading\n\nWrite your paragraph here.')
                    }
                    className="inline-flex items-center gap-1 border border-stone-rule bg-limestone px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                  >
                    <Heading2 className="h-3 w-3" />
                    <span>+ Heading</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      appendContentSnippet('- Key takeaway point 1\n- Key takeaway point 2')
                    }
                    className="inline-flex items-center gap-1 border border-stone-rule bg-limestone px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                  >
                    <List className="h-3 w-3" />
                    <span>+ Bullets</span>
                  </button>
                </div>
              </div>
              <textarea
                id="wp-post-content"
                rows={9}
                value={editingPost.content}
                onChange={(e) =>
                  setEditingPost({
                    ...editingPost,
                    content: e.target.value,
                    readTime: estimateReadTime(e.target.value),
                  })
                }
                placeholder="Use ## Heading for Table of Contents sections, and - for bullet lists."
                className="w-full resize-y border border-stone-rule bg-white px-3 py-2 font-mono text-xs leading-relaxed text-ink"
                required
              />
              <div className="flex items-center justify-between text-[10px] text-ink-muted">
                <span>
                  Tip: Lines starting with <code>## </code> automatically build
                  the article Table of Contents.
                </span>
                <span className="font-mono font-semibold text-forest">
                  {editingPost.readTime}
                </span>
              </div>
            </div>

            {/* 2027 Quick Verdict & Affiliate CTA Box */}
            <div className="space-y-3 border-t border-stone-rule pt-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-ink">
                  2027 Quick Verdict Box (Optional — Great for SEO &amp; Conversions)
                </label>
                <textarea
                  rows={2}
                  value={editingPost.verdict ?? ''}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, verdict: e.target.value })
                  }
                  placeholder="2-sentence summary answering the main question right away."
                  className="w-full resize-none border border-stone-rule px-3 py-2 text-xs text-ink"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Monetization CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={editingPost.ctaLabel ?? ''}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, ctaLabel: e.target.value })
                    }
                    placeholder="e.g., Join OGAds Free"
                    className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Affiliate / Partner Link URL
                  </label>
                  <input
                    type="text"
                    value={editingPost.ctaUrl ?? ''}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, ctaUrl: e.target.value })
                    }
                    placeholder="https://partner.com/?ref=iqtools"
                    className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                  />
                </div>
              </div>
            </div>

            {/* Pros & Cons */}
            <div className="grid grid-cols-1 gap-3 border-t border-stone-rule pt-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-forest">
                  Pros (One per line)
                </label>
                <textarea
                  rows={3}
                  value={prosDraft}
                  onChange={(e) => setProsDraft(e.target.value)}
                  placeholder="Fast weekly payouts&#10;Beginner-friendly approval"
                  className="w-full resize-none border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-ink-muted">
                  Cons (One per line)
                </label>
                <textarea
                  rows={3}
                  value={consDraft}
                  onChange={(e) => setConsDraft(e.target.value)}
                  placeholder="Requires traffic verification"
                  className="w-full resize-none border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
            </div>

            {/* FAQs Builder */}
            <div className="space-y-2 border-t border-stone-rule pt-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-ink">
                  Article FAQs ({faqsDraft.length})
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFaqsDraft([
                      ...faqsDraft,
                      { question: '', answer: '' },
                    ])
                  }
                  className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline"
                >
                  <Plus className="h-3 w-3" />
                  <span>Add FAQ</span>
                </button>
              </div>
              {faqsDraft.map((faq, idx) => (
                <div
                  key={idx}
                  className="space-y-1.5 border border-stone-rule bg-limestone/40 p-2.5"
                >
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={faq.question}
                      onChange={(e) =>
                        setFaqsDraft((prev) =>
                          prev.map((item, i) =>
                            i === idx
                              ? { ...item, question: e.target.value }
                              : item
                          )
                        )
                      }
                      placeholder="Question..."
                      className="w-full border border-stone-rule bg-white px-2 py-1 text-xs font-semibold text-ink"
                    />
                    <button
                      type="button"
                      aria-label="Remove FAQ"
                      onClick={() =>
                        setFaqsDraft((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </div>
                  <textarea
                    rows={2}
                    value={faq.answer}
                    onChange={(e) =>
                      setFaqsDraft((prev) =>
                        prev.map((item, i) =>
                          i === idx ? { ...item, answer: e.target.value } : item
                        )
                      )
                    }
                    placeholder="Clear answer..."
                    className="w-full resize-none border border-stone-rule bg-white px-2 py-1 text-xs text-ink"
                  />
                </div>
              ))}
            </div>

            {/* Flags + Author + Save */}
            <div className="grid grid-cols-2 gap-3 border-t border-stone-rule pt-3">
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-ink">
                  Author
                </label>
                <input
                  type="text"
                  value={editingPost.author}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, author: e.target.value })
                  }
                  className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label className="block text-[11px] font-bold text-ink">
                  Publish Date
                </label>
                <input
                  type="text"
                  value={editingPost.date}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, date: e.target.value })
                  }
                  className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-rule pt-4">
              <div className="flex items-center gap-4 text-xs text-ink">
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(editingPost.featured)}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        featured: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Featured</span>
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={Boolean(editingPost.trending)}
                    onChange={(e) =>
                      setEditingPost({
                        ...editingPost,
                        trending: e.target.checked,
                      })
                    }
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Trending</span>
                </label>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={closeEditor}
                  className="border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-limestone"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-sky-jersey-gradient px-5 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  {isCreatingNew ? 'Publish Article' : 'Save Article'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}