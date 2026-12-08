import {
  ArrowMode,
  DiagramMode,
  EdgePattern,
  LayoutDirection,
  NodeShape,
  ParsedEdge,
  ParsedNode,
  ParseError,
  ParseResult,
} from '../types/diagram';
import { NODE_SHAPE_META } from '../data/templates';

export function normalizeNodeId(label: string): string {
  const cleaned = label
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return cleaned || 'node';
}

export function formatNodeToken(label: string, shape: NodeShape): string {
  const meta = NODE_SHAPE_META.find((m) => m.shape === shape) ?? NODE_SHAPE_META[0];
  return `${meta.open}${label.trim()}${meta.close}`;
}

export function formatConnector(
  pattern: EdgePattern,
  arrowMode: ArrowMode,
  label?: string
): string {
  const trimmed = label?.trim();
  if (trimmed) {
    if (arrowMode === 'both') {
      return `<-- ${trimmed} -->`;
    }
    if (arrowMode === 'none') {
      if (pattern === 'dotted') return `.. ${trimmed} ...`;
      if (pattern === 'dashed') return `-. ${trimmed} .-`;
      if (pattern === 'thick') return `== ${trimmed} ==`;
      return `--- ${trimmed} ---`;
    }
    if (pattern === 'dashed') return `-. ${trimmed} .->`;
    if (pattern === 'dotted') return `.. ${trimmed} .->`;
    if (pattern === 'thick') return `== ${trimmed} ==>`;
    return `-- ${trimmed} -->`;
  }

  if (arrowMode === 'both') {
    return '<->';
  }
  if (arrowMode === 'none') {
    if (pattern === 'dotted') return '...';
    if (pattern === 'dashed') return '-.-';
    if (pattern === 'thick') return '===';
    return '---';
  }
  if (pattern === 'dashed') return '-.->';
  if (pattern === 'dotted') return '..->';
  if (pattern === 'thick') return '==>';
  return '->';
}

/**
 * Strips surrounding Markdown code fences (e.g. ```mermaid ... ``` or ``` ... ```).
 */
export function stripMarkdownFences(raw: string): string {
  const trimmed = raw.trim();
  const fenceMatch = trimmed.match(/^```(?:[a-zA-Z0-9_-]+)?\s*\r?\n([\s\S]*?)\r?\n```$/);
  if (fenceMatch) {
    return fenceMatch[1];
  }
  // Also strip leading/trailing fence lines if user pasted partial whitespace around fences
  const lines = raw.split(/\r?\n/);
  let start = 0;
  let end = lines.length;
  while (start < end && lines[start].trim() === '') start++;
  while (end > start && lines[end - 1].trim() === '') end--;
  if (start < end && /^```/.test(lines[start].trim())) {
    start++;
  }
  if (end > start && /^```\s*$/.test(lines[end - 1].trim())) {
    end--;
  }
  return lines.slice(start, end).join('\n');
}

const MERMAID_HEADER_RE = /^(?:flowchart|graph)\s+(TD|TB|LR|RL|BT)\b/i;
const MERMAID_ID_SHAPE_RE =
  /^([A-Za-z_][A-Za-z0-9_-]*)\s*(\(\[[\s\S]+?\]\)|\[\([\s\S]+?\)\]|\[\[[\s\S]+?\]\]|\[\/[\s\S]+?\/\]|\{\{[\s\S]+?\}\}|\(\([\s\S]+?\)\)|\{[\s\S]+?\}|\[[\s\S]+?\]|\([\s\S]+?\))$/;

export function isMermaidSyntax(raw: string): boolean {
  const cleaned = stripMarkdownFences(raw);
  const lines = cleaned.split(/\r?\n/).map((l) => l.trim());
  for (const line of lines) {
    if (!line || line.startsWith('%%')) continue;
    if (MERMAID_HEADER_RE.test(line)) return true;
    if (/-->\|[^|]+\|/.test(line) || /-\.->\|[^|]+\|/.test(line) || /==>\|[^|]+\|/.test(line)) {
      return true;
    }
    // Check Mermaid ID+bracket like A[Start] --> B{Check}
    if (/[A-Za-z_][A-Za-z0-9_-]*\s*[\[\{\(][^\]\}\)]+[\]\}\)]\s*(?:-->|->|-\.->|==>|---|<-->)/.test(line)) {
      return true;
    }
  }
  return false;
}

/**
 * Converts standard Mermaid flowchart syntax into clean FlowInk syntax.
 */
