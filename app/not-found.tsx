import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="mx-auto max-w-[1200px] px-6 py-16 lg:py-24">
      <div className="max-w-xl space-y-5 border border-stone-rule bg-limestone/60 p-8">
        <div className="font-mono text-xs font-semibold tracking-wider text-forest">
          404 · PAGE NOT FOUND
        </div>
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-ink">
          Requested Index Entry Unavailable
        </h1>
        <p className="text-sm leading-relaxed text-ink-muted">
          The page you requested does not exist or has moved within the 2027 IQTools editorial archive.
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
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
    </section>
  );
}
