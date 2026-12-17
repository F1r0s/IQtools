export type NavbarLayoutMode =
  | 'brand-left-menu-right'
  | 'split-center'
  | 'menu-left-brand-center'
  | 'centered-stack';

export interface NavbarPrimaryLink {
  id: string;
  label: string;
  href: string;
}

export interface NavbarActionButton {
  id: string;
  label: string;
  href: string;
  bgColor: string;
  textColor: string;
  icon?: string;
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
  layoutMode: NavbarLayoutMode;
  brandPillColor: string;
  brandTextColor: string;
  navPillColor: string;
  navTextColor: string;
  pillOpacity: number;
  ctaLabel: string;
  ctaIcon: string;
  showSearchButton: boolean;
  showMobileSearch: boolean;
  showMobileTopics: boolean;
  mobileCtaLabel: string;
  mobileCtaHref: string;
  showTopicBar: boolean;
  rightTagline: string;
  meshStart: string;
  meshMid: string;
  meshLight: string;
  primaryLinks: NavbarPrimaryLink[];
  actionButtons: NavbarActionButton[];
  topicLinks: NavbarTopicItem[];
}

export const LOCAL_NAVBAR_STORAGE_KEY = 'iqtools_navbar_v1';
export const NAVBAR_UPDATED_EVENT = 'iqtools-navbar-updated';

export const NAVBAR_LAYOUT_MODES: {
  id: NavbarLayoutMode;
  label: string;
  hint: string;
}[] = [
  {
    id: 'brand-left-menu-right',
    label: 'Brand Left · Menu Right',
    hint: 'Clean minimal editorial bar',
  },
  {
    id: 'split-center',
    label: 'Brand Left · Menu Center',
    hint: 'Balanced 3-zone header',
  },
  {
    id: 'menu-left-brand-center',
    label: 'Menu Left · Brand Center',
    hint: 'Magazine masthead style',
  },
  {
    id: 'centered-stack',
    label: 'Brand Center · Menu Below',
    hint: 'Stacked publication layout',
  },
];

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
  layoutMode: 'brand-left-menu-right',
  brandPillColor: '#FFFFFF',
  brandTextColor: '#FFFFFF',
  navPillColor: '#FFFFFF',
  navTextColor: '#FFFFFF',
  pillOpacity: 20,
  ctaLabel: '',
  ctaIcon: 'auto_awesome',
  showSearchButton: true,
  showMobileSearch: true,
  showMobileTopics: true,
  mobileCtaLabel: 'Top Deals',
  mobileCtaHref: '/#deals',
  showTopicBar: false,
  rightTagline: '',
  meshStart: '#3898EC',
  meshMid: '#6CABDD',
  meshLight: '#A7D8F5',
  primaryLinks: [
    { id: 'nav-ai', label: 'AI & Automation', href: '/category/ai-automation' },
    { id: 'nav-hosting', label: 'Hosting 2027', href: '/category/best-hosting-2027' },
    { id: 'nav-cpa', label: 'Make Money & CPA', href: '/category/make-money-cpa' },
    { id: 'nav-about', label: 'About', href: '/about' },
  ],
  actionButtons: [],
  topicLinks: [],
};

