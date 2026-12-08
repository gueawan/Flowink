import {
  ArrowMode,
  CanvasImage,
  DiagramMode,
  DiagramTheme,
  EdgePattern,
  EdgeStyleOverride,
  FloatingText,
  FreeLine,
  GroupBox,
  GroupTint,
  LayoutDirection,
  LayoutEdge,
  LayoutNode,
  LayoutResult,
  NodeShape,
  NodeStyleOverride,
  TextFontFamily,
} from '../types/diagram';
import {
  computeFreeLineRoute,
  measureFloatingText,
  wrapLabelLines,
} from '../engine/layout';
import { ExtendedShapeGeometry, getExtendedShapeGeometry } from '../data/shapes';

export function getTextFontStack(font: TextFontFamily): string {
  switch (font) {
    case 'Syne':
      return "'Syne', 'Plus Jakarta Sans', system-ui, sans-serif";
    case 'JetBrains Mono':
      return "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace";
    case 'Playfair Display':
      return "'Playfair Display', Georgia, 'Times New Roman', serif";
    case 'Caveat':
      return "'Caveat', 'Comic Sans MS', cursive";
    case 'Fredoka':
      return "'Fredoka', 'Plus Jakarta Sans', system-ui, sans-serif";
    case 'Plus Jakarta Sans':
    default:
      return "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif";
  }
}

export interface ResolvedNodeStyle {
  fill: string;
  stroke: string;
  strokeWidth: number;
  textColor: string;
  shape: NodeShape;
}

export interface ResolvedEdgeStyle {
  stroke: string;
  pattern: EdgePattern;
  arrowMode: ArrowMode;
  strokeWidth: number;
  dashArray?: string;
}

export const GROUP_TINT_PALETTE: Record<
  GroupTint,
  { name: string; bg: string; headerBg: string; border: string }
> = {
  lime: {
    name: 'Acid Lime',
    bg: 'rgba(198, 246, 98, 0.18)',
    headerBg: '#C6F662',
    border: '#111111',
  },
  apricot: {
    name: 'Warm Apricot',
    bg: 'rgba(255, 209, 122, 0.22)',
    headerBg: '#FFD17A',
    border: '#111111',
  },
  lavender: {
    name: 'Soft Lavender',
    bg: 'rgba(182, 161, 255, 0.20)',
    headerBg: '#B6A1FF',
    border: '#111111',
  },
  sky: {
    name: 'Sky Tint',
    bg: 'rgba(165, 227, 255, 0.22)',
    headerBg: '#A5E3FF',
    border: '#111111',
  },
  coral: {
    name: 'Coral',
    bg: 'rgba(255, 122, 89, 0.18)',
    headerBg: '#FF7A59',
    border: '#111111',
  },
  neutral: {
    name: 'Paper Neutral',
    bg: 'rgba(17, 17, 17, 0.05)',
    headerBg: '#FFFDF7',
    border: '#111111',
  },
};

export function isDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6 && clean.length !== 3) return false;
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum < 0.36;
}

export function resolveEffectiveShape(
  node: Pick<LayoutNode, 'shape'>,
  override?: NodeStyleOverride
): NodeShape {
  return override?.shape ?? node.shape;
}

export function resolveNodeStyle(
  node: LayoutNode,
  theme: DiagramTheme,
  mode: DiagramMode,
  override?: NodeStyleOverride
): ResolvedNodeStyle {
  const shape = resolveEffectiveShape(node, override);
  let baseFill = theme.nodeAltFills[shape] ?? theme.nodeFill;
  if (mode === 'mindmap') {
    const depth = node.depth ?? 0;
    const levels = theme.mindmapLevelFills;
    baseFill = levels[Math.min(depth, levels.length - 1)] ?? theme.nodeFill;
  }

  const fill = override?.fill ?? baseFill;
  const stroke = override?.stroke ?? theme.nodeStroke;
  const strokeWidth = override?.strokeWidth ?? theme.nodeStrokeWidth;

  let textColor = override?.textColor;
  if (!textColor) {
    if (override?.image?.mode === 'cover' && override.image.src) {
      textColor = '#FFFFFF';
    } else if (
      override?.fill ||
      (mode === 'mindmap' && theme.id === 'clean-ink' && (node.depth ?? 0) === 0)
    ) {
      textColor = isDarkHex(fill) ? '#FFFFFF' : '#111111';
    } else {
      textColor = theme.nodeText;
    }
  }

  return { fill, stroke, strokeWidth, textColor, shape };
}

