import type { Metadata } from 'next';
import { Lock } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Privacy Policy',
  description:
    'Data collection, cookie disclosure, and Google AdSense privacy practices for IQTools.',
};

export default function PrivacyPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <Lock className="mt-1.5 h-6 w-6 shrink-0 text-forest" aria-hidden="true" />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Privacy Policy
            </h1>
            <p className="max-w-3xl text-base text-ink-muted">
              How The 2027 Index handles correspondence records, analytics telemetry, and third-party advertising cookies.
            </p>
          </div>
        </div>
      </header>

      <div className="max-w-prose space-y-6 font-serif text-lg leading-relaxed text-ink">
        <p>
          IQTools minimizes personal data collection. Information submitted through our editorial brief or corrections forms is used solely to review tool nominations and respond to direct inquiries. We do not sell or broker reader contact lists.
        </p>
        <p>
          When programmatic display advertisements are active via Google AdSense, third-party vendors including Google may use cookies to serve advertisements based on prior visits to this publication or other websites. Readers may opt out of personalized advertising through Google Ads Settings or standard browser privacy controls.
        </p>
        <p className="font-sans text-xs text-ink-muted">
          Effective Date: December 11, 2026
        </p>
      </div>
    </section>
  );
}
