import type { MetadataRoute } from 'next';

export const dynamic = 'force-static';

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://f1r0s.github.io/IQtools';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/admin', '/adminpath'],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
