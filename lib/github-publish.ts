export interface GitHubRepoSettings {
  owner: string;
  repo: string;
  branch: string;
  filePath: string;
}

export interface GitHubPublishPayload extends GitHubRepoSettings {
  token: string;
  content: unknown;
  commitMessage?: string;
}

export const LOCAL_GITHUB_SETTINGS_KEY = 'iqtools_github_repo_v1';

export const DEFAULT_GITHUB_SETTINGS: GitHubRepoSettings = {
  owner: '',
  repo: 'IQtools',
  branch: 'main',
  filePath: 'data/iqtools-content.json',
};

export function loadGitHubRepoSettings(): GitHubRepoSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_GITHUB_SETTINGS };
  try {
    const raw = window.localStorage.getItem(LOCAL_GITHUB_SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_GITHUB_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<GitHubRepoSettings>;
    return {
      owner: typeof parsed.owner === 'string' ? parsed.owner.trim() : '',
      repo:
        typeof parsed.repo === 'string' && parsed.repo.trim()
          ? parsed.repo.trim()
          : DEFAULT_GITHUB_SETTINGS.repo,
      branch:
        typeof parsed.branch === 'string' && parsed.branch.trim()
          ? parsed.branch.trim()
          : DEFAULT_GITHUB_SETTINGS.branch,
      filePath:
        typeof parsed.filePath === 'string' && parsed.filePath.trim()
          ? parsed.filePath.trim().replace(/^\/+/, '')
          : DEFAULT_GITHUB_SETTINGS.filePath,
    };
  } catch {
    return { ...DEFAULT_GITHUB_SETTINGS };
  }
}

export function saveGitHubRepoSettings(settings: GitHubRepoSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(
      LOCAL_GITHUB_SETTINGS_KEY,
      JSON.stringify({
        owner: settings.owner.trim(),
        repo: settings.repo.trim(),
        branch: settings.branch.trim() || 'main',
        filePath:
          settings.filePath.trim().replace(/^\/+/, '') ||
          DEFAULT_GITHUB_SETTINGS.filePath,
      })
    );
  } catch {
    // Ignore storage errors
  }
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const chunk = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...chunk);
  }
  return btoa(binary);
}

export async function publishContentToGitHub(
  payload: GitHubPublishPayload
): Promise<
  | { ok: true; commitUrl: string; commitSha: string }
  | { ok: false; error: string }
> {
  const owner = payload.owner.trim();
  const repo = payload.repo.trim();
  const branch = payload.branch.trim() || 'main';
  const filePath = payload.filePath.trim().replace(/^\/+/, '');
  const token = payload.token.trim();

  if (!owner || !repo || !filePath) {
    return {
      ok: false,
      error: 'Enter your GitHub Owner, Repository name, and File Path.',
    };
  }
  if (!token) {
    return {
      ok: false,
      error: 'Enter a GitHub Fine-Grained Personal Access Token (Contents: Read & Write).',
    };
  }

  const encodedPath = filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
  const endpoint = `https://api.github.com/repos/${encodeURIComponent(
    owner
  )}/${encodeURIComponent(repo)}/contents/${encodedPath}`;

  const headers: Record<string, string> = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${token}`,
    'X-GitHub-Api-Version': '2022-11-28',
  };

  try {
    // 1. Check if file already exists to obtain its SHA
    let existingSha: string | undefined;
    const checkRes = await fetch(
      `${endpoint}?ref=${encodeURIComponent(branch)}`,
      { headers, cache: 'no-store' }
    );

    if (checkRes.ok) {
      const existingData = (await checkRes.json()) as { sha?: string };
      existingSha = existingData.sha;
    } else if (checkRes.status !== 404) {
      const errData = (await checkRes.json().catch(() => ({}))) as {
        message?: string;
      };
      return {
        ok: false,
        error:
          errData.message ||
          `GitHub returned ${checkRes.status}. Verify repo name and token permissions.`,
      };
    }

    // 2. Commit updated JSON content
    const jsonString = JSON.stringify(payload.content, null, 2);
    const putRes = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        ...headers,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        message:
          payload.commitMessage ||
          `chore(iqtools): publish CMS content (${new Date().toISOString().slice(0, 16)})`,
        content: encodeUtf8ToBase64(jsonString),
        branch,
        ...(existingSha ? { sha: existingSha } : {}),
      }),
    });

    const resultData = (await putRes.json().catch(() => ({}))) as {
      message?: string;
      commit?: { sha?: string; html_url?: string };
    };

    if (!putRes.ok) {
      return {
        ok: false,
        error:
          resultData.message ||
          `GitHub commit failed (${putRes.status}). Ensure your token has Contents: Read & Write.`,
      };
    }

    return {
      ok: true,
      commitSha: resultData.commit?.sha?.slice(0, 7) || 'committed',
      commitUrl:
        resultData.commit?.html_url ||
        `https://github.com/${owner}/${repo}/commits/${branch}`,
    };
  } catch {
    return {
      ok: false,
      error: 'Network error while connecting to GitHub API.',
    };
  }
}