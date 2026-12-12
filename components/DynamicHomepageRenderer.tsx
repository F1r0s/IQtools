'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Link from 'next/link';
import { ArrowUpRight, Check } from 'lucide-react';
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
  type BlockAlignment,
  type BlockSpacing,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  filterPostsByCategory,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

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
  onSelectBlock?: (id: string) => void;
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
  return 'auto_awesome';
}

export default function DynamicHomepageRenderer({
  blocks,
  lead,
  benchmarks,
  siteConfig,
  posts = DEFAULT_EDITORIAL_POSTS,
  isPreview = false,
  selectedBlockId = null,
  onSelectBlock,
}: DynamicHomepageRendererProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [clientBlocks, setClientBlocks] = useState<HomepageBlock[] | null>(null);
  const [clientPosts, setClientPosts] = useState<EditorialPost[] | null>(null);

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

  // Lifehacker Signature Clean Header: UPPERCASE TITLE ─────────── SEE MORE
  const renderSectionDivider = (
    block: HomepageBlock,
    ctaLabel = 'SEE MORE',
    ctaHref = '/benchmarks',
    customTitle?: string
  ) => {
    const label = customTitle ?? block.title;
    const isTransparent = block.styles.headerBg === 'transparent';
    const isCentered = block.alignment === 'center';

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
            <MaterialIcon
              name={block.icon}
              size={18}
              style={{ color: block.styles.titleColor }}
            />
            <h2
              className="text-base font-bold uppercase tracking-wider sm:text-lg"
              style={{ color: block.styles.titleColor }}
            >
              <Link
                {...renderLinkProps(ctaHref)}
                className="hover-underline-white"
                style={{ color: block.styles.titleColor }}
              >
                {label}
              </Link>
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
          <MaterialIcon
            name={block.icon}
            size={17}
            style={{ color: block.styles.accentColor }}
          />
          <h2
            className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base"
            style={{ color: block.styles.titleColor }}
          >
            {label}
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

  const renderCategoryTag = (post: EditorialPost, accentColor: string) => (
    <div
      className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-[0.08em]"
      style={{ color: accentColor }}
    >
      <MaterialIcon name={getCategoryIconName(post.category)} size={13} />
      <span>{post.tag}</span>
    </div>
  );

  // LAYOUT 1: Lifehacker TOP STORIES (8 cols: 1 big + 2 medium) + LATEST (4 cols: right-thumbnail list)
  const renderTopStoriesHero = (block: HomepageBlock) => {
    const feed = filterPostsByCategory(effectivePosts, block.category);
    const mainStory = feed[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const subStories = feed.slice(1, 3);
    const latestFeed = effectivePosts
      .filter((p) => p.status === 'published' && p.id !== mainStory.id)
      .slice(0, 6);

    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const dividerClass = dark ? 'divide-slate-700' : 'divide-stone-rule';

    return (
      <div className="grid grid-cols-1 gap-8 @lg:grid-cols-12">
        {/* Left 8 Columns: TOP STORIES */}
        <div className="@lg:col-span-8">
          {renderSectionDivider(block, '', '/evaluations', block.title || 'Top Stories')}

          {/* Big Lead Hero Card */}
          <article className="group mb-7">
            <Link
              {...renderLinkProps(mainStory.href)}
              className="relative block aspect-[16/9] w-full overflow-hidden bg-sky-soft"
            >
              <img
                src={mainStory.imageUrl}
                alt={mainStory.title}
                className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
              />
              {mainStory.badge && (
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
                      {mainStory.badge}
                    </span>
                  </VasoGlassPill>
                </div>
              )}
            </Link>

            <div className="mt-3.5 space-y-2">
              {renderCategoryTag(mainStory, block.styles.accentColor)}
              <h3
                className="text-xl font-bold leading-snug tracking-tight transition-opacity duration-150 group-hover:opacity-80 @md:text-2xl"
                style={{ color: primaryText }}
              >
                <Link {...renderLinkProps(mainStory.href)}>
                  {mainStory.title}
                </Link>
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: block.styles.bodyColor }}
              >
                {mainStory.excerpt}
              </p>
              <div
                className="flex items-center gap-2 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={14} />
                <span className="font-medium">{mainStory.author}</span>
                <span aria-hidden="true">·</span>
                <span>{mainStory.date}</span>
              </div>
            </div>
          </article>

          {/* 2 Side-by-Side Medium Stories Below Hero */}
          <div className="grid grid-cols-1 gap-6 @sm:grid-cols-2">
            {subStories.map((story) => (
              <article key={story.id} className="group flex flex-col">
                <Link
                  {...renderLinkProps(story.href)}
                  className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
                >
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
                <div className="mt-2.5 space-y-1.5">
                  {renderCategoryTag(story, block.styles.accentColor)}
                  <h4
                    className="text-base font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                    style={{ color: primaryText }}
                  >
                    <Link {...renderLinkProps(story.href)}>{story.title}</Link>
                  </h4>
                  <div
                    className="flex items-center gap-1.5 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="person" size={13} />
                    <span>{story.author}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>

        {/* Right 4 Columns: LATEST Feed with Right-Hand Thumbnails */}
        <aside className="@lg:col-span-4">
          {renderSectionDivider(
            { ...block, icon: 'schedule' },
            'SEE MORE',
            '/benchmarks',
            block.subtitle || 'Latest'
          )}

          <div className={`divide-y ${dividerClass}`}>
            {latestFeed.map((item) => (
              <article
                key={item.id}
                className="group flex items-start justify-between gap-3.5 py-3.5 first:pt-0"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  {renderCategoryTag(item, block.styles.accentColor)}
                  <h4
                    className="text-[13px] font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                    style={{ color: primaryText }}
                  >
                    <Link {...renderLinkProps(item.href)}>{item.title}</Link>
                  </h4>
                  <div
                    className="flex items-center gap-1 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="calendar_today" size={11} />
                    <span>{item.date}</span>
                  </div>
                </div>

                <Link
                  {...renderLinkProps(item.href)}
                  className="block h-[62px] w-[86px] shrink-0 overflow-hidden bg-sky-soft"
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
              </article>
            ))}
          </div>
        </aside>
      </div>
    );
  };

  // LAYOUT 2: Lifehacker TRENDING NOW (5-Column Compact Horizontal Strip)
  const renderTrendingStrip = (block: HomepageBlock) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const trending = pool.filter((p) => p.trending);
    const items = (trending.length >= 5 ? trending : pool).slice(0, 5);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, '', '/benchmarks')}
        <div className="grid grid-cols-1 gap-5 @sm:grid-cols-2 @md:grid-cols-3 @lg:grid-cols-5">
          {items.map((item) => (
            <article key={item.id} className="group flex flex-col">
              <Link
                {...renderLinkProps(item.href)}
                className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-400 group-hover:scale-[1.04]"
                />
              </Link>
              <div className="mt-2.5 space-y-1">
                {renderCategoryTag(item, block.styles.accentColor)}
                <h3
                  className="text-[13px] font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                  style={{ color: primaryText }}
                >
                  <Link {...renderLinkProps(item.href)}>{item.title}</Link>
                </h3>
                <div
                  className="flex items-center gap-1 pt-0.5 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  <MaterialIcon name="person" size={12} />
                  <span>{item.author}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 3: Lifehacker FEATURED SERIES (Top 8+4 Row + Bottom 3-Col Row)
  const renderFeaturedSeries = (block: HomepageBlock) => {
    const pool = filterPostsByCategory(effectivePosts, block.category);
    const featuredPool = pool.filter((p) => p.featured);
    const ordered = featuredPool.length >= 5 ? featuredPool : pool;
    const leadStory = ordered[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const sideStory = ordered[1] ?? DEFAULT_EDITORIAL_POSTS[1];
    const bottomRow = ordered.slice(2, 5);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', '/evaluations')}

        {/* Top 8 + 4 Split */}
        <div className="mb-7 grid grid-cols-1 gap-6 @lg:grid-cols-12">
          <article className="group @lg:col-span-8">
            <Link
              {...renderLinkProps(leadStory.href)}
              className="block aspect-[16/9] w-full overflow-hidden bg-sky-soft"
            >
              <img
                src={leadStory.imageUrl}
                alt={leadStory.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </Link>
            <div className="mt-3 space-y-1.5">
              {renderCategoryTag(leadStory, block.styles.accentColor)}
              <h3
                className="text-xl font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80 @md:text-2xl"
                style={{ color: primaryText }}
              >
                <Link {...renderLinkProps(leadStory.href)}>
                  {leadStory.title}
                </Link>
              </h3>
              <div
                className="flex items-center gap-2 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={13} />
                <span>{leadStory.author}</span>
                <span aria-hidden="true">·</span>
                <span>{leadStory.date}</span>
              </div>
            </div>
          </article>

          <article className="group @lg:col-span-4">
            <Link
              {...renderLinkProps(sideStory.href)}
              className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
            >
              <img
                src={sideStory.imageUrl}
                alt={sideStory.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
              />
            </Link>
            <div className="mt-3 space-y-1.5">
              {renderCategoryTag(sideStory, block.styles.accentColor)}
              <h3
                className="text-base font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                style={{ color: primaryText }}
              >
                <Link {...renderLinkProps(sideStory.href)}>
                  {sideStory.title}
                </Link>
              </h3>
              <p
                className="text-xs leading-relaxed"
                style={{ color: block.styles.bodyColor }}
              >
                {sideStory.excerpt}
              </p>
              <div
                className="flex items-center gap-2 text-[11px]"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={12} />
                <span>{sideStory.author}</span>
                <span aria-hidden="true">·</span>
                <span>{sideStory.date}</span>
              </div>
            </div>
          </article>
        </div>

        {/* Bottom 3-Column Row */}
        <div className="grid grid-cols-1 gap-6 @md:grid-cols-3">
          {bottomRow.map((item) => (
            <article key={item.id} className="group flex flex-col">
              <Link
                {...renderLinkProps(item.href)}
                className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
              >
                <img
                  src={item.imageUrl}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform duration-400 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="mt-2.5 space-y-1">
                {renderCategoryTag(item, block.styles.accentColor)}
                <h4
                  className="text-sm font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                  style={{ color: primaryText }}
                >
                  <Link {...renderLinkProps(item.href)}>{item.title}</Link>
                </h4>
                <div
                  className="flex items-center gap-1.5 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  <MaterialIcon name="person" size={12} />
                  <span>{item.author}</span>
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

  // LAYOUT 4: Lifehacker OUR MISSION / OUR TEAM Bordered Trust Box (E-E-A-T)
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
              <h2
                className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base"
                style={{ color: primaryText }}
              >
                {block.title || 'Our Mission'}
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
              <h2
                className="text-sm font-bold uppercase tracking-[0.08em] @md:text-base"
                style={{ color: primaryText }}
              >
                {block.subtitle || 'Our Testing Team'}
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

  // LAYOUT 5: Lifehacker CATEGORY SPOTLIGHT (1 Big Left Feature + 4 Compact Thumbnail-Left Rows)
  const renderCategorySpotlight = (block: HomepageBlock) => {
    const feed = filterPostsByCategory(effectivePosts, block.category);
    const leadStory = feed[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    const sideStories = feed.slice(1, 5);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const dividerClass = dark ? 'divide-slate-700' : 'divide-stone-rule';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', '/benchmarks')}
        <div className="grid grid-cols-1 gap-7 @lg:grid-cols-12">
          {/* Left 7 Cols: Large Feature */}
          <article className="group @lg:col-span-7">
            <Link
              {...renderLinkProps(leadStory.href)}
              className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
            >
              <img
                src={leadStory.imageUrl}
                alt={leadStory.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
            </Link>
            <div className="mt-3.5 space-y-2">
              {renderCategoryTag(leadStory, block.styles.accentColor)}
              <h3
                className="text-xl font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80 @md:text-2xl"
                style={{ color: primaryText }}
              >
                <Link {...renderLinkProps(leadStory.href)}>
                  {leadStory.title}
                </Link>
              </h3>
              <p
                className="text-sm leading-relaxed"
                style={{ color: block.styles.bodyColor }}
              >
                {leadStory.excerpt}
              </p>
              <div
                className="flex items-center gap-1.5 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <MaterialIcon name="person" size={14} />
                <span>{leadStory.author}</span>
              </div>
            </div>
          </article>

          {/* Right 5 Cols: 4 Compact Horizontal Thumbnail-Left Cards */}
          <div className={`flex flex-col divide-y ${dividerClass} @lg:col-span-5`}>
            {sideStories.map((story) => (
              <article
                key={story.id}
                className="group flex items-start gap-3.5 py-3.5 first:pt-0 last:pb-0"
              >
                <Link
                  {...renderLinkProps(story.href)}
                  className="block h-[72px] w-[112px] shrink-0 overflow-hidden bg-sky-soft"
                >
                  <img
                    src={story.imageUrl}
                    alt={story.title}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  {renderCategoryTag(story, block.styles.accentColor)}
                  <h4
                    className="text-[13px] font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                    style={{ color: primaryText }}
                  >
                    <Link {...renderLinkProps(story.href)}>{story.title}</Link>
                  </h4>
                  <div
                    className="flex items-center gap-1 text-[11px]"
                    style={{ color: block.styles.bodyColor }}
                  >
                    <MaterialIcon name="person" size={12} />
                    <span>{story.author}</span>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </>
    );
  };

  // LAYOUT 6: Clean 3-Column Equal Card Grid
  const renderThreeColumnGrid = (block: HomepageBlock) => {
    const cards = filterPostsByCategory(effectivePosts, block.category).slice(0, 3);
    const dark = isDarkColor(block.styles.containerBg);
    const primaryText = dark ? '#F8FAFC' : '#0F172A';
    const cardBg = dark ? '#1E293B' : '#FFFFFF';
    const borderClass = dark ? 'border-slate-700' : 'border-stone-rule';

    return (
      <>
        {renderSectionDivider(block, 'SEE MORE', '/benchmarks')}
        <div className="grid grid-cols-1 gap-6 @md:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.id}
              className={`group flex flex-col overflow-hidden border ${borderClass}`}
              style={{ backgroundColor: cardBg }}
            >
              <Link
                {...renderLinkProps(card.href)}
                className="block aspect-[16/10] w-full overflow-hidden bg-sky-soft"
              >
                <img
                  src={card.imageUrl}
                  alt={card.title}
                  className="h-full w-full object-cover transition-transform duration-400 group-hover:scale-[1.03]"
                />
              </Link>
              <div className="flex flex-1 flex-col justify-between space-y-3 p-4">
                <div className="space-y-1.5">
                  {renderCategoryTag(card, block.styles.accentColor)}
                  <h3
                    className="text-base font-bold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                    style={{ color: primaryText }}
                  >
                    <Link {...renderLinkProps(card.href)}>{card.title}</Link>
                  </h3>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: block.styles.bodyColor }}
                  >
                    {card.excerpt}
                  </p>
                </div>
                <div
                  className="flex items-center justify-between pt-2 text-[11px]"
                  style={{ color: block.styles.bodyColor }}
                >
                  <span>{card.author}</span>
                  <span className="font-mono">{card.readTime}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  // LAYOUT 7: Compact 3×2 Benchmark & Payout Data Matrix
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

  // LAYOUT 8: Man City Sky Blue Newsletter Strip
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
          <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/15">
            <MaterialIcon
              name={block.icon || 'mail'}
              size={20}
              style={{ color: block.styles.titleColor }}
            />
          </div>
          <h2
            className="hover-underline-white text-xl font-bold tracking-tight @md:text-2xl"
            style={{ color: block.styles.titleColor }}
          >
            {block.title}
          </h2>
          {block.subtitle && (
            <p
              className="mt-2 max-w-xl text-sm leading-relaxed"
              style={{ color: block.styles.bodyColor }}
            >
              {block.subtitle}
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

          <div
            className={`mt-4 flex flex-wrap gap-2 text-[11px] font-semibold text-white/95 ${
              isCentered ? 'justify-center' : 'justify-start'
            }`}
          >
            <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
              <MaterialIcon name="smart_toy" size={13} className="text-white" />
              <span>AI &amp; Automation</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
              <MaterialIcon name="dns" size={13} className="text-white" />
              <span>Hosting 2027</span>
            </span>
            <span className="inline-flex items-center gap-1 rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
              <MaterialIcon name="payments" size={13} className="text-white" />
              <span>CPA &amp; Make Money</span>
            </span>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="@container bg-white">
      {/* Quiet Editorial Edition Strip */}
      <div className="border-b border-stone-rule bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-2 px-6 py-2.5 text-[11px] text-ink-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold text-forest">
              {siteConfig.issueLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{siteConfig.editionPeriod}</span>
            <span aria-hidden="true">·</span>
            <span>AI Automation, Best Hosting 2027 &amp; CPA Research</span>
          </div>
          <span className="font-mono tabular-nums">
            Updated {lead.updatedDate}
          </span>
        </div>
      </div>

      {/* Dynamic Lifehacker-Style Blocks */}
      {visibleBlocks.length === 0 ? (
        <div className="mx-auto max-w-[1200px] px-6 py-16 text-center text-sm text-ink-muted">
          No visible blocks enabled. Add or toggle a block in the Page Builder.
        </div>
      ) : (
        visibleBlocks.map((block) => {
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
                <div className="pointer-events-none absolute right-3 top-2 z-20 inline-flex items-center gap-1.5 rounded bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-white">
                  <span>{block.layout}</span>
                  <span>·</span>
                  <span>{block.category}</span>
                </div>
              )}

              <div
                className={`mx-auto max-w-[1200px] px-5 @md:px-6 ${getSpacingClass(
                  block.spacing
                )}`}
              >
                {block.layout === 'top-stories-hero' &&
                  renderTopStoriesHero(block)}
                {block.layout === 'trending-strip' && renderTrendingStrip(block)}
                {block.layout === 'featured-series' &&
                  renderFeaturedSeries(block)}
                {block.layout === 'mission-split' && renderMissionSplit(block)}
                {block.layout === 'category-spotlight' &&
                  renderCategorySpotlight(block)}
                {block.layout === 'three-column-grid' &&
                  renderThreeColumnGrid(block)}
                {block.layout === 'benchmark-matrix' &&
                  renderBenchmarkMatrix(block)}
                {block.layout === 'newsletter-banner' &&
                  renderNewsletterBanner(block)}
              </div>
            </motion.section>
          );
        })
      )}
    </div>
  );
}