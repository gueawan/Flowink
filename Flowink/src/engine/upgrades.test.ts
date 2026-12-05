import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canRedo,
  canUndo,
  createHistory,
  MAX_HISTORY_SIZE,
  pushHistory,
  redoHistory,
  replacePresent,
  undoHistory,
} from './history';
import { decodeProjectFromHash, encodeProjectToHash } from '../utils/share';
import { getDefaultProject } from '../utils/storage';
import {
  buildFlowInkAiPrompt,
  extractJsonObject,
  importFlowInkJson,
  looksLikeJsonPaste,
  SAMPLE_FLOWINK_JSON,
} from './jsonImport';
import {
  computeDiagramLayout,
  computeFreeLineRoute,
  measureFloatingText,
  snapshotLockedPositions,
} from './layout';
import { parseDiagram } from './parser';
import { buildStandaloneSvg } from '../utils/svgBuilder';
import {
  parseImportedProjectJson,
  sanitizeProjectFilename,
} from '../utils/exporter';
import { DIAGRAM_THEMES } from '../data/templates';
import { FloatingText, FreeLine } from '../types/diagram';
import { getTranslations, LANGUAGES } from '../i18n/translations';

test('HistoryStack enforces 50-snapshot cap, supports undo/redo, and clears future on branch', () => {
  let stack = createHistory({ count: 0 });
  assert.equal(canUndo(stack), false);
  assert.equal(canRedo(stack), false);

  for (let i = 1; i <= 60; i++) {
    stack = pushHistory(stack, { count: i });
  }
  assert.equal(stack.present.count, 60);
  assert.equal(stack.past.length, MAX_HISTORY_SIZE);
  assert.equal(canUndo(stack), true);

  stack = undoHistory(stack);
  assert.equal(stack.present.count, 59);
  assert.equal(canRedo(stack), true);

  stack = redoHistory(stack);
  assert.equal(stack.present.count, 60);

  // Branching clears redo stack
  stack = undoHistory(stack);
  stack = pushHistory(stack, { count: 999 });
  assert.equal(canRedo(stack), false);
  assert.equal(stack.present.count, 999);

  // replacePresent updates in place without growing past
  const pastLenBefore = stack.past.length;
  stack = replacePresent(stack, { count: 1000 });
  assert.equal(stack.past.length, pastLenBefore);
  assert.equal(stack.present.count, 1000);
});

test('Share Link lz-string round-trip preserves code, nodeSizes, groups, texts, and handles corrupted hashes safely', () => {
  const sampleText: FloatingText = {
    id: 'txt-hero',
    content: 'Architecture Overview\nVersion 2',
    x: 120,
    y: 24,
    width: 280,
    fontSize: 28,
    fontFamily: 'Syne',
    color: '#111111',
    bold: true,
    italic: false,
    underline: true,
    uppercase: false,
    align: 'center',
    boxStyle: 'badge',
    boxFill: '#C6F662',
    rotation: -6,
    opacity: 0.95,
  };

  const project = {
    ...getDefaultProject(),
    code: '([Mulai]) -> {Cek Valid?}\n{Cek Valid?} -- Ya --> [(User DB)] -> ([Selesai])',
    direction: 'LR' as const,
    nodeSizes: { 'cek-valid': { width: 220, height: 110 } },
    groups: [
      {
        id: 'grp-1',
        label: 'Backend',
        x: 40,
        y: 60,
        width: 340,
        height: 220,
        tint: 'lavender' as const,
      },
    ],
    texts: [sampleText],
  };

  const encoded = encodeProjectToHash(project);
  assert.ok(encoded.hash.startsWith('#flow='));
  assert.equal(encoded.isLong, false);

  const decoded = decodeProjectFromHash(encoded.hash);
  assert.equal(decoded.corrupted, false);
  assert.ok(decoded.project);
  assert.equal(decoded.project.code, project.code);
  assert.equal(decoded.project.direction, 'LR');
  assert.deepEqual(decoded.project.nodeSizes, project.nodeSizes);
  assert.deepEqual(decoded.project.groups, project.groups);
  assert.deepEqual(decoded.project.texts, [sampleText]);

  const bad = decodeProjectFromHash('#flow=not_valid_compressed_data!!!');
  assert.equal(bad.corrupted, true);
  assert.equal(bad.project, null);
});

