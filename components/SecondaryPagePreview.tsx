'use client';

import type { BenchmarkRow, EditorialEvaluation } from '@/lib/editorial-data';
import { METHODOLOGY_PILLARS, PUBLICATION_META } from '@/lib/editorial-data';
import type {
  EditablePageKey,
  PageOverridesMap,
} from '@/lib/page-overrides-schema';

export interface SelectedPageSlotInfo {
  pageKey: string;
  slotKey: string;
  label: string;
  text: string;
  color: string;
}

interface SecondaryPagePreviewProps {
  pageKey: Exclude<EditablePageKey, 'home'>;
  overridesMap: PageOverridesMap;
  selectedSlotKey: string | null;
  lead: EditorialEvaluation;
  benchmarks: BenchmarkRow[];
  onSelectSlot: (info: SelectedPageSlotInfo) => void;
}

interface PageContentDefaults {
  heading: string;
  subtitle: string;
  body: string;
}

function getPageDefaults(
  pageKey: Exclude<EditablePageKey, 'home'>,
  lead: EditorialEvaluation,
  benchmarks: BenchmarkRow[]
): PageContentDefaults {
  switch (pageKey) {
    case 'evaluations':
      return {
        heading: lead.title,
        subtitle: lead.subtitle,
        body: lead.bodyParagraphs[0] || lead.deck,
      };
    case 'benchmarks':
      return {
        heading: 'Commercial Benchmark Ledger',
        subtitle: `Verified monthly pricing and unit execution rates across ${benchmarks.length} audited 2027 platforms.`,
        body: 'Click any heading or description above to customize the Benchmarks page copy.',
      };
    case 'methodology':
      return {
        heading: 'Testing Methodology & Verification Standards',
        subtitle:
          'Standardized billing audits, reproducible production workloads, and strict separation between editorial verdicts and affiliate revenue.',
        body: METHODOLOGY_PILLARS[0]?.description || '',
      };
    case 'about':
      return {
        heading: `About ${PUBLICATION_META.name}`,
        subtitle:
          'An independent B2B software research publication built for verifiable purchasing decisions in 2027.',
        body: PUBLICATION_META.correctionsPolicy,
      };
    case 'disclosure':
      return {
        heading: 'Affiliate & Advertising Disclosure',
        subtitle:
          'Full transparency regarding commercial referral commissions, sponsored link attributes, and display advertising.',
        body: 'Every commercial partner link across our benchmark tables and evaluations includes rel="sponsored noopener noreferrer".',
      };
    case 'privacy':
      return {
        heading: 'Privacy Policy',
        subtitle:
          'How IQTools handles correspondence records, analytics telemetry, and third-party advertising cookies.',
        body: 'IQTools minimizes personal data collection and does not sell or broker reader contact lists.',
      };
    case 'contact':
      return {
        heading: 'Contact & Editorial Corrections',
        subtitle:
          'Submit verified vendor pricing updates, methodology inquiries, or compliance questions directly to our desk.',
        body: `Editorial Desk: ${PUBLICATION_META.editorialEmail}`,
      };
  }
}

export default function SecondaryPagePreview({
  pageKey,
  overridesMap,
  selectedSlotKey,
  lead,
  benchmarks,
  onSelectSlot,
}: SecondaryPagePreviewProps) {
  const defaults = getPageDefaults(pageKey, lead, benchmarks);
  const pageSlots = overridesMap[pageKey] ?? {};

  const slots: {
    slotKey: string;
    label: string;
    defaultText: string;
    defaultColor: string;
    tag: 'h1' | 'p';
  }[] = [
    {
      slotKey: 'heading',
      label: 'Page Heading',
      defaultText: defaults.heading,
      defaultColor: '#0F172A',
      tag: 'h1',
    },
    {
      slotKey: 'subtitle',
      label: 'Page Subtitle',
      defaultText: defaults.subtitle,
      defaultColor: '#475569',
      tag: 'p',
    },
    {
      slotKey: 'body',
      label: 'Lead Paragraph',
      defaultText: defaults.body,
      defaultColor: '#0F172A',
      tag: 'p',
    },
  ];

  return (
    <div className="mx-auto max-w-[1200px] space-y-6 bg-white px-6 py-10">
      <div className="border-b border-stone-rule pb-6">
        <div className="mb-3 font-mono text-[11px] font-semibold uppercase tracking-wider text-forest">
          /{pageKey} · Click any text block below to edit
        </div>

        <div className="space-y-4">
          {slots.map((slot) => {
            const override = pageSlots[slot.slotKey];
            const text = override?.text ?? slot.defaultText;
            const color = override?.color ?? slot.defaultColor;
            const fullKey = `page-slot:${pageKey}:${slot.slotKey}`;
            const isSelected = selectedSlotKey === fullKey;

            return (
              <div
                key={slot.slotKey}
                role="button"
                tabIndex={0}
                onClick={() =>
                  onSelectSlot({
                    pageKey,
                    slotKey: slot.slotKey,
                    label: slot.label,
                    text,
                    color,
                  })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectSlot({
                      pageKey,
                      slotKey: slot.slotKey,
                      label: slot.label,
                      text,
                      color,
                    });
                  }
                }}
                className={`cursor-pointer border p-3 transition-colors ${
                  isSelected
                    ? 'border-sky-border bg-sky-soft/50'
                    : 'border-dashed border-transparent hover:border-stone-rule hover:bg-limestone/50'
                }`}
              >
                {slot.tag === 'h1' ? (
                  <h1
                    className="font-serif text-3xl font-semibold tracking-tight sm:text-4xl"
                    style={{ color }}
                  >
                    {text}
                  </h1>
                ) : (
                  <p
                    className={
                      slot.slotKey === 'subtitle'
                        ? 'max-w-3xl text-base leading-relaxed'
                        : 'max-w-prose font-serif text-lg leading-relaxed'
                    }
                    style={{ color }}
                  >
                    {text}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {pageKey === 'benchmarks' && (
        <div className="border border-stone-rule bg-limestone/40 p-4 text-xs text-ink-muted">
          Showing {benchmarks.length} benchmark rows in live ledger preview.
        </div>
      )}
    </div>
  );
}
