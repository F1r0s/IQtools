import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight } from 'lucide-react';
import MaterialIcon from '@/components/MaterialIcon';
import { PUBLICATION_META } from '@/lib/editorial-data';
import {
  CATEGORY_HUBS,
  DEFAULT_EDITORIAL_POSTS,
  filterPostsByCategory,
  getArticleHref,
  getCategoryHubBySlug,
} from '@/lib/posts-schema';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://iqtools.com';

export function generateStaticParams() {
  return CATEGORY_HUBS.map((hub) => ({ slug: hub.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const hub = getCategoryHubBySlug(slug);

  if (!hub) {
    return { title: 'Category Not Found' };
  }

  const canonicalUrl = `${siteUrl}/category/${hub.slug}`;

  return {
    title: hub.title,
    description: hub.description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'website',
      url: canonicalUrl,
      siteName: PUBLICATION_META.name,
      title: hub.title,
      description: hub.description,
    },
  };
}

export default async function CategoryHubPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const hub = getCategoryHubBySlug(slug);

  if (!hub) {
    notFound();
  }

  const posts = filterPostsByCategory(DEFAULT_EDITORIAL_POSTS, hub.category);
  const canonicalUrl = `${siteUrl}/category/${hub.slug}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'CollectionPage',
        name: hub.title,
        description: hub.description,
        url: canonicalUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: 'Home',
            item: siteUrl,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: hub.category,
            item: canonicalUrl,
          },
        ],
      },
    ],
  };

  return (
    <section className="mx-auto max-w-[1200px] px-6 py-10 lg:py-12">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(schema).replace(/</g, '\\u003c'),
        }}
      />

      {/* Breadcrumbs */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex items-center gap-1.5 text-xs text-ink-muted"
      >
        <Link href="/" className="font-semibold text-ink hover:text-forest">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
        <span className="font-semibold text-forest">{hub.category}</span>
      </nav>

      {/* Topic Hub Header */}
      <header className="mb-8 border-b border-stone-rule pb-8">
        <div className="flex items-start gap-3">
          <div className="mt-1 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-sky-soft text-forest">
            <MaterialIcon name={hub.icon} size={22} />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {hub.title}
            </h1>
            <p className="max-w-3xl text-base leading-relaxed text-ink-muted">
              {hub.description}
            </p>
          </div>
        </div>

        {/* Topic Cluster Cross-Links */}
        <div className="mt-6 flex flex-wrap gap-2">
          {CATEGORY_HUBS.map((item) => {
            const active = item.slug === hub.slug;
            return (
              <Link
                key={item.slug}
                href={`/category/${item.slug}`}
                className={`inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-forest bg-forest text-white'
                    : 'border-stone-rule bg-white text-ink-muted hover:border-sky-border hover:text-forest'
                }`}
              >
                <MaterialIcon name={item.icon} size={14} />
                <span>{item.category}</span>
              </Link>
            );
          })}
        </div>
      </header>

      {/* Articles Grid (Stable Photos + Clickable SEO Titles) */}
      <div className="grid grid-cols-1 gap-7 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <article
            key={post.id}
            className="flex flex-col overflow-hidden border border-stone-rule bg-white transition-colors hover:border-sky-jersey"
          >
            <div className="aspect-[16/10] w-full overflow-hidden bg-sky-soft">
              <img
                src={post.imageUrl}
                alt={post.title}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex flex-1 flex-col justify-between space-y-3 p-5">
              <div className="space-y-2">
                <div className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-forest">
                  <MaterialIcon name={hub.icon} size={13} />
                  <span>{post.tag}</span>
                </div>
                <h2 className="text-lg font-bold leading-snug text-ink">
                  <Link
                    href={getArticleHref(post)}
                    className="hover:text-forest hover:underline hover:underline-offset-4"
                  >
                    {post.title}
                  </Link>
                </h2>
                <p className="text-xs leading-relaxed text-ink-muted">
                  {post.excerpt}
                </p>
              </div>

              <div className="flex items-center justify-between border-t border-stone-rule pt-3 text-[11px] text-ink-muted">
                <span>{post.author}</span>
                <span className="font-mono">{post.readTime}</span>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}