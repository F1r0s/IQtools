import type { Metadata } from 'next';
import { ShieldCheck } from 'lucide-react';
import EditableSlot from '@/components/EditableSlot';

export const metadata: Metadata = {
  title: 'Affiliate & Advertising Disclosure',
  description:
    'FTC and Google search compliance disclosure covering affiliate referral links and Google AdSense placements on IQTools.',
};

export default function DisclosurePage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <ShieldCheck className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2">
            <EditableSlot
              pageKey="disclosure"
              slotKey="title"
              as="h1"
              defaultText="Affiliate & Advertising Disclosure"
              className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            />
            <EditableSlot
              pageKey="disclosure"
              slotKey="subtitle"
              as="p"
              defaultText="Full transparency regarding commercial referral commissions, sponsored link attributes, and display advertising."
              className="max-w-3xl text-base text-ink-muted"
            />
          </div>
        </div>
      </header>

      <div className="max-w-prose space-y-6 font-serif text-lg leading-relaxed text-ink">
        <EditableSlot
          pageKey="disclosure"
          slotKey="p1"
          as="p"
          defaultText="In accordance with Federal Trade Commission (FTC) guidelines and Google Search link-spam policies, IQTools discloses that select outbound links to software vendors, web hosts, and CPA networks are affiliate referral links. When a reader subscribes or registers through a qualifying partner link, this publication may earn a recurring or fixed commission at no additional cost to the reader."
          className="font-serif text-lg leading-relaxed text-ink"
        />
        <EditableSlot
          pageKey="disclosure"
          slotKey="p2"
          as="p"
          defaultText="Affiliate relationships never influence tool selection, benchmark methodology, or editorial verdicts. Display advertising slots are strictly separated from editorial content."
          className="font-serif text-lg leading-relaxed text-ink"
        />
        <p>
          Every commercial partner link across our benchmark tables and evaluations includes the HTML attribute{' '}
          <code className="font-mono text-sm">rel=&quot;sponsored noopener noreferrer&quot;</code>{' '}
          and is explicitly labeled in our ledger. Affiliate relationships never influence tool selection, benchmark methodology, or editorial verdicts.
        </p>
        <p>
          Display advertising slots operated through Google AdSense or direct network partners are separated from editorial prose inside clearly bounded layout containers. Advertisers cannot review, alter, or pre-approve benchmark findings.
        </p>
      </div>
    </section>
  );
}
