'use client';

import { useState } from 'react';
import {
  Check,
  Flame,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import {
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  cloneDefaultPosts,
  createEmptyPost,
  type EditorialPost,
  type PostCategory,
} from '@/lib/posts-schema';

interface WpAdminPostsManagerProps {
  posts: EditorialPost[];
  onPostsChange: (next: EditorialPost[]) => void;
}

export default function WpAdminPostsManager({
  posts,
  onPostsChange,
}: WpAdminPostsManagerProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | 'published' | 'draft'>('all');
  const [editingPost, setEditingPost] = useState<EditorialPost | null>(null);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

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
    setEditingPost(fresh);
    setIsCreatingNew(true);
    setNotice(null);
  }

  function handleSavePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editingPost) return;

    const cleaned: EditorialPost = {
      ...editingPost,
      title: editingPost.title.trim() || 'Untitled 2027 Guide',
      excerpt: editingPost.excerpt.trim(),
      tag: editingPost.tag.trim().toUpperCase() || editingPost.category.toUpperCase(),
      author: editingPost.author.trim() || 'Salim Conte',
      href: editingPost.href.trim() || '/evaluations',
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
        ? `Published "${cleaned.title}" — live in your homepage sections.`
        : `Updated "${cleaned.title}".`
    );
    setEditingPost(null);
    setIsCreatingNew(false);
  }

  function handleDeletePost(id: string, title: string) {
    if (posts.length <= 1) {
      setNotice('Keep at least 1 post so homepage sections have content.');
      return;
    }
    const next = posts.filter((p) => p.id !== id);
    if (editingPost?.id === id) {
      setEditingPost(null);
      setIsCreatingNew(false);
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
    setEditingPost(null);
    setIsCreatingNew(false);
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
      post.tag.toLowerCase().includes(q) ||
      post.author.toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesQuery;
  });

  return (
    <div className="space-y-4">
      {/* WordPress Posts Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-5 py-3.5">
        <div className="flex flex-wrap items-center gap-3">
          <h2 className="text-lg font-bold text-ink">Posts</h2>
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1.5 border border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-forest-hover"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Add New Post</span>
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

        {/* WordPress Status Counters */}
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
          <label htmlFor="wp-cat-filter" className="text-xs font-semibold text-ink">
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
            placeholder="Search posts..."
            className="w-full border border-stone-rule bg-white py-1.5 pl-8 pr-3 text-xs text-ink"
          />
        </div>
      </div>

      {/* Main Split: WordPress Posts Table + Slide-In Post Editor */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        <div className={editingPost ? 'xl:col-span-7' : 'xl:col-span-12'}>
          <div className="overflow-x-auto border border-stone-rule bg-white">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-stone-rule bg-limestone text-[11px] font-bold uppercase tracking-wider text-ink-muted">
                  <th className="px-4 py-3">Post</th>
                  <th className="px-3 py-3">Category</th>
                  <th className="px-3 py-3">Flags</th>
                  <th className="px-3 py-3">Status</th>
                  <th className="px-3 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-rule">
                {filteredPosts.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-ink-muted">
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
                                onClick={() => {
                                  setEditingPost({ ...post });
                                  setIsCreatingNew(false);
                                }}
                                className="line-clamp-1 text-left text-xs font-bold text-ink hover:text-forest hover:underline"
                              >
                                {post.title}
                              </button>
                              <div className="mt-0.5 text-[11px] text-ink-muted">
                                {post.author} · {post.date} · {post.readTime}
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
                          <div className="flex items-center gap-1.5">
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
                        <td className="whitespace-nowrap px-3 py-3">
                          <span
                            className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              post.status === 'published'
                                ? 'bg-sky-soft text-forest'
                                : 'bg-limestone text-ink-muted'
                            }`}
                          >
                            {post.status}
                          </span>
                        </td>
                        <td className="whitespace-nowrap px-3 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              aria-label={`Edit ${post.title}`}
                              onClick={() => {
                                setEditingPost({ ...post });
                                setIsCreatingNew(false);
                              }}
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

        {/* Right Side WordPress Post Editor Drawer */}
        {editingPost && (
          <form
            onSubmit={handleSavePost}
            className="space-y-4 border border-stone-rule bg-white p-5 xl:col-span-5"
          >
            <div className="flex items-center justify-between border-b border-stone-rule pb-3">
              <h3 className="text-sm font-bold text-ink">
                {isCreatingNew ? 'Add New Post' : 'Edit Post'}
              </h3>
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setIsCreatingNew(false);
                }}
                aria-label="Close editor"
                className="flex h-7 w-7 items-center justify-center border border-stone-rule text-ink-muted hover:text-ink"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="space-y-1">
              <label htmlFor="wp-post-title" className="block text-xs font-bold text-ink">
                Post Title
              </label>
              <input
                id="wp-post-title"
                type="text"
                value={editingPost.title}
                onChange={(e) =>
                  setEditingPost({ ...editingPost, title: e.target.value })
                }
                className="w-full border border-stone-rule bg-white px-3 py-2 text-sm font-semibold text-ink"
                required
              />
            </div>

            <div className="space-y-1">
              <label htmlFor="wp-post-excerpt" className="block text-xs font-bold text-ink">
                Excerpt / Deck
              </label>
              <textarea
                id="wp-post-excerpt"
                rows={3}
                value={editingPost.excerpt}
                onChange={(e) =>
                  setEditingPost({ ...editingPost, excerpt: e.target.value })
                }
                className="w-full resize-none border border-stone-rule bg-white px-3 py-2 text-xs text-ink"
              />
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="space-y-1">
                <label htmlFor="wp-post-cat" className="block text-xs font-bold text-ink">
                  Category
                </label>
                <select
                  id="wp-post-cat"
                  value={editingPost.category}
                  onChange={(e) =>
                    setEditingPost({
                      ...editingPost,
                      category: e.target.value as PostCategory,
                    })
                  }
                  className="w-full border border-stone-rule bg-white px-2.5 py-2 text-xs text-ink"
                >
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label htmlFor="wp-post-tag" className="block text-xs font-bold text-ink">
                  Micro-Tag Label
                </label>
                <input
                  id="wp-post-tag"
                  type="text"
                  value={editingPost.tag}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, tag: e.target.value })
                  }
                  placeholder="AI AUTOMATION"
                  className="w-full border border-stone-rule bg-white px-2.5 py-2 text-xs text-ink"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div className="space-y-1">
                <label htmlFor="wp-post-author" className="block text-xs font-bold text-ink">
                  Author
                </label>
                <input
                  id="wp-post-author"
                  type="text"
                  value={editingPost.author}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, author: e.target.value })
                  }
                  className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="wp-post-date" className="block text-xs font-bold text-ink">
                  Publish Date
                </label>
                <input
                  id="wp-post-date"
                  type="text"
                  value={editingPost.date}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, date: e.target.value })
                  }
                  className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="wp-post-status" className="block text-xs font-bold text-ink">
                  Status
                </label>
                <select
                  id="wp-post-status"
                  value={editingPost.status}
                  onChange={(e) =>
                    setEditingPost({
                      ...editingPost,
                      status: e.target.value === 'draft' ? 'draft' : 'published',
                    })
                  }
                  className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                >
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>
            </div>

            <div className="space-y-1">
              <label htmlFor="wp-post-href" className="block text-xs font-bold text-ink">
                Target Link / Affiliate URL
              </label>
              <input
                id="wp-post-href"
                type="text"
                value={editingPost.href}
                onChange={(e) =>
                  setEditingPost({ ...editingPost, href: e.target.value })
                }
                placeholder="/evaluations or https://..."
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="wp-post-img" className="block text-xs font-bold text-ink">
                Featured Image URL
              </label>
              <input
                id="wp-post-img"
                type="url"
                value={editingPost.imageUrl}
                onChange={(e) =>
                  setEditingPost({ ...editingPost, imageUrl: e.target.value })
                }
                className="w-full border border-stone-rule bg-white px-2.5 py-1.5 font-mono text-xs text-ink"
              />
              {editingPost.imageUrl && (
                <div className="overflow-hidden border border-stone-rule bg-limestone">
                  <img
                    src={editingPost.imageUrl}
                    alt="Thumbnail preview"
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-ink">
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editingPost.featured)}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, featured: e.target.checked })
                  }
                  className="h-4 w-4 accent-forest"
                />
                <span>Featured Series</span>
              </label>
              <label className="inline-flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={Boolean(editingPost.trending)}
                  onChange={(e) =>
                    setEditingPost({ ...editingPost, trending: e.target.checked })
                  }
                  className="h-4 w-4 accent-forest"
                />
                <span>Trending Now</span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 border-t border-stone-rule pt-4">
              <button
                type="button"
                onClick={() => {
                  setEditingPost(null);
                  setIsCreatingNew(false);
                }}
                className="border border-stone-rule bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-limestone"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-sky-jersey-gradient px-5 py-2 text-xs font-semibold text-white hover:opacity-95"
              >
                {isCreatingNew ? 'Publish Post' : 'Update Post'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}