import DynamicHomepageRenderer from '@/components/DynamicHomepageRenderer';
import { LATEST_BRIEFINGS, TOP_2027_PICKS } from '@/lib/editorial-data';
import {
  getBenchmarks,
  getLeadEvaluation,
  getSiteConfig,
} from '@/lib/editorial-store';
import { getHomepageLayout } from '@/lib/homepage-layout-store';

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
      latestBriefings={LATEST_BRIEFINGS}
      topPicks={TOP_2027_PICKS}
    />
  );
}