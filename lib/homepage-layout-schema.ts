import {
  CATEGORY_SHOWCASES,
  LATEST_BRIEFINGS,
  TOP_2027_PICKS,
  type BenchmarkRow,
  type EditorialCardItem,
} from '@/lib/editorial-data';

export type BlockLayoutTemplate =
  | 'top-stories-hero'
  | 'trending-strip'
  | 'featured-series'
  | 'mission-split'
  | 'deals-strip'
  | 'category-spotlight'
  | 'three-column-grid'
  | 'bento-grid'
  | 'sidebar-feed'
  | 'three-column-grid'
    | 'bento-grid'
    | 'sidebar-feed'
    | 'compact-list'
    | 'benchmark-matrix'
    | 'newsletter-banner';

export type BlockTargetCategory =
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks'
  | 'SaaS & Tech Reviews'
  | 'Digital Marketing & SEO'
  | 'Finance & Side Hustles'
  | 'Guides & How-Tos'
  | 'News & Trends'
  | 'Latest 2027 Guides'
  | 'All';
  | 'Digital Marketing & SEO'
  | 'Finance & Side Hustles'
  | 'Guides & How-Tos'
  | 'News & Trends'
  | 'Latest 2027 Guides'
  | 'All';

export type BlockAlignment = 'left' | 'center' | 'split';
export type BlockSpacing = 'compact' | 'standard' | 'spacious';

export interface BlockStyleConfig {
  headerBg: string;
  containerBg: string;
  titleColor: string;
  bodyColor: string;
  accentColor: string;
}

export interface HomepageBlock {
  id: string;
  layout: BlockLayoutTemplate;
  title: string;
  subtitle: string;
  category: BlockTargetCategory;
  icon: string;
  alignment: BlockAlignment;
  spacing: BlockSpacing;
  visible: boolean;
  anchor?: string;
  styles: BlockStyleConfig;
}

export const LOCAL_LAYOUT_STORAGE_KEY = 'iqtools_homepage_layout_v2';

export const MAN_CITY_SKY_GRADIENT =
  'linear-gradient(135deg, #3898EC 0%, #6CABDD 54%, #8ECAF0 100%)';

export const CATEGORY_OPTIONS: BlockTargetCategory[] = [
  'All',
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
  'SaaS & Tech Reviews',
  'Digital Marketing & SEO',
  'Finance & Side Hustles',
  'Guides & How-Tos',
  'News & Trends',
  'Latest 2027 Guides',
];
  'Digital Marketing & SEO',
  'Finance & Side Hustles',
  'Guides & How-Tos',
  'News & Trends',
  'Latest 2027 Guides',
];
  'Digital Marketing & SEO',
  'Finance & Side Hustles',
  'Guides & How-Tos',
  'News & Trends',
  'Latest 2027 Guides',
];