test('All 12 UI languages provide complete non-empty translation strings', () => {
  const enKeys = Object.keys(getTranslations('en')).sort();
  assert.equal(LANGUAGES.length, 12);

  for (const lang of LANGUAGES) {
    const dict = getTranslations(lang.code);
    const keys = Object.keys(dict).sort();
    assert.deepEqual(keys, enKeys, `Language ${lang.code} must match English keys`);
    for (const k of enKeys) {
      const val = dict[k as keyof typeof dict];
      assert.equal(typeof val, 'string');
      assert.ok(val.trim().length > 0, `Empty translation for ${lang.code}.${k}`);
    }
  }
});

test('AI JSON prompt builder includes strict flowink-v1 schema and optional topic', () => {
  const genericPrompt = buildFlowInkAiPrompt();
  assert.ok(genericPrompt.includes('"format": "flowink-v1"'));
  assert.ok(genericPrompt.includes('terminator'));
  assert.ok(genericPrompt.includes('Playfair Display'));

  const topicPrompt = buildFlowInkAiPrompt('Hospital triage workflow');
  assert.ok(topicPrompt.includes('Hospital triage workflow'));
});

test('JSON extractor and smart importer handle fenced AI replies, conversational prose, trailing commas, and partial fields', () => {
  const wrappedAiReply = `Sure! Here is your flowchart in FlowInk JSON format:

\`\`\`json
{
  "format": "flowink-v1",
  "direction": "LR",
  "nodes": [
    { "id": "a", "label": "Start Order", "shape": "terminator", "fill": "#C6F662" },
    { "id": "b", "label": "Charge Card", "shape": "process", "fill": "#FFD17A" },
    { "id": "c", "label": "Order DB", "shape": "database" },
  ],
  "edges": [
    { "from": "a", "to": "b", "label": "Submit", "style": "thick", "arrow": "end" },
    { "from": "b", "to": "c", "style": "dashed", "arrow": "both" },
  ],
  "groups": [
    { "id": "g1", "label": "Payments", "nodeIds": ["b", "c"], "color": "#B6A1FF" }
  ],
  "texts": [
    { "id": "t1", "content": "Checkout Flow", "x": 40, "y": -40, "fontSize": 28, "fontFamily": "Syne", "bold": true, "boxStyle": "badge" }
  ]
}
\`\`\`

Hope that helps!`;

  assert.equal(looksLikeJsonPaste(wrappedAiReply), true);
  assert.equal(looksLikeJsonPaste('([Start]) -> [Process] -> ([End])'), false);

  const extracted = extractJsonObject(wrappedAiReply);
  assert.ok(extracted && extracted.startsWith('{') && extracted.endsWith('}'));

  const res = importFlowInkJson(wrappedAiReply, getDefaultProject());
  assert.equal(res.ok, true);
  if (res.ok) {
    assert.equal(res.project.mode, 'flowchart');
    assert.equal(res.project.direction, 'LR');
    assert.ok(res.project.code.includes('([Start Order])'));
    assert.ok(res.project.code.includes('[(Order DB)]'));
    assert.equal(res.project.groups.length, 1);
    assert.equal(res.project.groups[0].label, 'Payments');
    assert.equal(res.project.groups[0].tint, 'lavender');
    assert.ok(res.project.groups[0].width >= 160);
    assert.equal(res.project.texts.length, 1);
    assert.equal(res.project.texts[0].content, 'Checkout Flow');
    assert.equal(res.project.texts[0].boxStyle, 'badge');
    assert.equal(res.project.nodeStyles['start-order']?.fill, '#C6F662');
  }

  // Sample JSON must always import cleanly
  const sampleRes = importFlowInkJson(SAMPLE_FLOWINK_JSON, getDefaultProject());
  assert.equal(sampleRes.ok, true);

  // Genuinely malformed JSON returns friendly error without crashing
  const malformed = importFlowInkJson('{ "nodes": [ broken json', getDefaultProject());
  assert.equal(malformed.ok, false);
  if (!malformed.ok) {
    assert.ok(malformed.error.length > 5);
  }
});

