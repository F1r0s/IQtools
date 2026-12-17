'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  Columns2,
  Eye,
  Bold,
  CalendarClock,
  Flame,
  Heading2,
  History,
  ImagePlus,
  Italic,
  Link2,
  List,
  Monitor,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Smartphone,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import ArticleSeoAssistant from '@/components/ArticleSeoAssistant';
import BlogArticleClient from '@/components/BlogArticleClient';
import MaterialIcon from '@/components/MaterialIcon';
import ViewportPreviewFrame, {
  type PreviewDevice,
} from '@/components/ViewportPreviewFrame';
import WpAdminMediaLibrary from '@/components/WpAdminMediaLibrary';
import { readAndOptimizeImageWithMeta } from '@/lib/image-upload';
import { addMediaItem, toSeoImageFilename } from '@/lib/media-library-schema';
import {
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  cloneDefaultPosts,
  createEmptyPost,
  getArticleHref,
  slugifyTitle,
  type ArticleFaqItem,
  type ArticleOfferCard,
  type ArticleRevision,
  type EditorialPost,
  type PostCategory,
  type PostStatus,
} from '@/lib/posts-schema';

interface WpAdminPostsManagerProps {
  posts: EditorialPost[];
  onPostsChange: (next: EditorialPost[]) => void;
  initialEditPostId?: string | null;
  onConsumeInitialEdit?: () => void;
}

type StudioViewMode = 'write' | 'split' | 'preview';

function estimateReadTime(content: string): string {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  const mins = Math.max(2, Math.ceil(words / 210));
  return `${mins} min read`;
}

