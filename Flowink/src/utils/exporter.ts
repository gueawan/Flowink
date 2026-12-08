import { jsPDF } from 'jspdf';
import { FlowInkProject } from '../types/diagram';
import { buildStandaloneSvg, StandaloneSvgOptions } from './svgBuilder';

export function sanitizeProjectFilename(
  rawName: string | undefined,
  fallback = 'untitled-flow'
): string {
  const cleaned = (rawName ?? '')
    .trim()
    .replace(/[<>:"/\\|?*\u0000-\u001F]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^\.+|\.+$/g, '')
    .slice(0, 80);
  return cleaned || fallback;
}

function triggerDownload(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

async function renderSvgToCanvas(
  svgString: string,
  width: number,
  height: number,
  scale: number,
  solidBackground?: string
): Promise<HTMLCanvasElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const encoded = encodeURIComponent(svgString);
    const dataUrl = `data:image/svg+xml;charset=utf-8,${encoded}`;

    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(width * scale));
      canvas.height = Math.max(1, Math.round(height * scale));
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Could not initialize 2D canvas context.'));
        return;
      }

      if (solidBackground) {
        ctx.fillStyle = solidBackground;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }

      ctx.scale(scale, scale);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas);
    };

    img.onerror = () => {
      reject(new Error('Failed to rasterize SVG diagram.'));
    };

    img.src = dataUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality?: number
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error(`Failed to encode ${mimeType} image.`));
      },
      mimeType,
      quality
    );
  });
}

export async function exportPng(
  opts: StandaloneSvgOptions,
  scale: 1 | 2 | 3,
  transparent: boolean,
  filename = 'flowink-diagram.png'
): Promise<void> {
  const bg = transparent ? null : opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg, width, height } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const canvas = await renderSvgToCanvas(svg, width, height, scale, bg ?? undefined);
  const blob = await canvasToBlob(canvas, 'image/png');
  triggerDownload(blob, filename);
}

export async function exportJpg(
  opts: StandaloneSvgOptions,
  scale: 1 | 2 | 3,
  qualityPercent: number,
  filename = 'flowink-diagram.jpg'
): Promise<void> {
  const bg = opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg, width, height } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const canvas = await renderSvgToCanvas(svg, width, height, scale, bg);
  const q = Math.min(1, Math.max(0.8, qualityPercent / 100));
  const blob = await canvasToBlob(canvas, 'image/jpeg', q);
  triggerDownload(blob, filename);
}

export async function exportWebp(
  opts: StandaloneSvgOptions,
  scale: 1 | 2 | 3,
  transparent: boolean,
  filename = 'flowink-diagram.webp'
): Promise<void> {
  const bg = transparent ? null : opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg, width, height } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const canvas = await renderSvgToCanvas(svg, width, height, scale, bg ?? undefined);
  const blob = await canvasToBlob(canvas, 'image/webp', 0.94);
  triggerDownload(blob, filename);
}

export function exportSvg(
  opts: StandaloneSvgOptions,
  transparent: boolean,
  filename = 'flowink-diagram.svg'
): void {
  const bg = transparent ? null : opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
  triggerDownload(blob, filename);
}

export async function exportPdf(
  opts: StandaloneSvgOptions,
  filename = 'flowink-diagram.pdf'
): Promise<void> {
  const bg = opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg, width, height } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const canvas = await renderSvgToCanvas(svg, width, height, 2.5, bg);
  const imgData = canvas.toDataURL('image/png');

  const orientation = width >= height ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'pt',
    format: 'a4',
  });

  const pageW = pdf.internal.pageSize.getWidth();
  const pageH = pdf.internal.pageSize.getHeight();
  const margin = 36;
  const maxW = pageW - margin * 2;
  const maxH = pageH - margin * 2;

  const ratio = Math.min(maxW / width, maxH / height);
  const drawW = width * ratio;
  const drawH = height * ratio;
  const offsetX = (pageW - drawW) / 2;
  const offsetY = (pageH - drawH) / 2;

  pdf.addImage(imgData, 'PNG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
  pdf.save(filename);
}

