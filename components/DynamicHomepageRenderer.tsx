'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Camera, Check } from 'lucide-react';
import { motion } from 'motion/react';
import MaterialIcon from '@/components/MaterialIcon';
import VasoGlassPill from '@/components/VasoGlassPill';
import {
  PUBLICATION_META,
  type BenchmarkRow,
  type EditorialCardItem,
  type EditorialEvaluation,
} from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';
import {
  LOCAL_LAYOUT_STORAGE_KEY,
  resolveCategoryBenchmarks,
  sanitizeHomepageBlocks,
  type BlockSpacing,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';
import {
  DEFAULT_2027_DEALS,
  DEALS_UPDATED_EVENT,
  filterDealsByCategory,
  loadStoredDeals,
  type DealOfferItem,
} from '@/lib/deals-schema';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  POST_CATEGORIES,
  filterPostsByCategory,
  getArticleHref,
  getCategoryHref,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

export interface SelectedPostTextPayload {
  kind: 'post-text';
  postId: string;
  field: 'title' | 'excerpt' | 'tag' | 'author';
  label: string;
  text: string;
  color: string;
}

export interface SelectedBlockTextPayload {
  kind: 'block-text';
  blockId: string;
  field: 'title' | 'subtitle';
  label: string;
  text: string;
  color: string;
}

interface DynamicHomepageRendererProps {
  blocks: HomepageBlock[];
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  posts?: EditorialPost[];
  latestBriefings?: EditorialCardItem[];
  topPicks?: EditorialCardItem[];
  isPreview?: boolean;
  selectedBlockId?: string | null;
  selectedElementKey?: string | null;
  onSelectBlock?: (id: string) => void;
  onSelectPostPhoto?: (post: EditorialPost) => void;
  onSelectPostText?: (payload: SelectedPostTextPayload) => void;
  onSelectPostIcon?: (post: EditorialPost) => void;
  onSelectBlockText?: (payload: SelectedBlockTextPayload) => void;
  onSelectBlockIcon?: (block: HomepageBlock) => void;
}

function getSpacingClass(spacing: BlockSpacing): string {
  if (spacing === 'compact') return 'py-5';
  if (spacing === 'spacious') return 'py-12';
  return 'py-8';
}

function isDarkColor(color: string): boolean {
  const cleaned = color.trim().toLowerCase();
  if (!cleaned.startsWith('#')) return false;
  const hex =
    cleaned.length === 4
      ? cleaned
          .slice(1)
          .split('')
          .map((c) => c + c)
          .join('')
      : cleaned.slice(1, 7);
  if (hex.length !== 6) return false;
  const r = parseInt(hex.slice(0, 2), 16);
  const g = parseInt(hex.slice(2, 4), 16);
  const b = parseInt(hex.slice(4, 6), 16);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255 < 0.45;
}

function getBackgroundStyle(value: string): CSSProperties {
  if (value.startsWith('linear-gradient')) {
    return { backgroundImage: value };
  }
  return { backgroundColor: value };
}

function getCategoryIconName(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('ai') || lower.includes('automation')) return 'smart_toy';
  if (lower.includes('host')) return 'dns';
  if (lower.includes('money') || lower.includes('cpa')) return 'payments';
  if (lower.includes('saas') || lower.includes('review')) return 'reviews';
  if (lower.includes('marketing') || lower.includes('seo')) return 'campaign';
  if (lower.includes('finance') || lower.includes('hustle')) {
    return 'account_balance_wallet';
  }
  if (lower.includes('news') || lower.includes('trend')) return 'newspaper';
  return 'auto_awesome';
}
  if (lower.includes('saas') || lower.includes('review')) return 'reviews';
  if (lower.includes('marketing') || lower.includes('seo')) return 'campaign';
  if (lower.includes('finance') || lower.includes('hustle')) {
    return 'account_balance_wallet';
  }
  if (lower.includes('news') || lower.includes('trend')) return 'newspaper';
  return 'auto_awesome';
}

function pickDistinctPosts(
  pool: EditorialPost[],
  count: number,
  shownIds: Set<string>,
  markAsUsed = 1
): EditorialPost[] {
  const fresh = pool.filter((p) => !shownIds.has(p.id));
  const recycled = pool.filter((p) => shownIds.has(p.id));
  const selected = [...fresh, ...recycled].slice(0, count);
  for (let i = 0; i < Math.min(markAsUsed, selected.length); i++) {
    shownIds.add(selected[i].id);
  }
  return selected;
}