test('FloatingText measurement and standalone SVG export include fonts, boxes, rotation, and bounds', () => {
  const txt: FloatingText = {
    id: 'txt-1',
    content: 'System Title',
    x: 50,
    y: -60,
    width: 260,
    fontSize: 32,
    fontFamily: 'Playfair Display',
    color: '#111111',
    bold: true,
    italic: true,
    underline: false,
    uppercase: true,
    align: 'center',
    boxStyle: 'badge',
    boxFill: '#FFD17A',
    rotation: 12,
    opacity: 0.9,
  };

  const measured = measureFloatingText(txt);
  assert.ok(measured.width > 120);
  assert.ok(measured.height > 40);
  assert.equal(measured.lines[0], 'SYSTEM TITLE');

  const parsed = parseDiagram('([Start]) -> [Done]', 'flowchart');
  const layout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    texts: [txt],
  });
  assert.ok(layout.bounds.minY <= -60);

  const { svg } = buildStandaloneSvg({
    layout,
    theme: DIAGRAM_THEMES['neo-pop'],
    mode: 'flowchart',
    nodeStyles: {},
    edgeStyles: {},
    groups: [],
    texts: [txt],
    backgroundColor: '#FFFDF7',
  });
  assert.ok(svg.includes('id="flowink-texts"'));
  assert.ok(svg.includes('SYSTEM TITLE'));
  assert.ok(svg.includes('Playfair Display'));
  assert.ok(svg.includes('rotate(12.0'));
});

test('V5 Shape Library covers 7 categories and 52 valid SVG shapes', async () => {
  const { SHAPE_CATEGORIES, ALL_VALID_SHAPES, getExtendedShapeGeometry } = await import(
    '../data/shapes'
  );
  assert.equal(SHAPE_CATEGORIES.length, 7);
  assert.ok(ALL_VALID_SHAPES.length >= 50);

  for (const shape of ALL_VALID_SHAPES) {
    const geom = getExtendedShapeGeometry({
      shape,
      x: 100,
      y: 100,
      width: 160,
      height: 80,
    });
    assert.ok(
      typeof geom.mainPath === 'string' && geom.mainPath.length > 5,
      `Shape ${shape} must return a valid mainPath`
    );
    assert.ok(Array.isArray(geom.extraPaths));
  }
});

test('V5 Templates (17), 12 Themes + Custom Palette, and MS/AR languages are complete and valid', async () => {
  const {
    STARTER_TEMPLATES,
    THEME_LIST,
    DEFAULT_CUSTOM_PALETTE,
    buildCustomTheme,
    resolveActiveTheme,
  } = await import('../data/templates');

  assert.equal(STARTER_TEMPLATES.length, 17);
  for (const tpl of STARTER_TEMPLATES) {
    const res = parseDiagram(tpl.code, tpl.mode);
    assert.equal(
      res.errors.length,
      0,
      `Template "${tpl.name}" should parse with 0 errors`
    );
    assert.ok(res.nodes.length >= 3, `Template "${tpl.name}" should produce nodes`);
  }

  assert.equal(THEME_LIST.length, 12);
  const custom = buildCustomTheme({
    ...DEFAULT_CUSTOM_PALETTE,
    canvasBg: '#101820',
    accentFill: '#FEE715',
    hardShadow: false,
  });
  assert.equal(custom.id, 'custom');
  assert.equal(custom.canvasBg, '#101820');
  assert.equal(custom.hardShadow, false);
  assert.equal(resolveActiveTheme('custom', DEFAULT_CUSTOM_PALETTE).id, 'custom');
  assert.equal(resolveActiveTheme('matcha-editorial').id, 'matcha-editorial');

  const codes = LANGUAGES.map((l) => l.code);
  assert.ok(codes.includes('ms'));
  assert.ok(codes.includes('ar'));
  assert.equal(getTranslations('en').madeByAwan, 'Made by Awan');
});

