import {
  ArrowMode,
  EdgePattern,
  EdgeStyleOverride,
  FloatingText,
  FlowInkProject,
  GroupBox,
  GroupTint,
  LayoutDirection,
  NodeShape,
  NodeStyleOverride,
  TextAlign,
  TextBoxStyle,
  TextFontFamily,
} from '../types/diagram';
import {
  formatConnector,
  formatNodeToken,
  inferShapeFromPlainLabel,
  normalizeNodeId,
  parseFlowchart,
} from './parser';
import { computeDiagramLayout } from './layout';
import { ALL_VALID_SHAPES, isCoreSyntaxShape } from '../data/shapes';

export const VALID_SHAPES: readonly NodeShape[] = ALL_VALID_SHAPES;

export const VALID_PATTERNS: readonly EdgePattern[] = [
  'solid',
  'dashed',
  'dotted',
  'thick',
];

export const VALID_ARROW_MODES: readonly ArrowMode[] = ['end', 'both', 'none'];

export const VALID_FONTS: readonly TextFontFamily[] = [
  'Plus Jakarta Sans',
  'Syne',
  'JetBrains Mono',
  'Playfair Display',
  'Caveat',
  'Fredoka',
];

const VALID_SHAPE_SET = new Set<string>(VALID_SHAPES);
const VALID_PATTERN_SET = new Set<string>(VALID_PATTERNS);
const VALID_ARROW_SET = new Set<string>(VALID_ARROW_MODES);
const VALID_FONT_SET = new Set<string>(VALID_FONTS);

export function buildFlowInkAiPrompt(topic?: string): string {
  const cleanTopic = topic?.trim();
  const topicInstruction = cleanTopic
    ? `Create a clear, well-structured FlowInk flowchart about: "${cleanTopic}".`
    : 'Create a clear, well-structured FlowInk flowchart about: [DESCRIBE YOUR TOPIC HERE].';

  return `${topicInstruction}

Output ONLY a single valid JSON object (no explanations, no extra prose) that follows this exact FlowInk schema:
{
  "format": "flowink-v1",
  "direction": "TB",
  "nodes": [
    { "id": "n1", "label": "Start", "shape": "terminator", "fill": "#C6F662", "stroke": "#111111", "textColor": "#111111" },
    { "id": "n2", "label": "Process Data", "shape": "process", "fill": "#FFFDF7", "stroke": "#111111", "textColor": "#111111" }
  ],
  "edges": [
    { "from": "n1", "to": "n2", "label": "Next", "style": "solid", "arrow": "end" }
  ],
  "groups": [
    { "id": "g1", "label": "Backend", "nodeIds": ["n2"], "color": "#B6A1FF" }
  ],
  "texts": [
    { "id": "t1", "content": "Flowchart Title", "x": 100, "y": 20, "fontSize": 28, "fontFamily": "Syne", "color": "#111111", "bold": true }
  ]
}

Allowed values:
- direction: "TB" (top to bottom) or "LR" (left to right)
- shape: "process", "terminator", "decision", "io", "database", "subroutine", "preparation", "connector"
- style: "solid", "dashed", "dotted", "thick"
- arrow: "end", "both", "none"
- fontFamily: "Plus Jakarta Sans", "Syne", "JetBrains Mono", "Playfair Display", "Caveat", "Fredoka"

Rules:
1. Every node must have a unique "id" and concise "label".
2. Every edge "from" and "to" must reference existing node IDs.
3. Optional "groups" wrap listed "nodeIds" in labeled dashed boxes.
4. Optional "texts" place titles or notes anywhere on the canvas.
5. Return ONLY valid JSON.`;
}

