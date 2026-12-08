import LZString from 'lz-string';
import { DiagramThemeId, FlowInkProject } from '../types/diagram';
import { getDefaultProject } from './storage';
import { DEFAULT_CUSTOM_PALETTE, DIAGRAM_THEMES } from '../data/templates';

export const SHARE_HASH_PREFIX = '#flow=';
export const LONG_URL_THRESHOLD = 6000;

const VALID_THEME_IDS = new Set<string>([
  ...Object.keys(DIAGRAM_THEMES),
  'custom',
]);

export function encodeProjectToHash(project: FlowInkProject): {
  hash: string;
  compressedLength: number;
  isLong: boolean;
} {
  const payload = JSON.stringify({
    v: 1,
    nm: project.name,
    m: project.mode,
    c: project.code,
    d: project.direction,
    r: project.routing,
    t: project.themeId,
    bg: project.customBg,
    tr: project.transparentCanvas,
    sn: project.snapToGrid,
    cp: project.themeId === 'custom' ? project.customPalette : undefined,
    mp: project.manualPositions && Object.keys(project.manualPositions).length > 0 ? project.manualPositions : undefined,
    mo: project.manualOffsets,
    ns: project.nodeSizes,
    st: project.nodeStyles,
    es: project.edgeStyles,
    gr: project.groups,
    tx: project.texts,
    im: project.images,
    fl: project.freeLines && project.freeLines.length > 0 ? project.freeLines : undefined,
  });

  const compressed = LZString.compressToEncodedURIComponent(payload);
  const hash = `${SHARE_HASH_PREFIX}${compressed}`;
  return {
    hash,
    compressedLength: hash.length,
    isLong: hash.length > LONG_URL_THRESHOLD,
  };
}

export function decodeProjectFromHash(
  rawHash: string
): { project: FlowInkProject | null; corrupted: boolean } {
  if (!rawHash || !rawHash.startsWith(SHARE_HASH_PREFIX)) {
    return { project: null, corrupted: false };
  }

  const encoded = rawHash.slice(SHARE_HASH_PREFIX.length).trim();
  if (!encoded) {
    return { project: null, corrupted: true };
  }

  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) {
      return { project: null, corrupted: true };
    }
    const data = JSON.parse(json);
    if (!data || typeof data !== 'object' || typeof data.c !== 'string') {
      return { project: null, corrupted: true };
    }

    const defaults = getDefaultProject();

    const project: FlowInkProject = {
      ...defaults,
      version: 1,
      name:
        typeof data.nm === 'string' && data.nm.trim()
          ? data.nm.trim()
          : defaults.name,
      mode: data.m === 'mindmap' ? 'mindmap' : 'flowchart',
      code: data.c,
      direction: data.d === 'LR' ? 'LR' : 'TB',
      routing:
        data.r === 'curved' || data.r === 'straight' ? data.r : 'orthogonal',
      themeId: VALID_THEME_IDS.has(data.t) ? (data.t as DiagramThemeId) : 'neo-pop',
      customBg: typeof data.bg === 'string' ? data.bg : null,
      transparentCanvas: Boolean(data.tr),
      snapToGrid: Boolean(data.sn),
      customPalette:
        data.cp && typeof data.cp === 'object'
          ? { ...DEFAULT_CUSTOM_PALETTE, ...data.cp }
          : defaults.customPalette,
      manualPositions:
        data.mp && typeof data.mp === 'object' ? data.mp : {},
      manualOffsets:
        data.mo && typeof data.mo === 'object' ? data.mo : {},
      nodeSizes:
        data.ns && typeof data.ns === 'object' ? data.ns : {},
      nodeStyles:
        data.st && typeof data.st === 'object' ? data.st : {},
      edgeStyles:
        data.es && typeof data.es === 'object' ? data.es : {},
      groups: Array.isArray(data.gr) ? data.gr : [],
      texts: Array.isArray(data.tx) ? data.tx : [],
      images: Array.isArray(data.im) ? data.im : [],
      freeLines: Array.isArray(data.fl) ? data.fl : [],
    };

    return { project, corrupted: false };
  } catch {
    return { project: null, corrupted: true };
  }
}
