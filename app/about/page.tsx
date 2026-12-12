import type { Metadata } from 'next';
import { Building2 } from 'lucide-react';
import EditableSlot from '@/components/EditableSlot';
import { LEAD_AUTHOR, PUBLICATION_META } from '@/lib/editorial-data';

export const metadata: Metadata = {
  title: 'About',
  description:
    'Publisher identity, editorial independence charter, and named analyst credentials for IQTools.',
};

export default function AboutPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <Building2 className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2">
            <EditableSlot
              pageKey="about"
              slotKey="title"
              as="h1"
              defaultText={`About ${PUBLICATION_META.name}`}
              className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            />
            <EditableSlot
              pageKey="about"
              slotKey="subtitle"
              as="p"
              defaultText="An independent B2B software research publication built for verifiable purchasing decisions in 2027."
              className="max-w-3xl text-base text-ink-muted"
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <EditableSlot
            pageKey="about"
            slotKey="p1"
            as="p"
            defaultText={`${PUBLICATION_META.name} exists to document real-world software pricing, reliability trade-offs, and workflow economics for small technical teams and independent operators. Every report is anchored in direct account testing rather than recycled marketing summaries.`}
            className="max-w-prose font-serif text-lg leading-relaxed text-ink"
          />
          <EditableSlot
            pageKey="about"
            slotKey="p2"
            as="p"
            defaultText="The publication is independently owned and operated without venture capital backing or paid vendor placement. Revenue is derived transparently from programmatic display advertising and clearly disclosed affiliate referral links."
            className="max-w-prose font-serif text-lg leading-relaxed text-ink"
          />
        </div>

        <aside className="space-y-4 border border-stone-rule bg-limestone/60 p-6 lg:col-span-5">
          <EditableSlot
            pageKey="about"
            slotKey="desk-title"
            as="h2"
            defaultText="Editorial Desk"
            className="font-serif text-lg font-semibold text-ink"
          />
          <dl className="divide-y divide-stone-rule text-sm">
            <div className="py-3 first:pt-0">
              <dt className="text-xs text-ink-muted">Managing Editor</dt>
              <dd className="mt-0.5 font-semibold text-ink">{LEAD_AUTHOR.name}</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-ink-muted">Focus Area</dt>
              <dd className="mt-0.5 text-ink">{LEAD_AUTHOR.role}</dd>
            </div>
            <div className="py-3">
              <dt className="text-xs text-ink-muted">Verification Cadence</dt>
              <dd className="mt-0.5 text-ink">Quarterly 90-day billing re-audits</dd>
            </div>
            <div className="py-3 last:pb-0">
              <dt className="text-xs text-ink-muted">Editorial Desk Contact</dt>
              <dd className="mt-0.5 font-mono text-xs text-forest">
                {PUBLICATION_META.editorialEmail}
              </dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
