export type EditablePageKey =
  | 'home'
  | 'evaluations'
  | 'benchmarks'
  | 'methodology'
  | 'about'
  | 'disclosure'
  | 'privacy'
  | 'contact';

export interface PageSlotOverride {
  text?: string;
  color?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  imageUrl?: string;
}

export type PageOverridesMap = Record<string, Record<string, PageSlotOverride>>;

export const LOCAL_PAGE_OVERRIDES_KEY = 'iqtools_page_overrides_v1';
export const PAGE_OVERRIDES_EVENT = 'iqtools-page-overrides-updated';

export const EDITABLE_PAGES: {
  key: EditablePageKey;
  label: string;
  path: string;
}[] = [
  { key: 'home', label: 'Homepage', path: '/' },
  { key: 'evaluations', label: 'Evaluations', path: '/evaluations' },
  { key: 'benchmarks', label: 'Benchmarks', path: '/benchmarks' },
  { key: 'methodology', label: 'Methodology', path: '/methodology' },
  { key: 'about', label: 'About', path: '/about' },
  { key: 'disclosure', label: 'Disclosure', path: '/disclosure' },
  { key: 'privacy', label: 'Privacy', path: '/privacy' },
  { key: 'contact', label: 'Contact', path: '/contact' },
];

export function loadPageOverrides(): PageOverridesMap {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_PAGE_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return {};
    }
    return parsed as PageOverridesMap;
  } catch {
    return {};
  }
}

export function savePageOverrides(next: PageOverridesMap): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_PAGE_OVERRIDES_KEY, JSON.stringify(next));
    window.dispatchEvent(new Event(PAGE_OVERRIDES_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function updatePageSlot(
  current: PageOverridesMap,
  pageKey: string,
  slotKey: string,
  patch: Partial<PageSlotOverride>
): PageOverridesMap {
  const pageSlots = current[pageKey] ?? {};
  const existing = pageSlots[slotKey] ?? {};
  return {
    ...current,
    [pageKey]: {
      ...pageSlots,
      [slotKey]: {
        ...existing,
        ...patch,
      },
    },
  };
}