export const SAMPLE_FLOWINK_JSON = JSON.stringify(
  {
    format: 'flowink-v1',
    direction: 'TB',
    nodes: [
      {
        id: 'n1',
        label: 'Order Placed',
        shape: 'terminator',
        fill: '#C6F662',
        stroke: '#111111',
        textColor: '#111111',
      },
      {
        id: 'n2',
        label: 'Validate Cart',
        shape: 'io',
        fill: '#A5E3FF',
        stroke: '#111111',
        textColor: '#111111',
      },
      {
        id: 'n3',
        label: 'Payment OK?',
        shape: 'decision',
        fill: '#FFD17A',
        stroke: '#111111',
        textColor: '#111111',
      },
      {
        id: 'n4',
        label: 'Orders DB',
        shape: 'database',
        fill: '#B6A1FF',
        stroke: '#111111',
        textColor: '#111111',
      },
      {
        id: 'n5',
        label: 'Retry Payment',
        shape: 'process',
        fill: '#FFFFFF',
        stroke: '#111111',
        textColor: '#111111',
      },
      {
        id: 'n6',
        label: 'Send Receipt',
        shape: 'terminator',
        fill: '#C6F662',
        stroke: '#111111',
        textColor: '#111111',
      },
    ],
    edges: [
      { from: 'n1', to: 'n2', style: 'solid', arrow: 'end' },
      { from: 'n2', to: 'n3', style: 'solid', arrow: 'end' },
      { from: 'n3', to: 'n4', label: 'Paid', style: 'solid', arrow: 'end' },
      { from: 'n3', to: 'n5', label: 'Declined', style: 'dashed', arrow: 'end' },
      { from: 'n5', to: 'n3', style: 'solid', arrow: 'end' },
      { from: 'n4', to: 'n6', style: 'thick', arrow: 'end' },
    ],
    groups: [
      {
        id: 'g1',
        label: 'Payment Service',
        nodeIds: ['n3', 'n4', 'n5'],
        color: '#B6A1FF',
      },
    ],
    texts: [
      {
        id: 't1',
        content: 'Checkout Pipeline',
        x: -180,
        y: -112,
        width: 360,
        fontSize: 24,
        fontFamily: 'Syne',
        color: '#111111',
        bold: true,
        align: 'center',
        boxStyle: 'badge',
        boxFill: '#C6F662',
      },
    ],
  },
  null,
  2
);

function sanitizeHexColor(val: unknown): string | undefined {
  if (typeof val !== 'string') return undefined;
  const trimmed = val.trim();
  if (/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/.test(trimmed)) {
    return trimmed;
  }
  return undefined;
}

function mapColorToGroupTint(colorInput: unknown): GroupTint {
  if (typeof colorInput !== 'string') return 'lavender';
  const low = colorInput.trim().toLowerCase();
  if (
    low === 'lime' ||
    low === 'apricot' ||
    low === 'lavender' ||
    low === 'sky' ||
    low === 'coral' ||
    low === 'neutral'
  ) {
    return low;
  }
  if (!low.startsWith('#')) return 'lavender';
  const hex = low.slice(1);
  const full =
    hex.length === 3
      ? hex
          .split('')
          .map((c) => c + c)
          .join('')
      : hex;
  if (full.length !== 6) return 'lavender';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return 'lavender';

  const candidates: Array<{ tint: GroupTint; r: number; g: number; b: number }> = [
    { tint: 'lime', r: 198, g: 246, b: 98 },
    { tint: 'apricot', r: 255, g: 209, b: 122 },
    { tint: 'lavender', r: 182, g: 161, b: 255 },
    { tint: 'sky', r: 165, g: 227, b: 255 },
    { tint: 'coral', r: 255, g: 122, b: 89 },
    { tint: 'neutral', r: 245, g: 243, b: 238 },
  ];

  let best: GroupTint = 'lavender';
  let bestDist = Infinity;
  for (const c of candidates) {
    const d = (r - c.r) ** 2 + (g - c.g) ** 2 + (b - c.b) ** 2;
    if (d < bestDist) {
      bestDist = d;
      best = c.tint;
    }
  }
  return best;
}

/**
 * Extracts the outermost JSON object block from arbitrary text (handles Markdown fences and AI chatter).
 */
export function extractJsonObject(rawText: string): string | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  // Prefer fenced ```json ... ``` block if present
  const fenceMatch = trimmed.match(/```(?:json|JSON)?\s*\r?\n([\s\S]*?)```/);
  const candidate = fenceMatch ? fenceMatch[1].trim() : trimmed;

  const firstBrace = candidate.indexOf('{');
  if (firstBrace === -1) return null;

  let depth = 0;
  let inString = false;
  let escaped = false;

  for (let i = firstBrace; i < candidate.length; i++) {
    const ch = candidate[i];
    if (inString) {
      if (escaped) {
        escaped = false;
      } else if (ch === '\\') {
        escaped = true;
      } else if (ch === '"') {
        inString = false;
      }
      continue;
    }

    if (ch === '"') {
      inString = true;
    } else if (ch === '{') {
      depth++;
    } else if (ch === '}') {
      depth--;
      if (depth === 0) {
        return candidate.slice(firstBrace, i + 1);
      }
    }
  }

  return null;
}