test('V5 In-shape Cover/Thumbnail images and Free-Floating CanvasImage render in standalone SVG and round-trip via share hash', () => {
  const tinyPng =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  const parsed = parseDiagram('[Card Cover] -> [Card Thumb]', 'flowchart');
  const nodeStyles = {
    'card-cover': {
      shape: 'cloud' as const,
      image: { src: tinyPng, mode: 'cover' as const, overlayOpacity: 0.4 },
    },
    'card-thumb': {
      shape: 'uml-class' as const,
      image: { src: tinyPng, mode: 'thumbnail' as const },
    },
  };
  const images = [
    {
      id: 'img-1',
      src: tinyPng,
      name: 'diagram-ref.png',
      x: 320,
      y: 40,
      width: 180,
      height: 120,
      naturalWidth: 240,
      naturalHeight: 160,
      rotation: -5,
      opacity: 0.9,
      borderStyle: 'neo' as const,
      borderRadius: 12,
      objectFit: 'cover' as const,
      aspectLocked: true,
    },
  ];

  const layout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    nodeStyles,
    images,
  });

  const { svg } = buildStandaloneSvg({
    layout,
    theme: DIAGRAM_THEMES['neo-pop'],
    mode: 'flowchart',
    nodeStyles,
    edgeStyles: {},
    groups: [],
    texts: [],
    images,
    backgroundColor: '#FFFDF7',
  });

  assert.ok(svg.includes('id="flowink-images"'));
  assert.ok(svg.includes('<clipPath'));
  assert.ok(svg.includes(tinyPng));

  const project = {
    ...getDefaultProject(),
    themeId: 'custom' as const,
    customPalette: {
      canvasBg: '#FFFDF7',
      transparentCanvas: false,
      primaryFill: '#FFFFFF',
      decisionFill: '#FFD17A',
      accentFill: '#C6F662',
      strokeColor: '#111111',
      textColor: '#111111',
      hardShadow: true,
    },
    images,
  };
  const { hash } = encodeProjectToHash(project);
  const decoded = decodeProjectFromHash(hash);
  assert.equal(decoded.corrupted, false);
  assert.equal(decoded.project?.themeId, 'custom');
  assert.equal(decoded.project?.images.length, 1);
  assert.equal(decoded.project?.images[0].id, 'img-1');
});

test('V7 Layout Freeze keeps every remaining node at exact (x, y) coordinates after deleting a node', () => {
  const initialCode = [
    '([Start]) -> [Step A]',
    '[Step A] -> [Step B]',
    '[Step B] -> ([Finish])',
  ].join('\n');
  const parsedBefore = parseDiagram(initialCode, 'flowchart');
  const layoutBefore = computeDiagramLayout({
    nodes: parsedBefore.nodes,
    edges: parsedBefore.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
  });

  // Snapshot all remaining nodes excluding "start" before deleting "Start"
  const locked = snapshotLockedPositions(layoutBefore.nodes, new Set(['start']));
  assert.equal(locked['start'], undefined);
  assert.ok(locked['step-a']);
  assert.ok(locked['step-b']);
  assert.ok(locked['finish']);

  const afterDeleteCode = '[Step A] -> [Step B]\n[Step B] -> ([Finish])';
  const parsedAfter = parseDiagram(afterDeleteCode, 'flowchart');

  // Without manualPositions, auto-layout shifts Step A up to layer 0
  const unlockedAfter = computeDiagramLayout({
    nodes: parsedAfter.nodes,
    edges: parsedAfter.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
  });
  const beforeStepA = layoutBefore.nodes.find((n) => n.id === 'step-a')!;
  const unlockedStepA = unlockedAfter.nodes.find((n) => n.id === 'step-a')!;
  assert.notEqual(
    unlockedStepA.y,
    beforeStepA.y,
    'Auto-layout alone should shift Step A upward when Start is removed'
  );

  // With manualPositions locked, every remaining node stays at 0px shift
  const frozenAfter = computeDiagramLayout({
    nodes: parsedAfter.nodes,
    edges: parsedAfter.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualPositions: locked,
    manualOffsets: {},
  });

  for (const id of ['step-a', 'step-b', 'finish']) {
    const prevNode = layoutBefore.nodes.find((n) => n.id === id)!;
    const nextNode = frozenAfter.nodes.find((n) => n.id === id)!;
    assert.equal(
      nextNode.x,
      Math.round(prevNode.x),
      `Node ${id} X should not shift on delete`
    );
    assert.equal(
      nextNode.y,
      Math.round(prevNode.y),
      `Node ${id} Y should not shift on delete`
    );
  }
});

