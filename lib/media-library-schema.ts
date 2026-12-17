export interface MediaLibraryItem {
  id: string;
  name: string;
  seoFilename: string;
  altText: string;
  caption?: string;
  publicPath?: string;
  width?: number;
  height?: number;
  dataUrl: string;
  addedAt: string;
  sizeKb: number;
}

export const LOCAL_MEDIA_STORAGE_KEY = 'iqtools_media_v1';
export const MEDIA_UPDATED_EVENT = 'iqtools-media-updated';

export function toSeoImageFilename(
  rawName: string,
  mimeOrExt = 'webp'
): string {
  const withoutExt = rawName
    .trim()
    .replace(/\.(webp|jpe?g|png|gif|svg)$/i, '');
  const slug = withoutExt
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 64);

  const ext = mimeOrExt.includes('jpeg') || mimeOrExt.includes('jpg')
    ? 'jpg'
    : mimeOrExt.includes('png')
      ? 'png'
      : mimeOrExt.includes('gif')
        ? 'gif'
        : 'webp';

  return `${slug || `iqtools-image-${Date.now().toString(36)}`}.${ext}`;
}

export function inferExtFromDataUrl(url: string): string {
  if (url.startsWith('data:image/jpeg')) return 'jpg';
  if (url.startsWith('data:image/png')) return 'png';
  if (url.startsWith('data:image/gif')) return 'gif';
  return 'webp';
}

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

    const name =
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 80)
        : `Image ${i + 1}`;
    const ext = inferExtFromDataUrl(raw.dataUrl);
    const seoFilename =
      typeof raw.seoFilename === 'string' && raw.seoFilename.trim()
        ? toSeoImageFilename(raw.seoFilename, ext)
        : toSeoImageFilename(name, ext);

    cleaned.push({
      id:
        typeof raw.id === 'string' && raw.id.trim()
          ? raw.id.trim().slice(0, 48)
          : `media-${i + 1}`,
      name,
      seoFilename,
      altText:
        typeof raw.altText === 'string' && raw.altText.trim()
          ? raw.altText.trim().slice(0, 160)
          : name,
      caption:
        typeof raw.caption === 'string' && raw.caption.trim()
          ? raw.caption.trim().slice(0, 180)
          : undefined,
      publicPath:
        typeof raw.publicPath === 'string' && raw.publicPath.startsWith('/media/')
          ? raw.publicPath.trim()
          : undefined,
      width:
        typeof raw.width === 'number' && raw.width > 0
          ? Math.round(raw.width)
          : undefined,
      height:
        typeof raw.height === 'number' && raw.height > 0
          ? Math.round(raw.height)
          : undefined,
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
  dataUrl: string,
  extra?: {
    seoFilename?: string;
    altText?: string;
    caption?: string;
    width?: number;
    height?: number;
  }
): MediaLibraryItem[] {
  const existing = loadStoredMedia();
  const cleanUrl = dataUrl.trim();
  const alreadyExists = existing.find(
    (item) => item.dataUrl === cleanUrl || item.publicPath === cleanUrl
  );
  if (alreadyExists) return existing;

  const cleanName = name.trim().slice(0, 80) || 'Uploaded Image';
  const ext = inferExtFromDataUrl(cleanUrl);
  const seoFilename = toSeoImageFilename(extra?.seoFilename || cleanName, ext);

  const entry: MediaLibraryItem = {
    id: `media-${Math.random().toString(36).slice(2, 8)}`,
    name: cleanName,
    seoFilename,
    altText: (extra?.altText || cleanName).trim().slice(0, 160),
    caption: extra?.caption?.trim().slice(0, 180) || undefined,
    width: extra?.width && extra.width > 0 ? Math.round(extra.width) : undefined,
    height:
      extra?.height && extra.height > 0 ? Math.round(extra.height) : undefined,
    dataUrl: cleanUrl,
    addedAt: new Date().toISOString().slice(0, 10),
    sizeKb: estimateDataUrlKb(cleanUrl),
  };

  const next = [entry, ...existing].slice(0, 60);
  saveStoredMedia(next);
  return next;
}

export function updateMediaItem(
  id: string,
  patch: Partial<
    Pick<
      MediaLibraryItem,
      'name' | 'seoFilename' | 'altText' | 'caption' | 'publicPath'
    >
  >
): MediaLibraryItem[] {
  const existing = loadStoredMedia();
  const next = existing.map((item) => {
    if (item.id !== id) return item;
    const ext = inferExtFromDataUrl(item.dataUrl);
    const nextName =
      typeof patch.name === 'string' && patch.name.trim()
        ? patch.name.trim().slice(0, 80)
        : item.name;
    const nextSeoFilename =
      typeof patch.seoFilename === 'string' && patch.seoFilename.trim()
        ? toSeoImageFilename(patch.seoFilename, ext)
        : item.seoFilename;

    return {
      ...item,
      name: nextName,
      seoFilename: nextSeoFilename,
      altText:
        typeof patch.altText === 'string'
          ? patch.altText.trim().slice(0, 160)
          : item.altText,
      caption:
        typeof patch.caption === 'string'
          ? patch.caption.trim().slice(0, 180) || undefined
          : item.caption,
      publicPath:
        typeof patch.publicPath === 'string'
          ? patch.publicPath.trim()
          : item.publicPath,
    };
  });

  saveStoredMedia(next);
  return next;
}

export function deleteMediaItem(id: string): MediaLibraryItem[] {
  const next = loadStoredMedia().filter((item) => item.id !== id);
  saveStoredMedia(next);
  return next;
}

export function syncUploadedPostImagesToMedia(
  posts: { title: string; imageUrl: string; imageAlt?: string }[]
): MediaLibraryItem[] {
  let current = loadStoredMedia();
  for (const post of posts) {
    if (
      post.imageUrl.startsWith('data:image/') ||
      post.imageUrl.startsWith('/media/')
    ) {
      const hasIt = current.some(
        (item) =>
          item.dataUrl === post.imageUrl || item.publicPath === post.imageUrl
      );
      if (!hasIt) {
        current = addMediaItem(post.title.slice(0, 48), post.imageUrl, {
          altText: post.imageAlt || post.title.slice(0, 120),
        });
      }
    }
  }
  return current;
}