/**
 * Heuristic detector for auto-importing JSON pasted directly into the editor.
 */
export function looksLikeJsonPaste(rawText: string): boolean {
  const trimmed = rawText.trim();
  if (!trimmed) return false;
  if (/```json/i.test(trimmed)) return true;
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return /"(?:format|nodes|edges|texts|code)"\s*:/.test(trimmed);
  }
  // Conversational AI output containing a FlowInk JSON object
  if (/"format"\s*:\s*"flowink-v1"/i.test(trimmed)) return true;
  if (/"nodes"\s*:\s*\[/.test(trimmed) && /\{[\s\S]*\}/.test(trimmed)) return true;
  return false;
}

function stripTrailingCommas(jsonStr: string): string {
  return jsonStr.replace(/,\s*([}\]])/g, '$1');
}

function sanitizeFontFamily(val: unknown): TextFontFamily {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (VALID_FONT_SET.has(trimmed)) return trimmed as TextFontFamily;
    const lower = trimmed.toLowerCase();
    for (const f of VALID_FONTS) {
      if (f.toLowerCase() === lower || f.toLowerCase().includes(lower)) {
        return f;
      }
    }
  }
  return 'Plus Jakarta Sans';
}

export function sanitizeFloatingText(raw: Record<string, unknown>, idx: number): FloatingText {
  const contentRaw =
    typeof raw.content === 'string'
      ? raw.content
      : typeof raw.text === 'string'
        ? raw.text
        : 'Text';
  const content = contentRaw.trim() || 'Text';
  const fontSize =
    typeof raw.fontSize === 'number' && Number.isFinite(raw.fontSize)
      ? Math.min(72, Math.max(12, Math.round(raw.fontSize)))
      : 22;
  const x = typeof raw.x === 'number' && Number.isFinite(raw.x) ? Math.round(raw.x) : 80;
  const y = typeof raw.y === 'number' && Number.isFinite(raw.y) ? Math.round(raw.y) : 20 + idx * 48;
  const width =
    typeof raw.width === 'number' && Number.isFinite(raw.width)
      ? Math.min(800, Math.max(100, Math.round(raw.width)))
      : Math.min(480, Math.max(180, Math.round(content.length * fontSize * 0.62 + 36)));

  const alignRaw = raw.align;
  const align: TextAlign =
    alignRaw === 'center' || alignRaw === 'right' ? alignRaw : 'left';

  const boxStyleRaw = raw.boxStyle;
  const boxStyle: TextBoxStyle =
    boxStyleRaw === 'highlight' || boxStyleRaw === 'badge' ? boxStyleRaw : 'none';

  const rotation =
    typeof raw.rotation === 'number' && Number.isFinite(raw.rotation)
      ? Math.min(45, Math.max(-45, Math.round(raw.rotation)))
      : 0;

  const opacity =
    typeof raw.opacity === 'number' && Number.isFinite(raw.opacity)
      ? Math.min(1, Math.max(0.2, Number(raw.opacity)))
      : 1;

  return {
    id:
      typeof raw.id === 'string' && raw.id.trim()
        ? raw.id.trim()
        : `txt-${Date.now().toString(36)}-${idx}`,
    content,
    x,
    y,
    width,
    fontSize,
    fontFamily: sanitizeFontFamily(raw.fontFamily),
    color: sanitizeHexColor(raw.color) ?? '#111111',
    bold: raw.bold !== undefined ? Boolean(raw.bold) : fontSize >= 24,
    italic: Boolean(raw.italic),
    underline: Boolean(raw.underline),
    uppercase: Boolean(raw.uppercase),
    align,
    boxStyle,
    boxFill: sanitizeHexColor(raw.boxFill) ?? '#FFD17A',
    rotation,
    opacity,
  };
}

export type JsonImportResult =
  | {
      ok: true;
      project: FlowInkProject;
      stats: { nodes: number; edges: number; groups: number; texts: number };
    }
  | {
      ok: false;
      error: string;
    };

/**
 * Parses and sanitizes FlowInk AI JSON (flowink-v1) or saved FlowInk project JSON
 * without crashing on partial, fenced, or slightly messy JSON.
 */
export function importFlowInkJson(
  rawText: string,
  baseProject: FlowInkProject
): JsonImportResult {
  const jsonBlock = extractJsonObject(rawText);
  if (!jsonBlock) {
    return {
      ok: false,
      error: 'No valid JSON object ({ ... }) was found in the pasted text.',
    };
  }

  let parsed: Record<string, unknown>;
  try {
    parsed = JSON.parse(jsonBlock);
  } catch {
    try {
      parsed = JSON.parse(stripTrailingCommas(jsonBlock));
    } catch (err) {
      return {
        ok: false,
        error:
          err instanceof Error
            ? `Malformed JSON: ${err.message}`
            : 'Could not parse JSON. Check for missing quotes or brackets.',
      };
    }
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'JSON root must be an object containing "nodes", "edges", or "code".',
    };
  }

  // Case A: Full FlowInk Project Backup JSON (has "code" string and no "nodes" array)
  if (typeof parsed.code === 'string' && !Array.isArray(parsed.nodes)) {
    const mode = parsed.mode === 'mindmap' ? 'mindmap' : 'flowchart';
    const direction: LayoutDirection = parsed.direction === 'LR' ? 'LR' : 'TB';
    const routing =
      parsed.routing === 'curved' || parsed.routing === 'straight'
        ? parsed.routing
        : 'orthogonal';
    const texts = Array.isArray(parsed.texts)
      ? parsed.texts
          .filter((t): t is Record<string, unknown> => Boolean(t && typeof t === 'object'))
          .map((t, idx) => sanitizeFloatingText(t, idx))
      : [];
    const groups = Array.isArray(parsed.groups) ? (parsed.groups as GroupBox[]) : [];
    const project: FlowInkProject = {
      ...baseProject,
      version: 1,
      mode,
      code: parsed.code,
      direction,
      routing,
      manualOffsets:
        parsed.manualOffsets && typeof parsed.manualOffsets === 'object'
          ? (parsed.manualOffsets as FlowInkProject['manualOffsets'])
          : {},
      nodeSizes:
        parsed.nodeSizes && typeof parsed.nodeSizes === 'object'
          ? (parsed.nodeSizes as FlowInkProject['nodeSizes'])
          : {},
      nodeStyles:
        parsed.nodeStyles && typeof parsed.nodeStyles === 'object'
          ? (parsed.nodeStyles as FlowInkProject['nodeStyles'])
          : {},
      edgeStyles:
        parsed.edgeStyles && typeof parsed.edgeStyles === 'object'
          ? (parsed.edgeStyles as FlowInkProject['edgeStyles'])
          : {},
      groups,
      texts,
      images: Array.isArray(parsed.images)
        ? (parsed.images as FlowInkProject['images'])
        : [],
    };
    const p = parseFlowchart(project.code);
    return {
      ok: true,
      project,
      stats: {
        nodes: p.nodes.length,
        edges: p.edges.length,
        groups: groups.length,
        texts: texts.length,
      },
    };
  }

  // Case B: FlowInk AI JSON Schema (flowink-v1)
  const rawNodes = Array.isArray(parsed.nodes) ? parsed.nodes : [];
  const rawEdges = Array.isArray(parsed.edges) ? parsed.edges : [];
  const rawGroups = Array.isArray(parsed.groups) ? parsed.groups : [];
  const rawTexts = Array.isArray(parsed.texts) ? parsed.texts : [];

  if (rawNodes.length === 0 && rawTexts.length === 0 && rawGroups.length === 0) {
    return {
      ok: false,
      error: 'JSON does not contain any "nodes", "groups", or "texts" to import.',
    };
  }

  const direction: LayoutDirection =
    typeof parsed.direction === 'string' && parsed.direction.toUpperCase() === 'LR'
      ? 'LR'
      : 'TB';

  // Build sanitized node map with unique labels so two-way syntax stays 1-to-1
  const usedNormIds = new Set<string>();
  const jsonIdToNode = new Map<
    string,
    { normId: string; label: string; shape: NodeShape }
  >();
  const nodeStyles: Record<string, NodeStyleOverride> = {};
  const orderedNodes: Array<{
    jsonId: string;
    normId: string;
    label: string;
    shape: NodeShape;
  }> = [];

  for (let i = 0; i < rawNodes.length; i++) {
    const item = rawNodes[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const rawId =
      typeof obj.id === 'string' && obj.id.trim() ? obj.id.trim() : `n${i + 1}`;
    const baseLabel =
      typeof obj.label === 'string' && obj.label.trim()
        ? obj.label.trim().replace(/[\r\n]+/g, ' ')
        : rawId;

    // Ensure unique normalized ID
    let uniqueLabel = baseLabel;
    let normId = normalizeNodeId(uniqueLabel);
    let suffix = 2;
    while (usedNormIds.has(normId)) {
      uniqueLabel = `${baseLabel} ${suffix}`;
      normId = normalizeNodeId(uniqueLabel);
      suffix++;
    }
    usedNormIds.add(normId);

    const rawShape =
      typeof obj.shape === 'string' ? obj.shape.trim().toLowerCase() : '';
    const shape: NodeShape = VALID_SHAPE_SET.has(rawShape)
      ? (rawShape as NodeShape)
      : inferShapeFromPlainLabel(uniqueLabel);

    const entry = { jsonId: rawId, normId, label: uniqueLabel, shape };
    jsonIdToNode.set(rawId, entry);
    orderedNodes.push(entry);

    const fill = sanitizeHexColor(obj.fill);
    const stroke = sanitizeHexColor(obj.stroke);
    const textColor = sanitizeHexColor(obj.textColor);
    const strokeWidth =
      typeof obj.strokeWidth === 'number' &&
      obj.strokeWidth >= 1 &&
      obj.strokeWidth <= 6
        ? obj.strokeWidth
        : undefined;

    const extendedShapeOverride = !isCoreSyntaxShape(shape) ? shape : undefined;
    if (
      fill ||
      stroke ||
      textColor ||
      strokeWidth !== undefined ||
      extendedShapeOverride
    ) {
      nodeStyles[normId] = {
        fill,
        stroke,
        textColor,
        strokeWidth,
        ...(extendedShapeOverride ? { shape: extendedShapeOverride } : {}),
      };
    }
  }

  // Emit clean Flowchart syntax lines from edges + any standalone nodes
  const codeLines: string[] = [];
  const referencedInEdges = new Set<string>();
  const edgeStyleOverridesByIndex: Array<{
    lineNum: number;
    override: EdgeStyleOverride;
  }> = [];

  for (const item of rawEdges) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const fromKey =
      typeof obj.from === 'string'
        ? obj.from.trim()
        : typeof obj.source === 'string'
          ? obj.source.trim()
          : '';
    const toKey =
      typeof obj.to === 'string'
        ? obj.to.trim()
        : typeof obj.target === 'string'
          ? obj.target.trim()
          : '';
    if (!fromKey || !toKey) continue;

    // Auto-create implicit node if edge references an ID missing from nodes[]
    const ensureNode = (key: string) => {
      const existing = jsonIdToNode.get(key);
      if (existing) return existing;
      let uniqueLabel = key;
      let normId = normalizeNodeId(uniqueLabel);
      let suffix = 2;
      while (usedNormIds.has(normId)) {
        uniqueLabel = `${key} ${suffix}`;
        normId = normalizeNodeId(uniqueLabel);
        suffix++;
      }
      usedNormIds.add(normId);
      const shape = inferShapeFromPlainLabel(uniqueLabel);
      const created = { jsonId: key, normId, label: uniqueLabel, shape };
      jsonIdToNode.set(key, created);
      orderedNodes.push(created);
      return created;
    };

    const src = ensureNode(fromKey);
    const tgt = ensureNode(toKey);
    referencedInEdges.add(src.normId);
    referencedInEdges.add(tgt.normId);

    const rawStyle =
      typeof obj.style === 'string'
        ? obj.style.trim().toLowerCase()
        : typeof obj.pattern === 'string'
          ? obj.pattern.trim().toLowerCase()
          : 'solid';
    const pattern: EdgePattern = VALID_PATTERN_SET.has(rawStyle)
      ? (rawStyle as EdgePattern)
      : 'solid';

    const rawArrow =
      typeof obj.arrow === 'string'
        ? obj.arrow.trim().toLowerCase()
        : typeof obj.arrowMode === 'string'
          ? obj.arrowMode.trim().toLowerCase()
          : 'end';
    const arrowMode: ArrowMode = VALID_ARROW_SET.has(rawArrow)
      ? (rawArrow as ArrowMode)
      : 'end';

    const label =
      typeof obj.label === 'string' && obj.label.trim()
        ? obj.label.trim().replace(/[\r\n]+/g, ' ')
        : undefined;

    const srcTok = formatNodeToken(src.label, src.shape);
    const tgtTok = formatNodeToken(tgt.label, tgt.shape);
    const connTok = formatConnector(pattern, arrowMode, label);
    codeLines.push(`${srcTok} ${connTok} ${tgtTok}`);

    const stroke = sanitizeHexColor(obj.stroke ?? obj.color);
    if (stroke) {
      edgeStyleOverridesByIndex.push({
        lineNum: codeLines.length,
        override: { stroke },
      });
    }
  }

  // Append any isolated nodes that were not part of an edge
  for (const n of orderedNodes) {
    if (!referencedInEdges.has(n.normId)) {
      codeLines.push(formatNodeToken(n.label, n.shape));
    }
  }

  const code = codeLines.join('\n');
  const parsedFlow = parseFlowchart(code);

  // Map edge stroke overrides to parsed edge IDs
  const edgeStyles: Record<string, EdgeStyleOverride> = {};
  for (const item of edgeStyleOverridesByIndex) {
    const match = parsedFlow.edges.find((e) => e.line === item.lineNum);
    if (match) {
      edgeStyles[match.id] = item.override;
    }
  }

  // Pre-compute auto layout so groups referencing nodeIds wrap their member nodes cleanly
  const previewLayout = computeDiagramLayout({
    nodes: parsedFlow.nodes,
    edges: parsedFlow.edges,
    mode: 'flowchart',
    direction,
    routing: 'orthogonal',
    manualOffsets: {},
  });

  const groups: GroupBox[] = [];
  for (let i = 0; i < rawGroups.length; i++) {
    const item = rawGroups[i];
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    const label =
      typeof obj.label === 'string' && obj.label.trim()
        ? obj.label.trim()
        : `Group ${i + 1}`;
    const tint = mapColorToGroupTint(obj.tint ?? obj.color);
    const id =
      typeof obj.id === 'string' && obj.id.trim()
        ? obj.id.trim()
        : `grp-${Date.now().toString(36)}-${i}`;

    const memberIds = Array.isArray(obj.nodeIds)
      ? obj.nodeIds
          .map((nid) => {
            if (typeof nid !== 'string') return null;
            const mapped = jsonIdToNode.get(nid.trim());
            return mapped ? mapped.normId : normalizeNodeId(nid);
          })
          .filter((v): v is string => Boolean(v))
      : [];

    const memberLayoutNodes = previewLayout.nodes.filter((n) =>
      memberIds.includes(n.id)
    );

    if (memberLayoutNodes.length > 0) {
      const padX = 36;
      const padTop = 36;
      const padBot = 28;
      const minX = Math.min(...memberLayoutNodes.map((n) => n.x - n.width / 2)) - padX;
      const minY = Math.min(...memberLayoutNodes.map((n) => n.y - n.height / 2)) - padTop;
      const maxX = Math.max(...memberLayoutNodes.map((n) => n.x + n.width / 2)) + padX;
      const maxY = Math.max(...memberLayoutNodes.map((n) => n.y + n.height / 2)) + padBot;
      groups.push({
        id,
        label,
        x: Math.round(minX),
        y: Math.round(minY),
        width: Math.max(200, Math.round(maxX - minX)),
        height: Math.max(130, Math.round(maxY - minY)),
        tint,
      });
    } else {
      const gx = typeof obj.x === 'number' && Number.isFinite(obj.x) ? Math.round(obj.x) : -140;
      const gy = typeof obj.y === 'number' && Number.isFinite(obj.y) ? Math.round(obj.y) : -80 + i * 40;
      const gw =
        typeof obj.width === 'number' && Number.isFinite(obj.width)
          ? Math.max(180, Math.round(obj.width))
          : 320;
      const gh =
        typeof obj.height === 'number' && Number.isFinite(obj.height)
          ? Math.max(120, Math.round(obj.height))
          : 220;
      groups.push({ id, label, x: gx, y: gy, width: gw, height: gh, tint });
    }
  }

  // Sanitize free-floating texts
  const texts: FloatingText[] = [];
  for (let i = 0; i < rawTexts.length; i++) {
    const item = rawTexts[i];
    if (!item || typeof item !== 'object') continue;
    texts.push(sanitizeFloatingText(item as Record<string, unknown>, i));
  }

  const nextProject: FlowInkProject = {
    ...baseProject,
    version: 1,
    mode: 'flowchart',
    code,
    direction,
    routing: 'orthogonal',
    manualOffsets: {},
    nodeSizes: {},
    nodeStyles,
    edgeStyles,
    groups,
    texts,
    images: [],
  };

  return {
    ok: true,
    project: nextProject,
    stats: {
      nodes: parsedFlow.nodes.length,
      edges: parsedFlow.edges.length,
      groups: groups.length,
      texts: texts.length,
    },
  };
}
