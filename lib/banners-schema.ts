export type BannerType = 'adsense' | 'affiliate';

export type BannerPosition = 'top' | 'left' | 'right' | 'bottom';

export type BannerPageTarget =
  | 'all'
  | 'home'
  | 'article'
  | 'evaluations'
  | 'benchmarks'
  | 'methodology'
  | 'about'
  | 'disclosure'
  | 'privacy'
  | 'contact';

export type BannerSizePreset =
  | 'leaderboard'
  | 'wide-banner'
  | 'skyscraper'
  | 'rectangle'
  | 'responsive';

export interface BannerSlotConfig {
  id: string;
  name: string;
  enabled: boolean;
  type: BannerType;
  position: BannerPosition;
  pages: BannerPageTarget[];
  sizePreset: BannerSizePreset;
  adsenseClient?: string;
  adsenseSlot?: string;
  adsenseFormat?: 'auto' | 'horizontal' | 'vertical' | 'rectangle';
  imageUrl?: string;
  linkUrl?: string;
  altText?: string;
  showAdLabel: boolean;
}

export const LOCAL_BANNERS_STORAGE_KEY = 'iqtools_banners_v1';
export const BANNERS_UPDATED_EVENT = 'iqtools-banners-updated';

export const BANNER_PAGE_OPTIONS: { key: BannerPageTarget; label: string }[] = [
  { key: 'all', label: 'All Pages' },
  { key: 'home', label: 'Homepage (/)' },
  { key: 'article', label: 'Blog Articles (/article)' },
  { key: 'benchmarks', label: 'Benchmarks (/benchmarks)' },
  { key: 'evaluations', label: 'Evaluations (/evaluations)' },
  { key: 'methodology', label: 'Methodology (/methodology)' },
  { key: 'about', label: 'About (/about)' },
  { key: 'disclosure', label: 'Disclosure (/disclosure)' },
  { key: 'privacy', label: 'Privacy (/privacy)' },
  { key: 'contact', label: 'Contact (/contact)' },
];

export const BANNER_POSITION_OPTIONS: {
  id: BannerPosition;
  label: string;
  hint: string;
}[] = [
  { id: 'top', label: 'Top Banner', hint: 'Below Navbar, above content' },
  { id: 'left', label: 'Left Rail', hint: 'Sticky left side on desktop' },
  { id: 'right', label: 'Right Rail', hint: 'Sticky right side on desktop' },
  { id: 'bottom', label: 'Bottom Banner', hint: 'Below content, above Footer' },
];

export const BANNER_SIZE_PRESETS: {
  id: BannerSizePreset;
  label: string;
  dimensions: string;
  maxWidth: number;
  minHeight: number;
}[] = [
  {
    id: 'leaderboard',
    label: 'Leaderboard (728×90)',
    dimensions: '728 × 90',
    maxWidth: 728,
    minHeight: 90,
  },
  {
    id: 'wide-banner',
    label: 'Wide Billboard (970×90)',
    dimensions: '970 × 90',
    maxWidth: 970,
    minHeight: 90,
  },
  {
    id: 'skyscraper',
    label: 'Vertical Rail (160×600)',
    dimensions: '160 × 600',
    maxWidth: 160,
    minHeight: 460,
  },
  {
    id: 'rectangle',
    label: 'Medium Rectangle (300×250)',
    dimensions: '300 × 250',
    maxWidth: 300,
    minHeight: 250,
  },
  {
    id: 'responsive',
    label: 'Auto Responsive',
    dimensions: 'Auto Fit',
    maxWidth: 970,
    minHeight: 100,
  },
];