export default function DynamicHomepageRenderer({
  blocks,
  lead,
  benchmarks,
  siteConfig,
  posts = DEFAULT_EDITORIAL_POSTS,
  isPreview = false,
  selectedBlockId = null,
  selectedElementKey = null,
  onSelectBlock,
  onSelectPostPhoto,
  onSelectPostText,
  onSelectPostIcon,
  onSelectBlockText,
  onSelectBlockIcon,
}: DynamicHomepageRendererProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [clientBlocks, setClientBlocks] = useState<HomepageBlock[] | null>(null);
  const [clientPosts, setClientPosts] = useState<EditorialPost[] | null>(null);
  const [deals, setDeals] = useState<DealOfferItem[]>(DEFAULT_2027_DEALS);
  const [sidebarTab, setSidebarTab] = useState<string>('All');

  useEffect(() => {
    const syncDeals = () => setDeals(loadStoredDeals());
    syncDeals();
    window.addEventListener(DEALS_UPDATED_EVENT, syncDeals);
    return () => window.removeEventListener(DEALS_UPDATED_EVENT, syncDeals);
  }, []);

  useEffect(() => {
    if (isPreview) return;
    try {
      const rawLayout = window.localStorage.getItem(LOCAL_LAYOUT_STORAGE_KEY);
      if (rawLayout) {
        const parsedLayout = sanitizeHomepageBlocks(JSON.parse(rawLayout));
        if (parsedLayout && parsedLayout.length > 0) {
          setClientBlocks(parsedLayout);
        }
      }
      const rawPosts = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (rawPosts) {
        const parsedPosts = sanitizePosts(JSON.parse(rawPosts));
        if (parsedPosts && parsedPosts.length > 0) {
          setClientPosts(parsedPosts);
        }
      }
    } catch {
      // Ignore storage access errors
    }
  }, [isPreview]);

  const effectiveBlocks = isPreview ? blocks : (clientBlocks ?? blocks);
  const effectivePosts = isPreview ? posts : (clientPosts ?? posts);
  const visibleBlocks = effectiveBlocks.filter((b) => b.visible);

  const handleNewsletterSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleaned = newsletterEmail.trim();
    if (!cleaned || !cleaned.includes('@') || !cleaned.includes('.')) {
      setNewsletterError('Enter a valid email address to receive 2027 audits.');
      return;
    }
    setNewsletterError(null);
    setNewsletterSubscribed(true);
    setNewsletterEmail('');
  };

  const renderLinkProps = (href: string) => ({
    href: isPreview ? '#' : href,
    onClick: isPreview ? (e: React.MouseEvent) => e.preventDefault() : undefined,
  });

  // Click-to-Select Photo Frame -> Opens Left Element Editor Panel
  const renderEditablePhoto = (
    post: EditorialPost,
    containerClass: string,
    compactOverlay = false,
    badge?: string
  ) => {
    const photoKey = `post-photo:${post.id}`;
    const isSelected = isPreview && selectedElementKey === photoKey;

    const imgEl = (
      <img
        src={post.imageUrl}
        alt={post.title}
        className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
      />
    );

    if (isPreview && onSelectPostPhoto) {
      return (
        <div
          role="button"
          tabIndex={0}
          title="Click to replace or upload photo in left panel"
          onClick={(e) => {
            e.stopPropagation();
            onSelectPostPhoto(post);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onSelectPostPhoto(post);
            }
          }}
          className={`group/photo relative block cursor-pointer overflow-hidden bg-sky-soft transition-all ${containerClass} ${
            isSelected
              ? 'ring-2 ring-forest ring-offset-1'
              : 'hover:ring-2 hover:ring-sky-jersey'
          }`}
        >
          {imgEl}
          {badge && (
            <div className="pointer-events-none absolute left-3 top-3">
              <VasoGlassPill
                radius={999}
                depth={1}
                blur={1.2}
                specular={0.65}
                pressable={false}
                ripple={false}
              >
                <span className="px-3 py-1 text-[11px] font-semibold text-white">
                  {badge}
                </span>
              </VasoGlassPill>
            </div>
          )}
          <div className="absolute inset-0 flex items-center justify-center bg-[#0F172A]/0 transition-all duration-200 group-hover/photo:bg-[#0F172A]/45">
            <span className="inline-flex translate-y-1 items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold text-ink opacity-0 shadow-md transition-all duration-200 group-hover/photo:translate-y-0 group-hover/photo:opacity-100">
              <Camera className="h-3 w-3 text-forest" aria-hidden="true" />
              <span>{compactOverlay ? 'Photo' : 'Change / Upload Photo'}</span>
            </span>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative block overflow-hidden bg-sky-soft ${containerClass}`}
      >
        {imgEl}
        {badge && (
          <div className="absolute left-3 top-3">
            <VasoGlassPill
              radius={999}
              depth={1}
              blur={1.2}
              specular={0.65}
              pressable={false}
              ripple={false}
            >
              <span className="px-3 py-1 text-[11px] font-semibold text-white">
                {badge}
              </span>
            </VasoGlassPill>
          </div>
        )}
      </div>
    );
  };

  // Click-to-Select Text -> Opens Left Panel (Replace Text + Change Color)
  const renderEditablePostText = (
    post: EditorialPost,
    field: 'title' | 'excerpt' | 'tag' | 'author',
    defaultColor: string,
    className: string,
    asLink = false
  ) => {
    const value = post[field];
    const resolvedColor =
      field === 'title'
        ? post.titleColor || defaultColor
        : field === 'excerpt'
          ? post.excerptColor || defaultColor
          : field === 'author'
            ? post.authorColor || defaultColor
            : post.iconColor || defaultColor;

    const sizeScale =
      field === 'title'
        ? post.titleSize
        : field === 'excerpt'
          ? post.excerptSize
          : undefined;
    const resolvedFontSize =
      sizeScale === 'sm'
        ? '0.86em'
        : sizeScale === 'lg'
          ? '1.16em'
          : sizeScale === 'xl'
            ? '1.32em'
            : undefined;
    const textStyle: CSSProperties = {
      color: resolvedColor,
      ...(resolvedFontSize ? { fontSize: resolvedFontSize } : {}),
    };

    const elementKey = `post-text:${post.id}:${field}`;
    const isSelected = isPreview && selectedElementKey === elementKey;

    const labelMap = {
      title: 'Article Headline',
      excerpt: 'Article Summary',
      tag: 'Category Micro-Tag',
      author: 'Author Name',
    };

    if (isPreview && onSelectPostText) {
      return (
        <span
          role="button"
          tabIndex={0}
          title={`Click to edit ${labelMap[field]} & color in left panel`}
          onClick={(e) => {
            e.stopPropagation();
            onSelectPostText({
              kind: 'post-text',
              postId: post.id,
              field,
              label: labelMap[field],
              text: value,
              color: resolvedColor,
            });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onSelectPostText({
                kind: 'post-text',
                postId: post.id,
                field,
                label: labelMap[field],
                text: value,
                color: resolvedColor,
              });
            }
          }}
          style={textStyle}
          className={`inline-block cursor-pointer rounded-[3px] px-0.5 transition-all hover:bg-sky-soft/75 hover:outline hover:outline-1 hover:outline-dashed hover:outline-sky-jersey ${
            isSelected ? 'bg-sky-soft outline outline-2 outline-forest' : ''
          } ${className}`}
        >
          {value}
        </span>
      );
    }

    if (asLink) {
      return (
        <Link
          {...renderLinkProps(getArticleHref(post))}
          className={`hover:underline hover:underline-offset-4 ${className}`}
          style={textStyle}
        >
          {value}
        </Link>
      );
    }

    return (
      <span className={className} style={textStyle}>
        {value}
      </span>
    );
  };

  // Click-to-Select Block Title / Subtitle -> Opens Left Panel (Replace Text + Color)
  const renderEditableBlockText = (
    block: HomepageBlock,
    field: 'title' | 'subtitle',
    fallbackValue: string,
    defaultColor: string,
    className: string
  ) => {
    const value = block[field] || fallbackValue;
    const elementKey = `block-text:${block.id}:${field}`;
    const isSelected = isPreview && selectedElementKey === elementKey;

    if (isPreview && onSelectBlockText) {
      return (
        <span
          role="button"
          tabIndex={0}
          title="Click to edit heading text & color in left panel"
          onClick={(e) => {
            e.stopPropagation();
            onSelectBlockText({
              kind: 'block-text',
              blockId: block.id,
              field,
              label: field === 'title' ? 'Section Title' : 'Section Subtitle',
              text: value,
              color: defaultColor,
            });
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              e.stopPropagation();
              onSelectBlockText({
                kind: 'block-text',
                blockId: block.id,
                field,
                label: field === 'title' ? 'Section Title' : 'Section Subtitle',
                text: value,
                color: defaultColor,
              });
            }
          }}
          style={{ color: defaultColor }}
          className={`inline-block cursor-pointer rounded-[3px] px-0.5 transition-all hover:bg-sky-soft/60 hover:outline hover:outline-1 hover:outline-dashed hover:outline-sky-jersey ${
            isSelected ? 'bg-sky-soft/90 outline outline-2 outline-forest' : ''
          } ${className}`}
        >
          {value}
        </span>
      );
    }

    return (
      <span className={className} style={{ color: defaultColor }}>
        {value}
      </span>
    );
  };

  // Clickable Post Category Icon & Micro-Tag
  const renderCategoryTag = (post: EditorialPost, defaultAccent: string) => {
    const iconName = post.icon || getCategoryIconName(post.category);
    const iconColor = post.iconColor || defaultAccent;
    const iconKey = `post-icon:${post.id}`;
    const isSelected = isPreview && selectedElementKey === iconKey;

    return (
      <div
        className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em]"
        style={{ color: iconColor }}
      >
        {isPreview && onSelectPostIcon ? (
          <button
            type="button"
            title="Click to change icon & color in left panel"
            onClick={(e) => {
              e.stopPropagation();
              onSelectPostIcon(post);
            }}
            className={`inline-flex cursor-pointer items-center justify-center rounded p-0.5 transition-all hover:scale-125 hover:bg-sky-soft hover:ring-1 hover:ring-sky-jersey ${
              isSelected ? 'bg-sky-soft ring-2 ring-forest' : ''
            }`}
          >
            <MaterialIcon name={iconName} size={14} style={{ color: iconColor }} />
          </button>
        ) : (
          <MaterialIcon name={iconName} size={13} style={{ color: iconColor }} />
        )}
        {renderEditablePostText(post, 'tag', iconColor, '')}
      </div>
    );
  };

  // Lifehacker Signature Clean Header: UPPERCASE TITLE ─────────── SEE MORE
  const renderSectionDivider = (
    block: HomepageBlock,
    ctaLabel = 'SEE MORE',
    ctaHref = '/evaluations',
    field: 'title' | 'subtitle' = 'title',
    fallbackLabel?: string
  ) => {
    const isTransparent = block.styles.headerBg === 'transparent';
    const isCentered = block.alignment === 'center';
    const darkContainer = isDarkColor(block.styles.containerBg);
    const resolvedTitleColor =
      isTransparent &&
      !darkContainer &&
      /^#(fff|ffffff)$/i.test(block.styles.titleColor.trim())
        ? '#0F172A'
        : block.styles.titleColor;
    const iconColor = isTransparent
      ? block.styles.accentColor
      : resolvedTitleColor;
    const iconKey = `block-icon:${block.id}`;
    const isIconSelected = isPreview && selectedElementKey === iconKey;

    const iconNode =
      isPreview && onSelectBlockIcon ? (
        <button
          type="button"
          title="Click to change section icon & color in left panel"
          onClick={(e) => {
            e.stopPropagation();
            onSelectBlockIcon(block);
          }}
          className={`inline-flex cursor-pointer items-center justify-center rounded p-0.5 transition-all hover:scale-125 hover:bg-sky-soft/40 hover:ring-1 hover:ring-sky-jersey ${
            isIconSelected ? 'bg-sky-soft ring-2 ring-forest' : ''
          }`}
        >
          <MaterialIcon name={block.icon} size={18} style={{ color: iconColor }} />
        </button>
      ) : (
        <MaterialIcon name={block.icon} size={17} style={{ color: iconColor }} />
      );

    if (!isTransparent) {
      return (
        <div
          style={getBackgroundStyle(block.styles.headerBg)}
          className={`mb-6 flex gap-3 px-5 py-3.5 ${
            isCentered
              ? 'flex-col items-center text-center'
              : 'flex-wrap items-center justify-between'
          }`}
        >
          <div className="flex items-center gap-2">
            {iconNode}
            <h2 className="text-base font-bold uppercase tracking-wider @md:text-lg">
              {renderEditableBlockText(
                block,
                field,
                fallbackLabel || block.title,
                block.styles.titleColor,
                'hover-underline-white'
              )}
            </h2>
          </div>
          {ctaLabel && (
            <Link
              {...renderLinkProps(ctaHref)}
              className="hover-underline-white text-[11px] font-bold uppercase tracking-wider"
              style={{ color: block.styles.titleColor }}
            >
              {ctaLabel}
            </Link>
          )}
        </div>
      );
    }

    return (
      <div
        className={`mb-6 flex items-center gap-3.5 ${
          isCentered ? 'justify-center' : ''
        }`}
      >
        <div className="flex shrink-0 items-center gap-1.5">
          {iconNode}
          <h2 className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base">
            {renderEditableBlockText(
              block,
              field,
              fallbackLabel || block.title,
              resolvedTitleColor,
              ''
            )}
          </h2>
        </div>

        <div
          className="h-[2px] flex-1"
          style={{ backgroundColor: block.styles.accentColor, opacity: 0.45 }}
        />

        {ctaLabel && (
          <Link
            {...renderLinkProps(ctaHref)}
            className="shrink-0 text-[11px] font-bold uppercase tracking-[0.08em] transition-opacity duration-150 hover:underline hover:underline-offset-4 hover:opacity-80"
            style={{ color: block.styles.accentColor }}
          >
            {ctaLabel}
          </Link>
        )}
      </div>
    );
  };

  // LAYOUT 1: TOP STORIES + LATEST
  const renderTopStoriesHero = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const feed = filterPostsByCategory(effectivePosts, block.category);
    const picked = pickDistinctPosts(feed, 3, shownIds, 3);
    const mainStory = picked[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const subStories = picked.slice(1, 3);
    const latestFeed = effectivePosts
      .filter((p) => p.status === 'published' && p.id !== mainStory.id)
      .slice(0, 6);

    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const dividerClass = dark ? 'divide-slate-700' : 'divide-stone-rule';

    return (
      <div className="grid grid-cols-1 gap-8 @lg:grid-cols-12">
        <div className="@lg:col-span-8">
          {renderSectionDivider(block, '', '/evaluations', 'title', 'Top Stories')}

          <article className="group mb-7">
            {renderEditablePhoto(
              mainStory,
              'aspect-[16/9] w-full',
              false,
              mainStory.badge
            )}

            <div className="mt-3.5 space-y-2">
              {renderCategoryTag(mainStory, block.styles.accentColor)}
              <h3 className="text-xl font-bold leading-snug tracking-tight @md:text-2xl">
                {renderEditablePostText(
                  mainStory,
                  'title',
                  primaryText,
                  'transition-opacity duration-150 group-hover:opacity-80',
                  true
                )}
              </h3>
              <p className="text-sm leading-relaxed">
                {renderEditablePostText(
                  mainStory,
                  'excerpt',
                  block.styles.bodyColor,
                  ''
                )}
              </p>
              <div
                className="flex items-center gap-2 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={14} />
                {renderEditablePostText(
                  mainStory,
                  'author',
                  block.styles.bodyColor,
                  'font-medium'
                )}
                <span aria-hidden="true">·</span>
                <span>{mainStory.date}</span>
              </div>
            </div>
          </article>

          <div className="grid grid-cols-1 gap-6 @sm:grid-cols-2">
            {subStories.map((story) => (
              <article key={story.id} className="group flex flex-col">
                {renderEditablePhoto(story, 'aspect-[16/10] w-full')}
                <div className="mt-2.5 space-y-1.5">
                  {renderCategoryTag(story, block.styles.accentColor)}
                  <h4 className="text-base font-bold leading-snug">
                    {renderEditablePostText(
                      story,
                      'title',
                      primaryText,
                      'transition-opacity duration-150 group-hover:opacity-80',
                      true
                    )}
                  </h4>
                  <div
                    className="flex items-center gap-1.5 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="person" size={13} />
                    {renderEditablePostText(
                      story,
                      'author',
                      block.styles.bodyColor,
                      ''
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        <aside className="@lg:col-span-4">
          {renderSectionDivider(
            { ...block, icon: 'schedule' },
            'SEE MORE',
            '/latest',
            'subtitle',
            'Latest'
          )}

          <div className={`divide-y ${dividerClass}`}>
            {latestFeed.map((item) => (
              <article
                key={item.id}
                className="group flex items-start justify-between gap-3.5 py-3.5 first:pt-0"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  {renderCategoryTag(item, block.styles.accentColor)}
                  <h4 className="text-[13px] font-bold leading-snug">
                    {renderEditablePostText(
                      item,
                      'title',
                      primaryText,
                      'transition-opacity duration-150 group-hover:opacity-80',
                      true
                    )}
                  </h4>
                  <div
                    className="flex items-center gap-1 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="calendar_today" size={11} />
                    <span>{item.date}</span>
                  </div>
                </div>

                {renderEditablePhoto(item, 'h-[62px] w-[86px] shrink-0', true)}
              </article>
            ))}
          </div>
        </aside>
      </div>
    );
  };

  // LAYOUT 2: TRENDING NOW 5-Col Strip
  const renderTrendingStrip = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const trending = pool.filter((p) => p.trending);
    const source = trending.length >= 5 ? trending : pool;
    const items = pickDistinctPosts(source, 5, shownIds, 2);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, '', '/evaluations')}
        <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @md:grid-cols-3 @lg:grid-cols-5">
          {items.map((item) => (
            <article key={item.id} className="group flex flex-col">
              {renderEditablePhoto(item, 'aspect-[16/10] w-full', true)}
              <div className="mt-2.5 space-y-1">
                {renderCategoryTag(item, block.styles.accentColor)}
                <h3 className="text-[13px] font-bold leading-snug">
                  {renderEditablePostText(
                    item,
                    'title',
                    primaryText,
                    'transition-opacity duration-150 group-hover:opacity-80',
                    true
                  )}
                </h3>
                <div
                  className="flex items-center gap-1 pt-0.5 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  <MaterialIcon name="person" size={12} />
                  {renderEditablePostText(
                    item,
                    'author',
                    block.styles.bodyColor,
                    ''
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 3: FEATURED SERIES
  const renderFeaturedSeries = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const featuredPool = pool.filter((p) => p.featured);
    const source = featuredPool.length >= 5 ? featuredPool : pool;
    const ordered = pickDistinctPosts(source, 5, shownIds, 2);
    const leadStory = ordered[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const sideStory = ordered[1] ?? DEFAULT_EDITORIAL_POSTS[1];
    const bottomRow = ordered.slice(2, 5);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(
          block,
          'SEE MORE',
          getCategoryHref(block.category)
        )}

        <div className="mb-7 grid grid-cols-1 gap-6 @lg:grid-cols-12">
          <article className="group @lg:col-span-8">
            {renderEditablePhoto(leadStory, 'aspect-[16/9] w-full')}
            <div className="mt-3 space-y-1.5">
              {renderCategoryTag(leadStory, block.styles.accentColor)}
              <h3 className="text-xl font-bold leading-snug @md:text-2xl">
                {renderEditablePostText(
                  leadStory,
                  'title',
                  primaryText,
                  'transition-opacity duration-150 group-hover:opacity-80',
                  true
                )}
              </h3>
              <div
                className="flex items-center gap-2 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={13} />
                {renderEditablePostText(
                  leadStory,
                  'author',
                  block.styles.bodyColor,
                  ''
                )}
                <span aria-hidden="true">·</span>
                <span>{leadStory.date}</span>
              </div>
            </div>
          </article>

          <article className="group @lg:col-span-4">
            {renderEditablePhoto(sideStory, 'aspect-[16/10] w-full')}
            <div className="mt-3 space-y-1.5">
              {renderCategoryTag(sideStory, block.styles.accentColor)}
              <h3 className="text-base font-bold leading-snug">
                {renderEditablePostText(
                  sideStory,
                  'title',
                  primaryText,
                  'transition-opacity duration-150 group-hover:opacity-80',
                  true
                )}
              </h3>
              <p className="text-xs leading-relaxed">
                {renderEditablePostText(
                  sideStory,
                  'excerpt',
                  block.styles.bodyColor,
                  ''
                )}
              </p>
              <div
                className="flex items-center gap-2 text-[11px]"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={12} />
                {renderEditablePostText(
                  sideStory,
                  'author',
                  block.styles.bodyColor,
                  ''
                )}
                <span aria-hidden="true">·</span>
                <span>{sideStory.date}</span>
              </div>
            </div>
          </article>
        </div>

        <div className="grid grid-cols-1 gap-6 @md:grid-cols-3">
          {bottomRow.map((item) => (
            <article key={item.id} className="group flex flex-col">
              {renderEditablePhoto(item, 'aspect-[16/10] w-full')}
              <div className="mt-2.5 space-y-1">
                {renderCategoryTag(item, block.styles.accentColor)}
                <h4 className="text-sm font-bold leading-snug">
                  {renderEditablePostText(
                    item,
                    'title',
                    primaryText,
                    'transition-opacity duration-150 group-hover:opacity-80',
                    true
                  )}
                </h4>
                <div
                  className="flex items-center gap-1.5 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  <MaterialIcon name="person" size={12} />
                  {renderEditablePostText(
                    item,
                    'author',
                    block.styles.bodyColor,
                    ''
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{item.date}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 4: MISSION SPLIT
  const renderMissionSplit = (block: HomepageBlock) => {
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <div
        className="border-[1.5px] p-6 @md:p-8"
        style={{
          borderColor: block.styles.accentColor,
          backgroundColor: dark ? '#1E293B' : '#FFFFFF',
        }}
      >
        <div className="grid grid-cols-1 gap-8 @md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base">
                {renderEditableBlockText(
                  block,
                  'title',
                  'Our Mission',
                  primaryText,
                  ''
                )}
              </h2>
              <Link
                {...renderLinkProps('/about')}
                className="text-[11px] font-bold uppercase tracking-[0.08em] hover:underline hover:underline-offset-4"
                style={{ color: block.styles.accentColor }}
              >
                SEE MORE
              </Link>
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: block.styles.bodyColor }}
            >
              {PUBLICATION_META.name} is an independent 2027 guide to AI automation,
              web hosting, and online monetization. Our mission is to test software
              billing, server speeds, and CPA payouts firsthand so builders and
              publishers make verified, high-ROI decisions.
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base">
                {renderEditableBlockText(
                  block,
                  'subtitle',
                  'Our Testing Team',
                  primaryText,
                  ''
                )}
              </h2>
              <Link
                {...renderLinkProps('/methodology')}
                className="text-[11px] font-bold uppercase tracking-[0.08em] hover:underline hover:underline-offset-4"
                style={{ color: block.styles.accentColor }}
              >
                SEE MORE
              </Link>
            </div>
            <p
              className="text-sm leading-relaxed"
              style={{ color: block.styles.bodyColor }}
            >
              Every tool on {PUBLICATION_META.name} is evaluated on paid production
              accounts and re-audited every 90 days. Affiliate relationships never
              influence rankings, scoring order, or editorial verdicts.
            </p>
          </div>
        </div>
      </div>
    );
  };

  // LAYOUT 5: CATEGORY SPOTLIGHT (Balanced 1 Big + 4 Compact Rows)
  const renderCategorySpotlight = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const feed = filterPostsByCategory(effectivePosts, block.category);
    const picked = pickDistinctPosts(feed, 5, shownIds, 1);
    const leadStory = picked[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    let sideStories = picked.slice(1, 5);
    if (sideStories.length < 4) {
      const usedIds = new Set([leadStory.id, ...sideStories.map((s) => s.id)]);
      const extras = effectivePosts
        .filter((p) => p.status === 'published' && !usedIds.has(p.id))
        .slice(0, 4 - sideStories.length);
      sideStories = [...sideStories, ...extras];
    }
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const dividerClass = dark ? 'divide-slate-700' : 'divide-stone-rule';

    return (
      <>
        {renderSectionDivider(
          block,
          'SEE MORE',
          getCategoryHref(block.category)
        )}
        <div className="grid grid-cols-1 gap-7 @lg:grid-cols-12">
          <article className="group @lg:col-span-7">
            {renderEditablePhoto(leadStory, 'aspect-[16/10] w-full')}
            <div className="mt-3.5 space-y-2">
              {renderCategoryTag(leadStory, block.styles.accentColor)}
              <h3 className="text-xl font-bold leading-snug @md:text-2xl">
                {renderEditablePostText(
                  leadStory,
                  'title',
                  primaryText,
                  'transition-opacity duration-150 group-hover:opacity-80',
                  true
                )}
              </h3>
              <p className="text-sm leading-relaxed">
                {renderEditablePostText(
                  leadStory,
                  'excerpt',
                  block.styles.bodyColor,
                  ''
                )}
              </p>
              <div
                className="flex items-center gap-1.5 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={14} />
                {renderEditablePostText(
                  leadStory,
                  'author',
                  block.styles.bodyColor,
                  ''
                )}
              </div>
            </div>
          </article>

          <div className={`flex flex-col divide-y ${dividerClass} @lg:col-span-5`}>
            {sideStories.map((story) => (
              <article
                key={story.id}
                className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                {renderEditablePhoto(story, 'h-[72px] w-[112px] shrink-0', true)}
                <div className="min-w-0 flex-1 space-y-1">
                  {renderCategoryTag(story, block.styles.accentColor)}
                  <h4 className="text-[13px] font-bold leading-snug">
                    {renderEditablePostText(
                      story,
                      'title',
                      primaryText,
                      'transition-opacity duration-150 group-hover:opacity-80',
                      true
                    )}
                  </h4>
                  <div
                    className="flex items-center gap-1 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="person" size={12} />
                    {renderEditablePostText(
                      story,
                      'author',
                      block.styles.bodyColor,
                      ''
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </>
    );
  };

  // LAYOUT 6: 3-Column Equal Card Grid
  const renderThreeColumnGrid = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const cards = pickDistinctPosts(pool, 3, shownIds, 1);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';

    return (
      <>
        {renderSectionDivider(
          block,
          'SEE MORE',
          getCategoryHref(block.category)
        )}
        <div className="grid grid-cols-1 gap-6 @md:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.id}
              className={`group flex flex-col overflow-hidden border ${borderClass}`}
              style={{ backgroundColor: cardBg }}
            >
              {renderEditablePhoto(card, 'aspect-[16/10] w-full')}
              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-1.5">
                  {renderCategoryTag(card, block.styles.accentColor)}
                  <h3 className="text-base font-bold leading-snug">
                    {renderEditablePostText(
                      card,
                      'title',
                      primaryText,
                      'transition-opacity duration-150 group-hover:opacity-80',
                      true
                    )}
                  </h3>
                  <p className="text-xs leading-relaxed">
                    {renderEditablePostText(
                      card,
                      'excerpt',
                      block.styles.bodyColor,
                      ''
                    )}
                  </p>
                </div>
                <div
                  className="flex items-center justify-between pt-2 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  {renderEditablePostText(
                    card,
                    'author',
                    block.styles.bodyColor,
                    ''
                  )}
                  <span className="font-mono">{card.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 7: 3×2 Benchmark Matrix
  const renderBenchmarkMatrix = (block: HomepageBlock) => {
    const filtered = resolveCategoryBenchmarks(block.category, benchmarks);
    const dark = isDarkColor(block.styles.containerBg);
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, 'OPEN LEDGER', '/benchmarks')}
        <div className="grid grid-cols-1 gap-4 @md:grid-cols-2 @lg:grid-cols-3">
          {filtered.slice(0, 6).map((row) => (
            <div
              key={row.id}
              className={`flex flex-col justify-between border ${borderClass} p-4 transition-colors duration-150`}
              style={{ backgroundColor: cardBg }}
            >
              <div className="space-y-1.5">
                <div className="flex items-start justify-between gap-3">
                  <a
                    href={isPreview ? '#' : row.officialUrl}
                    target={isPreview ? undefined : '_blank'}
                    onClick={isPreview ? (e) => e.preventDefault() : undefined}
                    rel={
                      row.isAffiliatePartner
                        ? 'sponsored noopener noreferrer'
                        : 'noopener noreferrer'
                    }
                    className="inline-flex items-center gap-1 text-sm font-bold hover:underline hover:underline-offset-4"
                    style={{ color: primaryText }}
                  >
                    <span>{row.toolName}</span>
                    <ArrowUpRight
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: block.styles.accentColor }}
                      aria-hidden="true"
                    />
                  </a>
                  <span
                    className="shrink-0 font-mono text-sm font-bold tabular-nums"
                    style={{ color: block.styles.accentColor }}
                  >
                    {row.monthlyCostUsd}
                  </span>
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  {row.category} · {row.tierLabel}
                </div>
                <p
                  className="text-xs leading-relaxed"
                  style={{ color: primaryText, opacity: 0.9 }}
                >
                  {row.auditVerdict}
                </p>
              </div>
              <div
                className={`mt-3 flex items-center justify-between border-t ${borderClass} pt-2 font-mono text-[10px]`}
                style={{ color: block.styles.bodyColor }}
              >
                <span>Verified {row.verifiedDate}</span>
                <span>{row.isAffiliatePartner ? 'Partner' : 'Direct'}</span>
              </div>
            </div>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 8: Newsletter Strip
  const renderNewsletterBanner = (block: HomepageBlock) => {
    const isCentered = block.alignment === 'center';
    const bannerStyle = getBackgroundStyle(
      block.styles.headerBg === 'transparent'
        ? block.styles.accentColor
        : block.styles.headerBg
    );

    return (
      <div style={bannerStyle} className="px-6 py-9 @md:px-10">
        <div
          className={`mx-auto flex max-w-2xl flex-col ${
            isCentered ? 'items-center text-center' : 'items-start text-left'
          }`}
        >
          <button
            type="button"
            disabled={!isPreview || !onSelectBlockIcon}
            onClick={(e) => {
              if (!isPreview || !onSelectBlockIcon) return;
              e.stopPropagation();
              onSelectBlockIcon(block);
            }}
            title={isPreview ? 'Click to change icon & color' : undefined}
            className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/15 transition-transform hover:scale-110"
          >
            <MaterialIcon
              name={block.icon || 'mail'}
              size={20}
              style={{ color: block.styles.titleColor }}
            />
          </button>
          <h2 className="hover-underline-white text-xl font-bold tracking-tight @md:text-2xl">
            {renderEditableBlockText(
              block,
              'title',
              block.title,
              block.styles.titleColor,
              ''
            )}
          </h2>
          {block.subtitle && (
            <p className="mt-2 max-w-xl text-sm leading-relaxed">
              {renderEditableBlockText(
                block,
                'subtitle',
                block.subtitle,
                block.styles.bodyColor,
                ''
              )}
            </p>
          )}

          {newsletterSubscribed ? (
            <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/20 px-5 py-2 text-sm font-semibold text-white">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>Subscribed to the 2027 IQTools Brief.</span>
            </div>
          ) : (
            <form
              onSubmit={
                isPreview ? (e) => e.preventDefault() : handleNewsletterSubmit
              }
              noValidate
              className="mt-5 flex w-full max-w-lg flex-col gap-3 @sm:flex-row @sm:items-center"
            >
              <label htmlFor={`nl-${block.id}`} className="sr-only">
                Email address
              </label>
              <input
                id={`nl-${block.id}`}
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="Enter your email address"
                className="w-full flex-1 border border-white/70 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70"
                required
              />
              <VasoGlassPill
                radius={999}
                depth={1.2}
                blur={1.2}
                specular={0.75}
                pressable={!isPreview}
                ripple={!isPreview}
              >
                <button
                  type="submit"
                  className="w-full cursor-pointer whitespace-nowrap rounded-full bg-white/15 px-6 py-2.5 text-sm font-semibold text-white"
                >
                  <span className="hover-underline-white">Subscribe Free</span>
                </button>
              </VasoGlassPill>
            </form>
          )}

          {newsletterError && (
            <p role="alert" className="mt-2 text-xs font-medium text-white">
              {newsletterError}
            </p>
          )}
        </div>
      </div>
    );
  };

  // LAYOUT 9: Lifehacker DEALS & TOP 2027 OFFERS Conversion Strip
  const renderDealsStrip = (block: HomepageBlock) => {
    const activeDeals = filterDealsByCategory(deals, block.category).slice(0, 4);
    const dark = isDarkColor(block.styles.containerBg);
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', '/latest')}
        <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2 @lg:grid-cols-4">
          {activeDeals.map((deal) => {
            const isExternal =
              deal.href.startsWith('https://') ||
              deal.href.startsWith('http://');

            return (
              <div
                key={deal.id}
                className={`flex flex-col justify-between border ${borderClass} p-4 transition-colors duration-150 hover:border-sky-jersey`}
                style={{ backgroundColor: cardBg }}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className="inline-flex items-center gap-1 rounded-full bg-sky-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider"
                      style={{ color: block.styles.accentColor }}
                    >
                      <MaterialIcon
                        name={deal.icon}
                        size={13}
                        style={{ color: block.styles.accentColor }}
                      />
                      <span>{deal.badge}</span>
                    </span>
                  </div>

                  <h3
                    className="text-base font-bold leading-snug"
                    style={{ color: primaryText }}
                  >
                    {deal.title}
                  </h3>

                  <div className="flex items-baseline gap-2">
                    <span
                      className="font-mono text-lg font-bold tabular-nums"
                      style={{ color: block.styles.accentColor }}
                    >
                      {deal.priceOrPayout}
                    </span>
                    {deal.originalPrice && (
                      <span
                        className="font-mono text-xs line-through opacity-65"
                        style={{ color: block.styles.bodyColor }}
                      >
                        {deal.originalPrice}
                      </span>
                    )}
                  </div>

                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: block.styles.bodyColor }}
                  >
                    {deal.summary}
                  </p>
                </div>

                <div className="mt-4 pt-3">
                  {isExternal && !isPreview ? (
                    <a
                      href={deal.href}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="inline-flex w-full items-center justify-center gap-1.5 bg-sky-jersey-gradient px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                    >
                      <span>{deal.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      {...renderLinkProps(deal.href)}
                      className="inline-flex w-full items-center justify-center gap-1.5 bg-sky-jersey-gradient px-3.5 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                    >
                      <span>{deal.ctaLabel}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </>
    );
  };

  void siteConfig;
  void lead;

  // LAYOUT 10: TABBED FEED + STICKY SIDEBAR (8+4 Classic Blog)
  const renderSidebarFeed = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const activeTab =
      block.category !== 'All' && block.category !== 'Latest 2027 Guides'
        ? block.category
        : sidebarTab;
    const pool = filterPostsByCategory(effectivePosts, activeTab);
    const feedItems = pickDistinctPosts(pool, 6, shownIds, 2);
    const topDeals = deals.filter((d) => d.enabled).slice(0, 3);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';
    const dividerClass = dark ? 'divide-slate-700' : 'divide-stone-rule';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', '/latest')}

        <div className="grid grid-cols-1 gap-8 @lg:grid-cols-12">
          {/* Left 8 Cols: Interactive Category Tabs + Clean Feed */}
          <div className="@lg:col-span-8">
            <div className="mb-5 flex flex-wrap items-center gap-1.5">
              {['All', ...POST_CATEGORIES].map((cat) => {
                const isActive = activeTab === cat;
                const displayCat = cat
                  .replace(' in 2027', '')
                  .replace(' Networks', '');
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSidebarTab(cat)}
                    style={
                      isActive
                        ? {
                            backgroundColor: block.styles.accentColor,
                            borderColor: block.styles.accentColor,
                            color: '#FFFFFF',
                          }
                        : undefined
                    }
                    className={`border px-3 py-1 text-xs font-semibold transition-colors ${
                      isActive
                        ? ''
                        : `${borderClass} bg-white text-ink-muted hover:text-ink`
                    }`}
                  >
                    {displayCat}
                  </button>
                );
              })}
            </div>

            <div className={`divide-y ${dividerClass}`}>
              {feedItems.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col gap-4 py-5 first:pt-1 @sm:flex-row @sm:items-start"
                >
                  {renderEditablePhoto(
                    item,
                    'aspect-[16/10] w-full shrink-0 @sm:h-[118px] @sm:w-[190px]',
                    true
                  )}
                  <div className="min-w-0 flex-1 space-y-1.5">
                    {renderCategoryTag(item, block.styles.accentColor)}
                    <h3 className="text-base font-bold leading-snug @md:text-lg">
                      {renderEditablePostText(
                        item,
                        'title',
                        primaryText,
                        'transition-opacity duration-150 group-hover:opacity-80',
                        true
                      )}
                    </h3>
                    <p className="line-clamp-2 text-xs leading-relaxed">
                      {renderEditablePostText(
                        item,
                        'excerpt',
                        block.styles.bodyColor,
                        ''
                      )}
                    </p>
                    <div
                      className="flex items-center gap-2 text-[11px]"
                      style={{ color: block.styles.bodyColor }}
                    >
                      {renderEditablePostText(
                        item,
                        'author',
                        block.styles.bodyColor,
                        'font-medium'
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{item.readTime}</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>

          {/* Right 4 Cols: Sticky Sidebar (Top Picks + Editorial Box) */}
          <aside className="@lg:col-span-4">
            <div className="space-y-5 @lg:sticky @lg:top-24">
              <div
                className={`border ${borderClass} p-5`}
                style={{ backgroundColor: cardBg }}
              >
                <div
                  className="mb-3.5 flex items-center justify-between border-b-2 pb-2"
                  style={{ borderColor: block.styles.accentColor }}
                >
                  <span
                    className="text-xs font-bold uppercase tracking-wider"
                    style={{ color: primaryText }}
                  >
                    {block.subtitle || 'Top Picks'}
                  </span>
                  <Link
                    {...renderLinkProps('/evaluations')}
                    className="text-[11px] font-bold uppercase hover:underline"
                    style={{ color: block.styles.accentColor }}
                  >
                    View all
                  </Link>
                </div>

                <div className={`divide-y ${dividerClass}`}>
                  {topDeals.map((deal) => {
                    const ext =
                      deal.href.startsWith('https://') ||
                      deal.href.startsWith('http://');
                    return (
                      <div key={deal.id} className="space-y-1.5 py-3.5 first:pt-1 last:pb-0">
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider"
                            style={{ color: block.styles.accentColor }}
                          >
                            <MaterialIcon name={deal.icon} size={13} />
                            <span>{deal.badge}</span>
                          </span>
                          <span
                            className="font-mono text-xs font-bold"
                            style={{ color: block.styles.accentColor }}
                          >
                            {deal.priceOrPayout}
                          </span>
                        </div>
                        <div
                          className="text-sm font-bold"
                          style={{ color: primaryText }}
                        >
                          {deal.title}
                        </div>
                        <p
                          className="text-xs leading-relaxed"
                          style={{ color: block.styles.bodyColor }}
                        >
                          {deal.summary}
                        </p>
                        {ext && !isPreview ? (
                          <a
                            href={deal.href}
                            target="_blank"
                            rel="sponsored noopener noreferrer"
                            className="inline-flex items-center gap-1 pt-1 text-xs font-bold hover:underline"
                            style={{ color: block.styles.accentColor }}
                          >
                            <span>{deal.ctaLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </a>
                        ) : (
                          <Link
                            {...renderLinkProps(deal.href)}
                            className="inline-flex items-center gap-1 pt-1 text-xs font-bold hover:underline"
                            style={{ color: block.styles.accentColor }}
                          >
                            <span>{deal.ctaLabel}</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                          </Link>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div
                className={`border ${borderClass} p-5`}
                style={{
                  backgroundColor: dark ? '#1E293B' : '#F4F9FD',
                }}
              >
                <div
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: primaryText }}
                >
                  Independent Testing
                </div>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: block.styles.bodyColor }}
                >
                  Every automation stack, web host, and CPA network is audited on
                  live accounts without paid placement.
                </p>
                <Link
                  {...renderLinkProps('/methodology')}
                  className="mt-2.5 inline-block text-xs font-bold hover:underline"
                  style={{ color: block.styles.accentColor }}
                >
                  Our Testing Methodology →
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </>
    );
  };

  // LAYOUT 11: ASYMMETRIC BENTO MAGAZINE GRID (2+2 Balanced)
  const renderBentoGrid = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const items = pickDistinctPosts(pool, 4, shownIds, 2);
    const heroCard = items[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const wideCard = items[1] ?? DEFAULT_EDITORIAL_POSTS[1];
    const tileCards = items.slice(2, 4);
    const dark = isDarkColor(block.styles.containerBg);
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', getCategoryHref(block.category))}
        <div className="grid grid-cols-1 gap-5 @lg:grid-cols-12">
          {/* Left 6 Cols: Tall Spotlight Card */}
          <article
            className={`group flex flex-col justify-between overflow-hidden border ${borderClass} transition-transform duration-200 hover:-translate-y-0.5 @lg:col-span-6`}
            style={{ backgroundColor: cardBg }}
          >
            {renderEditablePhoto(heroCard, 'aspect-[16/10] w-full')}
            <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
              <div className="space-y-2">
                {renderCategoryTag(heroCard, block.styles.accentColor)}
                <h3 className="text-xl font-bold leading-snug">
                  {renderEditablePostText(
                    heroCard,
                    'title',
                    primaryText,
                    'transition-opacity duration-150 group-hover:opacity-80',
                    true
                  )}
                </h3>
                <p className="text-xs leading-relaxed @sm:text-sm">
                  {renderEditablePostText(
                    heroCard,
                    'excerpt',
                    block.styles.bodyColor,
                    ''
                  )}
                </p>
              </div>
              <div
                className="flex items-center justify-between border-t pt-3 text-[11px]"
                style={{
                  borderColor: dark ? '#334155' : '#E2E8F0',
                  color: block.styles.bodyColor,
                }}
              >
                {renderEditablePostText(
                  heroCard,
                  'author',
                  block.styles.bodyColor,
                  'font-medium'
                )}
                <span className="font-mono">{heroCard.readTime}</span>
              </div>
            </div>
          </article>

          {/* Right 6 Cols: 1 Wide Horizontal Card + 2 Crisp Tiles */}
          <div className="flex flex-col gap-5 @lg:col-span-6">
            <article
              className={`group grid grid-cols-1 overflow-hidden border ${borderClass} transition-transform duration-200 hover:-translate-y-0.5 @sm:grid-cols-12`}
              style={{ backgroundColor: cardBg }}
            >
              <div className="@sm:col-span-5">
                {renderEditablePhoto(
                  wideCard,
                  'h-full min-h-[150px] w-full',
                  true
                )}
              </div>
              <div className="flex flex-col justify-between space-y-2 p-4 @sm:col-span-7">
                <div className="space-y-1.5">
                  {renderCategoryTag(wideCard, block.styles.accentColor)}
                  <h4 className="text-base font-bold leading-snug">
                    {renderEditablePostText(
                      wideCard,
                      'title',
                      primaryText,
                      'transition-opacity duration-150 group-hover:opacity-80',
                      true
                    )}
                  </h4>
                  <p className="line-clamp-2 text-xs leading-relaxed">
                    {renderEditablePostText(
                      wideCard,
                      'excerpt',
                      block.styles.bodyColor,
                      ''
                    )}
                  </p>
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  {wideCard.readTime}
                </div>
              </div>
            </article>

            <div className="grid flex-1 grid-cols-1 gap-5 @sm:grid-cols-2">
              {tileCards.map((tile) => (
                <article
                  key={tile.id}
                  className={`group flex flex-col overflow-hidden border ${borderClass} transition-transform duration-200 hover:-translate-y-0.5`}
                  style={{ backgroundColor: cardBg }}
                >
                  {renderEditablePhoto(tile, 'aspect-[16/9] w-full', true)}
                  <div className="flex flex-1 flex-col justify-between space-y-2 p-4">
                    <div className="space-y-1">
                      {renderCategoryTag(tile, block.styles.accentColor)}
                      <h4 className="text-sm font-bold leading-snug">
                        {renderEditablePostText(
                          tile,
                          'title',
                          primaryText,
                          'transition-opacity duration-150 group-hover:opacity-80',
                          true
                        )}
                      </h4>
                    </div>
                    <div
                      className="text-[10px]"
                      style={{ color: block.styles.bodyColor }}
                    >
                      {tile.author} · {tile.readTime}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </>
    );
  };

  // LAYOUT 12: COMPACT 2-COLUMN HORIZONTAL LIST (Tight & Scannable)
  const renderCompactList = (
    block: HomepageBlock,
    shownIds: Set<string>
  ) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const items = pickDistinctPosts(pool, 4, shownIds, 2);
    const dark = isDarkColor(block.styles.containerBg);
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', getCategoryHref(block.category))}
        <div className="grid grid-cols-1 gap-4 @md:grid-cols-2">
          {items.map((item) => (
            <article
              key={item.id}
              className={`group flex items-start gap-4 border ${borderClass} p-3.5 transition-colors duration-150 hover:border-sky-jersey`}
              style={{ backgroundColor: cardBg }}
            >
              {renderEditablePhoto(
                item,
                'h-[84px] w-[124px] shrink-0',
                true
              )}
              <div className="min-w-0 flex-1 space-y-1">
                {renderCategoryTag(item, block.styles.accentColor)}
                <h3 className="text-sm font-bold leading-snug">
                  {renderEditablePostText(
                    item,
                    'title',
                    primaryText,
                    'transition-opacity duration-150 group-hover:opacity-80',
                    true
                  )}
                </h3>
                <div
                  className="flex items-center gap-2 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  {renderEditablePostText(
                    item,
                    'author',
                    block.styles.bodyColor,
                    ''
                  )}
                  <span aria-hidden="true">·</span>
                  <span>{item.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  return (
    <div className="@container bg-white">

      {visibleBlocks.length === 0 ? (
        <div className="mx-auto max-w-[1200px] px-6 py-16 text-center text-sm text-ink-muted">
          No visible blocks enabled. Add or toggle a block in the Page Builder.
        </div>
      ) : (() => {
        const shownIds = new Set<string>();
        return visibleBlocks.map((block) => {
          const isSelected = isPreview && selectedBlockId === block.id;
          return (
            <motion.section
              key={block.id}
              id={block.anchor || block.id}
              initial={isPreview ? false : { opacity: 0, y: 12 }}
              whileInView={isPreview ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
              onClick={
                isPreview && onSelectBlock
                  ? () => onSelectBlock(block.id)
                  : undefined
              }
              style={
                block.styles.containerBg === 'transparent'
                  ? undefined
                  : getBackgroundStyle(block.styles.containerBg)
              }
              className={`relative scroll-mt-28 transition-shadow duration-150 ${
                isPreview
                  ? 'cursor-pointer hover:ring-2 hover:ring-inset hover:ring-sky-jersey/70'
                  : ''
              } ${isSelected ? 'ring-2 ring-inset ring-forest' : ''}`}
            >
              {isPreview && (
                <div className="pointer-events-none absolute right-3 top-2 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                  <span>{block.title}</span>
                </div>
              )}

              <div
                className={`mx-auto max-w-[1200px] px-5 @md:px-6 ${getSpacingClass(
                  block.spacing
                )}`}
              >
                {block.layout === 'top-stories-hero' &&
                  renderTopStoriesHero(block, shownIds)}
                {block.layout === 'trending-strip' &&
                  renderTrendingStrip(block, shownIds)}
                {block.layout === 'featured-series' &&
                  renderFeaturedSeries(block, shownIds)}
                {block.layout === 'mission-split' && renderMissionSplit(block)}
                {block.layout === 'category-spotlight' &&
                  renderCategorySpotlight(block, shownIds)}
                {block.layout === 'three-column-grid' &&
                  renderThreeColumnGrid(block, shownIds)}
                {block.layout === 'sidebar-feed' &&
                  renderSidebarFeed(block, shownIds)}
                {block.layout === 'bento-grid' &&
                  renderBentoGrid(block, shownIds)}
                {block.layout === 'compact-list' &&
                  renderCompactList(block, shownIds)}
                {block.layout === 'deals-strip' && renderDealsStrip(block)}
                {block.layout === 'benchmark-matrix' &&
                  renderBenchmarkMatrix(block)}
                {block.layout === 'newsletter-banner' &&
                  renderNewsletterBanner(block)}
              </div>
            </motion.section>
          );
        });
      })()}
    </div>
  );
}