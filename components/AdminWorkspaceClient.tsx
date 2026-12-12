'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  KeyRound,
  LogOut,
  Shield,
} from 'lucide-react';
import AdminPageBuilder from '@/components/AdminPageBuilder';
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

type AuthMode = 'loading' | 'setup' | 'claimed' | 'env' | 'static-setup' | 'static-login';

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

function loadStaticBlocks(): HomepageBlock[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_LAYOUT_STORAGE_KEY);
    if (!raw) return cloneDefaultBlocks();
    const parsed = sanitizeHomepageBlocks(JSON.parse(raw));
    return parsed ?? cloneDefaultBlocks();
  } catch {
    return cloneDefaultBlocks();
  }
}

export default function AdminWorkspaceClient() {
  const [authMode, setAuthMode] = useState<AuthMode>('loading');
  const [storageMode, setStorageMode] = useState<'server' | 'static'>('static');
  const [token, setToken] = useState<string | null>(null);
  const [activeUser, setActiveUser] = useState<string | null>(null);

  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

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

  useEffect(() => {
    let active = true;

    async function detectAuthBackend() {
      try {
        const res = await fetch('/api/admin/auth', { cache: 'no-store' });
        if (res.ok) {
          const data = (await res.json()) as { mode?: 'setup' | 'claimed' | 'env' };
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

  async function loadServerData(bearerToken: string) {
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
      // Fallback cleanly to local blocks
    }
    setLayoutBlocks(loadStaticBlocks());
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
        await loadServerData(data.token);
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
        setLayoutBlocks(loadStaticBlocks());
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
        await loadServerData(data.token);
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
        setLayoutBlocks(loadStaticBlocks());
      }
    } catch {
      setAuthError('Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  }

  function handleSignOut() {
    setToken(null);
    setActiveUser(null);
  }

  if (authMode === 'loading') {
    return (
      <div className="border border-stone-rule bg-limestone/60 p-8 text-sm text-ink-muted">
        Checking IQTools admin access...
      </div>
    );
  }

  if (!token) {
    const isSetup = authMode === 'setup' || authMode === 'static-setup';
    return (
      <div className="mx-auto max-w-lg border border-stone-rule bg-white">
        <div className="border-b border-stone-rule bg-limestone px-6 py-5">
          <div className="flex items-center gap-2.5">
            <KeyRound
              className="h-5 w-5 shrink-0 text-forest"
              aria-hidden="true"
            />
            <h2 className="text-xl font-bold text-ink">
              {isSetup
                ? 'Initialize IQTools Admin Account'
                : 'IQTools Admin Sign-In'}
            </h2>
          </div>
          <p className="mt-1 text-xs leading-relaxed text-ink-muted">
            {isSetup
              ? 'Create your administrator username and password to unlock the Homepage Page Builder.'
              : 'Enter your administrator username and password to edit the IQTools homepage layout.'}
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
              className="border border-ink bg-limestone px-3.5 py-2.5 text-sm text-ink"
            >
              {authError}
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="admin-username"
              className="block text-xs font-semibold text-ink"
            >
              Username
            </label>
            <input
              id="admin-username"
              type="text"
              autoComplete="username"
              value={usernameInput}
              onChange={(e) => setUsernameInput(e.target.value)}
              placeholder="e.g., iqtools.admin"
              className="w-full border border-stone-rule bg-white px-3 py-2 text-sm text-ink"
              required
            />
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="admin-password"
              className="block text-xs font-semibold text-ink"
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
                className="block text-xs font-semibold text-ink"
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
            className="w-full bg-sky-jersey-gradient px-4 py-2.5 text-sm font-semibold text-white transition-opacity duration-150 hover:opacity-95 disabled:opacity-60"
          >
            {authBusy
              ? 'Verifying...'
              : isSetup
                ? 'Create Admin & Open Page Builder'
                : 'Sign In to Page Builder'}
          </button>

          <p className="border-t border-stone-rule pt-4 text-[11px] leading-relaxed text-ink-muted">
            Mode:{' '}
            <span className="font-mono font-semibold text-forest">
              {storageMode === 'server'
                ? 'Live Server API'
                : 'Static Browser Mode (GitHub Pages Ready)'}
            </span>
          </p>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border border-stone-rule bg-limestone px-5 py-4">
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Shield className="h-4 w-4 shrink-0 text-forest" aria-hidden="true" />
          <span className="font-semibold text-ink">
            Signed in as {activeUser}
          </span>
          <span aria-hidden="true" className="text-ink-muted">
            ·
          </span>
          <span className="font-mono text-xs text-forest">
            {storageMode === 'server'
              ? 'Server Sync Active'
              : 'Static Local Storage Mode'}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 border border-stone-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:border-forest hover:text-forest"
          >
            <span>View Live Site</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 border border-ink bg-white px-3 py-1.5 text-xs font-semibold text-ink transition-colors duration-150 hover:bg-sky-soft"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      <AdminPageBuilder
        token={token}
        storageMode={storageMode}
        initialBlocks={layoutBlocks}
        lead={leadEval}
        benchmarks={benchmarks}
        siteConfig={siteConfig}
        onBlocksSaved={(saved) => setLayoutBlocks(saved)}
      />
    </div>
  );
}