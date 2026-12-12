import fs from 'fs';
import path from 'path';
import {
  COMMERCIAL_INDEX_BENCHMARKS,
  LEAD_EVALUATION,
  PUBLICATION_META,
  type BenchmarkRow,
  type EditorialEvaluation,
} from '@/lib/editorial-data';
import {
  cloneHomepageBlocks,
  DEFAULT_HOMEPAGE_BLOCKS,
  validateHomepageBlocks,
  type HomepageBlockConfig,
} from '@/lib/homepage-blocks';

const LAYOUT_FILE_PATH = path.join(process.cwd(), '.data', 'homepage-layout.json');

function readBlocksFromDisk(): HomepageBlockConfig[] | null {
  try {
    if (!fs.existsSync(LAYOUT_FILE_PATH)) return null;
    const raw = fs.readFileSync(LAYOUT_FILE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    const validated = validateHomepageBlocks(parsed);
    return validated.ok ? validated.blocks : null;
  } catch {
    return null;
  }
}

function writeBlocksToDisk(blocks: HomepageBlockConfig[]): void {
  try {
    fs.mkdirSync(path.dirname(LAYOUT_FILE_PATH), { recursive: true });
    fs.writeFileSync(LAYOUT_FILE_PATH, JSON.stringify(blocks, null, 2), 'utf8');
  } catch {
    // Gracefully fall back to in-memory persistence on read-only runtimes
  }
}

export interface SiteConfigRecord {
  adsensePublisherId: string;
  issueLabel: string;
  editionPeriod: string;
}

interface EditorialStoreState {
  benchmarks: BenchmarkRow[];
  leadEvaluation: EditorialEvaluation;
  siteConfig: SiteConfigRecord;
  homepageBlocks: HomepageBlockConfig[];
}

const globalForStore = globalThis as unknown as {
  __index2027Store?: EditorialStoreState;
};

function getStore(): EditorialStoreState {
  if (!globalForStore.__index2027Store) {
    globalForStore.__index2027Store = {
      benchmarks: COMMERCIAL_INDEX_BENCHMARKS.map((row) => ({ ...row })),
      leadEvaluation: {
        ...LEAD_EVALUATION,
        keyFindings: LEAD_EVALUATION.keyFindings.map((f) => ({ ...f })),
        bodyParagraphs: [...LEAD_EVALUATION.bodyParagraphs],
      },
      siteConfig: {
        adsensePublisherId: 'pub-0000000000000000',
        issueLabel: PUBLICATION_META.issueLabel,
        editionPeriod: PUBLICATION_META.editionPeriod,
      },
      homepageBlocks:
        readBlocksFromDisk() ?? cloneHomepageBlocks(DEFAULT_HOMEPAGE_BLOCKS),
    };
  }
  return globalForStore.__index2027Store;
}

export function getBenchmarks(): BenchmarkRow[] {
  return getStore().benchmarks;
}

export function addBenchmark(row: BenchmarkRow): BenchmarkRow {
  const store = getStore();
  store.benchmarks = [row, ...store.benchmarks];
  return row;
}

export function deleteBenchmark(id: string): boolean {
  const store = getStore();
  const prevLen = store.benchmarks.length;
  store.benchmarks = store.benchmarks.filter((item) => item.id !== id);
  return store.benchmarks.length < prevLen;
}

export function getLeadEvaluation(): EditorialEvaluation {
  return getStore().leadEvaluation;
}

export function updateLeadEvaluation(partial: {
  title: string;
  subtitle: string;
  deck: string;
  category: string;
  updatedDate: string;
}): EditorialEvaluation {
  const store = getStore();
  store.leadEvaluation = {
    ...store.leadEvaluation,
    ...partial,
  };
  return store.leadEvaluation;
}

export function getSiteConfig(): SiteConfigRecord {
  return getStore().siteConfig;
}

export function updateSiteConfig(partial: Partial<SiteConfigRecord>): SiteConfigRecord {
  const store = getStore();
  store.siteConfig = {
    ...store.siteConfig,
    ...partial,
  };
  return store.siteConfig;
}

export function getHomepageBlocks(): HomepageBlockConfig[] {
  const store = getStore();
  if (!store.homepageBlocks || store.homepageBlocks.length === 0) {
    store.homepageBlocks =
      readBlocksFromDisk() ?? cloneHomepageBlocks(DEFAULT_HOMEPAGE_BLOCKS);
  }
  return cloneHomepageBlocks(store.homepageBlocks);
}

export function updateHomepageBlocks(
  blocks: HomepageBlockConfig[]
): HomepageBlockConfig[] {
  const store = getStore();
  store.homepageBlocks = cloneHomepageBlocks(blocks);
  writeBlocksToDisk(store.homepageBlocks);
  return cloneHomepageBlocks(store.homepageBlocks);
}

export function resetHomepageBlocks(): HomepageBlockConfig[] {
  const defaults = cloneHomepageBlocks(DEFAULT_HOMEPAGE_BLOCKS);
  return updateHomepageBlocks(defaults);
}
