'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ArrowRight, Menu, Pencil, Search, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Vaso } from 'vaso';
import GlobalSearchModal from '@/components/GlobalSearchModal';
import MaterialIcon from '@/components/MaterialIcon';
import {
  DEFAULT_NAVBAR_CONFIG,
  NAVBAR_UPDATED_EVENT,
  hexToRgba,
  loadStoredNavbarConfig,
  type NavbarConfig,
} from '@/lib/navbar-schema';
import {
  DEFAULT_EDITORIAL_POSTS,
  LOCAL_POSTS_STORAGE_KEY,
  getArticleHref,
  sanitizePosts,
  type EditorialPost,
} from '@/lib/posts-schema';

interface SiteHeaderProps {
  configOverride?: NavbarConfig;
  isPreview?: boolean;
  isNavbarSelected?: boolean;
  onEditNavbar?: () => void;
  onEditTopicIcon?: (topicId: string) => void;
  onUpdateBrandName?: (nextName: string) => void;
}

const MOBILE_TOPIC_SHORTCUTS = [
  {
    label: 'AI & Automation',
    href: '/category/ai-automation',
    icon: 'smart_toy',
  },
  {
    label: 'Best Hosting',
    href: '/category/best-hosting-2027',
    icon: 'dns',
  },
  {
    label: 'Make Money & CPA',
    href: '/category/make-money-cpa',
    icon: 'payments',
  },
  {
    label: 'Latest Guides',
    href: '/latest',
    icon: 'schedule',
  },
];

function getNavLinkIcon(href: string): string {
  const lower = href.toLowerCase();
  if (lower === '/' || lower === '') return 'home';
  if (lower.includes('ai')) return 'smart_toy';
  if (lower.includes('host')) return 'dns';
  if (lower.includes('money') || lower.includes('cpa')) return 'payments';
  if (lower.includes('method')) return 'science';
  if (lower.includes('eval')) return 'verified';
  if (lower.includes('about')) return 'info';
  if (lower.includes('contact')) return 'mail';
  return 'article';
}

