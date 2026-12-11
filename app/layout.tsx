import type { Metadata } from 'next';
import {
  IBM_Plex_Mono,
  IBM_Plex_Sans,
  Source_Serif_4,
} from 'next/font/google';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import './globals.css';

const sourceSerif = Source_Serif_4({
  subsets: ['latin'],
  weight: ['400', '600', '700'],
  style: ['normal', 'italic'],
  variable: '--font-source-serif',
  display: 'swap',
});

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-ibm-plex-sans',
  display: 'swap',
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-ibm-plex-mono',
  display: 'swap',
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  process.env.APP_URL ||
  'https://f1r0s.github.io/IQtools';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'IQTools — 2027 AI Automation, Web Hosting & CPA Benchmarks',
    template: '%s | IQTools',
  },
  description:
    'Independent 2027 reviews, pricing audits, and monetization guides for AI automation, web hosting, and CPA networks.',
  alternates: {
    canonical: siteUrl,
  },
  openGraph: {
    type: 'website',
    siteName: 'IQTools',
    url: siteUrl,
    title: 'IQTools — 2027 AI Automation, Web Hosting & CPA Benchmarks',
    description:
      'Independent 2027 reviews, pricing audits, and monetization guides for AI automation, web hosting, and CPA networks.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'IQTools — 2027 AI Automation, Web Hosting & CPA Benchmarks',
    description:
      'Independent 2027 reviews, pricing audits, and monetization guides for AI automation, web hosting, and CPA networks.',
  },
};

const structuredData = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Organization',
      name: 'IQTools',
      url: siteUrl,
      description:
        'Independent 2027 reviews, pricing audits, and monetization guides for AI automation, web hosting, and CPA networks.',
    },
    {
      '@type': 'WebSite',
      name: 'IQTools',
      url: siteUrl,
      publisher: {
        '@type': 'Organization',
        name: 'IQTools',
      },
    },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${sourceSerif.variable} ${ibmPlexSans.variable} ${ibmPlexMono.variable}`}
    >
      <body
        suppressHydrationWarning
        className="flex min-h-screen flex-col bg-ivory font-sans text-ink"
      >
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
        <SiteHeader />
        <main className="flex-1">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
