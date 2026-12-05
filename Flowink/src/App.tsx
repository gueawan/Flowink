import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import {
  AlignAction,
  ArrowMode,
  CanvasImage,
  CanvasTool,
  CustomPalette,
  DiagramMode,
  DiagramThemeId,
  EdgeLineShape,
  EdgePattern,
  EdgeRouting,
  EMPTY_SELECTION,
  FloatingText,
  FlowInkProject,
  FreeLine,
  GroupBox,
  GroupTint,
  LanguageCode,
  LayoutDirection,
  LayoutEdge,
  LayoutNode,
  ManualOffset,
  NodeShape,
  NodeSizeOverride,
  NodeStyleOverride,
  Point,
  RecentProjectEntry,
  SelectionState,
} from './types/diagram';
import {
  DEFAULT_CUSTOM_PALETTE,
  DEFAULT_FLOWCHART_CODE,
  DEFAULT_MINDMAP_CODE,
  resolveActiveTheme,
  STARTER_TEMPLATES,
  StarterTemplate,
} from './data/templates';
import { getShapeDefinition, isCoreSyntaxShape } from './data/shapes';
import {
  addEdgeToCode,
  addNodeToCode,
  convertMermaidToFlowInk,
  deleteEdgeFromCode,
  deleteNodesFromCode,
  duplicateNodesInCode,
  generateUniqueNodeLabel,
  isMermaidSyntax,
  normalizeNodeId,
  parseDiagram,
  reverseEdgeInCode,
  updateEdgeInCode,
  updateNodeLabelInCode,
  updateNodeShapeInCode,
} from './engine/parser';
import {
  computeAlignedOffsets,
  computeDiagramLayout,
  snapshotLockedPositions,
} from './engine/layout';
import { importFlowInkJson } from './engine/jsonImport';
import {
  canRedo as canRedoHistory,
  canUndo as canUndoHistory,
  createHistory,
  HistoryStack,
  pushHistory,
  redoHistory,
  replacePresent,
  undoHistory,
} from './engine/history';
import { isDarkHex, resolveEdgeStyle, resolveNodeStyle } from './utils/svgBuilder';
import { exportProjectJson, parseImportedProjectJson } from './utils/exporter';
import { compressImageFileToDataUrl, isImageFile } from './utils/imageUtils';
import {
  DEFAULT_PROJECT_NAME,
  deleteRecentProject,
  loadCustomCursorFromStorage,
  loadDarkModeFromStorage,
  loadLanguageFromStorage,
  loadProjectFromStorage,
  loadRecentProjects,
  loadSavedCustomPalette,
  loadSkipCoverFromStorage,
  saveCustomCursorToStorage,
  saveCustomPaletteToStorage,
  saveDarkModeToStorage,
  saveLanguageToStorage,
  saveProjectToRecents,
  saveProjectToStorage,
  saveSkipCoverToStorage,
} from './utils/storage';
import {
  decodeProjectFromHash,
  encodeProjectToHash,
  SHARE_HASH_PREFIX,
} from './utils/share';
import { getTranslations } from './i18n/translations';
import { CoverScreen } from './components/CoverScreen';
import { TopToolbar } from './components/TopToolbar';
import { CodeEditor } from './components/CodeEditor';
import { DiagramCanvas } from './components/DiagramCanvas';
import { NodeInspector } from './components/NodeInspector';
import { EdgeInspector } from './components/EdgeInspector';
import { GroupInspector } from './components/GroupInspector';
import { TextInspector } from './components/TextInspector';
import { ImageInspector } from './components/ImageInspector';
import { ExportModal } from './components/ExportModal';
import { PasteJsonModal } from './components/PasteJsonModal';
import { TemplateGalleryModal } from './components/TemplateGalleryModal';
import { InfoModal } from './components/InfoModal';
import { ConfirmNewModal } from './components/ConfirmNewModal';
import { MobileNavBar } from './components/MobileNavBar';
import { Toast, ToastMessage } from './components/Toast';

const GROUP_TINT_CYCLE: GroupTint[] = ['lime', 'apricot', 'lavender', 'sky', 'coral'];

function isEditableElement(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'textarea' || tag === 'input' || tag === 'select' || el.isContentEditable;
}