export default function SiteHeader({
  configOverride,
  isPreview = false,
  isNavbarSelected = false,
  onEditNavbar,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const headerRef = useRef<HTMLElement | null>(null);

  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileSearchQuery, setMobileSearchQuery] = useState('');
  const [postsPool, setPostsPool] = useState<EditorialPost[]>(
    DEFAULT_EDITORIAL_POSTS
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [storedConfig, setStoredConfig] = useState<NavbarConfig>(
    DEFAULT_NAVBAR_CONFIG
  );

  useEffect(() => {
    setMounted(true);
    try {
      const rawPosts = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
      if (rawPosts) {
        const parsed = sanitizePosts(JSON.parse(rawPosts));
        if (parsed && parsed.length > 0) setPostsPool(parsed);
      }
    } catch {
      // Keep default posts
    }

    if (configOverride) return;

    const sync = () => setStoredConfig(loadStoredNavbarConfig());
    sync();

    window.addEventListener(NAVBAR_UPDATED_EVENT, sync);
    return () => window.removeEventListener(NAVBAR_UPDATED_EVENT, sync);
  }, [configOverride]);

  useEffect(() => {
    if (isPreview) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isPreview]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleOutside = (event: MouseEvent) => {
      if (
        headerRef.current &&
        !headerRef.current.contains(event.target as Node)
      ) {
        setMobileMenuOpen(false);
      }
    };
    const handleEsc = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [mobileMenuOpen]);

  const config = configOverride ?? storedConfig;

  const mobileSearchResults = useMemo(() => {
    const q = mobileSearchQuery.trim().toLowerCase();
    if (!q) return [];
    return postsPool
      .filter((p) => p.status === 'published')
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.tag.toLowerCase().includes(q) ||
          p.excerpt.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [mobileSearchQuery, postsPool]);

  const meshBackgroundStyle = {
    backgroundImage: `linear-gradient(115deg, ${config.meshStart} 0%, ${config.meshMid} 28%, ${config.meshLight} 54%, ${config.meshMid} 76%, ${config.meshStart} 100%)`,
    backgroundSize: '260% 260%',
  };

  const brandBubbleBg = hexToRgba(config.brandPillColor, config.pillOpacity);
  const navBubbleBg = hexToRgba(config.navPillColor, config.pillOpacity);
  const navActiveBg = hexToRgba(
    config.navPillColor,
    Math.min(100, config.pillOpacity + 16)
  );

  const brandPillInner = (
    <Link
      href={isPreview ? '#' : '/'}
      onClick={
        isPreview
          ? (e) => {
              e.preventDefault();
              e.stopPropagation();
              onEditNavbar?.();
            }
          : undefined
      }
      aria-label={`${config.brandName} Home`}
      style={{
        backgroundColor: brandBubbleBg,
        color: config.brandTextColor,
      }}
      className="group inline-flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 whitespace-nowrap transition-opacity duration-150 hover:opacity-95"
    >
      {config.brandBadge && (
        <span
          style={{
            borderColor: `${config.brandTextColor}88`,
            color: config.brandTextColor,
          }}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border bg-white/15 text-[11px] font-bold tracking-tight"
        >
          {config.brandBadge}
        </span>
      )}
      <span
        style={{ color: config.brandTextColor }}
        className="hover-underline-white font-serif text-lg font-bold tracking-tight drop-shadow-[0_1px_2px_rgba(15,23,42,0.18)] @sm:text-xl"
      >
        {config.brandName}
      </span>
    </Link>
  );

  const brandBlock =
    mounted && !isPreview ? (
      <Vaso
        pressable
        ripple
        light="pointer"
        radius={999}
        depth={1.25}
        blur={1.1}
        dispersion={0.45}
        specular={0.78}
        className="inline-flex shrink-0"
        style={{ borderRadius: 999 }}
      >
        {brandPillInner}
      </Vaso>
    ) : (
      <div className="inline-flex shrink-0 rounded-full border border-white/40 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md">
        {brandPillInner}
      </div>
    );

  const navLinksBlock = (
    <nav
      aria-label="Primary"
      className="hidden flex-wrap items-center justify-center gap-1.5 @md:flex @lg:gap-2.5"
    >
      {config.primaryLinks.map((item) => {
        const isActive = !isPreview && pathname === item.href;
        const linkInner = (
          <Link
            href={isPreview ? '#' : item.href}
            onClick={
              isPreview
                ? (e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onEditNavbar?.();
                  }
                : undefined
            }
            style={{
              backgroundColor: isActive ? navActiveBg : navBubbleBg,
              color: config.navTextColor,
            }}
            className={`group inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-xs tracking-wide drop-shadow-[0_1px_2px_rgba(15,23,42,0.18)] transition-opacity duration-150 @lg:px-4 @lg:text-sm ${
              isActive
                ? 'font-bold opacity-100'
                : 'font-medium opacity-95 hover:opacity-100'
            }`}
          >
            <span
              className={`hover-underline-white ${
                isActive ? 'border-b-2 border-current pb-0.5' : ''
              }`}
            >
              {item.label}
            </span>
          </Link>
        );

        if (!mounted || isPreview) {
          return (
            <div
              key={item.id}
              className="inline-flex shrink-0 rounded-full border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-md"
            >
              {linkInner}
            </div>
          );
        }

        return (
          <Vaso
            key={item.id}
            pressable
            ripple
            light="pointer"
            radius={999}
            depth={1.25}
            blur={1.05}
            dispersion={0.42}
            specular={0.72}
            className="inline-flex shrink-0"
            style={{ borderRadius: 999 }}
          >
            {linkInner}
          </Vaso>
        );
      })}
    </nav>
  );

  const actionButtonsBlock =
    config.actionButtons.length > 0 ? (
      <div className="hidden shrink-0 items-center gap-2 @md:flex">
        {config.actionButtons.map((btn) => {
          const isExternal =
            btn.href.startsWith('https://') || btn.href.startsWith('http://');
          const innerContent = (
            <>
              {btn.icon && (
                <MaterialIcon
                  name={btn.icon}
                  size={15}
                  style={{ color: btn.textColor }}
                />
              )}
              <span className="hover-underline-white">{btn.label}</span>
            </>
          );

          const btnClasses =
            'group inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full px-4 py-1.5 text-xs font-bold shadow-xs transition-opacity duration-150 hover:opacity-95 @lg:text-sm';

          const btnNode = isPreview ? (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditNavbar?.();
              }}
              style={{ backgroundColor: btn.bgColor, color: btn.textColor }}
              className={btnClasses}
            >
              {innerContent}
            </button>
          ) : isExternal ? (
            <a
              href={btn.href}
              target="_blank"
              rel="sponsored noopener noreferrer"
              style={{ backgroundColor: btn.bgColor, color: btn.textColor }}
              className={btnClasses}
            >
              {innerContent}
            </a>
          ) : (
            <Link
              href={btn.href}
              style={{ backgroundColor: btn.bgColor, color: btn.textColor }}
              className={btnClasses}
            >
              {innerContent}
            </Link>
          );

          if (!mounted || isPreview) {
            return (
              <div
                key={btn.id}
                className="inline-flex shrink-0 rounded-full border border-white/45 shadow-xs"
              >
                {btnNode}
              </div>
            );
          }

          return (
            <Vaso
              key={btn.id}
              pressable
              ripple
              light="pointer"
              radius={999}
              depth={1.35}
              blur={1.1}
              dispersion={0.48}
              specular={0.8}
              className="inline-flex shrink-0"
              style={{ borderRadius: 999 }}
            >
              {btnNode}
            </Vaso>
          );
        })}
      </div>
    ) : null;

  const searchButtonInner = (
    <button
      type="button"
      aria-label="Search IQTools guides"
      title="Search (Ctrl+K)"
      onClick={(e) => {
        if (isPreview) {
          e.stopPropagation();
          onEditNavbar?.();
        } else {
          setSearchOpen(true);
        }
      }}
      style={{
        backgroundColor: navBubbleBg,
        color: config.navTextColor,
      }}
      className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full transition-opacity duration-150 hover:opacity-95"
    >
      <Search className="h-4 w-4" aria-hidden="true" />
    </button>
  );

  const searchButtonBlock =
    config.showSearchButton !== false ? (
      mounted && !isPreview ? (
        <Vaso
          pressable
          ripple
          light="pointer"
          radius={999}
          depth={1.25}
          blur={1.05}
          dispersion={0.42}
          specular={0.72}
          className="inline-flex shrink-0"
          style={{ borderRadius: 999 }}
        >
          {searchButtonInner}
        </Vaso>
      ) : (
        <div className="inline-flex shrink-0 rounded-full border border-white/35 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-md">
          {searchButtonInner}
        </div>
      )
    ) : null;

  const mobileTrigger = (
    <div className="flex shrink-0 items-center @md:hidden">
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setMobileMenuOpen((prev) => !prev);
        }}
        aria-label={
          mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
        }
        aria-expanded={mobileMenuOpen}
        className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/40 bg-white/20 text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/30"
      >
        {mobileMenuOpen ? (
          <X className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Menu className="h-4 w-4" aria-hidden="true" />
        )}
      </button>
    </div>
  );

  const renderNavbarLayout = () => {
    if (config.layoutMode === 'centered-stack') {
      return (
        <div className="flex w-full flex-col items-center gap-2.5 px-4 py-2.5">
          <div className="flex w-full items-center justify-between @md:justify-center">
            {brandBlock}
            <div className="flex items-center gap-2 @md:hidden">
              {searchButtonBlock}
              {mobileTrigger}
            </div>
          </div>
          <div className="hidden flex-wrap items-center justify-center gap-2.5 @md:flex">
            {navLinksBlock}
            {actionButtonsBlock}
            {searchButtonBlock}
          </div>
        </div>
      );
    }

    if (config.layoutMode === 'menu-left-brand-center') {
      return (
        <div className="flex w-full items-center justify-between gap-3 px-3 py-2 @sm:px-5 @sm:py-2.5">
          <div className="hidden flex-1 items-center justify-start @md:flex">
            {navLinksBlock}
          </div>
          <div className="flex shrink-0 items-center justify-center">
            {brandBlock}
          </div>
          <div className="flex flex-1 items-center justify-end gap-2">
            {actionButtonsBlock}
            {searchButtonBlock}
            {mobileTrigger}
          </div>
        </div>
      );
    }

    if (config.layoutMode === 'split-center') {
      return (
        <div className="flex w-full items-center justify-between gap-3 px-3 py-2 @sm:px-5 @sm:py-2.5">
          <div className="flex flex-1 items-center justify-start">
            {brandBlock}
          </div>
          <div className="hidden shrink-0 items-center justify-center @md:flex">
            {navLinksBlock}
          </div>
          <div className="flex flex-1 items-center justify-end gap-2">
            {actionButtonsBlock}
            {searchButtonBlock}
            {mobileTrigger}
          </div>
        </div>
      );
    }

    return (
      <div className="flex w-full items-center justify-between gap-3 px-3 py-2 @sm:px-5 @sm:py-2.5">
        {brandBlock}
        <div className="flex items-center gap-2">
          {navLinksBlock}
          {actionButtonsBlock}
          {searchButtonBlock}
          {mobileTrigger}
        </div>
      </div>
    );
  };

  const navContent = renderNavbarLayout();
  const shellRadius = config.layoutMode === 'centered-stack' ? 28 : 999;

  return (
    <header
      ref={headerRef}
      onClick={isPreview ? onEditNavbar : undefined}
      className={`@container ${
        isPreview
          ? `group/nav relative z-30 cursor-pointer transition-shadow ${
              isNavbarSelected
                ? 'ring-2 ring-inset ring-forest'
                : 'hover:ring-2 hover:ring-inset hover:ring-sky-jersey'
            }`
          : 'sticky top-0 z-40'
      }`}
    >
      {isPreview && (
        <div className="pointer-events-none absolute left-1/2 top-1 z-30 inline-flex -translate-x-1/2 items-center gap-1 rounded-full bg-ink/80 px-2.5 py-0.5 font-mono text-[9px] font-semibold text-white opacity-90 transition-opacity group-hover/nav:opacity-100">
          <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
          <span>Edit Navbar</span>
        </div>
      )}

      {/* Animated Fluid Mesh Backdrop */}
      <div
        className="mcfc-fluid-mesh relative overflow-hidden"
        style={meshBackgroundStyle}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 overflow-hidden"
        >
          <div className="mcfc-orb-sky absolute -left-24 -top-24 h-64 w-[36rem] rounded-full blur-3xl" />
          <div className="mcfc-orb-ice absolute left-1/3 -top-20 h-56 w-[32rem] rounded-full blur-3xl" />
          <div className="mcfc-orb-glow absolute -right-16 -bottom-24 h-60 w-[34rem] rounded-full blur-3xl" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1D5F8A]/20 via-transparent to-[#1D5F8A]/18" />
        </div>

        {/* Floating Liquid Glass Navbar Shell */}
        <motion.div
          initial={isPreview ? false : { opacity: 0, y: -8 }}
          animate={isPreview ? undefined : { opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mx-auto max-w-[1200px] px-3 py-2.5 @sm:px-6 @sm:py-3"
        >
          {mounted && !isPreview ? (
            <Vaso
              light="pointer"
              radius={shellRadius}
              depth={0.95}
              blur={1.25}
              dispersion={0.35}
              specular={0.62}
              className="w-full"
              style={{ borderRadius: shellRadius }}
            >
              {navContent}
            </Vaso>
          ) : (
            <div
              style={{ borderRadius: shellRadius }}
              className="w-full border border-white/40 bg-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md"
            >
              {navContent}
            </div>
          )}
        </motion.div>
      </div>

      {/* Top-Right Floating Mobile Dropdown Menu (Never Pushes Page Down) */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.nav
            aria-label="Mobile"
            initial={{ opacity: 0, scale: 0.94, y: -8 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: -8 }}
            transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="absolute right-3 top-[calc(100%-6px)] z-50 w-[300px] max-w-[calc(100%-24px)] origin-top-right overflow-hidden rounded-2xl border border-sky-border/45 bg-white/98 shadow-[0_18px_40px_rgba(15,23,42,0.18)] backdrop-blur-md @md:hidden"
          >
            {/* 1. Built-In Live Search Bar */}
            {config.showMobileSearch !== false && (
              <div className="border-b border-stone-rule bg-sky-soft/55 p-3">
                <div className="flex items-center gap-2 rounded-full border border-sky-border/50 bg-white px-3 py-1.5 shadow-2xs">
                  <Search
                    className="h-3.5 w-3.5 shrink-0 text-forest"
                    aria-hidden="true"
                  />
                  <input
                    type="search"
                    value={mobileSearchQuery}
                    onChange={(e) => setMobileSearchQuery(e.target.value)}
                    placeholder="Search guides, hosting, CPA..."
                    className="w-full bg-transparent text-xs text-ink placeholder:text-ink-muted/75 focus:outline-none"
                  />
                  {mobileSearchQuery && (
                    <button
                      type="button"
                      onClick={() => setMobileSearchQuery('')}
                      aria-label="Clear search"
                      className="text-ink-muted hover:text-ink"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </div>

                {/* Live Instant Search Matches inside Top-Right Dropdown */}
                {mobileSearchQuery.trim().length > 0 && (
                  <div className="mt-2 divide-y divide-stone-rule rounded-xl border border-stone-rule bg-white">
                    {mobileSearchResults.length === 0 ? (
                      <div className="px-3 py-2.5 text-[11px] text-ink-muted">
                        No guides matched &ldquo;{mobileSearchQuery}&rdquo;.
                      </div>
                    ) : (
                      mobileSearchResults.map((post) => (
                        <Link
                          key={post.id}
                          href={isPreview ? '#' : getArticleHref(post)}
                          onClick={(e) => {
                            if (isPreview) e.preventDefault();
                            setMobileMenuOpen(false);
                            setMobileSearchQuery('');
                          }}
                          className="flex items-center justify-between gap-2 px-3 py-2 text-left hover:bg-sky-soft/60"
                        >
                          <div className="min-w-0">
                            <div className="line-clamp-1 text-xs font-bold text-ink">
                              {post.title}
                            </div>
                            <div className="text-[10px] font-medium text-forest">
                              {post.tag}
                            </div>
                          </div>
                          <ArrowRight className="h-3 w-3 shrink-0 text-ink-muted" />
                        </Link>
                      ))
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 2. Primary Pages Section */}
            <div className="p-2">
              <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                Menu
              </div>
              <div className="space-y-0.5">
                {!config.primaryLinks.some((l) => l.href === '/') && (
                  <Link
                    href={isPreview ? '#' : '/'}
                    onClick={(e) => {
                      if (isPreview) e.preventDefault();
                      setMobileMenuOpen(false);
                    }}
                    className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                      !isPreview && pathname === '/'
                        ? 'bg-sky-soft text-forest'
                        : 'text-ink hover:bg-limestone'
                    }`}
                  >
                    <MaterialIcon
                      name="home"
                      size={16}
                      className="text-sky-border"
                    />
                    <span>Home</span>
                  </Link>
                )}

                {config.primaryLinks.map((item) => {
                  const isActive = !isPreview && pathname === item.href;
                  return (
                    <Link
                      key={item.id}
                      href={isPreview ? '#' : item.href}
                      onClick={(e) => {
                        if (isPreview) e.preventDefault();
                        setMobileMenuOpen(false);
                      }}
                      className={`flex items-center gap-2.5 rounded-xl px-2.5 py-2 text-xs font-semibold transition-colors ${
                        isActive
                          ? 'bg-sky-soft text-forest'
                          : 'text-ink hover:bg-limestone'
                      }`}
                    >
                      <MaterialIcon
                        name={getNavLinkIcon(item.href)}
                        size={16}
                        className="text-sky-border"
                      />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </div>
            </div>

            {/* 3. Topic Shortcuts (AI, Hosting, Make Money & CPA, Latest) */}
            {config.showMobileTopics !== false && (
              <div className="border-t border-stone-rule p-2">
                <div className="px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-ink-muted">
                  Topics
                </div>
                <div className="grid grid-cols-1 gap-0.5">
                  {MOBILE_TOPIC_SHORTCUTS.map((topic) => (
                    <Link
                      key={topic.href}
                      href={isPreview ? '#' : topic.href}
                      onClick={(e) => {
                        if (isPreview) e.preventDefault();
                        setMobileMenuOpen(false);
                      }}
                      className="flex items-center justify-between rounded-xl px-2.5 py-1.5 text-xs font-semibold text-ink transition-colors hover:bg-sky-soft/60 hover:text-forest"
                    >
                      <span className="inline-flex items-center gap-2">
                        <MaterialIcon
                          name={topic.icon}
                          size={16}
                          className="text-forest"
                        />
                        <span>{topic.label}</span>
                      </span>
                      <ArrowRight className="h-3 w-3 text-ink-muted" />
                    </Link>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Custom Navbar Buttons + Optional Mobile CTA Pill */}
            {(config.actionButtons.length > 0 ||
              config.mobileCtaLabel.trim().length > 0) && (
              <div className="space-y-1.5 border-t border-stone-rule bg-limestone/50 p-3">
                {config.actionButtons.map((btn) => (
                  <Link
                    key={btn.id}
                    href={isPreview ? '#' : btn.href}
                    onClick={(e) => {
                      if (isPreview) e.preventDefault();
                      setMobileMenuOpen(false);
                    }}
                    style={{
                      backgroundColor: btn.bgColor,
                      color: btn.textColor,
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full border border-stone-rule px-4 py-2 text-xs font-bold shadow-2xs"
                  >
                    {btn.icon && (
                      <MaterialIcon
                        name={btn.icon}
                        size={15}
                        style={{ color: btn.textColor }}
                      />
                    )}
                    <span>{btn.label}</span>
                  </Link>
                ))}

                {config.mobileCtaLabel.trim().length > 0 && (
                  <Link
                    href={isPreview ? '#' : config.mobileCtaHref || '/#deals'}
                    onClick={(e) => {
                      if (isPreview) e.preventDefault();
                      setMobileMenuOpen(false);
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-sky-jersey-gradient px-4 py-2 text-xs font-bold text-white shadow-xs transition-opacity hover:opacity-95"
                  >
                    <MaterialIcon
                      name="local_offer"
                      size={14}
                      className="text-white"
                    />
                    <span>{config.mobileCtaLabel}</span>
                  </Link>
                )}
              </div>
            )}
          </motion.nav>
        )}
      </AnimatePresence>

      {!isPreview && (
        <GlobalSearchModal
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
        />
      )}
    </header>
  );
}