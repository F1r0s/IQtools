export interface MediaLibraryItem {
  id: string;
  name: string;
  dataUrl: string;
  addedAt: string;
  sizeKb: number;
}

export const LOCAL_MEDIA_STORAGE_KEY = 'iqtools_media_v1';
export const MEDIA_UPDATED_EVENT = 'iqtools-media-updated';

export function estimateDataUrlKb(url: string): number {
  if (!url.startsWith('data:')) return 0;
  const base64Part = url.split(',')[1] ?? '';
  return Math.max(1, Math.round((base64Part.length * 3) / 4 / 1024));
}

export function sanitizeMediaItems(input: unknown): MediaLibraryItem[] {
  if (!Array.isArray(input)) return [];
  const cleaned: MediaLibraryItem[] = [];

  for (let i = 0; i < input.length; i++) {
    const raw = input[i] as Partial<MediaLibraryItem> | null;
    if (!raw || typeof raw !== 'object') continue;
    if (
      typeof raw.dataUrl !== 'string' ||
      (!raw.dataUrl.startsWith('data:image/') &&
        !raw.dataUrl.startsWith('https://') &&
        !raw.dataUrl.startsWith('http://') &&
        !raw.dataUrl.startsWith('/'))
    ) {
      continue;
    }

    cleaned.push({
      id:
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim().slice(0, 48)
          : `media-${i + 1}`,
      name:
        typeof raw.name === 'string' && raw.name.trim()
          ? raw.name.trim().slice(0, 80)
          : `Image ${i + 1}`,
      dataUrl: raw.dataUrl.trim(),
      addedAt:
        typeof raw.addedAt === 'string' && raw.addedAt.trim()
          ? raw.addedAt.trim().slice(0, 32)
          : new Date().toISOString().slice(0, 10),
      sizeKb:
        typeof raw.sizeKb === 'number' && Number.isFinite(raw.sizeKb)
          ? Math.max(0, Math.round(raw.sizeKb))
          : estimateDataUrlKb(raw.dataUrl),
    });
  }

  return cleaned;
}

export function loadStoredMedia(): MediaLibraryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_MEDIA_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeMediaItems(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveStoredMedia(items: MediaLibraryItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_MEDIA_STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event(MEDIA_UPDATED_EVENT));
  } catch {
    // Ignore storage quota errors
  }
}

export function addMediaItem(
  name: string,
  dataUrl: string
): MediaLibraryItem[] {
  const existing = loadStoredMedia();
  const cleanUrl = dataUrl.trim();
  const alreadyExists = existing.find((item) => item.dataUrl === cleanUrl);
  if (alreadyExists) return existing;

  const entry: MediaLibraryItem = {
    id: `media-${Math.random().toString(36).slice(2, 8)}`,
    name: name.trim().slice(0, 80) || 'Uploaded Image',
    dataUrl: cleanUrl,
    addedAt: new Date().toISOString().slice(0, 10),
    sizeKb: estimateDataUrlKb(cleanUrl),
  };

  const next = [entry, ...existing].slice(0, 60);
  saveStoredMedia(next);
  return next;
}

export function deleteMediaItem(id: string): MediaLibraryItem[] {
  const next = loadStoredMedia().filter((item) => item.id !== id);
  saveStoredMedia(next);
  return next;
}

export function syncUploadedPostImagesToMedia(
  posts: { title: string; imageUrl: string }[]
): MediaLibraryItem[] {
  let current = loadStoredMedia();
  for (const post of posts) {
    if (post.imageUrl.startsWith('data:image/')) {
      const hasIt = current.some((item) => item.dataUrl === post.imageUrl);
      if (!hasIt) {
        current = addMediaItem(post.title.slice(0, 48), post.imageUrl);
      }
    }
  }
  return current;
}