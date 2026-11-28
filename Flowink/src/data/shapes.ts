import { CoreSyntaxShape, NodeShape, ShapeCategoryId } from '../types/diagram';

export interface ShapeDefinition {
  id: NodeShape;
  label: string;
  category: ShapeCategoryId;
  keywords: string[];
  defaultWidth: number;
  defaultHeight: number;
  defaultLabel: string;
}

export interface ShapeCategoryDefinition {
  id: ShapeCategoryId;
  labelKey: string;
  defaultOpen?: boolean;
  shapes: ShapeDefinition[];
}

export const CORE_SYNTAX_SHAPES = new Set<CoreSyntaxShape>([
  'process',
  'terminator',
  'decision',
  'io',
  'database',
  'subroutine',
  'preparation',
  'connector',
]);

export function isCoreSyntaxShape(shape: NodeShape): shape is CoreSyntaxShape {
  return CORE_SYNTAX_SHAPES.has(shape as CoreSyntaxShape);
}

export const SHAPE_CATEGORIES: ShapeCategoryDefinition[] = [
  {
    id: 'general',
    labelKey: 'shapeCatGeneral',
    defaultOpen: true,
    shapes: [
      {
        id: 'process',
        label: 'Rectangle',
        category: 'general',
        keywords: ['rect', 'box', 'square', 'process', 'step', 'general'],
        defaultWidth: 152,
        defaultHeight: 56,
        defaultLabel: 'Rectangle',
      },
      {
        id: 'rounded-rect',
        label: 'Rounded Rect',
        category: 'general',
        keywords: ['rounded', 'card', 'box', 'rect', 'soft'],
        defaultWidth: 156,
        defaultHeight: 58,
        defaultLabel: 'Rounded Box',
      },
      {
        id: 'connector',
        label: 'Circle',
        category: 'general',
        keywords: ['circle', 'dot', 'connector', 'round', 'node'],
        defaultWidth: 84,
        defaultHeight: 84,
        defaultLabel: 'Circle',
      },
      {
        id: 'ellipse',
        label: 'Ellipse',
        category: 'general',
        keywords: ['ellipse', 'oval', 'egg', 'round'],
        defaultWidth: 152,
        defaultHeight: 74,
        defaultLabel: 'Ellipse',
      },
      {
        id: 'terminator',
        label: 'Pill / Stadium',
        category: 'general',
        keywords: ['pill', 'stadium', 'capsule', 'start', 'end', 'terminator'],
        defaultWidth: 152,
        defaultHeight: 54,
        defaultLabel: 'Start / End',
      },
      {
        id: 'callout',
        label: 'Callout Bubble',
        category: 'general',
        keywords: ['callout', 'speech', 'bubble', 'comment', 'annotation', 'talk'],
        defaultWidth: 164,
        defaultHeight: 78,
        defaultLabel: 'Note',
      },
      {
        id: 'sticky-note',
        label: 'Sticky Note',
        category: 'general',
        keywords: ['sticky', 'note', 'postit', 'memo', 'folded'],
        defaultWidth: 148,
        defaultHeight: 108,
        defaultLabel: 'Sticky Note',
      },
    ],
  },
  {
    id: 'basic',
    labelKey: 'shapeCatBasic',
    defaultOpen: false,
    shapes: [
      {
        id: 'triangle',
        label: 'Triangle',
        category: 'basic',
        keywords: ['triangle', 'pyramid', 'delta', 'warning'],
        defaultWidth: 132,
        defaultHeight: 106,
        defaultLabel: 'Triangle',
      },
      {
        id: 'decision',
        label: 'Diamond',
        category: 'basic',
        keywords: ['diamond', 'rhombus', 'decision', 'branch', 'if'],
        defaultWidth: 156,
        defaultHeight: 92,
        defaultLabel: 'Check?',
      },
      {
        id: 'pentagon',
        label: 'Pentagon',
        category: 'basic',
        keywords: ['pentagon', 'polygon', '5-sided', 'house'],
        defaultWidth: 132,
        defaultHeight: 104,
        defaultLabel: 'Pentagon',
      },
      {
        id: 'hexagon',
        label: 'Hexagon',
        category: 'basic',
        keywords: ['hexagon', '6-sided', 'polygon', 'honeycomb'],
        defaultWidth: 156,
        defaultHeight: 76,
        defaultLabel: 'Hexagon',
      },
      {
        id: 'octagon',
        label: 'Octagon',
        category: 'basic',
        keywords: ['octagon', 'stop', '8-sided', 'polygon'],
        defaultWidth: 132,
        defaultHeight: 96,
        defaultLabel: 'Octagon',
      },
      {
        id: 'star',
        label: 'Star',
        category: 'basic',
        keywords: ['star', 'badge', 'highlight', 'favorite', 'award'],
        defaultWidth: 128,
        defaultHeight: 120,
        defaultLabel: 'Star',
      },
      {
        id: 'io',
        label: 'Parallelogram',
        category: 'basic',
        keywords: ['parallelogram', 'input', 'output', 'io', 'data'],
        defaultWidth: 160,
        defaultHeight: 56,
        defaultLabel: 'Input / Output',
      },
      {
        id: 'trapezoid',
        label: 'Trapezoid',
        category: 'basic',
        keywords: ['trapezoid', 'manual', 'operation', 'funnel'],
        defaultWidth: 156,
        defaultHeight: 62,
        defaultLabel: 'Trapezoid',
      },
      {
        id: 'cross',
        label: 'Cross / Plus',
        category: 'basic',
        keywords: ['cross', 'plus', 'add', 'medical', 'junction'],
        defaultWidth: 108,
        defaultHeight: 108,
        defaultLabel: 'Plus',
      },
    ],
  },
  {
    id: 'flowchart',
    labelKey: 'shapeCatFlowchart',
    defaultOpen: true,
    shapes: [
      {
        id: 'process',
        label: 'Process',
        category: 'flowchart',
        keywords: ['process', 'action', 'step', 'task', 'flowchart'],
        defaultWidth: 152,
        defaultHeight: 56,
        defaultLabel: 'Process Step',
      },
      {
        id: 'terminator',
        label: 'Terminator',
        category: 'flowchart',
        keywords: ['terminator', 'start', 'end', 'begin', 'finish'],
        defaultWidth: 148,
        defaultHeight: 52,
        defaultLabel: 'Start',
      },
      {
        id: 'decision',
        label: 'Decision',
        category: 'flowchart',
        keywords: ['decision', 'condition', 'branch', 'yes', 'no'],
        defaultWidth: 158,
        defaultHeight: 92,
        defaultLabel: 'Valid?',
      },
      {
        id: 'io',
        label: 'Input / Output',
        category: 'flowchart',
        keywords: ['io', 'input', 'output', 'data', 'read', 'write'],
        defaultWidth: 162,
        defaultHeight: 56,
        defaultLabel: 'Read Input',
      },
      {
        id: 'database',
        label: 'Database',
        category: 'flowchart',
        keywords: ['database', 'db', 'cylinder', 'storage', 'sql'],
        defaultWidth: 148,
        defaultHeight: 78,
        defaultLabel: 'Database',
      },
      {
        id: 'subroutine',
        label: 'Subroutine',
        category: 'flowchart',
        keywords: ['subroutine', 'function', 'predefined', 'module'],
        defaultWidth: 160,
        defaultHeight: 58,
        defaultLabel: 'Subroutine',
      },
      {
        id: 'preparation',
        label: 'Preparation',
        category: 'flowchart',
        keywords: ['preparation', 'init', 'setup', 'config', 'hex'],
        defaultWidth: 160,
        defaultHeight: 60,
        defaultLabel: 'Initialize',
      },
      {
        id: 'document',
        label: 'Document',
        category: 'flowchart',
        keywords: ['document', 'report', 'file', 'page', 'wavy'],
        defaultWidth: 152,
        defaultHeight: 74,
        defaultLabel: 'Document',
      },
      {
        id: 'multi-document',
        label: 'Multi-Document',
        category: 'flowchart',
        keywords: ['multi', 'documents', 'stack', 'reports', 'files'],
        defaultWidth: 160,
        defaultHeight: 82,
        defaultLabel: 'Reports',
      },
      {
        id: 'manual-input',
        label: 'Manual Input',
        category: 'flowchart',
        keywords: ['manual', 'input', 'keyboard', 'form', 'sloped'],
        defaultWidth: 156,
        defaultHeight: 64,
        defaultLabel: 'Manual Input',
      },
      {
        id: 'delay',
        label: 'Delay / Wait',
        category: 'flowchart',
        keywords: ['delay', 'wait', 'pause', 'timer', 'd-shape'],
        defaultWidth: 148,
        defaultHeight: 60,
        defaultLabel: 'Wait',
      },
      {
        id: 'off-page',
        label: 'Off-Page Ref',
        category: 'flowchart',
        keywords: ['off-page', 'offpage', 'connector', 'reference', 'homeplate'],
        defaultWidth: 124,
        defaultHeight: 86,
        defaultLabel: 'Page B',
      },
    ],
  },
  {
    id: 'arrows',
    labelKey: 'shapeCatArrows',
    defaultOpen: false,
    shapes: [
      {
        id: 'arrow-right',
        label: 'Arrow Right',
        category: 'arrows',
        keywords: ['arrow', 'right', 'next', 'forward', 'direction'],
        defaultWidth: 152,
        defaultHeight: 66,
        defaultLabel: 'Next',
      },
      {
        id: 'arrow-left',
        label: 'Arrow Left',
        category: 'arrows',
        keywords: ['arrow', 'left', 'back', 'previous', 'direction'],
        defaultWidth: 152,
        defaultHeight: 66,
        defaultLabel: 'Back',
      },
      {
        id: 'arrow-up',
        label: 'Arrow Up',
        category: 'arrows',
        keywords: ['arrow', 'up', 'upload', 'escalate'],
        defaultWidth: 108,
        defaultHeight: 112,
        defaultLabel: 'Up',
      },
      {
        id: 'arrow-down',
        label: 'Arrow Down',
        category: 'arrows',
        keywords: ['arrow', 'down', 'download', 'drop'],
        defaultWidth: 108,
        defaultHeight: 112,
        defaultLabel: 'Down',
      },
      {
        id: 'arrow-double',
        label: 'Double Arrow',
        category: 'arrows',
        keywords: ['arrow', 'double', 'bidirectional', 'sync', 'two-way'],
        defaultWidth: 164,
        defaultHeight: 66,
        defaultLabel: 'Sync',
      },
      {
        id: 'arrow-curved',
        label: 'Curved Arrow',
        category: 'arrows',
        keywords: ['curved', 'loop', 'return', 'turn', 'arrow'],
        defaultWidth: 148,
        defaultHeight: 86,
        defaultLabel: 'Return',
      },
      {
        id: 'chevron',
        label: 'Chevron Step',
        category: 'arrows',
        keywords: ['chevron', 'stage', 'phase', 'pipeline', 'roadmap'],
        defaultWidth: 160,
        defaultHeight: 64,
        defaultLabel: 'Phase 1',
      },
    ],
  },
  {
    id: 'erd',
    labelKey: 'shapeCatErd',
    defaultOpen: false,
    shapes: [
      {
        id: 'erd-entity',
        label: 'Entity Box',
        category: 'erd',
        keywords: ['erd', 'entity', 'table', 'database', 'model'],
        defaultWidth: 156,
        defaultHeight: 62,
        defaultLabel: 'USER',
      },
      {
        id: 'erd-weak-entity',
        label: 'Weak Entity',
        category: 'erd',
        keywords: ['erd', 'weak', 'entity', 'double', 'border'],
        defaultWidth: 164,
        defaultHeight: 68,
        defaultLabel: 'ORDER_ITEM',
      },
      {
        id: 'erd-attribute',
        label: 'Attribute',
        category: 'erd',
        keywords: ['erd', 'attribute', 'column', 'field', 'oval'],
        defaultWidth: 142,
        defaultHeight: 62,
        defaultLabel: 'email',
      },
      {
        id: 'erd-key-attribute',
        label: 'Key Attribute',
        category: 'erd',
        keywords: ['erd', 'key', 'primary', 'pk', 'id', 'underlined'],
        defaultWidth: 144,
        defaultHeight: 62,
        defaultLabel: 'user_id',
      },
      {
        id: 'erd-multivalued',
        label: 'Multivalued',
        category: 'erd',
        keywords: ['erd', 'multivalued', 'array', 'double oval'],
        defaultWidth: 154,
        defaultHeight: 68,
        defaultLabel: 'tags',
      },
      {
        id: 'erd-relationship',
        label: 'Relationship',
        category: 'erd',
        keywords: ['erd', 'relationship', 'relation', 'diamond', 'join'],
        defaultWidth: 152,
        defaultHeight: 84,
        defaultLabel: 'places',
      },
    ],
  },
  {
    id: 'uml',
    labelKey: 'shapeCatUml',
    defaultOpen: false,
    shapes: [
      {
        id: 'uml-class',
        label: 'Class Box',
        category: 'uml',
        keywords: ['uml', 'class', 'object', 'oop', 'methods', 'attributes'],
        defaultWidth: 176,
        defaultHeight: 112,
        defaultLabel: 'UserService',
      },
      {
        id: 'uml-actor',
        label: 'Actor',
        category: 'uml',
        keywords: ['uml', 'actor', 'user', 'stick', 'person', 'role'],
        defaultWidth: 108,
        defaultHeight: 118,
        defaultLabel: 'Customer',
      },
      {
        id: 'uml-usecase',
        label: 'Use Case',
        category: 'uml',
        keywords: ['uml', 'usecase', 'use case', 'oval', 'feature'],
        defaultWidth: 164,
        defaultHeight: 68,
        defaultLabel: 'Checkout',
      },
      {
        id: 'uml-package',
        label: 'Package',
        category: 'uml',
        keywords: ['uml', 'package', 'module', 'namespace', 'folder'],
        defaultWidth: 168,
        defaultHeight: 92,
        defaultLabel: 'auth.core',
      },
      {
        id: 'uml-component',
        label: 'Component',
        category: 'uml',
        keywords: ['uml', 'component', 'service', 'artifact', 'plugin'],
        defaultWidth: 172,
        defaultHeight: 74,
        defaultLabel: 'API Gateway',
      },
      {
        id: 'uml-interface',
        label: 'Interface',
        category: 'uml',
        keywords: ['uml', 'interface', 'lollipop', 'contract', 'api'],
        defaultWidth: 120,
        defaultHeight: 92,
        defaultLabel: 'IPayment',
      },
      {
        id: 'uml-node',
        label: '3D Node',
        category: 'uml',
        keywords: ['uml', 'node', 'cube', 'deployment', 'server', '3d'],
        defaultWidth: 164,
        defaultHeight: 84,
        defaultLabel: 'K8s Node',
      },
    ],
  },
  {
    id: 'advanced',
    labelKey: 'shapeCatAdvanced',
    defaultOpen: false,
    shapes: [
      {
        id: 'cloud-server',
        label: 'Server Rack',
        category: 'advanced',
        keywords: ['server', 'rack', 'compute', 'backend', 'infra', 'host'],
        defaultWidth: 152,
        defaultHeight: 96,
        defaultLabel: 'App Server',
      },
      {
        id: 'cloud',
        label: 'Cloud',
        category: 'advanced',
        keywords: ['cloud', 'aws', 'gcp', 'internet', 'saas', 'cdn'],
        defaultWidth: 172,
        defaultHeight: 92,
        defaultLabel: 'Cloud Edge',
      },
      {
        id: 'browser',
        label: 'Browser Window',
        category: 'advanced',
        keywords: ['browser', 'web', 'frontend', 'ui', 'client', 'window'],
        defaultWidth: 176,
        defaultHeight: 100,
        defaultLabel: 'Web App',
      },
      {
        id: 'mobile',
        label: 'Mobile Frame',
        category: 'advanced',
        keywords: ['mobile', 'phone', 'ios', 'android', 'app', 'device'],
        defaultWidth: 112,
        defaultHeight: 140,
        defaultLabel: 'Mobile App',
      },
      {
        id: 'shield',
        label: 'Security Shield',
        category: 'advanced',
        keywords: ['shield', 'security', 'auth', 'firewall', 'waf', 'guard'],
        defaultWidth: 132,
        defaultHeight: 118,
        defaultLabel: 'Auth Guard',
      },
      {
        id: 'folder',
        label: 'Folder',
        category: 'advanced',
        keywords: ['folder', 'directory', 'storage', 'bucket', 'files'],
        defaultWidth: 160,
        defaultHeight: 88,
        defaultLabel: 'Assets',
      },
      {
        id: 'user-card',
        label: 'User Card',
        category: 'advanced',
        keywords: ['user', 'avatar', 'profile', 'card', 'person', 'team'],
        defaultWidth: 172,
        defaultHeight: 74,
        defaultLabel: 'Team Lead',
      },
    ],
  },
];