export default function WpAdminPostsManager({
  posts,
  onPostsChange,
  initialEditPostId = null,
  onConsumeInitialEdit,
}: WpAdminPostsManagerProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<'all' | PostStatus>('all');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bulkAction, setBulkAction] = useState<string>('');
  const [quickEditId, setQuickEditId] = useState<string | null>(null);
  const [quickEditDraft, setQuickEditDraft] = useState<{
    title: string;
    slug: string;
    category: PostCategory;
    status: PostStatus;
    scheduledDate: string;
  } | null>(null);
  const [showRevisions, setShowRevisions] = useState(false);
  const [editingPost, setEditingPost] = useState<EditorialPost | null>(null);
  const [viewMode, setViewMode] = useState<StudioViewMode>('split');
  const [previewDevice, setPreviewDevice] = useState<PreviewDevice>('desktop');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [mediaPickerTarget, setMediaPickerTarget] = useState<
    null | 'cover' | 'inline'
  >(null);

  const [takeawaysDraft, setTakeawaysDraft] = useState('');
  const [offerCardsDraft, setOfferCardsDraft] = useState<ArticleOfferCard[]>([]);
  const [prosDraft, setProsDraft] = useState('');
  const [consDraft, setConsDraft] = useState('');
  const [faqsDraft, setFaqsDraft] = useState<ArticleFaqItem[]>([]);
  const [isCreatingNew, setIsCreatingNew] = useState(false);
  const [uploadBusy, setUploadBusy] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  function openEditor(
    post: EditorialPost,
    isNew: boolean,
    initialMode: StudioViewMode = 'split'
  ) {
    setEditingPost({ ...post });
    setTakeawaysDraft((post.keyTakeaways ?? []).join('\n'));
    setOfferCardsDraft((post.offerCards ?? []).map((c) => ({ ...c })));
    setProsDraft((post.pros ?? []).join('\n'));
    setConsDraft((post.cons ?? []).join('\n'));
    setFaqsDraft((post.faqs ?? []).map((f) => ({ ...f })));
    setIsCreatingNew(isNew);
    setViewMode(initialMode);
    setShowAdvanced(false);
    setUploadError(null);
    setNotice(null);
  }

  function closeEditor() {
    setEditingPost(null);
    setIsCreatingNew(false);
    setUploadError(null);
  }

  useEffect(() => {
    if (!initialEditPostId) return;
    const match = posts.find((p) => p.id === initialEditPostId);
    if (match) {
      openEditor(match, false, 'split');
    }
    onConsumeInitialEdit?.();
  }, [initialEditPostId, posts, onConsumeInitialEdit]);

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
    openEditor(fresh, true, 'split');
  }

  async function handlePhotoUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !editingPost) return;
    setUploadBusy(true);
    setUploadError(null);

    try {
      const optimized = await readAndOptimizeImageWithMeta(file, 1200, 0.84);
      const cleanName =
        file.name.replace(/\.[^/.]+$/, '') || editingPost.title.slice(0, 40);
      addMediaItem(cleanName, optimized.dataUrl, {
        seoFilename: toSeoImageFilename(cleanName, optimized.mimeType),
        altText: editingPost.imageAlt || editingPost.title.slice(0, 120),
        width: optimized.width,
        height: optimized.height,
      });
      setEditingPost({
        ...editingPost,
        imageUrl: optimized.dataUrl,
        imageAlt: editingPost.imageAlt || cleanName.replace(/[-_]+/g, ' '),
      });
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

  // Live merged draft object so Live Preview reflects pros, cons, FAQs & text on every keystroke
  const livePreviewPost = useMemo<EditorialPost | null>(() => {
    if (!editingPost) return null;
    const pros = prosDraft
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const cons = consDraft
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const faqs = faqsDraft
      .map((f) => ({ question: f.question.trim(), answer: f.answer.trim() }))
      .filter((f) => f.question && f.answer);

    const keyTakeaways = takeawaysDraft
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const offerCards = offerCardsDraft.filter((c) => c.name.trim().length > 0);

    return {
      ...editingPost,
      keyTakeaways: keyTakeaways.length > 0 ? keyTakeaways : undefined,
      offerCards: offerCards.length > 0 ? offerCards : undefined,
      pros: pros.length > 0 ? pros : undefined,
      cons: cons.length > 0 ? cons : undefined,
      faqs: faqs.length > 0 ? faqs : undefined,
    };
  }, [editingPost, takeawaysDraft, offerCardsDraft, prosDraft, consDraft, faqsDraft]);

  function handleSavePost(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!livePreviewPost) return;

    const cleanTitle = livePreviewPost.title.trim() || 'Untitled 2027 Guide';
    const cleanSlug = slugifyTitle(livePreviewPost.slug || cleanTitle);
    const cleanContent =
      livePreviewPost.content.trim() ||
      `## Overview\n\n${livePreviewPost.excerpt.trim() || cleanTitle}`;

    const previousPost = !isCreatingNew
      ? posts.find((p) => p.id === livePreviewPost.id)
      : undefined;

    let nextRevisions: ArticleRevision[] | undefined = livePreviewPost.revisions;
    if (
      previousPost &&
      (previousPost.title !== cleanTitle ||
        previousPost.content !== cleanContent ||
        previousPost.excerpt !== livePreviewPost.excerpt.trim())
    ) {
      const snapshot: ArticleRevision = {
        savedAt: new Date().toLocaleString('en-US', {
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
        }),
        title: previousPost.title,
        excerpt: previousPost.excerpt,
        content: previousPost.content,
        verdict: previousPost.verdict,
      };
      nextRevisions = [snapshot, ...(previousPost.revisions ?? [])].slice(0, 5);
    }

    const cleaned: EditorialPost = {
      ...livePreviewPost,
      title: cleanTitle,
      slug: cleanSlug,
      revisions: nextRevisions,
      scheduledDate:
        livePreviewPost.status === 'scheduled'
          ? livePreviewPost.scheduledDate?.trim() || '2027-01-01'
          : undefined,
      excerpt: livePreviewPost.excerpt.trim(),
      content: cleanContent,
      verdict: livePreviewPost.verdict?.trim() || undefined,
      ctaLabel: livePreviewPost.ctaLabel?.trim() || undefined,
      ctaUrl: livePreviewPost.ctaUrl?.trim() || undefined,
      seoTitle: livePreviewPost.seoTitle?.trim() || undefined,
      metaDescription: livePreviewPost.metaDescription?.trim() || undefined,
      focusKeyword: livePreviewPost.focusKeyword?.trim() || undefined,
      tag:
        livePreviewPost.tag.trim().toUpperCase() ||
        livePreviewPost.category.toUpperCase(),
      author: livePreviewPost.author.trim() || 'Salim Conte',
      readTime:
        livePreviewPost.readTime.trim() || estimateReadTime(cleanContent),
      href: `/article?slug=${encodeURIComponent(cleanSlug)}`,
      imageUrl:
        livePreviewPost.imageUrl.trim() ||
        `https://picsum.photos/seed/${livePreviewPost.id}/800/500`,
      badge: livePreviewPost.badge?.trim() || undefined,
    };

    const next = isCreatingNew
      ? [cleaned, ...posts]
      : posts.map((p) => (p.id === cleaned.id ? cleaned : p));

    persistPosts(
      next,
      isCreatingNew
        ? `Published "${cleaned.title}"!`
        : `Saved changes to "${cleaned.title}".`
    );
    closeEditor();
  }

  function handleMoveToTrash(id: string, title: string) {
    const next = posts.map((p) =>
      p.id === id ? { ...p, status: 'trash' as PostStatus } : p
    );
    if (editingPost?.id === id) closeEditor();
    if (quickEditId === id) {
      setQuickEditId(null);
      setQuickEditDraft(null);
    }
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    persistPosts(next, `Moved "${title}" to Trash. You can restore it anytime.`);
  }

  function handleRestorePost(id: string, title: string) {
    const next = posts.map((p) =>
      p.id === id ? { ...p, status: 'draft' as PostStatus } : p
    );
    persistPosts(next, `Restored "${title}" to Drafts.`);
  }

  function handlePermanentDelete(id: string, title: string) {
    if (posts.length <= 1) {
      setNotice('Keep at least 1 post in the CMS.');
      return;
    }
    const next = posts.filter((p) => p.id !== id);
    setSelectedIds((prev) => prev.filter((item) => item !== id));
    persistPosts(next, `Permanently deleted "${title}".`);
  }

  function handleEmptyTrash() {
    const remaining = posts.filter((p) => p.status !== 'trash');
    if (remaining.length === 0) {
      setNotice('Cannot empty trash when all posts are in trash.');
      return;
    }
    setSelectedIds([]);
    persistPosts(remaining, 'Emptied Trash permanently.');
  }

  function handleApplyBulkAction() {
    if (!bulkAction || selectedIds.length === 0) return;
    const idSet = new Set(selectedIds);

    if (bulkAction === 'delete-permanent') {
      const remaining = posts.filter((p) => !idSet.has(p.id));
      if (remaining.length === 0) {
        setNotice('Keep at least 1 post in the CMS.');
        return;
      }
      persistPosts(
        remaining,
        `Permanently deleted ${selectedIds.length} selected post(s).`
      );
    } else {
      const targetStatus = bulkAction as PostStatus;
      const next = posts.map((p) =>
        idSet.has(p.id) ? { ...p, status: targetStatus } : p
      );
      persistPosts(
        next,
        `Updated ${selectedIds.length} selected post(s) to "${targetStatus}".`
      );
    }

    setSelectedIds([]);
    setBulkAction('');
  }

  function openQuickEdit(post: EditorialPost) {
    setQuickEditId(post.id);
    setQuickEditDraft({
      title: post.title,
      slug: post.slug,
      category: post.category,
      status: post.status,
      scheduledDate: post.scheduledDate || '2027-01-01',
    });
  }

  function saveQuickEdit(id: string) {
    if (!quickEditDraft) return;
    const cleanTitle = quickEditDraft.title.trim() || 'Untitled Post';
    const cleanSlug = slugifyTitle(quickEditDraft.slug || cleanTitle);
    const next = posts.map((p) =>
      p.id === id
        ? {
            ...p,
            title: cleanTitle,
            slug: cleanSlug,
            href: `/article?slug=${encodeURIComponent(cleanSlug)}`,
            category: quickEditDraft.category,
            status: quickEditDraft.status,
            scheduledDate:
              quickEditDraft.status === 'scheduled'
                ? quickEditDraft.scheduledDate
                : undefined,
          }
        : p
    );
    setQuickEditId(null);
    setQuickEditDraft(null);
    persistPosts(next, `Quick-updated "${cleanTitle}".`);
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
    setNotice('Restored default 2027 IQTools articles.');
  }

  // Focused WordPress Gutenberg-Style Article Studio (Write | Split | Live Preview)
  if (editingPost && livePreviewPost) {
    return (
      <form onSubmit={handleSavePost} className="space-y-4">
        {/* Clean Top Studio Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-3">
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={closeEditor}
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-limestone px-3 py-1.5 text-xs font-semibold text-ink hover:border-forest hover:text-forest"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>All Posts</span>
            </button>
            <div>
              <div className="text-sm font-bold text-ink">
                {isCreatingNew ? 'New Blog Article' : 'Edit Blog Article'}
              </div>
              <div className="font-mono text-[10px] text-ink-muted">
                /article?slug={editingPost.slug}
              </div>
            </div>
          </div>

          {/* Write / Split / Live Preview Switcher */}
          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Editor view mode"
              className="inline-flex border border-stone-rule bg-white"
            >
              {(
                [
                  { id: 'write', label: 'Write', icon: Pencil },
                  { id: 'split', label: 'Split', icon: Columns2 },
                  { id: 'preview', label: 'Live Preview', icon: Eye },
                ] as const
              ).map((m) => {
                const Icon = m.icon;
                const active = viewMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setViewMode(m.id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-sky-jersey text-white'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>

            {viewMode !== 'write' && (
              <div className="inline-flex border border-stone-rule bg-white">
                <button
                  type="button"
                  onClick={() => setPreviewDevice('desktop')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold ${
                    previewDevice === 'desktop'
                      ? 'bg-forest text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Monitor className="h-3.5 w-3.5" />
                  <span>PC</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDevice('mobile')}
                  className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold ${
                    previewDevice === 'mobile'
                      ? 'bg-forest text-white'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  <Smartphone className="h-3.5 w-3.5" />
                  <span>Mobile</span>
                </button>
              </div>
            )}

            {!isCreatingNew && (
              <Link
                href={getArticleHref(editingPost)}
                target="_blank"
                className="inline-flex items-center gap-1 border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-forest hover:border-forest"
              >
                <span>Open Live</span>
                <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            )}

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-1.5 text-xs font-semibold text-white shadow-sm hover:opacity-95"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isCreatingNew ? 'Publish Article' : 'Save Changes'}</span>
            </button>
          </div>
        </div>

        {/* Studio Workspace */}
        <div
          className={`grid grid-cols-1 gap-5 ${
            viewMode === 'split' ? 'xl:grid-cols-12' : ''
          }`}
        >
          {/* Left: Clean WordPress Writer */}
          {viewMode !== 'preview' && (
            <div
              className={`space-y-5 border border-stone-rule bg-white p-5 ${
                viewMode === 'split' ? 'xl:col-span-5' : 'mx-auto w-full max-w-4xl'
              }`}
            >
              {/* Title & Slug */}
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-ink">
                    Article Title
                  </label>
                  <input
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
                    className="w-full border border-stone-rule px-3 py-2 text-base font-bold text-ink"
                    required
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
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
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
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
                      Status
                    </label>
                    <select
                      value={editingPost.status}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          status: e.target.value as PostStatus,
                        })
                      }
                      className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                    >
                      <option value="published">Published (Live)</option>
                      <option value="draft">Draft (Hidden)</option>
                      <option value="scheduled">Scheduled (2027)</option>
                      <option value="trash">Trash</option>
                    </select>
                  </div>
                </div>

                {editingPost.status === 'scheduled' && (
                  <div className="flex items-center gap-2 border border-sky-border/50 bg-sky-soft/45 px-3 py-2 text-xs">
                    <CalendarClock className="h-4 w-4 shrink-0 text-forest" />
                    <label className="font-bold text-ink">
                      Target Publish Date:
                    </label>
                    <input
                      type="date"
                      value={editingPost.scheduledDate || '2027-01-01'}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          scheduledDate: e.target.value,
                        })
                      }
                      className="border border-stone-rule bg-white px-2 py-1 font-mono text-xs text-ink"
                    />
                  </div>
                )}

                <div className="hidden">
                  <div>
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Short Intro Summary
                  </label>
                  <textarea
                    rows={2}
                    value={editingPost.excerpt}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, excerpt: e.target.value })
                    }
                    className="w-full resize-none border border-stone-rule px-3 py-2 text-xs text-ink"
                  />
                </div>
              </div>

              {/* Featured Photo Upload + SEO Image Alt Text */}
              <div className="space-y-2.5 border-t border-stone-rule pt-4">
                <label className="block text-xs font-bold text-ink">
                  Article Cover Photo
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={editingPost.imageUrl}
                    alt="Cover preview"
                    className="h-20 w-32 shrink-0 border border-stone-rule object-cover"
                  />
                  <div className="flex-1 space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                    <div className="grid grid-cols-2 gap-1.5">
                      <button
                        type="button"
                        disabled={uploadBusy}
                        onClick={() => fileInputRef.current?.click()}
                        className="inline-flex items-center justify-center gap-1 border border-dashed border-sky-border bg-sky-soft/60 px-2.5 py-2 text-[11px] font-bold text-forest hover:bg-sky-soft"
                      >
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadBusy ? 'Uploading...' : 'Upload PC'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMediaPickerTarget('cover')}
                        className="inline-flex items-center justify-center gap-1 bg-sky-jersey-gradient px-2.5 py-2 text-[11px] font-bold text-white hover:opacity-95"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        <span>Media Library</span>
                      </button>
                    </div>
                    <input
                      type="url"
                      value={
                        editingPost.imageUrl.startsWith('data:image/')
                          ? ''
                          : editingPost.imageUrl
                      }
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          imageUrl: e.target.value,
                        })
                      }
                      placeholder="Or paste photo URL..."
                      className="w-full border border-stone-rule px-2.5 py-1 font-mono text-[11px] text-ink"
                    />
                    {uploadError && (
                      <p className="text-[11px] text-red-600">{uploadError}</p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[11px] font-bold text-ink">
                    Cover Image SEO Alt Text (Google Images)
                  </label>
                  <input
                    type="text"
                    value={editingPost.imageAlt ?? ''}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, imageAlt: e.target.value })
                    }
                    placeholder="Describe the cover image naturally for Google Images..."
                    className="w-full border border-stone-rule bg-white px-2.5 py-1.5 text-xs text-ink"
                  />
                </div>
              </div>

              {/* Main Article Body with Man City Sky-Blue Rich Toolbar */}
              <div className="space-y-2 border-t border-stone-rule pt-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label className="text-xs font-bold text-ink">
                    Article Content
                  </label>
                  <div className="flex flex-wrap items-center gap-1">
                    <button
                      type="button"
                      title="Insert Heading"
                      onClick={() =>
                        appendContentSnippet(
                          '## New Section Heading\n\nWrite your paragraph here.'
                        )
                      }
                      className="inline-flex items-center gap-1 border border-stone-rule bg-sky-soft/50 px-2 py-1 text-[10px] font-semibold text-forest hover:border-forest"
                    >
                      <Heading2 className="h-3 w-3" />
                      <span>Heading</span>
                    </button>
                    <button
                      type="button"
                      title="Insert Bold"
                      onClick={() => appendContentSnippet('**Important highlight**')}
                      className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                    >
                      <Bold className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title="Insert Italic"
                      onClick={() => appendContentSnippet('*Emphasized note*')}
                      className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                    >
                      <Italic className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title="Insert Bullet List"
                      onClick={() =>
                        appendContentSnippet('- Key point one\n- Key point two')
                      }
                      className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                    >
                      <List className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      title="Insert Link"
                      onClick={() =>
                        appendContentSnippet(
                          '[Visit Partner Site](https://iqtools.com)'
                        )
                      }
                      className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2 py-1 text-[10px] font-semibold text-ink hover:border-forest"
                    >
                      <Link2 className="h-3 w-3" />
                      <span>Link</span>
                    </button>
                    <button
                      type="button"
                      title="Insert Step-by-Step Screenshot"
                      onClick={() => setMediaPickerTarget('inline')}
                      className="inline-flex items-center gap-1 bg-sky-jersey-gradient px-2.5 py-1 text-[10px] font-bold text-white hover:opacity-95"
                    >
                      <ImagePlus className="h-3 w-3" />
                      <span>+ Screenshot</span>
                    </button>
                  </div>
                </div>
                <textarea
                  rows={10}
                  value={editingPost.content}
                  onChange={(e) =>
                    setEditingPost({
                      ...editingPost,
                      content: e.target.value,
                      readTime: estimateReadTime(e.target.value),
                    })
                  }
                  className="w-full resize-y border border-stone-rule px-3 py-2 text-xs leading-relaxed text-ink"
                  required
                />
                <div className="flex justify-between text-[10px] text-ink-muted">
                  <span>Use ## for headings (auto-builds Table of Contents)</span>
                  <span className="font-mono font-semibold text-forest">
                    {editingPost.readTime}
                  </span>
                </div>
              </div>

              {/* Quick Verdict & Affiliate CTA */}
              <div className="space-y-3 border-t border-stone-rule pt-4">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-ink">
                    Quick Verdict Box
                  </label>
                  <textarea
                    rows={2}
                    value={editingPost.verdict ?? ''}
                    onChange={(e) =>
                      setEditingPost({ ...editingPost, verdict: e.target.value })
                    }
                    placeholder="2-sentence recommendation shown at the top of the article."
                    className="w-full resize-none border border-stone-rule px-3 py-2 text-xs text-ink"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      CTA Button Label
                    </label>
                    <input
                      type="text"
                      value={editingPost.ctaLabel ?? ''}
                      onChange={(e) =>
                        setEditingPost({
                          ...editingPost,
                          ctaLabel: e.target.value,
                        })
                      }
                      placeholder="e.g., Join OGAds Free"
                      className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      Affiliate / Partner Link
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

              {/* WordPress Revisions History (Rollback Earlier Edits) */}
              {editingPost.revisions && editingPost.revisions.length > 0 && (
                <div className="border-t border-stone-rule pt-3">
                  <button
                    type="button"
                    onClick={() => setShowRevisions((prev) => !prev)}
                    className="flex w-full items-center justify-between py-1 text-xs font-bold text-ink hover:text-forest"
                  >
                    <span className="inline-flex items-center gap-1.5">
                      <History className="h-3.5 w-3.5 text-forest" />
                      <span>
                        Revisions History ({editingPost.revisions.length} saved)
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 transition-transform ${
                        showRevisions ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {showRevisions && (
                    <div className="mt-2 divide-y divide-stone-rule border border-stone-rule bg-limestone/40">
                      {editingPost.revisions.map((rev, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-[11px]"
                        >
                          <div className="min-w-0">
                            <div className="truncate font-semibold text-ink">
                              {rev.title}
                            </div>
                            <div className="font-mono text-[10px] text-ink-muted">
                              Saved {rev.savedAt}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPost({
                                ...editingPost,
                                title: rev.title,
                                excerpt: rev.excerpt,
                                content: rev.content,
                                verdict: rev.verdict,
                                readTime: estimateReadTime(rev.content),
                              });
                              setNotice(
                                `Restored revision from ${rev.savedAt}. Click Save Changes to apply.`
                              );
                            }}
                            className="shrink-0 border border-forest bg-white px-2.5 py-1 text-[10px] font-bold text-forest hover:bg-sky-soft"
                          >
                            Restore
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Google Top-3 SEO & Live Search Snippet Preview */}
              <ArticleSeoAssistant
                post={livePreviewPost}
                onChange={(patch) =>
                  setEditingPost((prev) => (prev ? { ...prev, ...patch } : prev))
                }
              />

              {/* Collapsible Optional Section: Pros, Cons, FAQs, Slug & Flags */}
              <div className="border-t border-stone-rule pt-3">
                <button
                  type="button"
                  onClick={() => setShowAdvanced((prev) => !prev)}
                  className="flex w-full items-center justify-between py-1 text-xs font-bold text-forest hover:underline"
                >
                  <span>
                    Optional: Pros &amp; Cons, FAQs, URL Slug &amp; Homepage Flags
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      showAdvanced ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showAdvanced && (
                  <div className="mt-3 space-y-4">
                    {/* Key Takeaways */}
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-ink">
                        Key Takeaways (One bullet per line)
                      </label>
                      <textarea
                        rows={3}
                        value={takeawaysDraft}
                        onChange={(e) => setTakeawaysDraft(e.target.value)}
                        placeholder="Key takeaway 1&#10;Key takeaway 2"
                        className="w-full resize-none border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                      />
                    </div>

                    {/* In-Article Offer Comparison Cards */}
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-ink">
                          In-Article Offer Comparison Cards ({offerCardsDraft.length})
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setOfferCardsDraft([
                              ...offerCardsDraft,
                              {
                                name: 'Recommended Tool',
                                badge: 'TOP PICK 2027',
                                highlight: 'Why readers should choose this option',
                                priceOrPayout: '$24 / mo',
                                ctaLabel: 'Visit Offer',
                                ctaUrl: 'https://iqtools.com',
                              },
                            ])
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-bold text-forest hover:underline"
                        >
                          <Plus className="h-3 w-3" />
                          <span>Add Offer Card</span>
                        </button>
                      </div>

                      {offerCardsDraft.map((card, idx) => (
                        <div
                          key={idx}
                          className="space-y-2 border border-stone-rule bg-limestone/40 p-2.5"
                        >
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={card.name}
                              onChange={(e) =>
                                setOfferCardsDraft((prev) =>
                                  prev.map((c, i) =>
                                    i === idx ? { ...c, name: e.target.value } : c
                                  )
                                )
                              }
                              placeholder="Tool / Network name"
                              className="w-1/2 border border-stone-rule bg-white px-2 py-1 text-xs font-semibold text-ink"
                            />
                            <input
                              type="text"
                              value={card.badge}
                              onChange={(e) =>
                                setOfferCardsDraft((prev) =>
                                  prev.map((c, i) =>
                                    i === idx ? { ...c, badge: e.target.value } : c
                                  )
                                )
                              }
                              placeholder="BEST VALUE"
                              className="w-1/2 border border-stone-rule bg-white px-2 py-1 text-[11px] text-ink"
                            />
                            <button
                              type="button"
                              aria-label="Remove offer card"
                              onClick={() =>
                                setOfferCardsDraft((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5">
                            <input
                              type="text"
                              value={card.priceOrPayout}
                              onChange={(e) =>
                                setOfferCardsDraft((prev) =>
                                  prev.map((c, i) =>
                                    i === idx
                                      ? { ...c, priceOrPayout: e.target.value }
                                      : c
                                  )
                                )
                              }
                              placeholder="$28 / mo or Weekly"
                              className="border border-stone-rule bg-white px-2 py-1 font-mono text-[11px] text-ink"
                            />
                            <input
                              type="text"
                              value={card.ctaLabel}
                              onChange={(e) =>
                                setOfferCardsDraft((prev) =>
                                  prev.map((c, i) =>
                                    i === idx
                                      ? { ...c, ctaLabel: e.target.value }
                                      : c
                                  )
                                )
                              }
                              placeholder="CTA Button Label"
                              className="border border-stone-rule bg-white px-2 py-1 text-[11px] text-ink"
                            />
                          </div>
                          <input
                            type="text"
                            value={card.highlight}
                            onChange={(e) =>
                              setOfferCardsDraft((prev) =>
                                prev.map((c, i) =>
                                  i === idx
                                    ? { ...c, highlight: e.target.value }
                                    : c
                                )
                              )
                            }
                            placeholder="Short 1-line highlight..."
                            className="w-full border border-stone-rule bg-white px-2 py-1 text-[11px] text-ink"
                          />
                          <input
                            type="url"
                            value={card.ctaUrl}
                            onChange={(e) =>
                              setOfferCardsDraft((prev) =>
                                prev.map((c, i) =>
                                  i === idx ? { ...c, ctaUrl: e.target.value } : c
                                )
                              )
                            }
                            placeholder="https://partner.com/?ref=iqtools"
                            className="w-full border border-stone-rule bg-white px-2 py-1 font-mono text-[11px] text-ink"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-forest">
                          Pros (One per line)
                        </label>
                        <textarea
                          rows={3}
                          value={prosDraft}
                          onChange={(e) => setProsDraft(e.target.value)}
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
                          className="w-full resize-none border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-ink">
                          FAQs ({faqsDraft.length})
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
                              onClick={() =>
                                setFaqsDraft((prev) =>
                                  prev.filter((_, i) => i !== idx)
                                )
                              }
                              className="flex h-6 w-6 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted"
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
                                  i === idx
                                    ? { ...item, answer: e.target.value }
                                    : item
                                )
                              )
                            }
                            placeholder="Answer..."
                            className="w-full resize-none border border-stone-rule bg-white px-2 py-1 text-xs text-ink"
                          />
                        </div>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-ink">
                          URL Slug
                        </label>
                        <input
                          type="text"
                          value={editingPost.slug}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              slug: slugifyTitle(e.target.value),
                            })
                          }
                          className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="block text-[11px] font-bold text-ink">
                          Micro-Tag Label
                        </label>
                        <input
                          type="text"
                          value={editingPost.tag}
                          onChange={(e) =>
                            setEditingPost({
                              ...editingPost,
                              tag: e.target.value,
                            })
                          }
                          className="w-full border border-stone-rule px-2.5 py-1.5 text-xs text-ink"
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4 text-xs text-ink">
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
                        <span>Show in Featured Series</span>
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
                        <span>Show in Trending Now</span>
                      </label>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Right: Live Visual Blog Article Preview */}
          {viewMode !== 'write' && (
            <div
              className={`border border-stone-rule bg-white ${
                viewMode === 'split' ? 'xl:col-span-7' : 'w-full'
              }`}
            >
              <div className="border-b border-stone-rule bg-limestone px-4 py-2 text-xs font-bold text-ink">
                Live Blog Article Preview (Updates as you type)
              </div>
              <ViewportPreviewFrame device={previewDevice}>
                <BlogArticleClient
                  previewPost={livePreviewPost}
                  allPostsOverride={posts}
                  isPreview
                />
              </ViewportPreviewFrame>
            </div>
          )}
        </div>

        {/* Media Library Picker Modal (Cover Photo OR Inline Article Screenshot) */}
        {mediaPickerTarget && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4 backdrop-blur-[2px]"
            role="dialog"
            aria-modal="true"
            onClick={(e) => {
              if (e.target === e.currentTarget) setMediaPickerTarget(null);
            }}
          >
            <div className="max-h-[86vh] w-full max-w-4xl overflow-y-auto border border-stone-rule bg-white p-4 shadow-2xl">
              <div className="mb-3 flex items-center justify-end">
                <button
                  type="button"
                  onClick={() => setMediaPickerTarget(null)}
                  className="inline-flex items-center gap-1 border border-stone-rule px-3 py-1 text-xs font-semibold text-ink hover:bg-limestone"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Close</span>
                </button>
              </div>
              <WpAdminMediaLibrary
                posts={posts}
                pickerMode
                onSelectImage={(item) => {
                  const chosenUrl = item.publicPath || item.dataUrl;
                  if (mediaPickerTarget === 'cover') {
                    setEditingPost({
                      ...editingPost,
                      imageUrl: chosenUrl,
                      imageAlt:
                        item.altText ||
                        editingPost.imageAlt ||
                        editingPost.title,
                    });
                  } else {
                    appendContentSnippet(
                      `![${item.altText || item.name}](${chosenUrl})`
                    );
                  }
                  setMediaPickerTarget(null);
                }}
              />
            </div>
          </div>
        )}
      </form>
    );
  }

  // Clean WordPress All Posts List View
  const activeCount = posts.filter((p) => p.status !== 'trash').length;
  const publishedCount = posts.filter((p) => p.status === 'published').length;
  const draftCount = posts.filter((p) => p.status === 'draft').length;
  const scheduledCount = posts.filter((p) => p.status === 'scheduled').length;
  const trashCount = posts.filter((p) => p.status === 'trash').length;

  const filteredPosts = posts.filter((post) => {
    const matchesStatus =
      statusFilter === 'all'
        ? post.status !== 'trash'
        : post.status === statusFilter;
    const matchesCategory =
      categoryFilter === 'All' || post.category === categoryFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      q.length === 0 ||
      post.title.toLowerCase().includes(q) ||
      post.slug.toLowerCase().includes(q) ||
      post.tag.toLowerCase().includes(q);
    return matchesStatus && matchesCategory && matchesQuery;
  });

  const allFilteredSelected =
    filteredPosts.length > 0 &&
    filteredPosts.every((p) => selectedIds.includes(p.id));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-5 py-4">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-bold text-ink">Posts</h1>
          <button
            type="button"
            onClick={handleStartNew}
            className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-3.5 py-2 text-xs font-semibold text-white shadow-sm hover:opacity-95"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Write New Post</span>
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-4 text-xs">
          {(
            [
              { id: 'all', label: `All (${activeCount})` },
              { id: 'published', label: `Published (${publishedCount})` },
              { id: 'draft', label: `Drafts (${draftCount})` },
              { id: 'scheduled', label: `Scheduled (${scheduledCount})` },
              { id: 'trash', label: `Trash (${trashCount})` },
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
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* WordPress Bulk Actions, Category Filter & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3 border border-stone-rule bg-white px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center gap-1">
            <select
              aria-label="Bulk actions"
              value={bulkAction}
              onChange={(e) => setBulkAction(e.target.value)}
              className="border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-medium text-ink"
            >
              <option value="">Bulk Actions</option>
              <option value="published">Set Published</option>
              <option value="draft">Move to Draft</option>
              <option value="scheduled">Mark Scheduled</option>
              {statusFilter !== 'trash' ? (
                <option value="trash">Move to Trash</option>
              ) : (
                <option value="delete-permanent">Delete Permanently</option>
              )}
            </select>
            <button
              type="button"
              disabled={!bulkAction || selectedIds.length === 0}
              onClick={handleApplyBulkAction}
              className="border border-stone-rule bg-limestone px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-forest hover:text-forest disabled:opacity-40"
            >
              Apply{selectedIds.length > 0 ? ` (${selectedIds.length})` : ''}
            </button>
          </div>

          {statusFilter === 'trash' && trashCount > 0 && (
            <button
              type="button"
              onClick={handleEmptyTrash}
              className="border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100"
            >
              Empty Trash ({trashCount})
            </button>
          )}

          <select
            aria-label="Filter posts by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-stone-rule bg-white px-3 py-1.5 text-xs font-medium text-ink"
          >
            <option value="All">All Categories</option>
            {POST_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleResetSamplePosts}
            className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset Sample Posts</span>
          </button>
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

      {/* Clean Visual Posts Table with Direct Preview + Edit */}
      <div className="overflow-x-auto border border-stone-rule bg-white">
        <table className="w-full border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-stone-rule bg-limestone text-[11px] font-bold uppercase tracking-wider text-ink-muted">
              <th className="w-9 px-3 py-3">
                <input
                  type="checkbox"
                  aria-label="Select all posts"
                  checked={allFilteredSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      setSelectedIds(filteredPosts.map((p) => p.id));
                    } else {
                      setSelectedIds([]);
                    }
                  }}
                  className="h-3.5 w-3.5 accent-forest"
                />
              </th>
              <th className="px-3 py-3">Article</th>
              <th className="px-3 py-3">Category</th>
              <th className="px-3 py-3">Highlights</th>
              <th className="px-3 py-3">Status</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-rule">
            {filteredPosts.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-10 text-center text-ink-muted"
                >
                  No posts found. Click &ldquo;Write New Post&rdquo; to create one.
                </td>
              </tr>
            ) : (
              filteredPosts.map((post) => (
                <Fragment key={post.id}>
                <tr
                  className={`align-middle transition-colors hover:bg-sky-soft/35 ${
                    selectedIds.includes(post.id) ? 'bg-sky-soft/50' : ''
                  }`}
                >
                  <td className="w-9 px-3 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Select ${post.title}`}
                      checked={selectedIds.includes(post.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedIds((prev) => [...prev, post.id]);
                        } else {
                          setSelectedIds((prev) =>
                            prev.filter((id) => id !== post.id)
                          );
                        }
                      }}
                      className="h-3.5 w-3.5 accent-forest"
                    />
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="flex items-center gap-3.5">
                      <img
                        src={post.imageUrl}
                        alt={post.title}
                        className="h-12 w-20 shrink-0 border border-stone-rule object-cover"
                      />
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openEditor(post, false, 'split')}
                          className="line-clamp-1 text-left text-sm font-bold text-ink hover:text-forest hover:underline"
                        >
                          {post.title}
                        </button>
                        <div className="mt-0.5 text-[11px] text-ink-muted">
                          {post.author} · {post.date} · {post.readTime}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <span className="inline-flex items-center gap-1 rounded bg-sky-soft px-2.5 py-1 text-[11px] font-semibold text-forest">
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
                        size={13}
                      />
                      <span>{post.category}</span>
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        title="Toggle Featured Series"
                        onClick={() => handleToggleFlag(post.id, 'featured')}
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-semibold ${
                          post.featured
                            ? 'border-sky-border bg-sky-soft text-forest'
                            : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Star className="h-3 w-3" />
                        <span>Featured</span>
                      </button>
                      <button
                        type="button"
                        title="Toggle Trending Now"
                        onClick={() => handleToggleFlag(post.id, 'trending')}
                        className={`inline-flex items-center gap-1 border px-2 py-1 text-[10px] font-semibold ${
                          post.trending
                            ? 'border-sky-border bg-sky-soft text-forest'
                            : 'border-stone-rule bg-white text-ink-muted hover:text-ink'
                        }`}
                      >
                        <Flame className="h-3 w-3" />
                        <span>Trending</span>
                      </button>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-3 py-3.5">
                    <div className="flex flex-col items-start gap-0.5">
                      <span
                        className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          post.status === 'published'
                            ? 'bg-sky-soft text-forest'
                            : post.status === 'scheduled'
                              ? 'bg-amber-50 text-amber-700'
                              : post.status === 'trash'
                                ? 'bg-red-50 text-red-700'
                                : 'bg-limestone text-ink-muted'
                        }`}
                      >
                        {post.status}
                      </span>
                      {post.status === 'scheduled' && post.scheduledDate && (
                        <span className="font-mono text-[10px] text-ink-muted">
                          {post.scheduledDate}
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    {post.status === 'trash' ? (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleRestorePost(post.id, post.title)}
                          className="border border-forest bg-white px-2.5 py-1 text-xs font-semibold text-forest hover:bg-sky-soft"
                        >
                          Restore
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handlePermanentDelete(post.id, post.title)
                          }
                          className="border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-100"
                        >
                          Delete Forever
                        </button>
                      </div>
                    ) : (
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => openQuickEdit(post)}
                          className="border border-stone-rule bg-white px-2 py-1.5 text-xs font-semibold text-ink-muted hover:border-forest hover:text-forest"
                        >
                          Quick Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(post, false, 'preview')}
                          className="inline-flex items-center gap-1 border border-stone-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-forest hover:text-forest"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          <span>Preview</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditor(post, false, 'split')}
                          className="inline-flex items-center gap-1 border border-forest bg-forest px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-forest-hover"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>Edit</span>
                        </button>
                        <button
                          type="button"
                          aria-label={`Move ${post.title} to Trash`}
                          onClick={() => handleMoveToTrash(post.id, post.title)}
                          className="flex h-7 w-7 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:border-red-300 hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </td>
                </tr>

                {/* WordPress Inline Quick Edit Row */}
                {quickEditId === post.id && quickEditDraft && (
                  <tr className="bg-sky-soft/45">
                    <td colSpan={6} className="px-4 py-4">
                      <div className="space-y-3 border border-sky-border/50 bg-white p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-forest">
                          Quick Edit
                        </div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                          <div className="space-y-1 sm:col-span-2">
                            <label className="block text-[11px] font-bold text-ink">
                              Title
                            </label>
                            <input
                              type="text"
                              value={quickEditDraft.title}
                              onChange={(e) =>
                                setQuickEditDraft({
                                  ...quickEditDraft,
                                  title: e.target.value,
                                })
                              }
                              className="w-full border border-stone-rule px-2.5 py-1.5 text-xs font-semibold text-ink"
                            />
                          </div>
                          <div className="space-y-1">
                            <label className="block text-[11px] font-bold text-ink">
                              Category
                            </label>
                            <select
                              value={quickEditDraft.category}
                              onChange={(e) =>
                                setQuickEditDraft({
                                  ...quickEditDraft,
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
                              Status
                            </label>
                            <select
                              value={quickEditDraft.status}
                              onChange={(e) =>
                                setQuickEditDraft({
                                  ...quickEditDraft,
                                  status: e.target.value as PostStatus,
                                })
                              }
                              className="w-full border border-stone-rule bg-white px-2 py-1.5 text-xs text-ink"
                            >
                              <option value="published">Published</option>
                              <option value="draft">Draft</option>
                              <option value="scheduled">Scheduled</option>
                            </select>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono text-[11px] text-ink-muted">
                              Slug:
                            </span>
                            <input
                              type="text"
                              value={quickEditDraft.slug}
                              onChange={(e) =>
                                setQuickEditDraft({
                                  ...quickEditDraft,
                                  slug: slugifyTitle(e.target.value),
                                })
                              }
                              className="w-60 border border-stone-rule px-2 py-1 font-mono text-[11px] text-ink"
                            />
                            {quickEditDraft.status === 'scheduled' && (
                              <input
                                type="date"
                                value={quickEditDraft.scheduledDate}
                                onChange={(e) =>
                                  setQuickEditDraft({
                                    ...quickEditDraft,
                                    scheduledDate: e.target.value,
                                  })
                                }
                                className="border border-stone-rule px-2 py-1 font-mono text-[11px] text-ink"
                              />
                            )}
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setQuickEditId(null);
                                setQuickEditDraft(null);
                              }}
                              className="border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink hover:bg-limestone"
                            >
                              Cancel
                            </button>
                            <button
                              type="button"
                              onClick={() => saveQuickEdit(post.id)}
                              className="bg-sky-jersey-gradient px-4 py-1.5 text-xs font-bold text-white hover:opacity-95"
                            >
                              Update
                            </button>
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}