export function convertMermaidToFlowInk(raw: string): {
  code: string;
  converted: boolean;
  direction?: LayoutDirection;
} {
  const unfenced = stripMarkdownFences(raw);
  if (!isMermaidSyntax(unfenced)) {
    return { code: unfenced, converted: unfenced !== raw };
  }

  let detectedDirection: LayoutDirection | undefined;
  const idToToken = new Map<string, string>();
  const rawLines = unfenced.split(/\r?\n/);

  // Normalize Mermaid round node A(Label) -> ([Label]) and strip quotes inside labels
  const normalizeMermaidShapeToken = (shapeExpr: string): string => {
    const s = shapeExpr.trim();
    // Single-paren rounded rect in Mermaid: (Label) -> ([Label])
    if (
      s.startsWith('(') &&
      s.endsWith(')') &&
      !s.startsWith('([') &&
      !s.startsWith('((')
    ) {
      const inner = s.slice(1, -1).trim().replace(/^["']|["']$/g, '');
      return `([${inner}])`;
    }
    // Strip optional quotes inside FlowInk-compatible delimiters
    for (const d of SHAPE_DELIMITERS) {
      if (s.startsWith(d.open) && s.endsWith(d.close)) {
        const inner = s
          .slice(d.open.length, s.length - d.close.length)
          .trim()
          .replace(/^["']|["']$/g, '');
        return `${d.open}${inner}${d.close}`;
      }
    }
    return s;
  };

  // First pass: collect Mermaid node ID definitions across all statements
  const statements: string[] = [];
  for (const rawLine of rawLines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('%%')) continue;
    const headerMatch = trimmed.match(MERMAID_HEADER_RE);
    if (headerMatch) {
      const dir = headerMatch[1].toUpperCase();
      detectedDirection = dir === 'LR' || dir === 'RL' ? 'LR' : 'TB';
      continue;
    }
    if (
      /^(?:subgraph\b|end\b|style\b|classDef\b|class\b|click\b|linkStyle\b|direction\b)/i.test(
        trimmed
      )
    ) {
      continue;
    }
    // Support semicolon-separated Mermaid statements
    for (const part of trimmed.split(';')) {
      const st = part.trim();
      if (st) statements.push(st);
    }
  }

  // Convert Mermaid pipe-labeled arrows (-->|Yes|, -.->|Async|, ==>|Fast|, ---|Link|)
  const convertMermaidArrows = (line: string): string => {
    return line
      .replace(/-\.->\|([^|]+)\|/g, (_, lbl: string) => ` -. ${lbl.trim()} .-> `)
      .replace(/==>\|([^|]+)\|/g, (_, lbl: string) => ` == ${lbl.trim()} ==> `)
      .replace(/<-->\|([^|]+)\|/g, (_, lbl: string) => ` <-- ${lbl.trim()} --> `)
      .replace(/--->\|([^|]+)\|/g, (_, lbl: string) => ` -- ${lbl.trim()} --> `)
      .replace(/-->\|([^|]+)\|/g, (_, lbl: string) => ` -- ${lbl.trim()} --> `)
      .replace(/->\|([^|]+)\|/g, (_, lbl: string) => ` -- ${lbl.trim()} --> `)
      .replace(/---\|([^|]+)\|/g, (_, lbl: string) => ` --- ${lbl.trim()} --- `)
      .replace(/--\s+([^->\n]+?)\s+-->/g, (_, lbl: string) => ` -- ${lbl.trim()} --> `);
  };

  const prepped = statements.map(convertMermaidArrows);

  // Extract ID -> token definitions from every segment
  for (const stmt of prepped) {
    const { segments } = splitLineByConnectors(stmt);
    for (const seg of segments) {
      const s = seg.trim();
      const m = s.match(MERMAID_ID_SHAPE_RE);
      if (m) {
        const id = m[1];
        const norm = normalizeMermaidShapeToken(m[2]);
        idToToken.set(id, norm);
      }
    }
  }

  // Second pass: emit clean FlowInk lines replacing Mermaid IDs with their shaped labels
  const outLines: string[] = [];
  for (const stmt of prepped) {
    const { segments, rawConnectors } = splitLineByConnectors(stmt);
    const mapped = segments.map((seg) => {
      const s = seg.trim();
      const m = s.match(MERMAID_ID_SHAPE_RE);
      if (m) {
        return normalizeMermaidShapeToken(m[2]);
      }
      if (idToToken.has(s)) {
        return idToToken.get(s)!;
      }
      return s;
    });

    if (rawConnectors.length === 0) {
      if (mapped[0]) outLines.push(mapped[0]);
      continue;
    }

    let lineOut = mapped[0];
    for (let i = 0; i < rawConnectors.length; i++) {
      const c = rawConnectors[i].trim() === '-->' ? '->' : rawConnectors[i].trim();
      lineOut += ` ${c} ${mapped[i + 1]}`;
    }
    outLines.push(lineOut);
  }

  return {
    code: outLines.join('\n'),
    converted: true,
    direction: detectedDirection,
  };
}

/**
 * Infers an ISO flowchart shape automatically when a user writes plain text without brackets.
 */
export function inferShapeFromPlainLabel(label: string): NodeShape {
  const trimmed = label.trim();
  if (trimmed.endsWith('?')) {
    return 'decision';
  }
  if (
    /^(start|end|begin|finish|done|stop|mulai|selesai|awal|akhir|tamat|exit)$/i.test(
      trimmed
    )
  ) {
    return 'terminator';
  }
  if (/\b(database|db|sql|postgres|mysql|mongo|storage|redis)\b/i.test(trimmed)) {
    return 'database';
  }
  return 'process';
}

interface ParsedToken {
  label: string;
  shape: NodeShape;
  explicitShape: boolean;
}

const SHAPE_DELIMITERS: Array<{ open: string; close: string; shape: NodeShape }> = [
  { open: '([', close: '])', shape: 'terminator' },
  { open: '[(', close: ')]', shape: 'database' },
  { open: '[[', close: ']]', shape: 'subroutine' },
  { open: '[/', close: '/]', shape: 'io' },
  { open: '{{', close: '}}', shape: 'preparation' },
  { open: '((', close: '))', shape: 'connector' },
  { open: '{', close: '}', shape: 'decision' },
  { open: '[', close: ']', shape: 'process' },
];

export function parseNodeToken(
  raw: string
): { token?: ParsedToken; error?: string } {
  const s = raw.trim();
  if (!s) {
    return { error: 'Missing node name.' };
  }

  for (const delim of SHAPE_DELIMITERS) {
    if (s.startsWith(delim.open)) {
      if (!s.endsWith(delim.close) || s.length < delim.open.length + delim.close.length) {
        return {
          error: `Unclosed "${delim.open}" shape delimiter. Expected closing "${delim.close}".`,
        };
      }
      const inner = s.slice(delim.open.length, s.length - delim.close.length).trim();
      if (!inner) {
        return { error: `Empty label inside "${delim.open}${delim.close}".` };
      }
      return {
        token: {
          label: inner,
          shape: delim.shape,
          explicitShape: true,
        },
      };
    }
  }

  // Check for stray closing delimiters without opening delimiter
  if (
    s.endsWith('])') ||
    s.endsWith(')]') ||
    s.endsWith(']]') ||
    s.endsWith('/]') ||
    s.endsWith('}}') ||
    s.endsWith('))') ||
    s.endsWith(']') ||
    s.endsWith('}')
  ) {
    if (!s.startsWith('(') && !s.startsWith('[') && !s.startsWith('{')) {
      return { error: `Unexpected closing bracket in "${s}".` };
    }
  }

  return {
    token: {
      label: s,
      shape: inferShapeFromPlainLabel(s),
      explicitShape: false,
    },
  };
}

interface ConnectorMatch {
  index: number;
  length: number;
  pattern: EdgePattern;
  arrowMode: ArrowMode;
  label?: string;
}

function findNextConnector(line: string, startIndex: number): ConnectorMatch | null {
  let depthSquare = 0;
  let depthCurly = 0;
  let depthParen = 0;

  for (let i = startIndex; i < line.length; i++) {
    const ch = line[i];
    if (ch === '[') {
      depthSquare++;
      continue;
    }
    if (ch === ']' && depthSquare > 0) {
      depthSquare--;
      continue;
    }
    if (ch === '{') {
      depthCurly++;
      continue;
    }
    if (ch === '}' && depthCurly > 0) {
      depthCurly--;
      continue;
    }
    if (ch === '(') {
      depthParen++;
      continue;
    }
    if (ch === ')' && depthParen > 0) {
      depthParen--;
      continue;
    }

    if (depthSquare > 0 || depthCurly > 0 || depthParen > 0) {
      continue;
    }

    const rest = line.slice(i);

    const labeledPatterns: Array<{
      regex: RegExp;
      pattern: EdgePattern;
      arrowMode: ArrowMode;
    }> = [
      { regex: /^<--\s+(.+?)\s+-->/, pattern: 'solid', arrowMode: 'both' },
      { regex: /^<-\s+(.+?)\s+->/, pattern: 'solid', arrowMode: 'both' },
      { regex: /^--\s+(.+?)\s+-\.->/, pattern: 'dashed', arrowMode: 'end' },
      { regex: /^-\.\s+(.+?)\s+\.->/, pattern: 'dashed', arrowMode: 'end' },
      { regex: /^\.\.\s+(.+?)\s+\.->/, pattern: 'dotted', arrowMode: 'end' },
      { regex: /^==\s+(.+?)\s+==>/, pattern: 'thick', arrowMode: 'end' },
      { regex: /^--\s+(.+?)\s+-->/, pattern: 'solid', arrowMode: 'end' },
      { regex: /^--\s+(.+?)\s+->/, pattern: 'solid', arrowMode: 'end' },
      { regex: /^-\.\s+(.+?)\s+\.-/, pattern: 'dashed', arrowMode: 'none' },
      { regex: /^\.\.\s+(.+?)\s+\.\.\./, pattern: 'dotted', arrowMode: 'none' },
      { regex: /^==\s+(.+?)\s+==(?!=|>)/, pattern: 'thick', arrowMode: 'none' },
      { regex: /^---\s+(.+?)\s+---/, pattern: 'solid', arrowMode: 'none' },
      { regex: /^--\s+(.+?)\s+---/, pattern: 'solid', arrowMode: 'none' },
    ];

    for (const lp of labeledPatterns) {
      const m = rest.match(lp.regex);
      if (m) {
        return {
          index: i,
          length: m[0].length,
          pattern: lp.pattern,
          arrowMode: lp.arrowMode,
          label: m[1].trim(),
        };
      }
    }

    const unlabeledPatterns: Array<{
      regex: RegExp;
      pattern: EdgePattern;
      arrowMode: ArrowMode;
    }> = [
      { regex: /^<-->/, pattern: 'solid', arrowMode: 'both' },
      { regex: /^<->/, pattern: 'solid', arrowMode: 'both' },
      { regex: /^-\.->/, pattern: 'dashed', arrowMode: 'end' },
      { regex: /^\.\.->/, pattern: 'dotted', arrowMode: 'end' },
      { regex: /^\.\.>/, pattern: 'dotted', arrowMode: 'end' },
      { regex: /^==>/, pattern: 'thick', arrowMode: 'end' },
      { regex: /^-->/, pattern: 'solid', arrowMode: 'end' },
      { regex: /^->/, pattern: 'solid', arrowMode: 'end' },
      { regex: /^-\.-/, pattern: 'dashed', arrowMode: 'none' },
      { regex: /^\.\.\./, pattern: 'dotted', arrowMode: 'none' },
      { regex: /^===/, pattern: 'thick', arrowMode: 'none' },
      { regex: /^---/, pattern: 'solid', arrowMode: 'none' },
    ];

    for (const up of unlabeledPatterns) {
      const m = rest.match(up.regex);
      if (m) {
        return {
          index: i,
          length: m[0].length,
          pattern: up.pattern,
          arrowMode: up.arrowMode,
        };
      }
    }
  }

  return null;
}

function splitLineByConnectors(trimmed: string): {
  segments: string[];
  connectors: ConnectorMatch[];
  rawConnectors: string[];
} {
  const segments: string[] = [];
  const connectors: ConnectorMatch[] = [];
  const rawConnectors: string[] = [];
  let cursor = 0;

  while (cursor <= trimmed.length) {
    const conn = findNextConnector(trimmed, cursor);
    if (!conn) {
      segments.push(trimmed.slice(cursor));
      break;
    }
    segments.push(trimmed.slice(cursor, conn.index));
    connectors.push(conn);
    rawConnectors.push(trimmed.slice(conn.index, conn.index + conn.length));
    cursor = conn.index + conn.length;
  }

  return { segments, connectors, rawConnectors };
}

export function parseFlowchart(code: string): ParseResult {
  const normalizedCode = isMermaidSyntax(code)
    ? convertMermaidToFlowInk(code).code
    : stripMarkdownFences(code);
  const lines = normalizedCode.split(/\r?\n/);
  const nodeMap = new Map<string, ParsedNode>();
  const explicitShapeIds = new Set<string>();
  const edges: ParsedEdge[] = [];
  const errors: ParseError[] = [];

  const registerNode = (token: ParsedToken, lineNum: number): ParsedNode => {
    const id = normalizeNodeId(token.label);
    const existing = nodeMap.get(id);
    if (existing) {
      if (token.explicitShape && !explicitShapeIds.has(id)) {
        existing.shape = token.shape;
        explicitShapeIds.add(id);
      }
      return existing;
    }
    if (token.explicitShape) {
      explicitShapeIds.add(id);
    }
    const node: ParsedNode = {
      id,
      label: token.label,
      shape: token.shape,
      line: lineNum,
    };
    nodeMap.set(id, node);
    return node;
  };

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//') || trimmed.startsWith('%%')) {
      continue;
    }

    const { segments, connectors } = splitLineByConnectors(trimmed);

    if (connectors.length === 0) {
      if (/(?:--|==|-\.|\.\.|<->)/.test(trimmed) && !/^[\[\(\{].*[\]\)\}]$/.test(trimmed)) {
        errors.push({
          line: lineNum,
          message: 'Incomplete connector syntax. Use ->, -- Label -->, -.->, ==>, <->, or ---.',
        });
        continue;
      }
      const parsed = parseNodeToken(trimmed);
      if (parsed.error) {
        errors.push({ line: lineNum, message: parsed.error });
      } else if (parsed.token) {
        registerNode(parsed.token, lineNum);
      }
      continue;
    }

    let chainValid = true;
    const parsedNodes: ParsedNode[] = [];

    for (let sIdx = 0; sIdx < segments.length; sIdx++) {
      const seg = segments[sIdx].trim();
      if (!seg) {
        errors.push({
          line: lineNum,
          message:
            sIdx === 0
              ? 'Missing source node before connector.'
              : 'Missing target node after connector.',
        });
        chainValid = false;
        break;
      }
      const res = parseNodeToken(seg);
      if (res.error || !res.token) {
        errors.push({ line: lineNum, message: res.error ?? 'Invalid node syntax.' });
        chainValid = false;
        break;
      }
      parsedNodes.push(registerNode(res.token, lineNum));
    }

    if (!chainValid) continue;

    for (let cIdx = 0; cIdx < connectors.length; cIdx++) {
      const src = parsedNodes[cIdx];
      const tgt = parsedNodes[cIdx + 1];
      const conn = connectors[cIdx];
      const edgeId = `e-${src.id}-${tgt.id}-${lineNum}-${cIdx}`;
      edges.push({
        id: edgeId,
        source: src.id,
        target: tgt.id,
        label: conn.label,
        pattern: conn.pattern,
        arrowMode: conn.arrowMode,
        line: lineNum,
      });
    }
  }

  return {
    nodes: Array.from(nodeMap.values()),
    edges,
    errors,
  };
}

export function parseMindMap(code: string): ParseResult {
  const unfenced = stripMarkdownFences(code);
  const lines = unfenced.split(/\r?\n/);
  const nodes: ParsedNode[] = [];
  const edges: ParsedEdge[] = [];
  const errors: ParseError[] = [];

  const stack: Array<{ indent: number; node: ParsedNode }> = [];
  const idCounts = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const lineNum = i + 1;
    const rawLine = lines[i];
    if (!rawLine.trim() || rawLine.trim().startsWith('#') || rawLine.trim().startsWith('//')) {
      continue;
    }

    let indent = 0;
    let idx = 0;
    while (idx < rawLine.length) {
      if (rawLine[idx] === ' ') {
        indent += 1;
        idx++;
      } else if (rawLine[idx] === '\t') {
        indent += 2;
        idx++;
      } else {
        break;
      }
    }

    let content = rawLine.slice(idx).trim();
    if (content.startsWith('- ') || content.startsWith('* ')) {
      content = content.slice(2).trim();
    }

    if (!content) {
      errors.push({ line: lineNum, message: 'Empty mind map item.' });
      continue;
    }

    const tokenRes = parseNodeToken(content);
    if (tokenRes.error || !tokenRes.token) {
      errors.push({ line: lineNum, message: tokenRes.error ?? 'Invalid node syntax.' });
      continue;
    }

    while (stack.length > 0 && stack[stack.length - 1].indent >= indent) {
      stack.pop();
    }

    const parent = stack.length > 0 ? stack[stack.length - 1].node : undefined;
    const depth = stack.length;

    const baseKey = parent
      ? `${parent.id}__${normalizeNodeId(tokenRes.token.label)}`
      : normalizeNodeId(tokenRes.token.label);
    const seen = idCounts.get(baseKey) ?? 0;
    idCounts.set(baseKey, seen + 1);
    const id = seen === 0 ? baseKey : `${baseKey}-${seen + 1}`;

    const defaultShape: NodeShape = depth === 0 ? 'terminator' : 'process';
    const node: ParsedNode = {
      id,
      label: tokenRes.token.label,
      shape: tokenRes.token.explicitShape ? tokenRes.token.shape : defaultShape,
      line: lineNum,
      depth,
      parentId: parent?.id,
    };

    nodes.push(node);
    stack.push({ indent, node });

    if (parent) {
      edges.push({
        id: `me-${parent.id}-${node.id}`,
        source: parent.id,
        target: node.id,
        pattern: 'solid',
        arrowMode: 'none',
        line: lineNum,
      });
    }
  }

  return { nodes, edges, errors };
}

