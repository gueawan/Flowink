export type DiagramMode = 'flowchart' | 'mindmap';

export type LanguageCode =
  | 'en'
  | 'id'
  | 'jv'
  | 'su'
  | 'ms'
  | 'ko'
  | 'ja'
  | 'zh'
  | 'es'
  | 'fr'
  | 'de'
  | 'ar';

export type CanvasTool =
  | 'select'
  | 'pan'
  | 'add-shape'
  | 'connect'
  | 'add-group'
  | 'add-text'
  | 'add-image';

export type ShapeCategoryId =
  | 'general'
  | 'basic'
  | 'flowchart'
  | 'arrows'
  | 'erd'
  | 'uml'
  | 'advanced';

export type CoreSyntaxShape =
  | 'process'
  | 'terminator'
  | 'decision'
  | 'io'
  | 'database'
  | 'subroutine'
  | 'preparation'
  | 'connector';

export type NodeShape =
  // Core 8 ISO Flowchart syntax shapes
  | CoreSyntaxShape
  // General
  | 'rounded-rect'
  | 'ellipse'
  | 'callout'
  | 'sticky-note'
  // Basic
  | 'triangle'
  | 'pentagon'
  | 'hexagon'
  | 'octagon'
  | 'star'
  | 'trapezoid'
  | 'cross'
  // Additional Flowchart
  | 'document'
  | 'multi-document'
  | 'manual-input'
  | 'delay'
  | 'off-page'
  // Arrows
  | 'arrow-right'
  | 'arrow-left'
  | 'arrow-up'
  | 'arrow-down'
  | 'arrow-double'
  | 'arrow-curved'
  | 'chevron'
  // Entity Relation (ERD)
  | 'erd-entity'
  | 'erd-weak-entity'
  | 'erd-attribute'
  | 'erd-key-attribute'
  | 'erd-multivalued'
  | 'erd-relationship'
  // UML
  | 'uml-class'
  | 'uml-actor'
  | 'uml-usecase'
  | 'uml-package'
  | 'uml-component'
  | 'uml-interface'
  | 'uml-node'
  // Advanced / Cloud
  | 'cloud-server'
  | 'cloud'
  | 'browser'
  | 'mobile'
  | 'shield'
  | 'folder'
  | 'user-card';

export type EdgePattern = 'solid' | 'dashed' | 'dotted' | 'thick';

export type ArrowMode = 'end' | 'both' | 'none';

export type EdgeRouting = 'orthogonal' | 'curved' | 'straight';

export type EdgeLineShape = 'orthogonal' | 'curved' | 'straight' | 'free';

export type LayoutDirection = 'TB' | 'LR';

export type DiagramThemeId =
  | 'neo-pop'
  | 'clean-ink'
  | 'warm-paper'
  | 'blueprint'
  | 'slate-dark'
  | 'matcha-editorial'
  | 'sunset-clay'
  | 'mint-terminal'
  | 'lavender-studio'
  | 'academic-print'
  | 'ocean-slate'
  | 'retro-newspaper'
  | 'custom';

export interface CustomPalette {
  canvasBg: string;
  transparentCanvas: boolean;
  primaryFill: string;
  decisionFill: string;
  accentFill: string;
  strokeColor: string;
  textColor: string;
  hardShadow: boolean;
}

export type GroupTint =
  | 'lime'
  | 'apricot'
  | 'lavender'
  | 'sky'
  | 'coral'
  | 'neutral';

export type TextFontFamily =
  | 'Plus Jakarta Sans'
  | 'Syne'
  | 'JetBrains Mono'
  | 'Playfair Display'
  | 'Caveat'
  | 'Fredoka';

export type TextAlign = 'left' | 'center' | 'right';

export type TextBoxStyle = 'none' | 'highlight' | 'badge';

export interface FloatingText {
  id: string;
  content: string;
  x: number; // top-left X in world coordinates
  y: number; // top-left Y in world coordinates
  width: number; // box width for wrapping
  fontSize: number; // 12..72
  fontFamily: TextFontFamily;
  color: string;
  bold: boolean;
  italic: boolean;
  underline: boolean;
  uppercase: boolean;
  align: TextAlign;
  boxStyle: TextBoxStyle;
  boxFill: string;
  rotation: number; // -45..45 degrees
  opacity: number; // 0.2..1
}

export type ImageBorderStyle = 'none' | 'neo' | 'clean';

export type ImageObjectFit = 'cover' | 'contain';

export interface CanvasImage {
  id: string;
  src: string; // Client-side compressed Data URL
  name?: string;
  x: number; // top-left X in world coordinates
  y: number; // top-left Y in world coordinates
  width: number;
  height: number;
  naturalWidth: number;
  naturalHeight: number;
  aspectLocked: boolean;
  borderStyle: ImageBorderStyle;
  borderRadius: number; // 0..32
  opacity: number; // 0.2..1
  objectFit: ImageObjectFit;
  rotation: number; // -45..45 degrees
}

