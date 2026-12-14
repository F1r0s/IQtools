export type DealCategory =
  | 'AI & Automation'
  | 'Best Hosting in 2027'
  | 'Make Money & CPA Networks';

export interface DealOfferItem {
  id: string;
  title: string;
  category: DealCategory;
  badge: string;
  priceOrPayout: string;
  originalPrice?: string;
  summary: string;
  ctaLabel: string;
  href: string;
  icon: string;
  enabled: boolean;
}

export const LOCAL_DEALS_STORAGE_KEY = 'iqtools_deals_v1';
export const DEALS_UPDATED_EVENT = 'iqtools-deals-updated';

export const DEAL_CATEGORIES: DealCategory[] = [
  'AI & Automation',
  'Best Hosting in 2027',
  'Make Money & CPA Networks',
];

export const DEFAULT_2027_DEALS: DealOfferItem[] = [
  {
    id: 'deal-hostinger-2027',
    title: 'Hostinger Cloud Startup',
    category: 'Best Hosting in 2027',
    badge: '75% OFF 2027',
    priceOrPayout: '$7.99 / mo',
    originalPrice: '$24.99 / mo',
    summary:
      'LiteSpeed NVMe hosting with free domain and fast Core Web Vitals for launching new 2027 blogs.',
    ctaLabel: 'Claim Hosting Deal',
    href: 'https://www.hostinger.com',
    icon: 'dns',
    enabled: true,
  },
  {
    id: 'deal-cloudways-2027',
    title: 'Cloudways Managed Cloud',
    category: 'Best Hosting in 2027',
    badge: 'TOP SPEED',
    priceOrPayout: '$28 / mo',
    summary:
      'Sub-200ms TTFB with honest pay-as-you-go monthly billing and zero surprise renewal traps.',
    ctaLabel: 'Start Free Trial',
    href: 'https://www.cloudways.com',
    icon: 'cloud',
    enabled: true,
  },
  {
    id: 'deal-ogads-cpa-2027',
    title: 'OGAds & Weekly CPA Picks',
    category: 'Make Money & CPA Networks',
    badge: 'WEEKLY PAYOUT',
    priceOrPayout: '$50–$100 Min',
    summary:
      'Beginner-friendly content locking & lead-gen offers with fast manager approval for 2027 publishers.',
    ctaLabel: 'Read Approval Guide',
    href: '/blog/top-7-cpa-networks-paying-weekly-2027',
    icon: 'payments',
    enabled: true,
  },
  {
    id: 'deal-n8n-ai-2027',
    title: 'n8n Self-Hosted AI Stack',
    category: 'AI & Automation',
    badge: 'SAVE 75%',
    priceOrPayout: '$24 / mo',
    originalPrice: '$118 / mo',
    summary:
      'Run 50,000+ multi-step AI agent workflows per month without paying per-action Zapier overages.',
    ctaLabel: 'See 2027 Blueprint',
    href: '/blog/self-hosting-n8n-on-6-dollar-vps-2027',
    icon: 'smart_toy',
    enabled: true,
  },
];

export function cloneDefaultDeals(): DealOfferItem[] {
  return DEFAULT_2027_DEALS.map((d) => ({ ...d }));
}

export function createNewDeal(): DealOfferItem {
  return {
    id: `deal-${Math.random().toString(36).slice(2, 7)}`,
    title: 'New 2027 Partner Deal',
    category: 'Make Money & CPA Networks',
    badge: '2027 OFFER',
    priceOrPayout: 'Weekly Payout',
    summary: 'Highlight the key discount, free credit, or payout advantage here.',
    ctaLabel: 'Claim Offer',
    href: 'https://iqtools.com',
    icon: 'payments',
    enabled: true,
  };
}

export function sanitizeDeals(input: unknown): DealOfferItem[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const validCats = new Set<DealCategory>(DEAL_CATEGORIES);
  const cleaned: DealOfferItem[] = [];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<DealOfferItem> | null;
    if (!raw || typeof raw !== 'object') continue;
    const category = validCats.has(raw.category as DealCategory)
      ? (raw.category as DealCategory)
      : 'AI & Automation';

    const href =
      typeof raw.href === 'string' &&
      (raw.href.startsWith('https://') ||
        raw.href.startsWith('http://') ||
        raw.href.startsWith('/'))
        ? raw.href.trim()
        : '/';

    cleaned.push({
      id:
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim().slice(0, 48)
          : `deal-${i + 1}`,
      title:
        typeof raw.title === 'string' && raw.title.trim()
          ? raw.title.trim().slice(0, 80)
          : 'Featured 2027 Offer',
      category,
      badge:
        typeof raw.badge === 'string' && raw.badge.trim()
          ? raw.badge.trim().slice(0, 28).toUpperCase()
          : '2027 DEAL',
      priceOrPayout:
        typeof raw.priceOrPayout === 'string' && raw.priceOrPayout.trim()
          ? raw.priceOrPayout.trim().slice(0, 32)
          : 'See Offer',
      originalPrice:
        typeof raw.originalPrice === 'string' && raw.originalPrice.trim()
          ? raw.originalPrice.trim().slice(0, 32)
          : undefined,
      summary:
        typeof raw.summary === 'string'
          ? raw.summary.trim().slice(0, 200)
          : '',
      ctaLabel:
        typeof raw.ctaLabel === 'string' && raw.ctaLabel.trim()
          ? raw.ctaLabel.trim().slice(0, 36)
          : 'View Deal',
      href,
      icon:
        typeof raw.icon === 'string' && /^[a-z0-9_]{2,32}$/.test(raw.icon.trim())
          ? raw.icon.trim()
          : 'local_offer',
      enabled: raw.enabled !== false,
    });
  }

  return cleaned.length > 0 ? cleaned : null;
}

export function loadStoredDeals(): DealOfferItem[] {
  if (typeof window === 'undefined') return cloneDefaultDeals();
  try {
    const raw = window.localStorage.getItem(LOCAL_DEALS_STORAGE_KEY);
    if (!raw) return cloneDefaultDeals();
    return sanitizeDeals(JSON.parse(raw)) ?? cloneDefaultDeals();
  } catch {
    return cloneDefaultDeals();
  }
}

export function saveStoredDeals(deals: DealOfferItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_DEALS_STORAGE_KEY, JSON.stringify(deals));
    window.dispatchEvent(new Event(DEALS_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}

export function filterDealsByCategory(
  deals: DealOfferItem[],
  category: string
): DealOfferItem[] {
  const active = deals.filter((d) => d.enabled);
  if (category === 'All' || category === 'Latest 2027 Guides') return active;
  const matches = active.filter((d) => d.category === category);
  return matches.length > 0 ? matches : active;
}