export function parseDiagram(code: string, mode: DiagramMode): ParseResult {
  return mode === 'mindmap' ? parseMindMap(code) : parseFlowchart(code);
}

// ============================================================================
// Two-Way Sync Code Mutators (Canvas Mode <-> Syntax Editor)
// ============================================================================

function rewriteFlowchartNodeInCode(
  code: string,
  targetNodeId: string,
  newLabel: string,
  newShape: NodeShape
): string {
  const lines = code.split(/\r?\n/);
  const replacement = formatNodeToken(newLabel, newShape);

  const rewritten = lines.map((rawLine) => {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      return rawLine;
    }

    const leadingWs = rawLine.slice(0, rawLine.length - rawLine.trimStart().length);
    const { segments, rawConnectors } = splitLineByConnectors(trimmed);

    let lineChanged = false;
    const nextSegments = segments.map((seg) => {
      const res = parseNodeToken(seg);
      if (res.token && normalizeNodeId(res.token.label) === targetNodeId) {
        lineChanged = true;
        return replacement;
      }
      return seg.trim();
    });

    if (!lineChanged) return rawLine;

    let out = nextSegments[0];
    for (let i = 0; i < rawConnectors.length; i++) {
      out += ` ${rawConnectors[i]} ${nextSegments[i + 1]}`;
    }
    return leadingWs + out;
  });

  return rewritten.join('\n');
}

