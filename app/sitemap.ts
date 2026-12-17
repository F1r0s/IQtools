import type { MetadataRoute } from 'next';
import { CATEGORY_HUBS, DEFAULT_EDITORIAL_POSTS } from '@/lib/posts-schema';

export const dynamic = 'force-static';

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://f1r0s.github.io/IQtools';

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date('2026-12-14');

  const coreRoutes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: now,
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${baseUrl}/evaluations`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
    },
    {
      url: `${baseUrl}/methodology`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.65,
    },
    {
      url: `${baseUrl}/disclosure`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/privacy`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
  ];

  const categoryRoutes: MetadataRoute.Sitemap = CATEGORY_HUBS.map((hub) => ({
    url: `${baseUrl}/category/${hub.slug}`,
    lastModified: now,
    changeFrequency: 'weekly',
    priority: 0.9,
  }));

  const articleRoutes: MetadataRoute.Sitemap = DEFAULT_EDITORIAL_POSTS.filter(
    (p) => p.status === 'published'
  ).map((post) => {
    const resolvedImage = post.imageUrl.startsWith('http')
      ? post.imageUrl
      : post.imageUrl.startsWith('/')
        ? `${baseUrl}${post.imageUrl}`
        : null;
    return {
      url: `${baseUrl}/blog/${post.slug}`,
      lastModified: now,
      changeFrequency: 'weekly',
      priority: 0.85,
      ...(resolvedImage ? { images: [resolvedImage] } : {}),
    };
  });

  return [...coreRoutes, ...categoryRoutes, ...articleRoutes];
}