test('V7 Per-edge line shapes, custom waypoints, FreeLines, SVG export, and Share Link round-trip', () => {
  const parsed = parseDiagram('([Start]) -> [End]', 'flowchart');
  const edgeId = parsed.edges[0].id;

  const straightLayout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    edgeStyles: {
      [edgeId]: { routing: 'straight', waypoints: [{ x: 120, y: 80 }] },
    },
  });
  assert.ok(straightLayout.edges[0].pathD.includes('L 120.0 80.0'));

  const curvedLayout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    edgeStyles: {
      [edgeId]: { routing: 'curved', waypoints: [{ x: 120, y: 80 }] },
    },
  });
  assert.ok(curvedLayout.edges[0].pathD.includes(' C '));

  const freeBendLayout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    edgeStyles: {
      [edgeId]: { routing: 'free', waypoints: [{ x: 120, y: 80 }] },
    },
  });
  assert.ok(freeBendLayout.edges[0].pathD.includes(' Q 120.0 80.0 '));

  const standaloneLine: FreeLine = {
    id: 'fl-standalone',
    startPoint: { x: 240, y: 20 },
    endPoint: { x: 420, y: 180 },
    waypoints: [{ x: 350, y: 60 }],
    label: 'Callout Arrow',
    routing: 'curved',
    pattern: 'dashed',
    arrowMode: 'end',
    stroke: '#FF7A59',
  };
  const attachedOpenLine: FreeLine = {
    id: 'fl-open',
    startNodeId: 'start',
    startPoint: { x: 0, y: 0 },
    endPoint: { x: 280, y: 140 },
    waypoints: [],
    routing: 'orthogonal',
    pattern: 'solid',
    arrowMode: 'end',
  };

  const nodeById = new Map(straightLayout.nodes.map((n) => [n.id, n]));
  const standaloneRoute = computeFreeLineRoute(standaloneLine, nodeById, 'TB');
  assert.equal(standaloneRoute.start.x, 240);
  assert.equal(standaloneRoute.end.x, 420);
  assert.ok(standaloneRoute.pathD.includes(' C '));

  const openRoute = computeFreeLineRoute(attachedOpenLine, nodeById, 'TB');
  assert.equal(openRoute.end.x, 280);
  assert.equal(openRoute.end.y, 140);
  assert.ok(openRoute.points.length >= 2);

  const layoutWithFreeLines = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
    freeLines: [standaloneLine, attachedOpenLine],
  });
  assert.ok(layoutWithFreeLines.bounds.maxX >= 420);

  const { svg } = buildStandaloneSvg({
    layout: layoutWithFreeLines,
    theme: DIAGRAM_THEMES['neo-pop'],
    mode: 'flowchart',
    direction: 'TB',
    nodeStyles: {},
    edgeStyles: {},
    freeLines: [standaloneLine, attachedOpenLine],
    backgroundColor: '#FFFDF7',
  });
  assert.ok(svg.includes('Callout Arrow'));
  assert.ok(svg.includes('#FF7A59'));

  const project = {
    ...getDefaultProject(),
    name: 'Q3 Launch Flow',
    manualPositions: { start: { x: 10, y: 20 } },
    freeLines: [standaloneLine],
  };
  const { hash } = encodeProjectToHash(project);
  const decoded = decodeProjectFromHash(hash);
  assert.equal(decoded.corrupted, false);
  assert.equal(decoded.project?.name, 'Q3 Launch Flow');
  assert.deepEqual(decoded.project?.manualPositions, { start: { x: 10, y: 20 } });
  assert.equal((decoded.project?.freeLines ?? []).length, 1);
  assert.equal(decoded.project?.freeLines?.[0].id, 'fl-standalone');
});

test('V7 Filename sanitization, project JSON import, and V7 translations', () => {
  assert.equal(sanitizeProjectFilename('Q3 Roadmap / Final*'), 'Q3-Roadmap-Final');
  assert.equal(sanitizeProjectFilename('   '), 'untitled-flow');
  assert.equal(sanitizeProjectFilename('...My Flow...'), 'My-Flow');

  const rawJson = JSON.stringify({
    version: 1,
    name: 'Payment Architecture',
    mode: 'flowchart',
    code: '([Start]) -> [Pay]',
    direction: 'LR',
    routing: 'curved',
    themeId: 'neo-pop',
    manualPositions: { start: { x: 50, y: 60 } },
    freeLines: [
      {
        id: 'fl-1',
        startPoint: { x: 10, y: 10 },
        endPoint: { x: 90, y: 90 },
        waypoints: [],
        routing: 'straight',
        pattern: 'solid',
        arrowMode: 'end',
      },
    ],
  });
  const imported = parseImportedProjectJson(rawJson);
  assert.equal(imported.name, 'Payment Architecture');
  assert.deepEqual(imported.manualPositions, { start: { x: 50, y: 60 } });
  assert.equal((imported.freeLines ?? []).length, 1);

  assert.equal(getTranslations('en').fileMenu, 'File');
  assert.equal(getTranslations('id').fileMenu, 'Berkas');
  assert.equal(getTranslations('id').templateGalleryMenu, 'Galeri Templat...');
  assert.equal(getTranslations('en').lineShapeFree, 'Free Bend');
});