export function updateNodeLabelInCode(
  code: string,
  mode: DiagramMode,
  node: ParsedNode,
  newLabel: string
): string {
  const cleanLabel = newLabel.trim();
  if (!cleanLabel) return code;

  if (mode === 'mindmap') {
    const lines = code.split(/\r?\n/);
    const idx = node.line - 1;
    if (idx < 0 || idx >= lines.length) return code;
    const raw = lines[idx];
    const match = raw.match(/^([ \t]*(?:[-*]\s+)?)(.*)$/);
    const prefix = match ? match[1] : '';
    const existingBody = match ? match[2].trim() : raw.trim();
    const tokenRes = parseNodeToken(existingBody);
    const nextBody = tokenRes.token?.explicitShape
      ? formatNodeToken(cleanLabel, node.shape)
      : cleanLabel;
    lines[idx] = prefix + nextBody;
    return lines.join('\n');
  }

  return rewriteFlowchartNodeInCode(code, node.id, cleanLabel, node.shape);
}

export function updateNodeShapeInCode(
  code: string,
  mode: DiagramMode,
  node: ParsedNode,
  newShape: NodeShape
): string {
  if (mode === 'mindmap') {
    const lines = code.split(/\r?\n/);
    const idx = node.line - 1;
    if (idx < 0 || idx >= lines.length) return code;
    const raw = lines[idx];
    const match = raw.match(/^([ \t]*(?:[-*]\s+)?)(.*)$/);
    const prefix = match ? match[1] : '';
    lines[idx] = prefix + formatNodeToken(node.label, newShape);
    return lines.join('\n');
  }

  return rewriteFlowchartNodeInCode(code, node.id, node.label, newShape);
}

