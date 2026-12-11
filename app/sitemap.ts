import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://f1r0s.github.io/IQtools';

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date('2026-12-11');
  const routes = [
    '/',
    '/evaluations/',
    '/benchmarks/',
    '/methodology/',
    '/about/',
    '/disclosure/',
    '/privacy/',
    '/contact/',
  ];

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified,
    changeFrequency:
      route === '/' || route === '/evaluations/' || route === '/benchmarks/'
        ? 'weekly'
        : 'monthly',
    priority:
      route === '/'
        ? 1.0
        : route === '/evaluations/' || route === '/benchmarks/'
          ? 0.9
          : 0.6,
  }));
}
