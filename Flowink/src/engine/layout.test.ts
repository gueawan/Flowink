import test from 'node:test';
import assert from 'node:assert/strict';
import { parseFlowchart, parseMindMap } from './parser';
import {
  computeDiagramLayout,
  snapToGridValue,
  getShapeAnchor,
  computeAlignedOffsets,
  getNodeIdsInsideGroup,
} from './layout';

test('computes deterministic non-overlapping flowchart layout in TB and LR', () => {
  const code = `([Start]) -> {Valid?}
{Valid?} -- Yes --> [(Save DB)]
{Valid?} -- No --> [Show Error]
[Show Error] -> ([Start])`;
  const parsed = parseFlowchart(code);

  const tb = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'orthogonal',
    manualOffsets: {},
  });

  assert.equal(tb.nodes.length, 4);
  assert.equal(tb.edges.length, 4);
  const start = tb.nodes.find((n) => n.label === 'Start')!;
  const valid = tb.nodes.find((n) => n.label === 'Valid?')!;
  const saveDb = tb.nodes.find((n) => n.label === 'Save DB')!;
  assert.ok(valid.y > start.y, 'Valid node should be placed below Start in TB mode');
  assert.ok(saveDb.y > valid.y, 'Save DB should be placed below Valid in TB mode');

  const lr = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'LR',
    routing: 'curved',
    manualOffsets: {},
  });
  const startLR = lr.nodes.find((n) => n.label === 'Start')!;
  const validLR = lr.nodes.find((n) => n.label === 'Valid?')!;
  assert.ok(validLR.x > startLR.x, 'Valid node should be placed to the right of Start in LR mode');
});

test('preserves manual node offsets while re-routing connected edges', () => {
  const parsed = parseFlowchart('([A]) -> ([B])');
  const base = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'straight',
    manualOffsets: {},
  });

  const moved = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'TB',
    routing: 'straight',
    manualOffsets: { b: { dx: 120, dy: 48 } },
  });

  const baseB = base.nodes.find((n) => n.id === 'b')!;
  const movedB = moved.nodes.find((n) => n.id === 'b')!;
  assert.equal(movedB.x, baseB.x + 120);
  assert.equal(movedB.y, baseB.y + 48);
  assert.equal(movedB.hasManualOffset, true);
  assert.notEqual(moved.edges[0].pathD, base.edges[0].pathD);
});

test('lays out mind maps hierarchically without overlapping siblings', () => {
  const parsed = parseMindMap(`Core
  Alpha
    A1
    A2
  Beta
    B1`);
  const layout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'mindmap',
    direction: 'LR',
    routing: 'curved',
    manualOffsets: {},
  });

  assert.equal(layout.nodes.length, 6);
  const a1 = layout.nodes.find((n) => n.label === 'A1')!;
  const a2 = layout.nodes.find((n) => n.label === 'A2')!;
  assert.ok(Math.abs(a2.y - a1.y) >= a1.height, 'Sibling mind map leaves must not overlap vertically');
});

test('snaps coordinates to 16px grid and intersects diamond boundary accurately', () => {
  assert.equal(snapToGridValue(25), 32);
  assert.equal(snapToGridValue(23), 16);

  const diamondNode = {
    id: 'd',
    label: 'Decision',
    shape: 'decision' as const,
    line: 1,
    x: 100,
    y: 100,
    autoX: 100,
    autoY: 100,
    width: 160,
    height: 80,
    hasManualOffset: false,
    hasCustomSize: false,
  };
  const rightAnchor = getShapeAnchor(diamondNode, { x: 300, y: 100 });
  assert.equal(Math.round(rightAnchor.x), 180);
  assert.equal(Math.round(rightAnchor.y), 100);
});

test('applies custom nodeSizes, aligns/distributes multi-selected nodes, and detects group containment', () => {
  const parsed = parseFlowchart('[One] -> [Two]\n[Two] -> [Three]');
  const layout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'LR',
    routing: 'orthogonal',
    manualOffsets: {
      one: { dx: 0, dy: -40 },
      two: { dx: 20, dy: 30 },
      three: { dx: 120, dy: -10 },
    },
    nodeSizes: {
      two: { width: 240, height: 110 },
    },
    groups: [
      { id: 'g1', label: 'Backend', x: -500, y: -500, width: 1200, height: 1000, tint: 'lime' },
    ],
  });

  const two = layout.nodes.find((n) => n.id === 'two')!;
  assert.equal(two.width, 240);
  assert.equal(two.height, 110);
  assert.equal(two.hasCustomSize, true);
  assert.ok(layout.bounds.minX <= -500);

  const alignedTop = computeAlignedOffsets(layout.nodes, 'top', {
    one: { dx: 0, dy: -40 },
    two: { dx: 20, dy: 30 },
    three: { dx: 120, dy: -10 },
  });
  const relayout = computeDiagramLayout({
    nodes: parsed.nodes,
    edges: parsed.edges,
    mode: 'flowchart',
    direction: 'LR',
    routing: 'orthogonal',
    manualOffsets: alignedTop,
    nodeSizes: { two: { width: 240, height: 110 } },
  });
  const topEdges = relayout.nodes.map((n) => Math.round(n.y - n.height / 2));
  assert.equal(topEdges[0], topEdges[1]);
  assert.equal(topEdges[1], topEdges[2]);

  const inside = getNodeIdsInsideGroup(relayout.nodes, {
    id: 'g1',
    label: 'All',
    x: -1000,
    y: -1000,
    width: 3000,
    height: 3000,
    tint: 'sky',
  });
  assert.equal(inside.length, 3);
});