export function updateEdgeInCode(
  code: string,
  mode: DiagramMode,
  edge: ParsedEdge,
  updates: {
    label?: string;
    pattern?: EdgePattern;
    arrowMode?: ArrowMode;
  }
): string {
  if (mode !== 'flowchart') return code;
  const lines = code.split(/\r?\n/);
  const idx = edge.line - 1;
  if (idx < 0 || idx >= lines.length) return code;

  const rawLine = lines[idx];
  const trimmed = rawLine.trim();
  const leadingWs = rawLine.slice(0, rawLine.length - rawLine.trimStart().length);

  const { segments, connectors, rawConnectors } = splitLineByConnectors(trimmed);
  if (connectors.length === 0) return code;

  const parts = edge.id.split('-');
  const targetConnIdx = Number(parts[parts.length - 1]);
  const cIdx =
    Number.isFinite(targetConnIdx) && targetConnIdx < connectors.length
      ? targetConnIdx
      : 0;

  const nextPattern = updates.pattern ?? connectors[cIdx].pattern;
  const nextArrowMode = updates.arrowMode ?? connectors[cIdx].arrowMode;
  const nextLabel = updates.label !== undefined ? updates.label : connectors[cIdx].label;

  let out = segments[0].trim();
  for (let i = 0; i < connectors.length; i++) {
    const connStr =
      i === cIdx
        ? formatConnector(nextPattern, nextArrowMode, nextLabel)
        : rawConnectors[i];
    out += ` ${connStr} ${segments[i + 1].trim()}`;
  }

  lines[idx] = leadingWs + out;
  return lines.join('\n');
}

