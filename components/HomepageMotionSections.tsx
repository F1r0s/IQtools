'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Cpu,
  DollarSign,
  Mail,
  Server,
  Sparkles,
} from 'lucide-react';
import { motion } from 'motion/react';
import editorialStudyImg from '@/src/assets/images/editorial_workspace_study_1797019929586.jpg';
import VasoGlassPill from '@/components/VasoGlassPill';
import type {
  BenchmarkRow,
  CategoryShowcaseSection,
  EditorialCardItem,
  EditorialEvaluation,
} from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';

interface HomepageMotionSectionsProps {
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  siteConfig: SiteConfigRecord;
  latestBriefings: EditorialCardItem[];
  topPicks: EditorialCardItem[];
  categoryShowcases: CategoryShowcaseSection[];
}

function getCategoryIcon(sectionId: string) {
  if (sectionId === 'ai-automation') {
    return <Cpu className="h-4 w-4 text-white" aria-hidden="true" />;
  }
  if (sectionId === 'hosting-2027') {
    return <Server className="h-4 w-4 text-white" aria-hidden="true" />;
  }
  return <DollarSign className="h-4 w-4 text-white" aria-hidden="true" />;
}

export default function HomepageMotionSections({
  lead,
  benchmarks,
  siteConfig,
  latestBriefings,
  topPicks,
  categoryShowcases,
}: HomepageMotionSectionsProps) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterError, setNewsletterError] = useState<string | null>(null);
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);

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

      {/* Wirecutter-Inspired 3-Column Editorial Hero */}
      <section
        aria-labelledby="front-page-heading"
        className="mx-auto max-w-[1200px] px-6 py-8 lg:py-10"
      >
        <h1 id="front-page-heading" className="sr-only">
          IQTools — 2027 AI Automation, Web Hosting, and CPA Monetization Benchmarks
        </h1>

        <div className="grid grid-cols-1 gap-8 border-b border-stone-rule pb-10 lg:grid-cols-12">
          {/* Left Column (3 cols): Latest 2027 Briefings */}
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Latest 2027 guides"
            className="order-2 flex flex-col lg:order-1 lg:col-span-3 lg:border-r lg:border-stone-rule lg:pr-6"
          >
            <div className="mb-4 flex items-center justify-between border-b-2 border-sky-jersey pb-2">
              <h2 className="font-serif text-base font-bold tracking-tight text-ink">
                Latest 2027 Guides
              </h2>
              <span className="font-mono text-[11px] text-forest">LIVE</span>
            </div>

            <div className="divide-y divide-stone-rule">
              {latestBriefings.map((item) => (
                <article key={item.id} className="group py-4 first:pt-1">
                  <div className="mb-1 text-[11px] font-semibold uppercase tracking-wider text-forest">
                    {item.tag}
                  </div>
                  <h3 className="font-serif text-sm font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-forest">
                    <Link href={item.href}>{item.title}</Link>
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                    {item.summary}
                  </p>
                  <div className="mt-2 font-mono text-[11px] text-ink-muted">
                    {item.meta}
                  </div>
                </article>
              ))}
            </div>
          </motion.aside>

          {/* Center Column (6 cols): Featured Lead Evaluation */}
          <motion.article
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
            className="order-1 flex flex-col justify-between lg:order-2 lg:col-span-6 lg:px-1"
          >
            <div className="space-y-5">
              {/* Hero Image + Vaso Liquid Glass Badge Overlay */}
              <div className="group relative overflow-hidden rounded-sm border border-stone-rule bg-sky-soft">
                <div className="relative aspect-[16/10] w-full overflow-hidden">
                  <Image
                    src={editorialStudyImg}
                    alt="IQTools independent research workspace for 2027 AI automation, hosting, and monetization audits"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 580px"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1D5F8A]/75 via-[#1D5F8A]/15 to-transparent" />

                  <div className="absolute left-4 top-4">
                    <VasoGlassPill radius={999} depth={1.1} blur={1.3} specular={0.65}>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                        <Sparkles className="h-3 w-3" aria-hidden="true" />
                        <span>{lead.issueNumber} · {lead.category}</span>
                      </span>
                    </VasoGlassPill>
                  </div>

                  {/* Sky-Blue Frosted Title Strip on Bottom of Hero Image with White Hover Underline */}
                  <div className="absolute inset-x-0 bottom-0 p-5">
                    <h2 className="font-serif text-2xl font-bold leading-tight tracking-tight text-white [text-wrap:balance] sm:text-[1.75rem]">
                      <Link
                        href="/evaluations"
                        className="hover-underline-white text-white"
                      >
                        {lead.title}
                      </Link>
                    </h2>
                  </div>
                </div>
              </div>

              {/* Deck + Meta */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span className="font-semibold text-ink">
                    By {lead.author.name}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{lead.intentTier}</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono tabular-nums">
                    {lead.readTimeMinutes} min read
                  </span>
                </div>
                <p className="font-serif text-base leading-relaxed text-ink-muted">
                  {lead.deck}
                </p>
              </div>

              {/* Key Findings 3-Up Metrics Strip */}
              <div className="grid grid-cols-1 divide-y divide-stone-rule border border-stone-rule bg-sky-soft/60 sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                {lead.keyFindings.map((finding) => (
                  <div key={finding.label} className="space-y-1 p-3.5">
                    <div className="text-[11px] font-medium text-ink-muted">
                      {finding.label}
                    </div>
                    <div className="font-mono text-base font-semibold tabular-nums text-forest">
                      {finding.value}
                    </div>
                    <div className="text-[11px] leading-snug text-ink-muted">
                      {finding.context}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-stone-rule pt-4">
              <span className="text-xs text-ink-muted">
                Independent 14-day production audit · No paid placements
              </span>
              <Link
                href="/evaluations"
                className="inline-flex items-center gap-2 bg-sky-jersey-gradient px-4 py-2 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95"
              >
                <span className="hover-underline-white">Read Full Audit</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </motion.article>

          {/* Right Column (3 cols): Top 2027 Picks */}
          <motion.aside
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.38, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Top 2027 picks"
            className="order-3 flex flex-col justify-between lg:col-span-3 lg:border-l lg:border-stone-rule lg:pl-6"
          >
            <div>
              <div className="mb-4 flex items-center justify-between border-b-2 border-sky-jersey pb-2">
                <h2 className="font-serif text-base font-bold tracking-tight text-ink">
                  Top 2027 Picks
                </h2>
                <Link
                  href="/benchmarks"
                  className="text-xs font-semibold text-forest hover:underline hover:underline-offset-4"
                >
                  Compare all
                </Link>
              </div>

              <div className="space-y-4">
                {topPicks.map((pick) => (
                  <motion.div
                    key={pick.id}
                    whileHover={{ y: -2 }}
                    transition={{ duration: 0.18 }}
                    className="group overflow-hidden border border-stone-rule bg-white transition-colors duration-150 hover:border-sky-jersey"
                  >
                    <div className="flex items-center justify-between bg-sky-jersey-gradient px-3.5 py-2 text-white">
                      <span className="text-[11px] font-semibold tracking-wide">
                        {pick.tag}
                      </span>
                      {pick.badge && (
                        <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold text-white">
                          {pick.badge}
                        </span>
                      )}
                    </div>
                    <div className="space-y-1.5 p-3.5">
                      <h3 className="font-serif text-base font-semibold text-ink transition-colors duration-150 group-hover:text-forest">
                        <Link href={pick.href}>{pick.title}</Link>
                      </h3>
                      <p className="text-xs leading-relaxed text-ink-muted">
                        {pick.summary}
                      </p>
                      <div className="flex items-center justify-between pt-2 font-mono text-xs font-semibold text-forest">
                        <span>{pick.meta}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-stone-rule pt-4 text-[11px] leading-relaxed text-ink-muted">
              IQTools is reader-supported. Outbound partner links carry{' '}
              <code className="font-mono text-ink">rel=&quot;sponsored&quot;</code>.{' '}
              <Link href="/disclosure" className="text-forest underline underline-offset-4">
                Disclosure
              </Link>
              .
            </div>
          </motion.aside>
        </div>
      </section>

      {/* Wirecutter-Inspired Man City Sky Blue Newsletter Strip */}
      <section aria-labelledby="newsletter-heading" className="mx-auto max-w-[1200px] px-6 py-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="bg-sky-jersey-gradient px-6 py-9 text-white sm:px-10"
        >
          <div className="mx-auto flex max-w-2xl flex-col items-center text-center">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-full border border-white/50 bg-white/15">
              <Mail className="h-5 w-5 text-white" aria-hidden="true" />
            </div>
            <h2
              id="newsletter-heading"
              className="hover-underline-white font-serif text-2xl font-bold tracking-tight text-white sm:text-3xl"
            >
              Get the 2027 IQTools Brief every week
            </h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/95">
              Fresh AI automation blueprints, real web hosting speed tests, and verified CPA payout reports—zero fluff.
            </p>

            {newsletterSubscribed ? (
              <div className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/60 bg-white/20 px-5 py-2.5 text-sm font-semibold text-white">
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>You are on the 2027 IQTools dispatch list.</span>
              </div>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                noValidate
                className="mt-6 flex w-full max-w-lg flex-col gap-3 sm:flex-row sm:items-center"
              >
                <label htmlFor="iqtools-newsletter-email" className="sr-only">
                  Email address
                </label>
                <input
                  id="iqtools-newsletter-email"
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="w-full flex-1 border border-white/70 bg-white px-4 py-2.5 text-sm text-ink placeholder:text-ink-muted/70"
                  required
                />
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <VasoGlassPill radius={4} depth={1.15} blur={1.3} specular={0.7}>
                    <button
                      type="submit"
                      className="w-full whitespace-nowrap px-6 py-2.5 text-sm font-semibold text-white"
                    >
                      <span className="hover-underline-white">Subscribe Free</span>
                    </button>
                  </VasoGlassPill>
                </motion.div>
              </form>
            )}

            {newsletterError && (
              <p role="alert" className="mt-2.5 text-xs font-medium text-white">
                {newsletterError}
              </p>
            )}

            <div className="mt-4 flex flex-wrap justify-center gap-2 text-[11px] font-semibold text-white/90">
              <span className="rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
                AI &amp; Automation
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
                Hosting 2027
              </span>
              <span className="rounded-full border border-white/40 bg-white/15 px-3 py-0.5">
                CPA &amp; Make Money
              </span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Wirecutter-Inspired Alternating Category Showcases */}
      <div className="mx-auto max-w-[1200px] divide-y divide-stone-rule px-6 py-8">
        {categoryShowcases.map((section) => (
          <motion.section
            key={section.id}
            id={section.anchor}
            aria-labelledby={`section-${section.id}`}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.12 }}
            transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
            className="scroll-mt-28 py-10 first:pt-6"
          >
            {/* Sky Blue Section Banner with White Hover Underlines */}
            <div className="mb-7 flex flex-col justify-between gap-3 bg-sky-jersey-gradient px-5 py-4 text-white sm:flex-row sm:items-center">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  {getCategoryIcon(section.id)}
                  <h2
                    id={`section-${section.id}`}
                    className="font-serif text-xl font-bold tracking-tight text-white sm:text-2xl"
                  >
                    <Link
                      href="/benchmarks"
                      className="hover-underline-white text-white"
                    >
                      {section.heading}
                    </Link>
                  </h2>
                </div>
                <p className="text-xs text-white/95 sm:text-sm">
                  {section.subline}
                </p>
              </div>
              <Link
                href="/benchmarks"
                className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-white"
              >
                <span className="hover-underline-white">See all audits</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>

            {section.layout === 'feature-split' ? (
              <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
                {/* Large Left Featured Card */}
                <motion.article
                  whileHover={{ y: -3 }}
                  transition={{ duration: 0.2 }}
                  className="group flex flex-col justify-between overflow-hidden border border-stone-rule bg-white lg:col-span-7"
                >
                  <div className="relative bg-sky-jersey-gradient p-6 text-white sm:p-8">
                    <div className="mb-5 flex items-center justify-between gap-3">
                      <VasoGlassPill radius={999} depth={1.1} blur={1.3} specular={0.65}>
                        <span className="px-3 py-1 text-[11px] font-semibold tracking-wide text-white">
                          {section.lead.badge || section.lead.tag}
                        </span>
                      </VasoGlassPill>
                      <span className="font-mono text-[11px] text-white/90">
                        {section.lead.meta}
                      </span>
                    </div>
                    <h3 className="font-serif text-2xl font-bold leading-snug tracking-tight text-white [text-wrap:balance]">
                      <Link
                        href={section.lead.href}
                        className="hover-underline-white text-white"
                      >
                        {section.lead.title}
                      </Link>
                    </h3>
                  </div>

                  <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
                    <p className="font-serif text-base leading-relaxed text-ink-muted">
                      {section.lead.summary}
                    </p>
                    <div className="flex items-center justify-between border-t border-stone-rule pt-4">
                      <span className="text-xs font-semibold uppercase tracking-wider text-forest">
                        {section.lead.tag}
                      </span>
                      <Link
                        href={section.lead.href}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline hover:underline-offset-4"
                      >
                        <span>Read Breakdown</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </Link>
                    </div>
                  </div>
                </motion.article>

                {/* Right Stacked 3 Articles */}
                <div className="flex flex-col divide-y divide-stone-rule border-t border-b border-stone-rule lg:col-span-5">
                  {section.items.map((item) => (
                    <motion.article
                      key={item.id}
                      whileHover={{ x: 3 }}
                      transition={{ duration: 0.16 }}
                      className="group flex flex-1 flex-col justify-center py-5 first:pt-4 last:pb-4"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-[11px]">
                        <span className="font-semibold uppercase tracking-wider text-forest">
                          {item.tag}
                        </span>
                        <span className="font-mono text-ink-muted">
                          {item.meta}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-semibold leading-snug text-ink transition-colors duration-150 group-hover:text-forest">
                        <Link href={item.href}>{item.title}</Link>
                      </h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-ink-muted">
                        {item.summary}
                      </p>
                    </motion.article>
                  ))}
                </div>
              </div>
            ) : (
              /* Three-Column Horizontal Comparison Grid (Web Hosting 2027) */
              <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
                {[section.lead, ...section.items.slice(0, 2)].map((card) => (
                  <motion.article
                    key={card.id}
                    whileHover={{ y: -3 }}
                    transition={{ duration: 0.2 }}
                    className="group flex flex-col justify-between overflow-hidden border border-stone-rule bg-white transition-colors duration-150 hover:border-sky-jersey"
                  >
                    <div className="bg-sky-jersey-gradient p-5 text-white">
                      <div className="mb-3 flex items-center justify-between gap-2">
                        <VasoGlassPill radius={999} depth={1.05} blur={1.2} specular={0.6}>
                          <span className="px-2.5 py-0.5 text-[10px] font-semibold tracking-wide text-white">
                            {card.badge || card.tag}
                          </span>
                        </VasoGlassPill>
                        <span className="font-mono text-[11px] text-white/90">
                          {card.meta}
                        </span>
                      </div>
                      <h3 className="font-serif text-lg font-bold leading-snug text-white">
                        <Link
                          href={card.href}
                          className="hover-underline-white text-white"
                        >
                          {card.title}
                        </Link>
                      </h3>
                    </div>

                    <div className="flex flex-1 flex-col justify-between space-y-4 p-5">
                      <p className="text-sm leading-relaxed text-ink-muted">
                        {card.summary}
                      </p>
                      <Link
                        href={card.href}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-forest hover:underline hover:underline-offset-4"
                      >
                        <span>Inspect 2027 Benchmark</span>
                        <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </Link>
                    </div>
                  </motion.article>
                ))}
              </div>
            )}
          </motion.section>
        ))}

        {/* Live Commercial Benchmark Ledger Snapshot (Synced Live with /adminpath) */}
        <motion.section
          aria-labelledby="live-ledger-heading"
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.12 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="py-10"
        >
          <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2
                id="live-ledger-heading"
                className="font-serif text-2xl font-bold tracking-tight text-ink"
              >
                2027 Live Benchmark &amp; Payout Snapshot
              </h2>
              <p className="text-sm text-ink-muted">
                Verified pricing, hosting costs, and CPA network thresholds updated directly from the IQTools desk.
              </p>
            </div>
            <Link
              href="/benchmarks"
              className="inline-flex items-center gap-1.5 border border-sky-border bg-white px-4 py-2 text-xs font-semibold text-forest transition-colors duration-150 hover:bg-sky-soft"
            >
              <span>Open Full Benchmark Table</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </Link>
          </div>

          {benchmarks.length === 0 ? (
            <p className="border border-stone-rule bg-sky-soft/40 p-6 text-sm text-ink-muted">
              No benchmarks published yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {benchmarks.slice(0, 6).map((row) => (
                <div
                  key={row.id}
                  className="flex flex-col justify-between border border-stone-rule bg-white p-4 transition-colors duration-150 hover:border-sky-jersey"
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-3">
                      <a
                        href={row.officialUrl}
                        target="_blank"
                        rel={
                          row.isAffiliatePartner
                            ? 'sponsored noopener noreferrer'
                            : 'noopener noreferrer'
                        }
                        className="inline-flex items-center gap-1 font-serif text-base font-semibold text-ink transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                      >
                        <span>{row.toolName}</span>
                        <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-forest" aria-hidden="true" />
                      </a>
                      <span className="shrink-0 font-mono text-sm font-semibold tabular-nums text-forest">
                        {row.monthlyCostUsd}
                      </span>
                    </div>
                    <div className="text-[11px] text-ink-muted">
                      {row.category} · {row.tierLabel}
                    </div>
                    <p className="text-xs leading-relaxed text-ink">
                      {row.auditVerdict}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-stone-rule pt-2.5 font-mono text-[11px] text-ink-muted">
                    <span>Verified {row.verifiedDate}</span>
                    <span>{row.isAffiliatePartner ? 'Partner' : 'Direct'}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </motion.section>
      </div>
    </div>
  );
}