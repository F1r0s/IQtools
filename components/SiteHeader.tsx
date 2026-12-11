'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Sparkles, X } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import EditorialBriefModal from '@/components/EditorialBriefModal';
import VasoGlassPill from '@/components/VasoGlassPill';

const PRIMARY_NAV = [
  { href: '/evaluations', label: 'Evaluations' },
  { href: '/benchmarks', label: 'Benchmarks' },
  { href: '/methodology', label: 'Methodology' },
  { href: '/about', label: 'About' },
];

const TOPIC_SUBNAV = [
  { href: '/#ai-automation', label: 'AI & Automation' },
  { href: '/#hosting', label: 'Best Hosting 2027' },
  { href: '/#make-money', label: 'Make Money & CPA' },
  { href: '/benchmarks', label: '2027 Price Ledger' },
  { href: '/evaluations', label: 'Deep Audits' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [briefOpen, setBriefOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 shadow-[0_1px_0_rgba(86,158,208,0.35)]">
        {/* Main Man City Sky Blue Header Band */}
        <div className="bg-sky-jersey-gradient text-white">
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 px-6 py-4"
          >
            {/* Brand Title with White Hover Underline */}
            <Link
              href="/"
              className="group inline-flex shrink-0 items-center gap-2.5 whitespace-nowrap"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full border border-white/60 bg-white/20 text-xs font-semibold tracking-tight text-white">
                IQ
              </span>
              <span className="hover-underline-white font-serif text-2xl font-bold tracking-tight text-white">
                IQTools
              </span>
            </Link>

            {/* Primary Navigation Links with Animated White Hover Underlines */}
            <nav
              aria-label="Primary"
              className="hidden items-center gap-7 md:flex"
            >
              {PRIMARY_NAV.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`hover-underline-white shrink-0 whitespace-nowrap py-1 text-sm tracking-wide text-white transition-opacity duration-150 ${
                      isActive
                        ? 'border-b-2 border-white font-semibold opacity-100'
                        : 'font-medium opacity-95 hover:opacity-100'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Right Zone: Vaso Liquid Glass Action + Mobile Trigger */}
            <div className="flex shrink-0 items-center gap-3">
              <motion.div
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.18 }}
              >
                <VasoGlassPill radius={999} depth={1.2} blur={1.4} specular={0.7}>
                  <button
                    type="button"
                    onClick={() => setBriefOpen(true)}
                    className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap px-4 py-2 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95"
                  >
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hover-underline-white">Submit a Tool</span>
                  </button>
                </VasoGlassPill>
              </motion.div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center rounded-md border border-white/60 bg-white/15 text-white transition-colors duration-150 hover:bg-white/25 md:hidden"
              >
                {mobileMenuOpen ? (
                  <X className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Menu className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
          </motion.div>
        </div>

        {/* Wirecutter-Inspired Slim White Topic Sub-Bar */}
        <div className="border-b border-stone-rule bg-white/95 backdrop-blur-sm">
          <nav
            aria-label="Topics"
            className="mx-auto flex max-w-[1200px] items-center justify-between gap-6 overflow-x-auto px-6 py-2.5"
          >
            <div className="flex items-center gap-6">
              {TOPIC_SUBNAV.map((topic) => (
                <Link
                  key={topic.label}
                  href={topic.href}
                  className="shrink-0 whitespace-nowrap text-xs font-semibold tracking-wide text-ink-muted transition-colors duration-150 hover:text-forest"
                >
                  {topic.label}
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