export function generateUniqueNodeLabel(
  existingNodes: ParsedNode[],
  baseLabel: string
): string {
  const existingIds = new Set(existingNodes.map((n) => n.id));
  if (!existingIds.has(normalizeNodeId(baseLabel))) {
    return baseLabel;
  }
  let counter = 2;
  while (existingIds.has(normalizeNodeId(`${baseLabel} ${counter}`))) {
    counter++;
  }
  return `${baseLabel} ${counter}`;
}

export function addNodeToCode(
  code: string,
  mode: DiagramMode,
  label: string,
  shape: NodeShape
): { nextCode: string; newNodeId: string } {
  const token = mode === 'mindmap' ? label.trim() : formatNodeToken(label, shape);
  const trimmed = code.trimEnd();
  const prefix = mode === 'mindmap' && trimmed.length > 0 ? '  ' : '';
  const nextCode = trimmed.length > 0 ? `${trimmed}\n${prefix}${token}` : token;
  const parsed = parseDiagram(nextCode, mode);
  const lastNode = parsed.nodes[parsed.nodes.length - 1];
  return {
    nextCode,
    newNodeId: lastNode?.id ?? normalizeNodeId(label),
  };
}

export function addEdgeToCode(
  code: string,
  mode: DiagramMode,
  sourceNode: ParsedNode,
  targetNode: ParsedNode
): string {
  if (mode === 'mindmap') {
    // In Mind Map mode, re-indent target line underneath source line
    const lines = code.split(/\r?\n/);
    const srcIdx = sourceNode.line - 1;
    const tgtIdx = targetNode.line - 1;
    if (srcIdx < 0 || tgtIdx < 0 || srcIdx >= lines.length || tgtIdx >= lines.length || srcIdx === tgtIdx) {
      return code;
    }
    const srcIndent = lines[srcIdx].match(/^[ \t]*/)?.[0] ?? '';
    const tgtContent = lines[tgtIdx].trim();
    const nextLines = [...lines];
    nextLines.splice(tgtIdx, 1);
    const insertAt = tgtIdx < srcIdx ? srcIdx : srcIdx + 1;
    nextLines.splice(insertAt, 0, `${srcIndent}  ${tgtContent}`);
    return nextLines.join('\n');
  }

  const srcToken = formatNodeToken(sourceNode.label, sourceNode.shape);
  const tgtToken = formatNodeToken(targetNode.label, targetNode.shape);
  const trimmed = code.trimEnd();
  const line = `${srcToken} -> ${tgtToken}`;
  return trimmed.length > 0 ? `${trimmed}\n${line}` : line;
}