export function hexToRgba(hex: string, opacityPercent: number): string {
  const cleaned = hex.trim();
  const alpha = Math.min(1, Math.max(0, opacityPercent / 100));
  if (!/^#[0-9a-fA-F]{3,6}$/.test(cleaned)) {
    return `rgba(255, 255, 255, ${alpha})`;
  }
  const full =
    cleaned.length === 4
      ? `${cleaned[1]}${cleaned[1]}${cleaned[2]}${cleaned[2]}${cleaned[3]}${cleaned[3]}`
      : cleaned.slice(1, 7);
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function cloneDefaultNavbarConfig(): NavbarConfig {
  return {
    ...DEFAULT_NAVBAR_CONFIG,
    primaryLinks: DEFAULT_NAVBAR_CONFIG.primaryLinks.map((l) => ({ ...l })),
    actionButtons: DEFAULT_NAVBAR_CONFIG.actionButtons.map((b) => ({ ...b })),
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

const VALID_LAYOUTS = new Set<NavbarLayoutMode>([
  'brand-left-menu-right',
  'split-center',
  'menu-left-brand-center',
  'centered-stack',
]);

export function sanitizeNavbarConfig(input: unknown): NavbarConfig | null {
  if (!input || typeof input !== 'object') return null;
  const raw = input as Partial<NavbarConfig>;
  const defaults = cloneDefaultNavbarConfig();

  const primaryLinks: NavbarPrimaryLink[] = Array.isArray(raw.primaryLinks)
    ? raw.primaryLinks
        .filter((item): item is NavbarPrimaryLink =>
          Boolean(item && typeof item === 'object')
        )
        .filter((item) => item.href !== '/benchmarks')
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

  const actionButtons: NavbarActionButton[] = Array.isArray(raw.actionButtons)
    ? raw.actionButtons
        .filter((item): item is NavbarActionButton =>
          Boolean(item && typeof item === 'object')
        )
        .slice(0, 4)
        .map((item, i) => ({
          id:
            typeof item.id === 'string' && item.id.trim()
              ? item.id.trim().slice(0, 32)
              : `btn-${i + 1}`,
          label:
            typeof item.label === 'string' && item.label.trim()
              ? item.label.trim().slice(0, 32)
              : 'Button',
          href:
            typeof item.href === 'string' && item.href.trim()
              ? item.href.trim().slice(0, 240)
              : '/',
          bgColor: isSafeHex(item.bgColor, '#FFFFFF'),
          textColor: isSafeHex(item.textColor, '#1D5F8A'),
          icon:
            typeof item.icon === 'string' && item.icon.trim()
              ? isSafeIcon(item.icon, 'arrow_forward')
              : undefined,
        }))
    : [];

  const layoutMode: NavbarLayoutMode = VALID_LAYOUTS.has(
    raw.layoutMode as NavbarLayoutMode
  )
    ? (raw.layoutMode as NavbarLayoutMode)
    : defaults.layoutMode;

  const pillOpacity =
    typeof raw.pillOpacity === 'number' && Number.isFinite(raw.pillOpacity)
      ? Math.min(100, Math.max(0, Math.round(raw.pillOpacity)))
      : defaults.pillOpacity;

  return {
    brandBadge:
      typeof raw.brandBadge === 'string' && raw.brandBadge.trim()
        ? raw.brandBadge.trim().slice(0, 4)
        : defaults.brandBadge,
    brandName:
      typeof raw.brandName === 'string' && raw.brandName.trim()
        ? raw.brandName.trim().slice(0, 32)
        : defaults.brandName,
    layoutMode,
    brandPillColor: isSafeHex(raw.brandPillColor, defaults.brandPillColor),
    brandTextColor: isSafeHex(raw.brandTextColor, defaults.brandTextColor),
    navPillColor: isSafeHex(raw.navPillColor, defaults.navPillColor),
    navTextColor: isSafeHex(raw.navTextColor, defaults.navTextColor),
    pillOpacity,
    ctaLabel: '',
    ctaIcon: isSafeIcon(raw.ctaIcon, defaults.ctaIcon),
    showSearchButton: raw.showSearchButton !== false,
    showMobileSearch: raw.showMobileSearch !== false,
    showMobileTopics: raw.showMobileTopics !== false,
    mobileCtaLabel:
      typeof raw.mobileCtaLabel === 'string'
        ? raw.mobileCtaLabel.trim().slice(0, 32)
        : defaults.mobileCtaLabel,
    mobileCtaHref:
      typeof raw.mobileCtaHref === 'string' && raw.mobileCtaHref.trim()
        ? raw.mobileCtaHref.trim().slice(0, 160)
        : defaults.mobileCtaHref,
    showTopicBar: false,
    rightTagline: '',
    meshStart: isSafeHex(raw.meshStart, defaults.meshStart),
    meshMid: isSafeHex(raw.meshMid, defaults.meshMid),
    meshLight: isSafeHex(raw.meshLight, defaults.meshLight),
    primaryLinks: primaryLinks.length > 0 ? primaryLinks : defaults.primaryLinks,
    actionButtons,
    topicLinks: [],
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