export function resolvePageKeyFromPathname(
  pathname: string | null
): Exclude<BannerPageTarget, 'all'> {
  if (!pathname || pathname === '/') return 'home';
  const clean = pathname.replace(/^\//, '').split('/')[0].toLowerCase();
  if (clean === 'article') return 'article';
  if (clean === 'evaluations') return 'evaluations';
  if (clean === 'benchmarks') return 'benchmarks';
  if (clean === 'methodology') return 'methodology';
  if (clean === 'about') return 'about';
  if (clean === 'disclosure') return 'disclosure';
  if (clean === 'privacy') return 'privacy';
  if (clean === 'contact') return 'contact';
  return 'home';
}

export function doesBannerMatchPage(
  banner: BannerSlotConfig,
  pageKey: Exclude<BannerPageTarget, 'all'>
): boolean {
  if (!banner.enabled) return false;
  return banner.pages.includes('all') || banner.pages.includes(pageKey);
}

export function createNewBanner(
  type: BannerType = 'affiliate',
  position: BannerPosition = 'top'
): BannerSlotConfig {
  const id = `banner-${Math.random().toString(36).slice(2, 8)}`;
  const isRail = position === 'left' || position === 'right';
  const defaultSize: BannerSizePreset = isRail ? 'skyscraper' : 'leaderboard';

  return {
    id,
    name:
      type === 'adsense'
        ? `AdSense ${position.charAt(0).toUpperCase() + position.slice(1)} Unit`
        : `Affiliate ${position.charAt(0).toUpperCase() + position.slice(1)} Banner`,
    enabled: true,
    type,
    position,
    pages: ['all'],
    sizePreset: defaultSize,
    adsenseClient: 'ca-pub-0000000000000000',
    adsenseSlot: '1234567890',
    adsenseFormat: isRail ? 'vertical' : 'horizontal',
    imageUrl: '',
    linkUrl: 'https://iqtools.com/benchmarks',
    altText: 'IQTools Recommended Partner',
    showAdLabel: true,
  };
}

const VALID_POSITIONS = new Set<BannerPosition>([
  'top',
  'left',
  'right',
  'bottom',
]);
const VALID_SIZES = new Set<BannerSizePreset>([
  'leaderboard',
  'wide-banner',
  'skyscraper',
  'rectangle',
  'responsive',
]);
const VALID_PAGES = new Set<BannerPageTarget>(
  BANNER_PAGE_OPTIONS.map((p) => p.key)
);

export function sanitizeBanners(input: unknown): BannerSlotConfig[] {
  if (!Array.isArray(input)) return [];
  const cleaned: BannerSlotConfig[] = [];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<BannerSlotConfig> | null;
    if (!raw || typeof raw !== 'object') continue;

    const id =
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim().slice(0, 48)
        : `banner-${i + 1}`;
    const type: BannerType = raw.type === 'adsense' ? 'adsense' : 'affiliate';
    const position: BannerPosition = VALID_POSITIONS.has(
      raw.position as BannerPosition
    )
      ? (raw.position as BannerPosition)
      : 'top';
    const sizePreset: BannerSizePreset = VALID_SIZES.has(
      raw.sizePreset as BannerSizePreset
    )
      ? (raw.sizePreset as BannerSizePreset)
      : position === 'left' || position === 'right'
        ? 'skyscraper'
        : 'leaderboard';

    const pages: BannerPageTarget[] = Array.isArray(raw.pages)
      ? raw.pages.filter((p): p is BannerPageTarget =>
          VALID_PAGES.has(p as BannerPageTarget)
        )
      : ['all'];

    const safeImageUrl =
      typeof raw.imageUrl === 'string' &&
      (raw.imageUrl.startsWith('https://') ||
        raw.imageUrl.startsWith('http://') ||
        raw.imageUrl.startsWith('/') ||
        raw.imageUrl.startsWith('data:image/'))
        ? raw.imageUrl.trim()
        : '';

    const safeLinkUrl =
      typeof raw.linkUrl === 'string' &&
      (raw.linkUrl.startsWith('https://') ||
        raw.linkUrl.startsWith('http://') ||
        raw.linkUrl.startsWith('/'))
        ? raw.linkUrl.trim()
        : '';

    cleaned.push({
      id,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name.trim().slice(0, 80)
          : `Banner ${i + 1}`,
      enabled: raw.enabled !== false,
      type,
      position,
      pages: pages.length > 0 ? pages : ['all'],
      sizePreset,
      adsenseClient:
        typeof raw.adsenseClient === 'string'
          ? raw.adsenseClient.trim().slice(0, 40)
          : 'ca-pub-0000000000000000',
      adsenseSlot:
        typeof raw.adsenseSlot === 'string'
          ? raw.adsenseSlot.trim().slice(0, 40)
          : '',
      adsenseFormat:
        raw.adsenseFormat === 'horizontal' ||
        raw.adsenseFormat === 'vertical' ||
        raw.adsenseFormat === 'rectangle'
          ? raw.adsenseFormat
          : 'auto',
      imageUrl: safeImageUrl,
      linkUrl: safeLinkUrl,
      altText:
        typeof raw.altText === 'string'
          ? raw.altText.trim().slice(0, 120)
          : 'Sponsored Partner',
      showAdLabel: raw.showAdLabel !== false,
    });
  }

  return cleaned;
}

export function loadStoredBanners(): BannerSlotConfig[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_BANNERS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeBanners(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveStoredBanners(banners: BannerSlotConfig[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_BANNERS_STORAGE_KEY,
      JSON.stringify(banners)
    );
    window.dispatchEvent(new Event(BANNERS_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}