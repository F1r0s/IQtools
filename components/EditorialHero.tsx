import HomepageMotionSections from '@/components/HomepageMotionSections';
import {
  CATEGORY_SHOWCASES,
  LATEST_BRIEFINGS,
  TOP_2027_PICKS,
} from '@/lib/editorial-data';
import {
  getBenchmarks,
  getLeadEvaluation,
  getSiteConfig,
} from '@/lib/editorial-store';

export default function EditorialHero() {
  const lead = getLeadEvaluation();
  const benchmarks = getBenchmarks();
  const siteConfig = getSiteConfig();

  return (
    <HomepageMotionSections
      lead={lead}
      benchmarks={benchmarks}
      siteConfig={siteConfig}
      latestBriefings={LATEST_BRIEFINGS}
      topPicks={TOP_2027_PICKS}
      categoryShowcases={CATEGORY_SHOWCASES}
    />
  );
}