export async function copyPngToClipboard(
  opts: StandaloneSvgOptions,
  scale: 1 | 2 | 3,
  transparent: boolean
): Promise<void> {
  const bg = transparent ? null : opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg, width, height } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  const canvas = await renderSvgToCanvas(svg, width, height, scale, bg ?? undefined);
  const blob = await canvasToBlob(canvas, 'image/png');

  if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
  } else {
    throw new Error('Clipboard image copy is not supported in this browser.');
  }
}

export async function copySvgToClipboard(
  opts: StandaloneSvgOptions,
  transparent: boolean
): Promise<void> {
  const bg = transparent ? null : opts.backgroundColor ?? opts.theme.canvasBg;
  const { svg } = buildStandaloneSvg({ ...opts, backgroundColor: bg });
  if (navigator.clipboard && navigator.clipboard.writeText) {
    await navigator.clipboard.writeText(svg);
  } else {
    const textarea = document.createElement('textarea');
    textarea.value = svg;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.select();
    document.execCommand('copy');
    document.body.removeChild(textarea);
  }
}

export function exportProjectJson(
  project: FlowInkProject,
  filename?: string
): void {
  const targetName =
    filename ?? `${sanitizeProjectFilename(project.name)}.flowink.json`;
  const blob = new Blob([JSON.stringify(project, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  triggerDownload(blob, targetName);
}

export function parseImportedProjectJson(rawText: string): FlowInkProject {
  const parsed = JSON.parse(rawText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid project file format.');
  }
  if (typeof parsed.code !== 'string') {
    throw new Error('Project file is missing diagram source code.');
  }
  const mode = parsed.mode === 'mindmap' ? 'mindmap' : 'flowchart';
  const direction = parsed.direction === 'LR' ? 'LR' : 'TB';
  const routing =
    parsed.routing === 'curved' || parsed.routing === 'straight'
      ? parsed.routing
      : 'orthogonal';
  const validThemes = new Set([
    'neo-pop',
    'clean-ink',
    'warm-paper',
    'blueprint',
    'slate-dark',
    'matcha-editorial',
    'sunset-clay',
    'mint-terminal',
    'lavender-studio',
    'academic-print',
    'ocean-slate',
    'retro-newspaper',
    'custom',
  ]);
  const themeId = validThemes.has(parsed.themeId) ? parsed.themeId : 'neo-pop';

  return {
    version: 1,
    name:
      typeof parsed.name === 'string' && parsed.name.trim()
        ? parsed.name.trim()
        : 'Untitled Flow',
    mode,
    code: parsed.code,
    direction,
    routing,
    themeId,
    customBg: typeof parsed.customBg === 'string' ? parsed.customBg : null,
    transparentCanvas: Boolean(parsed.transparentCanvas),
    snapToGrid: Boolean(parsed.snapToGrid),
    customPalette:
      parsed.customPalette && typeof parsed.customPalette === 'object'
        ? parsed.customPalette
        : undefined,
    manualPositions:
      parsed.manualPositions && typeof parsed.manualPositions === 'object'
        ? parsed.manualPositions
        : {},
    manualOffsets:
      parsed.manualOffsets && typeof parsed.manualOffsets === 'object'
        ? parsed.manualOffsets
        : {},
    nodeSizes:
      parsed.nodeSizes && typeof parsed.nodeSizes === 'object'
        ? parsed.nodeSizes
        : {},
    nodeStyles:
      parsed.nodeStyles && typeof parsed.nodeStyles === 'object'
        ? parsed.nodeStyles
        : {},
    edgeStyles:
      parsed.edgeStyles && typeof parsed.edgeStyles === 'object'
        ? parsed.edgeStyles
        : {},
    groups: Array.isArray(parsed.groups) ? parsed.groups : [],
    texts: Array.isArray(parsed.texts) ? parsed.texts : [],
    images: Array.isArray(parsed.images) ? parsed.images : [],
    freeLines: Array.isArray(parsed.freeLines) ? parsed.freeLines : [],
  };
}
