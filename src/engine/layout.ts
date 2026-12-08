import {
  AlignAction,
  CanvasImage,
  DiagramMode,
  EdgeLineShape,
  EdgeRouting,
  EdgeStyleOverride,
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
  ParsedEdge,
  ParsedNode,
  Point,
  ResolvedFreeLineRoute,
} from '../types/diagram';
import { getShapeDefinition } from '../data/shapes';

export const GRID_SIZE = 16;

export function snapToGridValue(val: number, gridSize = GRID_SIZE): number {
  return Math.round(val / gridSize) * gridSize;
}

export function estimateNodeDimensions(
  label: string,
  shape: NodeShape,
  hasThumbnailImage = false
): { width: number; height: number } {
  const lines = wrapLabelLines(
    label,
    shape === 'decision' || shape === 'erd-relationship' ? 15 : 22
  );
  const longest = Math.max(...lines.map((l) => l.length), 4);
  const charWidth = 8.4;
  const lineHeight = 20;
  const textW = longest * charWidth;
  const textH = lines.length * lineHeight;
  const thumbExtraH = hasThumbnailImage ? 46 : 0;

  switch (shape) {
    case 'decision':
    case 'erd-relationship': {
      const w = Math.max(150, Math.ceil(textW * 1.55 + 48));
      const h = Math.max(88, Math.ceil(textH * 1.7 + 38 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'connector': {
      const diameter = Math.max(76, Math.ceil(Math.max(textW, textH + thumbExtraH) + 34));
      return { width: diameter, height: diameter };
    }
    case 'database': {
      const w = Math.max(144, Math.ceil(textW + 44));
      const h = Math.max(72, Math.ceil(textH + 40 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'io': {
      const w = Math.max(156, Math.ceil(textW + 64));
      const h = Math.max(54, Math.ceil(textH + 28 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'preparation':
    case 'hexagon': {
      const w = Math.max(156, Math.ceil(textW + 64));
      const h = Math.max(58, Math.ceil(textH + 28 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'subroutine': {
      const w = Math.max(156, Math.ceil(textW + 58));
      const h = Math.max(54, Math.ceil(textH + 28 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'terminator': {
      const w = Math.max(140, Math.ceil(textW + 52));
      const h = Math.max(52, Math.ceil(textH + 26 + thumbExtraH));
      return { width: w, height: h };
    }
    case 'process': {
      const w = Math.max(140, Math.ceil(textW + 42));
      const h = Math.max(52, Math.ceil(textH + 26 + thumbExtraH));
      return { width: w, height: h };
    }
    default: {
      const def = getShapeDefinition(shape);
      const w = Math.max(def.defaultWidth, Math.ceil(textW + 54));
      const h = Math.max(def.defaultHeight, Math.ceil(textH + 34)) + thumbExtraH;
      return { width: w, height: h };
    }
  }
}

export function wrapLabelLines(label: string, maxChars = 22): string[] {
  const words = label.trim().split(/\s+/);
  if (words.length <= 1) return [label.trim()];

  const lines: string[] = [];
  let current = words[0];

  for (let i = 1; i < words.length; i++) {
    const word = words[i];
    if (current.length + 1 + word.length <= maxChars) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export function getShapeAnchor(node: LayoutNode, target: Point): Point {
  const cx = node.x;
  const cy = node.y;
  const dx = target.x - cx;
  const dy = target.y - cy;

  if (Math.abs(dx) < 1e-4 && Math.abs(dy) < 1e-4) {
    return { x: cx, y: cy };
  }

  const hw = node.width / 2;
  const hh = node.height / 2;

  if (node.shape === 'connector') {
    const r = Math.min(hw, hh);
    const len = Math.hypot(dx, dy);
    return {
      x: cx + (dx / len) * r,
      y: cy + (dy / len) * r,
    };
  }

  if (
    node.shape === 'ellipse' ||
    node.shape === 'erd-attribute' ||
    node.shape === 'erd-key-attribute' ||
    node.shape === 'erd-multivalued' ||
    node.shape === 'uml-usecase'
  ) {
    const denom = Math.hypot(dx / hw, dy / hh);
    if (denom > 1e-6) {
      return { x: cx + dx / denom, y: cy + dy / denom };
    }
  }

  if (node.shape === 'decision' || node.shape === 'erd-relationship') {
    const t = 1 / (Math.abs(dx) / hw + Math.abs(dy) / hh);
    return { x: cx + dx * t, y: cy + dy * t };
  }

  if (node.shape === 'preparation' || node.shape === 'hexagon') {
    const inset = Math.min(20, hw * 0.32);
    const poly: Point[] = [
      { x: cx - hw + inset, y: cy - hh },
      { x: cx + hw - inset, y: cy - hh },
      { x: cx + hw, y: cy },
      { x: cx + hw - inset, y: cy + hh },
      { x: cx - hw + inset, y: cy + hh },
      { x: cx - hw, y: cy },
    ];
    return intersectRayWithPolygon({ x: cx, y: cy }, { x: dx, y: dy }, poly) ?? { x: cx, y: cy };
  }

  if (node.shape === 'io') {
    const skew = Math.min(18, hw * 0.28);
    const poly: Point[] = [
      { x: cx - hw + skew, y: cy - hh },
      { x: cx + hw, y: cy - hh },
      { x: cx + hw - skew, y: cy + hh },
      { x: cx - hw, y: cy + hh },
    ];
    return intersectRayWithPolygon({ x: cx, y: cy }, { x: dx, y: dy }, poly) ?? { x: cx, y: cy };
  }

  const scaleX = Math.abs(dx) > 1e-6 ? hw / Math.abs(dx) : Infinity;
  const scaleY = Math.abs(dy) > 1e-6 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(scaleX, scaleY);
  return { x: cx + dx * t, y: cy + dy * t };
}

function intersectRayWithPolygon(
  origin: Point,
  dir: Point,
  poly: Point[]
): Point | null {
  let bestT = Infinity;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i];
    const b = poly[(i + 1) % poly.length];
    const ex = b.x - a.x;
    const ey = b.y - a.y;
    const denom = dir.x * ey - dir.y * ex;
    if (Math.abs(denom) < 1e-6) continue;
    const qpx = a.x - origin.x;
    const qpy = a.y - origin.y;
    const t = (qpx * ey - qpy * ex) / denom;
    const u = (qpx * dir.y - qpy * dir.x) / denom;
    if (t >= 0 && u >= -1e-4 && u <= 1 + 1e-4 && t < bestT) {
      bestT = t;
    }
  }
  if (!Number.isFinite(bestT)) return null;
  return { x: origin.x + dir.x * bestT, y: origin.y + dir.y * bestT };
}

function getEffectiveDimensions(
  node: ParsedNode,
  nodeSizes?: Record<string, NodeSizeOverride>,
  nodeStyles?: Record<string, NodeStyleOverride>
): { width: number; height: number; hasCustomSize: boolean } {
  const custom = nodeSizes?.[node.id];
  if (custom && custom.width >= 60 && custom.height >= 40) {
    return {
      width: Math.round(custom.width),
      height: Math.round(custom.height),
      hasCustomSize: true,
    };
  }
  const style = nodeStyles?.[node.id];
  const effectiveShape = style?.shape ?? node.shape;
  const hasThumb = style?.image?.mode === 'thumbnail' && Boolean(style.image.src);
  const est = estimateNodeDimensions(node.label, effectiveShape, hasThumb);
  return { ...est, hasCustomSize: false };
}

function layoutFlowchartNodes(
  nodes: ParsedNode[],
  edges: ParsedEdge[],
  direction: LayoutDirection,
  nodeSizes?: Record<string, NodeSizeOverride>,
  nodeStyles?: Record<string, NodeStyleOverride>
): {
  positions: Map<
    string,
    { x: number; y: number; width: number; height: number; hasCustomSize: boolean }
  >;
  backEdgeIds: Set<string>;
} {
  const positions = new Map<
    string,
    { x: number; y: number; width: number; height: number; hasCustomSize: boolean }
  >();
  const backEdgeIds = new Set<string>();
  if (nodes.length === 0) return { positions, backEdgeIds };

  const dims = new Map<
    string,
    { width: number; height: number; hasCustomSize: boolean }
  >();
  for (const n of nodes) {
    dims.set(n.id, getEffectiveDimensions(n, nodeSizes, nodeStyles));
  }

  const adj = new Map<string, Array<{ edgeId: string; target: string }>>();
  const inDegree = new Map<string, number>();
  for (const n of nodes) {
    adj.set(n.id, []);
    inDegree.set(n.id, 0);
  }
  for (const e of edges) {
    if (e.source === e.target) {
      backEdgeIds.add(e.id);
      continue;
    }
    if (adj.has(e.source) && adj.has(e.target)) {
      adj.get(e.source)!.push({ edgeId: e.id, target: e.target });
      inDegree.set(e.target, (inDegree.get(e.target) ?? 0) + 1);
    }
  }

  const visited = new Set<string>();
  const inStack = new Set<string>();

  const dfs = (u: string) => {
    visited.add(u);
    inStack.add(u);
    for (const { edgeId, target } of adj.get(u) ?? []) {
      if (inStack.has(target)) {
        backEdgeIds.add(edgeId);
      } else if (!visited.has(target)) {
        dfs(target);
      }
    }
    inStack.delete(u);
  };

  for (const n of nodes) {
    if ((inDegree.get(n.id) ?? 0) === 0 && !visited.has(n.id)) {
      dfs(n.id);
    }
  }
  for (const n of nodes) {
    if (!visited.has(n.id)) {
      dfs(n.id);
    }
  }

  const dagOut = new Map<string, string[]>();
  const dagIn = new Map<string, string[]>();
  const dagInDeg = new Map<string, number>();
  for (const n of nodes) {
    dagOut.set(n.id, []);
    dagIn.set(n.id, []);
    dagInDeg.set(n.id, 0);
  }
  for (const e of edges) {
    if (backEdgeIds.has(e.id) || e.source === e.target) continue;
    if (!dagOut.has(e.source) || !dagOut.has(e.target)) continue;
    dagOut.get(e.source)!.push(e.target);
    dagIn.get(e.target)!.push(e.source);
    dagInDeg.set(e.target, (dagInDeg.get(e.target) ?? 0) + 1);
  }

  const layerOf = new Map<string, number>();
  const queue: string[] = [];
  const tempInDeg = new Map(dagInDeg);

  for (const n of nodes) {
    if ((tempInDeg.get(n.id) ?? 0) === 0) {
      queue.push(n.id);
      layerOf.set(n.id, 0);
    }
  }

  while (queue.length > 0) {
    const u = queue.shift()!;
    const uLayer = layerOf.get(u) ?? 0;
    for (const v of dagOut.get(u) ?? []) {
      const nextLayer = Math.max(layerOf.get(v) ?? 0, uLayer + 1);
      layerOf.set(v, nextLayer);
      const deg = (tempInDeg.get(v) ?? 1) - 1;
      tempInDeg.set(v, deg);
      if (deg === 0) {
        queue.push(v);
      }
    }
  }

  for (const n of nodes) {
    if (!layerOf.has(n.id)) layerOf.set(n.id, 0);
  }

  const maxLayer = Math.max(...Array.from(layerOf.values()), 0);
  const layers: string[][] = Array.from({ length: maxLayer + 1 }, () => []);
  for (const n of nodes) {
    layers[layerOf.get(n.id) ?? 0].push(n.id);
  }

  const indexInLayer = new Map<string, number>();
  const refreshIndices = () => {
    layers.forEach((layer) => {
      layer.forEach((id, idx) => indexInLayer.set(id, idx));
    });
  };
  refreshIndices();

  for (let pass = 0; pass < 6; pass++) {
    for (let l = 1; l < layers.length; l++) {
      const score = new Map<string, number>();
      for (const id of layers[l]) {
        const parents = dagIn.get(id) ?? [];
        if (parents.length === 0) {
          score.set(id, indexInLayer.get(id) ?? 0);
        } else {
          const avg =
            parents.reduce((sum, p) => sum + (indexInLayer.get(p) ?? 0), 0) /
            parents.length;
          score.set(id, avg);
        }
      }
      layers[l].sort((a, b) => (score.get(a) ?? 0) - (score.get(b) ?? 0));
      refreshIndices();
    }
    for (let l = layers.length - 2; l >= 0; l--) {
      const score = new Map<string, number>();
      for (const id of layers[l]) {
        const children = dagOut.get(id) ?? [];
        if (children.length === 0) {
          score.set(id, indexInLayer.get(id) ?? 0);
        } else {
          const avg =
            children.reduce((sum, c) => sum + (indexInLayer.get(c) ?? 0), 0) /
            children.length;
          score.set(id, avg);
        }
      }
      layers[l].sort((a, b) => (score.get(a) ?? 0) - (score.get(b) ?? 0));
      refreshIndices();
    }
  }

  const rankGap = direction === 'TB' ? 58 : 84;
  const nodeGap = direction === 'TB' ? 52 : 40;

  let primaryCursor = 0;
  for (let l = 0; l < layers.length; l++) {
    const layer = layers[l];
    if (layer.length === 0) continue;

    if (direction === 'TB') {
      const layerHeight = Math.max(...layer.map((id) => dims.get(id)!.height));
      const totalWidth =
        layer.reduce((sum, id) => sum + dims.get(id)!.width, 0) +
        Math.max(0, layer.length - 1) * nodeGap;

      let xCursor = -totalWidth / 2;
      const yCenter = primaryCursor + layerHeight / 2;
      for (const id of layer) {
        const d = dims.get(id)!;
        positions.set(id, {
          x: Math.round(xCursor + d.width / 2),
          y: Math.round(yCenter),
          width: d.width,
          height: d.height,
          hasCustomSize: d.hasCustomSize,
        });
        xCursor += d.width + nodeGap;
      }
      primaryCursor += layerHeight + rankGap;
    } else {
      const layerWidth = Math.max(...layer.map((id) => dims.get(id)!.width));
      const totalHeight =
        layer.reduce((sum, id) => sum + dims.get(id)!.height, 0) +
        Math.max(0, layer.length - 1) * nodeGap;

      let yCursor = -totalHeight / 2;
      const xCenter = primaryCursor + layerWidth / 2;
      for (const id of layer) {
        const d = dims.get(id)!;
        positions.set(id, {
          x: Math.round(xCenter),
          y: Math.round(yCursor + d.height / 2),
          width: d.width,
          height: d.height,
          hasCustomSize: d.hasCustomSize,
        });
        yCursor += d.height + nodeGap;
      }
      primaryCursor += layerWidth + rankGap;
    }
  }

  return { positions, backEdgeIds };
}

function layoutMindMapNodes(
  nodes: ParsedNode[],
  direction: LayoutDirection,
  nodeSizes?: Record<string, NodeSizeOverride>,
  nodeStyles?: Record<string, NodeStyleOverride>
): Map<
  string,
  { x: number; y: number; width: number; height: number; hasCustomSize: boolean }
> {
  const positions = new Map<
    string,
    { x: number; y: number; width: number; height: number; hasCustomSize: boolean }
  >();
  if (nodes.length === 0) return positions;

  const dims = new Map<
    string,
    { width: number; height: number; hasCustomSize: boolean }
  >();
  const childrenMap = new Map<string, ParsedNode[]>();
  const roots: ParsedNode[] = [];

  for (const n of nodes) {
    dims.set(n.id, getEffectiveDimensions(n, nodeSizes, nodeStyles));
    childrenMap.set(n.id, []);
  }
  for (const n of nodes) {
    if (n.parentId && childrenMap.has(n.parentId)) {
      childrenMap.get(n.parentId)!.push(n);
    } else {
      roots.push(n);
    }
  }

  const siblingGap = direction === 'LR' ? 28 : 40;
  const levelGap = direction === 'LR' ? 88 : 76;

  const maxAtDepth = new Map<number, number>();
  for (const n of nodes) {
    const d = n.depth ?? 0;
    const size = direction === 'LR' ? dims.get(n.id)!.width : dims.get(n.id)!.height;
    maxAtDepth.set(d, Math.max(maxAtDepth.get(d) ?? 0, size));
  }

  const depthOffsets = new Map<number, number>();
  const maxDepth = Math.max(...Array.from(maxAtDepth.keys()), 0);
  let acc = 0;
  for (let d = 0; d <= maxDepth; d++) {
    const span = maxAtDepth.get(d) ?? 120;
    depthOffsets.set(d, acc + span / 2);
    acc += span + levelGap;
  }

  const subtreeSpan = new Map<string, number>();
  const computeSpan = (node: ParsedNode): number => {
    const children = childrenMap.get(node.id) ?? [];
    const own = direction === 'LR' ? dims.get(node.id)!.height : dims.get(node.id)!.width;
    if (children.length === 0) {
      subtreeSpan.set(node.id, own);
      return own;
    }
    const childSum =
      children.reduce((sum, c) => sum + computeSpan(c), 0) +
      (children.length - 1) * siblingGap;
    const total = Math.max(own, childSum);
    subtreeSpan.set(node.id, total);
    return total;
  };

  roots.forEach(computeSpan);

  const placeSubtree = (node: ParsedNode, startSecondary: number) => {
    const span = subtreeSpan.get(node.id) ?? 60;
    const centerSecondary = startSecondary + span / 2;
    const depth = node.depth ?? 0;
    const primaryCoord = depthOffsets.get(depth) ?? 0;
    const d = dims.get(node.id)!;

    if (direction === 'LR') {
      positions.set(node.id, {
        x: Math.round(primaryCoord),
        y: Math.round(centerSecondary),
        width: d.width,
        height: d.height,
        hasCustomSize: d.hasCustomSize,
      });
    } else {
      positions.set(node.id, {
        x: Math.round(centerSecondary),
        y: Math.round(primaryCoord),
        width: d.width,
        height: d.height,
        hasCustomSize: d.hasCustomSize,
      });
    }

    const children = childrenMap.get(node.id) ?? [];
    if (children.length === 0) return;

    const childrenTotal =
      children.reduce((sum, c) => sum + (subtreeSpan.get(c.id) ?? 60), 0) +
      (children.length - 1) * siblingGap;

    let cursor = centerSecondary - childrenTotal / 2;
    for (const c of children) {
      const cSpan = subtreeSpan.get(c.id) ?? 60;
      placeSubtree(c, cursor);
      cursor += cSpan + siblingGap;
    }
  };

  const totalRootSpan =
    roots.reduce((sum, r) => sum + (subtreeSpan.get(r.id) ?? 60), 0) +
    Math.max(0, roots.length - 1) * siblingGap * 2;
  let rootCursor = -totalRootSpan / 2;
  for (const r of roots) {
    const rSpan = subtreeSpan.get(r.id) ?? 60;
    placeSubtree(r, rootCursor);
    rootCursor += rSpan + siblingGap * 2;
  }

  return positions;
}

function buildRoundedPolylinePath(pts: Point[], radius = 8): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }

  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const prev = pts[i - 1];
    const curr = pts[i];
    const next = pts[i + 1];

    const v1x = prev.x - curr.x;
    const v1y = prev.y - curr.y;
    const v2x = next.x - curr.x;
    const v2y = next.y - curr.y;

    const len1 = Math.hypot(v1x, v1y);
    const len2 = Math.hypot(v2x, v2y);
    const r = Math.min(radius, len1 / 2, len2 / 2);

    if (r < 1) {
      d += ` L ${curr.x.toFixed(1)} ${curr.y.toFixed(1)}`;
      continue;
    }

    const p1x = curr.x + (v1x / len1) * r;
    const p1y = curr.y + (v1y / len1) * r;
    const p2x = curr.x + (v2x / len2) * r;
    const p2y = curr.y + (v2y / len2) * r;

    d += ` L ${p1x.toFixed(1)} ${p1y.toFixed(1)} Q ${curr.x.toFixed(1)} ${curr.y.toFixed(1)} ${p2x.toFixed(1)} ${p2y.toFixed(1)}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x.toFixed(1)} ${last.y.toFixed(1)}`;
  return d;
}

function getPolylineMidpoint(pts: Point[]): Point {
  if (pts.length === 0) return { x: 0, y: 0 };
  if (pts.length === 1) return pts[0];

  let total = 0;
  const segLengths: number[] = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const len = Math.hypot(pts[i + 1].x - pts[i].x, pts[i + 1].y - pts[i].y);
    segLengths.push(len);
    total += len;
  }

  let target = total / 2;
  for (let i = 0; i < segLengths.length; i++) {
    if (target <= segLengths[i] || i === segLengths.length - 1) {
      const ratio = segLengths[i] > 0 ? target / segLengths[i] : 0.5;
      return {
        x: pts[i].x + (pts[i + 1].x - pts[i].x) * ratio,
        y: pts[i].y + (pts[i + 1].y - pts[i].y) * ratio,
      };
    }
    target -= segLengths[i];
  }
  return pts[Math.floor(pts.length / 2)];
}

function buildSmoothSplinePath(pts: Point[]): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  if (pts.length === 2) {
    return `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)} L ${pts[1].x.toFixed(1)} ${pts[1].y.toFixed(1)}`;
  }
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  const tension = 0.22;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const c1x = p1.x + (p2.x - p0.x) * tension;
    const c1y = p1.y + (p2.y - p0.y) * tension;
    const c2x = p2.x - (p3.x - p1.x) * tension;
    const c2y = p2.y - (p3.y - p1.y) * tension;
    d += ` C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  }
  return d;
}

function buildOrthogonalPathPoints(
  pts: Point[],
  direction: LayoutDirection
): Point[] {
  if (pts.length <= 1) return pts;
  const result: Point[] = [pts[0]];
  for (let i = 0; i < pts.length - 1; i++) {
    const a = pts[i];
    const b = pts[i + 1];
    const dx = Math.abs(b.x - a.x);
    const dy = Math.abs(b.y - a.y);
    if (dx > 2 && dy > 2) {
      if (direction === 'TB') {
        result.push({ x: a.x, y: b.y });
      } else {
        result.push({ x: b.x, y: a.y });
      }
    }
    result.push(b);
  }
  return result;
}

export function buildRouteWithWaypoints(
  start: Point,
  end: Point,
  routing: EdgeLineShape,
  direction: LayoutDirection,
  waypoints: Point[]
): { points: Point[]; pathD: string; labelPos: Point } {
  const allPts: Point[] = [start, ...waypoints, end];
  if (routing === 'straight') {
    const pathD = allPts
      .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
      .join(' ');
    return {
      points: allPts,
      pathD,
      labelPos: getPolylineMidpoint(allPts),
    };
  }
  if (routing === 'curved') {
    return {
      points: allPts,
      pathD: buildSmoothSplinePath(allPts),
      labelPos: getPolylineMidpoint(allPts),
    };
  }
  if (routing === 'orthogonal') {
    const orthoPts = buildOrthogonalPathPoints(allPts, direction);
    return {
      points: orthoPts,
      pathD: buildRoundedPolylinePath(orthoPts, 8),
      labelPos: getPolylineMidpoint(orthoPts),
    };
  }
  // 'free' bend: smooth rounded corners through exact control points
  return {
    points: allPts,
    pathD: buildRoundedPolylinePath(allPts, 14),
    labelPos: getPolylineMidpoint(allPts),
  };
}

export function computeFreeLineRoute(
  line: FreeLine,
  nodeById: Map<string, LayoutNode>,
  direction: LayoutDirection
): ResolvedFreeLineRoute {
  const startNode = line.startNodeId ? nodeById.get(line.startNodeId) : undefined;
  const endNode = line.endNodeId ? nodeById.get(line.endNodeId) : undefined;
  const waypoints = Array.isArray(line.waypoints) ? line.waypoints : [];

  const startRef: Point = startNode ? { x: startNode.x, y: startNode.y } : line.startPoint;
  const endRef: Point = endNode ? { x: endNode.x, y: endNode.y } : line.endPoint;

  const firstTarget = waypoints.length > 0 ? waypoints[0] : endRef;
  const lastTarget = waypoints.length > 0 ? waypoints[waypoints.length - 1] : startRef;

  const start = startNode ? getShapeAnchor(startNode, firstTarget) : line.startPoint;
  const end = endNode ? getShapeAnchor(endNode, lastTarget) : line.endPoint;

  if (waypoints.length > 0) {
    const route = buildRouteWithWaypoints(start, end, line.routing, direction, waypoints);
    return { line, start, end, ...route };
  }

  if (line.routing === 'curved') {
    const dx = end.x - start.x;
    const dy = end.y - start.y;
    const isVert = Math.abs(dy) >= Math.abs(dx);
    const c1 = isVert
      ? { x: start.x, y: start.y + dy * 0.5 }
      : { x: start.x + dx * 0.5, y: start.y };
    const c2 = isVert
      ? { x: end.x, y: end.y - dy * 0.5 }
      : { x: end.x - dx * 0.5, y: end.y };
    const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    const labelPos = {
      x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
      y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
    };
    return { line, start, end, points: [start, c1, c2, end], pathD, labelPos };
  }

  if (line.routing === 'orthogonal') {
    const dx = Math.abs(end.x - start.x);
    const dy = Math.abs(end.y - start.y);
    if (dx < 3 || dy < 3) {
      const pts = [start, end];
      return {
        line,
        start,
        end,
        points: pts,
        pathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        labelPos: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      };
    }
    const pts: Point[] =
      direction === 'TB'
        ? [
            start,
            { x: start.x, y: (start.y + end.y) / 2 },
            { x: end.x, y: (start.y + end.y) / 2 },
            end,
          ]
        : [
            start,
            { x: (start.x + end.x) / 2, y: start.y },
            { x: (start.x + end.x) / 2, y: end.y },
            end,
          ];
    return {
      line,
      start,
      end,
      points: pts,
      pathD: buildRoundedPolylinePath(pts, 8),
      labelPos: getPolylineMidpoint(pts),
    };
  }

  // straight or free (0 waypoints)
  const pts = [start, end];
  return {
    line,
    start,
    end,
    points: pts,
    pathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
    labelPos: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
  };
}

export function snapshotLockedPositions(
  nodes: LayoutNode[],
  excludeIds?: Set<string>
): Record<string, Point> {
  const locked: Record<string, Point> = {};
  for (const n of nodes) {
    if (excludeIds && excludeIds.has(n.id)) continue;
    locked[n.id] = { x: Math.round(n.x), y: Math.round(n.y) };
  }
  return locked;
}

export function computeEdgeRoute(
  source: LayoutNode,
  target: LayoutNode,
  routing: EdgeLineShape,
  direction: LayoutDirection,
  isBackEdge: boolean,
  waypoints?: Point[]
): { points: Point[]; pathD: string; labelPos: Point } {
  if (waypoints && waypoints.length > 0) {
    const start = getShapeAnchor(source, waypoints[0]);
    const end = getShapeAnchor(target, waypoints[waypoints.length - 1]);
    return buildRouteWithWaypoints(start, end, routing, direction, waypoints);
  }
  const effectiveRouting: EdgeRouting = routing === 'free' ? 'straight' : routing;
  if (source.id === target.id) {
    const rx = source.x + source.width / 2;
    const ry = source.y;
    const loopW = 48;
    const loopH = 38;
    const start = { x: rx, y: ry - 10 };
    const end = { x: rx, y: ry + 10 };
    const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${(rx + loopW).toFixed(1)} ${(ry - loopH).toFixed(1)}, ${(rx + loopW).toFixed(1)} ${(ry + loopH).toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
    return {
      points: [start, { x: rx + loopW, y: ry }, end],
      pathD,
      labelPos: { x: rx + loopW + 6, y: ry },
    };
  }

  const isReverseFlow =
    isBackEdge ||
    (direction === 'TB' && target.y < source.y - 10) ||
    (direction === 'LR' && target.x < source.x - 10);

  if (isReverseFlow) {
    if (direction === 'TB') {
      const side = source.x >= target.x ? 1 : -1;
      const start = {
        x: source.x + side * (source.width / 2),
        y: source.y,
      };
      const end = {
        x: target.x + side * (target.width / 2),
        y: target.y,
      };
      const outerX =
        side > 0
          ? Math.max(source.x + source.width / 2, target.x + target.width / 2) + 52
          : Math.min(source.x - source.width / 2, target.x - target.width / 2) - 52;

      if (effectiveRouting === 'curved') {
        const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${outerX.toFixed(1)} ${start.y.toFixed(1)}, ${outerX.toFixed(1)} ${end.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
        const midY = (start.y + end.y) / 2;
        const midX = 0.25 * start.x + 0.75 * outerX;
        return {
          points: [start, { x: outerX, y: midY }, end],
          pathD,
          labelPos: { x: midX, y: midY },
        };
      }

      const pts: Point[] = [
        start,
        { x: outerX, y: start.y },
        { x: outerX, y: end.y },
        end,
      ];
      return {
        points: pts,
        pathD:
          effectiveRouting === 'straight'
            ? `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
            : buildRoundedPolylinePath(pts, 10),
        labelPos:
          effectiveRouting === 'straight'
            ? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
            : { x: outerX, y: (start.y + end.y) / 2 },
      };
    } else {
      const side = source.y >= target.y ? 1 : -1;
      const start = {
        x: source.x,
        y: source.y + side * (source.height / 2),
      };
      const end = {
        x: target.x,
        y: target.y + side * (target.height / 2),
      };
      const outerY =
        side > 0
          ? Math.max(source.y + source.height / 2, target.y + target.height / 2) + 48
          : Math.min(source.y - source.height / 2, target.y - target.height / 2) - 48;

      if (effectiveRouting === 'curved') {
        const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${start.x.toFixed(1)} ${outerY.toFixed(1)}, ${end.x.toFixed(1)} ${outerY.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
        return {
          points: [start, { x: (start.x + end.x) / 2, y: outerY }, end],
          pathD,
          labelPos: { x: (start.x + end.x) / 2, y: 0.25 * start.y + 0.75 * outerY },
        };
      }
      const pts: Point[] = [
        start,
        { x: start.x, y: outerY },
        { x: end.x, y: outerY },
        end,
      ];
      return {
        points: pts,
        pathD:
          effectiveRouting === 'straight'
            ? `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`
            : buildRoundedPolylinePath(pts, 10),
        labelPos:
          effectiveRouting === 'straight'
            ? { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 }
            : { x: (start.x + end.x) / 2, y: outerY },
      };
    }
  }

  if (effectiveRouting === 'straight') {
    const start = getShapeAnchor(source, { x: target.x, y: target.y });
    const end = getShapeAnchor(target, { x: source.x, y: source.y });
    return {
      points: [start, end],
      pathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
      labelPos: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
    };
  }

  if (effectiveRouting === 'curved') {
    if (direction === 'TB') {
      const start = getShapeAnchor(source, { x: source.x, y: source.y + 1000 });
      const end = getShapeAnchor(target, { x: target.x, y: target.y - 1000 });
      const dy = Math.max(36, Math.abs(end.y - start.y) * 0.5);
      const c1 = { x: start.x, y: start.y + dy };
      const c2 = { x: end.x, y: end.y - dy };
      const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      const labelPos = {
        x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
        y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
      };
      return { points: [start, c1, c2, end], pathD, labelPos };
    } else {
      const start = getShapeAnchor(source, { x: source.x + 1000, y: source.y });
      const end = getShapeAnchor(target, { x: target.x - 1000, y: target.y });
      const dx = Math.max(36, Math.abs(end.x - start.x) * 0.5);
      const c1 = { x: start.x + dx, y: start.y };
      const c2 = { x: end.x - dx, y: end.y };
      const pathD = `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} C ${c1.x.toFixed(1)} ${c1.y.toFixed(1)}, ${c2.x.toFixed(1)} ${c2.y.toFixed(1)}, ${end.x.toFixed(1)} ${end.y.toFixed(1)}`;
      const labelPos = {
        x: 0.125 * start.x + 0.375 * c1.x + 0.375 * c2.x + 0.125 * end.x,
        y: 0.125 * start.y + 0.375 * c1.y + 0.375 * c2.y + 0.125 * end.y,
      };
      return { points: [start, c1, c2, end], pathD, labelPos };
    }
  }

  if (direction === 'TB') {
    const start = getShapeAnchor(source, { x: source.x, y: source.y + 1000 });
    const end = getShapeAnchor(target, { x: target.x, y: target.y - 1000 });
    if (Math.abs(start.x - end.x) < 2) {
      const pts = [start, end];
      return {
        points: pts,
        pathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        labelPos: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      };
    }
    const midY = (start.y + end.y) / 2;
    const pts: Point[] = [
      start,
      { x: start.x, y: midY },
      { x: end.x, y: midY },
      end,
    ];
    return {
      points: pts,
      pathD: buildRoundedPolylinePath(pts, 8),
      labelPos: getPolylineMidpoint(pts),
    };
  } else {
    const start = getShapeAnchor(source, { x: source.x + 1000, y: source.y });
    const end = getShapeAnchor(target, { x: target.x - 1000, y: target.y });
    if (Math.abs(start.y - end.y) < 2) {
      const pts = [start, end];
      return {
        points: pts,
        pathD: `M ${start.x.toFixed(1)} ${start.y.toFixed(1)} L ${end.x.toFixed(1)} ${end.y.toFixed(1)}`,
        labelPos: { x: (start.x + end.x) / 2, y: (start.y + end.y) / 2 },
      };
    }
    const midX = (start.x + end.x) / 2;
    const pts: Point[] = [
      start,
      { x: midX, y: start.y },
      { x: midX, y: end.y },
      end,
    ];
    return {
      points: pts,
      pathD: buildRoundedPolylinePath(pts, 8),
      labelPos: getPolylineMidpoint(pts),
    };
  }
}

export function wrapFloatingTextLines(text: FloatingText): string[] {
  const raw = text.uppercase ? text.content.toUpperCase() : text.content;
  const paragraphs = raw.split(/\r?\n/);
  const padX = text.boxStyle === 'none' ? 8 : 16;
  const availWidth = Math.max(48, text.width - padX * 2);
  const avgCharRatio =
    text.fontFamily === 'Syne'
      ? 0.68
      : text.fontFamily === 'JetBrains Mono'
        ? 0.62
        : text.fontFamily === 'Caveat'
          ? 0.48
          : 0.56;
  const approxCharW = Math.max(6, text.fontSize * avgCharRatio * (text.bold ? 1.06 : 1));
  const maxChars = Math.max(4, Math.floor(availWidth / approxCharW));

  const lines: string[] = [];
  for (const para of paragraphs) {
    if (!para.trim()) {
      lines.push('');
      continue;
    }
    const words = para.split(/\s+/);
    let current = words[0] ?? '';
    for (let i = 1; i < words.length; i++) {
      const w = words[i];
      if (current.length + 1 + w.length <= maxChars) {
        current += ' ' + w;
      } else {
        lines.push(current);
        current = w;
      }
    }
    lines.push(current);
  }
  return lines.length > 0 ? lines : [''];
}

export function measureFloatingText(text: FloatingText): {
  lines: string[];
  width: number;
  height: number;
  lineHeight: number;
  padX: number;
  padY: number;
} {
  const lines = wrapFloatingTextLines(text);
  const lineHeight = Math.round(text.fontSize * 1.28);
  const padX = text.boxStyle === 'none' ? 8 : 16;
  const padY = text.boxStyle === 'none' ? 6 : 12;
  const height = Math.max(lineHeight + padY * 2, lines.length * lineHeight + padY * 2);
  return {
    lines,
    width: Math.max(80, text.width),
    height,
    lineHeight,
    padX,
    padY,
  };
}

export function computeDiagramLayout(params: {
  nodes: ParsedNode[];
  edges: ParsedEdge[];
  mode: DiagramMode;
  direction: LayoutDirection;
  routing: EdgeRouting;
  manualPositions?: Record<string, Point>;
  manualOffsets: Record<string, ManualOffset>;
  nodeSizes?: Record<string, NodeSizeOverride>;
  nodeStyles?: Record<string, NodeStyleOverride>;
  edgeStyles?: Record<string, EdgeStyleOverride>;
  groups?: GroupBox[];
  texts?: FloatingText[];
  images?: CanvasImage[];
  freeLines?: FreeLine[];
}): LayoutResult {
  const {
    nodes,
    edges,
    mode,
    direction,
    routing,
    manualPositions,
    manualOffsets,
    nodeSizes,
    nodeStyles,
    edgeStyles,
    groups = [],
    texts = [],
    images = [],
    freeLines = [],
  } = params;

  if (
    nodes.length === 0 &&
    groups.length === 0 &&
    texts.length === 0 &&
    images.length === 0 &&
    freeLines.length === 0
  ) {
    return {
      nodes: [],
      edges: [],
      bounds: { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 },
    };
  }

  let basePositions: Map<
    string,
    { x: number; y: number; width: number; height: number; hasCustomSize: boolean }
  >;
  let backEdgeIds = new Set<string>();

  if (mode === 'mindmap') {
    basePositions = layoutMindMapNodes(nodes, direction, nodeSizes, nodeStyles);
  } else {
    const res = layoutFlowchartNodes(nodes, edges, direction, nodeSizes, nodeStyles);
    basePositions = res.positions;
    backEdgeIds = res.backEdgeIds;
  }

  const layoutNodes: LayoutNode[] = nodes.map((n) => {
    const base = basePositions.get(n.id) ?? {
      x: 0,
      y: 0,
      width: 140,
      height: 52,
      hasCustomSize: false,
    };
    const locked = manualPositions?.[n.id];
    const anchorX = locked ? locked.x : base.x;
    const anchorY = locked ? locked.y : base.y;
    const offset = manualOffsets[n.id];
    const dx = offset?.dx ?? 0;
    const dy = offset?.dy ?? 0;
    const effectiveShape = nodeStyles?.[n.id]?.shape ?? n.shape;
    const lockedMoved = Boolean(
      locked && (Math.abs(locked.x - base.x) > 1 || Math.abs(locked.y - base.y) > 1)
    );
    return {
      ...n,
      shape: effectiveShape,
      autoX: anchorX,
      autoY: anchorY,
      x: anchorX + dx,
      y: anchorY + dy,
      width: base.width,
      height: base.height,
      hasManualOffset: Boolean(
        (offset && (offset.dx !== 0 || offset.dy !== 0)) || lockedMoved
      ),
      hasCustomSize: base.hasCustomSize,
    };
  });

  const nodeById = new Map<string, LayoutNode>();
  for (const ln of layoutNodes) nodeById.set(ln.id, ln);

  const layoutEdges: LayoutEdge[] = [];
  for (const e of edges) {
    const src = nodeById.get(e.source);
    const tgt = nodeById.get(e.target);
    if (!src || !tgt) continue;
    const isBack = backEdgeIds.has(e.id);
    const override = edgeStyles?.[e.id];
    const effectiveRouting: EdgeLineShape = override?.routing ?? routing;
    const route = computeEdgeRoute(
      src,
      tgt,
      effectiveRouting,
      direction,
      isBack,
      override?.waypoints
    );
    layoutEdges.push({
      ...e,
      points: route.points,
      pathD: route.pathD,
      labelPos: route.labelPos,
      isBackEdge: isBack,
    });
  }

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const g of groups) {
    minX = Math.min(minX, g.x);
    minY = Math.min(minY, g.y - 26);
    maxX = Math.max(maxX, g.x + g.width);
    maxY = Math.max(maxY, g.y + g.height);
  }

  for (const n of layoutNodes) {
    minX = Math.min(minX, n.x - n.width / 2);
    minY = Math.min(minY, n.y - n.height / 2);
    maxX = Math.max(maxX, n.x + n.width / 2);
    maxY = Math.max(maxY, n.y + n.height / 2);
  }

  for (const e of layoutEdges) {
    for (const p of e.points) {
      minX = Math.min(minX, p.x - 24);
      minY = Math.min(minY, p.y - 16);
      maxX = Math.max(maxX, p.x + 24);
      maxY = Math.max(maxY, p.y + 16);
    }
  }

  for (const fl of freeLines) {
    const resolved = computeFreeLineRoute(fl, nodeById, direction);
    for (const p of resolved.points) {
      minX = Math.min(minX, p.x - 24);
      minY = Math.min(minY, p.y - 16);
      maxX = Math.max(maxX, p.x + 24);
      maxY = Math.max(maxY, p.y + 16);
    }
  }

  for (const txt of texts) {
    const m = measureFloatingText(txt);
    const rotPad = txt.rotation !== 0 ? 24 : 8;
    minX = Math.min(minX, txt.x - rotPad);
    minY = Math.min(minY, txt.y - rotPad);
    maxX = Math.max(maxX, txt.x + m.width + rotPad);
    maxY = Math.max(maxY, txt.y + m.height + rotPad);
  }

  for (const img of images) {
    const rotPad = img.rotation !== 0 ? 28 : 8;
    minX = Math.min(minX, img.x - rotPad);
    minY = Math.min(minY, img.y - rotPad);
    maxX = Math.max(maxX, img.x + img.width + rotPad);
    maxY = Math.max(maxY, img.y + img.height + rotPad);
  }

  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 0;
    maxY = 0;
  }

  return {
    nodes: layoutNodes,
    edges: layoutEdges,
    bounds: {
      minX,
      minY,
      maxX,
      maxY,
      width: maxX - minX,
      height: maxY - minY,
    },
  };
}

/**
 * Computes updated manualOffsets to align or distribute 2+ selected nodes cleanly.
 */
export function computeAlignedOffsets(
  selectedNodes: LayoutNode[],
  action: AlignAction,
  currentOffsets: Record<string, ManualOffset>
): Record<string, ManualOffset> {
  if (selectedNodes.length < 2) return currentOffsets;
  const next: Record<string, ManualOffset> = { ...currentOffsets };

  const setCenter = (node: LayoutNode, targetX: number, targetY: number) => {
    next[node.id] = {
      dx: Math.round(targetX - node.autoX),
      dy: Math.round(targetY - node.autoY),
    };
  };

  if (action === 'left') {
    const minLeft = Math.min(...selectedNodes.map((n) => n.x - n.width / 2));
    selectedNodes.forEach((n) => setCenter(n, minLeft + n.width / 2, n.y));
  } else if (action === 'right') {
    const maxRight = Math.max(...selectedNodes.map((n) => n.x + n.width / 2));
    selectedNodes.forEach((n) => setCenter(n, maxRight - n.width / 2, n.y));
  } else if (action === 'center-h') {
    const minX = Math.min(...selectedNodes.map((n) => n.x - n.width / 2));
    const maxX = Math.max(...selectedNodes.map((n) => n.x + n.width / 2));
    const cx = (minX + maxX) / 2;
    selectedNodes.forEach((n) => setCenter(n, cx, n.y));
  } else if (action === 'top') {
    const minTop = Math.min(...selectedNodes.map((n) => n.y - n.height / 2));
    selectedNodes.forEach((n) => setCenter(n, n.x, minTop + n.height / 2));
  } else if (action === 'bottom') {
    const maxBot = Math.max(...selectedNodes.map((n) => n.y + n.height / 2));
    selectedNodes.forEach((n) => setCenter(n, n.x, maxBot - n.height / 2));
  } else if (action === 'middle-v') {
    const minY = Math.min(...selectedNodes.map((n) => n.y - n.height / 2));
    const maxY = Math.max(...selectedNodes.map((n) => n.y + n.height / 2));
    const cy = (minY + maxY) / 2;
    selectedNodes.forEach((n) => setCenter(n, n.x, cy));
  } else if (action === 'distribute-h' && selectedNodes.length >= 3) {
    const sorted = [...selectedNodes].sort((a, b) => a.x - b.x);
    const first = sorted[0].x;
    const last = sorted[sorted.length - 1].x;
    const step = (last - first) / (sorted.length - 1);
    sorted.forEach((n, idx) => setCenter(n, first + step * idx, n.y));
  } else if (action === 'distribute-v' && selectedNodes.length >= 3) {
    const sorted = [...selectedNodes].sort((a, b) => a.y - b.y);
    const first = sorted[0].y;
    const last = sorted[sorted.length - 1].y;
    const step = (last - first) / (sorted.length - 1);
    sorted.forEach((n, idx) => setCenter(n, n.x, first + step * idx));
  }

  return next;
}

/**
 * Returns IDs of all nodes whose center point lies inside a GroupBox's bounds.
 */
export function getNodeIdsInsideGroup(
  nodes: LayoutNode[],
  group: GroupBox
): string[] {
  return nodes
    .filter(
      (n) =>
        n.x >= group.x &&
        n.x <= group.x + group.width &&
        n.y >= group.y &&
        n.y <= group.y + group.height
    )
    .map((n) => n.id);
}
