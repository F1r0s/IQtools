import type { Metadata } from 'next';
import { Scale } from 'lucide-react';
import { METHODOLOGY_PILLARS } from '@/lib/editorial-data';

export const metadata: Metadata = {
  title: 'Testing Methodology',
  description:
    'How IQTools conducts independent production billing audits, hosting speed testing, and 90-day CPA and SaaS verification.',
};

export default function MethodologyPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <Scale className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Testing Methodology & Verification Standards
            </h1>
            <p className="max-w-3xl text-base text-ink-muted">
              Standardized billing audits, reproducible production workloads, and strict separation between editorial verdicts and affiliate revenue.
            </p>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 divide-y divide-stone-rule border border-stone-rule bg-ivory md:grid-cols-2 md:divide-x md:divide-y-0">
        {METHODOLOGY_PILLARS.map((pillar, idx) => (
          <div
            key={pillar.index}
            className={`space-y-3 p-6 lg:p-8 ${
              idx >= 2 ? 'md:border-t md:border-stone-rule' : ''
            }`}
          >
            <h2 className="font-serif text-xl font-semibold text-ink">
              <span className="mr-2 font-mono text-base tabular-nums text-forest">
                {pillar.index}.
              </span>
              {pillar.title}
            </h2>
            <p className="max-w-prose text-sm leading-relaxed text-ink-muted">
              {pillar.description}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
