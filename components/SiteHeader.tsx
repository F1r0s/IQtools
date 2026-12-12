'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Pencil, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Vaso } from 'vaso';
import EditorialBriefModal from '@/components/EditorialBriefModal';
import MaterialIcon from '@/components/MaterialIcon';
import {
  DEFAULT_NAVBAR_CONFIG,
  NAVBAR_UPDATED_EVENT,
  loadStoredNavbarConfig,
  type NavbarConfig,
} from '@/lib/navbar-schema';

interface SiteHeaderProps {
  configOverride?: NavbarConfig;
  isPreview?: boolean;
  isNavbarSelected?: boolean;
  onEditNavbar?: () => void;
  onEditTopicIcon?: (topicId: string) => void;
  onUpdateBrandName?: (nextName: string) => void;
}

export default function SiteHeader({
  configOverride,
  isPreview = false,
  isNavbarSelected = false,
  onEditNavbar,
}: SiteHeaderProps) {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);
  const [storedConfig, setStoredConfig] = useState<NavbarConfig>(
    DEFAULT_NAVBAR_CONFIG
  );

  useEffect(() => {
    setMounted(true);
    if (configOverride) return;

    const sync = () => setStoredConfig(loadStoredNavbarConfig());
    sync();

    window.addEventListener(NAVBAR_UPDATED_EVENT, sync);
    return () => window.removeEventListener(NAVBAR_UPDATED_EVENT, sync);
  }, [configOverride]);

  const config = configOverride ?? storedConfig;

  const meshBackgroundStyle = {
    backgroundImage: `linear-gradient(115deg, ${config.meshStart} 0%, ${config.meshMid} 28%, ${config.meshLight} 54%, ${config.meshMid} 76%, ${config.meshStart} 100%)`,
    backgroundSize: '260% 260%',
  };

  const brandInner = (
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
      className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-white/15 px-3 py-1.5 whitespace-nowrap"
    >
      <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-white/55 bg-white/20 text-[11px] font-bold tracking-tight text-white">
        {config.brandBadge}
      </span>
      <span className="hover-underline-white font-serif text-lg font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.22)] @sm:text-xl">
        {config.brandName}
      </span>
    </Link>
  );

  const navContent = (
    <div className="flex w-full items-center justify-between gap-3 px-3 py-2 @sm:gap-4 @sm:px-5 @sm:py-2.5">
      {/* Locked Seamless Liquid Glass Brand Pill (Zero Bubble Drift on PC, Tablet, Mobile & Scaled Preview) */}
      {mounted && !isPreview ? (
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
          {brandInner}
        </Vaso>
      ) : (
        <div className="inline-flex shrink-0 rounded-full border border-white/40 bg-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md">
          {brandInner}
        </div>
      )}

      {/* Primary Interactive Liquid Glass Navigation Pills */}
      <nav
        aria-label="Primary"
        className="hidden items-center gap-1.5 @md:flex @lg:gap-3"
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
              className={`group inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3 py-1.5 text-xs tracking-wide text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.2)] transition-opacity duration-150 @lg:px-3.5 @lg:text-sm ${
                isActive
                  ? 'bg-white/25 font-semibold opacity-100'
                  : 'font-medium opacity-95 hover:opacity-100'
              }`}
            >
              <span
                className={`hover-underline-white ${
                  isActive ? 'border-b-2 border-white pb-0.5' : ''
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
                className="inline-flex shrink-0 rounded-full border border-white/35 bg-white/12 shadow-[inset_0_1px_1px_rgba(255,255,255,0.4)] backdrop-blur-md"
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

      {/* Right Zone: Seamless Liquid Glass CTA Pill + Mobile Menu Trigger */}
      <div className="flex shrink-0 items-center gap-2">
        {mounted && !isPreview ? (
          <Vaso
            pressable
            ripple
            light="pointer"
            radius={999}
            depth={1.45}
            blur={1.15}
            dispersion={0.55}
            specular={0.85}
            className="inline-flex shrink-0"
            style={{ borderRadius: 999 }}
          >
            <button
              type="button"
              onClick={() => setBriefOpen(true)}
              className="group inline-flex shrink-0 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-semibold text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.22)] transition-colors duration-200 hover:bg-white/22 @sm:px-5 @sm:py-2 @sm:text-sm"
            >
              <MaterialIcon
                name={config.ctaIcon || 'auto_awesome'}
                size={15}
                className="text-white"
              />
              <span className="hover-underline-white">{config.ctaLabel}</span>
            </button>
          </Vaso>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              if (isPreview) {
                e.stopPropagation();
                onEditNavbar?.();
              } else {
                setBriefOpen(true);
              }
            }}
            className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/45 bg-white/20 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md @sm:px-5 @sm:py-2 @sm:text-sm"
          >
            <MaterialIcon
              name={config.ctaIcon || 'auto_awesome'}
              size={15}
              className="text-white"
            />
            <span className="hover-underline-white">{config.ctaLabel}</span>
          </button>
        )}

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
          className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/30 @md:hidden"
        >
          {mobileMenuOpen ? (
            <X className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Menu className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );

  return (
    <>
      <header
        onClick={isPreview ? onEditNavbar : undefined}
        className={`@container ${
          isPreview
            ? `group/nav relative z-20 cursor-pointer transition-shadow ${
                isNavbarSelected
                  ? 'ring-2 ring-inset ring-forest'
                  : 'hover:ring-2 hover:ring-inset hover:ring-sky-jersey'
              }`
            : 'sticky top-0 z-40'
        }`}
      >
        {isPreview && (
          <div className="pointer-events-none absolute right-3 top-2 z-30 inline-flex items-center gap-1 rounded bg-ink/85 px-2 py-0.5 font-mono text-[10px] font-semibold text-white opacity-90 transition-opacity group-hover/nav:opacity-100">
            <Pencil className="h-2.5 w-2.5" aria-hidden="true" />
            <span>Click to Edit Navbar</span>
          </div>
        )}

        {/* Animated Manchester City Sky-Blue & Glowing White Fluid Mesh Backdrop */}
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
                radius={999}
                depth={0.95}
                blur={1.25}
                dispersion={0.35}
                specular={0.62}
                className="w-full"
                style={{ borderRadius: 999 }}
              >
                {navContent}
              </Vaso>
            ) : (
              <div className="w-full rounded-full border border-white/40 bg-white/15 shadow-[inset_0_1px_1px_rgba(255,255,255,0.45)] backdrop-blur-md">
                {navContent}
              </div>
            )}
          </motion.div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.nav
              aria-label="Mobile"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              className="overflow-hidden border-b border-stone-rule bg-white px-5 @md:hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex flex-col divide-y divide-stone-rule py-2">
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
                      className={`py-3 text-sm ${
                        isActive
                          ? 'font-semibold text-forest'
                          : 'text-ink hover:text-forest'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </div>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      {!isPreview && (
        <EditorialBriefModal
          isOpen={briefOpen}
          onClose={() => setBriefOpen(false)}
        />
      )}
    </>
  );
}