export function deleteNodesFromCode(
  code: string,
  mode: DiagramMode,
  nodeIds: string[],
  allNodes: ParsedNode[]
): string {
  if (nodeIds.length === 0) return code;
  const idSet = new Set(nodeIds);

  if (mode === 'mindmap') {
    const lineSet = new Set(
      allNodes.filter((n) => idSet.has(n.id)).map((n) => n.line)
    );
    return code
      .split(/\r?\n/)
      .filter((_, i) => !lineSet.has(i + 1))
      .join('\n');
  }

  const lines = code.split(/\r?\n/);
  const surviving: string[] = [];

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('//')) {
      surviving.push(rawLine);
      continue;
    }
    const { segments, rawConnectors } = splitLineByConnectors(trimmed);
    const segIds = segments.map((s) => {
      const res = parseNodeToken(s);
      return res.token ? normalizeNodeId(res.token.label) : null;
    });

    if (rawConnectors.length === 0) {
      if (segIds[0] && idSet.has(segIds[0])) continue;
      surviving.push(rawLine);
      continue;
    }

    // Keep surviving pairwise edges in chains; drop edges touching deleted nodes
    const keptEdges: string[] = [];
    let anyDeleted = false;
    for (let i = 0; i < rawConnectors.length; i++) {
      const aId = segIds[i];
      const bId = segIds[i + 1];
      if ((aId && idSet.has(aId)) || (bId && idSet.has(bId))) {
        anyDeleted = true;
      } else {
        keptEdges.push(`${segments[i].trim()} ${rawConnectors[i]} ${segments[i + 1].trim()}`);
      }
    }

    if (!anyDeleted) {
      surviving.push(rawLine);
    } else if (keptEdges.length > 0) {
      surviving.push(...keptEdges);
    }
  }

  return surviving.join('\n');
}

export function deleteEdgeFromCode(
  code: string,
  mode: DiagramMode,
  edge: ParsedEdge
): string {
  if (mode !== 'flowchart') return code;
  const lines = code.split(/\r?\n/);
  const idx = edge.line - 1;
  if (idx < 0 || idx >= lines.length) return code;

  const trimmed = lines[idx].trim();
  const { segments, connectors, rawConnectors } = splitLineByConnectors(trimmed);
  if (connectors.length === 0) return code;

  const parts = edge.id.split('-');
  const targetConnIdx = Number(parts[parts.length - 1]);
  const cIdx =
    Number.isFinite(targetConnIdx) && targetConnIdx < connectors.length
      ? targetConnIdx
      : 0;

  if (connectors.length === 1) {
    // Remove the edge line, but keep any node that wouldn't otherwise appear in remaining code
    const remainingLines = lines.filter((_, i) => i !== idx);
    const remainingParsed = parseFlowchart(remainingLines.join('\n'));
    const existingIds = new Set(remainingParsed.nodes.map((n) => n.id));
    const extras: string[] = [];
    for (const seg of segments) {
      const res = parseNodeToken(seg);
      if (res.token && !existingIds.has(normalizeNodeId(res.token.label))) {
        extras.push(seg.trim());
        existingIds.add(normalizeNodeId(res.token.label));
      }
    }
    return [...remainingLines, ...extras].join('\n');
  }

  // Multi-edge chain: rebuild without connector cIdx
  const left = segments
    .slice(0, cIdx + 1)
    .reduce((acc, seg, i) => (i === 0 ? seg.trim() : `${acc} ${rawConnectors[i - 1]} ${seg.trim()}`), '');
  const right = segments
    .slice(cIdx + 1)
    .reduce(
      (acc, seg, i) =>
        i === 0 ? seg.trim() : `${acc} ${rawConnectors[cIdx + i]} ${seg.trim()}`,
      ''
    );

  const nextLines = [...lines];
  nextLines.splice(idx, 1, left, right);
  return nextLines.join('\n');
}

export function reverseEdgeInCode(
  code: string,
  mode: DiagramMode,
  edge: ParsedEdge
): string {
  if (mode !== 'flowchart') return code;
  const lines = code.split(/\r?\n/);
  const idx = edge.line - 1;
  if (idx < 0 || idx >= lines.length) return code;

  const rawLine = lines[idx];
  const leadingWs = rawLine.slice(0, rawLine.length - rawLine.trimStart().length);
  const trimmed = rawLine.trim();
  const { segments, connectors, rawConnectors } = splitLineByConnectors(trimmed);
  if (connectors.length === 0) return code;

  const parts = edge.id.split('-');
  const targetConnIdx = Number(parts[parts.length - 1]);
  const cIdx =
    Number.isFinite(targetConnIdx) && targetConnIdx < connectors.length
      ? targetConnIdx
      : 0;

  if (connectors.length === 1) {
    lines[idx] = `${leadingWs}${segments[1].trim()} ${rawConnectors[0]} ${segments[0].trim()}`;
    return lines.join('\n');
  }

  // Split chained line into individual edges, reversing only cIdx
  const expanded: string[] = [];
  for (let i = 0; i < connectors.length; i++) {
    if (i === cIdx) {
      expanded.push(`${leadingWs}${segments[i + 1].trim()} ${rawConnectors[i]} ${segments[i].trim()}`);
    } else {
      expanded.push(`${leadingWs}${segments[i].trim()} ${rawConnectors[i]} ${segments[i + 1].trim()}`);
    }
  }
  lines.splice(idx, 1, ...expanded);
  return lines.join('\n');
}

