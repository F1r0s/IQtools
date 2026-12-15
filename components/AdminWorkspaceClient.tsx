'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Check,
  CloudUpload,
  Download,
  KeyRound,
  LogOut,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import AdminPageBuilder from '@/components/AdminPageBuilder';
import MaterialIcon from '@/components/MaterialIcon';
import WpAdminAffiliateLinks from '@/components/WpAdminAffiliateLinks';
import WpAdminBannersManager from '@/components/WpAdminBannersManager';
import WpAdminMediaLibrary from '@/components/WpAdminMediaLibrary';
import WpAdminPostsManager from '@/components/WpAdminPostsManager';
import WpCommandPalette from '@/components/WpCommandPalette';
import {
  cloneDefaultAffiliateLinks,
  loadStoredAffiliateLinks,
  sanitizeAffiliateLinks,
  saveStoredAffiliateLinks,
  type AffiliateLinkItem,
} from '@/lib/affiliate-links-schema';
import {
  DEFAULT_GITHUB_SETTINGS,
  loadGitHubRepoSettings,
  publishContentToGitHub,
  saveGitHubRepoSettings,
  type GitHubRepoSettings,
} from '@/lib/github-publish';
import {
  COMMERCIAL_INDEX_BENCHMARKS,
  LEAD_EVALUATION,
  PUBLICATION_META,
  type BenchmarkRow,
  type EditorialEvaluation,
} from '@/lib/editorial-data';
import type { SiteConfigRecord } from '@/lib/editorial-store';
import {
  LOCAL_LAYOUT_STORAGE_KEY,
  cloneDefaultBlocks,
  sanitizeHomepageBlocks,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';
import {
  loadStoredBanners,
  sanitizeBanners,
  saveStoredBanners,
  type BannerSlotConfig,
} from '@/lib/banners-schema';
import {
  cloneDefaultDeals,
  createNewDeal,
  loadStoredDeals,
  sanitizeDeals,
  saveStoredDeals,
  type DealOfferItem,
} from '@/lib/deals-schema';
import {
  cloneDefaultNavbarConfig,
  loadStoredNavbarConfig,
  sanitizeNavbarConfig,
  saveStoredNavbarConfig,
  type NavbarConfig,
} from '@/lib/navbar-schema';
import {
  LOCAL_POSTS_STORAGE_KEY,
  cloneDefaultPosts,
  createEmptyPost,
  sanitizePosts,
  slugifyTitle,
  type EditorialPost,
} from '@/lib/posts-schema';

type AuthMode =
  | 'loading'
  | 'setup'
  | 'claimed'
  | 'env'
  | 'static-setup'
  | 'static-login';

type WpSection =
  | 'dashboard'
  | 'posts'
  | 'media'
  | 'builder'
  | 'banners'
  | 'affiliates'
  | 'settings';

const STATIC_ADMIN_KEY = 'iqtools_static_admin_v1';

interface StaticAdminRecord {
  username: string;
  passwordHash: string;
}

async function sha256Hex(input: string): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function loadLocalBlocks(): HomepageBlock[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_LAYOUT_STORAGE_KEY);
    if (!raw) return cloneDefaultBlocks();
    return sanitizeHomepageBlocks(JSON.parse(raw)) ?? cloneDefaultBlocks();
  } catch {
    return cloneDefaultBlocks();
  }
}

function loadLocalPosts(): EditorialPost[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_POSTS_STORAGE_KEY);
    if (!raw) return cloneDefaultPosts();
    return sanitizePosts(JSON.parse(raw)) ?? cloneDefaultPosts();
  } catch {
    return cloneDefaultPosts();
  }
}

const WP_SIDEBAR_ITEMS: { id: WpSection; label: string; icon: string }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: 'dashboard' },
  { id: 'posts', label: 'Posts', icon: 'article' },
  { id: 'media', label: 'Media Library', icon: 'photo_library' },
  { id: 'builder', label: 'Page Builder', icon: 'dashboard_customize' },
  { id: 'banners', label: 'Banners & Ads', icon: 'campaign' },
  { id: 'affiliates', label: 'Affiliate Links', icon: 'link' },
  { id: 'settings', label: 'Settings', icon: 'settings' },
];