export const LAYOUT_PRESETS: {
  id: BlockLayoutTemplate;
  name: string;
  badge: string;
  description: string;
}[] = [
  {
    id: 'top-stories-hero',
    name: 'Top Stories + Latest Sidebar',
    badge: 'Hero Grid',
    description:
      'Lifehacker-style 1 large hero + 2 medium cards on the left, paired with a clean LATEST thumbnail feed on the right.',
  },
  {
    id: 'trending-strip',
    name: 'Trending Now Strip',
    badge: '5-Col Row',
    description:
      'Crisp 5-column horizontal strip of trending articles with thumbnails, tags, and authors.',
  },
  {
    id: 'featured-series',
    name: 'Featured Series Showcase',
    badge: '2+3 Grid',
    description:
      'Wide lead story + companion card on top, followed by 3 equal featured cards underneath.',
  },
  {
    id: 'mission-split',
    name: 'Mission & Editorial Trust Box',
    badge: 'E-E-A-T Box',
    description:
      'Clean bordered 2-column Our Mission & Our Team box for AdSense & affiliate authority.',
  },
  {
    id: 'category-spotlight',
    name: 'Category Spotlight Split',
    badge: '1 Big + 4 Rows',
    description:
      'Lifehacker-style big featured story on the left + 4 compact thumbnail-left stories on the right.',
  },
  {
    id: 'deals-strip',
    name: 'Deals & Top 2027 Offers',
    badge: 'Deals Grid',
    description:
      'Lifehacker-style affiliate deals & CPA offers strip with discount/payout badges and sponsored CTA buttons.',
  },
  {
    id: 'sidebar-feed',
    name: 'Tabbed Feed + Sticky Sidebar',
    badge: '8+4 Sidebar',
    description:
      'Interactive category tabs on the left 8 columns paired with a sticky Top Picks & Quick Brief sidebar on the right.',
  },
  {
    id: 'bento-grid',
    name: 'Bento Magazine Grid',
    badge: 'Bento 2+2',
    description:
      'Tall spotlight card on the left with 1 wide card and 2 crisp tiles on the right—modern, tight, and balanced.',
  },
  {
    id: 'compact-list',
    name: 'Compact 2-Column List',
    badge: '2-Col Rows',
    description:
      'Clean 2×2 horizontal thumbnail rows for fast scanning without bloating page height.',
  },
  {
    id: 'sidebar-feed',
    name: 'Tabbed Feed + Sticky Sidebar',
    badge: '8+4 Sidebar',
    description:
      'Interactive category tabs on the left 8 columns paired with a sticky Top Picks & Quick Brief sidebar on the right.',
  },
  {
    id: 'bento-grid',
    name: 'Bento Magazine Grid',
    badge: 'Bento 2+2',
    description:
      'Tall spotlight card on the left with 1 wide card and 2 crisp tiles on the right—modern, tight, and balanced.',
  },
  {
    id: 'compact-list',
    name: 'Compact 2-Column List',
    badge: '2-Col Rows',
    description:
      'Clean 2×2 horizontal thumbnail rows for fast scanning without bloating page height.',
  },
  {
    id: 'three-column-grid',
    name: '3-Column Card Grid',
    badge: '3 Cards',
    description:
      'Clean 3-column horizontal grid of equal-sized cards with images, tags, and excerpts.',
  },
  {
    id: 'newsletter-banner',
    name: 'Newsletter Dispatch Strip',
    badge: 'Sky Banner',
    description:
      'Full-width Man City sky-blue newsletter signup strip with topic badges and Liquid Glass button.',
  },
];

export const GOOGLE_ICON_OPTIONS: { name: string; label: string }[] = [
  { name: 'smart_toy', label: 'Robot (AI)' },
  { name: 'payments', label: 'Money (CPA)' },
  { name: 'monetization_on', label: 'Coin / Revenue' },
  { name: 'dns', label: 'Hosting Server' },
  { name: 'cloud', label: 'Cloud Stack' },
  { name: 'auto_awesome', label: 'AI Spark' },
  { name: 'bolt', label: 'Automation' },
  { name: 'trending_up', label: 'Trending' },
  { name: 'table_chart', label: 'Benchmarks' },
  { name: 'verified', label: 'Verified Audit' },
  { name: 'mail', label: 'Newsletter' },
  { name: 'rocket_launch', label: 'Launch' },
];

export const HEADER_BG_PRESETS: { label: string; value: string }[] = [
  { label: 'Clean Hairline (Transparent)', value: 'transparent' },
  { label: 'Man City Sky Gradient', value: MAN_CITY_SKY_GRADIENT },
  { label: 'Vibrant Sky (#3898EC)', value: '#3898EC' },
  { label: 'Soft Ice (#EAF5FC)', value: '#EAF5FC' },
  { label: 'Dark Slate (#0F172A)', value: '#0F172A' },
];

