export type AffiliateCategory =
  | 'CPA Network'
  | 'Web Hosting'
  | 'AI & SaaS'
  | 'Other';

export interface AffiliateLinkItem {
  id: string;
  name: string;
  slug: string;
  category: AffiliateCategory;
  destinationUrl: string;
  commissionNote: string;
  notes?: string;
  active: boolean;
  updatedAt: string;
}

export const LOCAL_AFFILIATE_LINKS_KEY = 'iqtools_affiliate_links_v1';
export const AFFILIATE_LINKS_UPDATED_EVENT = 'iqtools-affiliate-links-updated';

export const AFFILIATE_CATEGORIES: AffiliateCategory[] = [
  'CPA Network',
  'Web Hosting',
  'AI & SaaS',
  'Other',
];

export const DEFAULT_AFFILIATE_LINKS: AffiliateLinkItem[] = [
  {
    id: 'aff-ogads',
    name: 'OGAds CPA Network',
    slug: 'ogads',
    category: 'CPA Network',
    destinationUrl: 'https://ogads.com',
    commissionNote: 'Weekly CPA · Content Locking & Mobile Installs',
    notes: 'Beginner-friendly approval; great for tutorial & guide traffic.',
    active: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'aff-maxbounty',
    name: 'MaxBounty CPA',
    slug: 'maxbounty',
    category: 'CPA Network',
    destinationUrl: 'https://www.maxbounty.com',
    commissionNote: 'Weekly Payout ($100 Min) · High-EPC Lead Gen',
    notes: 'Requires quick manager interview; strong finance & software offers.',
    active: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'aff-cloudways',
    name: 'Cloudways Managed Cloud',
    slug: 'cloudways',
    category: 'Web Hosting',
    destinationUrl: 'https://www.cloudways.com',
    commissionNote: 'Up to $125 CPA or $30 + 7% Lifetime Recurring',
    notes: '90-day cookie window; best high-ticket host for agencies.',
    active: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'aff-hostinger',
    name: 'Hostinger 2027 Hosting',
    slug: 'hostinger',
    category: 'Web Hosting',
    destinationUrl: 'https://www.hostinger.com',
    commissionNote: '40%–60% Per Sale · High Beginner Conversion',
    notes: 'Strong conversion rate on budget hosting comparisons.',
    active: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'aff-n8n',
    name: 'n8n Workflow Automation',
    slug: 'n8n',
    category: 'AI & SaaS',
    destinationUrl: 'https://n8n.io',
    commissionNote: 'Recurring SaaS Partner · AI Agent Workflows',
    notes: 'Top pick for multi-step AI orchestration audits.',
    active: true,
    updatedAt: '2026-12-14',
  },
  {
    id: 'aff-make',
    name: 'Make (Visual Automation)',
    slug: 'make',
    category: 'AI & SaaS',
    destinationUrl: 'https://www.make.com',
    commissionNote: '20% Recurring · 24-Month Commission Window',
    notes: 'Best no-code automation recommendation for solo operators.',
    active: true,
    updatedAt: '2026-12-14',
  },
];

export function cloneDefaultAffiliateLinks(): AffiliateLinkItem[] {
  return DEFAULT_AFFILIATE_LINKS.map((item) => ({ ...item }));
}

export function createNewAffiliateLink(
  category: AffiliateCategory = 'CPA Network'
): AffiliateLinkItem {
  const suffix = Math.random().toString(36).slice(2, 6);
  return {
    id: `aff-${suffix}`,
    name: 'New Partner Link',
    slug: `partner-${suffix}`,
    category,
    destinationUrl: 'https://',
    commissionNote: 'e.g., 30% Recurring or Weekly CPA',
    notes: '',
    active: true,
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

export function sanitizeAffiliateLinks(
  input: unknown
): AffiliateLinkItem[] | null {
  if (!Array.isArray(input) || input.length === 0) return null;
  const validCats = new Set<AffiliateCategory>(AFFILIATE_CATEGORIES);
  const cleaned: AffiliateLinkItem[] = [];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<AffiliateLinkItem> | null;
    if (!raw || typeof raw !== 'object') continue;
    const category = validCats.has(raw.category as AffiliateCategory)
      ? (raw.category as AffiliateCategory)
      : 'Other';

    const destinationUrl =
      typeof raw.destinationUrl === 'string' &&
      (raw.destinationUrl.startsWith('https://') ||
        raw.destinationUrl.startsWith('http://') ||
        raw.destinationUrl.startsWith('/'))
        ? raw.destinationUrl.trim().slice(0, 400)
        : 'https://iqtools.com';

    const rawSlug =
      typeof raw.slug === 'string'
        ? raw.slug
            .toLowerCase()
            .replace(/[^a-z0-9-]/g, '-')
            .replace(/-+/g, '-')
            .replace(/^-|-$/g, '')
        : '';

    cleaned.push({
      id:
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim().slice(0, 48)
          : `aff-${i + 1}`,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name.trim().slice(0, 80)
          : `Partner ${i + 1}`,
      slug: rawSlug || `partner-${i + 1}`,
      category,
      destinationUrl,
      commissionNote:
        typeof raw.commissionNote === 'string'
          ? raw.commissionNote.trim().slice(0, 140)
          : '',
      notes:
        typeof raw.notes === 'string' ? raw.notes.trim().slice(0, 260) : '',
      active: raw.active !== false,
      updatedAt:
        typeof raw.updatedAt === 'string' && raw.updatedAt.trim()
          ? raw.updatedAt.trim().slice(0, 20)
          : new Date().toISOString().slice(0, 10),
    });
  }

  return cleaned.length > 0 ? cleaned : null;
}

export function loadStoredAffiliateLinks(): AffiliateLinkItem[] {
  if (typeof window === 'undefined') return cloneDefaultAffiliateLinks();
  try {
    const raw = window.localStorage.getItem(LOCAL_AFFILIATE_LINKS_KEY);
    if (!raw) return cloneDefaultAffiliateLinks();
    return (
      sanitizeAffiliateLinks(JSON.parse(raw)) ?? cloneDefaultAffiliateLinks()
    );
  } catch {
    return cloneDefaultAffiliateLinks();
  }
}

export function saveStoredAffiliateLinks(items: AffiliateLinkItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_AFFILIATE_LINKS_KEY,
      JSON.stringify(items)
    );
    window.dispatchEvent(new Event(AFFILIATE_LINKS_UPDATED_EVENT));
  } catch {
    // Ignore storage errors
  }
}