export function resolveEdgeStyle(
  edge: LayoutEdge,
  theme: DiagramTheme,
  override?: EdgeStyleOverride
): ResolvedEdgeStyle {
  const stroke = override?.stroke ?? theme.edgeStroke;
  const pattern = override?.pattern ?? edge.pattern;
  const arrowMode = override?.arrowMode ?? edge.arrowMode;

  let strokeWidth = 2.25;
  let dashArray: string | undefined;

  if (pattern === 'thick') {
    strokeWidth = 4;
  } else if (pattern === 'dashed') {
    dashArray = '8 6';
  } else if (pattern === 'dotted') {
    dashArray = '2.5 5';
    strokeWidth = 2.5;
  }

  return { stroke, pattern, arrowMode, strokeWidth, dashArray };
}

export type NodeShapeGeometry = ExtendedShapeGeometry;

export function getNodeShapeGeometry(
  node: Pick<LayoutNode, 'shape' | 'x' | 'y' | 'width' | 'height'>,
  shapeOverride?: NodeShape
): NodeShapeGeometry {
  return getExtendedShapeGeometry({
    shape: shapeOverride ?? node.shape,
    x: node.x,
    y: node.y,
    width: node.width,
    height: node.height,
  });
}

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function safeId(str: string): string {
  return str.replace(/[^a-zA-Z0-9_-]/g, '_');
}

function colorToMarkerId(prefix: string, hex: string): string {
  return `${prefix}-${hex.replace(/[^a-zA-Z0-9]/g, '')}`;
}

export interface StandaloneSvgOptions {
  layout: LayoutResult;
  theme: DiagramTheme;
  mode: DiagramMode;
  direction?: LayoutDirection;
  nodeStyles: Record<string, NodeStyleOverride>;
  edgeStyles: Record<string, EdgeStyleOverride>;
  groups?: GroupBox[];
  texts?: FloatingText[];
  images?: CanvasImage[];
  freeLines?: FreeLine[];
  backgroundColor: string | null;
  padding?: number;
}