export default function AdminWorkspaceClient() {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [storageMode, setStorageMode] = useState<'server' | 'static'>('static');
  const [token, setToken] = useState<string | null>(null);
  const [activeUser, setActiveUser] = useState<string | null>(null);
  const [section, setSection] = useState<WpSection>('dashboard');
  const [editPostIdFromBuilder, setEditPostIdFromBuilder] = useState<
    string | null
  >(null);

  // Auth form fields
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  // CMS Data state
  const [benchmarks, setBenchmarks] = useState<BenchmarkRow[]>(
    COMMERCIAL_INDEX_BENCHMARKS
  );
  const [leadEval, setLeadEval] = useState<EditorialEvaluation>(LEAD_EVALUATION);
  const [siteConfig, setSiteConfig] = useState<SiteConfigRecord>({
    adsensePublisherId: 'pub-0000000000000000',
    issueLabel: PUBLICATION_META.issueLabel,
    editionPeriod: PUBLICATION_META.editionPeriod,
  });
  const [layoutBlocks, setLayoutBlocks] = useState<HomepageBlock[]>(() =>
    cloneDefaultBlocks()
  );
  const [posts, setPosts] = useState<EditorialPost[]>(() => cloneDefaultPosts());
  const [navbarConfig, setNavbarConfig] = useState<NavbarConfig>(() =>
    cloneDefaultNavbarConfig()
  );
  const importBackupRef = useRef<HTMLInputElement | null>(null);
  const [banners, setBanners] = useState<BannerSlotConfig[]>([]);
  const [deals, setDeals] = useState<DealOfferItem[]>(() => cloneDefaultDeals());
  const [affiliateLinks, setAffiliateLinks] = useState<AffiliateLinkItem[]>(
    () => cloneDefaultAffiliateLinks()
  );
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [quickDraftTitle, setQuickDraftTitle] = useState('');
  const [quickDraftNotes, setQuickDraftNotes] = useState('');
  const [quickDraftSavedId, setQuickDraftSavedId] = useState<string | null>(
    null
  );

  useEffect(() => {
    if (!token) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [token]);

  // Benchmark quick-add form
  const [toolName, setToolName] = useState('');
  const [bmCategory, setBmCategory] = useState('AI & Automation');
  const [tierLabel, setTierLabel] = useState('');
  const [monthlyCostUsd, setMonthlyCostUsd] = useState('');
  const [costPer10kOps, setCostPer10kOps] = useState('');
  const [officialUrl, setOfficialUrl] = useState('');
  const [auditVerdict, setAuditVerdict] = useState('');
  const [isAffiliatePartner, setIsAffiliatePartner] = useState(true);
  const [bmNotice, setBmNotice] = useState<string | null>(null);

  // Settings & GitHub 1-Click Publish state (token kept strictly in React memory)
  const [settingsNotice, setSettingsNotice] = useState<string | null>(null);
  const [ghSettings, setGhSettings] = useState<GitHubRepoSettings>(
    DEFAULT_GITHUB_SETTINGS
  );
  const [ghToken, setGhToken] = useState('');
  const [ghBusy, setGhBusy] = useState(false);
  const [ghResult, setGhResult] = useState<{
    ok: boolean;
    message: string;
    commitUrl?: string;
  } | null>(null);

  useEffect(() => {
    let active = true;

    async function detectAuthBackend() {
      try {
        const res = await fetch('/api/admin/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as {
            mode?: 'setup' | 'claimed' | 'env';
          };
          if (active && data.mode) {
            setStorageMode('server');
            setAuthMode(data.mode);
            return;
          }
        }
      } catch {
        // Static GitHub Pages fallback
      }

      if (!active) return;
      setStorageMode('static');
      try {
        const savedAdmin = window.localStorage.getItem(STATIC_ADMIN_KEY);
        setAuthMode(savedAdmin ? 'static-login' : 'static-setup');
      } catch {
        setAuthMode('static-setup');
      }
    }

    detectAuthBackend();
    return () => {
      active = false;
    };
  }, []);

  async function hydrateWorkspace(bearerToken: string, mode: 'server' | 'static') {
    setPosts(loadLocalPosts());
    setNavbarConfig(loadStoredNavbarConfig());
    setBanners(loadStoredBanners());
    setDeals(loadStoredDeals());
    setAffiliateLinks(loadStoredAffiliateLinks());
    setGhSettings(loadGitHubRepoSettings());

    if (mode === 'static') {
      setLayoutBlocks(loadLocalBlocks());
      return;
    }

    try {
      const contentRes = await fetch('/api/admin/content', {
        headers: { Authorization: `Bearer ${bearerToken}` },
        cache: 'no-store',
      });
      if (contentRes.ok) {
        const contentData = (await contentRes.json()) as {
          benchmarks: BenchmarkRow[];
          leadEvaluation: EditorialEvaluation;
          siteConfig: SiteConfigRecord;
        };
        setBenchmarks(contentData.benchmarks);
        setLeadEval(contentData.leadEvaluation);
        setSiteConfig(contentData.siteConfig);
      }

      const layoutRes = await fetch('/api/admin/layout', {
        headers: { Authorization: `Bearer ${bearerToken}` },
        cache: 'no-store',
      });
      if (layoutRes.ok) {
        const layoutData = (await layoutRes.json()) as {
          blocks?: HomepageBlock[];
        };
        if (layoutData.blocks && layoutData.blocks.length > 0) {
          setLayoutBlocks(layoutData.blocks);
          return;
        }
      }
    } catch {
      // Fall back to local layout blocks
    }
    setLayoutBlocks(loadLocalBlocks());
  }

  async function handleSetupSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);

    const cleanUser = usernameInput.trim();
    if (cleanUser.length < 3) {
      setAuthError('Username must be at least 3 characters.');
      return;
    }
    if (passwordInput.length < 6) {
      setAuthError('Password must be at least 6 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthBusy(true);
    try {
      if (storageMode === 'server') {
        const res = await fetch('/api/admin/auth/setup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUser,
            password: passwordInput,
          }),
        });
        const data = (await res.json()) as {
          token?: string;
          username?: string;
          error?: string;
        };
        if (!res.ok || !data.token || !data.username) {
          setAuthError(data.error || 'Setup failed.');
          return;
        }
        setAuthMode('claimed');
        setToken(data.token);
        setActiveUser(data.username);
        setPasswordInput('');
        setConfirmPasswordInput('');
        await hydrateWorkspace(data.token, 'server');
      } else {
        const passwordHash = await sha256Hex(`${cleanUser}:${passwordInput}`);
        const record: StaticAdminRecord = {
          username: cleanUser,
          passwordHash,
        };
        window.localStorage.setItem(STATIC_ADMIN_KEY, JSON.stringify(record));
        setAuthMode('static-login');
        setToken('static-session');
        setActiveUser(cleanUser);
        setPasswordInput('');
        setConfirmPasswordInput('');
        await hydrateWorkspace('static-session', 'static');
      }
    } catch {
      setAuthError('Unable to initialize admin credentials.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLoginSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthError(null);
    setAuthBusy(true);

    const cleanUser = usernameInput.trim();
    try {
      if (storageMode === 'server') {
        const res = await fetch('/api/admin/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            username: cleanUser,
            password: passwordInput,
          }),
        });
        const data = (await res.json()) as {
          token?: string;
          username?: string;
          error?: string;
        };
        if (!res.ok || !data.token || !data.username) {
          setAuthError(data.error || 'Invalid username or password.');
          return;
        }
        setToken(data.token);
        setActiveUser(data.username);
        setPasswordInput('');
        await hydrateWorkspace(data.token, 'server');
      } else {
        const raw = window.localStorage.getItem(STATIC_ADMIN_KEY);
        if (!raw) {
          setAuthMode('static-setup');
          setAuthError('No admin account found yet. Create one below.');
          return;
        }
        const saved = JSON.parse(raw) as StaticAdminRecord;
        const candidateHash = await sha256Hex(`${cleanUser}:${passwordInput}`);
        if (
          saved.username !== cleanUser ||
          saved.passwordHash !== candidateHash
        ) {
          setAuthError('Invalid username or password.');
          return;
        }
        setToken('static-session');
        setActiveUser(saved.username);
        setPasswordInput('');
        await hydrateWorkspace('static-session', 'static');
      }
    } catch {
      setAuthError('Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleAddBenchmark(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBmNotice(null);

    const newRow: BenchmarkRow = {
      id: `bench-${Math.random().toString(36).slice(2, 8)}`,
      toolName: toolName.trim(),
      category: bmCategory,
      tierLabel: tierLabel.trim() || 'Standard',
      monthlyCostUsd: monthlyCostUsd.trim() || '$0.00',
      costPer10kOps: costPer10kOps.trim() || 'Flat Tier',
      selfHostOption: 'No',
      verifiedDate: new Date().toISOString().slice(0, 10),
      auditVerdict: auditVerdict.trim(),
      officialUrl: officialUrl.trim() || 'https://iqtools.com',
      isAffiliatePartner,
    };

    if (storageMode === 'server' && token) {
      try {
        const res = await fetch('/api/admin/benchmarks', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(newRow),
        });
        if (res.ok) {
          const data = (await res.json()) as { benchmark?: BenchmarkRow };
          if (data.benchmark) {
            setBenchmarks((prev) => [data.benchmark!, ...prev]);
          }
        }
      } catch {
        setBenchmarks((prev) => [newRow, ...prev]);
      }
    } else {
      setBenchmarks((prev) => [newRow, ...prev]);
    }

    setToolName('');
    setTierLabel('');
    setMonthlyCostUsd('');
    setCostPer10kOps('');
    setOfficialUrl('');
    setAuditVerdict('');
    setBmNotice(`Added "${newRow.toolName}" to the 2027 benchmark matrix.`);
  }

  async function handleDeleteBenchmark(id: string) {
    if (storageMode === 'server' && token) {
      try {
        await fetch(`/api/admin/benchmarks/${encodeURIComponent(id)}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        });
      } catch {
        // Ignore network errors
      }
    }
    setBenchmarks((prev) => prev.filter((item) => item.id !== id));
    setBmNotice('Removed benchmark record.');
  }

  function handleExportBackup() {
    const bundle = {
      exportedAt: new Date().toISOString(),
      siteConfig,
      navbarConfig,
      banners,
      deals,
      affiliateLinks,
      blocks: layoutBlocks,
      posts,
      benchmarks,
    };
    const blob = new Blob([JSON.stringify(bundle, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'iqtools-wp-backup.json';
    link.click();
    URL.revokeObjectURL(url);
    setSettingsNotice('Downloaded iqtools-wp-backup.json.');
  }

  async function handleImportBackup(
    event: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as {
        siteConfig?: SiteConfigRecord;
        navbarConfig?: unknown;
        banners?: unknown;
        deals?: unknown;
        affiliateLinks?: unknown;
        blocks?: unknown;
        posts?: unknown;
      };

      if (parsed.siteConfig) {
        setSiteConfig(parsed.siteConfig);
      }
      if (parsed.navbarConfig) {
        const cleanNav = sanitizeNavbarConfig(parsed.navbarConfig);
        if (cleanNav) {
          setNavbarConfig(cleanNav);
          saveStoredNavbarConfig(cleanNav);
        }
      }
      if (parsed.banners) {
        const cleanBanners = sanitizeBanners(parsed.banners);
        setBanners(cleanBanners);
        saveStoredBanners(cleanBanners);
      }
      if (parsed.deals) {
        const cleanDeals = sanitizeDeals(parsed.deals);
        if (cleanDeals) {
          setDeals(cleanDeals);
          saveStoredDeals(cleanDeals);
        }
      }
      if (parsed.affiliateLinks) {
        const cleanLinks = sanitizeAffiliateLinks(parsed.affiliateLinks);
        if (cleanLinks) {
          setAffiliateLinks(cleanLinks);
          saveStoredAffiliateLinks(cleanLinks);
        }
      }
      if (parsed.blocks) {
        const cleanBlocks = sanitizeHomepageBlocks(parsed.blocks);
        if (cleanBlocks) {
          setLayoutBlocks(cleanBlocks);
          window.localStorage.setItem(
            LOCAL_LAYOUT_STORAGE_KEY,
            JSON.stringify(cleanBlocks)
          );
        }
      }
      if (parsed.posts) {
        const cleanPosts = sanitizePosts(parsed.posts);
        if (cleanPosts) {
          setPosts(cleanPosts);
          window.localStorage.setItem(
            LOCAL_POSTS_STORAGE_KEY,
            JSON.stringify(cleanPosts)
          );
        }
      }

      setSettingsNotice('Backup restored! Posts, Deals, Navbar, Layout & Banners are live.');
    } catch {
      setSettingsNotice('Could not read that JSON backup file. Make sure it is a valid IQTools backup.');
    } finally {
      if (importBackupRef.current) importBackupRef.current.value = '';
    }
  }

  function updateDealsLive(updater: (prev: DealOfferItem[]) => DealOfferItem[]) {
    setDeals((prev) => {
      const next = updater(prev);
      saveStoredDeals(next);
      return next;
    });
  }

  async function handlePublishToGitHub(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();
    setGhBusy(true);
    setGhResult(null);
    saveGitHubRepoSettings(ghSettings);

    const bundle = {
      publishedAt: new Date().toISOString(),
      siteConfig,
      navbarConfig,
      banners,
      deals,
      affiliateLinks,
      blocks: layoutBlocks,
      posts,
    };

    const res = await publishContentToGitHub({
      ...ghSettings,
      token: ghToken,
      content: bundle,
    });

    if (res.ok) {
      setGhResult({
        ok: true,
        message: `Committed (${res.commitSha}) to GitHub! Cloudflare Pages / Vercel will auto-deploy shortly.`,
        commitUrl: res.commitUrl,
      });
    } else {
      setGhResult({
        ok: false,
        message: res.error,
      });
    }
    setGhBusy(false);
  }

  if (authMode === 'loading') {
    return (
      <div className="mx-auto max-w-md px-6 py-20 text-center text-sm text-ink-muted">
        Loading IQTools WordPress Admin...
      </div>
    );
  }

  // WordPress-Style Centered Login Screen
  if (!token) {
    const isSetup = authMode === 'setup' || authMode === 'static-setup';
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-4 py-12">
        <div className="w-full max-w-md border border-stone-rule bg-white shadow-sm">
          <div className="bg-sky-jersey-gradient px-6 py-6 text-center text-white">
            <div className="mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-full border border-white/60 bg-white/20 text-sm font-bold">
              IQ
            </div>
            <h1 className="text-xl font-bold tracking-tight">
              {isSetup ? 'Setup IQTools Admin' : 'IQTools WP-Admin'}
            </h1>
            <p className="mt-1 text-xs text-white/90">
              {isSetup
                ? 'Create your administrator username and password.'
                : 'Sign in to manage posts, homepage blocks, and 2027 benchmarks.'}
            </p>
          </div>

          <form
            onSubmit={isSetup ? handleSetupSubmit : handleLoginSubmit}
            className="space-y-4 p-6"
            noValidate
          >
            {authError && (
              <div
                role="alert"
                className="border border-ink bg-limestone px-3.5 py-2.5 text-xs font-medium text-ink"
              >
                {authError}
              </div>
            )}

            <div className="space-y-1.5">
              <label
                htmlFor="admin-username"
                className="block text-xs font-bold text-ink"
              >
                Username
              </label>
              <input
                id="admin-username"
                type="text"
                autoComplete="username"
                value={usernameInput}
                onChange={(e) => setUsernameInput(e.target.value)}
                placeholder="e.g., admin"
                className="w-full border border-stone-rule bg-white px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="admin-password"
                className="block text-xs font-bold text-ink"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                autoComplete={isSetup ? 'new-password' : 'current-password'}
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder={isSetup ? 'Minimum 6 characters' : 'Enter password'}
                className="w-full border border-stone-rule bg-white px-3 py-2 text-sm text-ink"
                required
              />
            </div>

            {isSetup && (
              <div className="space-y-1.5">
                <label
                  htmlFor="admin-password-confirm"
                  className="block text-xs font-bold text-ink"
                >
                  Confirm Password
                </label>
                <input
                  id="admin-password-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPasswordInput}
                  onChange={(e) => setConfirmPasswordInput(e.target.value)}
                  placeholder="Re-enter password"
                  className="w-full border border-stone-rule bg-white px-3 py-2 text-sm text-ink"
                  required
                />
              </div>
            )}

            <button
              type="submit"
              disabled={authBusy}
              className="flex w-full items-center justify-center gap-2 bg-sky-jersey-gradient px-4 py-2.5 text-sm font-semibold text-white transition-opacity hover:opacity-95 disabled:opacity-60"
            >
              <KeyRound className="h-4 w-4" aria-hidden="true" />
              <span>
                {authBusy
                  ? 'Verifying...'
                  : isSetup
                    ? 'Create Account & Enter'
                    : 'Log In'}
              </span>
            </button>

            <div className="border-t border-stone-rule pt-3 text-center text-[11px] text-ink-muted">
              <Link
                href="/"
                className="font-semibold text-forest hover:underline hover:underline-offset-4"
              >
                ← Back to IQTools Website
              </Link>
            </div>
          </form>
        </div>
      </div>
    );
  }

  const publishedPostsCount = posts.filter((p) => p.status === 'published').length;
  const visibleBlocksCount = layoutBlocks.filter((b) => b.visible).length;

  // Authenticated Full-Width WordPress WP-Admin Shell
  return (
    <div className="flex min-h-screen flex-col bg-[#F0F2F5]">
      {/* Classic WordPress Slim Dark Admin Top Bar */}
      <div className="sticky top-0 z-30 flex h-11 items-center justify-between gap-3 bg-[#1D2327] px-4 text-xs text-slate-200 shadow-xs">
        <div className="flex flex-wrap items-center gap-4">
          <span className="inline-flex items-center gap-2 font-bold text-white">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-sky-jersey text-[10px] font-bold text-white">
              IQ
            </span>
            <span>IQTools Admin</span>
          </span>

          <Link
            href="/"
            className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-sky-light"
          >
            <MaterialIcon name="home" size={14} />
            <span>Visit Site</span>
            <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
          </Link>

          <button
            type="button"
            onClick={() => setSection('posts')}
            className="inline-flex items-center gap-1 text-slate-300 transition-colors hover:text-sky-light"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>New Post</span>
          </button>

          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            className="hidden items-center gap-1.5 rounded border border-slate-600 bg-slate-800/80 px-2.5 py-1 text-[11px] text-slate-300 transition-colors hover:border-sky-jersey hover:text-white sm:inline-flex"
          >
            <Search className="h-3 w-3" aria-hidden="true" />
            <span>Quick Jump</span>
            <kbd className="rounded bg-slate-700 px-1 font-mono text-[9px] text-sky-light">
              Ctrl+K
            </kbd>
          </button>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-slate-300">
            Howdy, <strong className="text-white">{activeUser}</strong>
          </span>
          <button
            type="button"
            onClick={() => {
              setToken(null);
              setActiveUser(null);
            }}
            className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Main WP-Admin Body: Left Vertical Dark Sidebar + Fluid Content Area */}
      <div className="flex flex-1 flex-col md:flex-row">
        {/* WordPress Left Sidebar */}
        <aside className="w-full shrink-0 bg-[#1D2327] text-slate-300 md:sticky md:top-11 md:h-[calc(100vh-44px)] md:w-52">
          <nav
            aria-label="WordPress Admin Menu"
            className="flex flex-row overflow-x-auto md:flex-col md:py-3"
          >
            {WP_SIDEBAR_ITEMS.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSection(item.id)}
                  className={`flex shrink-0 items-center gap-2.5 px-4 py-2.5 text-left text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#3898EC] text-white'
                      : 'text-slate-300 hover:bg-[#2C3338] hover:text-white'
                  }`}
                >
                  <MaterialIcon name={item.icon} size={17} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden border-t border-slate-700/70 p-4 text-[11px] text-slate-400 md:block">
            <div className="font-mono font-semibold text-sky-light">
              IQTools CMS 2027
            </div>
            <div className="mt-1">
              {publishedPostsCount} posts · {visibleBlocksCount} active blocks
            </div>
          </div>
        </aside>

        {/* Fluid Right Workspace Canvas */}
        <div className="min-w-0 flex-1 p-4 sm:p-6">
          {section === 'dashboard' && (
            <div className="space-y-6">
              <div>
                <h1 className="text-2xl font-bold text-ink">Dashboard</h1>
                <p className="text-xs text-ink-muted">
                  Welcome to your IQTools WordPress-style editorial workspace.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  {
                    label: 'Published Posts',
                    value: String(publishedPostsCount),
                    icon: 'article',
                    action: () => setSection('posts'),
                  },
                  {
                    label: 'Active Homepage Blocks',
                    value: `${visibleBlocksCount} / ${layoutBlocks.length}`,
                    icon: 'dashboard_customize',
                    action: () => setSection('builder'),
                  },
                  {
                    label: 'Active Banners & Ads',
                    value: String(banners.filter((b) => b.enabled).length),
                    icon: 'campaign',
                    action: () => setSection('banners'),
                  },
                  {
                    label: 'Active Edition',
                    value: siteConfig.editionPeriod,
                    icon: 'verified',
                    action: () => setSection('settings'),
                  },
                ].map((stat) => (
                  <button
                    key={stat.label}
                    type="button"
                    onClick={stat.action}
                    className="flex flex-col items-start justify-between gap-3 border border-stone-rule bg-white p-5 text-left transition-colors hover:border-sky-jersey"
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="text-xs font-semibold text-ink-muted">
                        {stat.label}
                      </span>
                      <MaterialIcon
                        name={stat.icon}
                        size={19}
                        className="text-sky-border"
                      />
                    </div>
                    <div className="font-mono text-2xl font-bold text-ink">
                      {stat.value}
                    </div>
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                <div className="space-y-3 border border-stone-rule bg-white p-5">
                  <h2 className="text-sm font-bold text-ink">Quick Actions</h2>
                  <div className="flex flex-wrap gap-2.5">
                    <button
                      type="button"
                      onClick={() => setSection('builder')}
                      className="inline-flex items-center gap-1.5 bg-sky-jersey-gradient px-4 py-2 text-xs font-semibold text-white"
                    >
                      <MaterialIcon name="dashboard_customize" size={16} />
                      <span>Open Homepage Page Builder</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('posts')}
                      className="inline-flex items-center gap-1.5 border border-forest bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-sky-soft"
                    >
                      <MaterialIcon name="article" size={16} />
                      <span>Manage Articles &amp; Posts</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSection('banners')}
                      className="inline-flex items-center gap-1.5 border border-sky-border bg-sky-soft px-4 py-2 text-xs font-semibold text-forest hover:bg-sky-jersey hover:text-white"
                    >
                      <MaterialIcon name="campaign" size={16} />
                      <span>Manage Banners &amp; Ads ({banners.filter((b) => b.enabled).length})</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-2 border border-stone-rule bg-white p-5">
                  <h2 className="text-sm font-bold text-ink">
                    2027 Monetization Checklist
                  </h2>
                  <ul className="space-y-1.5 text-xs text-ink-muted">
                    <li>• Organize AI Automation, Hosting 2027, and CPA blocks cleanly.</li>
                    <li>• Preview PC (1240px), Tablet (768px), and Mobile (390px) before publishing.</li>
                    <li>• Use 1-Click Publish to GitHub in Settings for $0 Cloudflare Pages auto-deploy.</li>
                  </ul>
                </div>
              </div>

              {/* WordPress Quick Draft + Recent Activity Row */}
              <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                {/* Classic WordPress Quick Draft */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleanTitle = quickDraftTitle.trim();
                    if (!cleanTitle) return;
                    const draft = createEmptyPost('AI & Automation');
                    const slug = slugifyTitle(cleanTitle);
                    const nextPost: EditorialPost = {
                      ...draft,
                      title: cleanTitle,
                      slug,
                      href: `/article?slug=${encodeURIComponent(slug)}`,
                      excerpt:
                        quickDraftNotes.trim() ||
                        'Quick draft saved from IQTools WordPress Dashboard.',
                      content: `## Draft Notes\n\n${
                        quickDraftNotes.trim() || 'Expand this 2027 guide...'
                      }`,
                      status: 'draft',
                    };
                    const nextPosts = [nextPost, ...posts];
                    setPosts(nextPosts);
                    try {
                      window.localStorage.setItem(
                        LOCAL_POSTS_STORAGE_KEY,
                        JSON.stringify(nextPosts)
                      );
                    } catch {
                      // Ignore
                    }
                    setQuickDraftTitle('');
                    setQuickDraftNotes('');
                    setQuickDraftSavedId(nextPost.id);
                  }}
                  className="space-y-3 border border-stone-rule bg-white p-5"
                >
                  <div className="flex items-center justify-between border-b border-stone-rule pb-2.5">
                    <h2 className="text-sm font-bold text-ink">Quick Draft</h2>
                    <span className="text-[11px] text-ink-muted">
                      Capture a 2027 post idea fast
                    </span>
                  </div>
                  <input
                    type="text"
                    value={quickDraftTitle}
                    onChange={(e) => setQuickDraftTitle(e.target.value)}
                    placeholder="Title (e.g., How to Get Approved on OGAds in 2027)"
                    className="w-full border border-stone-rule px-3 py-2 text-xs font-semibold text-ink"
                    required
                  />
                  <textarea
                    rows={3}
                    value={quickDraftNotes}
                    onChange={(e) => setQuickDraftNotes(e.target.value)}
                    placeholder="Jot down quick outline notes or target CPA / hosting angle..."
                    className="w-full resize-none border border-stone-rule px-3 py-2 text-xs text-ink"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <button
                      type="submit"
                      className="bg-sky-jersey-gradient px-4 py-1.5 text-xs font-bold text-white hover:opacity-95"
                    >
                      Save Draft
                    </button>
                    {quickDraftSavedId && (
                      <button
                        type="button"
                        onClick={() => {
                          setEditPostIdFromBuilder(quickDraftSavedId);
                          setSection('posts');
                        }}
                        className="text-xs font-bold text-forest hover:underline"
                      >
                        Draft saved! Open in Editor →
                      </button>
                    )}
                  </div>
                </form>

                {/* Classic WordPress Activity Feed */}
                <div className="space-y-3 border border-stone-rule bg-white p-5">
                  <div className="flex items-center justify-between border-b border-stone-rule pb-2.5">
                    <h2 className="text-sm font-bold text-ink">
                      Recent Activity
                    </h2>
                    <button
                      type="button"
                      onClick={() => setSection('posts')}
                      className="text-[11px] font-bold text-forest hover:underline"
                    >
                      View all posts
                    </button>
                  </div>
                  <div className="divide-y divide-stone-rule">
                    {posts
                      .filter((p) => p.status !== 'trash')
                      .slice(0, 5)
                      .map((p) => (
                        <div
                          key={p.id}
                          className="flex items-center justify-between gap-3 py-2.5 first:pt-0 last:pb-0 text-xs"
                        >
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => {
                                setEditPostIdFromBuilder(p.id);
                                setSection('posts');
                              }}
                              className="line-clamp-1 text-left font-semibold text-ink hover:text-forest hover:underline"
                            >
                              {p.title}
                            </button>
                            <div className="text-[10px] text-ink-muted">
                              {p.category} · {p.date}
                            </div>
                          </div>
                          <span
                            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              p.status === 'published'
                                ? 'bg-sky-soft text-forest'
                                : p.status === 'scheduled'
                                  ? 'bg-amber-50 text-amber-700'
                                  : 'bg-limestone text-ink-muted'
                            }`}
                          >
                            {p.status}
                          </span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}

          {section === 'posts' && (
            <WpAdminPostsManager
              posts={posts}
              onPostsChange={(next) => setPosts(next)}
              initialEditPostId={editPostIdFromBuilder}
              onConsumeInitialEdit={() => setEditPostIdFromBuilder(null)}
            />
          )}

          {section === 'media' && <WpAdminMediaLibrary posts={posts} />}

          {section === 'builder' && (
            <AdminPageBuilder
              token={token}
              storageMode={storageMode}
              initialBlocks={layoutBlocks}
              lead={leadEval}
              benchmarks={benchmarks}
              siteConfig={siteConfig}
              posts={posts}
              navbarConfig={navbarConfig}
              onBlocksSaved={(saved) => setLayoutBlocks(saved)}
              onPostsChange={(nextPosts) => setPosts(nextPosts)}
              onNavbarChange={(nextNav) => setNavbarConfig(nextNav)}
              onEditFullArticle={(postId) => {
                setEditPostIdFromBuilder(postId);
                setSection('posts');
              }}
            />
          )}

          {section === 'banners' && (
            <WpAdminBannersManager
              banners={banners}
              onBannersPublished={(next) => setBanners(next)}
              blocks={layoutBlocks}
              lead={leadEval}
              benchmarks={benchmarks}
              siteConfig={siteConfig}
              posts={posts}
              navbarConfig={navbarConfig}
            />
          )}

          {section === 'affiliates' && (
            <WpAdminAffiliateLinks
              links={affiliateLinks}
              onLinksChange={(next) => setAffiliateLinks(next)}
            />
          )}

          {false && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              <form
                onSubmit={handleAddBenchmark}
                className="space-y-3.5 border border-stone-rule bg-white p-5 lg:col-span-5"
              >
                <h2 className="border-b border-stone-rule pb-2.5 text-sm font-bold text-ink">
                  Add 2027 Benchmark / CPA Network
                </h2>
                {bmNotice && (
                  <div className="flex items-center gap-2 border border-forest bg-sky-soft px-3 py-2 text-xs font-semibold text-forest">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>{bmNotice}</span>
                  </div>
                )}
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">
                    Tool / Host / Network Name
                  </label>
                  <input
                    type="text"
                    value={toolName}
                    onChange={(e) => setToolName(e.target.value)}
                    placeholder="e.g., Kinsta Managed Cloud"
                    className="w-full border border-stone-rule px-3 py-2 text-xs text-ink"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Category
                    </label>
                    <select
                      value={bmCategory}
                      onChange={(e) => setBmCategory(e.target.value)}
                      className="w-full border border-stone-rule bg-white px-2.5 py-2 text-xs text-ink"
                    >
                      <option value="Workflow Automation">AI &amp; Automation</option>
                      <option value="Web Hosting 2027">Web Hosting 2027</option>
                      <option value="Make Money & CPA">Make Money &amp; CPA</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Price / Payout
                    </label>
                    <input
                      type="text"
                      value={monthlyCostUsd}
                      onChange={(e) => setMonthlyCostUsd(e.target.value)}
                      placeholder="$28.00 or $100 Min"
                      className="w-full border border-stone-rule px-2.5 py-2 font-mono text-xs text-ink"
                      required
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Plan / Tier
                    </label>
                    <input
                      type="text"
                      value={tierLabel}
                      onChange={(e) => setTierLabel(e.target.value)}
                      placeholder="Pro Monthly"
                      className="w-full border border-stone-rule px-2.5 py-2 text-xs text-ink"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-ink">
                      Key Metric
                    </label>
                    <input
                      type="text"
                      value={costPer10kOps}
                      onChange={(e) => setCostPer10kOps(e.target.value)}
                      placeholder="99.99% Uptime"
                      className="w-full border border-stone-rule px-2.5 py-2 font-mono text-xs text-ink"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">
                    Official / Affiliate URL
                  </label>
                  <input
                    type="url"
                    value={officialUrl}
                    onChange={(e) => setOfficialUrl(e.target.value)}
                    placeholder="https://vendor.com/?ref=iqtools"
                    className="w-full border border-stone-rule px-3 py-2 text-xs text-ink"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-ink">
                    Short Audit Verdict
                  </label>
                  <textarea
                    rows={2}
                    value={auditVerdict}
                    onChange={(e) => setAuditVerdict(e.target.value)}
                    placeholder="Fastest managed hosting for affiliate sites."
                    className="w-full resize-none border border-stone-rule px-3 py-2 text-xs text-ink"
                    required
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-ink">
                  <input
                    type="checkbox"
                    checked={isAffiliatePartner}
                    onChange={(e) => setIsAffiliatePartner(e.target.checked)}
                    className="h-4 w-4 accent-forest"
                  />
                  <span>Affiliate partner (rel=&quot;sponsored&quot;)</span>
                </label>
                <button
                  type="submit"
                  className="w-full bg-sky-jersey-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  Add to Benchmark Ledger
                </button>
              </form>

              <div className="space-y-3 lg:col-span-7">
                <h2 className="text-sm font-bold text-ink">
                  Active Benchmark Records ({benchmarks.length})
                </h2>
                <div className="divide-y divide-stone-rule border border-stone-rule bg-white">
                  {benchmarks.map((row) => (
                    <div
                      key={row.id}
                      className="flex items-start justify-between gap-4 p-4"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2 text-xs">
                          <strong className="text-ink">{row.toolName}</strong>
                          <span className="font-mono font-bold text-forest">
                            {row.monthlyCostUsd}
                          </span>
                          <span className="text-ink-muted">· {row.category}</span>
                        </div>
                        <p className="text-xs text-ink-muted">{row.auditVerdict}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleDeleteBenchmark(row.id)}
                        aria-label={`Delete ${row.toolName}`}
                        className="flex h-7 w-7 shrink-0 items-center justify-center border border-stone-rule text-ink-muted hover:border-ink hover:text-ink"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {section === 'settings' && (
            <div className="max-w-2xl space-y-5 border border-stone-rule bg-white p-6">
              <h2 className="border-b border-stone-rule pb-3 text-base font-bold text-ink">
                Site Settings &amp; Backup Export
              </h2>

              {settingsNotice && (
                <div className="flex items-center gap-2 border border-forest bg-sky-soft px-4 py-2.5 text-xs font-semibold text-forest">
                  <Check className="h-4 w-4" aria-hidden="true" />
                  <span>{settingsNotice}</span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-ink">
                    Issue Label
                  </label>
                  <input
                    type="text"
                    value={siteConfig.issueLabel}
                    onChange={(e) =>
                      setSiteConfig({ ...siteConfig, issueLabel: e.target.value })
                    }
                    className="w-full border border-stone-rule px-3 py-2 font-mono text-xs text-ink"
                  />
                </div>
                <div className="space-y-1">
                  <label className="block text-xs font-bold text-ink">
                    Edition Period
                  </label>
                  <input
                    type="text"
                    value={siteConfig.editionPeriod}
                    onChange={(e) =>
                      setSiteConfig({
                        ...siteConfig,
                        editionPeriod: e.target.value,
                      })
                    }
                    className="w-full border border-stone-rule px-3 py-2 text-xs text-ink"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-ink">
                  Google AdSense Publisher ID
                </label>
                <input
                  type="text"
                  value={siteConfig.adsensePublisherId}
                  onChange={(e) =>
                    setSiteConfig({
                      ...siteConfig,
                      adsensePublisherId: e.target.value,
                    })
                  }
                  className="w-full border border-stone-rule px-3 py-2 font-mono text-xs text-ink"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 border-t border-stone-rule pt-4">
                <button
                  type="button"
                  onClick={handleExportBackup}
                  className="inline-flex items-center gap-2 bg-sky-jersey-gradient px-4 py-2 text-xs font-semibold text-white hover:opacity-95"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Export Full JSON Backup</span>
                </button>

                <input
                  ref={importBackupRef}
                  type="file"
                  accept="application/json,.json"
                  onChange={handleImportBackup}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => importBackupRef.current?.click()}
                  className="inline-flex items-center gap-2 border border-forest bg-white px-4 py-2 text-xs font-semibold text-forest hover:bg-sky-soft"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Import JSON Backup</span>
                </button>
              </div>

              {/* Velocity-Style 1-Click Publish to GitHub (Cloudflare Auto-Deploy) */}
              <form
                onSubmit={handlePublishToGitHub}
                className="overflow-hidden border border-sky-border/50 bg-white"
              >
                <div className="bg-sky-jersey-gradient px-4 py-3 text-white">
                  <div className="flex items-center gap-2">
                    <CloudUpload className="h-4 w-4" aria-hidden="true" />
                    <h3 className="text-sm font-bold">
                      1-Click Publish to GitHub (Cloudflare Auto-Deploy)
                    </h3>
                  </div>
                  <p className="mt-0.5 text-[11px] text-white/90">
                    Commits your Posts, Deals, Navbar, Banners &amp; Layout directly
                    to GitHub for $0 zero-database publishing.
                  </p>
                </div>

                <div className="space-y-3 p-4">
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-ink">
                        GitHub Owner / Username
                      </label>
                      <input
                        type="text"
                        value={ghSettings.owner}
                        onChange={(e) =>
                          setGhSettings({ ...ghSettings, owner: e.target.value })
                        }
                        placeholder="e.g., F1R0S"
                        className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                        required
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-ink">
                        Repository Name
                      </label>
                      <input
                        type="text"
                        value={ghSettings.repo}
                        onChange={(e) =>
                          setGhSettings({ ...ghSettings, repo: e.target.value })
                        }
                        placeholder="IQtools"
                        className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-ink">
                        Branch
                      </label>
                      <input
                        type="text"
                        value={ghSettings.branch}
                        onChange={(e) =>
                          setGhSettings({ ...ghSettings, branch: e.target.value })
                        }
                        placeholder="main"
                        className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-ink">
                        Target JSON File Path
                      </label>
                      <input
                        type="text"
                        value={ghSettings.filePath}
                        onChange={(e) =>
                          setGhSettings({
                            ...ghSettings,
                            filePath: e.target.value,
                          })
                        }
                        placeholder="data/iqtools-content.json"
                        className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-ink">
                      GitHub Personal Access Token (Memory-Only · Never Saved)
                    </label>
                    <input
                      type="password"
                      value={ghToken}
                      onChange={(e) => setGhToken(e.target.value)}
                      placeholder="github_pat_... (Fine-Grained token with Contents: Read & Write)"
                      className="w-full border border-stone-rule px-2.5 py-1.5 font-mono text-xs text-ink"
                      required
                    />
                  </div>

                  {ghResult && (
                    <div
                      className={`border px-3 py-2 text-xs font-semibold ${
                        ghResult.ok
                          ? 'border-forest bg-sky-soft text-forest'
                          : 'border-red-200 bg-red-50 text-red-700'
                      }`}
                    >
                      <span>{ghResult.message}</span>
                      {ghResult.commitUrl && (
                        <a
                          href={ghResult.commitUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="ml-2 underline"
                        >
                          View Commit ↗
                        </a>
                      )}
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={ghBusy}
                    className="inline-flex items-center gap-2 bg-sky-jersey-gradient px-4 py-2 text-xs font-bold text-white hover:opacity-95 disabled:opacity-60"
                  >
                    <CloudUpload className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>
                      {ghBusy ? 'Committing to GitHub...' : 'Publish Live to GitHub'}
                    </span>
                  </button>
                </div>
              </form>

              {/* Lifehacker Deals & Top 2027 Offers Quick Manager */}
              <div className="space-y-3 border-t border-stone-rule pt-5">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-ink">
                      Deals &amp; Top 2027 Offers ({deals.length})
                    </h3>
                    <p className="text-[11px] text-ink-muted">
                      Controls the cards inside your Lifehacker-style Deals homepage section.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      updateDealsLive((prev) => [...prev, createNewDeal()])
                    }
                    className="inline-flex items-center gap-1 border border-forest bg-forest px-3 py-1.5 text-xs font-semibold text-white hover:bg-forest-hover"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>Add Deal</span>
                  </button>
                </div>

                <div className="space-y-2.5">
                  {deals.map((deal) => (
                    <div
                      key={deal.id}
                      className="space-y-2 border border-stone-rule bg-limestone/40 p-3"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={deal.title}
                          onChange={(e) =>
                            updateDealsLive((prev) =>
                              prev.map((d) =>
                                d.id === deal.id
                                  ? { ...d, title: e.target.value }
                                  : d
                              )
                            )
                          }
                          placeholder="Offer title"
                          className="flex-1 border border-stone-rule bg-white px-2.5 py-1 text-xs font-bold text-ink"
                        />
                        <input
                          type="text"
                          value={deal.badge}
                          onChange={(e) =>
                            updateDealsLive((prev) =>
                              prev.map((d) =>
                                d.id === deal.id
                                  ? { ...d, badge: e.target.value.toUpperCase() }
                                  : d
                              )
                            )
                          }
                          placeholder="75% OFF"
                          className="w-28 border border-stone-rule bg-white px-2 py-1 text-[11px] font-semibold text-forest"
                        />
                        <button
                          type="button"
                          aria-label="Delete deal"
                          onClick={() =>
                            updateDealsLive((prev) =>
                              prev.filter((d) => d.id !== deal.id)
                            )
                          }
                          className="flex h-7 w-7 shrink-0 items-center justify-center border border-stone-rule bg-white text-ink-muted hover:text-red-600"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={deal.priceOrPayout}
                          onChange={(e) =>
                            updateDealsLive((prev) =>
                              prev.map((d) =>
                                d.id === deal.id
                                  ? { ...d, priceOrPayout: e.target.value }
                                  : d
                              )
                            )
                          }
                          placeholder="$7.99 / mo"
                          className="border border-stone-rule bg-white px-2 py-1 font-mono text-xs text-ink"
                        />
                        <input
                          type="text"
                          value={deal.ctaLabel}
                          onChange={(e) =>
                            updateDealsLive((prev) =>
                              prev.map((d) =>
                                d.id === deal.id
                                  ? { ...d, ctaLabel: e.target.value }
                                  : d
                              )
                            )
                          }
                          placeholder="CTA Button Text"
                          className="border border-stone-rule bg-white px-2 py-1 text-xs text-ink"
                        />
                        <input
                          type="text"
                          value={deal.href}
                          onChange={(e) =>
                            updateDealsLive((prev) =>
                              prev.map((d) =>
                                d.id === deal.id
                                  ? { ...d, href: e.target.value }
                                  : d
                              )
                            )
                          }
                          placeholder="https://... or /blog/..."
                          className="border border-stone-rule bg-white px-2 py-1 font-mono text-[11px] text-ink"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* WordPress Admin Ctrl+K Command Palette */}
      <WpCommandPalette
        isOpen={commandPaletteOpen}
        posts={posts}
        onClose={() => setCommandPaletteOpen(false)}
        onExecute={(action) => {
          if (action.type === 'navigate') {
            setSection(action.section as WpSection);
          } else if (action.type === 'edit-post') {
            setEditPostIdFromBuilder(action.postId);
            setSection('posts');
          } else if (action.type === 'export-backup') {
            handleExportBackup();
          } else if (action.type === 'visit-site') {
            window.open('/', '_blank', 'noopener,noreferrer');
          }
        }}
      />
    </div>
  );
}