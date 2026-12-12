import type { Metadata } from 'next';
import { Mail } from 'lucide-react';
import ContactDeskForm from '@/components/ContactDeskForm';
import EditableSlot from '@/components/EditableSlot';
import { PUBLICATION_META } from '@/lib/editorial-data';

export const metadata: Metadata = {
  title: 'Contact & Corrections',
  description:
    'Report AI tool, hosting, or CPA payout changes, methodology questions, or editorial corrections to IQTools.',
};

export default function ContactPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <Mail className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2">
            <EditableSlot
              pageKey="contact"
              slotKey="title"
              as="h1"
              defaultText="Contact & Editorial Corrections"
              className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl"
            />
            <EditableSlot
              pageKey="contact"
              slotKey="subtitle"
              as="p"
              defaultText="Submit verified vendor pricing updates, methodology inquiries, or compliance questions directly to our desk."
              className="max-w-3xl text-base text-ink-muted"
            />
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <ContactDeskForm />
        </div>

        <aside className="space-y-4 border border-stone-rule bg-limestone/60 p-6 lg:col-span-5">
          <EditableSlot
            pageKey="contact"
            slotKey="aside-title"
            as="h2"
            defaultText="Direct Desk Channels"
            className="font-serif text-lg font-semibold text-ink"
          />
          <EditableSlot
            pageKey="contact"
            slotKey="aside-body"
            as="p"
            defaultText="To request an expedited correction on a published monthly pricing figure, include a link to the official vendor billing documentation."
            className="text-sm leading-relaxed text-ink-muted"
          />
          <div className="border-t border-stone-rule pt-4 text-xs text-ink-muted">
            <div>Editorial Desk</div>
            <div className="mt-1 font-mono text-sm text-forest">
              {PUBLICATION_META.editorialEmail}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
