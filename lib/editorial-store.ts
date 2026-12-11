import {
  COMMERCIAL_INDEX_BENCHMARKS,
  LEAD_EVALUATION,
  PUBLICATION_META,
  type BenchmarkRow,
  type EditorialEvaluation,
} from '@/lib/editorial-data';

export interface SiteConfigRecord {
  adsensePublisherId: string;
  issueLabel: string;
  editionPeriod: string;
}

interface EditorialStoreState {
  benchmarks: BenchmarkRow[];
  leadEvaluation: EditorialEvaluation;
  siteConfig: SiteConfigRecord;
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
