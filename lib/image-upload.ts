export interface OptimizedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  mimeType: string;
}

export async function readAndOptimizeImageWithMeta(
  file: File,
  maxWidth = 1200,
  quality = 0.84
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
          dataUrl: rawDataUrl,
          width: img.width,
          height: img.height,
          mimeType: file.type,
        });
        return;
      }

      ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

      try {
        const webpUrl = canvas.toDataURL('image/webp', quality);
        if (webpUrl.startsWith('data:image/webp')) {
          const useWebp =
            file.type !== 'image/webp' || webpUrl.length <= rawDataUrl.length;
          resolve({
            dataUrl: useWebp ? webpUrl : rawDataUrl,
            width: targetWidth,
            height: targetHeight,
            mimeType: 'image/webp',
          });
          return;
        }
      } catch {
        // Fallback to JPEG if WebP export is unavailable
      }

      try {
        const jpegUrl = canvas.toDataURL('image/jpeg', quality);
        resolve({
          dataUrl: jpegUrl.length < rawDataUrl.length ? jpegUrl : rawDataUrl,
          width: targetWidth,
          height: targetHeight,
          mimeType: 'image/jpeg',
        });
      } catch {
        resolve({
          dataUrl: rawDataUrl,
          width: img.width,
          height: img.height,
          mimeType: file.type,
        });
      }
    };
    img.onerror = () =>
      resolve({
        dataUrl: rawDataUrl,
        width: 0,
        height: 0,
        mimeType: file.type,
      });
    img.src = rawDataUrl;
  });
}

export async function readAndCompressImageFile(
  file: File,
  maxWidth = 1200,
  quality = 0.84
): Promise<string> {
  const result = await readAndOptimizeImageWithMeta(file, maxWidth, quality);
  return result.dataUrl;
}