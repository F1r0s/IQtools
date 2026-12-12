import type { Metadata } from 'next';
import { TableProperties } from 'lucide-react';
import BenchmarkLedgerClient from '@/components/BenchmarkLedgerClient';
import EditableSlot from '@/components/EditableSlot';
import { getBenchmarks } from '@/lib/editorial-store';

export const metadata: Metadata = {
  title: 'Commercial Benchmarks',
  description:
    'Tabular monthly pricing, hosting speed, and CPA payout benchmarks across 2027 AI automation, hosting, and monetization stacks.',
};

export default function BenchmarksPage() {
  const rows = getBenchmarks();

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-8 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <TableProperties
            className="mt-1.5 h-6 w-6 shrink-0 text-forest"
            aria-hidden="true"
          />
          <div className="space-y-2">
            <EditableSlot
              pageKey="benchmarks"
              slotKey="title"
              as="h1"
              defaultText="Commercial Benchmark Ledger"
              className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            />
            <EditableSlot
              pageKey="benchmarks"
              slotKey="subtitle"
              as="p"
              defaultText="Verified monthly pricing, unit execution rates, and self-hosting availability across audited 2027 software platforms."
              className="max-w-3xl text-base text-ink-muted"
            />
          </div>
        </div>
      </header>

      <BenchmarkLedgerClient rows={rows} />
    </section>
  );
}
