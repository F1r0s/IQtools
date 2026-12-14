import { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import BlogArticleClient from '@/components/BlogArticleClient';
import { PUBLICATION_META } from '@/lib/editorial-data';
import { DEFAULT_EDITORIAL_POSTS } from '@/lib/posts-schema';

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://f1r0s.github.io/IQtools';

export function generateStaticParams() {
  return DEFAULT_EDITORIAL_POSTS.filter((p) => p.status === 'published').map(
    (post) => ({ slug: post.slug })
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = DEFAULT_EDITORIAL_POSTS.find((p) => p.slug === slug);

  if (!post) {
    return { title: 'Article Not Found' };
  }

  const title = post.seoTitle?.trim() || post.title;
  const description = post.metaDescription?.trim() || post.excerpt;
  const canonicalUrl = `${siteUrl}/blog/${post.slug}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
    },
    openGraph: {
      type: 'article',
      url: canonicalUrl,
      siteName: PUBLICATION_META.name,
      title,
      description,
      images: post.imageUrl ? [{ url: post.imageUrl }] : undefined,
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = DEFAULT_EDITORIAL_POSTS.find((p) => p.slug === slug);

  if (!post) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1160px] px-6 py-16 text-sm text-ink-muted">
          Loading article...
        </div>
      }
    >
      <BlogArticleClient slugOverride={post.slug} initialPost={post} />
    </Suspense>
  );
}
