import Link from 'next/link';
import { PUBLICATION_META } from '@/lib/editorial-data';

export default function SiteFooter() {
  return (
    <footer className="border-t-4 border-sky-jersey bg-white text-ink">
      <div className="mx-auto max-w-[1200px] px-6 py-12">
        <div className="grid grid-cols-1 gap-10 border-b border-stone-rule pb-10 md:grid-cols-12">
          <div className="space-y-3 md:col-span-6">
            <Link
              href="/"
              className="inline-block font-serif text-xl font-bold tracking-tight text-ink transition-colors duration-150 hover:text-forest"
            >
              {PUBLICATION_META.name}
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-ink-muted">
              {PUBLICATION_META.tagline}
            </p>
            <p className="text-xs leading-relaxed text-ink-muted">
              {PUBLICATION_META.correctionsPolicy}
            </p>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold text-ink">
              IQTools Topics
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link
                  href="/latest"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Latest 2027 Guides
                </Link>
              </li>
              <li>
                <Link
                  href="/category/ai-automation"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  AI & Automation
                </Link>
              </li>
              <li>
                <Link
                  href="/category/best-hosting-2027"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Best Hosting 2027
                </Link>
              </li>
              <li>
                <Link
                  href="/category/make-money-cpa"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Make Money & CPA
                </Link>
              </li>
              <li>
                <Link
                  href="/evaluations"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Evaluations
                </Link>
              </li>
              <li>
                <Link
                  href="/methodology"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Testing Methodology
                </Link>
              </li>
            </ul>
          </div>

          <div className="space-y-3 md:col-span-3">
            <h2 className="text-xs font-semibold text-ink">
              Institutional & Compliance
            </h2>
            <ul className="space-y-2 text-sm text-ink-muted">
              <li>
                <Link
                  href="/about"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  About & Editorial Board
                </Link>
              </li>
              <li>
                <Link
                  href="/disclosure"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Affiliate & Ad Disclosure
                </Link>
              </li>
              <li>
                <Link
                  href="/privacy"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/contact"
                  className="transition-colors duration-150 hover:text-forest hover:underline hover:underline-offset-4"
                >
                  Contact & Corrections
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="space-y-3 pt-6 text-xs text-ink-muted">
          <p className="max-w-4xl leading-relaxed text-[11px] text-ink-muted/90">
            {PUBLICATION_META.name} is independently operated and reader-supported.
            If you register or subscribe through qualifying partner links on our
            site, we may earn an affiliate commission at no extra cost to you.
          </p>
          <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
            <p>
              © 2026–2027 {PUBLICATION_META.name}. All rights reserved.
            </p>
            <p className="font-mono tabular-nums">
              {PUBLICATION_META.issueLabel} · {PUBLICATION_META.editionPeriod}
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