export function duplicateNodesInCode(
  code: string,
  mode: DiagramMode,
  selectedNodes: ParsedNode[],
  allNodes: ParsedNode[]
): { nextCode: string; clonedMap: Array<{ originalId: string; newId: string }> } {
  if (selectedNodes.length === 0) {
    return { nextCode: code, clonedMap: [] };
  }

  let nextCode = code;
  const virtualNodes = [...allNodes];
  const clonedMap: Array<{ originalId: string; newId: string }> = [];

  for (const node of selectedNodes) {
    const newLabel = generateUniqueNodeLabel(virtualNodes, `${node.label} Copy`);
    const added = addNodeToCode(nextCode, mode, newLabel, node.shape);
    nextCode = added.nextCode;
    virtualNodes.push({
      ...node,
      id: added.newNodeId,
      label: newLabel,
    });
    clonedMap.push({ originalId: node.id, newId: added.newNodeId });
  }

  return { nextCode, clonedMap };
}

// ============================================================================
// Lightweight Live Syntax Highlighting Tokenizer
// ============================================================================

export type HighlightTokenType =
  | 'plain'
  | 'comment'
  | 'bracket'
  | 'nodeText'
  | 'arrow'
  | 'edgeLabel';

export interface HighlightSpan {
  type: HighlightTokenType;
  text: string;
}

function tokenizeNodeSegment(seg: string): HighlightSpan[] {
  const spans: HighlightSpan[] = [];
  const lead = seg.match(/^\s*/)?.[0] ?? '';
  const trail = seg.match(/\s*$/)?.[0] ?? '';
  const core = seg.trim();
  if (lead) spans.push({ type: 'plain', text: lead });
  if (!core) {
    if (trail && !lead) spans.push({ type: 'plain', text: trail });
    return spans;
  }

  for (const delim of SHAPE_DELIMITERS) {
    if (core.startsWith(delim.open) && core.endsWith(delim.close) && core.length >= delim.open.length + delim.close.length) {
      spans.push({ type: 'bracket', text: delim.open });
      spans.push({
        type: 'nodeText',
        text: core.slice(delim.open.length, core.length - delim.close.length),
      });
      spans.push({ type: 'bracket', text: delim.close });
      if (trail) spans.push({ type: 'plain', text: trail });
      return spans;
    }
  }

  spans.push({ type: 'nodeText', text: core });
  if (trail) spans.push({ type: 'plain', text: trail });
  return spans;
}

function tokenizeConnectorText(rawConn: string, label?: string): HighlightSpan[] {
  if (!label) {
    return [{ type: 'arrow', text: rawConn }];
  }
  const idx = rawConn.indexOf(label);
  if (idx === -1) {
    return [{ type: 'arrow', text: rawConn }];
  }
  return [
    { type: 'arrow', text: rawConn.slice(0, idx) },
    { type: 'edgeLabel', text: label },
    { type: 'arrow', text: rawConn.slice(idx + label.length) },
  ];
}

export function tokenizeLineForHighlight(
  line: string,
  mode: DiagramMode
): HighlightSpan[] {
  if (!line) return [{ type: 'plain', text: '' }];
  const trimmed = line.trim();
  if (
    trimmed.startsWith('#') ||
    trimmed.startsWith('//') ||
    trimmed.startsWith('%%') ||
    trimmed.startsWith('```')
  ) {
    return [{ type: 'comment', text: line }];
  }

  if (mode === 'mindmap') {
    const lead = line.match(/^[ \t]*(?:[-*]\s+)?/)?.[0] ?? '';
    const body = line.slice(lead.length);
    const out: HighlightSpan[] = [];
    if (lead) out.push({ type: 'plain', text: lead });
    out.push(...tokenizeNodeSegment(body));
    return out;
  }

  // Flowchart line: walk connectors on original string to preserve exact whitespace
  const spans: HighlightSpan[] = [];
  let cursor = 0;
  while (cursor < line.length) {
    const conn = findNextConnector(line, cursor);
    if (!conn) {
      spans.push(...tokenizeNodeSegment(line.slice(cursor)));
      break;
    }
    if (conn.index > cursor) {
      spans.push(...tokenizeNodeSegment(line.slice(cursor, conn.index)));
    }
    const rawConn = line.slice(conn.index, conn.index + conn.length);
    spans.push(...tokenizeConnectorText(rawConn, conn.label));
    cursor = conn.index + conn.length;
  }
  return spans;
}
