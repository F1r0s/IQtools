export type ImageOutputFormat = 'webp' | 'jpeg';

export interface OptimizedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
}

export async function readAndOptimizeImageWithMeta(
  file: File,
  maxWidth = 1200,
  quality = 0.84,
  preferredFormat: ImageOutputFormat = 'webp'
): Promise<OptimizedImageResult> {
  if (!file.type.startsWith('image/')) {
    throw new Error('Please choose a valid image file (PNG, JPG, WebP, or GIF).');
  }

  if (file.size > 15 * 1024 * 1024) {
    throw new Error('Image is larger than 15MB. Please pick a smaller image.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Could not read the selected image.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });

  if (
    (file.type === 'image/gif' || file.type === 'image/svg+xml') &&
    rawDataUrl.length < 400_000
  ) {
    return {
      dataUrl: rawDataUrl,
      width: 0,
      height: 0,
      mimeType: file.type,
    };
  }

  return encodeDataUrlWithCanvas(
    rawDataUrl,
    preferredFormat,
    maxWidth,
    quality,
    file.type
  );
}

export function encodeDataUrlWithCanvas(
  sourceDataUrl: string,
  targetFormat: ImageOutputFormat,
  maxWidth = 1200,
  quality = 0.84,
  fallbackMime = 'image/jpeg'
): Promise<OptimizedImageResult> {
  return new Promise<OptimizedImageResult>((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      const ratio = img.width > maxWidth ? maxWidth / img.width : 1;
      const targetWidth = Math.max(1, Math.round(img.width * ratio));
      const targetHeight = Math.max(1, Math.round(img.height * ratio));

      const canvas = document.createElement('canvas');
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve({
          dataUrl: sourceDataUrl,
          width: img.width,
          height: img.height,
          mimeType: fallbackMime,
        });
        return;
      }

      if (targetFormat === 'jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, targetWidth, targetHeight);
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      if (targetFormat === 'webp') {
        try {
          const webpUrl = canvas.toDataURL('image/webp', quality);
          if (webpUrl.startsWith('data:image/webp')) {
            resolve({
              dataUrl: webpUrl,
              width: targetWidth,
              height: targetHeight,
              mimeType: 'image/webp',
            });
            return;
          }
        } catch {
          // Fall back to JPEG below
        }
      }

      try {
        const jpegUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          dataUrl: jpegUrl,
          width: targetWidth,
          height: targetHeight,
          mimeType: 'image/jpeg',
        });
      } catch {
        resolve({
          dataUrl: sourceDataUrl,
          width: img.width,
          height: img.height,
          mimeType: fallbackMime,
        });
      }
    };
    img.onerror = () =>
      resolve({
        dataUrl: sourceDataUrl,
        width: 0,
        height: 0,
        mimeType: fallbackMime,
      });
    img.src = sourceDataUrl;
  });
}

export async function readAndCompressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.84
): Promise<string> {
  const result = await readAndOptimizeImageWithMeta(
    file,
    maxWidth,
    quality,
    'webp'
  );
  return result.dataUrl;
}