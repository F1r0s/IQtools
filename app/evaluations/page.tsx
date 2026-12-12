import type { Metadata } from 'next';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import EditableSlot from '@/components/EditableSlot';
import { getLeadEvaluation } from '@/lib/editorial-store';

export const metadata: Metadata = {
  title: 'Evaluations',
  description:
    'In-depth primary-source evaluations and billing audits for 2027 AI automation, web hosting, and monetization platforms.',
};

export default function EvaluationsPage() {
  const lead = getLeadEvaluation();

  const articleSchema = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: lead.title,
    description: lead.subtitle,
    datePublished: '2026-12-11',
    dateModified: '2026-12-11',
    author: {
      '@type': 'Person',
      name: lead.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: 'IQTools',
    },
  };

  return (
    <article className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema).replace(/</g, '\\u003c'),
        }}
      />

      <header className="border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <FileText className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2.5">
            <EditableSlot
              pageKey="evaluations"
              slotKey="title"
              as="h1"
              defaultText={lead.title}
              className="max-w-4xl font-serif text-3xl font-semibold leading-tight tracking-tight text-ink [text-wrap:balance] sm:text-4xl"
            />
            <EditableSlot
              pageKey="evaluations"
              slotKey="subtitle"
              as="p"
              defaultText={lead.subtitle}
              className="max-w-3xl text-base leading-relaxed text-ink-muted"
            />
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-2 text-xs text-ink-muted">
          <span className="font-semibold text-ink">{lead.author.name}</span>
          <span aria-hidden="true">·</span>
          <span>{lead.category}</span>
          <span aria-hidden="true">·</span>
          <span>Updated {lead.updatedDate}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{lead.readTimeMinutes} min read</span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 py-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          {lead.bodyParagraphs.map((paragraph, idx) => (
            <EditableSlot
              key={idx}
              pageKey="evaluations"
              slotKey={`body-${idx}`}
              as="p"
              defaultText={paragraph}
              className="max-w-prose font-serif text-lg leading-[1.8] text-ink"
            />
          ))}

          <div className="border-t border-b border-stone-rule py-6">
            <h2 className="mb-4 font-serif text-xl font-semibold text-ink">
              Audited 50,000-Operation Monthly Spend
            </h2>
            <div className="grid grid-cols-1 divide-y divide-stone-rule border border-stone-rule bg-limestone sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              {lead.keyFindings.map((finding) => (
                <div key={finding.label} className="space-y-1 p-4">
                  <div className="text-xs text-ink-muted">{finding.label}</div>
                  <div className="font-mono text-lg font-semibold tabular-nums text-forest">
                    {finding.value}
                  </div>
                  <div className="text-xs leading-relaxed text-ink-muted">
                    {finding.context}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <aside className="space-y-6 lg:col-span-4">
          <div className="space-y-2 border border-stone-rule bg-limestone p-5">
            <EditableSlot
              pageKey="evaluations"
              slotKey="sidebar-title"
              as="h2"
              defaultText="Testing Environment"
              className="text-xs font-semibold text-ink"
            />
            <EditableSlot
              pageKey="evaluations"
              slotKey="sidebar-body"
              as="p"
              defaultText={lead.methodologySummary}
              className="text-xs leading-relaxed text-ink-muted"
            />
            <Link
              href="/methodology"
              className="inline-block pt-1 text-xs font-semibold text-forest underline underline-offset-4"
            >
              Read full methodology
            </Link>
          </div>

          <div className="space-y-2 border border-stone-rule bg-ivory p-5">
            <h2 className="text-xs font-semibold text-ink">
              Author & Verification
            </h2>
            <p className="text-sm font-semibold text-ink">
              {lead.author.name}
            </p>
            <p className="text-xs text-ink-muted">{lead.author.role}</p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {lead.author.credentials}
            </p>
          </div>

          <div className="space-y-2 border border-stone-rule bg-ivory p-5 text-xs leading-relaxed text-ink-muted">
            <h2 className="font-semibold text-ink">Commercial Disclosure</h2>
            <p>
              IQTools participates in recurring SaaS, hosting, and CPA referral programs. Qualifying outbound links are marked with{' '}
              <code className="font-mono text-ink">rel=&quot;sponsored&quot;</code>. See{' '}
              <Link href="/disclosure" className="text-forest underline underline-offset-4">
                Affiliate & Ad Disclosure
              </Link>
              .
            </p>
          </div>
        </aside>
      </div>
    </article>
  );
}
