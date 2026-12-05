import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Grid3X3,
  ImagePlus,
  Maximize2,
  Minus,
  Pencil,
  Plus,
  RotateCcw,
  Type,
  Wrench,
  X,
} from 'lucide-react';
import {
  AlignAction,
  CanvasImage,
  CanvasTool,
  DiagramMode,
  DiagramTheme,
  EdgeRouting,
  EdgeStyleOverride,
  EMPTY_SELECTION,
  FloatingText,
  FreeLine,
  GroupBox,
  LayoutDirection,
  LayoutEdge,
  LayoutNode,
  LayoutResult,
  ManualOffset,
  NodeShape,
  NodeSizeOverride,
  NodeStyleOverride,
  Point,
  SelectionState,
} from '../types/diagram';
import {
  computeFreeLineRoute,
  getNodeIdsInsideGroup,
  GRID_SIZE,
  measureFloatingText,
  snapToGridValue,
  wrapLabelLines,
} from '../engine/layout';
import {
  getNodeShapeGeometry,
  getTextFontStack,
  GROUP_TINT_PALETTE,
  resolveEdgeStyle,
  resolveNodeStyle,
} from '../utils/svgBuilder';
import { isImageFile } from '../utils/imageUtils';
import { TranslationStrings } from '../i18n/translations';
import { CanvasToolDock } from './CanvasToolDock';
import { AlignBar } from './AlignBar';
import { MiniMap } from './MiniMap';

interface DiagramCanvasProps {
  layout: LayoutResult;
  theme: DiagramTheme;
  mode: DiagramMode;
  direction: LayoutDirection;
  routing: EdgeRouting;
  canvasMode: boolean;
  mobileToolsOpen: boolean;
  onToggleMobileTools: () => void;
  activeTool: CanvasTool;
  onSelectTool: (tool: CanvasTool) => void;
  activeShape: NodeShape;
  onSelectShape: (shape: NodeShape) => void;
  onQuickAddShape: (shape: NodeShape, worldPos?: { x: number; y: number }) => void;
  onQuickAddGroup: (label: string, worldPos?: { x: number; y: number }) => void;
  onQuickAddText: (worldPos?: { x: number; y: number }) => FloatingText;
  onAddImageFiles: (
    files: FileList | File[],
    worldPos?: { x: number; y: number }
  ) => void;
  onConnectNodes: (sourceId: string, targetId: string) => void;
  freeLines: FreeLine[];
  onAddFreeLine: (line: FreeLine) => void;
  onUpdateFreeLineLive: (lineId: string, patch: Partial<FreeLine>) => void;
  onUpdateEdgeWaypointsLive: (edgeId: string, waypoints: Point[]) => void;
  onCommitEdgeWaypoints: (edgeId: string, waypoints: Point[]) => void;
  onCommitFreeLineWaypoints: (lineId: string, waypoints: Point[]) => void;
  onConvertEdgeToFreeLine: (edge: LayoutEdge, end: 'start' | 'end', worldPt: Point) => void;
  onReconnectEdge: (edge: LayoutEdge, end: 'start' | 'end', targetNodeId: string) => void;
  onAlign: (action: AlignAction) => void;
  onDuplicate: () => void;
  onDeleteSelection: () => void;
  groups: GroupBox[];
  onUpdateGroupLive: (
    groupId: string,
    patch: Partial<GroupBox>,
    movedNodeOffsets?: Record<string, ManualOffset>
  ) => void;
  onRenameGroup: (groupId: string, nextLabel: string) => void;
  texts: FloatingText[];
  onUpdateTextsLive: (updates: Record<string, Partial<FloatingText>>) => void;
  onCommitTextContent: (textId: string, content: string) => void;
  images: CanvasImage[];
  onUpdateImagesLive: (updates: Record<string, Partial<CanvasImage>>) => void;
  customBg: string | null;
  transparentCanvas: boolean;
  snapToGrid: boolean;
  onToggleSnapToGrid: () => void;
  manualOffsets: Record<string, ManualOffset>;
  lockedPositionCount: number;
  onBeginInteraction: () => void;
  onEndInteraction: () => void;
  onUpdateManualOffsetsLive: (updates: Record<string, ManualOffset>) => void;
  onUpdateNodeSizeLive: (nodeId: string, size: NodeSizeOverride) => void;
  onResetLayout: () => void;
  nodeStyles: Record<string, NodeStyleOverride>;
  edgeStyles: Record<string, EdgeStyleOverride>;
  selection: SelectionState;
  onSelect: (next: SelectionState) => void;
  onInlineRenameNode: (node: LayoutNode, nextLabel: string) => void;
  onLoadStarter: (templateId: string) => void;
  fitTrigger: number;
  animateLayout: boolean;
  t: TranslationStrings;
  children?: React.ReactNode;
}

type ResizeCorner = 'nw' | 'ne' | 'sw' | 'se';

function colorToMarkerId(prefix: string, hex: string): string {
  return `live-${prefix}-${hex.replace(/[^a-zA-Z0-9]/g, '')}`;
}