export default function App() {
  // Inspect URL hash / query once at startup
  const startupRef = useRef<{
    initialProject: FlowInkProject;
    hadShareHash: boolean;
    corruptedShareHash: boolean;
    skipCover: boolean;
  } | null>(null);

  if (!startupRef.current) {
    const rawHash = typeof window !== 'undefined' ? window.location.hash : '';
    const hasSharePrefix = rawHash.startsWith(SHARE_HASH_PREFIX);
    const decoded = hasSharePrefix
      ? decodeProjectFromHash(rawHash)
      : { project: null, corrupted: false };
    const initialProject = decoded.project ?? loadProjectFromStorage();
    const params =
      typeof window !== 'undefined'
        ? new URLSearchParams(window.location.search)
        : new URLSearchParams();
    const autoStartParam = params.get('autostart') === '1';
    const skipCover =
      Boolean(decoded.project) || autoStartParam || loadSkipCoverFromStorage();

    startupRef.current = {
      initialProject,
      hadShareHash: Boolean(decoded.project),
      corruptedShareHash: decoded.corrupted,
      skipCover,
    };
  }

  const [history, setHistory] = useState<HistoryStack<FlowInkProject>>(() =>
    createHistory(startupRef.current!.initialProject)
  );
  const project = history.present;

  const [isDark, setIsDark] = useState<boolean>(() => loadDarkModeFromStorage());
  const [language, setLanguage] = useState<LanguageCode>(() => loadLanguageFromStorage());
  const [skipCoverPref, setSkipCoverPref] = useState<boolean>(() =>
    loadSkipCoverFromStorage()
  );
  const [customCursor, setCustomCursor] = useState<boolean>(() =>
    loadCustomCursorFromStorage()
  );
  const [showCover, setShowCover] = useState<boolean>(
    () => !startupRef.current!.skipCover
  );

  useEffect(() => {
    document.documentElement.classList.toggle('custom-cursor-on', customCursor);
    saveCustomCursorToStorage(customCursor);
  }, [customCursor]);

  const t = useMemo(() => getTranslations(language), [language]);

  const modeCodeCacheRef = useRef<Record<DiagramMode, string>>({
    flowchart:
      project.mode === 'flowchart' ? project.code : DEFAULT_FLOWCHART_CODE,
    mindmap: project.mode === 'mindmap' ? project.code : DEFAULT_MINDMAP_CODE,
  });

  const [selection, setSelection] = useState<SelectionState>(EMPTY_SELECTION);
  const [canvasMode, setCanvasMode] = useState(false);
  const [mobileToolsOpen, setMobileToolsOpen] = useState(true);
  const [activeTool, setActiveTool] = useState<CanvasTool>('select');
  const [activeShape, setActiveShape] = useState<NodeShape>('process');
  const [exportOpen, setExportOpen] = useState(false);
  const [pasteJsonOpen, setPasteJsonOpen] = useState(false);
  const [templatesOpen, setTemplatesOpen] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [confirmNewOpen, setConfirmNewOpen] = useState(false);
  const [recentProjects, setRecentProjects] = useState<RecentProjectEntry[]>(() =>
    loadRecentProjects()
  );
  const [mobileTab, setMobileTab] = useState<'editor' | 'canvas'>('canvas');
  const [editorCollapsed, setEditorCollapsed] = useState(false);
  const [splitPercent, setSplitPercent] = useState(38);
  const [fitTrigger, setFitTrigger] = useState(0);
  const [animateLayout, setAnimateLayout] = useState(false);
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const workspaceRef = useRef<HTMLDivElement>(null);
  const toastTimerRef = useRef<number | null>(null);
  const animateTimerRef = useRef<number | null>(null);

  // Refs for clean coalesced Undo/Redo snapshots during drag/resize and text typing
  const interactionSnapshotRef = useRef<FlowInkProject | null>(null);
  const textBurstOriginRef = useRef<FlowInkProject | null>(null);
  const textBurstTimerRef = useRef<number | null>(null);

  const notify = useCallback((text: string, tone: 'success' | 'error' = 'success') => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  const triggerLayoutAnimation = useCallback(() => {
    setAnimateLayout(true);
    if (animateTimerRef.current) window.clearTimeout(animateTimerRef.current);
    animateTimerRef.current = window.setTimeout(() => setAnimateLayout(false), 380);
  }, []);

  useEffect(() => {
    if (startupRef.current?.corruptedShareHash) {
      notify(t.toastShareCorrupted, 'error');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    saveDarkModeToStorage(isDark);
  }, [isDark]);

  useEffect(() => {
    saveProjectToStorage(project);
  }, [project]);

  useEffect(() => {
    const titleName = project.name?.trim() || t.untitledFlow;
    document.title = `${titleName} | FlowInk`;
  }, [project.name, t.untitledFlow]);

  useEffect(() => {
    saveLanguageToStorage(language);
  }, [language]);

  const flushTextBurst = useCallback(() => {
    if (textBurstTimerRef.current) {
      window.clearTimeout(textBurstTimerRef.current);
      textBurstTimerRef.current = null;
    }
    const origin = textBurstOriginRef.current;
    if (origin) {
      textBurstOriginRef.current = null;
      setHistory((h) => {
        if (JSON.stringify(origin) === JSON.stringify(h.present)) return h;
        const nextPast = [...h.past, origin];
        if (nextPast.length > 50) nextPast.splice(0, nextPast.length - 50);
        return { past: nextPast, present: h.present, future: [] };
      });
    }
  }, []);

  const commitProject = useCallback(
    (updater: (prev: FlowInkProject) => FlowInkProject) => {
      flushTextBurst();
      setHistory((h) => pushHistory(h, updater(h.present)));
    },
    [flushTextBurst]
  );

  const replaceProjectLive = useCallback(
    (updater: (prev: FlowInkProject) => FlowInkProject) => {
      setHistory((h) => replacePresent(h, updater(h.present)));
    },
    []
  );

  const handleBeginInteraction = useCallback(() => {
    flushTextBurst();
    setHistory((h) => {
      interactionSnapshotRef.current = h.present;
      return h;
    });
  }, [flushTextBurst]);

  const handleEndInteraction = useCallback(() => {
    const before = interactionSnapshotRef.current;
    interactionSnapshotRef.current = null;
    if (!before) return;
    setHistory((h) => {
      if (JSON.stringify(before) === JSON.stringify(h.present)) return h;
      const nextPast = [...h.past, before];
      if (nextPast.length > 50) nextPast.splice(0, nextPast.length - 50);
      return { past: nextPast, present: h.present, future: [] };
    });
  }, []);

  const handleUndo = useCallback(() => {
    flushTextBurst();
    setHistory((h) => {
      if (!canUndoHistory(h)) return h;
      triggerLayoutAnimation();
      return undoHistory(h);
    });
  }, [flushTextBurst, triggerLayoutAnimation]);

  const handleRedo = useCallback(() => {
    flushTextBurst();
    setHistory((h) => {
      if (!canRedoHistory(h)) return h;
      triggerLayoutAnimation();
      return redoHistory(h);
    });
  }, [flushTextBurst, triggerLayoutAnimation]);

  const handleCodeChange = useCallback(
    (nextCode: string) => {
      setHistory((h) => {
        modeCodeCacheRef.current[h.present.mode] = nextCode;
        if (!textBurstOriginRef.current) {
          textBurstOriginRef.current = h.present;
        }
        return replacePresent(h, { ...h.present, code: nextCode });
      });

      if (textBurstTimerRef.current) {
        window.clearTimeout(textBurstTimerRef.current);
      }
      textBurstTimerRef.current = window.setTimeout(() => {
        flushTextBurst();
      }, 450);
    },
    [flushTextBurst]
  );

  // Smooth Dark/Light Transition with View Transitions API Circular Ripple + CSS fallback
  const handleToggleDark = useCallback((e: React.MouseEvent<HTMLButtonElement>) => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const doc = document as Document & {
      startViewTransition?: (cb: () => void) => { ready: Promise<void> };
    };

    if (!reducedMotion && typeof doc.startViewTransition === 'function') {
      const rect = e.currentTarget.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      const transition = doc.startViewTransition(() => {
        flushSync(() => {
          setIsDark((prev) => !prev);
        });
      });

      transition.ready
        .then(() => {
          document.documentElement.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 420,
              easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
              pseudoElement: '::view-transition-new(root)',
            }
          );
        })
        .catch(() => {
          // Ignore aborted view transitions
        });
      return;
    }

    document.documentElement.classList.add('theme-transitioning');
    setIsDark((prev) => !prev);
    window.setTimeout(() => {
      document.documentElement.classList.remove('theme-transitioning');
    }, 380);
  }, []);

  // Parse and compute layout deterministically
  const parseResult = useMemo(
    () => parseDiagram(project.code, project.mode),
    [project.code, project.mode]
  );

  const freeLines = project.freeLines ?? [];

  const layout = useMemo(
    () =>
      computeDiagramLayout({
        nodes: parseResult.nodes,
        edges: parseResult.edges,
        mode: project.mode,
        direction: project.direction,
        routing: project.routing,
        manualPositions: project.manualPositions,
        manualOffsets: project.manualOffsets,
        nodeSizes: project.nodeSizes,
        nodeStyles: project.nodeStyles,
        edgeStyles: project.edgeStyles,
        groups: project.groups,
        texts: project.texts,
        images: project.images,
        freeLines,
      }),
    [
      parseResult.nodes,
      parseResult.edges,
      project.mode,
      project.direction,
      project.routing,
      project.manualPositions,
      project.manualOffsets,
      project.nodeSizes,
      project.nodeStyles,
      project.edgeStyles,
      project.groups,
      project.texts,
      project.images,
      freeLines,
    ]
  );

  const resolvedCustomPalette = useMemo(
    () => project.customPalette ?? loadSavedCustomPalette() ?? DEFAULT_CUSTOM_PALETTE,
    [project.customPalette]
  );

  const activeTheme = useMemo(
    () => resolveActiveTheme(project.themeId, resolvedCustomPalette),
    [project.themeId, resolvedCustomPalette]
  );

  // Resolve current selection objects
  const selectedNodes = useMemo(
    () => layout.nodes.filter((n) => selection.nodeIds.includes(n.id)),
    [layout.nodes, selection.nodeIds]
  );
  const selectedNode =
    selectedNodes.length === 1 &&
    selection.textIds.length === 0 &&
    selection.imageIds.length === 0
      ? selectedNodes[0]
      : null;

  const selectedEdge = useMemo(
    () =>
      selection.edgeId
        ? layout.edges.find((e) => e.id === selection.edgeId) ?? null
        : null,
    [selection.edgeId, layout.edges]
  );

  const selectedFreeLine = useMemo(
    () =>
      selection.freeLineId
        ? freeLines.find((fl) => fl.id === selection.freeLineId) ?? null
        : null,
    [selection.freeLineId, freeLines]
  );

  const selectedGroup = useMemo(
    () =>
      selection.groupId
        ? project.groups.find((g) => g.id === selection.groupId) ?? null
        : null,
    [selection.groupId, project.groups]
  );

  const selectedTexts = useMemo(
    () => project.texts.filter((item) => selection.textIds.includes(item.id)),
    [project.texts, selection.textIds]
  );
  const selectedText =
    selectedTexts.length === 1 &&
    selection.nodeIds.length === 0 &&
    selection.imageIds.length === 0
      ? selectedTexts[0]
      : null;

  const selectedImages = useMemo(
    () => project.images.filter((item) => selection.imageIds.includes(item.id)),
    [project.images, selection.imageIds]
  );
  const selectedImage =
    selectedImages.length === 1 &&
    selection.nodeIds.length === 0 &&
    selection.textIds.length === 0
      ? selectedImages[0]
      : null;

  const highlightedLine = selectedNode?.line ?? selectedEdge?.line ?? null;

  // ============================================================================
  // Two-Way Sync Canvas Mode & Image Actions
  // ============================================================================

  const handleQuickAddShape = useCallback(
    (shape: NodeShape, worldPos?: { x: number; y: number }) => {
      const def = getShapeDefinition(shape);
      const baseName =
        shape === 'decision'
          ? 'Check?'
          : shape === 'database'
            ? 'Database'
            : def.label;
      const uniqueLabel = generateUniqueNodeLabel(parseResult.nodes, baseName);
      const syntaxShape: NodeShape = isCoreSyntaxShape(shape) ? shape : 'process';
      const { nextCode, newNodeId } = addNodeToCode(
        project.code,
        project.mode,
        uniqueLabel,
        syntaxShape
      );

      // Freeze all existing nodes in place so adding a shape never shifts existing shapes
      const lockedPositions = snapshotLockedPositions(layout.nodes);
      if (worldPos) {
        lockedPositions[newNodeId] = {
          x: Math.round(worldPos.x),
          y: Math.round(worldPos.y),
        };
      } else if (layout.nodes.length > 0) {
        lockedPositions[newNodeId] = {
          x: Math.round((layout.bounds.minX + layout.bounds.maxX) / 2 + 40),
          y: Math.round(layout.bounds.maxY + 72),
        };
      }

      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => ({
        ...prev,
        code: nextCode,
        manualPositions: lockedPositions,
        manualOffsets: {},
        nodeStyles: isCoreSyntaxShape(shape)
          ? prev.nodeStyles
          : {
              ...prev.nodeStyles,
              [newNodeId]: { ...prev.nodeStyles[newNodeId], shape },
            },
      }));
      setSelection({
        nodeIds: [newNodeId],
        edgeId: null,
        freeLineId: null,
        groupId: null,
        textIds: [],
        imageIds: [],
      });
    },
    [parseResult.nodes, project.code, project.mode, layout.nodes, layout.bounds, commitProject]
  );

  const handleQuickAddGroup = useCallback(
    (label: string, worldPos?: { x: number; y: number }) => {
      const width = 320;
      const height = 220;
      const tint =
        GROUP_TINT_CYCLE[project.groups.length % GROUP_TINT_CYCLE.length];

      let gx: number;
      let gy: number;
      if (worldPos) {
        gx = Math.round(worldPos.x - width / 2);
        gy = Math.round(worldPos.y - height / 2);
      } else if (layout.nodes.length > 0) {
        const cx = (layout.bounds.minX + layout.bounds.maxX) / 2;
        const cy = (layout.bounds.minY + layout.bounds.maxY) / 2;
        const stagger = (project.groups.length % 4) * 28;
        gx = Math.round(cx - width / 2 + stagger);
        gy = Math.round(cy - height / 2 + stagger);
      } else {
        gx = -width / 2;
        gy = -height / 2;
      }

      const newGroup: GroupBox = {
        id: `grp-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        label,
        x: gx,
        y: gy,
        width,
        height,
        tint,
      };

      commitProject((prev) => ({
        ...prev,
        groups: [...prev.groups, newGroup],
      }));
      setSelection({
        nodeIds: [],
        edgeId: null,
        freeLineId: null,
        groupId: newGroup.id,
        textIds: [],
        imageIds: [],
      });
      notify(t.toastGroupAdded, 'success');
    },
    [
      project.groups.length,
      layout.nodes.length,
      layout.bounds,
      commitProject,
      notify,
      t.toastGroupAdded,
    ]
  );

  const handleQuickAddText = useCallback(
    (worldPos?: { x: number; y: number }) => {
      let tx: number;
      let ty: number;
      if (worldPos) {
        tx = Math.round(worldPos.x - 80);
        ty = Math.round(worldPos.y - 20);
      } else if (layout.nodes.length > 0) {
        const cx = (layout.bounds.minX + layout.bounds.maxX) / 2;
        const stagger = (project.texts.length % 5) * 24;
        tx = Math.round(cx - 110 + stagger);
        ty = Math.round(layout.bounds.minY - 64 + stagger);
      } else {
        const stagger = (project.texts.length % 5) * 24;
        tx = -90 + stagger;
        ty = -24 + stagger;
      }

      const newText: FloatingText = {
        id: `txt-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        content: t.defaultTextContent,
        x: tx,
        y: ty,
        width: 240,
        fontSize: 22,
        fontFamily: 'Syne',
        color: isDarkHex(activeTheme.canvasBg) ? '#F4F1EA' : '#111111',
        bold: true,
        italic: false,
        underline: false,
        uppercase: false,
        align: 'left',
        boxStyle: 'none',
        boxFill: '#FFD17A',
        rotation: 0,
        opacity: 1,
      };

      commitProject((prev) => ({
        ...prev,
        texts: [...prev.texts, newText],
      }));
      setSelection({
        nodeIds: [],
        edgeId: null,
        freeLineId: null,
        groupId: null,
        textIds: [newText.id],
        imageIds: [],
      });
      notify(t.toastTextAdded, 'success');
      return newText;
    },
    [
      layout.nodes.length,
      layout.bounds,
      project.texts.length,
      t.defaultTextContent,
      t.toastTextAdded,
      activeTheme.canvasBg,
      commitProject,
      notify,
    ]
  );

  const handleAddImageFiles = useCallback(
    async (files: FileList | File[], worldPos?: { x: number; y: number }) => {
      const validFiles = Array.from(files).filter(isImageFile);
      if (validFiles.length === 0) return;

      try {
        const createdImages: CanvasImage[] = [];
        for (let i = 0; i < validFiles.length; i++) {
          const file = validFiles[i];
          const processed = await compressImageFileToDataUrl(file, {
            maxEdge: 960,
            quality: 0.84,
          });
          const maxDisplayW = 260;
          const scale =
            processed.width > maxDisplayW ? maxDisplayW / processed.width : 1;
          const displayW = Math.max(80, Math.round(processed.width * scale));
          const displayH = Math.max(60, Math.round(processed.height * scale));

          let ix: number;
          let iy: number;
          const stagger = (project.images.length + i) * 24;
          if (worldPos) {
            ix = Math.round(worldPos.x - displayW / 2 + i * 24);
            iy = Math.round(worldPos.y - displayH / 2 + i * 24);
          } else if (layout.nodes.length > 0) {
            const cx = (layout.bounds.minX + layout.bounds.maxX) / 2;
            const cy = (layout.bounds.minY + layout.bounds.maxY) / 2;
            ix = Math.round(cx + layout.bounds.width / 2 + 48 + (stagger % 96));
            iy = Math.round(cy - displayH / 2 + (stagger % 96));
          } else {
            ix = Math.round(-displayW / 2 + stagger);
            iy = Math.round(-displayH / 2 + stagger);
          }

          createdImages.push({
            id: `img-${Date.now().toString(36)}-${i}-${Math.random().toString(36).slice(2, 5)}`,
            src: processed.dataUrl,
            name: processed.name,
            x: ix,
            y: iy,
            width: displayW,
            height: displayH,
            naturalWidth: processed.width,
            naturalHeight: processed.height,
            rotation: 0,
            opacity: 1,
            borderStyle: 'neo',
            borderRadius: 12,
            objectFit: 'cover',
            aspectLocked: true,
          });
        }

        if (createdImages.length > 0) {
          commitProject((prev) => ({
            ...prev,
            images: [...prev.images, ...createdImages],
          }));
          setSelection({
            nodeIds: [],
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: [],
            imageIds: [createdImages[createdImages.length - 1].id],
          });
          notify(t.toastImageAdded, 'success');
        }
      } catch {
        notify(t.toastImageError, 'error');
      }
    },
    [
      project.images.length,
      layout.nodes.length,
      layout.bounds,
      commitProject,
      notify,
      t.toastImageAdded,
      t.toastImageError,
    ]
  );

  const handleUpdateImagesLive = useCallback(
    (updates: Record<string, Partial<CanvasImage>>) => {
      replaceProjectLive((prev) => ({
        ...prev,
        images: prev.images.map((item) =>
          updates[item.id] ? { ...item, ...updates[item.id] } : item
        ),
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateImageCommit = useCallback(
    (imageId: string, patch: Partial<CanvasImage>) => {
      commitProject((prev) => ({
        ...prev,
        images: prev.images.map((item) =>
          item.id === imageId ? { ...item, ...patch } : item
        ),
      }));
    },
    [commitProject]
  );

  const handleReplaceCanvasImage = useCallback(
    async (imageId: string, file: File) => {
      if (!isImageFile(file)) return;
      try {
        const processed = await compressImageFileToDataUrl(file, {
          maxEdge: 960,
          quality: 0.84,
        });
        commitProject((prev) => ({
          ...prev,
          images: prev.images.map((item) =>
            item.id === imageId
              ? {
                  ...item,
                  src: processed.dataUrl,
                  name: processed.name,
                  naturalWidth: processed.width,
                  naturalHeight: processed.height,
                }
              : item
          ),
        }));
        notify(t.toastImageAdded, 'success');
      } catch {
        notify(t.toastImageError, 'error');
      }
    },
    [commitProject, notify, t.toastImageAdded, t.toastImageError]
  );

  const handleUploadNodeImage = useCallback(
    async (nodeId: string, file: File) => {
      if (!isImageFile(file)) return;
      try {
        const processed = await compressImageFileToDataUrl(file, {
          maxEdge: 640,
          quality: 0.82,
        });
        commitProject((prev) => {
          const existing = prev.nodeStyles[nodeId]?.image;
          return {
            ...prev,
            nodeStyles: {
              ...prev.nodeStyles,
              [nodeId]: {
                ...prev.nodeStyles[nodeId],
                image: {
                  src: processed.dataUrl,
                  mode: existing?.mode ?? 'cover',
                  overlayOpacity: existing?.overlayOpacity ?? 0.35,
                },
              },
            },
          };
        });
        notify(t.toastImageAdded, 'success');
      } catch {
        notify(t.toastImageError, 'error');
      }
    },
    [commitProject, notify, t.toastImageAdded, t.toastImageError]
  );

  const handleRemoveNodeImage = useCallback(
    (nodeId: string) => {
      commitProject((prev) => {
        const current = prev.nodeStyles[nodeId];
        if (!current) return prev;
        const rest = { ...current };
        delete rest.image;
        return {
          ...prev,
          nodeStyles: {
            ...prev.nodeStyles,
            [nodeId]: rest,
          },
        };
      });
    },
    [commitProject]
  );

  // Global clipboard paste listener for dropping images straight onto the canvas
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (showCover || exportOpen || pasteJsonOpen || templatesOpen || infoOpen) return;
      if (isEditableElement(e.target)) return;
      const items = e.clipboardData?.items;
      if (!items) return;
      const imgFiles: File[] = [];
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const f = items[i].getAsFile();
          if (f) imgFiles.push(f);
        }
      }
      if (imgFiles.length > 0) {
        e.preventDefault();
        handleAddImageFiles(imgFiles);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [
    showCover,
    exportOpen,
    pasteJsonOpen,
    templatesOpen,
    infoOpen,
    handleAddImageFiles,
  ]);

  const handleImportFlowInkJson = useCallback(
    (rawText: string): { ok: true } | { ok: false; error: string } => {
      const result = importFlowInkJson(rawText, project);
      if (!result.ok) {
        return { ok: false, error: result.error };
      }
      modeCodeCacheRef.current[result.project.mode] = result.project.code;
      setSelection(EMPTY_SELECTION);
      triggerLayoutAnimation();
      commitProject(() => result.project);
      setFitTrigger((n) => n + 1);
      notify(t.toastJsonImported, 'success');
      return { ok: true };
    },
    [project, triggerLayoutAnimation, commitProject, notify, t.toastJsonImported]
  );

  const handleConnectNodes = useCallback(
    (sourceId: string, targetId: string) => {
      const src = parseResult.nodes.find((n) => n.id === sourceId);
      const tgt = parseResult.nodes.find((n) => n.id === targetId);
      if (!src || !tgt || src.id === tgt.id) return;
      const nextCode = addEdgeToCode(project.code, project.mode, src, tgt);
      if (nextCode === project.code) return;
      const lockedPositions = snapshotLockedPositions(layout.nodes);
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => ({
        ...prev,
        code: nextCode,
        manualPositions: lockedPositions,
        manualOffsets: {},
      }));
    },
    [parseResult.nodes, project.code, project.mode, layout.nodes, commitProject]
  );

  const handleAddFreeLine = useCallback(
    (line: FreeLine) => {
      commitProject((prev) => ({
        ...prev,
        freeLines: [...(prev.freeLines ?? []), line],
      }));
      setSelection({
        nodeIds: [],
        edgeId: null,
        freeLineId: line.id,
        groupId: null,
        textIds: [],
        imageIds: [],
      });
      setActiveTool('select');
    },
    [commitProject]
  );

  const handleUpdateFreeLineLive = useCallback(
    (lineId: string, patch: Partial<FreeLine>) => {
      replaceProjectLive((prev) => ({
        ...prev,
        freeLines: (prev.freeLines ?? []).map((fl) =>
          fl.id === lineId ? { ...fl, ...patch } : fl
        ),
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateFreeLineCommit = useCallback(
    (lineId: string, patch: Partial<FreeLine>) => {
      commitProject((prev) => ({
        ...prev,
        freeLines: (prev.freeLines ?? []).map((fl) =>
          fl.id === lineId ? { ...fl, ...patch } : fl
        ),
      }));
    },
    [commitProject]
  );

  const handleUpdateEdgeWaypointsLive = useCallback(
    (edgeId: string, waypoints: Point[]) => {
      replaceProjectLive((prev) => ({
        ...prev,
        edgeStyles: {
          ...prev.edgeStyles,
          [edgeId]: {
            ...prev.edgeStyles[edgeId],
            waypoints,
          },
        },
      }));
    },
    [replaceProjectLive]
  );

  const handleCommitEdgeWaypoints = useCallback(
    (edgeId: string, waypoints: Point[]) => {
      commitProject((prev) => ({
        ...prev,
        edgeStyles: {
          ...prev.edgeStyles,
          [edgeId]: {
            ...prev.edgeStyles[edgeId],
            waypoints,
          },
        },
      }));
    },
    [commitProject]
  );

  const handleCommitFreeLineWaypoints = useCallback(
    (lineId: string, waypoints: Point[]) => {
      handleUpdateFreeLineCommit(lineId, { waypoints });
    },
    [handleUpdateFreeLineCommit]
  );

  const handleConvertEdgeToFreeLine = useCallback(
    (edge: LayoutEdge, end: 'start' | 'end', worldPt: Point) => {
      const lockedPositions = snapshotLockedPositions(layout.nodes);
      const nextCode = deleteEdgeFromCode(project.code, project.mode, edge);
      const ov = project.edgeStyles[edge.id];
      const newLine: FreeLine = {
        id: `fl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
        startNodeId: end === 'start' ? null : edge.source,
        startPoint:
          end === 'start' ? worldPt : edge.points[0] ?? { x: 0, y: 0 },
        endNodeId: end === 'end' ? null : edge.target,
        endPoint:
          end === 'end'
            ? worldPt
            : edge.points[edge.points.length - 1] ?? { x: 80, y: 0 },
        label: edge.label,
        routing: ov?.routing ?? project.routing,
        pattern: ov?.pattern ?? edge.pattern,
        arrowMode: ov?.arrowMode ?? edge.arrowMode,
        stroke: ov?.stroke,
        waypoints: ov?.waypoints ? [...ov.waypoints] : [],
      };
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => {
        const nextEdgeStyles = { ...prev.edgeStyles };
        delete nextEdgeStyles[edge.id];
        return {
          ...prev,
          code: nextCode,
          manualPositions: lockedPositions,
          manualOffsets: {},
          edgeStyles: nextEdgeStyles,
          freeLines: [...(prev.freeLines ?? []), newLine],
        };
      });
      setSelection({
        nodeIds: [],
        edgeId: null,
        freeLineId: newLine.id,
        groupId: null,
        textIds: [],
        imageIds: [],
      });
    },
    [layout.nodes, project.code, project.mode, project.edgeStyles, project.routing, commitProject]
  );

  const handleReconnectEdge = useCallback(
    (edge: LayoutEdge, end: 'start' | 'end', targetNodeId: string) => {
      const srcId = end === 'start' ? targetNodeId : edge.source;
      const tgtId = end === 'end' ? targetNodeId : edge.target;
      if (srcId === tgtId) return;
      const src = parseResult.nodes.find((n) => n.id === srcId);
      const tgt = parseResult.nodes.find((n) => n.id === tgtId);
      if (!src || !tgt) return;

      const lockedPositions = snapshotLockedPositions(layout.nodes);
      const removed = deleteEdgeFromCode(project.code, project.mode, edge);
      const nextCode = addEdgeToCode(removed, project.mode, src, tgt);
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => ({
        ...prev,
        code: nextCode,
        manualPositions: lockedPositions,
        manualOffsets: {},
      }));
      setSelection(EMPTY_SELECTION);
    },
    [parseResult.nodes, layout.nodes, project.code, project.mode, commitProject]
  );

  const handleAlign = useCallback(
    (action: AlignAction) => {
      if (selectedNodes.length < 2) return;
      const nextOffsets = computeAlignedOffsets(
        selectedNodes,
        action,
        project.manualOffsets
      );
      triggerLayoutAnimation();
      commitProject((prev) => ({ ...prev, manualOffsets: nextOffsets }));
    },
    [selectedNodes, project.manualOffsets, triggerLayoutAnimation, commitProject]
  );

  const handleDuplicateSelection = useCallback(() => {
    if (
      selectedNodes.length === 0 &&
      selectedTexts.length === 0 &&
      selectedImages.length === 0
    ) {
      return;
    }

    let nextCode = project.code;
    const lockedPositions = snapshotLockedPositions(layout.nodes);
    const nextSizes = { ...project.nodeSizes };
    const nextStyles = { ...project.nodeStyles };
    const newNodeIds: string[] = [];

    if (selectedNodes.length > 0) {
      const { nextCode: dupCode, clonedMap } = duplicateNodesInCode(
        project.code,
        project.mode,
        selectedNodes,
        parseResult.nodes
      );
      if (clonedMap.length > 0) {
        nextCode = dupCode;
        for (const pair of clonedMap) {
          if (project.nodeSizes[pair.originalId]) {
            nextSizes[pair.newId] = { ...project.nodeSizes[pair.originalId] };
          }
          if (project.nodeStyles[pair.originalId]) {
            nextStyles[pair.newId] = { ...project.nodeStyles[pair.originalId] };
          }
          const origNode = layout.nodes.find((n) => n.id === pair.originalId);
          if (origNode) {
            lockedPositions[pair.newId] = {
              x: Math.round(origNode.x + 24),
              y: Math.round(origNode.y + 24),
            };
          }
          newNodeIds.push(pair.newId);
        }
      }
    }

    const clonedTexts: FloatingText[] = selectedTexts.map((txt, idx) => ({
      ...txt,
      id: `txt-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      x: txt.x + 24,
      y: txt.y + 24,
    }));

    const clonedImages: CanvasImage[] = selectedImages.map((img, idx) => ({
      ...img,
      id: `img-${Date.now().toString(36)}-${idx}-${Math.random().toString(36).slice(2, 5)}`,
      x: img.x + 24,
      y: img.y + 24,
    }));

    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => ({
      ...prev,
      code: nextCode,
      manualPositions: selectedNodes.length > 0 ? lockedPositions : prev.manualPositions,
      manualOffsets: selectedNodes.length > 0 ? {} : prev.manualOffsets,
      nodeSizes: nextSizes,
      nodeStyles: nextStyles,
      texts: clonedTexts.length > 0 ? [...prev.texts, ...clonedTexts] : prev.texts,
      images:
        clonedImages.length > 0 ? [...prev.images, ...clonedImages] : prev.images,
    }));
    setSelection({
      nodeIds: newNodeIds,
      edgeId: null,
      freeLineId: null,
      groupId: null,
      textIds: clonedTexts.map((c) => c.id),
      imageIds: clonedImages.map((c) => c.id),
    });
    notify(t.toastDuplicated, 'success');
  }, [
    selectedNodes,
    selectedTexts,
    selectedImages,
    project,
    parseResult.nodes,
    layout.nodes,
    commitProject,
    notify,
    t.toastDuplicated,
  ]);

  const handleDeleteSelection = useCallback(() => {
    if (
      selection.nodeIds.length > 0 ||
      selection.textIds.length > 0 ||
      selection.imageIds.length > 0
    ) {
      const idsToDelete = new Set(selection.nodeIds);
      const textIdsToDelete = new Set(selection.textIds);
      const imageIdsToDelete = new Set(selection.imageIds);
      // Freeze remaining shapes at their exact current coordinates (0px shift!)
      const lockedPositions =
        selection.nodeIds.length > 0
          ? snapshotLockedPositions(layout.nodes, idsToDelete)
          : undefined;
      const nextCode =
        selection.nodeIds.length > 0
          ? deleteNodesFromCode(
              project.code,
              project.mode,
              selection.nodeIds,
              parseResult.nodes
            )
          : project.code;
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => {
        const nextSizes = { ...prev.nodeSizes };
        const nextStyles = { ...prev.nodeStyles };
        for (const id of idsToDelete) {
          delete nextSizes[id];
          delete nextStyles[id];
        }
        const nextFreeLines = (prev.freeLines ?? []).map((fl) => ({
          ...fl,
          startNodeId:
            fl.startNodeId && idsToDelete.has(fl.startNodeId)
              ? null
              : fl.startNodeId,
          endNodeId:
            fl.endNodeId && idsToDelete.has(fl.endNodeId) ? null : fl.endNodeId,
        }));
        return {
          ...prev,
          code: nextCode,
          manualPositions: lockedPositions ?? prev.manualPositions,
          manualOffsets: lockedPositions ? {} : prev.manualOffsets,
          nodeSizes: nextSizes,
          nodeStyles: nextStyles,
          texts: prev.texts.filter((item) => !textIdsToDelete.has(item.id)),
          images: prev.images.filter((item) => !imageIdsToDelete.has(item.id)),
          freeLines: nextFreeLines,
        };
      });
      setSelection(EMPTY_SELECTION);
      return;
    }

    if (selectedEdge) {
      const lockedPositions = snapshotLockedPositions(layout.nodes);
      const nextCode = deleteEdgeFromCode(project.code, project.mode, selectedEdge);
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => {
        const nextEdgeStyles = { ...prev.edgeStyles };
        delete nextEdgeStyles[selectedEdge.id];
        return {
          ...prev,
          code: nextCode,
          manualPositions: lockedPositions,
          manualOffsets: {},
          edgeStyles: nextEdgeStyles,
        };
      });
      setSelection(EMPTY_SELECTION);
      return;
    }

    if (selectedFreeLine) {
      commitProject((prev) => ({
        ...prev,
        freeLines: (prev.freeLines ?? []).filter((fl) => fl.id !== selectedFreeLine.id),
      }));
      setSelection(EMPTY_SELECTION);
      return;
    }

    if (selectedGroup) {
      commitProject((prev) => ({
        ...prev,
        groups: prev.groups.filter((g) => g.id !== selectedGroup.id),
      }));
      setSelection(EMPTY_SELECTION);
    }
  }, [
    selection.nodeIds,
    selection.textIds,
    selection.imageIds,
    selectedEdge,
    selectedFreeLine,
    selectedGroup,
    layout.nodes,
    project.code,
    project.mode,
    parseResult.nodes,
    commitProject,
  ]);

  const handleReverseEdge = useCallback(() => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, {
        startNodeId: selectedFreeLine.endNodeId,
        startPoint: selectedFreeLine.endPoint,
        endNodeId: selectedFreeLine.startNodeId,
        endPoint: selectedFreeLine.startPoint,
        waypoints: selectedFreeLine.waypoints
          ? [...selectedFreeLine.waypoints].reverse()
          : [],
      });
      notify(t.toastReversedEdge, 'success');
      return;
    }
    if (!selectedEdge) return;
    const lockedPositions = snapshotLockedPositions(layout.nodes);
    const nextCode = reverseEdgeInCode(project.code, project.mode, selectedEdge);
    if (nextCode === project.code) return;
    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => ({
      ...prev,
      code: nextCode,
      manualPositions: lockedPositions,
      manualOffsets: {},
    }));
    setSelection(EMPTY_SELECTION);
    notify(t.toastReversedEdge, 'success');
  }, [
    selectedFreeLine,
    selectedEdge,
    layout.nodes,
    project.code,
    project.mode,
    handleUpdateFreeLineCommit,
    commitProject,
    notify,
    t.toastReversedEdge,
  ]);

  // ============================================================================
  // File / Berkas Menu Handlers
  // ============================================================================

  const handleRenameProject = useCallback(
    (nextName: string) => {
      const cleaned = nextName.trim() || DEFAULT_PROJECT_NAME;
      commitProject((prev) => ({ ...prev, name: cleaned }));
      notify(t.toastRenamedProject, 'success');
    },
    [commitProject, notify, t.toastRenamedProject]
  );

  const handleConfirmNewProject = useCallback(() => {
    modeCodeCacheRef.current[project.mode] = '';
    setSelection(EMPTY_SELECTION);
    setConfirmNewOpen(false);
    commitProject((prev) => ({
      ...prev,
      name: DEFAULT_PROJECT_NAME,
      code: '',
      manualPositions: {},
      manualOffsets: {},
      nodeSizes: {},
      nodeStyles: {},
      edgeStyles: {},
      groups: [],
      texts: [],
      images: [],
      freeLines: [],
    }));
    setFitTrigger((n) => n + 1);
    notify(t.toastCanvasCleared, 'success');
  }, [project.mode, commitProject, notify, t.toastCanvasCleared]);

  const handleRequestNewProject = useCallback(() => {
    const hasContent =
      layout.nodes.length > 0 ||
      project.code.trim().length > 0 ||
      project.groups.length > 0 ||
      project.texts.length > 0 ||
      project.images.length > 0 ||
      (project.freeLines?.length ?? 0) > 0;
    if (hasContent) {
      setConfirmNewOpen(true);
    } else {
      handleConfirmNewProject();
    }
  }, [
    layout.nodes.length,
    project.code,
    project.groups.length,
    project.texts.length,
    project.images.length,
    project.freeLines,
    handleConfirmNewProject,
  ]);

  const handleImportFile = useCallback(
    (file: File) => {
      const reader = new FileReader();
      reader.onload = () => {
        const raw = String(reader.result ?? '');
        const lower = file.name.toLowerCase();
        const baseFileName = file.name
          .replace(/\.flowink\.json$/i, '')
          .replace(/\.(json|txt|mmd)$/i, '')
          .trim();

        if (lower.endsWith('.json')) {
          try {
            const imported = parseImportedProjectJson(raw);
            if (!imported.name || imported.name === DEFAULT_PROJECT_NAME) {
              imported.name = baseFileName || DEFAULT_PROJECT_NAME;
            }
            modeCodeCacheRef.current[imported.mode] = imported.code;
            setSelection(EMPTY_SELECTION);
            triggerLayoutAnimation();
            commitProject(() => imported);
            setFitTrigger((n) => n + 1);
            notify(t.toastImportedFile, 'success');
            return;
          } catch {
            const aiResult = importFlowInkJson(raw, project);
            if (aiResult.ok) {
              const nextProj: FlowInkProject = {
                ...aiResult.project,
                name: baseFileName || aiResult.project.name || DEFAULT_PROJECT_NAME,
              };
              modeCodeCacheRef.current[nextProj.mode] = nextProj.code;
              setSelection(EMPTY_SELECTION);
              triggerLayoutAnimation();
              commitProject(() => nextProj);
              setFitTrigger((n) => n + 1);
              notify(t.toastJsonImported, 'success');
              return;
            }
            notify(`${t.toastJsonInvalid} ${aiResult.error}`, 'error');
            return;
          }
        }

        // Plain flowchart (.txt) or Mermaid (.mmd)
        const trimmed = raw.trim();
        if (!trimmed) return;
        const converted = isMermaidSyntax(trimmed)
          ? convertMermaidToFlowInk(trimmed)
          : { code: trimmed, converted: false, direction: undefined };
        modeCodeCacheRef.current.flowchart = converted.code;
        setSelection(EMPTY_SELECTION);
        triggerLayoutAnimation();
        commitProject((prev) => ({
          ...prev,
          name: baseFileName || prev.name || DEFAULT_PROJECT_NAME,
          mode: 'flowchart',
          code: converted.code,
          direction: converted.direction ?? prev.direction,
          manualPositions: {},
          manualOffsets: {},
          nodeSizes: {},
          nodeStyles: {},
          edgeStyles: {},
          groups: [],
          texts: [],
          images: [],
          freeLines: [],
        }));
        setFitTrigger((n) => n + 1);
        notify(
          converted.converted ? t.toastMermaidImported : t.toastImportedFile,
          'success'
        );
      };
      reader.readAsText(file);
    },
    [
      project,
      triggerLayoutAnimation,
      commitProject,
      notify,
      t.toastImportedFile,
      t.toastJsonImported,
      t.toastJsonInvalid,
      t.toastMermaidImported,
    ]
  );

  const handleSaveProject = useCallback(() => {
    flushTextBurst();
    const updated = saveProjectToRecents(project, 5);
    setRecentProjects(updated);
    saveProjectToStorage(project);
    notify(t.toastSavedProject, 'success');
  }, [flushTextBurst, project, notify, t.toastSavedProject]);

  const handleSaveAsProject = useCallback(() => {
    flushTextBurst();
    exportProjectJson(project);
    const updated = saveProjectToRecents(project, 5);
    setRecentProjects(updated);
    notify(t.toastExportedJson, 'success');
  }, [flushTextBurst, project, notify, t.toastExportedJson]);

  const handleMakeCopy = useCallback(() => {
    flushTextBurst();
    const baseName = (project.name?.trim() || DEFAULT_PROJECT_NAME).replace(
      /\s*\(Copy\)$/i,
      ''
    );
    const copyName = `${baseName} (Copy)`;
    const copiedProject: FlowInkProject = { ...project, name: copyName };
    commitProject(() => copiedProject);
    const updated = saveProjectToRecents(copiedProject, 5);
    setRecentProjects(updated);
    notify(t.toastCopiedProject, 'success');
  }, [flushTextBurst, project, commitProject, notify, t.toastCopiedProject]);

  const handleLoadRecent = useCallback(
    (entry: RecentProjectEntry) => {
      modeCodeCacheRef.current[entry.project.mode] = entry.project.code;
      setSelection(EMPTY_SELECTION);
      triggerLayoutAnimation();
      commitProject(() => entry.project);
      setFitTrigger((n) => n + 1);
      notify(`${t.toastLoadedRecent} (${entry.name})`, 'success');
    },
    [triggerLayoutAnimation, commitProject, notify, t.toastLoadedRecent]
  );

  const handleDeleteRecent = useCallback((id: string) => {
    const updated = deleteRecentProject(id);
    setRecentProjects(updated);
  }, []);

  const handlePrint = useCallback(() => {
    window.print();
  }, []);

  // Global keyboard shortcuts (Save, Save As, Print, Undo/Redo, Duplicate, Delete, Escape, Canvas tool hotkeys)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showCover) return;
      const mod = e.ctrlKey || e.metaKey;
      const key = e.key.toLowerCase();

      if (mod && !e.altKey && key === 's') {
        e.preventDefault();
        if (e.shiftKey) {
          handleSaveAsProject();
        } else {
          handleSaveProject();
        }
        return;
      }

      if (mod && !e.altKey && key === 'p') {
        e.preventDefault();
        handlePrint();
        return;
      }

      if (mod && !e.altKey && key === 'z') {
        e.preventDefault();
        if (e.shiftKey) {
          handleRedo();
        } else {
          handleUndo();
        }
        return;
      }
      if (mod && !e.altKey && key === 'y') {
        e.preventDefault();
        handleRedo();
        return;
      }

      if (exportOpen || pasteJsonOpen || templatesOpen || infoOpen || confirmNewOpen) return;
      if (isEditableElement(e.target)) return;

      if (mod && key === 'd') {
        if (
          selection.nodeIds.length > 0 ||
          selection.textIds.length > 0 ||
          selection.imageIds.length > 0
        ) {
          e.preventDefault();
          handleDuplicateSelection();
        }
        return;
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (
          selection.nodeIds.length > 0 ||
          selection.textIds.length > 0 ||
          selection.imageIds.length > 0 ||
          selection.edgeId !== null ||
          selection.freeLineId !== null ||
          selection.groupId !== null
        ) {
          e.preventDefault();
          handleDeleteSelection();
        }
        return;
      }

      if (e.key === 'Escape') {
        setSelection(EMPTY_SELECTION);
        setActiveTool('select');
        return;
      }

      if (canvasMode && !mod && !e.altKey) {
        if (key === 'v') {
          setActiveTool('select');
        } else if (key === 'h') {
          setActiveTool('pan');
        } else if (key === 't') {
          setActiveTool('add-text');
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    showCover,
    exportOpen,
    pasteJsonOpen,
    templatesOpen,
    infoOpen,
    confirmNewOpen,
    canvasMode,
    selection,
    handleSaveProject,
    handleSaveAsProject,
    handlePrint,
    handleUndo,
    handleRedo,
    handleDuplicateSelection,
    handleDeleteSelection,
  ]);

  // ============================================================================
  // Standard Workspace Handlers
  // ============================================================================

  const handleModeChange = (nextMode: DiagramMode) => {
    if (nextMode === project.mode) return;
    modeCodeCacheRef.current[project.mode] = project.code;
    const cachedNextCode =
      modeCodeCacheRef.current[nextMode] ??
      (nextMode === 'mindmap' ? DEFAULT_MINDMAP_CODE : DEFAULT_FLOWCHART_CODE);

    setSelection(EMPTY_SELECTION);
    commitProject((prev) => ({
      ...prev,
      mode: nextMode,
      code: cachedNextCode,
      direction: nextMode === 'mindmap' ? 'LR' : 'TB',
      routing: nextMode === 'mindmap' ? 'curved' : 'orthogonal',
      manualPositions: {},
      manualOffsets: {},
    }));
    setFitTrigger((n) => n + 1);
  };

  const applyTemplate = useCallback(
    (tpl: StarterTemplate) => {
      modeCodeCacheRef.current[project.mode] = project.code;
      modeCodeCacheRef.current[tpl.mode] = tpl.code;

      setSelection(EMPTY_SELECTION);
      commitProject((prev) => ({
        ...prev,
        name: tpl.name,
        mode: tpl.mode,
        code: tpl.code,
        direction: tpl.direction ?? (tpl.mode === 'mindmap' ? 'LR' : 'TB'),
        routing: tpl.routing ?? (tpl.mode === 'mindmap' ? 'curved' : 'orthogonal'),
        manualPositions: {},
        manualOffsets: {},
        nodeSizes: {},
        nodeStyles: tpl.nodeStyles ? { ...tpl.nodeStyles } : {},
        edgeStyles: {},
        groups: [],
        texts: [],
        images: [],
        freeLines: [],
      }));
      setFitTrigger((n) => n + 1);
      notify(`${t.toastLoadedTemplate} ${tpl.name}.`, 'success');
    },
    [project.mode, project.code, commitProject, notify, t.toastLoadedTemplate]
  );

  const handleSelectTemplateById = useCallback(
    (templateId: string) => {
      const tpl = STARTER_TEMPLATES.find((item) => item.id === templateId);
      if (tpl) applyTemplate(tpl);
    },
    [applyTemplate]
  );

  const handleClearCanvas = useCallback(() => {
    modeCodeCacheRef.current[project.mode] = '';
    setSelection(EMPTY_SELECTION);
    commitProject((prev) => ({
      ...prev,
      code: '',
      manualPositions: {},
      manualOffsets: {},
      nodeSizes: {},
      nodeStyles: {},
      edgeStyles: {},
      groups: [],
      texts: [],
      images: [],
      freeLines: [],
    }));
    setFitTrigger((n) => n + 1);
    notify(t.toastCanvasCleared, 'success');
  }, [project.mode, commitProject, notify, t.toastCanvasCleared]);

  const handleCustomPaletteChange = useCallback(
    (patch: Partial<CustomPalette>) => {
      commitProject((prev) => ({
        ...prev,
        themeId: 'custom',
        customBg: null,
        customPalette: {
          ...(prev.customPalette ?? resolvedCustomPalette),
          ...patch,
        },
      }));
    },
    [commitProject, resolvedCustomPalette]
  );

  const handleSaveCustomPalette = useCallback(() => {
    saveCustomPaletteToStorage(resolvedCustomPalette);
    notify(t.toastPaletteSaved, 'success');
  }, [resolvedCustomPalette, notify, t.toastPaletteSaved]);

  const handleShareLink = async () => {
    flushTextBurst();
    const { hash, isLong } = encodeProjectToHash(project);
    try {
      window.history.replaceState(null, '', hash);
    } catch {
      // Ignore if sandboxed history restricts replaceState
    }
    const shareUrl = `${window.location.origin}${window.location.pathname}${window.location.search}${hash}`;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(shareUrl);
      } else {
        const tmp = document.createElement('textarea');
        tmp.value = shareUrl;
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        document.execCommand('copy');
        document.body.removeChild(tmp);
      }
      notify(isLong ? t.toastShareCopiedLong : t.toastShareCopied, 'success');
    } catch {
      notify(isLong ? t.toastShareCopiedLong : t.toastShareCopied, 'success');
    }
  };

  const handleUpdateManualOffsetsLive = useCallback(
    (updates: Record<string, ManualOffset>) => {
      replaceProjectLive((prev) => ({
        ...prev,
        manualOffsets: {
          ...prev.manualOffsets,
          ...updates,
        },
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateNodeSizeLive = useCallback(
    (nodeId: string, size: NodeSizeOverride) => {
      replaceProjectLive((prev) => ({
        ...prev,
        nodeSizes: {
          ...prev.nodeSizes,
          [nodeId]: size,
        },
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateGroupLive = useCallback(
    (
      groupId: string,
      patch: Partial<GroupBox>,
      movedNodeOffsets?: Record<string, ManualOffset>
    ) => {
      replaceProjectLive((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, ...patch } : g
        ),
        manualOffsets: movedNodeOffsets
          ? { ...prev.manualOffsets, ...movedNodeOffsets }
          : prev.manualOffsets,
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateGroupCommit = useCallback(
    (groupId: string, patch: Partial<GroupBox>) => {
      commitProject((prev) => ({
        ...prev,
        groups: prev.groups.map((g) =>
          g.id === groupId ? { ...g, ...patch } : g
        ),
      }));
    },
    [commitProject]
  );

  const handleUpdateTextsLive = useCallback(
    (updates: Record<string, Partial<FloatingText>>) => {
      replaceProjectLive((prev) => ({
        ...prev,
        texts: prev.texts.map((item) =>
          updates[item.id] ? { ...item, ...updates[item.id] } : item
        ),
      }));
    },
    [replaceProjectLive]
  );

  const handleUpdateTextCommit = useCallback(
    (textId: string, patch: Partial<FloatingText>) => {
      commitProject((prev) => ({
        ...prev,
        texts: prev.texts.map((item) =>
          item.id === textId ? { ...item, ...patch } : item
        ),
      }));
    },
    [commitProject]
  );

  const handleResetLayout = () => {
    triggerLayoutAnimation();
    commitProject((prev) => ({
      ...prev,
      manualPositions: {},
      manualOffsets: {},
    }));
    notify(t.toastRestoredLayout, 'success');
  };

  const handleInlineRenameNode = (node: LayoutNode, nextLabel: string) => {
    const nextCode = updateNodeLabelInCode(
      project.code,
      project.mode,
      node,
      nextLabel
    );
    const nextId =
      project.mode === 'flowchart' ? normalizeNodeId(nextLabel) : node.id;
    const lockedPositions = snapshotLockedPositions(layout.nodes);
    if (nextId !== node.id && lockedPositions[node.id]) {
      lockedPositions[nextId] = lockedPositions[node.id];
      delete lockedPositions[node.id];
    }

    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => {
      const nextSizes = { ...prev.nodeSizes };
      const nextNodeStyles = { ...prev.nodeStyles };
      if (nextId !== node.id) {
        if (nextSizes[node.id]) {
          nextSizes[nextId] = nextSizes[node.id];
          delete nextSizes[node.id];
        }
        if (nextNodeStyles[node.id]) {
          nextNodeStyles[nextId] = nextNodeStyles[node.id];
          delete nextNodeStyles[node.id];
        }
      }
      return {
        ...prev,
        code: nextCode,
        manualPositions: lockedPositions,
        manualOffsets: {},
        nodeSizes: nextSizes,
        nodeStyles: nextNodeStyles,
      };
    });

    if (selection.nodeIds.includes(node.id)) {
      setSelection((prev) => ({
        ...prev,
        nodeIds: prev.nodeIds.map((id) => (id === node.id ? nextId : id)),
      }));
    }
  };

  const handleChangeNodeShape = (shape: NodeShape) => {
    if (!selectedNode) return;
    triggerLayoutAnimation();

    if (project.mode === 'flowchart' && isCoreSyntaxShape(shape)) {
      const nextCode = updateNodeShapeInCode(
        project.code,
        project.mode,
        selectedNode,
        shape
      );
      modeCodeCacheRef.current[project.mode] = nextCode;
      commitProject((prev) => {
        const existing = prev.nodeStyles[selectedNode.id];
        const nextStyles = { ...prev.nodeStyles };
        if (existing) {
          const rest = { ...existing };
          delete rest.shape;
          nextStyles[selectedNode.id] = rest;
        }
        return { ...prev, code: nextCode, nodeStyles: nextStyles };
      });
      return;
    }

    // Extended 52-shape library or Mind Map mode: store shape in nodeStyles override
    commitProject((prev) => ({
      ...prev,
      nodeStyles: {
        ...prev.nodeStyles,
        [selectedNode.id]: {
          ...prev.nodeStyles[selectedNode.id],
          shape,
        },
      },
    }));
  };

  const handleChangeNodeStyle = (patch: Partial<NodeStyleOverride>) => {
    if (!selectedNode) return;
    commitProject((prev) => ({
      ...prev,
      nodeStyles: {
        ...prev.nodeStyles,
        [selectedNode.id]: {
          ...prev.nodeStyles[selectedNode.id],
          ...patch,
        },
      },
    }));
  };

  const handleResetNodeStyle = () => {
    if (!selectedNode) return;
    commitProject((prev) => {
      const next = { ...prev.nodeStyles };
      delete next[selectedNode.id];
      return { ...prev, nodeStyles: next };
    });
  };

  const handleResetNodeSize = () => {
    if (!selectedNode) return;
    triggerLayoutAnimation();
    commitProject((prev) => {
      const next = { ...prev.nodeSizes };
      delete next[selectedNode.id];
      return { ...prev, nodeSizes: next };
    });
  };

  const handleChangeEdgeLabel = (label: string) => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, {
        label: label.trim() || undefined,
      });
      return;
    }
    if (!selectedEdge) return;
    const nextCode = updateEdgeInCode(project.code, project.mode, selectedEdge, {
      label,
    });
    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => ({ ...prev, code: nextCode }));
  };

  const handleChangeEdgeLineShape = (routing: EdgeLineShape) => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, { routing });
      return;
    }
    if (!selectedEdge) return;
    commitProject((prev) => ({
      ...prev,
      edgeStyles: {
        ...prev.edgeStyles,
        [selectedEdge.id]: {
          ...prev.edgeStyles[selectedEdge.id],
          routing,
        },
      },
    }));
  };

  const handleClearSelectedLineWaypoints = () => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, { waypoints: [] });
      return;
    }
    if (!selectedEdge) return;
    commitProject((prev) => ({
      ...prev,
      edgeStyles: {
        ...prev.edgeStyles,
        [selectedEdge.id]: {
          ...prev.edgeStyles[selectedEdge.id],
          waypoints: [],
        },
      },
    }));
  };

  const handleChangeEdgePattern = (pattern: EdgePattern) => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, { pattern });
      return;
    }
    if (!selectedEdge) return;
    const nextCode =
      project.mode === 'flowchart'
        ? updateEdgeInCode(project.code, project.mode, selectedEdge, { pattern })
        : project.code;
    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => ({
      ...prev,
      code: nextCode,
      edgeStyles: {
        ...prev.edgeStyles,
        [selectedEdge.id]: {
          ...prev.edgeStyles[selectedEdge.id],
          pattern,
        },
      },
    }));
  };

  const handleChangeEdgeArrowMode = (arrowMode: ArrowMode) => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, { arrowMode });
      return;
    }
    if (!selectedEdge) return;
    const nextCode =
      project.mode === 'flowchart'
        ? updateEdgeInCode(project.code, project.mode, selectedEdge, { arrowMode })
        : project.code;
    modeCodeCacheRef.current[project.mode] = nextCode;
    commitProject((prev) => ({
      ...prev,
      code: nextCode,
      edgeStyles: {
        ...prev.edgeStyles,
        [selectedEdge.id]: {
          ...prev.edgeStyles[selectedEdge.id],
          arrowMode,
        },
      },
    }));
  };

  const handleChangeEdgeStroke = (stroke: string) => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, { stroke });
      return;
    }
    if (!selectedEdge) return;
    commitProject((prev) => ({
      ...prev,
      edgeStyles: {
        ...prev.edgeStyles,
        [selectedEdge.id]: {
          ...prev.edgeStyles[selectedEdge.id],
          stroke,
        },
      },
    }));
  };

  const handleResetEdgeStyle = () => {
    if (selectedFreeLine) {
      handleUpdateFreeLineCommit(selectedFreeLine.id, {
        stroke: undefined,
        pattern: 'solid',
        arrowMode: 'end',
        routing: project.routing,
        waypoints: [],
      });
      return;
    }
    if (!selectedEdge) return;
    commitProject((prev) => {
      const next = { ...prev.edgeStyles };
      delete next[selectedEdge.id];
      return { ...prev, edgeStyles: next };
    });
  };

  const handleDividerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const container = workspaceRef.current;
    if (!container) return;

    const onMove = (ev: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      const pct = ((ev.clientX - rect.left) / rect.width) * 100;
      setSplitPercent(Math.min(62, Math.max(22, pct)));
    };
    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  };

  const handleToggleCanvasMode = () => {
    setCanvasMode((prev) => {
      const next = !prev;
      if (next) {
        setMobileTab('canvas');
      } else {
        setActiveTool('select');
      }
      return next;
    });
  };

  const handleMobileTabChange = (tab: 'editor' | 'canvas') => {
    setMobileTab(tab);
    if (tab === 'editor') {
      setCanvasMode(false);
      setActiveTool('select');
    }
  };

  return (
    <div className="h-[100dvh] w-full overflow-x-hidden flex flex-col bg-[#FFFDF7] dark:bg-[#141416] text-[#111111] dark:text-[#F4F1EA]">
      {/* Animated Neo-Brutalist Cover Screen */}
      {showCover && (
        <CoverScreen
          t={t}
          skipNextTime={skipCoverPref}
          onToggleSkipNextTime={(skip) => {
            setSkipCoverPref(skip);
            saveSkipCoverToStorage(skip);
          }}
          onEnterWorkspace={() => setShowCover(false)}
        />
      )}

      <TopToolbar
        projectName={project.name ?? DEFAULT_PROJECT_NAME}
        onRenameProject={handleRenameProject}
        recentProjects={recentProjects}
        onNewProject={handleRequestNewProject}
        onImportFile={handleImportFile}
        onLoadRecent={handleLoadRecent}
        onDeleteRecent={handleDeleteRecent}
        onSaveProject={handleSaveProject}
        onSaveAsProject={handleSaveAsProject}
        onMakeCopy={handleMakeCopy}
        onPrint={handlePrint}
        mode={project.mode}
        onModeChange={handleModeChange}
        canvasMode={canvasMode}
        onToggleCanvasMode={handleToggleCanvasMode}
        canUndo={canUndoHistory(history)}
        canRedo={canRedoHistory(history)}
        onUndo={handleUndo}
        onRedo={handleRedo}
        direction={project.direction}
        onDirectionChange={(direction: LayoutDirection) => {
          triggerLayoutAnimation();
          commitProject((prev) => ({
            ...prev,
            direction,
            manualPositions: {},
            manualOffsets: {},
          }));
          setFitTrigger((n) => n + 1);
        }}
        routing={project.routing}
        onRoutingChange={(routing: EdgeRouting) =>
          commitProject((prev) => ({ ...prev, routing }))
        }
        themeId={project.themeId}
        onThemeChange={(themeId: DiagramThemeId) =>
          commitProject((prev) => ({ ...prev, themeId }))
        }
        customPalette={resolvedCustomPalette}
        onCustomPaletteChange={handleCustomPaletteChange}
        onSaveCustomPalette={handleSaveCustomPalette}
        customBg={project.customBg}
        onCustomBgChange={(customBg) =>
          commitProject((prev) => ({ ...prev, customBg }))
        }
        transparentCanvas={project.transparentCanvas}
        onTransparentCanvasChange={(transparentCanvas) =>
          commitProject((prev) => ({ ...prev, transparentCanvas }))
        }
        onOpenTemplates={() => setTemplatesOpen(true)}
        onShareLink={handleShareLink}
        onOpenExport={() => setExportOpen(true)}
        onOpenInfo={() => setInfoOpen(true)}
        isDark={isDark}
        onToggleDark={handleToggleDark}
        language={language}
        onLanguageChange={setLanguage}
        showCoverOnStartup={!skipCoverPref}
        onToggleShowCoverOnStartup={(show) => {
          const skip = !show;
          setSkipCoverPref(skip);
          saveSkipCoverToStorage(skip);
        }}
        customCursor={customCursor}
        onToggleCustomCursor={setCustomCursor}
        onGoHome={() => setShowCover(true)}
        editorCollapsed={editorCollapsed}
        onToggleEditorCollapsed={() => setEditorCollapsed((c) => !c)}
        t={t}
      />

      {/* Main Split / Canvas Workspace */}
      <main
        ref={workspaceRef}
        className="flex-1 min-h-0 flex px-1.5 sm:px-4 pt-1 pb-[68px] md:pb-4 gap-0 overflow-hidden"
      >
        {/* Editor Pane with smooth slide-collapse into Canvas Mode */}
        <div
          data-print-hide="true"
          style={{
            ['--desktop-split' as string]: canvasMode ? '0%' : `${splitPercent}%`,
          }}
          aria-hidden={canvasMode}
          className={`h-full min-h-0 shrink-0 transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            mobileTab === 'editor' && !canvasMode ? 'block w-full' : 'hidden'
          } ${
            canvasMode || editorCollapsed
              ? 'md:hidden lg:block'
              : 'md:block md:w-[40%]'
          } ${
            canvasMode
              ? 'lg:w-0 lg:opacity-0 lg:pointer-events-none lg:overflow-hidden'
              : 'lg:w-[var(--desktop-split)] lg:opacity-100'
          }`}
        >
          <CodeEditor
            code={project.code}
            onChange={handleCodeChange}
            mode={project.mode}
            errors={parseResult.errors}
            highlightedLine={highlightedLine}
            nodeCount={parseResult.nodes.length}
            edgeCount={parseResult.edges.length}
            onMermaidImported={(dir) => {
              if (dir && dir !== project.direction) {
                triggerLayoutAnimation();
                commitProject((prev) => ({
                  ...prev,
                  direction: dir,
                  manualPositions: {},
                  manualOffsets: {},
                }));
              }
              setFitTrigger((n) => n + 1);
              notify(t.toastMermaidImported, 'success');
            }}
            onOpenPasteJson={() => setPasteJsonOpen(true)}
            onAutoImportJson={handleImportFlowInkJson}
            onNotify={notify}
            t={t}
          />
        </div>

        {/* Desktop Draggable Divider Handle */}
        {!canvasMode && (
          <div
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize editor and canvas panels"
            tabIndex={0}
            onPointerDown={handleDividerPointerDown}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(22, p - 2));
              if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(62, p + 2));
            }}
            className="hidden lg:flex w-4 shrink-0 items-center justify-center cursor-col-resize group focus:outline-none"
          >
            <div className="w-1.5 h-16 rounded-full bg-[#111111]/25 dark:bg-[#F4F1EA]/30 group-hover:bg-[#C6F662] group-hover:border group-hover:border-[#111111] transition-colors" />
          </div>
        )}

        {/* Tablet spacer when editor is visible */}
        {!canvasMode && !editorCollapsed && (
          <div className="hidden md:block lg:hidden w-3 shrink-0" aria-hidden="true" />
        )}

        {/* Canvas Pane */}
        <div
          className={`h-full min-h-0 flex-1 min-w-0 ${
            mobileTab === 'canvas' || canvasMode ? 'block' : 'hidden md:block'
          }`}
        >
          <DiagramCanvas
            layout={layout}
            theme={activeTheme}
            mode={project.mode}
            direction={project.direction}
            routing={project.routing}
            canvasMode={canvasMode}
            mobileToolsOpen={mobileToolsOpen}
            onToggleMobileTools={() => setMobileToolsOpen((v) => !v)}
            activeTool={activeTool}
            onSelectTool={(nextTool) => {
              setActiveTool(nextTool);
              if (
                nextTool === 'add-text' ||
                nextTool === 'add-shape' ||
                nextTool === 'add-group'
              ) {
                setSelection(EMPTY_SELECTION);
              }
            }}
            activeShape={activeShape}
            onSelectShape={setActiveShape}
            onQuickAddShape={handleQuickAddShape}
            onQuickAddGroup={handleQuickAddGroup}
            onQuickAddText={handleQuickAddText}
            onAddImageFiles={handleAddImageFiles}
            onConnectNodes={handleConnectNodes}
            freeLines={freeLines}
            onAddFreeLine={handleAddFreeLine}
            onUpdateFreeLineLive={handleUpdateFreeLineLive}
            onUpdateEdgeWaypointsLive={handleUpdateEdgeWaypointsLive}
            onCommitEdgeWaypoints={handleCommitEdgeWaypoints}
            onCommitFreeLineWaypoints={handleCommitFreeLineWaypoints}
            onConvertEdgeToFreeLine={handleConvertEdgeToFreeLine}
            onReconnectEdge={handleReconnectEdge}
            onAlign={handleAlign}
            onDuplicate={handleDuplicateSelection}
            onDeleteSelection={handleDeleteSelection}
            groups={project.groups}
            onUpdateGroupLive={handleUpdateGroupLive}
            onRenameGroup={(groupId, label) =>
              handleUpdateGroupCommit(groupId, { label })
            }
            texts={project.texts}
            onUpdateTextsLive={handleUpdateTextsLive}
            onCommitTextContent={(textId, content) =>
              handleUpdateTextCommit(textId, { content })
            }
            images={project.images}
            onUpdateImagesLive={handleUpdateImagesLive}
            customBg={project.customBg}
            transparentCanvas={project.transparentCanvas}
            snapToGrid={project.snapToGrid}
            onToggleSnapToGrid={() =>
              commitProject((prev) => ({ ...prev, snapToGrid: !prev.snapToGrid }))
            }
            manualOffsets={project.manualOffsets}
            lockedPositionCount={Object.keys(project.manualPositions ?? {}).length}
            onBeginInteraction={handleBeginInteraction}
            onEndInteraction={handleEndInteraction}
            onUpdateManualOffsetsLive={handleUpdateManualOffsetsLive}
            onUpdateNodeSizeLive={handleUpdateNodeSizeLive}
            onResetLayout={handleResetLayout}
            nodeStyles={project.nodeStyles}
            edgeStyles={project.edgeStyles}
            selection={selection}
            onSelect={setSelection}
            onInlineRenameNode={handleInlineRenameNode}
            onLoadStarter={handleSelectTemplateById}
            fitTrigger={fitTrigger}
            animateLayout={animateLayout}
            t={t}
          >
            {selectedNode && (() => {
              const resolved = resolveNodeStyle(
                selectedNode,
                activeTheme,
                project.mode,
                project.nodeStyles[selectedNode.id]
              );
              return (
                <NodeInspector
                  node={selectedNode}
                  styleOverride={project.nodeStyles[selectedNode.id]}
                  resolvedFill={resolved.fill}
                  resolvedStroke={resolved.stroke}
                  resolvedStrokeWidth={resolved.strokeWidth}
                  resolvedTextColor={resolved.textColor}
                  onChangeShape={handleChangeNodeShape}
                  onChangeStyle={handleChangeNodeStyle}
                  onRenameNode={(nextLabel) =>
                    handleInlineRenameNode(selectedNode, nextLabel)
                  }
                  onUploadNodeImage={(file) =>
                    handleUploadNodeImage(selectedNode.id, file)
                  }
                  onRemoveNodeImage={() => handleRemoveNodeImage(selectedNode.id)}
                  onResetStyle={handleResetNodeStyle}
                  onResetSize={handleResetNodeSize}
                  onDuplicateNode={handleDuplicateSelection}
                  onDeleteNode={handleDeleteSelection}
                  onClose={() => setSelection(EMPTY_SELECTION)}
                  t={t}
                />
              );
            })()}

            {selectedEdge && (() => {
              const resolved = resolveEdgeStyle(
                selectedEdge,
                activeTheme,
                project.edgeStyles[selectedEdge.id]
              );
              const ov = project.edgeStyles[selectedEdge.id];
              return (
                <EdgeInspector
                  edge={selectedEdge}
                  mode={project.mode}
                  styleOverride={ov}
                  resolvedStroke={resolved.stroke}
                  resolvedPattern={resolved.pattern}
                  resolvedArrowMode={resolved.arrowMode}
                  resolvedLineShape={ov?.routing ?? project.routing}
                  waypointCount={ov?.waypoints?.length ?? 0}
                  onChangeLabel={handleChangeEdgeLabel}
                  onChangeLineShape={handleChangeEdgeLineShape}
                  onClearWaypoints={handleClearSelectedLineWaypoints}
                  onChangePattern={handleChangeEdgePattern}
                  onChangeArrowMode={handleChangeEdgeArrowMode}
                  onChangeStroke={handleChangeEdgeStroke}
                  onReverseEdge={handleReverseEdge}
                  onDeleteEdge={handleDeleteSelection}
                  onResetStyle={handleResetEdgeStyle}
                  onClose={() => setSelection(EMPTY_SELECTION)}
                  t={t}
                />
              );
            })()}

            {selectedFreeLine && (
              <EdgeInspector
                freeLine={selectedFreeLine}
                mode={project.mode}
                resolvedStroke={selectedFreeLine.stroke ?? activeTheme.edgeStroke}
                resolvedPattern={selectedFreeLine.pattern}
                resolvedArrowMode={selectedFreeLine.arrowMode}
                resolvedLineShape={selectedFreeLine.routing}
                waypointCount={selectedFreeLine.waypoints?.length ?? 0}
                onChangeLabel={handleChangeEdgeLabel}
                onChangeLineShape={handleChangeEdgeLineShape}
                onClearWaypoints={handleClearSelectedLineWaypoints}
                onChangePattern={handleChangeEdgePattern}
                onChangeArrowMode={handleChangeEdgeArrowMode}
                onChangeStroke={handleChangeEdgeStroke}
                onReverseEdge={handleReverseEdge}
                onDeleteEdge={handleDeleteSelection}
                onResetStyle={handleResetEdgeStyle}
                onClose={() => setSelection(EMPTY_SELECTION)}
                t={t}
              />
            )}

            {selectedGroup && (
              <GroupInspector
                group={selectedGroup}
                onUpdateGroup={(patch) =>
                  handleUpdateGroupCommit(selectedGroup.id, patch)
                }
                onDeleteGroup={handleDeleteSelection}
                onClose={() => setSelection(EMPTY_SELECTION)}
                t={t}
              />
            )}

            {selectedText && (
              <TextInspector
                textItem={selectedText}
                onUpdateText={(patch) =>
                  handleUpdateTextCommit(selectedText.id, patch)
                }
                onDuplicateText={handleDuplicateSelection}
                onDeleteText={handleDeleteSelection}
                onClose={() => setSelection(EMPTY_SELECTION)}
                t={t}
              />
            )}

            {selectedImage && (
              <ImageInspector
                image={selectedImage}
                onUpdate={(patch) =>
                  handleUpdateImageCommit(selectedImage.id, patch)
                }
                onReplaceFile={(file) =>
                  handleReplaceCanvasImage(selectedImage.id, file)
                }
                onDuplicate={handleDuplicateSelection}
                onDelete={handleDeleteSelection}
                onClose={() => setSelection(EMPTY_SELECTION)}
                t={t}
              />
            )}
          </DiagramCanvas>
        </div>
      </main>

      {/* Simplified 2-Tab Mobile Floating Pill Bottom Navigation */}
      <MobileNavBar
        activeTab={mobileTab}
        onChangeTab={handleMobileTabChange}
        errorCount={parseResult.errors.length}
        t={t}
      />

      {/* Categorized Template Gallery Modal (17 Templates) */}
      <TemplateGalleryModal
        open={templatesOpen}
        onClose={() => setTemplatesOpen(false)}
        onSelectTemplate={applyTemplate}
        onClearCanvas={handleClearCanvas}
        t={t}
      />

      {/* Confirm New Project Modal */}
      <ConfirmNewModal
        isOpen={confirmNewOpen}
        onCancel={() => setConfirmNewOpen(false)}
        onConfirm={handleConfirmNewProject}
        t={t}
      />

      {/* About / Info Modal */}
      <InfoModal open={infoOpen} onClose={() => setInfoOpen(false)} t={t} />

      {/* Multi-Format Export & Project Backup Modal */}
      <ExportModal
        isOpen={exportOpen}
        onClose={() => setExportOpen(false)}
        layout={layout}
        theme={activeTheme}
        mode={project.mode}
        customBg={project.customBg}
        transparentCanvas={project.transparentCanvas}
        nodeStyles={project.nodeStyles}
        edgeStyles={project.edgeStyles}
        groups={project.groups}
        texts={project.texts}
        images={project.images}
        project={project}
        onImportProject={(imported) => {
          modeCodeCacheRef.current[imported.mode] = imported.code;
          setSelection(EMPTY_SELECTION);
          commitProject(() => imported);
          setFitTrigger((n) => n + 1);
        }}
        onNotify={notify}
        t={t}
      />

      {/* Foolproof AI JSON Paste & Import Modal */}
      <PasteJsonModal
        isOpen={pasteJsonOpen}
        onClose={() => setPasteJsonOpen(false)}
        onImportJson={handleImportFlowInkJson}
        t={t}
      />

      {/* Crisp Neo-Brutalist Toast Feedback */}
      <Toast toast={toast} onDismiss={() => setToast(null)} />
    </div>
  );
}
