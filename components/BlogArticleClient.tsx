'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronRight,
  Share2,
  ThumbsDown,
  ThumbsUp,
} from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import { LEAD_AUTHOR, PUBLICATION_META } from '@/lib/editorial-data';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  getArticleHref,
  getCategoryHref,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

interface BlogArticleClientProps {
  previewPost?: EditorialPost;
  allPostsOverride?: EditorialPost[];
  isPreview?: boolean;
  slugOverride?: string;
  initialPost?: EditorialPost;
}

interface ParsedSection {
  id: string;
  heading: string | null;
  blocks: (
    | { type: 'paragraph'; text: string }
    | { type: 'list'; items: string[] }
    | { type: 'image'; alt: string; src: string }
  )[];
}

function getCategoryIconName(category: string): string {
  const lower = category.toLowerCase();
  if (lower.includes('ai') || lower.includes('automation')) return 'smart_toy';
  if (lower.includes('host')) return 'dns';
  if (lower.includes('money') || lower.includes('cpa')) return 'payments';
  return 'auto_awesome';
}

function parseArticleMarkdown(raw: string): ParsedSection[] {
  const lines = raw.split(/\r?\n/);
  const sections: ParsedSection[] = [];
  let current: ParsedSection = { id: 'intro', heading: null, blocks: [] };
  let listBuffer: string[] = [];

  const flushList = () => {
    if (listBuffer.length > 0) {
      current.blocks.push({ type: 'list', items: listBuffer });
      listBuffer = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      if (current.heading !== null || current.blocks.length > 0) {
        sections.push(current);
      }
      const heading = line.slice(3).trim();
      const id =
        heading
          .toLowerCase()
          .replace(/[^a-z0-9\s-]/g, '')
          .trim()
          .replace(/\s+/g, '-') || `section-${sections.length + 1}`;
      current = { id, heading, blocks: [] };
      continue;
    }

    const imageMatch = line.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      const src = imageMatch[2].trim();
      if (
        src.startsWith('https://') ||
        src.startsWith('http://') ||
        src.startsWith('/') ||
        src.startsWith('data:image/')
      ) {
        flushList();
        current.blocks.push({
          type: 'image',
          alt: imageMatch[1].trim() || 'Article screenshot',
          src,
        });
        continue;
      }
    }

    if (line.startsWith('- ') || line.startsWith('* ')) {
      listBuffer.push(line.slice(2).trim());
      continue;
    }

    flushList();
    current.blocks.push({ type: 'paragraph', text: line });
  }

  flushList();
  if (current.heading !== null || current.blocks.length > 0) {
    sections.push(current);
  }

  return sections;
}

