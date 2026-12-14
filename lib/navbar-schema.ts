export interface NavbarPrimaryLink {
  id: string;
  label: string;
  href: string;
}

export interface NavbarTopicItem {
  id: string;
  label: string;
  href: string;
  icon: string;
  iconColor: string;
}

export interface NavbarConfig {
  brandBadge: string;
  brandName: string;
  ctaLabel: string;
  ctaIcon: string;
  showTopicBar: boolean;
  rightTagline: string;
  meshStart: string;
  meshMid: string;
  meshLight: string;
  primaryLinks: NavbarPrimaryLink[];
  topicLinks: NavbarTopicItem[];
}

export const LOCAL_NAVBAR_STORAGE_KEY = 'iqtools_navbar_v1';
export const NAVBAR_UPDATED_EVENT = 'iqtools-navbar-updated';

export const NAVBAR_MESH_PRESETS: {
  name: string;
  meshStart: string;
  meshMid: string;
  meshLight: string;
}[] = [
  {
    name: 'Man City Kit',
    meshStart: '#3898EC',
    meshMid: '#6CABDD',
    meshLight: '#A7D8F5',
  },
  {
    name: 'Electric Sky',
    meshStart: '#1D74D2',
    meshMid: '#4CA6EC',
    meshLight: '#9BD6F8',
  },
  {
    name: 'Ice Blue Glow',
    meshStart: '#5AA4DE',
    meshMid: '#85C4EE',
    meshLight: '#D6EEFC',
  },
  {
    name: 'Midnight Slate',
    meshStart: '#0F172A',
    meshMid: '#1E3A5F',
    meshLight: '#3898EC',
  },
];

export const DEFAULT_NAVBAR_CONFIG: NavbarConfig = {
  brandBadge: 'IQ',
  brandName: 'IQTools',
  ctaLabel: 'Submit a Tool',
  ctaIcon: 'auto_awesome',
  showTopicBar: true,
  rightTagline: '2027 Independent Audits · AI · Hosting · CPA',
  meshStart: '#3898EC',
  meshMid: '#6CABDD',
  meshLight: '#A7D8F5',
  primaryLinks: [
    { id: 'nav-eval', label: 'Evaluations', href: '/evaluations' },
    { id: 'nav-method', label: 'Methodology', href: '/methodology' },
    { id: 'nav-about', label: 'About', href: '/about' },
  ],
  topicLinks: [
    {
      id: 'topic-ai',
      label: 'AI & Automation',
      href: '/#ai-automation',
      icon: 'smart_toy',
      iconColor: '#3898EC',
    },
    {
      id: 'topic-hosting',
      label: 'Best Hosting 2027',
      href: '/#hosting',
      icon: 'dns',
      iconColor: '#3898EC',
    },
    {
      id: 'topic-cpa',
      label: 'Make Money & CPA',
      href: '/#make-money',
      icon: 'payments',
      iconColor: '#3898EC',
    },
    {
      id: 'topic-ledger',
      label: '2027 Price Ledger',
      href: '/benchmarks',
      icon: 'table_chart',
      iconColor: '#3898EC',
    },
    {
      id: 'topic-audits',
      label: 'Deep Audits',
      href: '/evaluations',
      icon: 'verified',
      iconColor: '#3898EC',
    },
  ],
};

export function cloneDefaultNavbarConfig(): NavbarConfig {
  return {
    ...DEFAULT_NAVBAR_CONFIG,
    primaryLinks: DEFAULT_NAVBAR_CONFIG.primaryLinks.map((l) => ({ ...l })),
    topicLinks: DEFAULT_NAVBAR_CONFIG.topicLinks.map((t) => ({ ...t })),
  };
}

function isSafeHex(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

function isSafeIcon(val: unknown, fallback: string): string {
  if (typeof val === 'string' && /^[a-z0-9_]{2,32}$/.test(val.trim())) {
    return val.trim();
  }
  return fallback;
}

export function sanitizeNavbarConfig(input: unknown): NavbarConfig | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Partial<NavbarConfig>;
  const defaults = cloneDefaultNavbarConfig();

  const primaryLinks: NavbarPrimaryLink[] = Array.isArray(raw.primaryLinks)
    ? raw.primaryLinks
        .filter((item): item is NavbarPrimaryLink => Boolean(item && typeof item === 'object'))
        .slice(0, 8)
        .map((item, i) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim().slice(0, 32)
              : `nav-${i + 1}`,
          label:
            typeof item.label === 'string' && item.label.trim()
              ? item.label.trim().slice(0, 32)
              : 'Link',
          href:
            typeof item.href === 'string' && item.href.trim()
              ? item.href.trim().slice(0, 160)
              : '/',
        }))
    : defaults.primaryLinks;

  const topicLinks: NavbarTopicItem[] = Array.isArray(raw.topicLinks)
    ? raw.topicLinks
        .filter((item): item is NavbarTopicItem => Boolean(item && typeof item === 'object'))
        .slice(0, 8)
        .map((item, i) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim().slice(0, 32)
              : `topic-${i + 1}`,
          label:
            typeof item.label === 'string' && item.label.trim()
              ? item.label.trim().slice(0, 40)
              : 'Topic',
          href:
            typeof item.href === 'string' && item.href.trim()
              ? item.href.trim().slice(0, 160)
              : '/benchmarks',
          icon: isSafeIcon(item.icon, 'auto_awesome'),
          iconColor: isSafeHex(item.iconColor, '#3898EC'),
        }))
    : defaults.topicLinks;

  return {
    brandBadge:
      typeof raw.brandBadge === 'string' && raw.brandBadge.trim()
        ? raw.brandBadge.trim().slice(0, 4)
        : defaults.brandBadge,
    brandName:
      typeof raw.brandName === 'string' && raw.brandName.trim()
        ? raw.brandName.trim().slice(0, 32)
        : defaults.brandName,
    ctaLabel:
      typeof raw.ctaLabel === 'string' && raw.ctaLabel.trim()
        ? raw.ctaLabel.trim().slice(0, 32)
        : defaults.ctaLabel,
    ctaIcon: isSafeIcon(raw.ctaIcon, defaults.ctaIcon),
    showTopicBar: raw.showTopicBar !== false,
    rightTagline:
      typeof raw.rightTagline === 'string'
        ? raw.rightTagline.trim().slice(0, 80)
        : defaults.rightTagline,
    meshStart: isSafeHex(raw.meshStart, defaults.meshStart),
    meshMid: isSafeHex(raw.meshMid, defaults.meshMid),
    meshLight: isSafeHex(raw.meshLight, defaults.meshLight),
    primaryLinks: (() => {
      const filtered = primaryLinks.filter((l) => l.href !== '/benchmarks');
      return filtered.length > 0 ? filtered : defaults.primaryLinks;
    })(),
    topicLinks,
  };
}

export function loadStoredNavbarConfig(): NavbarConfig {
  if (typeof window === 'undefined') return cloneDefaultNavbarConfig();
  try {
    const raw = window.localStorage.getItem(LOCAL_NAVBAR_STORAGE_KEY);
    if (!raw) return cloneDefaultNavbarConfig();
    return sanitizeNavbarConfig(JSON.parse(raw)) ?? cloneDefaultNavbarConfig();
  } catch {
    return cloneDefaultNavbarConfig();
  }
}

export function saveStoredNavbarConfig(config: NavbarConfig): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_NAVBAR_STORAGE_KEY, JSON.stringify(config));
    window.dispatchEvent(new Event(NAVBAR_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}