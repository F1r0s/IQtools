import type { Metadata } from 'next';
import { Shield } from 'lucide-react';
import AdminWorkspaceClient from '@/components/AdminWorkspaceClient';

export const metadata: Metadata = {
  title: 'IQTools Admin',
  description:
    'Protected editorial workspace for managing benchmarks, affiliate links, and lead evaluations on IQTools.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPathPage() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-14">
      <header className="mb-10 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <Shield
            className="mt-1.5 h-6 w-6 shrink-0 text-forest"
            aria-hidden="true"
          />
          <div className="space-y-2">
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              IQTools Admin Panel
            </h1>
            <p className="max-w-3xl text-base text-ink-muted">
              Sign in with your administrator username and password to manage 2027 benchmarks, affiliate attributions, front-page copy, and AdSense settings.
            </p>
          </div>
        </div>
      </header>

      <AdminWorkspaceClient />
    </section>
  );
}