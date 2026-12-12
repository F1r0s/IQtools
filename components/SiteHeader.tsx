'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Vaso, VasoGroup } from 'vaso';
import EditorialBriefModal from '@/components/EditorialBriefModal';
import MaterialIcon from '@/components/MaterialIcon';

const PRIMARY_NAV = [
  { href: '/evaluations', label: 'Evaluations' },
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/about', label: 'About' },
];

const TOPIC_SUBNAV = [
  { href: '/#ai-automation', label: 'AI & Automation', icon: 'smart_toy' },
  { href: '/#hosting', label: 'Best Hosting 2027', icon: 'dns' },
  { href: '/#make-money', label: 'Make Money & CPA', icon: 'payments' },
  { href: '/benchmarks', label: '2027 Price Ledger', icon: 'table_chart' },
  { href: '/evaluations', label: 'Deep Audits', icon: 'verified' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const navContent = (
    <div className="flex w-full items-center justify-between gap-4 px-4 py-2.5 sm:px-6">
      {/* Brand Lockup: Merging Liquid Glass Crest + IQTools Title */}
      {mounted ? (
        <VasoGroup
          smooth={22}
          depth={1.15}
          blur={1.1}
          dispersion={0.4}
          specular={0.75}
          light="pointer"
          className="inline-flex shrink-0 items-center gap-2"
        >
          <Vaso radius={999} outset={2} className="inline-flex shrink-0">
            <Link
              href="/"
              aria-label="IQTools Home"
              className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.22)]"
            >
              IQ
            </Link>
          </Vaso>
          <Vaso radius={999} outset={{ x: 6, y: 2 }} className="inline-flex shrink-0">
            <Link
              href="/"
              className="group inline-flex items-center rounded-full px-3 py-1"
            >
              <span className="hover-underline-white font-serif text-xl font-bold tracking-tight text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.22)] sm:text-2xl">
                IQTools
              </span>
            </Link>
          </Vaso>
        </VasoGroup>
      ) : (
        <Link
          href="/"
          className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20 text-xs font-bold tracking-tight text-white backdrop-blur-md">
            IQ
          </span>
          <span className="hover-underline-white font-serif text-xl font-bold tracking-tight text-white sm:text-2xl">
            IQTools
          </span>
        </Link>
      )}

      {/* Primary Interactive Liquid Glass Navigation Pills */}
      <nav
        aria-label="Primary"
        className="hidden items-center gap-2 md:flex lg:gap-3"
      >
        {PRIMARY_NAV.map((item) => {
          const isActive = pathname === item.href;
          const linkInner = (
            <Link
              href={item.href}
              className={`group inline-flex shrink-0 items-center whitespace-nowrap rounded-full px-3.5 py-1.5 text-sm tracking-wide text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.2)] transition-opacity duration-150 ${
                isActive
                  ? 'bg-white/20 font-semibold opacity-100'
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

          if (!mounted) {
            return <div key={item.href}>{linkInner}</div>;
          }

          return (
            <Vaso
              key={item.href}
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

      {/* Right Zone: Seamless Liquid Glass "Submit a Tool" Pill + Mobile Trigger */}
      <div className="flex shrink-0 items-center gap-2.5">
        {mounted ? (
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
              className="group inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full bg-white/15 px-5 py-2 text-sm font-semibold text-white drop-shadow-[0_1px_2px_rgba(15,23,42,0.22)] transition-colors duration-200 hover:bg-white/22"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="hover-underline-white">Submit a Tool</span>
            </button>
          </Vaso>
        ) : (
          <button
            type="button"
            onClick={() => setBriefOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-white/20 px-5 py-2 text-sm font-semibold text-white backdrop-blur-md"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hover-underline-white">Submit a Tool</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-label={
            mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          aria-expanded={mobileMenuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white/20 text-white backdrop-blur-md transition-colors duration-150 hover:bg-white/30 md:hidden"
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
      <header className="sticky top-0 z-40">
        {/* Animated Manchester City Sky-Blue & Glowing White Fluid Mesh Backdrop */}
        <div className="mcfc-fluid-mesh relative overflow-hidden">
          {/* Drifting Organic Liquid Orbs for Real-Time Glass Refraction */}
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
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto max-w-[1200px] px-4 py-3 sm:px-6"
          >
            {mounted ? (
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
              <div className="w-full rounded-full bg-white/12 backdrop-blur-md">
                {navContent}
              </div>
            )}
          </motion.div>
        </div>

        {/* Wirecutter-Inspired Slim White Topic Sub-Bar */}
        <div className="border-b border-stone-rule bg-white/95 backdrop-blur-sm">
          <nav
            aria-label="Topics"
            className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 overflow-x-auto px-6 py-2.5"
          >
            <div className="flex items-center gap-5">
              {TOPIC_SUBNAV.map((topic) => (
                <Link
                  key={topic.label}
                  href={topic.href}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs font-semibold tracking-wide text-ink-muted transition-colors duration-150 hover:text-forest"
                >
                  <MaterialIcon
                    name={topic.icon}
                    size={15}
                    className="text-sky-border"
                  />
                  <span>{topic.label}</span>
                </Link>
              ))}
            </div>
            <span className="hidden shrink-0 font-mono text-[11px] text-ink-muted lg:inline">
              2027 Independent Audits · AI · Hosting · CPA
            </span>
          </nav>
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
              className="overflow-hidden border-b border-stone-rule bg-white px-6 md:hidden"
            >
              <div className="flex flex-col divide-y divide-stone-rule py-2">
                {PRIMARY_NAV.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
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

      <EditorialBriefModal
        isOpen={briefOpen}
        onClose={() => setBriefOpen(false)}
      />
    </>
  );
}