export type NodeImageMode = 'cover' | 'thumbnail';

export interface NodeImageConfig {
  src: string; // Client-side compressed Data URL
  mode: NodeImageMode;
  overlayOpacity?: number; // 0..0.75 contrast scrim for cover mode
}

export type AlignAction =
  | 'left'
  | 'center-h'
  | 'right'
  | 'top'
  | 'middle-v'
  | 'bottom'
  | 'distribute-h'
  | 'distribute-v';

export interface ParsedNode {
  id: string;
  label: string;
  shape: NodeShape;
  line: number; // 1-indexed line in source editor
  depth?: number; // Used in mindmap mode
  parentId?: string;
}

export interface ParsedEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  pattern: EdgePattern;
  arrowMode: ArrowMode;
  line: number; // 1-indexed line in source editor
}

export interface ParseError {
  line: number; // 1-indexed
  message: string;
}

export interface ParseResult {
  nodes: ParsedNode[];
  edges: ParsedEdge[];
  errors: ParseError[];
}

export interface ManualOffset {
  dx: number;
  dy: number;
}

export interface NodeSizeOverride {
  width: number;
  height: number;
}

export interface GroupBox {
  id: string;
  label: string;
  x: number; // top-left X in world coordinates
  y: number; // top-left Y in world coordinates
  width: number;
  height: number;
  tint: GroupTint;
}

export interface NodeStyleOverride {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  textColor?: string;
  shape?: NodeShape;
  image?: NodeImageConfig;
}

export interface EdgeStyleOverride {
  stroke?: string;
  pattern?: EdgePattern;
  arrowMode?: ArrowMode;
  routing?: EdgeLineShape;
  waypoints?: Point[];
}

export interface FreeLine {
  id: string;
  startNodeId?: string | null;
  startPoint: Point;
  endNodeId?: string | null;
  endPoint: Point;
  waypoints: Point[];
  routing: EdgeLineShape;
  pattern: EdgePattern;
  arrowMode: ArrowMode;
  stroke?: string;
  label?: string;
}

export interface ResolvedFreeLineRoute {
  line: FreeLine;
  start: Point;
  end: Point;
  points: Point[];
  pathD: string;
  labelPos: Point;
}

export interface LayoutNode extends ParsedNode {
  x: number; // center X
  y: number; // center Y
  width: number;
  height: number;
  autoX: number;
  autoY: number;
  hasManualOffset: boolean;
  hasCustomSize: boolean;
}

export interface Point {
  x: number;
  y: number;
}

export interface LayoutEdge extends ParsedEdge {
  points: Point[];
  pathD: string;
  labelPos: Point;
  isBackEdge?: boolean;
}

export interface LayoutResult {
  nodes: LayoutNode[];
  edges: LayoutEdge[];
  bounds: {
    minX: number;
    minY: number;
    maxX: number;
    maxY: number;
    width: number;
    height: number;
  };
}

export interface DiagramTheme {
  id: DiagramThemeId;
  name: string;
  canvasBg: string;
  gridColor: string;
  nodeFill: string;
  nodeAltFills: Partial<Record<NodeShape, string>>;
  mindmapLevelFills: string[];
  nodeStroke: string;
  nodeStrokeWidth: number;
  nodeText: string;
  edgeStroke: string;
  edgeLabelBg: string;
  edgeLabelBorder: string;
  edgeLabelText: string;
  hardShadow: boolean;
  shadowColor: string;
}

export type ExportFormat = 'png' | 'jpg' | 'webp' | 'svg' | 'pdf' | 'json';

export interface FlowInkProject {
  version: 1;
  name?: string;
  mode: DiagramMode;
  code: string;
  direction: LayoutDirection;
  routing: EdgeRouting;
  themeId: DiagramThemeId;
  customBg: string | null;
  transparentCanvas: boolean;
  snapToGrid: boolean;
  customPalette?: CustomPalette;
  manualPositions?: Record<string, Point>;
  manualOffsets: Record<string, ManualOffset>;
  nodeSizes: Record<string, NodeSizeOverride>;
  nodeStyles: Record<string, NodeStyleOverride>;
  edgeStyles: Record<string, EdgeStyleOverride>;
  groups: GroupBox[];
  texts: FloatingText[];
  images: CanvasImage[];
  freeLines?: FreeLine[];
}

export interface RecentProjectEntry {
  id: string;
  name: string;
  savedAt: number;
  project: FlowInkProject;
}

export interface SelectionState {
  nodeIds: string[];
  edgeId: string | null;
  freeLineId: string | null;
  groupId: string | null;
  textIds: string[];
  imageIds: string[];
}

export const EMPTY_SELECTION: SelectionState = {
  nodeIds: [],
  edgeId: null,
  freeLineId: null,
  groupId: null,
  textIds: [],
  imageIds: [],
};
