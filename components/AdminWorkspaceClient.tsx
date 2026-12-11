'use client';

import Link from 'next/link';
import { Shield } from 'lucide-react';

export default function AdminWorkspaceClient() {
  return (
    <div className="max-w-xl space-y-5 border border-stone-rule bg-limestone/60 p-8">
      <div className="flex items-center gap-2.5 text-forest">
        <Shield className="h-5 w-5 shrink-0" aria-hidden="true" />
        <h2 className="font-serif text-xl font-semibold text-ink">
          Static GitHub Pages Preview Mode
        </h2>
      </div>
      <p className="text-sm leading-relaxed text-ink-muted">
        This IQTools deployment is built as a static site for GitHub Pages.
        Interactive server-side admin mutations are disabled in static hosting.
      </p>
      <p className="text-sm leading-relaxed text-ink-muted">
        To update benchmarks, lead evaluations, or publication metadata, edit{' '}
        <code className="font-mono text-xs text-ink">lib/editorial-data.ts</code>{' '}
        and push to <code className="font-mono text-xs text-ink">main</code> to
        trigger an automatic rebuild.
      </p>
      <div className="flex flex-wrap gap-3 pt-1">
        <Link
          href="/"
          className="border border-forest bg-forest px-4 py-2 text-sm font-semibold text-ivory transition-colors duration-150 hover:bg-forest-hover"
        >
          Return to Front Page
        </Link>
        <Link
          href="/benchmarks"
          className="border border-stone-rule bg-ivory px-4 py-2 text-sm font-semibold text-ink transition-colors duration-150 hover:border-forest hover:text-forest"
        >
          View Benchmarks
        </Link>
      </div>
    </div>
  );
}
