import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import {
  getBenchmarks,
  getLeadEvaluation,
  getSiteConfig,
} from '@/lib/editorial-store';
import { getHomepageLayout } from '@/lib/homepage-layout-store';
import { DEFAULT_EDITORIAL_POSTS } from '@/lib/posts-schema';

export default function EditorialHero() {
  const blocks = getHomepageLayout();
  const lead = getLeadEvaluation();
  const benchmarks = getBenchmarks();
  const siteConfig = getSiteConfig();

  return (
    <DynamicHomepageRenderer
      blocks={blocks}
      lead={lead}
      benchmarks={benchmarks}
      siteConfig={siteConfig}
      posts={DEFAULT_EDITORIAL_POSTS}
    />
  );
}