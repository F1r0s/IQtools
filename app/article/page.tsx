import { Suspense } from 'react';
import type { Metadata } from 'next';
import BlogArticleClient from '@/components/BlogArticleClient';

export const metadata: Metadata = {
  title: 'Article',
  description:
    'In-depth 2027 IQTools guide, billing audit, and monetization breakdown.',
};

export default function ArticlePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1160px] px-6 py-16 text-sm text-ink-muted">
          Loading article...
        </div>
      }
    >
      <BlogArticleClient />
    </Suspense>
  );
}