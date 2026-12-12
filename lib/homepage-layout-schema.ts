import {
  CATEGORY_SHOWCASES,
  LATEST_BRIEFINGS,
  TOP_2027_PICKS,
  type BenchmarkRow,
  type EditorialCardItem,
} from '@/lib/editorial-data';

export type BlockLayoutTemplate =
  | 'editorial-hero'
  | 'featured-split'
  | 'three-column-grid'
  | 'benchmark-matrix'
  | 'newsletter-banner';

export type BlockTargetCategory =
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks'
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

export const LOCAL_LAYOUT_STORAGE_KEY = 'iqtools_homepage_layout_v1';

export const MAN_CITY_SKY_GRADIENT =
  'linear-gradient(135deg, #3898EC 0%, #6CABDD 54%, #8ECAF0 100%)';

export const CATEGORY_OPTIONS: BlockTargetCategory[] = [
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
  'Latest 2027 Guides',
  'All',
];

export const LAYOUT_PRESETS: {
  id: BlockLayoutTemplate;
  name: string;
  badge: string;
  description: string;
}[] = [
  {
    id: 'editorial-hero',
    name: 'Layout 1 — Editorial Hero Grid',
    badge: '3-Column',
    description:
      'Left recent guides list + center featured audit with image & stats + right Top 2027 Picks.',
  },
  {
    id: 'featured-split',
    name: 'Layout 2 — Featured + Stacked List',
    badge: '2-Column Split',
    description:
      'Large highlighted banner card on the left + 3 stacked compact article rows on the right.',
  },
  {
    id: 'three-column-grid',
    name: 'Layout 3 — 3-Column Card Grid',
    badge: '3 Cards',
    description:
      'Clean 3-column horizontal grid of equal-sized cards with badges and excerpts.',
  },
  {
    id: 'benchmark-matrix',
    name: 'Layout 4 — Benchmark Data Matrix',
    badge: '3×2 Matrix',
    description:
      'Minimalist bordered cards showing tool names, pricing/payouts, and live specs.',
  },
  {
    id: 'newsletter-banner',
    name: 'Bonus — Newsletter Dispatch Strip',
    badge: 'Banner',
    description:
      'Full-width email capture strip with topic badges and Liquid Glass subscribe button.',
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
  { name: 'trending_up', label: 'Growth' },
  { name: 'table_chart', label: 'Benchmarks' },
  { name: 'verified', label: 'Verified Audit' },
  { name: 'mail', label: 'Newsletter' },
  { name: 'rocket_launch', label: 'Launch' },
];

export const HEADER_BG_PRESETS: { label: string; value: string }[] = [
  { label: 'Man City Sky Gradient', value: MAN_CITY_SKY_GRADIENT },
  { label: 'Vibrant Sky (#3898EC)', value: '#3898EC' },
  { label: 'Soft Ice (#EAF5FC)', value: '#EAF5FC' },
  { label: 'Light Gray (#F4F8FB)', value: '#F4F8FB' },
  { label: 'Dark Slate (#0F172A)', value: '#0F172A' },
  { label: 'Transparent', value: 'transparent' },
];

export const STYLE_THEME_PRESETS: {
  name: string;
  styles: BlockStyleConfig;
}[] = [
  {
    name: 'Man City Sky',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    name: 'Crisp White',
    styles: {
      headerBg: '#FFFFFF',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    name: 'Soft Ice Blue',
    styles: {
      headerBg: '#EAF5FC',
      containerBg: '#F7FBFE',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    name: 'Dark Executive',
    styles: {
      headerBg: '#0F172A',
      containerBg: '#111827',
      titleColor: '#FFFFFF',
      bodyColor: '#CBD5E1',
      accentColor: '#6CABDD',
    },
  },
];

export const DEFAULT_HOMEPAGE_BLOCKS: HomepageBlock[] = [
  {
    id: 'block-hero',
    layout: 'editorial-hero',
    title: 'Latest 2027 Guides',
    subtitle: 'Primary-source AI workflow, web hosting, and CPA payout benchmarks.',
    category: 'Latest 2027 Guides',
    icon: 'auto_awesome',
    alignment: 'split',
    spacing: 'standard',
    visible: true,
    anchor: 'top',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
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
  {
    id: 'block-ai-automation',
    layout: 'featured-split',
    title: 'AI & Automation',
    subtitle:
      'Tested workflow engines, AI agents, and cost-per-run benchmarks for 2027 builders.',
    category: 'AI & Automation',
    icon: 'smart_toy',
    alignment: 'left',
    spacing: 'standard',
    visible: true,
    anchor: 'ai-automation',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-hosting-2027',
    layout: 'three-column-grid',
    title: 'Best Hosting in 2027',
    subtitle:
      'Independent uptime, Core Web Vitals, and real renewal-price audits for modern websites.',
    category: 'Best Hosting in 2027',
    icon: 'dns',
    alignment: 'left',
    spacing: 'standard',
    visible: true,
    anchor: 'hosting',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-make-money',
    layout: 'featured-split',
    title: 'Make Money & CPA Networks',
    subtitle:
      'Verified payout proofs, approval guides, and recurring affiliate strategies built for 2027.',
    category: 'Make Money & CPA Networks',
    icon: 'payments',
    alignment: 'left',
    spacing: 'standard',
    visible: true,
    anchor: 'make-money',
    styles: {
      headerBg: MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor: '#FFFFFF',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-benchmarks',
    layout: 'benchmark-matrix',
    title: '2027 Live Benchmark & Payout Snapshot',
    subtitle:
      'Verified pricing, hosting costs, and CPA network thresholds updated directly from the IQTools desk.',
    category: 'All',
    icon: 'table_chart',
    alignment: 'left',
    spacing: 'standard',
    visible: true,
    anchor: 'benchmarks-snapshot',
    styles: {
      headerBg: 'transparent',
      containerBg: '#FFFFFF',
      titleColor: '#0F172A',
      bodyColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
];

export function cloneDefaultBlocks(): HomepageBlock[] {
  return DEFAULT_HOMEPAGE_BLOCKS.map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
}

export function createNewHomepageBlock(
  layout: BlockLayoutTemplate = 'three-column-grid',
  category: BlockTargetCategory = 'AI & Automation'
): HomepageBlock {
  const suffix = Math.random().toString(36).slice(2, 7);
  const iconByCategory: Record<BlockTargetCategory, string> = {
    'AI & Automation': 'smart_toy',
    'Best Hosting in 2027': 'dns',
    'Make Money & CPA Networks': 'payments',
    'Latest 2027 Guides': 'auto_awesome',
    All: 'trending_up',
  };

  return {
    id: `block-${suffix}`,
    layout,
    title: category === 'All' ? 'Featured 2027 IQTools Picks' : category,
    subtitle: 'Customizable editorial block powered by the IQTools Page Builder.',
    category,
    icon: layout === 'newsletter-banner' ? 'mail' : iconByCategory[category],
    alignment: layout === 'newsletter-banner' ? 'center' : 'left',
    spacing: 'standard',
    visible: true,
    styles: {
      headerBg:
        layout === 'benchmark-matrix' ? 'transparent' : MAN_CITY_SKY_GRADIENT,
      containerBg: '#FFFFFF',
      titleColor:
        layout === 'benchmark-matrix' || layout === 'editorial-hero'
          ? '#0F172A'
          : '#FFFFFF',
      bodyColor: layout === 'newsletter-banner' ? '#F0F8FF' : '#475569',
      accentColor: '#1D5F8A',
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

  // 'All' — curated cross-category mix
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
  'editorial-hero',
  'featured-split',
  'three-column-grid',
  'benchmark-matrix',
  'newsletter-banner',
]);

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

    const layout = VALID_LAYOUTS.has(raw.layout as BlockLayoutTemplate)
      ? (raw.layout as BlockLayoutTemplate)
      : 'three-column-grid';

    const category = VALID_CATEGORIES.has(raw.category as BlockTargetCategory)
      ? (raw.category as BlockTargetCategory)
      : 'All';

    const alignment = VALID_ALIGNMENTS.has(raw.alignment as BlockAlignment)
      ? (raw.alignment as BlockAlignment)
      : 'left';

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
    const styles: BlockStyleConfig = {
      headerBg: isSafeCssColorOrGradient(rawStyles.headerBg)
        ? rawStyles.headerBg.trim()
        : MAN_CITY_SKY_GRADIENT,
      containerBg: isSafeCssColorOrGradient(rawStyles.containerBg)
        ? rawStyles.containerBg.trim()
        : '#FFFFFF',
      titleColor: isSafeCssColorOrGradient(rawStyles.titleColor)
        ? rawStyles.titleColor.trim()
        : '#FFFFFF',
      bodyColor: isSafeCssColorOrGradient(rawStyles.bodyColor)
        ? rawStyles.bodyColor.trim()
        : '#475569',
      accentColor: isSafeCssColorOrGradient(rawStyles.accentColor)
        ? rawStyles.accentColor.trim()
        : '#1D5F8A',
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

  return sanitized;
}