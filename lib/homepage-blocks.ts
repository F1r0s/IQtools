export type BlockLayoutType =
  | 'editorial-hero'
  | 'featured-split'
  | 'three-col-cards'
  | 'benchmark-matrix';

export type BlockCategorySource =
  | 'All'
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks'
  | 'Latest 2027 Guides';

export type BlockAlignment = 'left' | 'center' | 'split';
export type BlockPaddingSize = 'compact' | 'normal' | 'spacious';
export type BlockTitleSize = 'sm' | 'md' | 'lg';

export type BlockIconName =
  | 'smart_toy'
  | 'payments'
  | 'monetization_on'
  | 'dns'
  | 'monitoring'
  | 'auto_awesome'
  | 'bolt'
  | 'hub'
  | 'rocket_launch'
  | 'verified';

export interface BlockStyleConfig {
  headerBgMode: 'sky-gradient' | 'solid' | 'transparent';
  headerBgColor: string;
  headerBgGradientEnd: string;
  headerTextColor: string;
  containerBgColor: string;
  titleColor: string;
  bodyTextColor: string;
  accentColor: string;
}

export interface HomepageBlockConfig {
  id: string;
  visible: boolean;
  layout: BlockLayoutType;
  title: string;
  subtitle: string;
  anchor: string;
  category: BlockCategorySource;
  icon: BlockIconName;
  alignment: BlockAlignment;
  titleSize: BlockTitleSize;
  padding: BlockPaddingSize;
  showNewsletterAfter?: boolean;
  styles: BlockStyleConfig;
}

export const BLOCK_LAYOUT_OPTIONS: {
  id: BlockLayoutType;
  label: string;
  shortDesc: string;
}[] = [
  {
    id: 'editorial-hero',
    label: 'Layout 1 — Editorial Hero Grid',
    shortDesc: '3-Column: Recent guides left + Featured hero center + Top Picks right',
  },
  {
    id: 'featured-split',
    label: 'Layout 2 — Featured + Stacked List',
    shortDesc: '2-Column Split: Large highlighted lead card + 3 stacked article rows',
  },
  {
    id: 'three-col-cards',
    label: 'Layout 3 — 3-Column Card Grid',
    shortDesc: '3 equal horizontal cards with category badges and excerpts',
  },
  {
    id: 'benchmark-matrix',
    label: 'Layout 4 — Benchmark Data Matrix',
    shortDesc: 'Compact 3x2 grid displaying tools, costs/payouts, and audit verdicts',
  },
];

export const BLOCK_CATEGORY_OPTIONS: BlockCategorySource[] = [
  'All',
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
  'Latest 2027 Guides',
];

export const BLOCK_ICON_OPTIONS: {
  name: BlockIconName;
  label: string;
}[] = [
  { name: 'smart_toy', label: 'Robot (AI)' },
  { name: 'payments', label: 'Money Bills' },
  { name: 'monetization_on', label: 'Money Coin' },
  { name: 'dns', label: 'Hosting Servers' },
  { name: 'monitoring', label: 'Benchmarks' },
  { name: 'auto_awesome', label: 'AI Spark' },
  { name: 'bolt', label: 'Automation Bolt' },
  { name: 'hub', label: 'Workflow Hub' },
  { name: 'rocket_launch', label: 'Growth Rocket' },
  { name: 'verified', label: 'Verified Badge' },
];