export function buildStandaloneSvg(opts: StandaloneSvgOptions): {
  svg: string;
  width: number;
  height: number;
} {
  const {
    layout,
    theme,
    mode,
    direction = 'TB',
    nodeStyles,
    edgeStyles,
    groups = [],
    texts = [],
    images = [],
    freeLines = [],
    backgroundColor,
    padding = 48,
  } = opts;

  const { bounds, nodes, edges } = layout;
  const viewMinX = Math.floor(bounds.minX - padding);
  const viewMinY = Math.floor(bounds.minY - padding);
  const width = Math.max(320, Math.ceil(bounds.width + padding * 2));
  const height = Math.max(200, Math.ceil(bounds.height + padding * 2));

  const nodeById = new Map<string, LayoutNode>();
  for (const n of nodes) nodeById.set(n.id, n);

  const uniqueEdgeColors = new Set<string>([theme.edgeStroke]);
  const resolvedEdges = edges.map((e) => {
    const st = resolveEdgeStyle(e, theme, edgeStyles[e.id]);
    uniqueEdgeColors.add(st.stroke);
    return { edge: e, style: st };
  });

  const resolvedFreeLines = freeLines.map((fl) => {
    const route = computeFreeLineRoute(fl, nodeById, direction);
    const stroke = fl.stroke ?? theme.edgeStroke;
    uniqueEdgeColors.add(stroke);
    let strokeWidth = 2.25;
    let dashArray: string | undefined;
    if (fl.pattern === 'thick') {
      strokeWidth = 4;
    } else if (fl.pattern === 'dashed') {
      dashArray = '8 6';
    } else if (fl.pattern === 'dotted') {
      dashArray = '2.5 5';
      strokeWidth = 2.5;
    }
    return {
      route,
      style: {
        stroke,
        pattern: fl.pattern,
        arrowMode: fl.arrowMode,
        strokeWidth,
        dashArray,
      },
    };
  });

  const markersMarkup = Array.from(uniqueEdgeColors)
    .map((color) => {
      const endId = colorToMarkerId('arrow-end', color);
      const startId = colorToMarkerId('arrow-start', color);
      return [
        `<marker id="${endId}" viewBox="0 0 12 12" refX="10" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">`,
        `<path d="M 1 1.5 L 10.5 6 L 1 10.5 z" fill="${escapeXml(color)}" />`,
        `</marker>`,
        `<marker id="${startId}" viewBox="0 0 12 12" refX="2" refY="6" markerWidth="8" markerHeight="8" orient="auto-start-reverse">`,
        `<path d="M 11 1.5 L 1.5 6 L 11 10.5 z" fill="${escapeXml(color)}" />`,
        `</marker>`,
      ].join('');
    })
    .join('\n    ');

  const clipDefs: string[] = [];

  const groupsMarkup = groups
    .map((g) => {
      const palette = GROUP_TINT_PALETTE[g.tint] ?? GROUP_TINT_PALETTE.lime;
      const borderCol = isDarkHex(theme.canvasBg) ? '#F4F1EA' : palette.border;
      const tabW = Math.max(84, g.label.length * 8.2 + 24);
      const tabH = 26;
      return `<g>
      <rect x="${g.x.toFixed(1)}" y="${g.y.toFixed(1)}" width="${g.width.toFixed(1)}" height="${g.height.toFixed(1)}" rx="14" fill="${escapeXml(palette.bg)}" stroke="${escapeXml(borderCol)}" stroke-width="2.2" stroke-dasharray="8 6" />
      <rect x="${(g.x + 12).toFixed(1)}" y="${(g.y - tabH / 2).toFixed(1)}" width="${tabW.toFixed(1)}" height="${tabH}" rx="8" fill="${escapeXml(palette.headerBg)}" stroke="#111111" stroke-width="2" />
      <text x="${(g.x + 12 + tabW / 2).toFixed(1)}" y="${(g.y + 4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="800" fill="#111111" class="flowink-text">${escapeXml(g.label)}</text>
    </g>`;
    })
    .join('\n    ');

  const edgesMarkup = resolvedEdges
    .map(({ edge, style }) => {
      const endMarker =
        style.arrowMode === 'end' || style.arrowMode === 'both'
          ? ` marker-end="url(#${colorToMarkerId('arrow-end', style.stroke)})"`
          : '';
      const startMarker =
        style.arrowMode === 'both'
          ? ` marker-start="url(#${colorToMarkerId('arrow-start', style.stroke)})"`
          : '';
      const dashAttr = style.dashArray ? ` stroke-dasharray="${style.dashArray}"` : '';

      let labelMarkup = '';
      if (edge.label) {
        const labelW = Math.max(40, edge.label.length * 7.8 + 18);
        const labelH = 24;
        const lx = edge.labelPos.x - labelW / 2;
        const ly = edge.labelPos.y - labelH / 2;
        labelMarkup = [
          `<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${labelW.toFixed(1)}" height="${labelH}" rx="6" fill="${escapeXml(theme.edgeLabelBg)}" stroke="${escapeXml(theme.edgeLabelBorder)}" stroke-width="1.5" />`,
          `<text x="${edge.labelPos.x.toFixed(1)}" y="${(edge.labelPos.y + 4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${escapeXml(theme.edgeLabelText)}" class="flowink-text">${escapeXml(edge.label)}</text>`,
        ].join('');
      }

      return `<g>
      <path d="${edge.pathD}" fill="none" stroke="${escapeXml(style.stroke)}" stroke-width="${style.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}${endMarker}${startMarker} />
      ${labelMarkup}
    </g>`;
    })
    .join('\n    ');

  const freeLinesMarkup = resolvedFreeLines
    .map(({ route, style }) => {
      const endMarker =
        style.arrowMode === 'end' || style.arrowMode === 'both'
          ? ` marker-end="url(#${colorToMarkerId('arrow-end', style.stroke)})"`
          : '';
      const startMarker =
        style.arrowMode === 'both'
          ? ` marker-start="url(#${colorToMarkerId('arrow-start', style.stroke)})"`
          : '';
      const dashAttr = style.dashArray ? ` stroke-dasharray="${style.dashArray}"` : '';
      let labelMarkup = '';
      if (route.line.label) {
        const labelW = Math.max(40, route.line.label.length * 7.8 + 18);
        const labelH = 24;
        const lx = route.labelPos.x - labelW / 2;
        const ly = route.labelPos.y - labelH / 2;
        labelMarkup = [
          `<rect x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" width="${labelW.toFixed(1)}" height="${labelH}" rx="6" fill="${escapeXml(theme.edgeLabelBg)}" stroke="${escapeXml(theme.edgeLabelBorder)}" stroke-width="1.5" />`,
          `<text x="${route.labelPos.x.toFixed(1)}" y="${(route.labelPos.y + 4.5).toFixed(1)}" text-anchor="middle" font-size="12" font-weight="700" fill="${escapeXml(theme.edgeLabelText)}" class="flowink-text">${escapeXml(route.line.label)}</text>`,
        ].join('');
      }
      return `<g>
      <path d="${route.pathD}" fill="none" stroke="${escapeXml(style.stroke)}" stroke-width="${style.strokeWidth}" stroke-linecap="round" stroke-linejoin="round"${dashAttr}${endMarker}${startMarker} />
      ${labelMarkup}
    </g>`;
    })
    .join('\n    ');

  const nodesMarkup = nodes
    .map((node, idx) => {
      const override = nodeStyles[node.id];
      const style = resolveNodeStyle(node, theme, mode, override);
      const geom = getNodeShapeGeometry(node, style.shape);
      const lines = wrapLabelLines(node.label, geom.maxCharsPerLine ?? 22);
      const lineHeight = 19;

      const nodeImg = override?.image?.src ? override.image : null;
      const isThumb = nodeImg?.mode === 'thumbnail';
      const isCover = nodeImg?.mode === 'cover';

      const thumbSize = isThumb
        ? Math.min(36, Math.max(24, Math.min(node.width * 0.34, node.height * 0.36)))
        : 0;
      const baseOffsetY = geom.textOffsetY ?? 0;
      const textOffsetY = isThumb ? baseOffsetY + thumbSize * 0.56 : baseOffsetY;
      const textX = node.x + (geom.textOffsetX ?? 0);
      const startY = node.y + textOffsetY - ((lines.length - 1) * lineHeight) / 2;

      const shadowMarkup =
        theme.hardShadow && style.shape !== 'uml-actor' && style.shape !== 'uml-interface'
          ? `<path d="${geom.mainPath}" transform="translate(4, 4)" fill="${escapeXml(theme.shadowColor)}" />`
          : '';

      let inShapeImageMarkup = '';
      if (isCover && nodeImg) {
        const clipId = `node-clip-${safeId(node.id)}-${idx}`;
        clipDefs.push(`<clipPath id="${clipId}"><path d="${geom.mainPath}" /></clipPath>`);
        const nx = node.x - node.width / 2;
        const ny = node.y - node.height / 2;
        const overlayOp = nodeImg.overlayOpacity ?? 0.36;
        inShapeImageMarkup = [
          `<g clip-path="url(#${clipId})">`,
          `<image href="${escapeXml(nodeImg.src)}" x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" width="${node.width.toFixed(1)}" height="${node.height.toFixed(1)}" preserveAspectRatio="xMidYMid slice" />`,
          overlayOp > 0
            ? `<rect x="${nx.toFixed(1)}" y="${ny.toFixed(1)}" width="${node.width.toFixed(1)}" height="${node.height.toFixed(1)}" fill="#111111" fill-opacity="${overlayOp.toFixed(2)}" />`
            : '',
          `</g>`,
        ].join('');
      } else if (isThumb && nodeImg) {
        const clipId = `node-thumb-${safeId(node.id)}-${idx}`;
        const tx = textX - thumbSize / 2;
        const ty = startY - thumbSize - 8;
        clipDefs.push(
          `<clipPath id="${clipId}"><rect x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${thumbSize.toFixed(1)}" height="${thumbSize.toFixed(1)}" rx="6" /></clipPath>`
        );
        inShapeImageMarkup = [
          `<image href="${escapeXml(nodeImg.src)}" x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${thumbSize.toFixed(1)}" height="${thumbSize.toFixed(1)}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`,
          `<rect x="${tx.toFixed(1)}" y="${ty.toFixed(1)}" width="${thumbSize.toFixed(1)}" height="${thumbSize.toFixed(1)}" rx="6" fill="none" stroke="${escapeXml(style.stroke)}" stroke-width="1.4" />`,
        ].join('');
      }

      const filledExtrasMarkup = (geom.filledExtras ?? [])
        .map(
          (fe) =>
            `<path d="${fe.d}" fill="${escapeXml(fe.fill ?? style.fill)}" fill-opacity="${(fe.opacity ?? 1).toFixed(2)}" />`
        )
        .join('');

      const extraMarkup = geom.extraPaths
        .map(
          (p) =>
            `<path d="${p}" fill="none" stroke="${escapeXml(style.stroke)}" stroke-width="${style.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" />`
        )
        .join('');

      const decorationAttr = geom.underlineText ? ' text-decoration="underline"' : '';
      const tspans = lines
        .map(
          (ln, i) =>
            `<tspan x="${textX.toFixed(1)}" y="${(startY + i * lineHeight + 5).toFixed(1)}">${escapeXml(ln)}</tspan>`
        )
        .join('');

      return `<g>
      ${shadowMarkup}
      <path d="${geom.mainPath}" fill="${escapeXml(style.fill)}" stroke="${escapeXml(style.stroke)}" stroke-width="${style.strokeWidth}" stroke-linejoin="round" />
      ${inShapeImageMarkup}
      ${filledExtrasMarkup}
      ${isCover ? `<path d="${geom.mainPath}" fill="none" stroke="${escapeXml(style.stroke)}" stroke-width="${style.strokeWidth}" stroke-linejoin="round" />` : ''}
      ${extraMarkup}
      <text text-anchor="middle" font-size="14" font-weight="700" fill="${escapeXml(style.textColor)}" class="flowink-text"${decorationAttr}>${tspans}</text>
    </g>`;
    })
    .join('\n    ');

  const imagesMarkup = images
    .map((img, idx) => {
      const cx = img.x + img.width / 2;
      const cy = img.y + img.height / 2;
      const rotateAttr =
        img.rotation !== 0
          ? ` transform="rotate(${img.rotation.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"`
          : '';
      const opacityAttr = img.opacity < 1 ? ` opacity="${img.opacity.toFixed(2)}"` : '';
      const clipId = `canvas-img-clip-${safeId(img.id)}-${idx}`;
      const r = Math.min(img.borderRadius, img.width / 2, img.height / 2);
      clipDefs.push(
        `<clipPath id="${clipId}"><rect x="${img.x.toFixed(1)}" y="${img.y.toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" rx="${r.toFixed(1)}" /></clipPath>`
      );
      const aspectRatio = img.objectFit === 'contain' ? 'xMidYMid meet' : 'xMidYMid slice';
      const neoShadow =
        img.borderStyle === 'neo'
          ? `<rect x="${(img.x + 4).toFixed(1)}" y="${(img.y + 4).toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" rx="${r.toFixed(1)}" fill="#111111" />`
          : '';
      const borderFrame =
        img.borderStyle === 'neo'
          ? `<rect x="${img.x.toFixed(1)}" y="${img.y.toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" rx="${r.toFixed(1)}" fill="none" stroke="#111111" stroke-width="2.5" />`
          : img.borderStyle === 'clean'
            ? `<rect x="${img.x.toFixed(1)}" y="${img.y.toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" rx="${r.toFixed(1)}" fill="none" stroke="${escapeXml(theme.nodeStroke)}" stroke-width="1.5" />`
            : '';

      return `<g${rotateAttr}${opacityAttr}>
      ${neoShadow}
      <image href="${escapeXml(img.src)}" x="${img.x.toFixed(1)}" y="${img.y.toFixed(1)}" width="${img.width.toFixed(1)}" height="${img.height.toFixed(1)}" preserveAspectRatio="${aspectRatio}" clip-path="url(#${clipId})" />
      ${borderFrame}
    </g>`;
    })
    .join('\n    ');

  const textsMarkup = texts
    .map((txt) => {
      const m = measureFloatingText(txt);
      const cx = txt.x + m.width / 2;
      const cy = txt.y + m.height / 2;
      const rotateAttr =
        txt.rotation !== 0
          ? ` transform="rotate(${txt.rotation.toFixed(1)} ${cx.toFixed(1)} ${cy.toFixed(1)})"`
          : '';
      const opacityAttr =
        txt.opacity < 1 ? ` opacity="${txt.opacity.toFixed(2)}"` : '';

      let boxMarkup = '';
      if (txt.boxStyle === 'highlight') {
        boxMarkup = `<rect x="${txt.x.toFixed(1)}" y="${txt.y.toFixed(1)}" width="${m.width.toFixed(1)}" height="${m.height.toFixed(1)}" rx="8" fill="${escapeXml(txt.boxFill)}" fill-opacity="0.72" />`;
      } else if (txt.boxStyle === 'badge') {
        boxMarkup = [
          `<rect x="${(txt.x + 3).toFixed(1)}" y="${(txt.y + 3).toFixed(1)}" width="${m.width.toFixed(1)}" height="${m.height.toFixed(1)}" rx="10" fill="#111111" />`,
          `<rect x="${txt.x.toFixed(1)}" y="${txt.y.toFixed(1)}" width="${m.width.toFixed(1)}" height="${m.height.toFixed(1)}" rx="10" fill="${escapeXml(txt.boxFill)}" stroke="#111111" stroke-width="2" />`,
        ].join('');
      }

      const anchor =
        txt.align === 'center' ? 'middle' : txt.align === 'right' ? 'end' : 'start';
      const textX =
        txt.align === 'center'
          ? txt.x + m.width / 2
          : txt.align === 'right'
            ? txt.x + m.width - m.padX
            : txt.x + m.padX;
      const fontStack = getTextFontStack(txt.fontFamily);
      const weight = txt.bold ? '800' : '500';
      const fontStyle = txt.italic ? 'italic' : 'normal';
      const decoration = txt.underline ? ' text-decoration="underline"' : '';

      const tspans = m.lines
        .map((ln, idx) => {
          const yPos = txt.y + m.padY + txt.fontSize * 0.92 + idx * m.lineHeight;
          return `<tspan x="${textX.toFixed(1)}" y="${yPos.toFixed(1)}">${escapeXml(ln || ' ')}</tspan>`;
        })
        .join('');

      return `<g${rotateAttr}${opacityAttr}>
      ${boxMarkup}
      <text text-anchor="${anchor}" font-size="${txt.fontSize}" font-weight="${weight}" font-style="${fontStyle}" fill="${escapeXml(txt.color)}" font-family="${escapeXml(fontStack)}"${decoration}>${tspans}</text>
    </g>`;
    })
    .join('\n    ');

  const bgRect = backgroundColor
    ? `<rect x="${viewMinX}" y="${viewMinY}" width="${width}" height="${height}" fill="${escapeXml(backgroundColor)}" />`
    : '';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="${viewMinX} ${viewMinY} ${width} ${height}">
  <style>
    .flowink-text {
      font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    }
  </style>
  <defs>
    ${markersMarkup}
    ${clipDefs.join('\n    ')}
  </defs>
  ${bgRect}
  <g id="flowink-groups">
    ${groupsMarkup}
  </g>
  <g id="flowink-images">
    ${imagesMarkup}
  </g>
  <g id="flowink-edges">
    ${edgesMarkup}
    ${freeLinesMarkup}
  </g>
  <g id="flowink-nodes">
    ${nodesMarkup}
  </g>
  <g id="flowink-texts">
    ${textsMarkup}
  </g>
</svg>`;

  return { svg, width, height };
}
