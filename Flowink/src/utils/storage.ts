import {
  CustomPalette,
  FlowInkProject,
  LanguageCode,
  RecentProjectEntry,
} from '../types/diagram';
import { DEFAULT_CUSTOM_PALETTE, DEFAULT_FLOWCHART_CODE } from '../data/templates';

const STORAGE_KEY = 'flowink_workspace_v1';
const RECENT_PROJECTS_KEY = 'flowink_recent_projects_v1';
const APP_DARK_KEY = 'flowink_dark_mode_v1';
const LANG_KEY = 'flowink_language_v1';
const SKIP_COVER_KEY = 'flowink_skip_cover_v1';
const CUSTOM_PALETTE_KEY = 'flowink_custom_palette_v1';

export const DEFAULT_PROJECT_NAME = 'Untitled Flow';

export function getDefaultProject(): FlowInkProject {
  return {
    version: 1,
    name: DEFAULT_PROJECT_NAME,
    mode: 'flowchart',
    code: DEFAULT_FLOWCHART_CODE,
    direction: 'TB',
    routing: 'orthogonal',
    themeId: 'neo-pop',
    customBg: null,
    transparentCanvas: false,
    snapToGrid: false,
    customPalette: { ...DEFAULT_CUSTOM_PALETTE },
    manualPositions: {},
    manualOffsets: {},
    nodeSizes: {},
    nodeStyles: {},
    edgeStyles: {},
    groups: [],
    texts: [],
    images: [],
    freeLines: [],
  };
}

export function loadProjectFromStorage(): FlowInkProject {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProject();
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed.code !== 'string') return getDefaultProject();
    return {
      ...getDefaultProject(),
      ...parsed,
      name:
        typeof parsed.name === 'string' && parsed.name.trim()
          ? parsed.name.trim()
          : DEFAULT_PROJECT_NAME,
      customPalette:
        parsed.customPalette && typeof parsed.customPalette === 'object'
          ? { ...DEFAULT_CUSTOM_PALETTE, ...parsed.customPalette }
          : loadSavedCustomPalette(),
      manualPositions:
        parsed.manualPositions && typeof parsed.manualPositions === 'object'
          ? parsed.manualPositions
          : {},
      manualOffsets: parsed.manualOffsets ?? {},
      nodeSizes: parsed.nodeSizes ?? {},
      nodeStyles: parsed.nodeStyles ?? {},
      edgeStyles: parsed.edgeStyles ?? {},
      groups: Array.isArray(parsed.groups) ? parsed.groups : [],
      texts: Array.isArray(parsed.texts) ? parsed.texts : [],
      images: Array.isArray(parsed.images) ? parsed.images : [],
      freeLines: Array.isArray(parsed.freeLines) ? parsed.freeLines : [],
    };
  } catch {
    return getDefaultProject();
  }
}

export function saveProjectToStorage(project: FlowInkProject): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadRecentProjects(): RecentProjectEntry[] {
  try {
    const raw = window.localStorage.getItem(RECENT_PROJECTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is RecentProjectEntry =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.name === 'string' &&
          typeof item.savedAt === 'number' &&
          item.project &&
          typeof item.project.code === 'string'
      )
      .slice(0, 5);
  } catch {
    return [];
  }
}

export function saveProjectToRecents(
  project: FlowInkProject,
  maxItems = 5
): RecentProjectEntry[] {
  const cleanName =
    typeof project.name === 'string' && project.name.trim()
      ? project.name.trim()
      : DEFAULT_PROJECT_NAME;
  const normalized: FlowInkProject = {
    ...project,
    name: cleanName,
  };
  const existing = loadRecentProjects().filter(
    (entry) => entry.name.toLowerCase() !== cleanName.toLowerCase()
  );
  const nextEntry: RecentProjectEntry = {
    id: `recent-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    savedAt: Date.now(),
    project: normalized,
  };
  const next = [nextEntry, ...existing].slice(0, maxItems);
  try {
    window.localStorage.setItem(RECENT_PROJECTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors gracefully
  }
  return next;
}

export function deleteRecentProject(id: string): RecentProjectEntry[] {
  const next = loadRecentProjects().filter((entry) => entry.id !== id);
  try {
    window.localStorage.setItem(RECENT_PROJECTS_KEY, JSON.stringify(next));
  } catch {
    // Ignore
  }
  return next;
}

export function loadSavedCustomPalette(): CustomPalette {
  try {
    const raw = window.localStorage.getItem(CUSTOM_PALETTE_KEY);
    if (!raw) return { ...DEFAULT_CUSTOM_PALETTE };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_CUSTOM_PALETTE };
    return { ...DEFAULT_CUSTOM_PALETTE, ...parsed };
  } catch {
    return { ...DEFAULT_CUSTOM_PALETTE };
  }
}

export function saveCustomPaletteToStorage(palette: CustomPalette): void {
  try {
    window.localStorage.setItem(CUSTOM_PALETTE_KEY, JSON.stringify(palette));
  } catch {
    // Ignore
  }
}

export function loadDarkModeFromStorage(): boolean {
  try {
    const raw = window.localStorage.getItem(APP_DARK_KEY);
    if (raw === 'true') return true;
    if (raw === 'false') return false;
    return false;
  } catch {
    return false;
  }
}

export function saveDarkModeToStorage(isDark: boolean): void {
  try {
    window.localStorage.setItem(APP_DARK_KEY, String(isDark));
  } catch {
    // Ignore
  }
}

const VALID_LANGS = new Set<LanguageCode>([
  'en',
  'id',
  'jv',
  'su',
  'ms',
  'ko',
  'ja',
  'zh',
  'es',
  'fr',
  'de',
  'ar',
]);

export function loadLanguageFromStorage(): LanguageCode {
  try {
    const raw = window.localStorage.getItem(LANG_KEY) as LanguageCode | null;
    if (raw && VALID_LANGS.has(raw)) return raw;
    return 'en';
  } catch {
    return 'en';
  }
}

export function saveLanguageToStorage(lang: LanguageCode): void {
  try {
    window.localStorage.setItem(LANG_KEY, lang);
  } catch {
    // Ignore
  }
}

export function loadSkipCoverFromStorage(): boolean {
  try {
    return window.localStorage.getItem(SKIP_COVER_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveSkipCoverToStorage(skip: boolean): void {
  try {
    window.localStorage.setItem(SKIP_COVER_KEY, String(skip));
  } catch {
    // Ignore
  }
}

const CUSTOM_CURSOR_KEY = 'flowink:custom-cursor';

export function loadCustomCursorFromStorage(): boolean {
  try {
    const raw = window.localStorage.getItem(CUSTOM_CURSOR_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveCustomCursorToStorage(enabled: boolean): void {
  try {
    window.localStorage.setItem(CUSTOM_CURSOR_KEY, String(enabled));
  } catch {
    // Ignore
  }
}