function safeClipId(prefix: string, raw: string): string {
  return `${prefix}-${raw.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
}

export const DiagramCanvas: React.FC<DiagramCanvasProps> = ({
  layout,
  theme,
  mode,
  direction,
  routing,
  canvasMode,
  mobileToolsOpen,
  onToggleMobileTools,
  activeTool,
  onSelectTool,
  activeShape,
  onSelectShape,
  onQuickAddShape,
  onQuickAddGroup,
  onQuickAddText,
  onAddImageFiles,
  onConnectNodes,
  freeLines,
  onAddFreeLine,
  onUpdateFreeLineLive,
  onUpdateEdgeWaypointsLive,
  onCommitEdgeWaypoints,
  onCommitFreeLineWaypoints,
  onConvertEdgeToFreeLine,
  onReconnectEdge,
  onAlign,
  onDuplicate,
  onDeleteSelection,
  groups,
  onUpdateGroupLive,
  onRenameGroup,
  texts,
  onUpdateTextsLive,
  onCommitTextContent,
  images,
  onUpdateImagesLive,
  customBg,
  transparentCanvas,
  snapToGrid,
  onToggleSnapToGrid,
  manualOffsets,
  lockedPositionCount,
  onBeginInteraction,
  onEndInteraction,
  onUpdateManualOffsetsLive,
  onUpdateNodeSizeLive,
  onResetLayout,
  nodeStyles,
  edgeStyles,
  selection,
  onSelect,
  onInlineRenameNode,
  onLoadStarter,
  fitTrigger,
  animateLayout,
  t,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const splitImageInputRef = useRef<HTMLInputElement>(null);
  const [viewport, setViewport] = useState({ x: 0, y: 0, zoom: 1 });
  const viewportRef = useRef(viewport);
  viewportRef.current = viewport;

  const [containerSize, setContainerSize] = useState({ width: 800, height: 600 });
  const [miniMapCollapsed, setMiniMapCollapsed] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [isDragOverFiles, setIsDragOverFiles] = useState(false);

  const [editingNode, setEditingNode] = useState<{ id: string; value: string } | null>(null);
  const [editingGroup, setEditingGroup] = useState<{ id: string; value: string } | null>(null);
  const [editingText, setEditingText] = useState<{ id: string; value: string } | null>(null);
  const editingNodeInputRef = useRef<HTMLInputElement>(null);
  const editingTextAreaRef = useRef<HTMLTextAreaElement>(null);
  const editingOpenedAtRef = useRef<number>(0);
  const lastTapRef = useRef<{ id: string; time: number } | null>(null);

  useEffect(() => {
    if (!editingText?.id) return;
    editingOpenedAtRef.current = Date.now();
    const focusNow = () => {
      const el = editingTextAreaRef.current;
      if (el) {
        el.focus();
        el.select();
      }
    };
    focusNow();
    const id = requestAnimationFrame(focusNow);
    return () => cancelAnimationFrame(id);
  }, [editingText?.id]);

  useEffect(() => {
    if (!editingNode?.id) return;
    editingOpenedAtRef.current = Date.now();
    const focusNow = () => {
      const el = editingNodeInputRef.current;
      if (el) {
        el.focus();
        el.select();
      }
    };
    focusNow();
    const id = requestAnimationFrame(focusNow);
    return () => cancelAnimationFrame(id);
  }, [editingNode?.id]);

  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [marqueeRect, setMarqueeRect] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);
  const [connectingPreview, setConnectingPreview] = useState<{
    sourceId: string | null;
    startX: number;
    startY: number;
    currX: number;
    currY: number;
    targetId: string | null;
  } | null>(null);
  const [snapTargetNodeId, setSnapTargetNodeId] = useState<string | null>(null);

  const isMobileViewport = containerSize.width > 0 && containerSize.width < 768;
  const visualToolsActive = canvasMode || (isMobileViewport && mobileToolsOpen);

  const [isPanning, setIsPanning] = useState(false);
  const [isInteracting, setIsInteracting] = useState(false);
  const [draggingNodeIds, setDraggingNodeIds] = useState<Set<string>>(new Set());

  // Track newly added nodes, edges & texts for micro-animations (skip initial render)
  const initializedAnimRef = useRef(false);
  const seenNodeIdsRef = useRef<Set<string>>(new Set());
  const seenEdgeIdsRef = useRef<Set<string>>(new Set());
  const seenTextIdsRef = useRef<Set<string>>(new Set());
  const [freshNodeIds, setFreshNodeIds] = useState<Set<string>>(new Set());
  const [freshEdgeIds, setFreshEdgeIds] = useState<Set<string>>(new Set());
  const [freshTextIds, setFreshTextIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const currNodeIds = new Set(layout.nodes.map((n) => n.id));
    const currEdgeIds = new Set(layout.edges.map((e) => e.id));
    const currTextIds = new Set(texts.map((txt) => txt.id));

    if (!initializedAnimRef.current) {
      initializedAnimRef.current = true;
      seenNodeIdsRef.current = currNodeIds;
      seenEdgeIdsRef.current = currEdgeIds;
      seenTextIdsRef.current = currTextIds;
      return;
    }

    const addedNodes: string[] = [];
    for (const id of currNodeIds) {
      if (!seenNodeIdsRef.current.has(id)) addedNodes.push(id);
    }
    const addedEdges: string[] = [];
    for (const id of currEdgeIds) {
      if (!seenEdgeIdsRef.current.has(id)) addedEdges.push(id);
    }
    const addedTexts: string[] = [];
    for (const id of currTextIds) {
      if (!seenTextIdsRef.current.has(id)) addedTexts.push(id);
    }

    seenNodeIdsRef.current = currNodeIds;
    seenEdgeIdsRef.current = currEdgeIds;
    seenTextIdsRef.current = currTextIds;

    const timers: number[] = [];
    // Avoid firing pop-in when switching entire templates (many nodes appear at once)
    if (addedNodes.length > 0 && addedNodes.length <= 4) {
      setFreshNodeIds(new Set(addedNodes));
      timers.push(window.setTimeout(() => setFreshNodeIds(new Set()), 420));
    }
    if (addedEdges.length > 0 && addedEdges.length <= 4) {
      setFreshEdgeIds(new Set(addedEdges));
      timers.push(window.setTimeout(() => setFreshEdgeIds(new Set()), 420));
    }
    if (addedTexts.length > 0 && addedTexts.length <= 4) {
      setFreshTextIds(new Set(addedTexts));
      timers.push(window.setTimeout(() => setFreshTextIds(new Set()), 420));
    }
    return () => {
      timers.forEach((id) => window.clearTimeout(id));
    };
  }, [layout.nodes, layout.edges, texts]);

  // Pointer & touch tracking
  const activePointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const pinchStartRef = useRef<{
    dist: number;
    zoom: number;
    midX: number;
    midY: number;
    vpX: number;
    vpY: number;
  } | null>(null);

  const dragStateRef = useRef<
    | {
        kind: 'pan';
        pointerId: number;
        startClientX: number;
        startClientY: number;
        origVpX: number;
        origVpY: number;
        moved: boolean;
      }
    | {
        kind: 'marquee';
        pointerId: number;
        startWorldX: number;
        startWorldY: number;
        startClientX: number;
        startClientY: number;
        moved: boolean;
      }
    | {
        kind: 'nodes';
        pointerId: number;
        clickedNodeId: string;
        shiftKey: boolean;
        startClientX: number;
        startClientY: number;
        items: Array<{
          id: string;
          autoX: number;
          autoY: number;
          origDx: number;
          origDy: number;
        }>;
        moved: boolean;
      }
    | {
        kind: 'resize-node';
        pointerId: number;
        nodeId: string;
        corner: ResizeCorner;
        startClientX: number;
        startClientY: number;
        origWidth: number;
        origHeight: number;
        moved: boolean;
      }
    | {
        kind: 'connect';
        pointerId: number;
        sourceId: string | null;
        startWorldX: number;
        startWorldY: number;
      }
    | {
        kind: 'bend-waypoint';
        pointerId: number;
        targetKind: 'edge' | 'freeLine';
        id: string;
        index: number;
        waypoints: Point[];
        moved: boolean;
      }
    | {
        kind: 'free-line-end';
        pointerId: number;
        lineId: string;
        end: 'start' | 'end';
        moved: boolean;
      }
    | {
        kind: 'edge-end';
        pointerId: number;
        edge: LayoutEdge;
        end: 'start' | 'end';
        anchorX: number;
        anchorY: number;
        origEndX: number;
        origEndY: number;
        moved: boolean;
      }
    | {
        kind: 'group-move';
        pointerId: number;
        groupId: string;
        startClientX: number;
        startClientY: number;
        origX: number;
        origY: number;
        containedNodes: Array<{
          id: string;
          autoX: number;
          autoY: number;
          origDx: number;
          origDy: number;
        }>;
        moved: boolean;
      }
    | {
        kind: 'group-resize';
        pointerId: number;
        groupId: string;
        startClientX: number;
        startClientY: number;
        origWidth: number;
        origHeight: number;
        moved: boolean;
      }
    | {
        kind: 'texts';
        pointerId: number;
        clickedTextId: string;
        shiftKey: boolean;
        startClientX: number;
        startClientY: number;
        items: Array<{ id: string; origX: number; origY: number }>;
        moved: boolean;
      }
    | {
        kind: 'resize-text';
        pointerId: number;
        textId: string;
        startClientX: number;
        startClientY: number;
        origWidth: number;
        moved: boolean;
      }
    | {
        kind: 'rotate-text';
        pointerId: number;
        textId: string;
        centerX: number;
        centerY: number;
        moved: boolean;
      }
    | {
        kind: 'images';
        pointerId: number;
        clickedImageId: string;
        shiftKey: boolean;
        startClientX: number;
        startClientY: number;
        items: Array<{ id: string; origX: number; origY: number }>;
        moved: boolean;
      }
    | {
        kind: 'resize-image';
        pointerId: number;
        imageId: string;
        corner: ResizeCorner;
        startClientX: number;
        startClientY: number;
        origX: number;
        origY: number;
        origWidth: number;
        origHeight: number;
        aspectLocked: boolean;
        moved: boolean;
      }
    | {
        kind: 'rotate-image';
        pointerId: number;
        imageId: string;
        centerX: number;
        centerY: number;
        moved: boolean;
      }
    | null
  >(null);

  const clientToWorld = useCallback((clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    const vp = viewportRef.current;
    const localX = clientX - (rect?.left ?? 0);
    const localY = clientY - (rect?.top ?? 0);
    return {
      x: (localX - vp.x) / vp.zoom,
      y: (localY - vp.y) / vp.zoom,
    };
  }, []);

  const fitToScreen = useCallback(() => {
    const el = containerRef.current;
    if (
      !el ||
      (layout.nodes.length === 0 &&
        groups.length === 0 &&
        texts.length === 0 &&
        images.length === 0 &&
        freeLines.length === 0)
    ) {
      setViewport({ x: 0, y: 0, zoom: 1 });
      return;
    }
    const rect = el.getBoundingClientRect();
    if (rect.width < 10 || rect.height < 10) return;

    const padX = rect.width < 500 ? 32 : canvasMode ? 88 : 56;
    const padY = rect.width < 500 ? 72 : canvasMode ? 78 : 60;
    const contentW = Math.max(layout.bounds.width, 160);
    const contentH = Math.max(layout.bounds.height, 120);
    const scaleX = (rect.width - padX * 2) / contentW;
    const scaleY = (rect.height - padY * 2) / contentH;
    const nextZoom = Math.min(1.25, Math.max(0.25, Math.min(scaleX, scaleY)));

    const centerX = (layout.bounds.minX + layout.bounds.maxX) / 2;
    const centerY = (layout.bounds.minY + layout.bounds.maxY) / 2;

    setViewport({
      zoom: Number(nextZoom.toFixed(3)),
      x: rect.width / 2 - centerX * nextZoom,
      y: rect.height / 2 - centerY * nextZoom,
    });
  }, [
    layout.bounds,
    layout.nodes.length,
    groups.length,
    texts.length,
    images.length,
    freeLines.length,
    canvasMode,
  ]);

  useEffect(() => {
    const id = requestAnimationFrame(() => fitToScreen());
    return () => cancelAnimationFrame(id);
  }, [fitTrigger]);

  // Keep containerSize synced & refit smoothly on significant viewport/split changes
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let lastW = el.clientWidth;
    let lastH = el.clientHeight;
    if (lastW > 0 && lastH > 0) {
      setContainerSize({ width: lastW, height: lastH });
    }
    let rafId = 0;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const w = Math.round(entry.contentRect.width);
        const h = Math.round(entry.contentRect.height);
        if (w < 10 || h < 10) {
          lastW = w;
          lastH = h;
          continue;
        }
        setContainerSize({ width: w, height: h });
        const becameVisible = lastW < 10 || lastH < 10;
        const resizedSignificantly =
          Math.abs(w - lastW) > 36 || Math.abs(h - lastH) > 36;
        if (becameVisible || resizedSignificantly) {
          lastW = w;
          lastH = h;
          cancelAnimationFrame(rafId);
          rafId = requestAnimationFrame(() => fitToScreen());
        }
      }
    });
    observer.observe(el);
    return () => {
      cancelAnimationFrame(rafId);
      observer.disconnect();
    };
  }, [fitToScreen]);

  const zoomAtCenter = useCallback((factor: number) => {
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    setViewport((prev) => {
      const nextZoom = Math.min(2.5, Math.max(0.2, prev.zoom * factor));
      const worldX = (cx - prev.x) / prev.zoom;
      const worldY = (cy - prev.y) / prev.zoom;
      return {
        zoom: nextZoom,
        x: cx - worldX * nextZoom,
        y: cy - worldY * nextZoom,
      };
    });
  }, []);

  const handlePanToWorld = useCallback(
    (worldX: number, worldY: number) => {
      setViewport((prev) => ({
        ...prev,
        x: containerSize.width / 2 - worldX * prev.zoom,
        y: containerSize.height / 2 - worldY * prev.zoom,
      }));
    },
    [containerSize.width, containerSize.height]
  );

  const handleWheel = useCallback((e: React.WheelEvent<HTMLDivElement>) => {
    const targetEl = e.target as HTMLElement | null;
    if (
      targetEl?.closest(
        '[data-ui-overlay], [data-canvas-ui="true"], .overflow-y-auto, [role="dialog"]'
      )
    ) {
      return;
    }
    e.preventDefault();
    const el = containerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;
    const factor = e.deltaY < 0 ? 1.1 : 0.91;

    setViewport((prev) => {
      const nextZoom = Math.min(2.5, Math.max(0.2, prev.zoom * factor));
      const worldX = (mouseX - prev.x) / prev.zoom;
      const worldY = (mouseY - prev.y) / prev.zoom;
      return {
        zoom: nextZoom,
        x: mouseX - worldX * nextZoom,
        y: mouseY - worldY * nextZoom,
      };
    });
  }, []);

  const findNodeAtWorldPoint = useCallback(
    (wx: number, wy: number, excludeId?: string): LayoutNode | null => {
      for (let i = layout.nodes.length - 1; i >= 0; i--) {
        const n = layout.nodes[i];
        if (n.id === excludeId) continue;
        const pad = 10;
        if (
          wx >= n.x - n.width / 2 - pad &&
          wx <= n.x + n.width / 2 + pad &&
          wy >= n.y - n.height / 2 - pad &&
          wy <= n.y + n.height / 2 + pad
        ) {
          return n;
        }
      }
      return null;
    },
    [layout.nodes]
  );

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('[data-canvas-ui="true"]')) {
      return;
    }

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });

    if (activePointersRef.current.size === 2) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = containerRef.current?.getBoundingClientRect();
      const midX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const midY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);
      dragStateRef.current = null;
      setDraggingNodeIds(new Set());
      setIsPanning(false);
      setIsInteracting(false);
      setMarqueeRect(null);
      setConnectingPreview(null);
      pinchStartRef.current = {
        dist: Math.max(10, dist),
        zoom: viewportRef.current.zoom,
        midX,
        midY,
        vpX: viewportRef.current.x,
        vpY: viewportRef.current.y,
      };
      return;
    }

    if (e.button !== 0 && e.pointerType === 'mouse') return;

    const targetEl = e.target as HTMLElement;
    const hitCanvasItem =
      targetEl.closest('[data-node-id]') ||
      targetEl.closest('[data-edge-id]') ||
      targetEl.closest('[data-free-line-id]') ||
      targetEl.closest('[data-group-id]') ||
      targetEl.closest('[data-text-id]') ||
      targetEl.closest('[data-image-id]') ||
      targetEl.closest('[data-resize-handle]') ||
      targetEl.closest('[data-rotate-handle]') ||
      targetEl.closest('[data-connect-port]') ||
      targetEl.closest('[data-bend-handle]') ||
      targetEl.closest('[data-add-bend-handle]') ||
      targetEl.closest('[data-line-end-handle]');

    if (hitCanvasItem) return;

    const worldPt = clientToWorld(e.clientX, e.clientY);

    // Visual Tools: Add Shape, Add Group, Add Text, or Draw Standalone Line directly on empty canvas
    if (visualToolsActive && activeTool === 'add-shape') {
      onQuickAddShape(activeShape, {
        x: snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x),
        y: snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y),
      });
      onSelectTool('select');
      return;
    }

    if (visualToolsActive && activeTool === 'add-group') {
      onQuickAddGroup('Group', {
        x: snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x),
        y: snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y),
      });
      onSelectTool('select');
      return;
    }

    if (visualToolsActive && activeTool === 'add-text') {
      e.preventDefault();
      const created = onQuickAddText({
        x: snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x),
        y: snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y),
      });
      onSelectTool('select');
      editingOpenedAtRef.current = Date.now();
      setEditingText({ id: created.id, value: created.content });
      return;
    }

    if (visualToolsActive && activeTool === 'connect') {
      e.currentTarget.setPointerCapture(e.pointerId);
      const sx = snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x);
      const sy = snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y);
      dragStateRef.current = {
        kind: 'connect',
        pointerId: e.pointerId,
        sourceId: null,
        startWorldX: sx,
        startWorldY: sy,
      };
      setConnectingPreview({
        sourceId: null,
        startX: sx,
        startY: sy,
        currX: sx,
        currY: sy,
        targetId: null,
      });
      return;
    }

    e.currentTarget.setPointerCapture(e.pointerId);

    // Marquee selection in Canvas Mode (Select tool) or with Shift+drag
    const shouldMarquee =
      (canvasMode && activeTool === 'select' && e.pointerType === 'mouse') ||
      e.shiftKey;

    if (shouldMarquee) {
      dragStateRef.current = {
        kind: 'marquee',
        pointerId: e.pointerId,
        startWorldX: worldPt.x,
        startWorldY: worldPt.y,
        startClientX: e.clientX,
        startClientY: e.clientY,
        moved: false,
      };
      return;
    }

    // Default: pan canvas
    dragStateRef.current = {
      kind: 'pan',
      pointerId: e.pointerId,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origVpX: viewportRef.current.x,
      origVpY: viewportRef.current.y,
      moved: false,
    };
    setIsPanning(true);
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: LayoutNode) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (activePointersRef.current.size >= 2) return;

    // If Connect tool is active, start dragging a connector directly from this node
    if (visualToolsActive && activeTool === 'connect') {
      containerRef.current?.setPointerCapture(e.pointerId);
      const worldPt = clientToWorld(e.clientX, e.clientY);
      dragStateRef.current = {
        kind: 'connect',
        pointerId: e.pointerId,
        sourceId: node.id,
        startWorldX: node.x,
        startWorldY: node.y,
      };
      setConnectingPreview({
        sourceId: node.id,
        startX: node.x,
        startY: node.y,
        currX: worldPt.x,
        currY: worldPt.y,
        targetId: null,
      });
      return;
    }

    // Reliable double-tap / double-click inline rename (never swallowed by drag)
    const now = Date.now();
    if (
      lastTapRef.current &&
      lastTapRef.current.id === `node:${node.id}` &&
      now - lastTapRef.current.time < 340
    ) {
      lastTapRef.current = null;
      dragStateRef.current = null;
      setEditingNode({ id: node.id, value: node.label });
      return;
    }
    lastTapRef.current = { id: `node:${node.id}`, time: now };

    // Defer pointer capture until drag threshold (>4px) so double-click & taps stay crisp

    // If dragging a node that's already in a multi-selection, move all selected nodes together
    const inMulti =
      selection.nodeIds.includes(node.id) && selection.nodeIds.length > 1 && !e.shiftKey;
    const movingIds = inMulti ? selection.nodeIds : [node.id];
    const items = movingIds
      .map((id) => layout.nodes.find((n) => n.id === id))
      .filter((n): n is LayoutNode => Boolean(n))
      .map((n) => {
        const existing = manualOffsets[n.id] ?? { dx: 0, dy: 0 };
        return {
          id: n.id,
          autoX: n.autoX,
          autoY: n.autoY,
          origDx: existing.dx,
          origDy: existing.dy,
        };
      });

    dragStateRef.current = {
      kind: 'nodes',
      pointerId: e.pointerId,
      clickedNodeId: node.id,
      shiftKey: e.shiftKey,
      startClientX: e.clientX,
      startClientY: e.clientY,
      items,
      moved: false,
    };
  };

  const handlePortPointerDown = (
    e: React.PointerEvent,
    node: LayoutNode,
    portX: number,
    portY: number
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    const worldPt = clientToWorld(e.clientX, e.clientY);
    dragStateRef.current = {
      kind: 'connect',
      pointerId: e.pointerId,
      sourceId: node.id,
      startWorldX: portX,
      startWorldY: portY,
    };
    setConnectingPreview({
      sourceId: node.id,
      startX: portX,
      startY: portY,
      currX: worldPt.x,
      currY: worldPt.y,
      targetId: null,
    });
  };

  const handleNodeResizePointerDown = (
    e: React.PointerEvent,
    node: LayoutNode,
    corner: ResizeCorner
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'resize-node',
      pointerId: e.pointerId,
      nodeId: node.id,
      corner,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origWidth: node.width,
      origHeight: node.height,
      moved: false,
    };
  };

  const handleGroupPointerDown = (e: React.PointerEvent, group: GroupBox) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (canvasMode && activeTool === 'pan') {
      // Allow panning over groups when Pan tool is selected
      containerRef.current?.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        kind: 'pan',
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origVpX: viewportRef.current.x,
        origVpY: viewportRef.current.y,
        moved: false,
      };
      setIsPanning(true);
      return;
    }

    // Defer pointer capture until drag threshold (>4px) so double-click works reliably
    const insideIds = getNodeIdsInsideGroup(layout.nodes, group);
    const containedNodes = insideIds
      .map((id) => layout.nodes.find((n) => n.id === id))
      .filter((n): n is LayoutNode => Boolean(n))
      .map((n) => {
        const existing = manualOffsets[n.id] ?? { dx: 0, dy: 0 };
        return {
          id: n.id,
          autoX: n.autoX,
          autoY: n.autoY,
          origDx: existing.dx,
          origDy: existing.dy,
        };
      });

    dragStateRef.current = {
      kind: 'group-move',
      pointerId: e.pointerId,
      groupId: group.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: group.x,
      origY: group.y,
      containedNodes,
      moved: false,
    };
  };

  const handleGroupResizePointerDown = (e: React.PointerEvent, group: GroupBox) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'group-resize',
      pointerId: e.pointerId,
      groupId: group.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origWidth: group.width,
      origHeight: group.height,
      moved: false,
    };
  };

  const handleTextPointerDown = (e: React.PointerEvent, txt: FloatingText) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (canvasMode && activeTool === 'pan') {
      containerRef.current?.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        kind: 'pan',
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origVpX: viewportRef.current.x,
        origVpY: viewportRef.current.y,
        moved: false,
      };
      setIsPanning(true);
      return;
    }

    // Reliable double-tap / double-click inline edit for both mouse & touch
    const now = Date.now();
    if (
      lastTapRef.current &&
      lastTapRef.current.id === `text:${txt.id}` &&
      now - lastTapRef.current.time < 340
    ) {
      lastTapRef.current = null;
      dragStateRef.current = null;
      setEditingText({ id: txt.id, value: txt.content });
      return;
    }
    lastTapRef.current = { id: `text:${txt.id}`, time: now };

    // Defer pointer capture until drag threshold (>4px) so rapid taps/double-clicks are never swallowed
    const inMulti =
      selection.textIds.includes(txt.id) && selection.textIds.length > 1 && !e.shiftKey;
    const movingIds = inMulti ? selection.textIds : [txt.id];
    const items = movingIds
      .map((id) => texts.find((item) => item.id === id))
      .filter((item): item is FloatingText => Boolean(item))
      .map((item) => ({
        id: item.id,
        origX: item.x,
        origY: item.y,
      }));

    dragStateRef.current = {
      kind: 'texts',
      pointerId: e.pointerId,
      clickedTextId: txt.id,
      shiftKey: e.shiftKey,
      startClientX: e.clientX,
      startClientY: e.clientY,
      items,
      moved: false,
    };
  };

  const handleTextResizePointerDown = (
    e: React.PointerEvent,
    txt: FloatingText,
    currentWidth: number
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'resize-text',
      pointerId: e.pointerId,
      textId: txt.id,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origWidth: currentWidth,
      moved: false,
    };
  };

  const handleTextRotatePointerDown = (
    e: React.PointerEvent,
    txt: FloatingText,
    centerX: number,
    centerY: number
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'rotate-text',
      pointerId: e.pointerId,
      textId: txt.id,
      centerX,
      centerY,
      moved: false,
    };
  };

  const handleImagePointerDown = (e: React.PointerEvent, img: CanvasImage) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    if (canvasMode && activeTool === 'pan') {
      containerRef.current?.setPointerCapture(e.pointerId);
      dragStateRef.current = {
        kind: 'pan',
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origVpX: viewportRef.current.x,
        origVpY: viewportRef.current.y,
        moved: false,
      };
      setIsPanning(true);
      return;
    }

    containerRef.current?.setPointerCapture(e.pointerId);
    const inMulti =
      selection.imageIds.includes(img.id) && selection.imageIds.length > 1 && !e.shiftKey;
    const movingIds = inMulti ? selection.imageIds : [img.id];
    const items = movingIds
      .map((id) => images.find((item) => item.id === id))
      .filter((item): item is CanvasImage => Boolean(item))
      .map((item) => ({
        id: item.id,
        origX: item.x,
        origY: item.y,
      }));

    dragStateRef.current = {
      kind: 'images',
      pointerId: e.pointerId,
      clickedImageId: img.id,
      shiftKey: e.shiftKey,
      startClientX: e.clientX,
      startClientY: e.clientY,
      items,
      moved: false,
    };
  };

  const handleImageResizePointerDown = (
    e: React.PointerEvent,
    img: CanvasImage,
    corner: ResizeCorner
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'resize-image',
      pointerId: e.pointerId,
      imageId: img.id,
      corner,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: img.x,
      origY: img.y,
      origWidth: img.width,
      origHeight: img.height,
      aspectLocked: img.aspectLocked,
      moved: false,
    };
  };

  const handleImageRotatePointerDown = (
    e: React.PointerEvent,
    img: CanvasImage,
    centerX: number,
    centerY: number
  ) => {
    e.stopPropagation();
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    containerRef.current?.setPointerCapture(e.pointerId);
    onBeginInteraction();
    setIsInteracting(true);
    dragStateRef.current = {
      kind: 'rotate-image',
      pointerId: e.pointerId,
      imageId: img.id,
      centerX,
      centerY,
      moved: false,
    };
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointersRef.current.has(e.pointerId)) {
      activePointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    }

    // Two-finger pinch zoom
    if (activePointersRef.current.size === 2 && pinchStartRef.current) {
      const pts = Array.from(activePointersRef.current.values());
      const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      const rect = containerRef.current?.getBoundingClientRect();
      const currMidX = (pts[0].x + pts[1].x) / 2 - (rect?.left ?? 0);
      const currMidY = (pts[0].y + pts[1].y) / 2 - (rect?.top ?? 0);

      const p = pinchStartRef.current;
      const ratio = dist / p.dist;
      const nextZoom = Math.min(2.5, Math.max(0.2, p.zoom * ratio));
      const worldX = (p.midX - p.vpX) / p.zoom;
      const worldY = (p.midY - p.vpY) / p.zoom;
      setViewport({
        zoom: nextZoom,
        x: currMidX - worldX * nextZoom,
        y: currMidY - worldY * nextZoom,
      });
      return;
    }

    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (drag.kind === 'connect') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const hitNode = findNodeAtWorldPoint(worldPt.x, worldPt.y, drag.sourceId ?? undefined);
      setConnectingPreview({
        sourceId: drag.sourceId,
        startX: drag.startWorldX,
        startY: drag.startWorldY,
        currX: hitNode ? hitNode.x : worldPt.x,
        currY: hitNode ? hitNode.y : worldPt.y,
        targetId: hitNode?.id ?? null,
      });
      return;
    }

    if (drag.kind === 'bend-waypoint') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const nx = snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x);
      const ny = snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y);
      drag.moved = true;
      const nextWps = drag.waypoints.map((pt, i) =>
        i === drag.index ? { x: nx, y: ny } : pt
      );
      drag.waypoints = nextWps;
      if (drag.targetKind === 'edge') {
        onUpdateEdgeWaypointsLive(drag.id, nextWps);
      } else {
        onUpdateFreeLineLive(drag.id, { waypoints: nextWps });
      }
      return;
    }

    if (drag.kind === 'free-line-end') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const nx = snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x);
      const ny = snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y);
      const hitNode = findNodeAtWorldPoint(worldPt.x, worldPt.y);
      setSnapTargetNodeId(hitNode?.id ?? null);
      drag.moved = true;
      if (drag.end === 'start') {
        onUpdateFreeLineLive(drag.lineId, {
          startNodeId: null,
          startPoint: hitNode ? { x: hitNode.x, y: hitNode.y } : { x: nx, y: ny },
        });
      } else {
        onUpdateFreeLineLive(drag.lineId, {
          endNodeId: null,
          endPoint: hitNode ? { x: hitNode.x, y: hitNode.y } : { x: nx, y: ny },
        });
      }
      return;
    }

    if (drag.kind === 'edge-end') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const otherNodeId =
        drag.end === 'start' ? drag.edge.target : drag.edge.source;
      const hitNode = findNodeAtWorldPoint(worldPt.x, worldPt.y, otherNodeId);
      setSnapTargetNodeId(hitNode?.id ?? null);
      drag.moved = true;
      setConnectingPreview({
        sourceId: otherNodeId,
        startX: drag.anchorX,
        startY: drag.anchorY,
        currX: hitNode ? hitNode.x : worldPt.x,
        currY: hitNode ? hitNode.y : worldPt.y,
        targetId: hitNode?.id ?? null,
      });
      return;
    }

    if (drag.kind === 'rotate-text') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const rawDeg =
        Math.atan2(worldPt.y - drag.centerY, worldPt.x - drag.centerX) *
          (180 / Math.PI) +
        90;
      let clamped = Math.max(-45, Math.min(45, Math.round(rawDeg)));
      if (Math.abs(clamped) <= 2) clamped = 0;
      drag.moved = true;
      onUpdateTextsLive({ [drag.textId]: { rotation: clamped } });
      return;
    }

    if (drag.kind === 'rotate-image') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const rawDeg =
        Math.atan2(worldPt.y - drag.centerY, worldPt.x - drag.centerX) *
          (180 / Math.PI) +
        90;
      let clamped = Math.max(-45, Math.min(45, Math.round(rawDeg)));
      if (Math.abs(clamped) <= 2) clamped = 0;
      drag.moved = true;
      onUpdateImagesLive({ [drag.imageId]: { rotation: clamped } });
      return;
    }

    const deltaX = e.clientX - drag.startClientX;
    const deltaY = e.clientY - drag.startClientY;

    if (!drag.moved && Math.hypot(deltaX, deltaY) > 4) {
      drag.moved = true;
      try {
        containerRef.current?.setPointerCapture(drag.pointerId);
      } catch {
        // Ignore if pointer already captured or released
      }
      if (drag.kind === 'nodes') {
        onBeginInteraction();
        setIsInteracting(true);
        setDraggingNodeIds(new Set(drag.items.map((it) => it.id)));
      } else if (
        drag.kind === 'group-move' ||
        drag.kind === 'texts' ||
        drag.kind === 'images'
      ) {
        onBeginInteraction();
        setIsInteracting(true);
      }
    }

    if (!drag.moved) return;

    const z = viewportRef.current.zoom;

    if (drag.kind === 'pan') {
      setViewport((prev) => ({
        ...prev,
        x: drag.origVpX + deltaX,
        y: drag.origVpY + deltaY,
      }));
    } else if (drag.kind === 'marquee') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const x = Math.min(drag.startWorldX, worldPt.x);
      const y = Math.min(drag.startWorldY, worldPt.y);
      const width = Math.abs(worldPt.x - drag.startWorldX);
      const height = Math.abs(worldPt.y - drag.startWorldY);
      setMarqueeRect({ x, y, width, height });
    } else if (drag.kind === 'nodes') {
      const updates: Record<string, ManualOffset> = {};
      for (const item of drag.items) {
        let nextX = item.autoX + item.origDx + deltaX / z;
        let nextY = item.autoY + item.origDy + deltaY / z;
        if (snapToGrid) {
          nextX = snapToGridValue(nextX, GRID_SIZE);
          nextY = snapToGridValue(nextY, GRID_SIZE);
        }
        updates[item.id] = {
          dx: Math.round(nextX - item.autoX),
          dy: Math.round(nextY - item.autoY),
        };
      }
      onUpdateManualOffsetsLive(updates);
    } else if (drag.kind === 'resize-node') {
      const signX = drag.corner === 'ne' || drag.corner === 'se' ? 1 : -1;
      const signY = drag.corner === 'sw' || drag.corner === 'se' ? 1 : -1;
      let nextW = Math.max(88, drag.origWidth + (signX * deltaX * 2) / z);
      let nextH = Math.max(44, drag.origHeight + (signY * deltaY * 2) / z);
      if (snapToGrid) {
        nextW = Math.max(80, snapToGridValue(nextW, GRID_SIZE));
        nextH = Math.max(48, snapToGridValue(nextH, GRID_SIZE));
      }
      onUpdateNodeSizeLive(drag.nodeId, {
        width: Math.round(nextW),
        height: Math.round(nextH),
      });
    } else if (drag.kind === 'group-move') {
      let nextX = drag.origX + deltaX / z;
      let nextY = drag.origY + deltaY / z;
      if (snapToGrid) {
        nextX = snapToGridValue(nextX, GRID_SIZE);
        nextY = snapToGridValue(nextY, GRID_SIZE);
      }
      const shiftX = Math.round(nextX - drag.origX);
      const shiftY = Math.round(nextY - drag.origY);
      const movedNodeOffsets: Record<string, ManualOffset> = {};
      for (const item of drag.containedNodes) {
        movedNodeOffsets[item.id] = {
          dx: item.origDx + shiftX,
          dy: item.origDy + shiftY,
        };
      }
      onUpdateGroupLive(
        drag.groupId,
        { x: Math.round(drag.origX + shiftX), y: Math.round(drag.origY + shiftY) },
        movedNodeOffsets
      );
    } else if (drag.kind === 'group-resize') {
      let nextW = Math.max(180, drag.origWidth + deltaX / z);
      let nextH = Math.max(120, drag.origHeight + deltaY / z);
      if (snapToGrid) {
        nextW = Math.max(176, snapToGridValue(nextW, GRID_SIZE));
        nextH = Math.max(128, snapToGridValue(nextH, GRID_SIZE));
      }
      onUpdateGroupLive(drag.groupId, {
        width: Math.round(nextW),
        height: Math.round(nextH),
      });
    } else if (drag.kind === 'texts') {
      const updates: Record<string, Partial<FloatingText>> = {};
      for (const item of drag.items) {
        let nextX = item.origX + deltaX / z;
        let nextY = item.origY + deltaY / z;
        if (snapToGrid) {
          nextX = snapToGridValue(nextX, GRID_SIZE);
          nextY = snapToGridValue(nextY, GRID_SIZE);
        }
        updates[item.id] = { x: Math.round(nextX), y: Math.round(nextY) };
      }
      onUpdateTextsLive(updates);
    } else if (drag.kind === 'resize-text') {
      let nextW = Math.max(80, Math.min(720, drag.origWidth + deltaX / z));
      if (snapToGrid) {
        nextW = Math.max(80, snapToGridValue(nextW, GRID_SIZE));
      }
      onUpdateTextsLive({ [drag.textId]: { width: Math.round(nextW) } });
    } else if (drag.kind === 'images') {
      const updates: Record<string, Partial<CanvasImage>> = {};
      for (const item of drag.items) {
        let nextX = item.origX + deltaX / z;
        let nextY = item.origY + deltaY / z;
        if (snapToGrid) {
          nextX = snapToGridValue(nextX, GRID_SIZE);
          nextY = snapToGridValue(nextY, GRID_SIZE);
        }
        updates[item.id] = { x: Math.round(nextX), y: Math.round(nextY) };
      }
      onUpdateImagesLive(updates);
    } else if (drag.kind === 'resize-image') {
      const signX = drag.corner === 'ne' || drag.corner === 'se' ? 1 : -1;
      const signY = drag.corner === 'sw' || drag.corner === 'se' ? 1 : -1;
      const ratio = drag.origWidth / Math.max(1, drag.origHeight);
      let nextW = Math.max(48, drag.origWidth + (signX * deltaX) / z);
      let nextH = drag.aspectLocked
        ? Math.max(48, nextW / ratio)
        : Math.max(48, drag.origHeight + (signY * deltaY) / z);
      if (snapToGrid) {
        nextW = Math.max(48, snapToGridValue(nextW, GRID_SIZE));
        nextH = drag.aspectLocked
          ? Math.max(48, Math.round(nextW / ratio))
          : Math.max(48, snapToGridValue(nextH, GRID_SIZE));
      }
      const nextX =
        signX === -1 ? drag.origX + (drag.origWidth - nextW) : drag.origX;
      const nextY =
        signY === -1 ? drag.origY + (drag.origHeight - nextH) : drag.origY;
      onUpdateImagesLive({
        [drag.imageId]: {
          x: Math.round(nextX),
          y: Math.round(nextY),
          width: Math.round(nextW),
          height: Math.round(nextH),
        },
      });
    }
  };

  const handleCanvasPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    activePointersRef.current.delete(e.pointerId);
    if (activePointersRef.current.size < 2) {
      pinchStartRef.current = null;
    }

    const drag = dragStateRef.current;
    if (!drag || drag.pointerId !== e.pointerId) return;

    if (drag.kind === 'connect') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const targetNode = findNodeAtWorldPoint(
        worldPt.x,
        worldPt.y,
        drag.sourceId ?? undefined
      );
      const dist = Math.hypot(
        worldPt.x - drag.startWorldX,
        worldPt.y - drag.startWorldY
      );
      if (drag.sourceId && targetNode) {
        onConnectNodes(drag.sourceId, targetNode.id);
      } else if (dist > 14) {
        const endX = snapToGrid
          ? snapToGridValue(worldPt.x, GRID_SIZE)
          : Math.round(worldPt.x);
        const endY = snapToGrid
          ? snapToGridValue(worldPt.y, GRID_SIZE)
          : Math.round(worldPt.y);
        const newLine: FreeLine = {
          id: `fl-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
          startNodeId: drag.sourceId,
          startPoint: {
            x: Math.round(drag.startWorldX),
            y: Math.round(drag.startWorldY),
          },
          endNodeId: targetNode?.id ?? null,
          endPoint: targetNode
            ? { x: Math.round(targetNode.x), y: Math.round(targetNode.y) }
            : { x: endX, y: endY },
          routing: drag.sourceId || targetNode ? routing : 'straight',
          pattern: 'solid',
          arrowMode: 'end',
          waypoints: [],
        };
        onAddFreeLine(newLine);
      }
      setConnectingPreview(null);
      dragStateRef.current = null;
      return;
    }

    if (drag.kind === 'bend-waypoint') {
      onEndInteraction();
      dragStateRef.current = null;
      setIsInteracting(false);
      return;
    }

    if (drag.kind === 'free-line-end') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const nx = snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x);
      const ny = snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y);
      const hitNode = findNodeAtWorldPoint(worldPt.x, worldPt.y);
      if (drag.end === 'start') {
        onUpdateFreeLineLive(drag.lineId, {
          startNodeId: hitNode?.id ?? null,
          startPoint: hitNode
            ? { x: Math.round(hitNode.x), y: Math.round(hitNode.y) }
            : { x: nx, y: ny },
        });
      } else {
        onUpdateFreeLineLive(drag.lineId, {
          endNodeId: hitNode?.id ?? null,
          endPoint: hitNode
            ? { x: Math.round(hitNode.x), y: Math.round(hitNode.y) }
            : { x: nx, y: ny },
        });
      }
      onEndInteraction();
      setSnapTargetNodeId(null);
      dragStateRef.current = null;
      setIsInteracting(false);
      return;
    }

    if (drag.kind === 'edge-end') {
      const worldPt = clientToWorld(e.clientX, e.clientY);
      const otherNodeId =
        drag.end === 'start' ? drag.edge.target : drag.edge.source;
      const origNodeId =
        drag.end === 'start' ? drag.edge.source : drag.edge.target;
      const hitNode = findNodeAtWorldPoint(worldPt.x, worldPt.y, otherNodeId);
      const movedDist = Math.hypot(
        worldPt.x - drag.origEndX,
        worldPt.y - drag.origEndY
      );
      if (hitNode && hitNode.id !== origNodeId) {
        onReconnectEdge(drag.edge, drag.end, hitNode.id);
      } else if (!hitNode && movedDist > 12) {
        const nx = snapToGrid
          ? snapToGridValue(worldPt.x, GRID_SIZE)
          : Math.round(worldPt.x);
        const ny = snapToGrid
          ? snapToGridValue(worldPt.y, GRID_SIZE)
          : Math.round(worldPt.y);
        onConvertEdgeToFreeLine(drag.edge, drag.end, { x: nx, y: ny });
      }
      setConnectingPreview(null);
      setSnapTargetNodeId(null);
      dragStateRef.current = null;
      setIsInteracting(false);
      return;
    }

    if (drag.kind === 'marquee') {
      if (drag.moved && marqueeRect && (marqueeRect.width > 8 || marqueeRect.height > 8)) {
        const hitNodeIds = layout.nodes
          .filter((n) => {
            const left = n.x - n.width / 2;
            const right = n.x + n.width / 2;
            const top = n.y - n.height / 2;
            const bottom = n.y + n.height / 2;
            return (
              right >= marqueeRect.x &&
              left <= marqueeRect.x + marqueeRect.width &&
              bottom >= marqueeRect.y &&
              top <= marqueeRect.y + marqueeRect.height
            );
          })
          .map((n) => n.id);
        const hitTextIds = texts
          .filter((txt) => {
            const m = measureFloatingText(txt);
            const left = txt.x;
            const right = txt.x + m.width;
            const top = txt.y;
            const bottom = txt.y + m.height;
            return (
              right >= marqueeRect.x &&
              left <= marqueeRect.x + marqueeRect.width &&
              bottom >= marqueeRect.y &&
              top <= marqueeRect.y + marqueeRect.height
            );
          })
          .map((txt) => txt.id);
        const hitImageIds = images
          .filter((img) => {
            const left = img.x;
            const right = img.x + img.width;
            const top = img.y;
            const bottom = img.y + img.height;
            return (
              right >= marqueeRect.x &&
              left <= marqueeRect.x + marqueeRect.width &&
              bottom >= marqueeRect.y &&
              top <= marqueeRect.y + marqueeRect.height
            );
          })
          .map((img) => img.id);
        onSelect({
          nodeIds: hitNodeIds,
          edgeId: null,
          freeLineId: null,
          groupId: null,
          textIds: hitTextIds,
          imageIds: hitImageIds,
        });
      } else {
        onSelect(EMPTY_SELECTION);
      }
      setMarqueeRect(null);
      dragStateRef.current = null;
      return;
    }

    if (drag.kind === 'nodes') {
      if (!drag.moved) {
        if (drag.shiftKey) {
          const exists = selection.nodeIds.includes(drag.clickedNodeId);
          const nextIds = exists
            ? selection.nodeIds.filter((id) => id !== drag.clickedNodeId)
            : [...selection.nodeIds, drag.clickedNodeId];
          onSelect({
            nodeIds: nextIds,
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: selection.textIds,
            imageIds: selection.imageIds,
          });
        } else {
          onSelect({
            nodeIds: [drag.clickedNodeId],
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: [],
            imageIds: [],
          });
        }
      } else {
        onEndInteraction();
      }
    } else if (drag.kind === 'texts') {
      if (!drag.moved) {
        if (drag.shiftKey) {
          const exists = selection.textIds.includes(drag.clickedTextId);
          const nextTextIds = exists
            ? selection.textIds.filter((id) => id !== drag.clickedTextId)
            : [...selection.textIds, drag.clickedTextId];
          onSelect({
            nodeIds: selection.nodeIds,
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: nextTextIds,
            imageIds: selection.imageIds,
          });
        } else {
          onSelect({
            nodeIds: [],
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: [drag.clickedTextId],
            imageIds: [],
          });
        }
      } else {
        onEndInteraction();
      }
    } else if (drag.kind === 'images') {
      if (!drag.moved) {
        if (drag.shiftKey) {
          const exists = selection.imageIds.includes(drag.clickedImageId);
          const nextImageIds = exists
            ? selection.imageIds.filter((id) => id !== drag.clickedImageId)
            : [...selection.imageIds, drag.clickedImageId];
          onSelect({
            nodeIds: selection.nodeIds,
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: selection.textIds,
            imageIds: nextImageIds,
          });
        } else {
          onSelect({
            nodeIds: [],
            edgeId: null,
            freeLineId: null,
            groupId: null,
            textIds: [],
            imageIds: [drag.clickedImageId],
          });
        }
      } else {
        onEndInteraction();
      }
    } else if (
      drag.kind === 'resize-node' ||
      drag.kind === 'group-resize' ||
      drag.kind === 'resize-text' ||
      drag.kind === 'rotate-text' ||
      drag.kind === 'resize-image' ||
      drag.kind === 'rotate-image'
    ) {
      onEndInteraction();
    } else if (drag.kind === 'group-move') {
      if (!drag.moved) {
        onSelect({
          nodeIds: [],
          edgeId: null,
          freeLineId: null,
          groupId: drag.groupId,
          textIds: [],
          imageIds: [],
        });
      } else {
        onEndInteraction();
      }
    } else if (drag.kind === 'pan' && !drag.moved) {
      onSelect(EMPTY_SELECTION);
    }

    dragStateRef.current = null;
    setIsPanning(false);
    setIsInteracting(false);
    setDraggingNodeIds(new Set());
  };

  const resolvedFreeLines = useMemo(() => {
    const nodeById = new Map<string, LayoutNode>();
    for (const n of layout.nodes) nodeById.set(n.id, n);
    return freeLines.map((line) => ({
      line,
      route: computeFreeLineRoute(line, nodeById, direction),
    }));
  }, [freeLines, layout.nodes, direction]);

  const uniqueEdgeColors = useMemo(() => {
    const colors = new Set<string>([theme.edgeStroke, '#111111']);
    for (const e of layout.edges) {
      const st = resolveEdgeStyle(e, theme, edgeStyles[e.id]);
      colors.add(st.stroke);
    }
    for (const fl of freeLines) {
      if (fl.stroke) colors.add(fl.stroke);
    }
    return Array.from(colors);
  }, [layout.edges, freeLines, theme, edgeStyles]);

  const manualOverrideCount = useMemo(
    () =>
      Object.values(manualOffsets).filter((o) => o && (o.dx !== 0 || o.dy !== 0))
        .length + lockedPositionCount,
    [manualOffsets, lockedPositionCount]
  );

  const activeBg = transparentCanvas ? 'transparent' : customBg ?? theme.canvasBg;

  const editingNodeObj = useMemo(
    () => (editingNode ? layout.nodes.find((n) => n.id === editingNode.id) ?? null : null),
    [editingNode, layout.nodes]
  );

  const editingGroupObj = useMemo(
    () => (editingGroup ? groups.find((g) => g.id === editingGroup.id) ?? null : null),
    [editingGroup, groups]
  );

  const editingTextObj = useMemo(
    () => (editingText ? texts.find((item) => item.id === editingText.id) ?? null : null),
    [editingText, texts]
  );

  const commitInlineNodeEdit = () => {
    if (!editingNode || !editingNodeObj) {
      setEditingNode(null);
      return;
    }
    const trimmed = editingNode.value.trim();
    if (trimmed && trimmed !== editingNodeObj.label) {
      onInlineRenameNode(editingNodeObj, trimmed);
    }
    setEditingNode(null);
  };

  const commitInlineGroupEdit = () => {
    if (!editingGroup || !editingGroupObj) {
      setEditingGroup(null);
      return;
    }
    const trimmed = editingGroup.value.trim();
    if (trimmed && trimmed !== editingGroupObj.label) {
      onRenameGroup(editingGroupObj.id, trimmed);
    }
    setEditingGroup(null);
  };

  const commitInlineTextEdit = () => {
    if (!editingText || !editingTextObj) {
      setEditingText(null);
      return;
    }
    const nextVal = editingText.value.trim() ? editingText.value : editingTextObj.content;
    if (nextVal !== editingTextObj.content) {
      onCommitTextContent(editingTextObj.id, nextVal);
    }
    setEditingText(null);
  };

  const hasAnySelection =
    selection.nodeIds.length > 0 ||
    selection.edgeId !== null ||
    selection.freeLineId !== null ||
    selection.groupId !== null ||
    selection.textIds.length > 0 ||
    selection.imageIds.length > 0;

  const canvasCursorMode = isPanning
    ? 'grabbing'
    : visualToolsActive && activeTool === 'add-text'
      ? 'text-place'
      : visualToolsActive &&
          (activeTool === 'add-shape' ||
            activeTool === 'add-group' ||
            activeTool === 'connect')
        ? 'crosshair'
        : visualToolsActive && activeTool === 'select'
          ? 'default'
          : 'grab';

  const canvasCursorClass =
    canvasCursorMode === 'grabbing'
      ? 'cursor-grabbing'
      : canvasCursorMode === 'text-place'
        ? 'cursor-text-place'
        : canvasCursorMode === 'crosshair'
          ? 'cursor-crosshair'
          : canvasCursorMode === 'default'
            ? 'cursor-default'
            : 'cursor-grab';

  const activeToolHint = visualToolsActive
    ? activeTool === 'add-shape'
      ? t.clickCanvasToPlaceShape
      : activeTool === 'connect'
        ? t.dragLineHint
        : activeTool === 'add-group'
          ? t.clickCanvasToPlaceGroup
          : activeTool === 'add-text'
            ? t.clickCanvasToPlaceText
            : null
    : null;

  const singleSelectedNode = useMemo(
    () =>
      selection.nodeIds.length === 1 &&
      selection.textIds.length === 0 &&
      selection.imageIds.length === 0
        ? layout.nodes.find((n) => n.id === selection.nodeIds[0]) ?? null
        : null,
    [selection.nodeIds, selection.textIds.length, selection.imageIds.length, layout.nodes]
  );

  const singleSelectedText = useMemo(
    () =>
      selection.textIds.length === 1 &&
      selection.nodeIds.length === 0 &&
      selection.imageIds.length === 0
        ? texts.find((item) => item.id === selection.textIds[0]) ?? null
        : null,
    [selection.textIds, selection.nodeIds.length, selection.imageIds.length, texts]
  );

  const isBlank =
    layout.nodes.length === 0 &&
    groups.length === 0 &&
    texts.length === 0 &&
    images.length === 0 &&
    freeLines.length === 0;

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.dataTransfer.types.includes('Files')) {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'copy';
      if (!isDragOverFiles) setIsDragOverFiles(true);
    }
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    if (e.currentTarget.contains(e.relatedTarget as Node)) return;
    setIsDragOverFiles(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragOverFiles(false);
    const files = Array.from(e.dataTransfer.files).filter(isImageFile);
    if (files.length === 0) return;
    const worldPt = clientToWorld(e.clientX, e.clientY);
    onAddImageFiles(files, {
      x: snapToGrid ? snapToGridValue(worldPt.x, GRID_SIZE) : Math.round(worldPt.x),
      y: snapToGrid ? snapToGridValue(worldPt.y, GRID_SIZE) : Math.round(worldPt.y),
    });
  };

  return (
    <section
      ref={containerRef}
      aria-label="Interactive diagram canvas"
      data-testid="diagram-canvas"
      data-node-count={layout.nodes.length}
      data-edge-count={layout.edges.length}
      data-free-line-count={freeLines.length}
      data-group-count={groups.length}
      data-text-count={texts.length}
      data-image-count={images.length}
      data-canvas-cursor={canvasCursorMode}
      onWheel={handleWheel}
      onPointerDown={handleCanvasPointerDown}
      onPointerMove={handleCanvasPointerMove}
      onPointerUp={handleCanvasPointerUp}
      onPointerCancel={handleCanvasPointerUp}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      style={{
        backgroundColor: transparentCanvas ? undefined : activeBg,
        touchAction: 'none',
      }}
      className={`neo-panel relative w-full h-full rounded-2xl overflow-hidden select-none ${
        transparentCanvas
          ? 'bg-[repeating-conic-gradient(#e5e5e5_0%_25%,#ffffff_0%_50%)] bg-[length:20px_20px]'
          : ''
      } ${canvasCursorClass}`}
    >
      {/* Mobile-Only Floating Tools Toggle Button (top-left) */}
      <button
        type="button"
        data-canvas-ui="true"
        data-testid="mobile-tools-toggle"
        onClick={onToggleMobileTools}
        aria-pressed={mobileToolsOpen}
        className={`md:hidden neo-btn absolute top-2 left-2 z-30 h-11 px-2.5 max-w-[84px] rounded-xl text-xs font-extrabold flex items-center gap-1 whitespace-nowrap overflow-hidden ${
          mobileToolsOpen
            ? 'bg-[#C6F662] text-[#111111]'
            : 'bg-[#FFD17A] text-[#111111]'
        }`}
      >
        <Wrench className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">{t.mobileToolsToggle}</span>
      </button>

      {/* Top-Center Active Tool Hint Pill (Zero Overlap with Dock or Bottom Bar) */}
      {activeToolHint && (
        <div
          data-canvas-ui="true"
          data-ui-overlay="true"
          onWheel={(e) => e.stopPropagation()}
          role="status"
          className="neo-popover animate-pop-in absolute top-[62px] md:top-3 left-1/2 -translate-x-1/2 z-30 pl-3.5 pr-1.5 py-1.5 rounded-full bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center gap-2 max-w-[calc(100%-24px)]"
        >
          <span className="truncate">{activeToolHint}</span>
          <button
            type="button"
            onClick={() => onSelectTool('select')}
            aria-label="Cancel active tool"
            title={t.toolSelect}
            className="w-6 h-6 rounded-full border-2 border-[#111111] bg-[#FFFDF7] text-[#111111] flex items-center justify-center cursor-pointer shrink-0 hover:bg-[#FF7A59]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
      {/* Hidden File Input for Quick Add Image in Split Mode */}
      <input
        ref={splitImageInputRef}
        type="file"
        accept="image/*"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            onAddImageFiles(e.target.files);
          }
          e.target.value = '';
        }}
      />

      {/* Drag & Drop Image Overlay */}
      {isDragOverFiles && (
        <div className="pointer-events-none absolute inset-3 z-50 rounded-2xl border-4 border-dashed border-[#111111] bg-[#C6F662]/85 flex items-center justify-center p-4">
          <div className="neo-popover px-5 py-3 rounded-xl bg-white text-[#111111] font-display font-extrabold text-sm flex items-center gap-2">
            <ImagePlus className="w-5 h-5" aria-hidden="true" />
            <span>{t.dropImageHint}</span>
          </div>
        </div>
      )}

      {/* Subtle Scaled Dot Grid */}
      {!transparentCanvas && (
        <svg
          className="pointer-events-none absolute inset-0 z-0 w-full h-full"
          aria-hidden="true"
        >
          <defs>
            <pattern
              id="flowink-dot-grid"
              x={viewport.x % (GRID_SIZE * viewport.zoom)}
              y={viewport.y % (GRID_SIZE * viewport.zoom)}
              width={GRID_SIZE * viewport.zoom}
              height={GRID_SIZE * viewport.zoom}
              patternUnits="userSpaceOnUse"
            >
              <circle
                cx={1.5}
                cy={1.5}
                r={snapToGrid ? 1.5 : 1.15}
                fill={theme.gridColor}
                opacity={snapToGrid ? 0.9 : 0.65}
              />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#flowink-dot-grid)" />
        </svg>
      )}

      {/* Floating Visual Tool Dock (Desktop when canvasMode, Mobile when mobileToolsOpen) */}
      {(canvasMode || mobileToolsOpen) && (
        <div
          className={
            canvasMode && mobileToolsOpen
              ? 'block'
              : canvasMode
                ? 'hidden md:block'
                : 'block md:hidden'
          }
        >
          <CanvasToolDock
            activeTool={activeTool}
            onSelectTool={onSelectTool}
            activeShape={activeShape}
            onSelectShape={onSelectShape}
            onQuickAddShape={(shape) => onQuickAddShape(shape)}
            onQuickAddGroup={(label) => onQuickAddGroup(label)}
            onAddImageFiles={(files) => onAddImageFiles(files)}
            snapToGrid={snapToGrid}
            onToggleSnapToGrid={onToggleSnapToGrid}
            onResetLayout={() => {
              onResetLayout();
              requestAnimationFrame(() => fitToScreen());
            }}
            hasSelection={hasAnySelection}
            canDuplicate={
              selection.nodeIds.length > 0 ||
              selection.textIds.length > 0 ||
              selection.imageIds.length > 0
            }
            onDuplicate={onDuplicate}
            onDelete={onDeleteSelection}
            t={t}
          />
        </div>
      )}

      {/* Multi-Select Floating Alignment Bar */}
      {selection.nodeIds.length >= 2 && (
        <AlignBar
          selectedCount={selection.nodeIds.length}
          onAlign={onAlign}
          onDuplicate={onDuplicate}
          onDelete={onDeleteSelection}
          t={t}
        />
      )}

      {/* Empty Canvas State */}
      {isBlank ? (
        <div
          data-canvas-ui="true"
          className="absolute inset-0 flex items-center justify-center p-6"
        >
          <div className="neo-panel max-w-md w-full rounded-2xl bg-white dark:bg-[#1C1C20] p-6 text-center space-y-4">
            <h2 className="font-display text-lg font-extrabold text-[#111111] dark:text-[#F4F1EA]">
              {t.emptyTitle}
            </h2>
            <p className="text-sm text-[#111111]/75 dark:text-[#F4F1EA]/80">
              {t.emptyDescription}
            </p>
            <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onLoadStarter('user-auth')}
                className="neo-btn h-11 px-4 rounded-[10px] bg-[#C6F662] text-[#111111] text-xs font-extrabold"
              >
                {t.loadUserAuth}
              </button>
              <button
                type="button"
                onClick={() => onLoadStarter('study-mindmap')}
                className="neo-btn h-11 px-4 rounded-[10px] bg-[#B6A1FF] text-[#111111] text-xs font-extrabold"
              >
                {t.loadStudyMindMap}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <svg
          className="relative z-[1] w-full h-full block"
          role="img"
          aria-label={`${mode === 'mindmap' ? t.mindMap : t.flowchart} (${layout.nodes.length} ${t.nodePlural}, ${layout.edges.length} ${t.linkPlural})`}
        >
          <defs>
            {uniqueEdgeColors.map((color) => (
              <React.Fragment key={color}>
                <marker
                  id={colorToMarkerId('end', color)}
                  viewBox="0 0 12 12"
                  refX="10"
                  refY="6"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto-start-reverse"
                >
                  <path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill={color} />
                </marker>
                <marker
                  id={colorToMarkerId('start', color)}
                  viewBox="0 0 12 12"
                  refX="2"
                  refY="6"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto-start-reverse"
                >
                  <path d="M 11 1.5 L 1.5 6 L 11 10.5 z" fill={color} />
                </marker>
              </React.Fragment>
            ))}
          </defs>

          <g transform={`translate(${viewport.x}, ${viewport.y}) scale(${viewport.zoom})`}>
            {/* Layer 1: Grouping / Swimlane Boxes */}
            <g>
              {groups.map((group) => {
                const pal = GROUP_TINT_PALETTE[group.tint] ?? GROUP_TINT_PALETTE.lime;
                const isSelected = selection.groupId === group.id;
                const labelW = Math.max(84, group.label.length * 8.2 + 24);
                return (
                  <g
                    key={group.id}
                    data-group-id={group.id}
                    onPointerDown={(e) => handleGroupPointerDown(e, group)}
                    className="cursor-move"
                  >
                    {isSelected && (
                      <rect
                        x={group.x - 4}
                        y={group.y - 4}
                        width={group.width + 8}
                        height={group.height + 8}
                        rx={16}
                        fill="none"
                        stroke="#B6A1FF"
                        strokeWidth={5}
                      />
                    )}
                    <rect
                      x={group.x}
                      y={group.y}
                      width={group.width}
                      height={group.height}
                      rx={14}
                      fill={pal.bg}
                      stroke={pal.border}
                      strokeWidth={2.2}
                      strokeDasharray="8 6"
                    />
                    {/* Group Header Badge (double-click to rename) */}
                    <g
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        setEditingGroup({ id: group.id, value: group.label });
                      }}
                    >
                      <rect
                        x={group.x + 12}
                        y={group.y - 13}
                        width={labelW}
                        height={26}
                        rx={8}
                        fill={pal.headerBg}
                        stroke={pal.border}
                        strokeWidth={2}
                      />
                      <text
                        x={group.x + 12 + labelW / 2}
                        y={group.y + 4}
                        textAnchor="middle"
                        fontSize="12"
                        fontWeight="800"
                        fill="#111111"
                        className="pointer-events-none"
                      >
                        {group.label}
                      </text>
                    </g>

                    {/* Bottom-Right Resize Handle when selected */}
                    {isSelected && (
                      <rect
                        data-resize-handle="group-se"
                        x={group.x + group.width - 7}
                        y={group.y + group.height - 7}
                        width={14}
                        height={14}
                        rx={3}
                        fill="#C6F662"
                        stroke="#111111"
                        strokeWidth={2}
                        className="cursor-nwse-resize"
                        onPointerDown={(e) => handleGroupResizePointerDown(e, group)}
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* Layer 2: Edges */}
            <g>
              {layout.edges.map((edge: LayoutEdge) => {
                const st = resolveEdgeStyle(edge, theme, edgeStyles[edge.id]);
                const isSelected = selection.edgeId === edge.id;
                const isFresh = freshEdgeIds.has(edge.id);
                const labelW = edge.label
                  ? Math.max(40, edge.label.length * 7.8 + 18)
                  : 0;
                const labelH = 24;

                return (
                  <g
                    key={edge.id}
                    data-edge-id={edge.id}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      edge.label
                        ? `Connector labeled ${edge.label}`
                        : `Connector from ${edge.source} to ${edge.target}`
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect({
                        nodeIds: [],
                        edgeId: edge.id,
                        freeLineId: null,
                        groupId: null,
                        textIds: [],
                        imageIds: [],
                      });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect({
                          nodeIds: [],
                          edgeId: edge.id,
                          freeLineId: null,
                          groupId: null,
                          textIds: [],
                          imageIds: [],
                        });
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={edge.pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    {isSelected && (
                      <path
                        d={edge.pathD}
                        fill="none"
                        stroke="#B6A1FF"
                        strokeWidth={st.strokeWidth + 6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.8}
                      />
                    )}
                    <path
                      d={edge.pathD}
                      fill="none"
                      stroke={st.stroke}
                      strokeWidth={st.strokeWidth}
                      strokeDasharray={isFresh ? undefined : st.dashArray}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className={isFresh ? 'animate-edge-draw' : undefined}
                      markerEnd={
                        st.arrowMode === 'end' || st.arrowMode === 'both'
                          ? `url(#${colorToMarkerId('end', st.stroke)})`
                          : undefined
                      }
                      markerStart={
                        st.arrowMode === 'both'
                          ? `url(#${colorToMarkerId('start', st.stroke)})`
                          : undefined
                      }
                    />
                    {edge.label && (
                      <g>
                        <rect
                          x={edge.labelPos.x - labelW / 2}
                          y={edge.labelPos.y - labelH / 2}
                          width={labelW}
                          height={labelH}
                          rx={6}
                          fill={isSelected ? '#C6F662' : theme.edgeLabelBg}
                          stroke={isSelected ? '#111111' : theme.edgeLabelBorder}
                          strokeWidth={1.6}
                        />
                        <text
                          x={edge.labelPos.x}
                          y={edge.labelPos.y + 4.5}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill={isSelected ? '#111111' : theme.edgeLabelText}
                        >
                          {edge.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* Standalone & Open-Ended Free Lines */}
              {resolvedFreeLines.map(({ line, route }) => {
                const stroke = line.stroke ?? theme.edgeStroke;
                const strokeWidth = line.pattern === 'thick' ? 4 : 2.5;
                const dashArray =
                  line.pattern === 'dashed'
                    ? '8 6'
                    : line.pattern === 'dotted'
                      ? '2.5 5.5'
                      : undefined;
                const isSelected = selection.freeLineId === line.id;
                const labelW = line.label
                  ? Math.max(40, line.label.length * 7.8 + 18)
                  : 0;
                const labelH = 24;

                return (
                  <g
                    key={line.id}
                    data-free-line-id={line.id}
                    role="button"
                    tabIndex={0}
                    aria-label={
                      line.label ? `Free line labeled ${line.label}` : 'Free line'
                    }
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelect({
                        nodeIds: [],
                        edgeId: null,
                        freeLineId: line.id,
                        groupId: null,
                        textIds: [],
                        imageIds: [],
                      });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect({
                          nodeIds: [],
                          edgeId: null,
                          freeLineId: line.id,
                          groupId: null,
                          textIds: [],
                          imageIds: [],
                        });
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <path
                      d={route.pathD}
                      fill="none"
                      stroke="transparent"
                      strokeWidth={18}
                    />
                    {isSelected && (
                      <path
                        d={route.pathD}
                        fill="none"
                        stroke="#B6A1FF"
                        strokeWidth={strokeWidth + 6}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        opacity={0.8}
                      />
                    )}
                    <path
                      d={route.pathD}
                      fill="none"
                      stroke={stroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      markerEnd={
                        line.arrowMode === 'end' || line.arrowMode === 'both'
                          ? `url(#${colorToMarkerId('end', stroke)})`
                          : undefined
                      }
                      markerStart={
                        line.arrowMode === 'both'
                          ? `url(#${colorToMarkerId('start', stroke)})`
                          : undefined
                      }
                    />
                    {line.label && (
                      <g>
                        <rect
                          x={route.labelPos.x - labelW / 2}
                          y={route.labelPos.y - labelH / 2}
                          width={labelW}
                          height={labelH}
                          rx={6}
                          fill={isSelected ? '#C6F662' : theme.edgeLabelBg}
                          stroke={isSelected ? '#111111' : theme.edgeLabelBorder}
                          strokeWidth={1.6}
                        />
                        <text
                          x={route.labelPos.x}
                          y={route.labelPos.y + 4.5}
                          textAnchor="middle"
                          fontSize="12"
                          fontWeight="700"
                          fill={isSelected ? '#111111' : theme.edgeLabelText}
                        >
                          {line.label}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Layer 3: Nodes */}
            <g>
              {layout.nodes.map((node: LayoutNode) => {
                const styleOv = nodeStyles[node.id];
                const st = resolveNodeStyle(node, theme, mode, styleOv);
                const localGeom = getNodeShapeGeometry(
                  { ...node, x: 0, y: 0 },
                  st.shape
                );
                const isSelected = selection.nodeIds.includes(node.id);
                const isSingleSelected =
                  isSelected &&
                  selection.nodeIds.length === 1 &&
                  selection.textIds.length === 0 &&
                  selection.imageIds.length === 0;
                const isDragging = draggingNodeIds.has(node.id);
                const isFresh = freshNodeIds.has(node.id);
                const isConnectTarget =
                  connectingPreview?.targetId === node.id ||
                  snapTargetNodeId === node.id;

                const showPorts =
                  (visualToolsActive &&
                    (activeTool === 'connect' ||
                      hoveredNodeId === node.id ||
                      isSingleSelected ||
                      connectingPreview !== null ||
                      snapTargetNodeId !== null)) ||
                  false;

                const nodeImage = styleOv?.image;
                const hasCoverImg = Boolean(nodeImage?.src && nodeImage.mode === 'cover');
                const hasThumbImg = Boolean(
                  nodeImage?.src && nodeImage.mode === 'thumbnail'
                );

                const maxChars =
                  localGeom.maxCharsPerLine ?? (st.shape === 'decision' ? 16 : 22);
                const lines = wrapLabelLines(node.label, maxChars);
                const lineHeight = 19;
                const textOffsetX = localGeom.textOffsetX ?? 0;
                let textOffsetY = localGeom.textOffsetY ?? 0;

                const hw = node.width / 2;
                const hh = node.height / 2;

                const thumbSize = hasThumbImg
                  ? Math.max(28, Math.min(44, Math.round(node.height * 0.36)))
                  : 0;
                const thumbY = -hh + 10;
                if (hasThumbImg) {
                  textOffsetY = Math.max(textOffsetY, thumbSize * 0.5 + 8);
                }

                const startY =
                  textOffsetY - ((lines.length - 1) * lineHeight) / 2;

                const nodeClipId = safeClipId('live-nclip', node.id);
                const thumbClipId = safeClipId('live-tclip', node.id);

                const ports: Array<{ key: string; lx: number; ly: number }> = [
                  { key: 'top', lx: 0, ly: -hh },
                  { key: 'right', lx: hw, ly: 0 },
                  { key: 'bottom', lx: 0, ly: hh },
                  { key: 'left', lx: -hw, ly: 0 },
                ];

                const resizeCorners: Array<{
                  corner: ResizeCorner;
                  lx: number;
                  ly: number;
                  cursor: string;
                }> = [
                  { corner: 'nw', lx: -hw, ly: -hh, cursor: 'cursor-nwse-resize' },
                  { corner: 'ne', lx: hw, ly: -hh, cursor: 'cursor-nesw-resize' },
                  { corner: 'sw', lx: -hw, ly: hh, cursor: 'cursor-nesw-resize' },
                  { corner: 'se', lx: hw, ly: hh, cursor: 'cursor-nwse-resize' },
                ];

                return (
                  <g
                    key={node.id}
                    data-node-id={node.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Node ${node.label}`}
                    style={{
                      transform: `translate(${node.x}px, ${node.y}px)`,
                      transition:
                        animateLayout && !isInteracting
                          ? 'transform 300ms cubic-bezier(0.22, 1, 0.36, 1)'
                          : undefined,
                    }}
                    onPointerEnter={() => setHoveredNodeId(node.id)}
                    onPointerLeave={() =>
                      setHoveredNodeId((curr) => (curr === node.id ? null : curr))
                    }
                    onPointerDown={(e) => handleNodePointerDown(e, node)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setEditingNode({ id: node.id, value: node.label });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect({
                          nodeIds: [node.id],
                          edgeId: null,
                          freeLineId: null,
                          groupId: null,
                          textIds: [],
                          imageIds: [],
                        });
                      }
                    }}
                    className={`${
                      isDragging
                        ? 'cursor-grabbing'
                        : activeTool === 'connect' && canvasMode
                          ? 'cursor-crosshair'
                          : 'cursor-pointer'
                    } focus:outline-none`}
                  >
                    <g className={isFresh ? 'animate-node-pop' : undefined}>
                      {/* Selection or Connect Target Halo */}
                      {(isSelected || isConnectTarget) && (
                        <path
                          d={localGeom.mainPath}
                          fill="none"
                          stroke={isConnectTarget ? '#C6F662' : '#B6A1FF'}
                          strokeWidth={st.strokeWidth + 7}
                          strokeLinejoin="round"
                        />
                      )}

                      {/* Hard Offset Shadow */}
                      {theme.hardShadow && (
                        <path
                          d={localGeom.mainPath}
                          transform={isDragging ? 'translate(6, 6)' : 'translate(4, 4)'}
                          fill={theme.shadowColor}
                        />
                      )}

                      {/* Main Shape Fill & Border */}
                      <path
                        d={localGeom.mainPath}
                        fill={st.fill}
                        stroke={st.stroke}
                        strokeWidth={st.strokeWidth}
                        strokeLinejoin="round"
                      />

                      {/* Filled Extra Accents (e.g. UML Class Header, ERD Shaded Bars) */}
                      {(localGeom.filledExtras ?? []).map((fe, idx) => (
                        <path
                          key={`fe-${idx}`}
                          d={fe.d}
                          fill={fe.fill ?? st.stroke}
                          fillOpacity={fe.opacity ?? 0.14}
                          className="pointer-events-none"
                        />
                      ))}

                      {/* In-Shape Image: Cover Mode (clipped strictly to exact SVG shape outline) */}
                      {hasCoverImg && nodeImage && (
                        <>
                          <defs>
                            <clipPath id={nodeClipId}>
                              <path d={localGeom.mainPath} />
                            </clipPath>
                          </defs>
                          <g clipPath={`url(#${nodeClipId})`} className="pointer-events-none">
                            <image
                              href={nodeImage.src}
                              x={-hw}
                              y={-hh}
                              width={node.width}
                              height={node.height}
                              preserveAspectRatio="xMidYMid slice"
                            />
                            <rect
                              x={-hw}
                              y={-hh}
                              width={node.width}
                              height={node.height}
                              fill="#000000"
                              fillOpacity={nodeImage.overlayOpacity ?? 0.35}
                            />
                          </g>
                          <path
                            d={localGeom.mainPath}
                            fill="none"
                            stroke={st.stroke}
                            strokeWidth={st.strokeWidth}
                            strokeLinejoin="round"
                            className="pointer-events-none"
                          />
                        </>
                      )}

                      {/* Extra Geometry Lines */}
                      {localGeom.extraPaths.map((p, idx) => (
                        <path
                          key={idx}
                          d={p}
                          fill="none"
                          stroke={st.stroke}
                          strokeWidth={st.strokeWidth}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="pointer-events-none"
                        />
                      ))}

                      {/* In-Shape Image: Icon / Thumbnail Mode */}
                      {hasThumbImg && nodeImage && (
                        <g className="pointer-events-none">
                          <defs>
                            <clipPath id={thumbClipId}>
                              <rect
                                x={-thumbSize / 2}
                                y={thumbY}
                                width={thumbSize}
                                height={thumbSize}
                                rx={8}
                              />
                            </clipPath>
                          </defs>
                          <image
                            href={nodeImage.src}
                            x={-thumbSize / 2}
                            y={thumbY}
                            width={thumbSize}
                            height={thumbSize}
                            preserveAspectRatio="xMidYMid slice"
                            clipPath={`url(#${thumbClipId})`}
                          />
                          <rect
                            x={-thumbSize / 2}
                            y={thumbY}
                            width={thumbSize}
                            height={thumbSize}
                            rx={8}
                            fill="none"
                            stroke={st.stroke}
                            strokeWidth={1.6}
                          />
                        </g>
                      )}

                      {/* Label */}
                      <text
                        textAnchor="middle"
                        fontSize="14"
                        fontWeight="700"
                        textDecoration={localGeom.underlineText ? 'underline' : undefined}
                        fill={st.textColor}
                        className="pointer-events-none"
                      >
                        {lines.map((ln, i) => (
                          <tspan key={i} x={textOffsetX} y={startY + i * lineHeight + 5}>
                            {ln}
                          </tspan>
                        ))}
                      </text>

                      {/* 4 Crisp Hover / Connect Tool Connection Ports */}
                      {showPorts &&
                        ports.map((port) => (
                          <circle
                            key={port.key}
                            data-connect-port={port.key}
                            cx={port.lx}
                            cy={port.ly}
                            r={6}
                            fill="#C6F662"
                            stroke="#111111"
                            strokeWidth={2}
                            className="cursor-crosshair"
                            onPointerDown={(e) =>
                              handlePortPointerDown(
                                e,
                                node,
                                node.x + port.lx,
                                node.y + port.ly
                              )
                            }
                          />
                        ))}

                      {/* Free Resize Handles (Single Selected Node) */}
                      {isSingleSelected && (
                        <g>
                          <rect
                            x={-hw - 2}
                            y={-hh - 2}
                            width={node.width + 4}
                            height={node.height + 4}
                            fill="none"
                            stroke="#111111"
                            strokeWidth={1.2}
                            strokeDasharray="4 4"
                            className="pointer-events-none"
                            opacity={0.5}
                          />
                          {resizeCorners.map((rc) => (
                            <rect
                              key={rc.corner}
                              data-resize-handle={rc.corner}
                              x={rc.lx - 5.5}
                              y={rc.ly - 5.5}
                              width={11}
                              height={11}
                              rx={2.5}
                              fill="#FFFDF7"
                              stroke="#111111"
                              strokeWidth={2}
                              className={rc.cursor}
                              onPointerDown={(e) =>
                                handleNodeResizePointerDown(e, node, rc.corner)
                              }
                            />
                          ))}
                        </g>
                      )}
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Layer 3.5: Free-Floating Canvas Images */}
            <g id="canvas-images">
              {images.map((img) => {
                const isSelected = selection.imageIds.includes(img.id);
                const isSingleSelected =
                  isSelected &&
                  selection.imageIds.length === 1 &&
                  selection.nodeIds.length === 0 &&
                  selection.textIds.length === 0;
                const cx = img.x + img.width / 2;
                const cy = img.y + img.height / 2;
                const radius = Math.max(0, Math.min(32, img.borderRadius));
                const clipId = safeClipId('live-imgclip', img.id);
                const preserve =
                  img.objectFit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';

                const imgCorners: Array<{
                  corner: ResizeCorner;
                  lx: number;
                  ly: number;
                  cursor: string;
                }> = [
                  { corner: 'nw', lx: 0, ly: 0, cursor: 'cursor-nwse-resize' },
                  { corner: 'ne', lx: img.width, ly: 0, cursor: 'cursor-nesw-resize' },
                  { corner: 'sw', lx: 0, ly: img.height, cursor: 'cursor-nesw-resize' },
                  {
                    corner: 'se',
                    lx: img.width,
                    ly: img.height,
                    cursor: 'cursor-nwse-resize',
                  },
                ];

                return (
                  <g
                    key={img.id}
                    data-image-id={img.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Canvas image ${img.name ?? img.id}`}
                    transform={`translate(${img.x}, ${img.y})${img.rotation !== 0 ? ` rotate(${img.rotation} ${img.width / 2} ${img.height / 2})` : ''}`}
                    opacity={img.opacity}
                    onPointerDown={(e) => handleImagePointerDown(e, img)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect({
                          nodeIds: [],
                          edgeId: null,
                          freeLineId: null,
                          groupId: null,
                          textIds: [],
                          imageIds: [img.id],
                        });
                      }
                    }}
                    className="cursor-move focus:outline-none"
                  >
                    <defs>
                      <clipPath id={clipId}>
                        <rect
                          x={0}
                          y={0}
                          width={img.width}
                          height={img.height}
                          rx={radius}
                        />
                      </clipPath>
                    </defs>

                    {/* Neo-Brutalist Hard Shadow */}
                    {img.borderStyle === 'neo' && (
                      <rect
                        x={4}
                        y={4}
                        width={img.width}
                        height={img.height}
                        rx={radius}
                        fill="#111111"
                      />
                    )}

                    {/* Optional Frame Backdrop for Contain Mode */}
                    <rect
                      x={0}
                      y={0}
                      width={img.width}
                      height={img.height}
                      rx={radius}
                      fill={img.objectFit === 'contain' ? '#FFFFFF' : 'transparent'}
                    />

                    {/* Clipped Image */}
                    <image
                      href={img.src}
                      x={0}
                      y={0}
                      width={img.width}
                      height={img.height}
                      preserveAspectRatio={preserve}
                      clipPath={`url(#${clipId})`}
                      className="pointer-events-none"
                    />

                    {/* Border Frame */}
                    {img.borderStyle === 'neo' && (
                      <rect
                        x={0}
                        y={0}
                        width={img.width}
                        height={img.height}
                        rx={radius}
                        fill="none"
                        stroke="#111111"
                        strokeWidth={2.5}
                        className="pointer-events-none"
                      />
                    )}
                    {img.borderStyle === 'clean' && (
                      <rect
                        x={0}
                        y={0}
                        width={img.width}
                        height={img.height}
                        rx={radius}
                        fill="none"
                        stroke="#CBD5E1"
                        strokeWidth={1.5}
                        className="pointer-events-none"
                      />
                    )}

                    {/* Selection Halo & Handles */}
                    {isSelected && (
                      <g>
                        <rect
                          x={-3}
                          y={-3}
                          width={img.width + 6}
                          height={img.height + 6}
                          rx={radius + 2}
                          fill="none"
                          stroke="#B6A1FF"
                          strokeWidth={3}
                          strokeDasharray="6 4"
                          className="pointer-events-none"
                        />

                        {isSingleSelected && (
                          <>
                            {imgCorners.map((rc) => (
                              <rect
                                key={rc.corner}
                                data-resize-handle={`img-${rc.corner}`}
                                x={rc.lx - 6}
                                y={rc.ly - 6}
                                width={12}
                                height={12}
                                rx={3}
                                fill="#C6F662"
                                stroke="#111111"
                                strokeWidth={2}
                                className={rc.cursor}
                                onPointerDown={(e) =>
                                  handleImageResizePointerDown(e, img, rc.corner)
                                }
                              />
                            ))}

                            {/* Top Rotation Stem & Handle */}
                            <line
                              x1={img.width / 2}
                              y1={-3}
                              x2={img.width / 2}
                              y2={-22}
                              stroke="#111111"
                              strokeWidth={2}
                              className="pointer-events-none"
                            />
                            <circle
                              data-rotate-handle="img-rot"
                              cx={img.width / 2}
                              cy={-24}
                              r={6.5}
                              fill="#FFD17A"
                              stroke="#111111"
                              strokeWidth={2}
                              className="cursor-grab"
                              onPointerDown={(e) =>
                                handleImageRotatePointerDown(e, img, cx, cy)
                              }
                            />
                          </>
                        )}
                      </g>
                    )}
                  </g>
                );
              })}
            </g>

            {/* Layer 4: Free-Floating Canvas Texts */}
            <g id="canvas-texts">
              {texts.map((txt) => {
                const m = measureFloatingText(txt);
                const cx = txt.x + m.width / 2;
                const cy = txt.y + m.height / 2;
                const isSelected = selection.textIds.includes(txt.id);
                const isSingleSelected =
                  isSelected &&
                  selection.textIds.length === 1 &&
                  selection.nodeIds.length === 0;
                const isFresh = freshTextIds.has(txt.id);
                const isBeingEdited = editingText?.id === txt.id;

                const anchor =
                  txt.align === 'center'
                    ? 'middle'
                    : txt.align === 'right'
                      ? 'end'
                      : 'start';
                const textX =
                  txt.align === 'center'
                    ? m.width / 2
                    : txt.align === 'right'
                      ? m.width - m.padX
                      : m.padX;
                const fontStack = getTextFontStack(txt.fontFamily);

                return (
                  <g
                    key={txt.id}
                    data-text-id={txt.id}
                    role="button"
                    tabIndex={0}
                    aria-label={`Floating text ${txt.content}`}
                    transform={`translate(${txt.x}, ${txt.y})${txt.rotation !== 0 ? ` rotate(${txt.rotation} ${m.width / 2} ${m.height / 2})` : ''}`}
                    opacity={isBeingEdited ? 0.18 : txt.opacity}
                    onPointerDown={(e) => handleTextPointerDown(e, txt)}
                    onDoubleClick={(e) => {
                      e.stopPropagation();
                      setEditingText({ id: txt.id, value: txt.content });
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelect({
                          nodeIds: [],
                          edgeId: null,
                          freeLineId: null,
                          groupId: null,
                          textIds: [txt.id],
                          imageIds: [],
                        });
                      }
                    }}
                    className="cursor-move focus:outline-none"
                  >
                    <g className={isFresh ? 'animate-node-pop' : undefined}>
                      {/* Transparent hit target */}
                      <rect
                        x={0}
                        y={0}
                        width={m.width}
                        height={m.height}
                        rx={8}
                        fill="transparent"
                      />

                      {/* Box Background Style */}
                      {txt.boxStyle === 'highlight' && (
                        <rect
                          x={0}
                          y={0}
                          width={m.width}
                          height={m.height}
                          rx={8}
                          fill={txt.boxFill}
                          fillOpacity={0.72}
                        />
                      )}
                      {txt.boxStyle === 'badge' && (
                        <>
                          <rect
                            x={3}
                            y={3}
                            width={m.width}
                            height={m.height}
                            rx={10}
                            fill="#111111"
                          />
                          <rect
                            x={0}
                            y={0}
                            width={m.width}
                            height={m.height}
                            rx={10}
                            fill={txt.boxFill}
                            stroke="#111111"
                            strokeWidth={2}
                          />
                        </>
                      )}

                      {/* Rendered Multi-line Text */}
                      <text
                        textAnchor={anchor}
                        fontSize={txt.fontSize}
                        fontWeight={txt.bold ? 800 : 500}
                        fontStyle={txt.italic ? 'italic' : 'normal'}
                        textDecoration={txt.underline ? 'underline' : undefined}
                        fill={txt.color}
                        style={{ fontFamily: fontStack }}
                        className="pointer-events-none select-none"
                      >
                        {m.lines.map((ln, idx) => (
                          <tspan
                            key={idx}
                            x={textX}
                            y={m.padY + txt.fontSize * 0.92 + idx * m.lineHeight}
                          >
                            {ln || ' '}
                          </tspan>
                        ))}
                      </text>

                      {/* Selection Outline & Handles */}
                      {isSelected && (
                        <g>
                          <rect
                            x={-4}
                            y={-4}
                            width={m.width + 8}
                            height={m.height + 8}
                            rx={10}
                            fill="none"
                            stroke="#B6A1FF"
                            strokeWidth={2.5}
                            strokeDasharray="6 4"
                            className="pointer-events-none"
                          />

                          {isSingleSelected && (
                            <>
                              {/* Width Resize Handle (Right Edge) */}
                              <rect
                                data-resize-handle="text-w"
                                x={m.width - 1}
                                y={m.height / 2 - 10}
                                width={10}
                                height={20}
                                rx={3}
                                fill="#C6F662"
                                stroke="#111111"
                                strokeWidth={2}
                                className="cursor-ew-resize"
                                onPointerDown={(e) =>
                                  handleTextResizePointerDown(e, txt, m.width)
                                }
                              />

                              {/* Top Rotation Stem & Handle */}
                              <line
                                x1={m.width / 2}
                                y1={-4}
                                x2={m.width / 2}
                                y2={-22}
                                stroke="#111111"
                                strokeWidth={2}
                                className="pointer-events-none"
                              />
                              <circle
                                data-rotate-handle="text-rot"
                                cx={m.width / 2}
                                cy={-24}
                                r={6.5}
                                fill="#FFD17A"
                                stroke="#111111"
                                strokeWidth={2}
                                className="cursor-grab"
                                onPointerDown={(e) =>
                                  handleTextRotatePointerDown(e, txt, cx, cy)
                                }
                              />
                            </>
                          )}
                        </g>
                      )}
                    </g>
                  </g>
                );
              })}
            </g>

            {/* Layer 4.5: Selected Edge & FreeLine Bend Handles, + Midpoint Handles & Endpoint Handles */}
            {(() => {
              const selEdge = selection.edgeId
                ? layout.edges.find((ed) => ed.id === selection.edgeId) ?? null
                : null;
              const selFree = selection.freeLineId
                ? resolvedFreeLines.find((item) => item.line.id === selection.freeLineId) ??
                  null
                : null;

              if (!selEdge && !selFree) return null;

              const targetKind: 'edge' | 'freeLine' = selFree ? 'freeLine' : 'edge';
              const targetId = selFree ? selFree.line.id : selEdge!.id;
              const startPt = selFree
                ? selFree.route.start
                : selEdge!.points[0];
              const endPt = selFree
                ? selFree.route.end
                : selEdge!.points[selEdge!.points.length - 1];
              const waypoints: Point[] = selFree
                ? selFree.line.waypoints ?? []
                : edgeStyles[selEdge!.id]?.waypoints ?? [];
              const fallbackMid = selFree ? selFree.route.labelPos : selEdge!.labelPos;

              const controlChain: Point[] = [startPt, ...waypoints, endPt];
              const midpoints: Array<{ segIdx: number; pt: Point }> =
                waypoints.length === 0
                  ? [{ segIdx: 0, pt: fallbackMid }]
                  : controlChain.slice(0, -1).map((a, idx) => ({
                      segIdx: idx,
                      pt: {
                        x: Math.round((a.x + controlChain[idx + 1].x) / 2),
                        y: Math.round((a.y + controlChain[idx + 1].y) / 2),
                      },
                    }));

              return (
                <g id="selected-line-handles">
                  {/* + Midpoint Handles (click/drag to insert a new bend handle) */}
                  {midpoints.map((mp) => (
                    <g
                      key={`mid-${mp.segIdx}`}
                      data-add-bend-handle={`${targetKind}:${targetId}:${mp.segIdx}`}
                      transform={`translate(${mp.pt.x}, ${mp.pt.y})`}
                      className="cursor-pointer"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        if (e.button !== 0 && e.pointerType === 'mouse') return;
                        containerRef.current?.setPointerCapture(e.pointerId);
                        onBeginInteraction();
                        setIsInteracting(true);
                        const inserted = [
                          ...waypoints.slice(0, mp.segIdx),
                          { x: Math.round(mp.pt.x), y: Math.round(mp.pt.y) },
                          ...waypoints.slice(mp.segIdx),
                        ];
                        if (targetKind === 'edge') {
                          onUpdateEdgeWaypointsLive(targetId, inserted);
                        } else {
                          onUpdateFreeLineLive(targetId, { waypoints: inserted });
                        }
                        dragStateRef.current = {
                          kind: 'bend-waypoint',
                          pointerId: e.pointerId,
                          targetKind,
                          id: targetId,
                          index: mp.segIdx,
                          waypoints: inserted,
                          moved: true,
                        };
                      }}
                    >
                      <circle
                        cx={0}
                        cy={0}
                        r={6.5}
                        fill="#C6F662"
                        stroke="#111111"
                        strokeWidth={2}
                      />
                      <line
                        x1={-3}
                        y1={0}
                        x2={3}
                        y2={0}
                        stroke="#111111"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        className="pointer-events-none"
                      />
                      <line
                        x1={0}
                        y1={-3}
                        x2={0}
                        y2={3}
                        stroke="#111111"
                        strokeWidth={1.8}
                        strokeLinecap="round"
                        className="pointer-events-none"
                      />
                    </g>
                  ))}

                  {/* Existing Circular Bend Handles (drag to bend, double-click to remove) */}
                  {waypoints.map((wp, idx) => (
                    <circle
                      key={`wp-${idx}`}
                      data-bend-handle={`${targetKind}:${targetId}:${idx}`}
                      cx={wp.x}
                      cy={wp.y}
                      r={7}
                      fill="#FFFFFF"
                      stroke="#111111"
                      strokeWidth={2.5}
                      className="cursor-move"
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        if (e.button !== 0 && e.pointerType === 'mouse') return;
                        containerRef.current?.setPointerCapture(e.pointerId);
                        onBeginInteraction();
                        setIsInteracting(true);
                        dragStateRef.current = {
                          kind: 'bend-waypoint',
                          pointerId: e.pointerId,
                          targetKind,
                          id: targetId,
                          index: idx,
                          waypoints: [...waypoints],
                          moved: false,
                        };
                      }}
                      onDoubleClick={(e) => {
                        e.stopPropagation();
                        const next = waypoints.filter((_, i) => i !== idx);
                        if (targetKind === 'edge') {
                          onCommitEdgeWaypoints(targetId, next);
                        } else {
                          onCommitFreeLineWaypoints(targetId, next);
                        }
                      }}
                    />
                  ))}

                  {/* Start & End Draggable Endpoint Handles (free move or snap to node port) */}
                  {(['start', 'end'] as const).map((end) => {
                    const pt = end === 'start' ? startPt : endPt;
                    const anchor = end === 'start' ? endPt : startPt;
                    return (
                      <rect
                        key={`end-${end}`}
                        data-line-end-handle={`${targetKind}:${targetId}:${end}`}
                        x={pt.x - 6}
                        y={pt.y - 6}
                        width={12}
                        height={12}
                        rx={3}
                        fill="#FFD17A"
                        stroke="#111111"
                        strokeWidth={2.2}
                        className="cursor-crosshair"
                        onPointerDown={(e) => {
                          e.stopPropagation();
                          if (e.button !== 0 && e.pointerType === 'mouse') return;
                          containerRef.current?.setPointerCapture(e.pointerId);
                          if (selFree) {
                            onBeginInteraction();
                            setIsInteracting(true);
                            dragStateRef.current = {
                              kind: 'free-line-end',
                              pointerId: e.pointerId,
                              lineId: selFree.line.id,
                              end,
                              moved: false,
                            };
                          } else if (selEdge) {
                            setIsInteracting(true);
                            dragStateRef.current = {
                              kind: 'edge-end',
                              pointerId: e.pointerId,
                              edge: selEdge,
                              end,
                              anchorX: anchor.x,
                              anchorY: anchor.y,
                              origEndX: pt.x,
                              origEndY: pt.y,
                              moved: false,
                            };
                          }
                        }}
                      />
                    );
                  })}
                </g>
              );
            })()}

            {/* Layer 5: Live Drag-to-Connect Preview Arrow */}
            {connectingPreview && (
              <line
                x1={connectingPreview.startX}
                y1={connectingPreview.startY}
                x2={connectingPreview.currX}
                y2={connectingPreview.currY}
                stroke="#111111"
                strokeWidth={2.5}
                strokeDasharray="6 5"
                strokeLinecap="round"
                markerEnd={`url(#${colorToMarkerId('end', '#111111')})`}
                className="pointer-events-none"
              />
            )}

            {/* Layer 5: Marquee Multi-Select Box */}
            {marqueeRect && (
              <rect
                x={marqueeRect.x}
                y={marqueeRect.y}
                width={marqueeRect.width}
                height={marqueeRect.height}
                rx={6}
                fill="rgba(182, 161, 255, 0.22)"
                stroke="#111111"
                strokeWidth={1.8}
                strokeDasharray="6 4"
                className="pointer-events-none"
              />
            )}
          </g>
        </svg>
      )}

      {/* 1-Tap Floating "Edit Text" Quick-Bar above Selected Node */}
      {singleSelectedNode && !editingNode && !isInteracting && (() => {
        const sx = viewport.x + singleSelectedNode.x * viewport.zoom;
        const sy = Math.max(
          48,
          viewport.y + (singleSelectedNode.y - singleSelectedNode.height / 2) * viewport.zoom - 14
        );
        return (
          <div
            data-canvas-ui="true"
            data-ui-overlay="true"
            onWheel={(e) => e.stopPropagation()}
            style={{
              left: `${sx}px`,
              top: `${sy}px`,
              transform: 'translate(-50%, -100%)',
            }}
            className="absolute z-30 animate-pop-in"
          >
            <button
              type="button"
              onClick={() =>
                setEditingNode({
                  id: singleSelectedNode.id,
                  value: singleSelectedNode.label,
                })
              }
              className="neo-btn h-8 px-3 rounded-full bg-[#C6F662] text-[#111111] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.editText}</span>
            </button>
          </div>
        );
      })()}

      {/* 1-Tap Floating "Edit Text" Quick-Bar above Selected Free-Floating Text */}
      {singleSelectedText && !editingText && !isInteracting && (() => {
        const m = measureFloatingText(singleSelectedText);
        const sx = viewport.x + (singleSelectedText.x + m.width / 2) * viewport.zoom;
        const sy = Math.max(
          48,
          viewport.y + singleSelectedText.y * viewport.zoom - Math.round(38 * viewport.zoom + 8)
        );
        return (
          <div
            data-canvas-ui="true"
            data-ui-overlay="true"
            onWheel={(e) => e.stopPropagation()}
            style={{
              left: `${sx}px`,
              top: `${sy}px`,
              transform: 'translate(-50%, -100%)',
            }}
            className="absolute z-30 animate-pop-in"
          >
            <button
              type="button"
              onClick={() =>
                setEditingText({
                  id: singleSelectedText.id,
                  value: singleSelectedText.content,
                })
              }
              className="neo-btn h-8 px-3 rounded-full bg-[#C6F662] text-[#111111] text-xs font-extrabold flex items-center gap-1.5 whitespace-nowrap"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.editText}</span>
            </button>
          </div>
        );
      })()}

      {/* Inline Double-Click / 1-Tap Node Label Editor */}
      {editingNode && editingNodeObj && (
        <div
          data-canvas-ui="true"
          data-ui-overlay="true"
          onWheel={(e) => e.stopPropagation()}
          style={{
            left: `${viewport.x + editingNodeObj.x * viewport.zoom}px`,
            top: `${viewport.y + editingNodeObj.y * viewport.zoom}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className="absolute z-40"
        >
          <input
            ref={editingNodeInputRef}
            type="text"
            autoFocus
            aria-label="Edit node label"
            value={editingNode.value}
            onChange={(e) =>
              setEditingNode({ id: editingNode.id, value: e.target.value })
            }
            onBlur={(e) => {
              if (Date.now() - editingOpenedAtRef.current < 180) {
                e.currentTarget.focus();
                return;
              }
              commitInlineNodeEdit();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
                commitInlineNodeEdit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                e.stopPropagation();
                setEditingNode(null);
              }
            }}
            className="neo-input w-48 px-3 py-2 rounded-[10px] bg-[#FFFDF7] text-[#111111] text-sm font-bold text-center"
          />
        </div>
      )}

      {/* Inline Double-Click Group Header Editor */}
      {editingGroup && editingGroupObj && (
        <div
          data-canvas-ui="true"
          data-ui-overlay="true"
          onWheel={(e) => e.stopPropagation()}
          style={{
            left: `${viewport.x + (editingGroupObj.x + 68) * viewport.zoom}px`,
            top: `${viewport.y + editingGroupObj.y * viewport.zoom}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className="absolute z-40"
        >
          <input
            type="text"
            autoFocus
            aria-label={t.groupName}
            value={editingGroup.value}
            onChange={(e) =>
              setEditingGroup({ id: editingGroup.id, value: e.target.value })
            }
            onBlur={commitInlineGroupEdit}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                commitInlineGroupEdit();
              } else if (e.key === 'Escape') {
                e.preventDefault();
                setEditingGroup(null);
              }
            }}
            className="neo-input w-44 px-3 py-1.5 rounded-[10px] bg-[#FFFDF7] text-[#111111] text-xs font-extrabold text-center"
          />
        </div>
      )}

      {/* Inline Instant Type-on-Place / 1-Tap Free-Floating Text Editor */}
      {editingText && editingTextObj && (() => {
        const m = measureFloatingText(editingTextObj);
        return (
          <div
            data-canvas-ui="true"
            data-ui-overlay="true"
            onWheel={(e) => e.stopPropagation()}
            style={{
              left: `${viewport.x + editingTextObj.x * viewport.zoom}px`,
              top: `${viewport.y + editingTextObj.y * viewport.zoom}px`,
              width: `${Math.max(180, m.width * viewport.zoom)}px`,
            }}
            className="absolute z-40"
          >
            <textarea
              ref={editingTextAreaRef}
              autoFocus
              rows={Math.max(2, editingText.value.split('\n').length)}
              aria-label={t.textContentLabel}
              value={editingText.value}
              onChange={(e) =>
                setEditingText({ id: editingText.id, value: e.target.value })
              }
              onBlur={(e) => {
                if (Date.now() - editingOpenedAtRef.current < 180) {
                  e.currentTarget.focus();
                  return;
                }
                commitInlineTextEdit();
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                  commitInlineTextEdit();
                } else if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                  commitInlineTextEdit();
                }
              }}
              style={{
                fontFamily: getTextFontStack(editingTextObj.fontFamily),
                fontSize: `${Math.max(13, Math.min(32, Math.round(editingTextObj.fontSize * viewport.zoom)))}px`,
                textAlign: editingTextObj.align,
              }}
              className="neo-input w-full px-2.5 py-2 rounded-[10px] bg-[#FFFDF7] text-[#111111] font-bold leading-snug resize-y"
            />
          </div>
        );
      })()}

      {/* Contextual Inspector Slot (Node, Edge, Group, or Text Inspector) */}
      <div data-canvas-ui="true">{children}</div>

      {/* Collapsible Interactive Canvas Mini-Map (Desktop/Tablet only so mobile canvas stays wide open) */}
      <div className="hidden md:block">
        <MiniMap
          layout={layout}
          groups={groups}
          texts={texts}
          images={images}
          theme={theme}
          mode={mode}
          nodeStyles={nodeStyles}
          viewport={viewport}
          containerSize={containerSize}
          onPanToWorld={handlePanToWorld}
          collapsed={miniMapCollapsed}
          onToggleCollapsed={() => setMiniMapCollapsed((c) => !c)}
          t={t}
        />
      </div>

      {/* Bottom Canvas Floating Controls (Zero-clip on mobile: only compact Zoom pill bottom-right) */}
      <div
        data-canvas-ui="true"
        className="pointer-events-none absolute left-2 right-2 sm:left-3 sm:right-3 bottom-2 sm:bottom-3 flex items-center justify-end md:justify-between gap-2 z-20"
      >
        {/* Left Cluster (Desktop / Tablet only): Quick Add Text & Image (Split Mode) + Snap to Grid + Reset Auto-Layout */}
        <div className="pointer-events-auto hidden md:flex items-center gap-1.5 sm:gap-2">
          {!canvasMode && (
            <>
              <button
                type="button"
                onClick={() => {
                  const created = onQuickAddText();
                  setEditingText({ id: created.id, value: created.content });
                }}
                aria-label={t.toolAddText}
                title={t.toolAddText}
                className="neo-btn h-9 px-3 rounded-[10px] bg-[#FFD17A] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <Type className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.toolAddText}</span>
              </button>
              <button
                type="button"
                onClick={() => splitImageInputRef.current?.click()}
                aria-label={t.toolAddImage}
                title={t.toolAddImage}
                className="neo-btn h-9 px-3 rounded-[10px] bg-[#A5E3FF] text-[#111111] text-xs font-extrabold flex items-center justify-center gap-1.5 whitespace-nowrap"
              >
                <ImagePlus className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{t.toolAddImage}</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={onToggleSnapToGrid}
            aria-pressed={snapToGrid}
            aria-label={t.snapGrid}
            title={t.snapGrid}
            className={`neo-btn h-9 px-3 rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
              snapToGrid
                ? 'bg-[#C6F662] text-[#111111]'
                : 'bg-white dark:bg-[#1C1C20] text-[#111111] dark:text-[#F4F1EA]'
            }`}
          >
            <Grid3X3 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{t.snapGrid}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onResetLayout();
              requestAnimationFrame(() => fitToScreen());
            }}
            disabled={manualOverrideCount === 0}
            aria-label={
              manualOverrideCount > 0
                ? `${t.resetLayout} (${manualOverrideCount})`
                : t.resetLayout
            }
            title={t.resetLayout}
            className={`neo-btn h-9 px-3 rounded-[10px] text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap ${
              manualOverrideCount > 0
                ? 'bg-[#FF7A59] text-[#111111]'
                : 'bg-[#EFECE4] dark:bg-[#26262C] text-[#111111]/65 dark:text-[#F4F1EA]/60'
            }`}
          >
            <RotateCcw className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>
              {t.resetLayout}
              {manualOverrideCount > 0 ? ` (${manualOverrideCount})` : ''}
            </span>
          </button>
        </div>

        {/* Right Cluster: Compact Zoom Controls & Fit to Screen */}
        <div
          data-testid="canvas-zoom-controls"
          className="pointer-events-auto flex items-center gap-0.5 sm:gap-1.5 bg-white dark:bg-[#1C1C20] neo-popover rounded-xl p-1"
        >
          <button
            type="button"
            onClick={() => zoomAtCenter(0.85)}
            aria-label={t.zoomOut}
            title={t.zoomOut}
            className="w-9 h-9 md:w-8 md:h-8 rounded-[8px] flex items-center justify-center text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#2A2A32] cursor-pointer"
          >
            <Minus className="w-4 h-4" aria-hidden="true" />
          </button>
          <span
            aria-label="Current zoom level"
            className="min-w-[40px] sm:min-w-[46px] text-center text-xs font-extrabold tabular-nums text-[#111111] dark:text-[#F4F1EA]"
          >
            {Math.round(viewport.zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => zoomAtCenter(1.18)}
            aria-label={t.zoomIn}
            title={t.zoomIn}
            className="w-9 h-9 md:w-8 md:h-8 rounded-[8px] flex items-center justify-center text-[#111111] dark:text-[#F4F1EA] hover:bg-[#FFFDF7] dark:hover:bg-[#2A2A32] cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
          </button>
          <div
            className="w-[2px] h-5 bg-[#111111]/20 dark:bg-[#F4F1EA]/25 mx-0.5"
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={fitToScreen}
            aria-label={t.fitToScreen}
            title={t.fitToScreen}
            className="h-9 md:h-8 px-2.5 rounded-[8px] bg-[#C6F662] text-[#111111] border border-[#111111] text-xs font-extrabold flex items-center gap-1 cursor-pointer whitespace-nowrap"
          >
            <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">{t.fit}</span>
          </button>
        </div>
      </div>
    </section>
  );
};