export const STYLE_THEME_PRESETS: {
  name: string;
  styles: BlockStyleConfig;
}[] = [
  {
    name: 'Lifehacker Sky',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    name: 'Man City Banner',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    name: 'Soft Ice Tint',
    styles: {
      headerBg: 'transparent',
      containerBg: '#F4F9FD',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    name: 'Dark Executive',
    styles: {
      headerBg: '#0F172A',
      containerBg: '#0F172A',
      titleColor: '#FFFFFF',
      bodyColor: '#CBD5E1',
      accentColor: '#6CABDD',
    },
  },
];

export const DEFAULT_HOMEPAGE_BLOCKS: HomepageBlock[] = [
  {
    id: 'block-top-stories',
    layout: 'top-stories-hero',
    title: 'Top Stories',
    subtitle: 'Latest',
    category: 'Latest 2027 Guides',
    icon: 'auto_awesome',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'top',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-trending',
    layout: 'trending-strip',
    title: 'Trending Now',
    subtitle: 'Most-read 2027 AI, hosting, and monetization guides this week.',
    category: 'All',
    icon: 'trending_up',
    alignment: 'split',
    spacing: 'compact',
    visible: true,
    anchor: 'trending',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-featured-series',
    layout: 'featured-series',
    title: 'Featured: The 2027 AI & Monetization Playbook',
    subtitle: 'Hand-picked guides to automate workflows and scale affiliate revenue.',
    category: 'All',
    icon: 'rocket_launch',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'featured',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-mission',
    layout: 'mission-split',
    title: 'Our Mission',
    subtitle: 'Our Editorial Desk',
    category: 'All',
    icon: 'verified',
    alignment: 'left',
    spacing: 'compact',
    visible: true,
    anchor: 'mission',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-deals',
    layout: 'deals-strip',
    title: 'Deals & Top 2027 Offers',
    subtitle: 'Verified hosting promos, AI tool savings, and weekly-paying CPA networks.',
    category: 'All',
    icon: 'local_offer',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'deals',
    styles: {
      headerBg: 'transparent',
      containerBg: '#F7FBFE',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-ai-automation',
    layout: 'category-spotlight',
    title: 'AI & Automation',
    subtitle: 'Tested workflow engines, AI agents, and cost-per-run benchmarks.',
    category: 'AI & Automation',
    icon: 'smart_toy',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'ai-automation',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-hosting-2027',
    layout: 'category-spotlight',
    title: 'Best Hosting in 2027',
    subtitle: 'Independent TTFB tests, uptime audits, and real renewal pricing.',
    category: 'Best Hosting in 2027',
    icon: 'dns',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'hosting',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-make-money',
    layout: 'category-spotlight',
    title: 'Make Money & CPA Networks',
    subtitle: 'Verified weekly payout proofs, approval tips, and high-RPM stacks.',
    category: 'Make Money & CPA Networks',
    icon: 'payments',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'make-money',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'block-newsletter',
    layout: 'newsletter-banner',
    title: 'Get the 2027 IQTools Brief every week',
    subtitle:
      'Fresh AI automation blueprints, real web hosting speed tests, and verified CPA payout reports—zero fluff.',
    category: 'All',
    icon: 'mail',
    alignment: 'center',
    spacing: 'standard',
    visible: true,
    anchor: 'newsletter',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#F0F8FF',
      accentColor: '#3898EC',
    },
  },
];

export interface HomepageRecipe {
  id: 'compact-sidebar' | 'bento-magazine' | 'creator-grid' | 'full-broadsheet';
  name: string;
  badge: string;
  description: string;
  blocks: HomepageBlock[];
}

export const HOMEPAGE_RECIPES: HomepageRecipe[] = [
  {
    id: 'compact-sidebar',
    name: 'Sticky Sidebar + Blog Feed',
    badge: 'Authority Blog',
    description:
      'Starts right away with interactive Category Tabs + Article Feed on the left and a Sticky Top Picks Sidebar on the right.',
    blocks: [
      {
        id: 'block-sidebar-feed',
        layout: 'sidebar-feed',
        title: 'Latest Guides & Reviews',
        subtitle: 'Top Picks',
        category: 'All',
        icon: 'view_sidebar',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'top',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-deals',
        layout: 'deals-strip',
        title: 'Deals & Top Offers',
        subtitle: 'Verified hosting promos, AI tool savings, and weekly CPA picks.',
        category: 'All',
        icon: 'local_offer',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'deals',
        styles: {
          headerBg: 'transparent',
          containerBg: '#F7FBFE',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-newsletter',
        layout: 'newsletter-banner',
        title: 'Get the IQTools Brief every week',
        subtitle:
          'Fresh AI automation blueprints, real hosting speed tests, and verified CPA payout reports.',
        category: 'All',
        icon: 'mail',
        alignment: 'center',
        spacing: 'standard',
        visible: true,
        anchor: 'newsletter',
        styles: {
          headerBg: MAN_CITY_SKY_GRADIENT,
          containerBg: '#FFFFFF',
          titleColor: '#FFFFFF',
          bodyColor: '#F0F8FF',
          accentColor: '#3898EC',
        },
      },
    ],
  },
  {
    id: 'bento-magazine',
    name: 'Modern Bento Magazine',
    badge: 'Visual Bento',
    description:
      'Starts immediately with an Asymmetric Bento 2+2 Grid + Compact 2-Column List + Mission Trust Box.',
    blocks: [
      {
        id: 'block-bento-top',
        layout: 'bento-grid',
        title: 'Featured Guides',
        subtitle: 'Top AI, Hosting & CPA stories.',
        category: 'All',
        icon: 'auto_awesome',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'top',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-compact-hosting',
        layout: 'compact-list',
        title: 'Best Hosting & Cloud',
        subtitle: 'Speed tests, Core Web Vitals, and transparent renewal audits.',
        category: 'Best Hosting in 2027',
        icon: 'dns',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'hosting',
        styles: {
          headerBg: 'transparent',
          containerBg: '#F7FBFE',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-bento-cpa',
        layout: 'bento-grid',
        title: 'Make Money & CPA Networks',
        subtitle: 'Weekly payout audits and recurring affiliate guides.',
        category: 'Make Money & CPA Networks',
        icon: 'payments',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'make-money',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-mission',
        layout: 'mission-split',
        title: 'Our Mission',
        subtitle: 'Our Editorial Desk',
        category: 'All',
        icon: 'verified',
        alignment: 'left',
        spacing: 'compact',
        visible: true,
        anchor: 'mission',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-newsletter',
        layout: 'newsletter-banner',
        title: 'Get the IQTools Brief every week',
        subtitle:
          'Fresh AI automation blueprints, real hosting speed tests, and verified CPA payout reports.',
        category: 'All',
        icon: 'mail',
        alignment: 'center',
        spacing: 'standard',
        visible: true,
        anchor: 'newsletter',
        styles: {
          headerBg: MAN_CITY_SKY_GRADIENT,
          containerBg: '#FFFFFF',
          titleColor: '#FFFFFF',
          bodyColor: '#F0F8FF',
          accentColor: '#3898EC',
        },
      },
    ],
  },
  {
    id: 'creator-grid',
    name: 'Minimalist 3-Column Grid',
    badge: 'Clean Grid',
    description:
      'Clean 3-Column Card Grid right at the top for fast visual scanning, paired with Deals & Newsletter.',
    blocks: [
      {
        id: 'block-grid-top',
        layout: 'three-column-grid',
        title: 'Featured Articles',
        subtitle: 'Hand-picked guides across AI, Hosting & CPA.',
        category: 'All',
        icon: 'auto_awesome',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'top',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-compact-all',
        layout: 'compact-list',
        title: 'More Guides',
        subtitle: 'Quick reads and tool breakdowns.',
        category: 'AI & Automation',
        icon: 'smart_toy',
        alignment: 'split',
        spacing: 'compact',
        visible: true,
        anchor: 'more-guides',
        styles: {
          headerBg: 'transparent',
          containerBg: '#FFFFFF',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-deals',
        layout: 'deals-strip',
        title: 'Deals & Top Offers',
        subtitle: 'Verified hosting promos, AI tool savings, and weekly CPA picks.',
        category: 'All',
        icon: 'local_offer',
        alignment: 'split',
        spacing: 'standard',
        visible: true,
        anchor: 'deals',
        styles: {
          headerBg: 'transparent',
          containerBg: '#F7FBFE',
          titleColor: '#0F172A',
          bodyColor: '#475569',
          accentColor: '#3898EC',
        },
      },
      {
        id: 'block-newsletter',
        layout: 'newsletter-banner',
        title: 'Get the IQTools Brief every week',
        subtitle:
          'Fresh AI automation blueprints, real hosting speed tests, and verified CPA payout reports.',
        category: 'All',
        icon: 'mail',
        alignment: 'center',
        spacing: 'standard',
        visible: true,
        anchor: 'newsletter',
        styles: {
          headerBg: MAN_CITY_SKY_GRADIENT,
          containerBg: '#FFFFFF',
          titleColor: '#FFFFFF',
          bodyColor: '#F0F8FF',
          accentColor: '#3898EC',
        },
      },
    ],
  },
  {
    id: 'full-broadsheet',
    name: 'Full Editorial Broadsheet',
    badge: 'Lifehacker Style',
    description:
      'Complete multi-section magazine layout showcasing Top Stories, Trending Now, Featured Series, Deals & Spotlights.',
    blocks: cloneDefaultBlocks(),
  },
];

export function cloneRecipeBlocks(
  recipeId: HomepageRecipe['id']
): HomepageBlock[] {
  const found =
    HOMEPAGE_RECIPES.find((r) => r.id === recipeId) ?? HOMEPAGE_RECIPES[0];
  return found.blocks.map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
}

export function cloneDefaultBlocks(): HomepageBlock[] {
  return DEFAULT_HOMEPAGE_BLOCKS.map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
}

export function createNewHomepageBlock(
  layout: BlockLayoutTemplate = 'category-spotlight',
  category: BlockTargetCategory = 'AI & Automation'
): HomepageBlock {
  const suffix = Math.random().toString(36).slice(2, 7);
  const iconByCategory: Record<BlockTargetCategory, string> = {
      'AI & Automation': 'smart_toy',
      'Best Hosting in 2027': 'dns',
      'Make Money & CPA Networks': 'payments',
      'SaaS & Tech Reviews': 'reviews',
      'Digital Marketing & SEO': 'campaign',
      'Finance & Side Hustles': 'account_balance_wallet',
      'Guides & How-Tos': 'auto_awesome',
      'News & Trends': 'newspaper',
      'Latest 2027 Guides': 'auto_awesome',
      All: 'trending_up',
    };
    'Digital Marketing & SEO': 'campaign',
    'Finance & Side Hustles': 'account_balance_wallet',
    'Guides & How-Tos': 'auto_awesome',
    'News & Trends': 'newspaper',
    'Latest 2027 Guides': 'auto_awesome',
    All: 'trending_up',
  };

  const isNewsletter = layout === 'newsletter-banner';

  return {
    id: `block-${suffix}`,
    layout,
    title:
      layout === 'mission-split'
        ? 'Our Mission'
        : category === 'All'
          ? 'Featured 2027 Picks'
          : category,
    subtitle:
      layout === 'mission-split'
        ? 'Our Team'
        : 'Organized editorial block customizable from the IQTools WordPress Admin.',
    category,
    icon: isNewsletter ? 'mail' : iconByCategory[category],
    alignment: isNewsletter ? 'center' : 'split',
    spacing: 'standard',
    visible: true,
    styles: {
      headerBg: isNewsletter ? MAN_CITY_SKY_GRADIENT : 'transparent',
      containerBg: '#FFFFFF',
      titleColor: isNewsletter ? '#FFFFFF' : '#0F172A',
      bodyColor: isNewsletter ? '#F0F8FF' : '#475569',
      accentColor: '#3898EC',
    },
  };
}

export function resolveCategoryCards(category: BlockTargetCategory): {
  lead: EditorialCardItem;
  items: EditorialCardItem[];
} {
  if (category === 'AI & Automation') {
    const found = CATEGORY_SHOWCASES.find((s) => s.id === 'ai-automation');
    if (found) return { lead: found.lead, items: found.items };
  }
  if (category === 'Best Hosting in 2027') {
    const found = CATEGORY_SHOWCASES.find((s) => s.id === 'hosting-2027');
    if (found) return { lead: found.lead, items: found.items };
  }
  if (category === 'Make Money & CPA Networks') {
    const found = CATEGORY_SHOWCASES.find((s) => s.id === 'make-money-cpa');
    if (found) return { lead: found.lead, items: found.items };
  }
  if (category === 'Latest 2027 Guides') {
    return {
      lead: LATEST_BRIEFINGS[0],
      items: LATEST_BRIEFINGS.slice(1),
    };
  }
  const allLeads = CATEGORY_SHOWCASES.map((s) => s.lead);
  return {
    lead: allLeads[0] ?? LATEST_BRIEFINGS[0],
    items: [
      allLeads[1] ?? TOP_2027_PICKS[1],
      allLeads[2] ?? TOP_2027_PICKS[2],
      LATEST_BRIEFINGS[0],
    ],
  };
}

export function resolveCategoryBenchmarks(
  category: BlockTargetCategory,
  benchmarks: BenchmarkRow[]
): BenchmarkRow[] {
  if (category === 'All' || category === 'Latest 2027 Guides') {
    return benchmarks;
  }
  if (category === 'AI & Automation') {
    const matches = benchmarks.filter(
      (b) =>
        b.category.toLowerCase().includes('workflow') ||
        b.category.toLowerCase().includes('ai') ||
        b.category.toLowerCase().includes('automation')
    );
    return matches.length > 0 ? matches : benchmarks;
  }
  if (category === 'Best Hosting in 2027') {
    const matches = benchmarks.filter((b) =>
      b.category.toLowerCase().includes('host')
    );
    return matches.length > 0 ? matches : benchmarks;
  }
  if (category === 'Make Money & CPA Networks') {
    const matches = benchmarks.filter(
      (b) =>
        b.category.toLowerCase().includes('cpa') ||
        b.category.toLowerCase().includes('money') ||
        b.category.toLowerCase().includes('crm') ||
        b.category.toLowerCase().includes('seo')
    );
    return matches.length > 0 ? matches : benchmarks;
  }
  return benchmarks;
}

const VALID_LAYOUTS = new Set<BlockLayoutTemplate>([
  'top-stories-hero',
  'trending-strip',
  'featured-series',
  'mission-split',
  'deals-strip',
  'category-spotlight',
  'three-column-grid',
  'bento-grid',
  'sidebar-feed',
  'compact-list',
  'benchmark-matrix',
  'newsletter-banner',
]);

const LEGACY_LAYOUT_MAP: Record<string, BlockLayoutTemplate> = {
  'editorial-hero': 'top-stories-hero',
  'featured-split': 'category-spotlight',
};

const VALID_CATEGORIES = new Set<BlockTargetCategory>(CATEGORY_OPTIONS);
const VALID_ALIGNMENTS = new Set<BlockAlignment>(['left', 'center', 'split']);
const VALID_SPACINGS = new Set<BlockSpacing>(['compact', 'standard', 'spacious']);

function isSafeCssColorOrGradient(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 160) return false;
  if (trimmed === 'transparent') return true;
  if (/^#[0-9a-fA-F]{3,8}$/.test(trimmed)) return true;
  if (/^rgba?\([0-9.,%\s]+\)$/.test(trimmed)) return true;
  if (/^linear-gradient\([0-9a-zA-Z#%,.\s()-]+\)$/.test(trimmed)) return true;
  return false;
}

export function sanitizeHomepageBlocks(input: unknown): HomepageBlock[] | null {
  if (!Array.isArray(input) || input.length === 0 || input.length > 24) {
    return null;
  }

  const sanitized: HomepageBlock[] = [];
  const seenIds = new Set<string>();

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<HomepageBlock> | null;
    if (!raw || typeof raw !== 'object') return null;

    const rawLayoutStr = typeof raw.layout === 'string' ? raw.layout : '';
    const mappedLayout = LEGACY_LAYOUT_MAP[rawLayoutStr] ?? rawLayoutStr;
    if (mappedLayout === 'benchmark-matrix' || raw.id === 'block-benchmarks') {
      continue;
    }
    const layout = VALID_LAYOUTS.has(mappedLayout as BlockLayoutTemplate)
      ? (mappedLayout as BlockLayoutTemplate)
      : 'category-spotlight';

    const category = VALID_CATEGORIES.has(raw.category as BlockTargetCategory)
      ? (raw.category as BlockTargetCategory)
      : 'All';

    const alignment = VALID_ALIGNMENTS.has(raw.alignment as BlockAlignment)
      ? (raw.alignment as BlockAlignment)
      : 'split';

    const spacing = VALID_SPACINGS.has(raw.spacing as BlockSpacing)
      ? (raw.spacing as BlockSpacing)
      : 'standard';

    const rawId =
      typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{2,48}$/.test(raw.id.trim())
        ? raw.id.trim()
        : `block-${i + 1}`;
    const id = seenIds.has(rawId) ? `${rawId}-${i}` : rawId;
    seenIds.add(id);

    const title =
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 120)
        : 'Untitled Section';

    const subtitle =
      typeof raw.subtitle === 'string'
        ? raw.subtitle.trim().slice(0, 260)
        : '';

    const icon =
      typeof raw.icon === 'string' && /^[a-z0-9_]{2,32}$/.test(raw.icon.trim())
        ? raw.icon.trim()
        : 'auto_awesome';

    const anchor =
      typeof raw.anchor === 'string' &&
      /^[a-z0-9-]{2,40}$/.test(raw.anchor.trim())
        ? raw.anchor.trim()
        : undefined;

    const rawStyles = (raw.styles ?? {}) as Partial<BlockStyleConfig>;
    const headerBg = isSafeCssColorOrGradient(rawStyles.headerBg)
      ? rawStyles.headerBg.trim()
      : 'transparent';
    const containerBg = isSafeCssColorOrGradient(rawStyles.containerBg)
      ? rawStyles.containerBg.trim()
      : '#FFFFFF';
    let titleColor = isSafeCssColorOrGradient(rawStyles.titleColor)
      ? rawStyles.titleColor.trim()
      : '#0F172A';

    // Prevent invisible white text on light transparent headers
    if (
      headerBg === 'transparent' &&
      layout !== 'newsletter-banner' &&
      /^#(fff|ffffff)$/i.test(titleColor) &&
      containerBg.toLowerCase() !== '#0f172a' &&
      containerBg.toLowerCase() !== '#111827'
    ) {
      titleColor = '#0F172A';
    }

    const styles: BlockStyleConfig = {
      headerBg,
      containerBg,
      titleColor,
      bodyColor: isSafeCssColorOrGradient(rawStyles.bodyColor)
        ? rawStyles.bodyColor.trim()
        : '#475569',
      accentColor: isSafeCssColorOrGradient(rawStyles.accentColor)
        ? rawStyles.accentColor.trim()
        : '#3898EC',
    };

    sanitized.push({
      id,
      layout,
      title,
      subtitle,
      category,
      icon,
      alignment,
      spacing,
      visible: raw.visible !== false,
      anchor,
      styles,
    });
  }

  return sanitized.length > 0 ? sanitized : null;
}
