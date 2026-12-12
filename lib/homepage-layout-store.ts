import fs from 'fs';
import path from 'path';
import {
  cloneDefaultBlocks,
  sanitizeHomepageBlocks,
  type HomepageBlock,
} from '@/lib/homepage-layout-schema';

const DATA_DIR = path.join(process.cwd(), 'data');
const LAYOUT_FILE = path.join(DATA_DIR, 'homepage-layout.json');

interface LayoutStoreGlobal {
  blocks?: HomepageBlock[];
  loadedFromDisk?: boolean;
}

const globalForLayout = globalThis as unknown as {
  __iqtoolsHomepageLayout?: LayoutStoreGlobal;
};

function getState(): LayoutStoreGlobal {
  if (!globalForLayout.__iqtoolsHomepageLayout) {
    globalForLayout.__iqtoolsHomepageLayout = {};
  }
  return globalForLayout.__iqtoolsHomepageLayout;
}

function readFromDisk(): HomepageBlock[] | null {
  try {
    if (!fs.existsSync(LAYOUT_FILE)) return null;
    const raw = fs.readFileSync(LAYOUT_FILE, 'utf8');
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeHomepageBlocks(parsed);
  } catch {
    return null;
  }
}

function writeToDisk(blocks: HomepageBlock[]): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LAYOUT_FILE, JSON.stringify(blocks, null, 2), 'utf8');
  } catch {
    // Fallback cleanly to in-memory state on read-only filesystems
  }
}

export function getHomepageLayout(): HomepageBlock[] {
  const state = getState();
  if (!state.loadedFromDisk) {
    const diskBlocks = readFromDisk();
    state.blocks = diskBlocks ?? cloneDefaultBlocks();
    state.loadedFromDisk = true;
  }
  return (state.blocks ?? cloneDefaultBlocks()).map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
}

export function saveHomepageLayout(blocks: HomepageBlock[]): HomepageBlock[] {
  const state = getState();
  const next = blocks.map((block) => ({
    ...block,
    styles: { ...block.styles },
  }));
  state.blocks = next;
  state.loadedFromDisk = true;
  writeToDisk(next);
  return next;
}

export function resetHomepageLayout(): HomepageBlock[] {
  const defaults = cloneDefaultBlocks();
  return saveHomepageLayout(defaults);
}