function renderRichInline(
  text: string,
  isPreview: boolean
): React.ReactNode[] {
  const tokenRegex =
    /(\*\*[^*]+\*\*|\*[^*]+\*|\[[^\]]+\]\((?:https?:\/\/|\/)[^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold text-ink">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic">
          {part.slice(1, -1)}
        </em>
      );
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const label = linkMatch[1];
      const href = linkMatch[2];
      const isExt = href.startsWith('http://') || href.startsWith('https://');
      if (isPreview) {
        return (
          <span
            key={idx}
            className="font-semibold text-forest underline underline-offset-4"
          >
            {label}
          </span>
        );
      }
      if (isExt) {
        return (
          <a
            key={idx}
            href={href}
            target="_blank"
            rel="sponsored noopener noreferrer"
            className="font-semibold text-forest underline underline-offset-4 hover:text-forest-hover"
          >
            {label}
          </a>
        );
      }
      return (
        <Link
          key={idx}
          href={href}
          className="font-semibold text-forest underline underline-offset-4 hover:text-forest-hover"
        >
          {label}
        </Link>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ArticleReaderView({
  post,
  allPosts,
  isPreview = false,
}: {
  post: EditorialPost | null;
  allPosts: EditorialPost[];
  isPreview?: boolean;
}) {
  const [readProgress, setReadProgress] = useState(0);
  const [copiedLink, setCopiedLink] = useState(false);
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  useEffect(() => {
    if (isPreview) return;
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight <= 0) {
        setReadProgress(0);
        return;
      }
      setReadProgress(
        Math.min(100, Math.max(0, (scrollTop / docHeight) * 100))
      );
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isPreview]);

  const parsedSections = useMemo(
    () => (post ? parseArticleMarkdown(post.content) : []),
    [post]
  );

  const tocItems = useMemo(
    () =>
      parsedSections.filter(
        (s): s is ParsedSection & { heading: string } => Boolean(s.heading)
      ),
    [parsedSections]
  );

  const relatedPosts = useMemo(() => {
    if (!post) return [];
    const published = allPosts.filter(
      (p) => p.status === 'published' && p.id !== post.id
    );
    const sameCategory = published.filter((p) => p.category === post.category);
    const others = published.filter((p) => p.category !== post.category);
    return [...sameCategory, ...others].slice(0, 3);
  }, [allPosts, post]);

  async function handleCopyShareLink() {
    if (isPreview) return;
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  }

  if (!post) {
    return (
      <section className="mx-auto max-w-[900px] px-6 py-16 text-center">
        <h1 className="text-2xl font-bold text-ink">Article Not Found</h1>
        <p className="mt-2 text-sm text-ink-muted">
          This article may have been renamed or moved in the IQTools Admin Panel.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex items-center gap-2 bg-sky-jersey-gradient px-5 py-2.5 text-sm font-semibold text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Back to IQTools Homepage</span>
        </Link>
      </section>
    );
  }

  const accentColor = post.iconColor || '#3898EC';
  const iconName = post.icon || getCategoryIconName(post.category);
  const isExternalCta = Boolean(
    post.ctaUrl &&
      (post.ctaUrl.startsWith('https://') || post.ctaUrl.startsWith('http://'))
  );

  const linkGuard = (href: string) => ({
    href: isPreview ? '#' : href,
    onClick: isPreview ? (e: React.MouseEvent) => e.preventDefault() : undefined,
  });

  return (
    <div className="@container bg-white">
      {!isPreview && (
        <div
          aria-hidden="true"
          className="fixed left-0 top-0 z-50 h-[3px] w-full bg-transparent"
        >
          <div
            className="h-full bg-sky-jersey-gradient transition-[width] duration-75"
            style={{ width: `${readProgress}%` }}
          />
        </div>
      )}

      <article className="mx-auto max-w-[1160px] px-5 py-7 @md:px-6 @lg:py-10">
        {/* Breadcrumbs + Share Bar */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-stone-rule pb-4 text-xs text-ink-muted">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5"
          >
            <Link
              {...linkGuard('/')}
              className="font-semibold text-ink hover:text-forest"
            >
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <Link
              {...linkGuard(getCategoryHref(post.category))}
              className="font-medium text-forest hover:underline hover:underline-offset-4"
            >
              {post.category}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
            <span className="max-w-[240px] truncate text-ink-muted">
              {post.tag}
            </span>
          </nav>

          <div className="flex flex-wrap items-center gap-1.5">
            {!isPreview && (
              <>
                <a
                  href={`https://wa.me/?text=${encodeURIComponent(
                    `${post.title} — ${typeof window !== 'undefined' ? window.location.href : ''}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center border border-stone-rule bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-sky-border hover:text-forest"
                >
                  WhatsApp
                </a>
                <a
                  href={`https://t.me/share/url?url=${encodeURIComponent(
                    typeof window !== 'undefined' ? window.location.href : ''
                  )}&text=${encodeURIComponent(post.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center border border-stone-rule bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-sky-border hover:text-forest"
                >
                  Telegram
                </a>
                <a
                  href={`https://twitter.com/intent/tweet?text=${encodeURIComponent(
                    post.title
                  )}&url=${encodeURIComponent(
                    typeof window !== 'undefined' ? window.location.href : ''
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center border border-stone-rule bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-sky-border hover:text-forest"
                >
                  X
                </a>
              </>
            )}

            <button
              type="button"
              onClick={handleCopyShareLink}
              className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-3 py-1.5 text-[11px] font-semibold text-ink transition-colors hover:border-sky-border hover:text-forest"
            >
              {copiedLink ? (
                <>
                  <Check className="h-3.5 w-3.5 text-forest" aria-hidden="true" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Article Header */}
        <header className="max-w-4xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full bg-sky-soft px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
              style={{ color: accentColor }}
            >
              <MaterialIcon
                name={iconName}
                size={14}
                style={{ color: accentColor }}
              />
              <span>{post.tag}</span>
            </span>
            <span className="rounded-full border border-stone-rule px-2.5 py-0.5 font-mono text-[11px] font-semibold text-forest">
              Verified for 2027
            </span>
          </div>

          <h1
            className="text-2xl font-bold leading-tight tracking-tight [text-wrap:balance] @sm:text-3xl @lg:text-[2.5rem]"
            style={{ color: post.titleColor || '#0F172A' }}
          >
            {post.title}
          </h1>

          {post.excerpt && (
            <p
              className="text-sm leading-relaxed @sm:text-base @md:text-lg"
              style={{ color: post.excerptColor || '#475569' }}
            >
              {post.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-ink-muted">
            <span
              className="inline-flex items-center gap-1.5 font-semibold"
              style={{ color: post.authorColor || '#0F172A' }}
            >
              <MaterialIcon name="person" size={15} />
              <span>By {post.author}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>Updated {post.date}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono tabular-nums">{post.readTime}</span>
          </div>
        </header>

        {/* Stable, Non-Clickable Featured Hero Photo */}
                <figure className="mt-7 overflow-hidden border border-stone-rule bg-sky-soft">
                  <div className="aspect-[16/9] max-h-[500px] w-full overflow-hidden">
                    <img
                      src={post.imageUrl}
                      alt={post.imageAlt || post.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </figure>

        {/* 2-Column Reading Layout */}
        <div className="mt-9 grid grid-cols-1 gap-9 @lg:grid-cols-12">
          <div className="space-y-8 @lg:col-span-8">
            {post.verdict && (
              <div className="border border-sky-border/40 border-l-4 border-l-[#3898EC] bg-sky-soft/55 p-5 @sm:p-6">
                <div className="mb-2 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest">
                  <MaterialIcon name="verified" size={16} />
                  <span>IQTools 2027 Quick Verdict</span>
                </div>
                <p className="text-sm leading-relaxed text-ink @sm:text-base">
                  {post.verdict}
                </p>

                {post.ctaUrl && (
                  <div className="mt-4 flex flex-wrap items-center gap-3">
                    {isExternalCta && !isPreview ? (
                      <a
                        href={post.ctaUrl}
                        target="_blank"
                        rel="sponsored noopener noreferrer"
                        className="inline-flex items-center gap-2 bg-sky-jersey-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                      >
                        <span>{post.ctaLabel || 'Visit Official Site'}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </a>
                    ) : (
                      <Link
                        {...linkGuard(post.ctaUrl)}
                        className="inline-flex items-center gap-2 bg-sky-jersey-gradient px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-opacity hover:opacity-95"
                      >
                        <span>{post.ctaLabel || 'Inspect 2027 Benchmarks'}</span>
                        <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    )}
                    <span className="text-[11px] text-ink-muted">
                      Independent 2027 audit · No paid rankings
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* Lifehacker-Style Key Takeaways Box */}
            {post.keyTakeaways && post.keyTakeaways.length > 0 && (
              <div className="border border-stone-rule bg-limestone/50 p-5">
                <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                  <MaterialIcon
                    name="bolt"
                    size={16}
                    className="text-sky-border"
                  />
                  <span>Key Takeaways</span>
                </div>
                <ul className="space-y-2 text-sm leading-relaxed text-ink">
                  {post.keyTakeaways.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                        aria-hidden="true"
                      />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Lifehacker-Style In-Article Offer / Tool Comparison Cards */}
            {post.offerCards && post.offerCards.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="shrink-0 text-xs font-bold uppercase tracking-[0.08em] text-ink">
                    Top 2027 Picks Compared
                  </span>
                  <div className="h-[2px] flex-1 bg-sky-jersey/50" />
                </div>
                <div className="grid grid-cols-1 gap-4 @sm:grid-cols-2">
                  {post.offerCards.map((card, idx) => {
                    const ext =
                      card.ctaUrl.startsWith('https://') ||
                      card.ctaUrl.startsWith('http://');
                    return (
                      <div
                        key={idx}
                        className="flex flex-col justify-between border border-stone-rule bg-white p-5 transition-colors hover:border-sky-jersey"
                      >
                        <div className="space-y-2">
                          <span className="inline-block rounded-full bg-sky-soft px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-forest">
                            {card.badge}
                          </span>
                          <div className="text-base font-bold text-ink">
                            {card.name}
                          </div>
                          {card.priceOrPayout && (
                            <div className="font-mono text-lg font-bold text-forest">
                              {card.priceOrPayout}
                            </div>
                          )}
                          {card.highlight && (
                            <p className="text-xs leading-relaxed text-ink-muted">
                              {card.highlight}
                            </p>
                          )}
                        </div>
                        <div className="mt-4 pt-3">
                          {ext && !isPreview ? (
                            <a
                              href={card.ctaUrl}
                              target="_blank"
                              rel="sponsored noopener noreferrer"
                              className="inline-flex w-full items-center justify-center gap-1.5 bg-sky-jersey-gradient px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </a>
                          ) : (
                            <Link
                              {...linkGuard(card.ctaUrl)}
                              className="inline-flex w-full items-center justify-center gap-1.5 bg-sky-jersey-gradient px-4 py-2 text-xs font-bold text-white transition-opacity hover:opacity-95"
                            >
                              <span>{card.ctaLabel}</span>
                              <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="space-y-7">
              {parsedSections.map((section) => (
                <section
                  key={section.id}
                  id={section.id}
                  className="scroll-mt-28 space-y-4"
                >
                  {section.heading && (
                    <h2 className="border-b border-stone-rule pb-2 text-lg font-bold tracking-tight text-ink @sm:text-2xl">
                      {section.heading}
                    </h2>
                  )}

                  {section.blocks.map((blk, idx) =>
                    blk.type === 'image' ? (
                      <figure
                        key={idx}
                        className="overflow-hidden border border-stone-rule bg-sky-soft/40"
                      >
                        <img
                          src={blk.src}
                          alt={blk.alt}
                          className="max-h-[460px] w-full object-cover"
                        />
                        {blk.alt && blk.alt !== 'Article screenshot' && (
                          <figcaption className="border-t border-stone-rule bg-limestone/60 px-3.5 py-2 text-xs italic text-ink-muted">
                            {blk.alt}
                          </figcaption>
                        )}
                      </figure>
                    ) : blk.type === 'paragraph' ? (
                      <p
                        key={idx}
                        className="text-sm leading-[1.8] text-ink @sm:text-base"
                      >
                        {renderRichInline(blk.text, isPreview)}
                      </p>
                    ) : (
                      <ul
                        key={idx}
                        className="space-y-2 border-l-2 border-sky-jersey/60 pl-5 text-sm leading-relaxed text-ink @sm:text-base"
                      >
                        {blk.items.map((item, li) => (
                          <li key={li} className="list-disc">
                            {renderRichInline(item, isPreview)}
                          </li>
                        ))}
                      </ul>
                    )
                  )}
                </section>
              ))}
            </div>

            {((post.pros && post.pros.length > 0) ||
              (post.cons && post.cons.length > 0)) && (
              <div className="grid grid-cols-1 gap-4 border-t border-stone-rule pt-8 @sm:grid-cols-2">
                {post.pros && post.pros.length > 0 && (
                  <div className="border border-stone-rule bg-sky-soft/45 p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-forest">
                      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
                      <span>What Stands Out (Pros)</span>
                    </div>
                    <ul className="space-y-2 text-sm text-ink">
                      {post.pros.map((pro, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-4 w-4 shrink-0 text-forest"
                            aria-hidden="true"
                          />
                          <span>{pro}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {post.cons && post.cons.length > 0 && (
                  <div className="border border-stone-rule bg-limestone/60 p-5">
                    <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink-muted">
                      <ThumbsDown className="h-4 w-4" aria-hidden="true" />
                      <span>Watch Outs (Cons)</span>
                    </div>
                    <ul className="space-y-2 text-sm text-ink-muted">
                      {post.cons.map((con, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-0.5 font-bold text-ink">–</span>
                          <span>{con}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            )}

            {post.faqs && post.faqs.length > 0 && (
              <section className="space-y-3 border-t border-stone-rule pt-8">
                <h2 className="text-lg font-bold tracking-tight text-ink @sm:text-xl">
                  Frequently Asked Questions
                </h2>
                <div className="divide-y divide-stone-rule border border-stone-rule bg-white">
                  {post.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx;
                    return (
                      <div key={idx}>
                        <button
                          type="button"
                          onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                          aria-expanded={isOpen}
                          className="flex w-full items-center justify-between gap-4 px-5 py-3.5 text-left text-sm font-bold text-ink transition-colors hover:bg-sky-soft/40"
                        >
                          <span>{faq.question}</span>
                          <ChevronDown
                            className={`h-4 w-4 shrink-0 text-forest transition-transform duration-200 ${
                              isOpen ? 'rotate-180' : ''
                            }`}
                            aria-hidden="true"
                          />
                        </button>
                        {isOpen && (
                          <div className="border-t border-stone-rule bg-limestone/40 px-5 py-3.5 text-sm leading-relaxed text-ink-muted">
                            {faq.answer}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            <div className="border border-stone-rule bg-limestone/50 p-5 text-xs leading-relaxed text-ink-muted">
              <strong className="text-ink">Editorial Disclosure:</strong>{' '}
              {PUBLICATION_META.name} is reader-supported. Qualifying outbound
              partner links carry{' '}
              <code className="font-mono text-ink">rel=&quot;sponsored&quot;</code>{' '}
              and may earn a referral commission at no extra cost to you.
            </div>
          </div>

          <aside className="space-y-6 @lg:col-span-4">
            <div className="space-y-6 @lg:sticky @lg:top-24">
              {tocItems.length > 0 && (
                <div className="border border-stone-rule bg-white p-5">
                  <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-ink">
                    <MaterialIcon
                      name="toc"
                      size={16}
                      className="text-forest"
                    />
                    <span>On This Page</span>
                  </div>
                  <ul className="space-y-2 text-xs">
                    {tocItems.map((item) => (
                      <li key={item.id}>
                        <a
                          href={isPreview ? '#' : `#${item.id}`}
                          onClick={
                            isPreview ? (e) => e.preventDefault() : undefined
                          }
                          className="block border-l-2 border-stone-rule pl-3 text-ink-muted transition-colors hover:border-sky-jersey hover:text-forest"
                        >
                          {item.heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {post.ctaUrl && (
                <div className="bg-sky-jersey-gradient p-5 text-white">
                  <div className="text-[11px] font-bold uppercase tracking-wider text-white/90">
                    2027 Recommended Action
                  </div>
                  <p className="mt-1.5 text-sm font-semibold leading-snug">
                    Compare live pricing, hosting speeds, and verified CPA payouts.
                  </p>
                  {isExternalCta && !isPreview ? (
                    <a
                      href={post.ctaUrl}
                      target="_blank"
                      rel="sponsored noopener noreferrer"
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 bg-white px-4 py-2 text-xs font-bold text-forest transition-opacity hover:opacity-95"
                    >
                      <span>{post.ctaLabel || 'Open Official Partner'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ) : (
                    <Link
                      {...linkGuard(post.ctaUrl)}
                      className="mt-4 inline-flex w-full items-center justify-center gap-1.5 bg-white px-4 py-2 text-xs font-bold text-forest transition-opacity hover:opacity-95"
                    >
                      <span>{post.ctaLabel || 'Open 2027 Benchmarks'}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  )}
                </div>
              )}

              <div className="space-y-2 border border-stone-rule bg-limestone/50 p-5">
                <div className="text-[11px] font-bold uppercase tracking-wider text-forest">
                  Written &amp; Verified By
                </div>
                <div className="text-sm font-bold text-ink">{post.author}</div>
                <div className="text-xs text-ink-muted">{LEAD_AUTHOR.role}</div>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {LEAD_AUTHOR.credentials}
                </p>
              </div>
            </div>
          </aside>
        </div>

        {/* Related Articles */}
        {relatedPosts.length > 0 && (
          <section className="mt-12 border-t border-stone-rule pt-9">
            <div className="mb-6 flex items-center gap-3">
              <h2 className="shrink-0 text-sm font-bold uppercase tracking-[0.08em] text-ink">
                More from IQTools
              </h2>
              <div className="h-[2px] flex-1 bg-sky-jersey/50" />
              <Link
                {...linkGuard('/')}
                className="shrink-0 text-[11px] font-bold uppercase tracking-wider text-forest hover:underline"
              >
                All Guides
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-6 @md:grid-cols-3">
              {relatedPosts.map((rel) => (
                <article
                  key={rel.id}
                  className="flex flex-col overflow-hidden border border-stone-rule bg-white"
                >
                  <div className="aspect-[16/10] w-full overflow-hidden bg-sky-soft">
                    <img
                      src={rel.imageUrl}
                      alt={rel.title}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex flex-1 flex-col justify-between space-y-2 p-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-forest">
                        {rel.tag}
                      </span>
                      <h3 className="text-sm font-bold leading-snug text-ink">
                        <Link
                          {...linkGuard(getArticleHref(rel))}
                          className="hover:text-forest hover:underline hover:underline-offset-4"
                        >
                          {rel.title}
                        </Link>
                      </h3>
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {rel.author} · {rel.readTime}
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </article>
    </div>
  );
}

function RoutedBlogArticle() {
  const searchParams = useSearchParams();
  const slugParam = searchParams.get('slug') || '';
  const [posts, setPosts] = useState<EditorialPost[]>(DEFAULT_EDITORIAL_POSTS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizePosts(JSON.parse(raw));
        if (parsed && parsed.length > 0) {
          setPosts(parsed);
        }
      }
    } catch {
      // Fall back cleanly to default posts
    }
  }, []);

  const post = useMemo(() => {
    if (!slugParam) return posts[0] ?? DEFAULT_EDITORIAL_POSTS[0];
    return (
      posts.find((p) => p.slug === slugParam || p.id === slugParam) ??
      DEFAULT_EDITORIAL_POSTS.find(
        (p) => p.slug === slugParam || p.id === slugParam
      ) ??
      null
    );
  }, [posts, slugParam]);

  return <ArticleReaderView post={post} allPosts={posts} />;
}

function StaticSeoBlogArticle({
  slug,
  initialPost,
}: {
  slug: string;
  initialPost: EditorialPost;
}) {
  const [posts, setPosts] = useState<EditorialPost[]>(DEFAULT_EDITORIAL_POSTS);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (raw) {
        const parsed = sanitizePosts(JSON.parse(raw));
        if (parsed && parsed.length > 0) {
          setPosts(parsed);
        }
      }
    } catch {
      // Keep SSR initialPost cleanly
    }
  }, []);

  const activePost = useMemo(() => {
    return (
      posts.find((p) => p.slug === slug || p.id === initialPost.id) ??
      initialPost
    );
  }, [posts, slug, initialPost]);

  return <ArticleReaderView post={activePost} allPosts={posts} />;
}

export default function BlogArticleClient({
  previewPost,
  allPostsOverride,
  isPreview = false,
  slugOverride,
  initialPost,
}: BlogArticleClientProps = {}) {
  if (previewPost) {
    return (
      <ArticleReaderView
        post={previewPost}
        allPosts={allPostsOverride ?? DEFAULT_EDITORIAL_POSTS}
        isPreview={isPreview}
      />
    );
  }

  if (slugOverride && initialPost) {
    return (
      <StaticSeoBlogArticle slug={slugOverride} initialPost={initialPost} />
    );
  }

  return <RoutedBlogArticle />;
}