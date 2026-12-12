'use client';

import { useEffect, useState, type CSSProperties } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRight, ArrowUpRight, Check } from 'lucide-react';
import { motion } from 'motion/react';
import editorialStudyImg from '@/src/assets/images/editorial_workspace_study_1797019929586.jpg';
import MaterialIcon from '@/components/MaterialIcon';
import VasoGlassPill from '@/components/VasoGlassPill';
import type {
  BenchmarkRow,
  EditorialCardItem,
  EditorialEvaluation,
} from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';
import {
  LOCAL_LAYOUT_STORAGE_KEY,
  resolveCategoryBenchmarks,
  resolveCategoryCards,
  sanitizeHomepageBlocks,
  type BlockAlignment,
  type BlockSpacing,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';

interface DynamicHomepageRendererProps {
  blocks: HomepageBlock[];
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  latestBriefings: EditorialCardItem[];
  topPicks: EditorialCardItem[];
  isPreview?: boolean;
  selectedBlockId?: string | null;
  onSelectBlock?: (id: string) => void;
}

function getSpacingClass(spacing: BlockSpacing): string {
  if (spacing === 'compact') return 'py-5';
  if (spacing === 'spacious') return 'py-14';
  return 'py-9';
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
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance < 0.45;
}

function getHeaderAlignmentClasses(alignment: BlockAlignment): string {
  if (alignment === 'center') {
    return 'flex-col items-center text-center';
  }
  if (alignment === 'left') {
    return 'flex-col items-start text-left sm:flex-row sm:items-center sm:justify-between';
  }
  return 'flex-col items-start text-left sm:flex-row sm:items-end sm:justify-between';
}

function getBackgroundStyle(value: string): CSSProperties {
  if (value.startsWith('linear-gradient')) {
    return { backgroundImage: value };
  }
  return { backgroundColor: value };
}

export default function DynamicHomepageRenderer({
  blocks,
  lead,
  benchmarks,
  siteConfig,
  latestBriefings,
  topPicks,
  isPreview = false,
  selectedBlockId = null,
  onSelectBlock,
}: DynamicHomepageRendererProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [clientBlocks, setClientBlocks] = useState<HomepageBlock[] | null>(null);

  useEffect(() => {
    if (isPreview) return;
    try {
      const raw = window.localStorage.getItem(LOCAL_LAYOUT_STORAGE_KEY);
      if (!raw) return;
      const parsed = sanitizeHomepageBlocks(JSON.parse(raw));
      if (parsed && parsed.length > 0) {
        setClientBlocks(parsed);
      }
    } catch {
      // Ignore storage access errors
    }
  }, [isPreview]);

  const effectiveBlocks = isPreview ? blocks : (clientBlocks ?? blocks);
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

  const renderSectionHeader = (
    block: HomepageBlock,
    ctaLabel: string,
    ctaHref: string
  ) => {
    const isTransparent = block.styles.headerBg === 'transparent';
    const headerHasGradientOrFill = !isTransparent;
    const isCentered = block.alignment === 'center';

    return (
      <div
        style={
          headerHasGradientOrFill
            ? getBackgroundStyle(block.styles.headerBg)
            : undefined
        }
        className={`mb-7 flex gap-3 ${getHeaderAlignmentClasses(
          block.alignment
        )} ${
          headerHasGradientOrFill
            ? 'px-5 py-4'
            : 'border-b border-stone-rule pb-4'
        }`}
      >
        <div
          className={`space-y-1 ${isCentered ? 'flex flex-col items-center' : ''}`}
        >
          <div className="flex items-center gap-2">
            <MaterialIcon
              name={block.icon}
              size={20}
              style={{
                color: headerHasGradientOrFill
                  ? block.styles.titleColor
                  : block.styles.accentColor,
              }}
            />
            <h2
              className="font-sans text-xl font-bold tracking-tight sm:text-2xl"
              style={{ color: block.styles.titleColor }}
            >
              <Link
                href={isPreview ? '#' : ctaHref}
                onClick={isPreview ? (e) => e.preventDefault() : undefined}
                className={
                  headerHasGradientOrFill ? 'hover-underline-white' : 'hover:underline hover:underline-offset-4'
                }
                style={{ color: block.styles.titleColor }}
              >
                {block.title}
              </Link>
            </h2>
          </div>
          {block.subtitle && (
            <p
              className="max-w-2xl text-xs sm:text-sm"
              style={{
                color: headerHasGradientOrFill
                  ? block.styles.titleColor
                  : block.styles.bodyColor,
                opacity: headerHasGradientOrFill ? 0.92 : 1,
              }}
            >
              {block.subtitle}
            </p>
          )}
        </div>

        <Link
          href={isPreview ? '#' : ctaHref}
          onClick={isPreview ? (e) => e.preventDefault() : undefined}
          className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold"
          style={{
            color: headerHasGradientOrFill
              ? block.styles.titleColor
              : block.styles.accentColor,
          }}
        >
          <span className={headerHasGradientOrFill ? 'hover-underline-white' : 'hover:underline hover:underline-offset-4'}>
            {ctaLabel}
          </span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    );
  };

  const renderEditorialHero = (block: HomepageBlock) => {
    const darkSurface = isDarkColor(block.styles.containerBg);
    const cardBg = darkSurface ? '#1E293B' : '#FFFFFF';
    const borderClass = darkSurface ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = darkSurface ? '#F8FAFC' : '#0F172A';
    const categoryFeed =
      block.category === 'Latest 2027 Guides' || block.category === 'All'
        ? latestBriefings
        : [
            resolveCategoryCards(block.category).lead,
            ...resolveCategoryCards(block.category).items,
          ];

    return (
      <div className={`grid grid-cols-1 gap-8 border-b ${borderClass} pb-8 lg:grid-cols-12`}>
        {/* Left Column (3 cols): Recent Guides */}
        <aside className={`order-2 flex flex-col lg:order-1 lg:col-span-3 lg:border-r ${borderClass} lg:pr-6`}>
          <div
            className="mb-4 flex items-center justify-between border-b-2 pb-2"
            style={{ borderColor: block.styles.accentColor }}
          >
            <div className="flex items-center gap-1.5">
              <MaterialIcon
                name={block.icon}
                size={16}
                style={{ color: block.styles.accentColor }}
              />
              <h2
                className="text-base font-bold tracking-tight"
                style={{ color: block.styles.titleColor }}
              >
                {block.title}
              </h2>
            </div>
            <span
              className="font-mono text-[11px] font-semibold"
              style={{ color: block.styles.accentColor }}
            >
              LIVE
            </span>
          </div>

          <div className={`divide-y ${darkSurface ? 'divide-slate-700' : 'divide-stone-rule'}`}>
            {categoryFeed.slice(0, 4).map((item) => (
              <article key={item.id} className="group py-4 first:pt-1">
                <div
                  className="mb-1 text-[11px] font-semibold uppercase tracking-wider"
                  style={{ color: block.styles.accentColor }}
                >
                  {item.tag}
                </div>
                <h3
                  className="text-sm font-semibold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                  style={{ color: primaryText }}
                >
                  <Link
                    href={isPreview ? '#' : item.href}
                    onClick={isPreview ? (e) => e.preventDefault() : undefined}
                  >
                    {item.title}
                  </Link>
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: block.styles.bodyColor }}
                >
                  {item.summary}
                </p>
                <div
                  className="mt-2 font-mono text-[11px]"
                  style={{ color: block.styles.bodyColor, opacity: 0.85 }}
                >
                  {item.meta}
                </div>
              </article>
            ))}
          </div>
        </aside>

        {/* Center Column (6 cols): Featured Lead Evaluation */}
        <article className="order-1 flex flex-col justify-between lg:order-2 lg:col-span-6 lg:px-1">
          <div className="space-y-5">
            <div className={`group relative overflow-hidden rounded-sm border ${borderClass} bg-sky-soft`}>
              <div className="relative aspect-[16/10] w-full overflow-hidden">
                <Image
                  src={editorialStudyImg}
                  alt="IQTools independent research workspace for 2027 AI automation, hosting, and monetization audits"
                  fill
                  priority={!isPreview}
                  sizes="(max-width: 1024px) 100vw, 580px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A]/80 via-[#1D5F8A]/20 to-transparent" />

                <div className="absolute left-4 top-4">
                  <VasoGlassPill
                    radius={999}
                    depth={1.1}
                    blur={1.25}
                    specular={0.65}
                    pressable={false}
                    ripple={false}
                  >
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                      <MaterialIcon name="smart_toy" size={14} className="text-white" />
                      <span>
                        {lead.issueNumber} · {lead.category}
                      </span>
                    </span>
                  </VasoGlassPill>
                </div>

                <div className="absolute inset-x-0 bottom-0 p-5">
                  <h2 className="text-xl font-bold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-2xl">
                    <Link
                      href={isPreview ? '#' : '/evaluations'}
                      onClick={isPreview ? (e) => e.preventDefault() : undefined}
                      className="hover-underline-white text-white"
                    >
                      {lead.title}
                    </Link>
                  </h2>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div
                className="flex flex-wrap items-center gap-2 text-xs"
                style={{ color: block.styles.bodyColor }}
              >
                <span className="font-semibold" style={{ color: primaryText }}>
                  By {lead.author.name}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lead.intentTier}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {lead.readTimeMinutes} min read
                </span>
              </div>
              <p
                className="text-sm leading-relaxed sm:text-base"
                style={{ color: block.styles.bodyColor }}
              >
                {lead.deck}
              </p>
            </div>

            <div
              className={`grid grid-cols-1 divide-y border ${borderClass} sm:grid-cols-3 sm:divide-x sm:divide-y-0 ${
                darkSurface ? 'divide-slate-700' : 'divide-stone-rule'
              }`}
              style={{ backgroundColor: darkSurface ? '#1E293B' : '#F4F9FD' }}
            >
              {lead.keyFindings.map((finding) => (
                <div key={finding.label} className="space-y-1 p-3.5">
                  <div
                    className="text-[11px] font-medium"
                    style={{ color: block.styles.bodyColor }}
                  >
                    {finding.label}
                  </div>
                  <div
                    className="font-mono text-base font-semibold tabular-nums"
                    style={{ color: block.styles.accentColor }}
                  >
                    {finding.value}
                  </div>
                  <div
                    className="text-[11px] leading-snug"
                    style={{ color: block.styles.bodyColor }}
                  >
                    {finding.context}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className={`mt-6 flex flex-wrap items-center justify-between gap-4 border-t ${borderClass} pt-4`}
          >
            <span
              className="text-xs"
              style={{ color: block.styles.bodyColor }}
            >
              {block.subtitle || 'Independent 14-day production audit · No paid placements'}
            </span>
            <Link
              href={isPreview ? '#' : '/evaluations'}
              onClick={isPreview ? (e) => e.preventDefault() : undefined}
              style={getBackgroundStyle(
                block.styles.headerBg === 'transparent'
                  ? block.styles.accentColor
                  : block.styles.headerBg
              )}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95"
            >
              <span className="hover-underline-white">Read Full Audit</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </article>

        {/* Right Column (3 cols): Top 2027 Picks */}
        <aside className={`order-3 flex flex-col justify-between lg:col-span-3 lg:border-l ${borderClass} lg:pl-6`}>
          <div>
            <div
              className="mb-4 flex items-center justify-between border-b-2 pb-2"
              style={{ borderColor: block.styles.accentColor }}
            >
              <h2
                className="text-base font-bold tracking-tight"
                style={{ color: primaryText }}
              >
                Top 2027 Picks
              </h2>
              <Link
                href={isPreview ? '#' : '/benchmarks'}
                onClick={isPreview ? (e) => e.preventDefault() : undefined}
                className="text-xs font-semibold hover:underline hover:underline-offset-4"
                style={{ color: block.styles.accentColor }}
              >
                Compare all
              </Link>
            </div>

            <div className="space-y-4">
              {topPicks.map((pick, idx) => {
                const pickIcon =
                  idx === 0 ? 'smart_toy' : idx === 1 ? 'dns' : 'payments';
                return (
                  <div
                    key={pick.id}
                    className={`group overflow-hidden border ${borderClass} transition-colors duration-150`}
                    style={{ backgroundColor: cardBg }}
                  >
                    <div
                      style={getBackgroundStyle(
                        block.styles.headerBg === 'transparent'
                          ? block.styles.accentColor
                          : block.styles.headerBg
                      )}
                      className="flex items-center justify-between px-3.5 py-2 text-white"
                    >
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold tracking-wide">
                        <MaterialIcon name={pickIcon} size={14} className="text-white" />
                        <span>{pick.tag}</span>
                      </span>
                      {pick.badge && (
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {pick.badge}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 p-3.5">
                      <h3
                        className="text-sm font-semibold"
                        style={{ color: primaryText }}
                      >
                        <Link
                          href={isPreview ? '#' : pick.href}
                          onClick={isPreview ? (e) => e.preventDefault() : undefined}
                        >
                          {pick.title}
                        </Link>
                      </h3>
                      <p
                        className="text-xs leading-relaxed"
                        style={{ color: block.styles.bodyColor }}
                      >
                        {pick.summary}
                      </p>
                      <div
                        className="flex items-center justify-between pt-2 font-mono text-xs font-semibold"
                        style={{ color: block.styles.accentColor }}
                      >
                        <span>{pick.meta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div
            className={`mt-6 border-t ${borderClass} pt-4 text-[11px] leading-relaxed`}
            style={{ color: block.styles.bodyColor }}
          >
            IQTools is reader-supported. Outbound partner links carry{' '}
            <code className="font-mono">rel=&quot;sponsored&quot;</code>.
          </div>
        </aside>
      </div>
    );
  };

  const renderFeaturedSplit = (block: HomepageBlock) => {
    const { lead: catLead, items } = resolveCategoryCards(block.category);
    const darkSurface = isDarkColor(block.styles.containerBg);
    const cardBg = darkSurface ? '#1E293B' : '#FFFFFF';
    const borderClass = darkSurface ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = darkSurface ? '#F8FAFC' : '#0F172A';
    const bannerStyle = getBackgroundStyle(
      block.styles.headerBg === 'transparent'
        ? block.styles.accentColor
        : block.styles.headerBg
    );

    return (
      <>
        {renderSectionHeader(block, 'See all audits', '/benchmarks')}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left Highlighted Lead Card */}
          <article
            className={`group flex flex-col justify-between overflow-hidden border ${borderClass} lg:col-span-7`}
            style={{ backgroundColor: cardBg }}
          >
            <div style={bannerStyle} className="relative p-6 sm:p-8">
              <div className="mb-5 flex items-center justify-between gap-3">
                <VasoGlassPill
                  radius={999}
                  depth={1.05}
                  blur={1.2}
                  specular={0.6}
                  pressable={false}
                  ripple={false}
                >
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold tracking-wide"
                    style={{ color: block.styles.titleColor }}
                  >
                    <MaterialIcon
                      name={block.icon}
                      size={14}
                      style={{ color: block.styles.titleColor }}
                    />
                    <span>{catLead.badge || catLead.tag}</span>
                  </span>
                </VasoGlassPill>
                <span
                  className="font-mono text-[11px]"
                  style={{ color: block.styles.titleColor, opacity: 0.9 }}
                >
                  {catLead.meta}
                </span>
              </div>
              <h3
                className="text-2xl font-bold leading-snug tracking-tight [text-wrap:balance]"
                style={{ color: block.styles.titleColor }}
              >
                <Link
                  href={isPreview ? '#' : catLead.href}
                  onClick={isPreview ? (e) => e.preventDefault() : undefined}
                  className="hover-underline-white"
                  style={{ color: block.styles.titleColor }}
                >
                  {catLead.title}
                </Link>
              </h3>
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
              <p
                className="text-sm leading-relaxed sm:text-base"
                style={{ color: block.styles.bodyColor }}
              >
                {catLead.summary}
              </p>
              <div
                className={`flex items-center justify-between border-t ${borderClass} pt-4`}
              >
                <span
                  className="text-xs font-semibold uppercase tracking-wider"
                  style={{ color: block.styles.accentColor }}
                >
                  {catLead.tag}
                </span>
                <Link
                  href={isPreview ? '#' : catLead.href}
                  onClick={isPreview ? (e) => e.preventDefault() : undefined}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold hover:underline hover:underline-offset-4"
                  style={{ color: block.styles.accentColor }}
                >
                  <span>Read Breakdown</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </article>

          {/* Right Stacked 3 Compact Rows */}
          <div
            className={`flex flex-col divide-y border-t border-b ${borderClass} ${
              darkSurface ? 'divide-slate-700' : 'divide-stone-rule'
            } lg:col-span-5`}
          >
            {items.slice(0, 3).map((item) => (
              <article
                key={item.id}
                className="group flex flex-1 flex-col justify-center py-5 first:pt-4 last:pb-4"
              >
                <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className="font-semibold uppercase tracking-wider"
                    style={{ color: block.styles.accentColor }}
                  >
                    {item.tag}
                  </span>
                  <span
                    className="font-mono"
                    style={{ color: block.styles.bodyColor }}
                  >
                    {item.meta}
                  </span>
                </div>
                <h3
                  className="text-base font-semibold leading-snug transition-opacity duration-150 group-hover:opacity-80"
                  style={{ color: primaryText }}
                >
                  <Link
                    href={isPreview ? '#' : item.href}
                    onClick={isPreview ? (e) => e.preventDefault() : undefined}
                  >
                    {item.title}
                  </Link>
                </h3>
                <p
                  className="mt-1.5 text-xs leading-relaxed"
                  style={{ color: block.styles.bodyColor }}
                >
                  {item.summary}
                </p>
              </article>
            ))}
          </div>
        </div>
      </>
    );
  };

  const renderThreeColumnGrid = (block: HomepageBlock) => {
    const { lead: catLead, items } = resolveCategoryCards(block.category);
    const cards = [catLead, ...items].slice(0, 3);
    const darkSurface = isDarkColor(block.styles.containerBg);
    const cardBg = darkSurface ? '#1E293B' : '#FFFFFF';
    const borderClass = darkSurface ? 'border-slate-700' : 'border-stone-rule';
    const bannerStyle = getBackgroundStyle(
      block.styles.headerBg === 'transparent'
        ? block.styles.accentColor
        : block.styles.headerBg
    );

    return (
      <>
        {renderSectionHeader(block, 'See all audits', '/benchmarks')}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {cards.map((card) => (
            <article
              key={card.id}
              className={`group flex flex-col justify-between overflow-hidden border ${borderClass} transition-transform duration-200 hover:-translate-y-0.5`}
              style={{ backgroundColor: cardBg }}
            >
              <div style={bannerStyle} className="p-5">
                <div className="mb-3 flex items-center justify-between gap-2">
                  <VasoGlassPill
                    radius={999}
                    depth={1}
                    blur={1.15}
                    specular={0.6}
                    pressable={false}
                    ripple={false}
                  >
                    <span
                      className="px-2.5 py-0.5 text-[10px] font-semibold tracking-wide"
                      style={{ color: block.styles.titleColor }}
                    >
                      {card.badge || card.tag}
                    </span>
                  </VasoGlassPill>
                  <span
                    className="font-mono text-[11px]"
                    style={{ color: block.styles.titleColor, opacity: 0.9 }}
                  >
                    {card.meta}
                  </span>
                </div>
                <h3
                  className="text-lg font-bold leading-snug"
                  style={{ color: block.styles.titleColor }}
                >
                  <Link
                    href={isPreview ? '#' : card.href}
                    onClick={isPreview ? (e) => e.preventDefault() : undefined}
                    className="hover-underline-white"
                    style={{ color: block.styles.titleColor }}
                  >
                    {card.title}
                  </Link>
                </h3>
              </div>

              <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: block.styles.bodyColor }}
                >
                  {card.summary}
                </p>
                <Link
                  href={isPreview ? '#' : card.href}
                  onClick={isPreview ? (e) => e.preventDefault() : undefined}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold hover:underline hover:underline-offset-4"
                  style={{ color: block.styles.accentColor }}
                >
                  <span>Inspect 2027 Benchmark</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      </>
    );
  };

  const renderBenchmarkMatrix = (block: HomepageBlock) => {
    const filtered = resolveCategoryBenchmarks(block.category, benchmarks);
    const darkSurface = isDarkColor(block.styles.containerBg);
    const cardBg = darkSurface ? '#1E293B' : '#FFFFFF';
    const borderClass = darkSurface ? 'border-slate-700' : 'border-stone-rule';
    const primaryText = darkSurface ? '#F8FAFC' : '#0F172A';

    return (
      <>
        {renderSectionHeader(block, 'Open Full Benchmark Table', '/benchmarks')}
        {filtered.length === 0 ? (
          <p
            className={`border ${borderClass} p-6 text-sm`}
            style={{ color: block.styles.bodyColor }}
          >
            No benchmark entries in this category yet.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filtered.slice(0, 6).map((row) => (
              <div
                key={row.id}
                className={`flex flex-col justify-between border ${borderClass} p-4 transition-colors duration-150`}
                style={{ backgroundColor: cardBg }}
              >
                <div className="space-y-2">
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
                      className="inline-flex items-center gap-1 text-base font-semibold hover:underline hover:underline-offset-4"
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
                      className="shrink-0 font-mono text-sm font-semibold tabular-nums"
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
                  className={`mt-3 flex items-center justify-between border-t ${borderClass} pt-2.5 font-mono text-[11px]`}
                  style={{ color: block.styles.bodyColor }}
                >
                  <span>Verified {row.verifiedDate}</span>
                  <span>{row.isAffiliatePartner ? 'Partner' : 'Direct'}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </>
    );
  };

  const renderNewsletterBanner = (block: HomepageBlock) => {
    const isCentered = block.alignment === 'center';
    const bannerStyle = getBackgroundStyle(
      block.styles.headerBg === 'transparent'
        ? block.styles.accentColor
        : block.styles.headerBg
    );

    return (
      <div style={bannerStyle} className="px-6 py-9 sm:px-10">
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
            className="hover-underline-white text-2xl font-bold tracking-tight sm:text-3xl"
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
            <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white">
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>You are on the 2027 IQTools dispatch list.</span>
            </div>
          ) : (
            <form
              onSubmit={
                isPreview
                  ? (e) => e.preventDefault()
                  : handleNewsletterSubmit
              }
              noValidate
              className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:flex-row sm:items-center"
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
            <p role="alert" className="mt-2.5 text-xs font-medium text-white">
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
    <div className="bg-white">
      {/* Quiet Masthead Metadata Strip */}
      <div className="border-b border-stone-rule bg-white">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center justify-between gap-3 px-6 py-3 text-xs text-ink-muted">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono font-semibold tabular-nums text-forest">
              {siteConfig.issueLabel}
            </span>
            <span aria-hidden="true">·</span>
            <span>{siteConfig.editionPeriod}</span>
            <span aria-hidden="true">·</span>
            <span>Independent AI, Hosting &amp; CPA Research</span>
          </div>
          <div className="font-mono tabular-nums">
            Last Verified: {lead.updatedDate}
          </div>
        </div>
      </div>

      {/* Dynamic Blocks Sequence */}
      {visibleBlocks.length === 0 ? (
        <div className="mx-auto max-w-[1200px] px-6 py-16 text-center text-sm text-ink-muted">
          No visible homepage blocks configured. Add or enable a block in the Admin Page Builder.
        </div>
      ) : (
        visibleBlocks.map((block) => {
          const isSelected = isPreview && selectedBlockId === block.id;
          return (
            <motion.section
              key={block.id}
              id={block.anchor || block.id}
              initial={isPreview ? false : { opacity: 0, y: 14 }}
              whileInView={isPreview ? undefined : { opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.1 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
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
              } ${
                isSelected
                  ? 'ring-2 ring-inset ring-forest'
                  : ''
              }`}
            >
              {isPreview && (
                <div className="pointer-events-none absolute right-3 top-2 z-20 inline-flex items-center gap-1.5 rounded-full bg-ink/85 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                  <span>{block.layout}</span>
                  <span>·</span>
                  <span>{block.category}</span>
                </div>
              )}

              <div
                className={`mx-auto max-w-[1200px] px-6 ${getSpacingClass(
                  block.spacing
                )}`}
              >
                {block.layout === 'editorial-hero' && renderEditorialHero(block)}
                {block.layout === 'featured-split' && renderFeaturedSplit(block)}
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