// Flat unique lookup map (first definition wins for shared core shapes)
export const SHAPE_BY_ID: Record<NodeShape, ShapeDefinition> = (() => {
  const map = {} as Record<NodeShape, ShapeDefinition>;
  for (const cat of SHAPE_CATEGORIES) {
    for (const s of cat.shapes) {
      if (!map[s.id]) {
        map[s.id] = s;
      }
    }
  }
  return map;
})();

export const ALL_VALID_SHAPES: readonly NodeShape[] = Object.keys(
  SHAPE_BY_ID
) as NodeShape[];

export function getShapeDefinition(shape: NodeShape): ShapeDefinition {
  return SHAPE_BY_ID[shape] ?? SHAPE_BY_ID.process;
}

export interface ExtendedShapeGeometry {
  mainPath: string;
  extraPaths: string[];
  filledExtras?: Array<{ d: string; fill?: string; opacity?: number }>;
  textOffsetY?: number;
  textOffsetX?: number;
  underlineText?: boolean;
  maxCharsPerLine?: number;
}

function f(n: number): string {
  return n.toFixed(1);
}

export function roundedRectPath(
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): string {
  const cr = Math.min(r, w / 2, h / 2);
  return [
    `M ${f(x + cr)} ${f(y)}`,
    `H ${f(x + w - cr)}`,
    `Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + cr)}`,
    `V ${f(y + h - cr)}`,
    `Q ${f(x + w)} ${f(y + h)} ${f(x + w - cr)} ${f(y + h)}`,
    `H ${f(x + cr)}`,
    `Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - cr)}`,
    `V ${f(y + cr)}`,
    `Q ${f(x)} ${f(y)} ${f(x + cr)} ${f(y)}`,
    'Z',
  ].join(' ');
}