export const BLOCK_COLOR_PRESETS: {
  id: string;
  label: string;
  styles: BlockStyleConfig;
}[] = [
  {
    id: 'mcfc-sky',
    label: 'Man City Sky Gradient',
    styles: {
      headerBgMode: 'sky-gradient',
      headerBgColor: '#6CABDD',
      headerBgGradientEnd: '#3898EC',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'ice-clean',
    label: 'Soft Ice Blue',
    styles: {
      headerBgMode: 'solid',
      headerBgColor: '#EAF5FC',
      headerBgGradientEnd: '#A7D8F5',
      headerTextColor: '#0F172A',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#3898EC',
    },
  },
  {
    id: 'minimal-transparent',
    label: 'Minimal White / Transparent',
    styles: {
      headerBgMode: 'transparent',
      headerBgColor: '#FFFFFF',
      headerBgGradientEnd: '#FFFFFF',
      headerTextColor: '#0F172A',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'slate-soft',
    label: 'Editorial Light Gray',
    styles: {
      headerBgMode: 'solid',
      headerBgColor: '#F1F5F9',
      headerBgGradientEnd: '#E2E8F0',
      headerTextColor: '#0F172A',
      containerBgColor: '#F8FAFC',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'dark-contrast',
    label: 'Deep Navy Dark',
    styles: {
      headerBgMode: 'solid',
      headerBgColor: '#0F172A',
      headerBgGradientEnd: '#1E293B',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#0F172A',
      titleColor: '#FFFFFF',
      bodyTextColor: '#CBD5E1',
      accentColor: '#6CABDD',
    },
  },
];

export const DEFAULT_HOMEPAGE_BLOCKS: HomepageBlockConfig[] = [
  {
    id: 'block-editorial-hero',
    visible: true,
    layout: 'editorial-hero',
    title: 'IQTools 2027 Editorial Front Page',
    subtitle: 'Independent 2027 audits for AI automation, cloud hosting, and CPA monetization.',
    anchor: 'top',
    category: 'Latest 2027 Guides',
    icon: 'auto_awesome',
    alignment: 'split',
    titleSize: 'lg',
    padding: 'normal',
    showNewsletterAfter: true,
    styles: {
      headerBgMode: 'sky-gradient',
      headerBgColor: '#6CABDD',
      headerBgGradientEnd: '#3898EC',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-ai-automation',
    visible: true,
    layout: 'featured-split',
    title: 'AI & Automation',
    subtitle: 'Tested workflow engines, AI agents, and cost-per-run benchmarks for 2027 builders.',
    anchor: 'ai-automation',
    category: 'AI & Automation',
    icon: 'smart_toy',
    alignment: 'split',
    titleSize: 'md',
    padding: 'normal',
    styles: {
      headerBgMode: 'sky-gradient',
      headerBgColor: '#6CABDD',
      headerBgGradientEnd: '#3898EC',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-hosting-2027',
    visible: true,
    layout: 'three-col-cards',
    title: 'Best Hosting in 2027',
    subtitle: 'Independent uptime, Core Web Vitals, and real renewal-price audits for modern websites.',
    anchor: 'hosting',
    category: 'Best Hosting in 2027',
    icon: 'dns',
    alignment: 'split',
    titleSize: 'md',
    padding: 'normal',
    styles: {
      headerBgMode: 'sky-gradient',
      headerBgColor: '#6CABDD',
      headerBgGradientEnd: '#3898EC',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-make-money-cpa',
    visible: true,
    layout: 'featured-split',
    title: 'Make Money & CPA Networks',
    subtitle: 'Verified payout proofs, approval guides, and recurring affiliate strategies built for 2027.',
    anchor: 'make-money',
    category: 'Make Money & CPA Networks',
    icon: 'payments',
    alignment: 'split',
    titleSize: 'md',
    padding: 'normal',
    styles: {
      headerBgMode: 'sky-gradient',
      headerBgColor: '#6CABDD',
      headerBgGradientEnd: '#3898EC',
      headerTextColor: '#FFFFFF',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
  {
    id: 'block-live-benchmarks',
    visible: true,
    layout: 'benchmark-matrix',
    title: '2027 Live Benchmark & Payout Snapshot',
    subtitle: 'Verified pricing, hosting costs, and CPA network thresholds updated directly from the IQTools desk.',
    anchor: 'benchmarks',
    category: 'All',
    icon: 'monitoring',
    alignment: 'split',
    titleSize: 'md',
    padding: 'normal',
    styles: {
      headerBgMode: 'transparent',
      headerBgColor: '#FFFFFF',
      headerBgGradientEnd: '#FFFFFF',
      headerTextColor: '#0F172A',
      containerBgColor: '#FFFFFF',
      titleColor: '#0F172A',
      bodyTextColor: '#475569',
      accentColor: '#1D5F8A',
    },
  },
];

const VALID_LAYOUTS = new Set<BlockLayoutType>([
  'editorial-hero',
  'featured-split',
  'three-col-cards',
  'benchmark-matrix',
]);

const VALID_CATEGORIES = new Set<BlockCategorySource>(BLOCK_CATEGORY_OPTIONS);

const VALID_ICONS = new Set<BlockIconName>(
  BLOCK_ICON_OPTIONS.map((item) => item.name)
);

const VALID_ALIGNMENTS = new Set<BlockAlignment>(['left', 'center', 'split']);
const VALID_PADDINGS = new Set<BlockPaddingSize>(['compact', 'normal', 'spacious']);
const VALID_TITLE_SIZES = new Set<BlockTitleSize>(['sm', 'md', 'lg']);

function sanitizeColor(value: unknown, fallback: string): string {
  if (typeof value !== 'string') return fallback;
  const trimmed = value.trim();
  if (trimmed === 'transparent') return 'transparent';
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/.test(trimmed)) {
    return trimmed;
  }
  return fallback;
}

export function validateHomepageBlocks(
  input: unknown
): { ok: true; blocks: HomepageBlockConfig[] } | { ok: false; error: string } {
  if (!Array.isArray(input) || input.length === 0 || input.length > 20) {
    return {
      ok: false,
      error: 'Homepage layout must include between 1 and 20 blocks.',
    };
  }

  const sanitized: HomepageBlockConfig[] = [];

  for (let i = 0; i < input.length; i += 1) {
    const raw = input[i] as Partial<HomepageBlockConfig> | null;
    if (!raw || typeof raw !== 'object') {
      return { ok: false, error: `Block #${i + 1} is invalid.` };
    }

    const layout = VALID_LAYOUTS.has(raw.layout as BlockLayoutType)
      ? (raw.layout as BlockLayoutType)
      : 'featured-split';

    const category = VALID_CATEGORIES.has(raw.category as BlockCategorySource)
      ? (raw.category as BlockCategorySource)
      : 'All';

    const icon = VALID_ICONS.has(raw.icon as BlockIconName)
      ? (raw.icon as BlockIconName)
      : 'smart_toy';

    const alignment = VALID_ALIGNMENTS.has(raw.alignment as BlockAlignment)
      ? (raw.alignment as BlockAlignment)
      : 'split';

    const padding = VALID_PADDINGS.has(raw.padding as BlockPaddingSize)
      ? (raw.padding as BlockPaddingSize)
      : 'normal';

    const titleSize = VALID_TITLE_SIZES.has(raw.titleSize as BlockTitleSize)
      ? (raw.titleSize as BlockTitleSize)
      : 'md';

    const title =
      typeof raw.title === 'string' && raw.title.trim().length > 0
        ? raw.title.trim().slice(0, 120)
        : `Section ${i + 1}`;

    const subtitle =
      typeof raw.subtitle === 'string' ? raw.subtitle.trim().slice(0, 260) : '';

    const rawAnchor =
      typeof raw.anchor === 'string'
        ? raw.anchor.trim().toLowerCase().replace(/[^a-z0-9-]/g, '')
        : '';

    const id =
      typeof raw.id === 'string' && /^[a-zA-Z0-9_-]{3,64}$/.test(raw.id)
        ? raw.id
        : `block-${i + 1}-${Date.now()}`;

    const rawStyles = (raw.styles || {}) as Partial<BlockStyleConfig>;
    const headerBgMode =
      rawStyles.headerBgMode === 'sky-gradient' ||
      rawStyles.headerBgMode === 'solid' ||
      rawStyles.headerBgMode === 'transparent'
        ? rawStyles.headerBgMode
        : 'sky-gradient';

    sanitized.push({
      id,
      visible: raw.visible !== false,
      layout,
      title,
      subtitle,
      anchor: rawAnchor || `section-${i + 1}`,
      category,
      icon,
      alignment,
      titleSize,
      padding,
      showNewsletterAfter: Boolean(raw.showNewsletterAfter),
      styles: {
        headerBgMode,
        headerBgColor: sanitizeColor(rawStyles.headerBgColor, '#6CABDD'),
        headerBgGradientEnd: sanitizeColor(rawStyles.headerBgGradientEnd, '#3898EC'),
        headerTextColor: sanitizeColor(rawStyles.headerTextColor, '#FFFFFF'),
        containerBgColor: sanitizeColor(rawStyles.containerBgColor, '#FFFFFF'),
        titleColor: sanitizeColor(rawStyles.titleColor, '#0F172A'),
        bodyTextColor: sanitizeColor(rawStyles.bodyTextColor, '#475569'),
        accentColor: sanitizeColor(rawStyles.accentColor, '#1D5F8A'),
      },
    });
  }

  return { ok: true, blocks: sanitized };
}

export function cloneHomepageBlocks(
  blocks: HomepageBlockConfig[]
): HomepageBlockConfig[] {
  return blocks.map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
}