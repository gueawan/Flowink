export interface ProcessedImageResult {
  dataUrl: string;
  width: number;
  height: number;
  name?: string;
}

export function isImageFile(file: File | Blob | null | undefined): boolean {
  if (!file) return false;
  if (file.type && file.type.startsWith('image/')) return true;
  if ('name' in file && typeof file.name === 'string') {
    return /\.(png|jpe?g|webp|gif|svg|bmp|avif)$/i.test(file.name);
  }
  return false;
}

function readBlobAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('Failed to read image data URL.'));
      }
    };
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(blob);
  });
}

function loadHtmlImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Failed to decode image.'));
    img.src = src;
  });
}

/**
 * Compresses an uploaded/dropped/pasted image file client-side via HTML Canvas
 * so localStorage persistence and SVG/PNG exports stay fast and lightweight.
 */
export async function compressImageFileToDataUrl(
  file: File | Blob,
  options?: { maxEdge?: number; quality?: number }
): Promise<ProcessedImageResult> {
  const maxEdge = options?.maxEdge ?? 960;
  const quality = options?.quality ?? 0.82;
  const fileName = 'name' in file && typeof file.name === 'string' ? file.name : undefined;

  const rawDataUrl = await readBlobAsDataUrl(file);

  // Preserve lightweight SVGs directly after measuring dimensions
  if (file.type === 'image/svg+xml' && rawDataUrl.length < 180_000) {
    try {
      const img = await loadHtmlImage(rawDataUrl);
      const w = img.naturalWidth || 240;
      const h = img.naturalHeight || 180;
      return { dataUrl: rawDataUrl, width: w, height: h, name: fileName };
    } catch {
      return { dataUrl: rawDataUrl, width: 240, height: 180, name: fileName };
    }
  }

  const img = await loadHtmlImage(rawDataUrl);
  const natW = img.naturalWidth || 320;
  const natH = img.naturalHeight || 240;

  const scale = Math.min(1, maxEdge / Math.max(natW, natH));
  const targetW = Math.max(16, Math.round(natW * scale));
  const targetH = Math.max(16, Math.round(natH * scale));

  const canvas = document.createElement('canvas');
  canvas.width = targetW;
  canvas.height = targetH;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return { dataUrl: rawDataUrl, width: natW, height: natH, name: fileName };
  }

  const prefersAlpha =
    file.type === 'image/png' ||
    file.type === 'image/webp' ||
    file.type === 'image/gif' ||
    file.type === 'image/svg+xml';

  if (!prefersAlpha) {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, targetW, targetH);
  }
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, targetW, targetH);

  // Try WebP first for alpha images (compact + alpha); fallback to PNG/JPEG
  let compressed = '';
  if (prefersAlpha) {
    const webp = canvas.toDataURL('image/webp', quality);
    if (webp.startsWith('data:image/webp') && webp.length < 260_000) {
      compressed = webp;
    } else {
      const png = canvas.toDataURL('image/png');
      compressed = png.length < 320_000 ? png : canvas.toDataURL('image/jpeg', 0.8);
    }
  } else {
    compressed = canvas.toDataURL('image/jpeg', quality);
  }

  // If still large (> 260KB), do a secondary downscale pass to protect localStorage quota
  if (compressed.length > 260_000) {
    const shrink = 0.68;
    const sw = Math.max(16, Math.round(targetW * shrink));
    const sh = Math.max(16, Math.round(targetH * shrink));
    canvas.width = sw;
    canvas.height = sh;
    ctx.clearRect(0, 0, sw, sh);
    if (!prefersAlpha) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, sw, sh);
    }
    ctx.drawImage(img, 0, 0, sw, sh);
    compressed = prefersAlpha
      ? canvas.toDataURL('image/webp', 0.72)
      : canvas.toDataURL('image/jpeg', 0.74);
  }

  return {
    dataUrl: compressed || rawDataUrl,
    width: targetW,
    height: targetH,
    name: fileName,
  };
}