function ellipsePath(cx: number, cy: number, rx: number, ry: number): string {
  return `M ${f(cx - rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 0 ${f(cx + rx)} ${f(cy)} A ${f(rx)} ${f(ry)} 0 1 0 ${f(cx - rx)} ${f(cy)} Z`;
}

function regularPolygonPath(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  sides: number,
  startAngleDeg = -90
): string {
  const pts: string[] = [];
  for (let i = 0; i < sides; i++) {
    const rad = ((startAngleDeg + (360 / sides) * i) * Math.PI) / 180;
    const px = cx + rx * Math.cos(rad);
    const py = cy + ry * Math.sin(rad);
    pts.push(`${i === 0 ? 'M' : 'L'} ${f(px)} ${f(py)}`);
  }
  return pts.join(' ') + ' Z';
}

export function getExtendedShapeGeometry(node: {
  shape: NodeShape;
  x: number;
  y: number;
  width: number;
  height: number;
}): ExtendedShapeGeometry {
  const w = Math.max(20, node.width);
  const h = Math.max(20, node.height);
  const cx = node.x;
  const cy = node.y;
  const x = cx - w / 2;
  const y = cy - h / 2;

  switch (node.shape) {
    /* ============ CORE / GENERAL ============ */
    case 'process':
      return { mainPath: roundedRectPath(x, y, w, h, 4), extraPaths: [] };

    case 'rounded-rect':
      return { mainPath: roundedRectPath(x, y, w, h, 16), extraPaths: [] };

    case 'terminator': {
      const r = h / 2;
      const mainPath = `M ${f(x + r)} ${f(y)} H ${f(x + w - r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + w - r)} ${f(y + h)} H ${f(x + r)} A ${f(r)} ${f(r)} 0 0 1 ${f(x + r)} ${f(y)} Z`;
      return { mainPath, extraPaths: [] };
    }

    case 'connector': {
      const r = Math.min(w, h) / 2;
      return {
        mainPath: ellipsePath(cx, cy, r, r),
        extraPaths: [],
        maxCharsPerLine: 12,
      };
    }

    case 'ellipse':
      return {
        mainPath: ellipsePath(cx, cy, w / 2, h / 2),
        extraPaths: [],
        maxCharsPerLine: 18,
      };

    case 'callout': {
      const tailH = Math.min(16, h * 0.24);
      const bodyH = h - tailH;
      const r = Math.min(12, bodyH / 3, w / 5);
      const tx1 = x + w * 0.24;
      const tx2 = x + w * 0.36;
      const tipX = x + w * 0.16;
      const mainPath = [
        `M ${f(x + r)} ${f(y)}`,
        `H ${f(x + w - r)}`,
        `Q ${f(x + w)} ${f(y)} ${f(x + w)} ${f(y + r)}`,
        `V ${f(y + bodyH - r)}`,
        `Q ${f(x + w)} ${f(y + bodyH)} ${f(x + w - r)} ${f(y + bodyH)}`,
        `H ${f(tx2)}`,
        `L ${f(tipX)} ${f(y + h)}`,
        `L ${f(tx1)} ${f(y + bodyH)}`,
        `H ${f(x + r)}`,
        `Q ${f(x)} ${f(y + bodyH)} ${f(x)} ${f(y + bodyH - r)}`,
        `V ${f(y + r)}`,
        `Q ${f(x)} ${f(y)} ${f(x + r)} ${f(y)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: -tailH * 0.42 };
    }

    case 'sticky-note': {
      const fold = Math.min(22, w * 0.22, h * 0.24);
      const mainPath = [
        `M ${f(x)} ${f(y)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h - fold)}`,
        `L ${f(x + w - fold)} ${f(y + h)}`,
        `H ${f(x)}`,
        'Z',
      ].join(' ');
      const foldPath = `M ${f(x + w - fold)} ${f(y + h)} V ${f(y + h - fold)} H ${f(x + w)}`;
      const foldFill = `M ${f(x + w - fold)} ${f(y + h)} L ${f(x + w - fold)} ${f(y + h - fold)} L ${f(x + w)} ${f(y + h - fold)} Z`;
      return {
        mainPath,
        extraPaths: [foldPath],
        filledExtras: [{ d: foldFill, fill: '#111111', opacity: 0.12 }],
      };
    }

    /* ============ BASIC ============ */
    case 'triangle': {
      const mainPath = `M ${f(cx)} ${f(y)} L ${f(x + w)} ${f(y + h)} L ${f(x)} ${f(y + h)} Z`;
      return {
        mainPath,
        extraPaths: [],
        textOffsetY: h * 0.17,
        maxCharsPerLine: 13,
      };
    }

    case 'decision': {
      const mainPath = `M ${f(cx)} ${f(y)} L ${f(x + w)} ${f(cy)} L ${f(cx)} ${f(y + h)} L ${f(x)} ${f(cy)} Z`;
      return { mainPath, extraPaths: [], maxCharsPerLine: 15 };
    }

    case 'pentagon':
      return {
        mainPath: regularPolygonPath(cx, cy + h * 0.03, w / 2, h / 2, 5, -90),
        extraPaths: [],
        textOffsetY: h * 0.05,
        maxCharsPerLine: 14,
      };

    case 'hexagon': {
      const inset = Math.min(26, w * 0.24);
      const mainPath = [
        `M ${f(x + inset)} ${f(y)}`,
        `L ${f(x + w - inset)} ${f(y)}`,
        `L ${f(x + w)} ${f(cy)}`,
        `L ${f(x + w - inset)} ${f(y + h)}`,
        `L ${f(x + inset)} ${f(y + h)}`,
        `L ${f(x)} ${f(cy)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], maxCharsPerLine: 16 };
    }

    case 'octagon': {
      const cutX = w * 0.28;
      const cutY = h * 0.28;
      const mainPath = [
        `M ${f(x + cutX)} ${f(y)}`,
        `H ${f(x + w - cutX)}`,
        `L ${f(x + w)} ${f(y + cutY)}`,
        `V ${f(y + h - cutY)}`,
        `L ${f(x + w - cutX)} ${f(y + h)}`,
        `H ${f(x + cutX)}`,
        `L ${f(x)} ${f(y + h - cutY)}`,
        `V ${f(y + cutY)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], maxCharsPerLine: 14 };
    }

    case 'star': {
      const outerRx = w / 2;
      const outerRy = h / 2;
      const innerRx = outerRx * 0.44;
      const innerRy = outerRy * 0.44;
      const pts: string[] = [];
      for (let i = 0; i < 10; i++) {
        const rad = ((-90 + i * 36) * Math.PI) / 180;
        const rx = i % 2 === 0 ? outerRx : innerRx;
        const ry = i % 2 === 0 ? outerRy : innerRy;
        const px = cx + rx * Math.cos(rad);
        const py = cy + ry * Math.sin(rad);
        pts.push(`${i === 0 ? 'M' : 'L'} ${f(px)} ${f(py)}`);
      }
      return {
        mainPath: pts.join(' ') + ' Z',
        extraPaths: [],
        textOffsetY: h * 0.04,
        maxCharsPerLine: 10,
      };
    }

    case 'io': {
      const skew = Math.min(20, (w / 2) * 0.28);
      const mainPath = `M ${f(x + skew)} ${f(y)} L ${f(x + w)} ${f(y)} L ${f(x + w - skew)} ${f(y + h)} L ${f(x)} ${f(y + h)} Z`;
      return { mainPath, extraPaths: [] };
    }

    case 'trapezoid': {
      const inset = Math.min(22, w * 0.18);
      const mainPath = `M ${f(x + inset)} ${f(y)} L ${f(x + w - inset)} ${f(y)} L ${f(x + w)} ${f(y + h)} L ${f(x)} ${f(y + h)} Z`;
      return { mainPath, extraPaths: [], textOffsetY: h * 0.04 };
    }

    case 'cross': {
      const armX = w * 0.32;
      const armY = h * 0.32;
      const mainPath = [
        `M ${f(x + armX)} ${f(y)}`,
        `H ${f(x + w - armX)}`,
        `V ${f(y + armY)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h - armY)}`,
        `H ${f(x + w - armX)}`,
        `V ${f(y + h)}`,
        `H ${f(x + armX)}`,
        `V ${f(y + h - armY)}`,
        `H ${f(x)}`,
        `V ${f(y + armY)}`,
        `H ${f(x + armX)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], maxCharsPerLine: 10 };
    }

    /* ============ FLOWCHART ============ */
    case 'database': {
      const rx = w / 2;
      const ry = Math.min(12, h * 0.16);
      const topY = y + ry;
      const botY = y + h - ry;
      const mainPath = [
        `M ${f(x)} ${f(topY)}`,
        `A ${f(rx)} ${f(ry)} 0 0 1 ${f(x + w)} ${f(topY)}`,
        `V ${f(botY)}`,
        `A ${f(rx)} ${f(ry)} 0 0 1 ${f(x)} ${f(botY)}`,
        'Z',
      ].join(' ');
      const topCurve = `M ${f(x)} ${f(topY)} A ${f(rx)} ${f(ry)} 0 0 0 ${f(x + w)} ${f(topY)}`;
      return { mainPath, extraPaths: [topCurve], textOffsetY: ry * 0.55 };
    }

    case 'subroutine': {
      const inset = Math.min(14, w * 0.12);
      const mainPath = roundedRectPath(x, y, w, h, 8);
      const leftBar = `M ${f(x + inset)} ${f(y)} V ${f(y + h)}`;
      const rightBar = `M ${f(x + w - inset)} ${f(y)} V ${f(y + h)}`;
      return { mainPath, extraPaths: [leftBar, rightBar] };
    }

    case 'preparation': {
      const inset = Math.min(20, (w / 2) * 0.32);
      const mainPath = [
        `M ${f(x + inset)} ${f(y)}`,
        `L ${f(x + w - inset)} ${f(y)}`,
        `L ${f(x + w)} ${f(cy)}`,
        `L ${f(x + w - inset)} ${f(y + h)}`,
        `L ${f(x + inset)} ${f(y + h)}`,
        `L ${f(x)} ${f(cy)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [] };
    }

    case 'document': {
      const wave = Math.min(14, h * 0.2);
      const botY = y + h - wave * 0.5;
      const mainPath = [
        `M ${f(x)} ${f(y)}`,
        `H ${f(x + w)}`,
        `V ${f(botY - wave * 0.2)}`,
        `C ${f(x + w * 0.72)} ${f(botY - wave * 1.1)}, ${f(x + w * 0.34)} ${f(y + h + wave * 0.45)}, ${f(x)} ${f(botY)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: -wave * 0.35 };
    }

    case 'multi-document': {
      const off = Math.min(8, w * 0.06, h * 0.1);
      const fw = w - off * 2;
      const fh = h - off * 2;
      const fx = x;
      const fy = y + off * 2;
      const wave = Math.min(11, fh * 0.18);
      const botY = fy + fh - wave * 0.5;
      const frontPath = [
        `M ${f(fx)} ${f(fy)}`,
        `H ${f(fx + fw)}`,
        `V ${f(botY - wave * 0.2)}`,
        `C ${f(fx + fw * 0.72)} ${f(botY - wave * 1.1)}, ${f(fx + fw * 0.34)} ${f(fy + fh + wave * 0.45)}, ${f(fx)} ${f(botY)}`,
        'Z',
      ].join(' ');
      const midTab = `M ${f(x + off)} ${f(fy)} V ${f(y + off)} H ${f(x + w - off)} V ${f(fy + fh - off)}`;
      const backTab = `M ${f(x + off * 2)} ${f(y + off)} V ${f(y)} H ${f(x + w)} V ${f(fy + fh - off * 2)}`;
      return {
        mainPath: frontPath,
        extraPaths: [midTab, backTab],
        textOffsetX: -off * 0.8,
        textOffsetY: off * 0.5,
      };
    }

    case 'manual-input': {
      const slope = Math.min(16, h * 0.28);
      const mainPath = `M ${f(x)} ${f(y + slope)} L ${f(x + w)} ${f(y)} V ${f(y + h)} H ${f(x)} Z`;
      return { mainPath, extraPaths: [], textOffsetY: slope * 0.35 };
    }

    case 'delay': {
      const r = h / 2;
      const straightX = Math.max(x + 6, x + w - r);
      const mainPath = `M ${f(x)} ${f(y)} H ${f(straightX)} A ${f(r)} ${f(r)} 0 0 1 ${f(straightX)} ${f(y + h)} H ${f(x)} Z`;
      return { mainPath, extraPaths: [], textOffsetX: -r * 0.14 };
    }

    case 'off-page': {
      const tipH = h * 0.34;
      const mainPath = [
        `M ${f(x)} ${f(y)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h - tipH)}`,
        `L ${f(cx)} ${f(y + h)}`,
        `L ${f(x)} ${f(y + h - tipH)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: -tipH * 0.28 };
    }

    /* ============ ARROWS ============ */
    case 'arrow-right': {
      const headW = Math.min(34, w * 0.34);
      const shaftInset = h * 0.22;
      const mainPath = [
        `M ${f(x)} ${f(y + shaftInset)}`,
        `H ${f(x + w - headW)}`,
        `V ${f(y)}`,
        `L ${f(x + w)} ${f(cy)}`,
        `L ${f(x + w - headW)} ${f(y + h)}`,
        `V ${f(y + h - shaftInset)}`,
        `H ${f(x)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetX: -headW * 0.2 };
    }

    case 'arrow-left': {
      const headW = Math.min(34, w * 0.34);
      const shaftInset = h * 0.22;
      const mainPath = [
        `M ${f(x)} ${f(cy)}`,
        `L ${f(x + headW)} ${f(y)}`,
        `V ${f(y + shaftInset)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h - shaftInset)}`,
        `H ${f(x + headW)}`,
        `V ${f(y + h)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetX: headW * 0.2 };
    }

    case 'arrow-up': {
      const headH = Math.min(36, h * 0.36);
      const shaftInset = w * 0.22;
      const mainPath = [
        `M ${f(cx)} ${f(y)}`,
        `L ${f(x + w)} ${f(y + headH)}`,
        `H ${f(x + w - shaftInset)}`,
        `V ${f(y + h)}`,
        `H ${f(x + shaftInset)}`,
        `V ${f(y + headH)}`,
        `H ${f(x)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: headH * 0.22, maxCharsPerLine: 11 };
    }

    case 'arrow-down': {
      const headH = Math.min(36, h * 0.36);
      const shaftInset = w * 0.22;
      const mainPath = [
        `M ${f(x + shaftInset)} ${f(y)}`,
        `H ${f(x + w - shaftInset)}`,
        `V ${f(y + h - headH)}`,
        `H ${f(x + w)}`,
        `L ${f(cx)} ${f(y + h)}`,
        `L ${f(x)} ${f(y + h - headH)}`,
        `H ${f(x + shaftInset)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: -headH * 0.22, maxCharsPerLine: 11 };
    }

    case 'arrow-double': {
      const headW = Math.min(28, w * 0.24);
      const shaftInset = h * 0.22;
      const mainPath = [
        `M ${f(x)} ${f(cy)}`,
        `L ${f(x + headW)} ${f(y)}`,
        `V ${f(y + shaftInset)}`,
        `H ${f(x + w - headW)}`,
        `V ${f(y)}`,
        `L ${f(x + w)} ${f(cy)}`,
        `L ${f(x + w - headW)} ${f(y + h)}`,
        `V ${f(y + h - shaftInset)}`,
        `H ${f(x + headW)}`,
        `V ${f(y + h)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [] };
    }

    case 'arrow-curved': {
      // Crisp Neo-Brutalist curved U-return block arrow
      const t = Math.min(20, h * 0.26);
      const headW = Math.min(24, w * 0.22);
      const headExtra = Math.min(10, h * 0.14);
      const rx = w * 0.28;
      const mainPath = [
        `M ${f(x + headW)} ${f(y + h - t - headExtra)}`,
        `L ${f(x)} ${f(y + h - t / 2 - headExtra * 0.2)}`,
        `L ${f(x + headW)} ${f(y + h)}`,
        `V ${f(y + h - headExtra * 0.45)}`,
        `H ${f(x + w - rx)}`,
        `C ${f(x + w + 2)} ${f(y + h - headExtra * 0.45)}, ${f(x + w + 2)} ${f(y)}, ${f(x + w - rx)} ${f(y)}`,
        `H ${f(x + w * 0.16)}`,
        `V ${f(y + t)}`,
        `H ${f(x + w - rx)}`,
        `C ${f(x + w - t)} ${f(y + t)}, ${f(x + w - t)} ${f(y + h - t - headExtra * 0.45)}, ${f(x + w - rx)} ${f(y + h - t - headExtra * 0.45)}`,
        `H ${f(x + headW)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: 0, maxCharsPerLine: 14 };
    }

    case 'chevron': {
      const tip = Math.min(24, w * 0.2);
      const mainPath = [
        `M ${f(x)} ${f(y)}`,
        `H ${f(x + w - tip)}`,
        `L ${f(x + w)} ${f(cy)}`,
        `L ${f(x + w - tip)} ${f(y + h)}`,
        `H ${f(x)}`,
        `L ${f(x + tip)} ${f(cy)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetX: tip * 0.12 };
    }

    /* ============ ENTITY RELATION (ERD) ============ */
    case 'erd-entity':
      return { mainPath: roundedRectPath(x, y, w, h, 2), extraPaths: [] };

    case 'erd-weak-entity': {
      const gap = 6;
      const mainPath = roundedRectPath(x, y, w, h, 2);
      const inner = roundedRectPath(
        x + gap,
        y + gap,
        Math.max(8, w - gap * 2),
        Math.max(8, h - gap * 2),
        1
      );
      return { mainPath, extraPaths: [inner] };
    }

    case 'erd-attribute':
      return {
        mainPath: ellipsePath(cx, cy, w / 2, h / 2),
        extraPaths: [],
        maxCharsPerLine: 16,
      };

    case 'erd-key-attribute':
      return {
        mainPath: ellipsePath(cx, cy, w / 2, h / 2),
        extraPaths: [],
        underlineText: true,
        maxCharsPerLine: 16,
      };

    case 'erd-multivalued': {
      const gap = 5.5;
      const mainPath = ellipsePath(cx, cy, w / 2, h / 2);
      const inner = ellipsePath(
        cx,
        cy,
        Math.max(6, w / 2 - gap),
        Math.max(6, h / 2 - gap)
      );
      return { mainPath, extraPaths: [inner], maxCharsPerLine: 14 };
    }

    case 'erd-relationship': {
      const mainPath = `M ${f(cx)} ${f(y)} L ${f(x + w)} ${f(cy)} L ${f(cx)} ${f(y + h)} L ${f(x)} ${f(cy)} Z`;
      return { mainPath, extraPaths: [], maxCharsPerLine: 13 };
    }

    /* ============ UML ============ */
    case 'uml-class': {
      const headerH = Math.max(24, Math.min(34, h * 0.3));
      const div2Y = y + headerH + (h - headerH) * 0.52;
      const mainPath = roundedRectPath(x, y, w, h, 4);
      const line1 = `M ${f(x)} ${f(y + headerH)} H ${f(x + w)}`;
      const line2 = `M ${f(x)} ${f(div2Y)} H ${f(x + w)}`;
      const headerBand = `M ${f(x + 2)} ${f(y + 2)} H ${f(x + w - 2)} V ${f(y + headerH)} H ${f(x + 2)} Z`;
      return {
        mainPath,
        extraPaths: [line1, line2],
        filledExtras: [{ d: headerBand, fill: '#111111', opacity: 0.08 }],
        textOffsetY: -(h / 2 - headerH / 2),
      };
    }

    case 'uml-actor': {
      const headR = Math.min(13, h * 0.13, w * 0.22);
      const headCy = y + headR + 4;
      const neckY = headCy + headR;
      const armY = neckY + h * 0.13;
      const hipY = neckY + h * 0.34;
      const footY = y + h - 22;
      const armSpan = Math.min(24, w * 0.32);
      const legSpan = Math.min(18, w * 0.24);
      const headPath = ellipsePath(cx, headCy, headR, headR);
      const body = `M ${f(cx)} ${f(neckY)} V ${f(hipY)}`;
      const arms = `M ${f(cx - armSpan)} ${f(armY)} H ${f(cx + armSpan)}`;
      const legs = `M ${f(cx - legSpan)} ${f(footY)} L ${f(cx)} ${f(hipY)} L ${f(cx + legSpan)} ${f(footY)}`;
      return {
        mainPath: headPath,
        extraPaths: [body, arms, legs],
        textOffsetY: h / 2 - 10,
        maxCharsPerLine: 15,
      };
    }

    case 'uml-usecase':
      return {
        mainPath: ellipsePath(cx, cy, w / 2, h / 2),
        extraPaths: [],
        maxCharsPerLine: 18,
      };

    case 'uml-package': {
      const tabW = Math.min(64, w * 0.42);
      const tabH = Math.min(20, h * 0.24);
      const mainPath = [
        `M ${f(x)} ${f(y)}`,
        `H ${f(x + tabW)}`,
        `L ${f(x + tabW + 8)} ${f(y + tabH)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h)}`,
        `H ${f(x)}`,
        'Z',
      ].join(' ');
      const divider = `M ${f(x)} ${f(y + tabH)} H ${f(x + tabW + 8)}`;
      return { mainPath, extraPaths: [divider], textOffsetY: tabH * 0.42 };
    }

    case 'uml-component': {
      const nubW = Math.min(18, w * 0.14);
      const nubH = Math.min(11, h * 0.16);
      const bodyX = x + nubW * 0.5;
      const bodyW = w - nubW * 0.5;
      const mainPath = roundedRectPath(bodyX, y, bodyW, h, 4);
      const nub1 = roundedRectPath(x, y + h * 0.22, nubW, nubH, 2);
      const nub2 = roundedRectPath(x, y + h * 0.62, nubW, nubH, 2);
      return {
        mainPath,
        extraPaths: [nub1, nub2],
        filledExtras: [
          { d: nub1, opacity: 1 },
          { d: nub2, opacity: 1 },
        ],
        textOffsetX: nubW * 0.25,
      };
    }

    case 'uml-interface': {
      const r = Math.min(22, w * 0.24, h * 0.26);
      const topCy = y + r + 4;
      const mainPath = ellipsePath(cx, topCy, r, r);
      const stem = `M ${f(cx)} ${f(topCy + r)} V ${f(y + h - 22)}`;
      return {
        mainPath,
        extraPaths: [stem],
        textOffsetY: h / 2 - 10,
        maxCharsPerLine: 16,
      };
    }

    case 'uml-node': {
      const depth = Math.min(14, w * 0.12, h * 0.2);
      const mainPath = [
        `M ${f(x)} ${f(y + depth)}`,
        `L ${f(x + depth)} ${f(y)}`,
        `H ${f(x + w)}`,
        `V ${f(y + h - depth)}`,
        `L ${f(x + w - depth)} ${f(y + h)}`,
        `H ${f(x)}`,
        'Z',
      ].join(' ');
      const topEdge = `M ${f(x)} ${f(y + depth)} H ${f(x + w - depth)} L ${f(x + w)} ${f(y)}`;
      const sideEdge = `M ${f(x + w - depth)} ${f(y + depth)} V ${f(y + h)}`;
      const topShade = `M ${f(x)} ${f(y + depth)} L ${f(x + depth)} ${f(y)} H ${f(x + w)} L ${f(x + w - depth)} ${f(y + depth)} Z`;
      const rightShade = `M ${f(x + w - depth)} ${f(y + depth)} L ${f(x + w)} ${f(y)} V ${f(y + h - depth)} L ${f(x + w - depth)} ${f(y + h)} Z`;
      return {
        mainPath,
        extraPaths: [topEdge, sideEdge],
        filledExtras: [
          { d: topShade, fill: '#111111', opacity: 0.08 },
          { d: rightShade, fill: '#111111', opacity: 0.14 },
        ],
        textOffsetX: -depth * 0.4,
        textOffsetY: depth * 0.4,
      };
    }

    /* ============ ADVANCED / CLOUD ============ */
    case 'cloud-server': {
      const mainPath = roundedRectPath(x, y, w, h, 8);
      const slot1 = y + h * 0.33;
      const slot2 = y + h * 0.66;
      const line1 = `M ${f(x)} ${f(slot1)} H ${f(x + w)}`;
      const line2 = `M ${f(x)} ${f(slot2)} H ${f(x + w)}`;
      const led1 = ellipsePath(x + 14, y + h * 0.165, 3.2, 3.2);
      const led2 = ellipsePath(x + 25, y + h * 0.165, 3.2, 3.2);
      const vent = `M ${f(x + w - 34)} ${f(y + h * 0.165)} H ${f(x + w - 12)}`;
      return {
        mainPath,
        extraPaths: [line1, line2, vent],
        filledExtras: [
          { d: led1, fill: '#111111', opacity: 0.75 },
          { d: led2, fill: '#111111', opacity: 0.35 },
        ],
        textOffsetY: h * 0.16,
      };
    }

    case 'cloud': {
      // Smooth geometric cloud silhouette scaling cleanly with (x, y, w, h)
      const mainPath = [
        `M ${f(x + w * 0.24)} ${f(y + h * 0.86)}`,
        `H ${f(x + w * 0.78)}`,
        `C ${f(x + w * 0.96)} ${f(y + h * 0.86)}, ${f(x + w * 1.02)} ${f(y + h * 0.56)}, ${f(x + w * 0.86)} ${f(y + h * 0.44)}`,
        `C ${f(x + w * 0.88)} ${f(y + h * 0.18)}, ${f(x + w * 0.64)} ${f(y + h * 0.04)}, ${f(x + w * 0.46)} ${f(y + h * 0.18)}`,
        `C ${f(x + w * 0.34)} ${f(y + h * 0.06)}, ${f(x + w * 0.12)} ${f(y + h * 0.18)}, ${f(x + w * 0.15)} ${f(y + h * 0.42)}`,
        `C ${f(x - w * 0.02)} ${f(y + h * 0.48)}, ${f(x + w * 0.02)} ${f(y + h * 0.86)}, ${f(x + w * 0.24)} ${f(y + h * 0.86)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: h * 0.08, maxCharsPerLine: 16 };
    }

    case 'browser': {
      const barH = Math.max(18, Math.min(26, h * 0.25));
      const mainPath = roundedRectPath(x, y, w, h, 8);
      const barLine = `M ${f(x)} ${f(y + barH)} H ${f(x + w)}`;
      const dotY = y + barH / 2;
      const dot1 = ellipsePath(x + 12, dotY, 3, 3);
      const dot2 = ellipsePath(x + 22, dotY, 3, 3);
      const dot3 = ellipsePath(x + 32, dotY, 3, 3);
      const barBg = `M ${f(x + 2)} ${f(y + 2)} H ${f(x + w - 2)} V ${f(y + barH)} H ${f(x + 2)} Z`;
      return {
        mainPath,
        extraPaths: [barLine],
        filledExtras: [
          { d: barBg, fill: '#111111', opacity: 0.07 },
          { d: dot1, fill: '#111111', opacity: 0.7 },
          { d: dot2, fill: '#111111', opacity: 0.45 },
          { d: dot3, fill: '#111111', opacity: 0.25 },
        ],
        textOffsetY: barH * 0.46,
      };
    }

    case 'mobile': {
      const r = Math.min(18, w * 0.22);
      const topBar = Math.min(20, h * 0.16);
      const botBar = Math.min(20, h * 0.16);
      const mainPath = roundedRectPath(x, y, w, h, r);
      const topLine = `M ${f(x)} ${f(y + topBar)} H ${f(x + w)}`;
      const botLine = `M ${f(x)} ${f(y + h - botBar)} H ${f(x + w)}`;
      const speaker = `M ${f(cx - 12)} ${f(y + topBar * 0.5)} H ${f(cx + 12)}`;
      const homePill = `M ${f(cx - 14)} ${f(y + h - botBar * 0.5)} H ${f(cx + 14)}`;
      return {
        mainPath,
        extraPaths: [topLine, botLine, speaker, homePill],
        maxCharsPerLine: 13,
      };
    }

    case 'shield': {
      const mainPath = [
        `M ${f(cx)} ${f(y)}`,
        `L ${f(x + w)} ${f(y + h * 0.18)}`,
        `V ${f(y + h * 0.48)}`,
        `C ${f(x + w)} ${f(y + h * 0.76)}, ${f(cx + w * 0.16)} ${f(y + h * 0.92)}, ${f(cx)} ${f(y + h)}`,
        `C ${f(cx - w * 0.16)} ${f(y + h * 0.92)}, ${f(x)} ${f(y + h * 0.76)}, ${f(x)} ${f(y + h * 0.48)}`,
        `V ${f(y + h * 0.18)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: -h * 0.04, maxCharsPerLine: 13 };
    }

    case 'folder': {
      const tabW = Math.min(58, w * 0.4);
      const tabH = Math.min(16, h * 0.2);
      const r = 6;
      const mainPath = [
        `M ${f(x + r)} ${f(y)}`,
        `H ${f(x + tabW)}`,
        `L ${f(x + tabW + 10)} ${f(y + tabH)}`,
        `H ${f(x + w - r)}`,
        `Q ${f(x + w)} ${f(y + tabH)} ${f(x + w)} ${f(y + tabH + r)}`,
        `V ${f(y + h - r)}`,
        `Q ${f(x + w)} ${f(y + h)} ${f(x + w - r)} ${f(y + h)}`,
        `H ${f(x + r)}`,
        `Q ${f(x)} ${f(y + h)} ${f(x)} ${f(y + h - r)}`,
        `V ${f(y + r)}`,
        `Q ${f(x)} ${f(y)} ${f(x + r)} ${f(y)}`,
        'Z',
      ].join(' ');
      return { mainPath, extraPaths: [], textOffsetY: tabH * 0.4 };
    }

    case 'user-card': {
      const mainPath = roundedRectPath(x, y, w, h, 12);
      const avR = Math.min(15, h * 0.28);
      const avCx = x + 26;
      const avCy = cy;
      const avatarRing = ellipsePath(avCx, avCy, avR, avR);
      const head = ellipsePath(avCx, avCy - avR * 0.24, avR * 0.34, avR * 0.34);
      const shoulders = `M ${f(avCx - avR * 0.58)} ${f(avCy + avR * 0.62)} Q ${f(avCx)} ${f(avCy + avR * 0.08)} ${f(avCx + avR * 0.58)} ${f(avCy + avR * 0.62)}`;
      return {
        mainPath,
        extraPaths: [avatarRing, head, shoulders],
        textOffsetX: 16,
        maxCharsPerLine: 15,
      };
    }

    default:
      return { mainPath: roundedRectPath(x, y, w, h, 10), extraPaths: [] };
  }
}
