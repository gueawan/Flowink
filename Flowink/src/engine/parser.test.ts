import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseFlowchart,
  parseMindMap,
  updateNodeLabelInCode,
  updateNodeShapeInCode,
  updateEdgeInCode,
  addNodeToCode,
  addEdgeToCode,
  deleteNodesFromCode,
  deleteEdgeFromCode,
  reverseEdgeInCode,
  duplicateNodesInCode,
  convertMermaidToFlowInk,
  tokenizeLineForHighlight,
} from './parser';

test('parses all 8 ISO flowchart shapes accurately', () => {
  const code = `
([Start]) -> [Process Step]
[Process Step] -> {Decision Node}
{Decision Node} -> [/Read Input/]
[/Read Input/] -> [(User DB)]
[(User DB)] -> [[Auth Module]]
[[Auth Module]] -> {{Prepare Cache}}
{{Prepare Cache}} -> ((A1))
`;
  const res = parseFlowchart(code);
  assert.equal(res.errors.length, 0);
  assert.equal(res.nodes.length, 8);

  const byLabel = new Map(res.nodes.map((n) => [n.label, n.shape]));
  assert.equal(byLabel.get('Start'), 'terminator');
  assert.equal(byLabel.get('Process Step'), 'process');
  assert.equal(byLabel.get('Decision Node'), 'decision');
  assert.equal(byLabel.get('Read Input'), 'io');
  assert.equal(byLabel.get('User DB'), 'database');
  assert.equal(byLabel.get('Auth Module'), 'subroutine');
  assert.equal(byLabel.get('Prepare Cache'), 'preparation');
  assert.equal(byLabel.get('A1'), 'connector');
});

test('parses all 6 connector types and labeled edges', () => {
  const code = `
Start -> Check Input
Check Input -- Valid --> Save Data
Save Data -.-> Send Log
Send Log ==> End
Client <-> Server
Node A --- Node B
`;
  const res = parseFlowchart(code);
  assert.equal(res.errors.length, 0);
  assert.equal(res.edges.length, 6);

  assert.equal(res.edges[0].pattern, 'solid');
  assert.equal(res.edges[0].arrowMode, 'end');
  assert.equal(res.edges[0].label, undefined);

  assert.equal(res.edges[1].pattern, 'solid');
  assert.equal(res.edges[1].arrowMode, 'end');
  assert.equal(res.edges[1].label, 'Valid');

  assert.equal(res.edges[2].pattern, 'dashed');
  assert.equal(res.edges[2].arrowMode, 'end');

  assert.equal(res.edges[3].pattern, 'thick');
  assert.equal(res.edges[3].arrowMode, 'end');

  assert.equal(res.edges[4].pattern, 'solid');
  assert.equal(res.edges[4].arrowMode, 'both');

  assert.equal(res.edges[5].pattern, 'solid');
  assert.equal(res.edges[5].arrowMode, 'none');
});

test('reports syntax errors with exact line numbers without crashing valid lines', () => {
  const code = `([Start]) -> [Valid Step]
[Broken ->
[Unclosed Node
[Valid Step] -> ([End])`;
  const res = parseFlowchart(code);
  assert.equal(res.errors.length, 2);
  assert.equal(res.errors[0].line, 2);
  assert.equal(res.errors[1].line, 3);
  assert.equal(res.nodes.length, 3);
  assert.equal(res.edges.length, 2);
});

test('parses indented mind maps with spaces and tabs', () => {
  const code = `Root Topic
  Branch A
    Leaf A1
\t\tLeaf A2
  Branch B`;
  const res = parseMindMap(code);
  assert.equal(res.errors.length, 0);
  assert.equal(res.nodes.length, 5);
  assert.equal(res.edges.length, 4);
  assert.equal(res.nodes[0].depth, 0);
  assert.equal(res.nodes[1].depth, 1);
  assert.equal(res.nodes[2].depth, 2);
  assert.equal(res.nodes[3].parentId, res.nodes[1].id);
  assert.equal(res.nodes[4].parentId, res.nodes[0].id);
});

test('syncs node label, node shape, and edge updates cleanly back into source code', () => {
  const initial = `([Start]) -> [Check Input]\n[Check Input] -- Yes --> ([Done])`;
  const parsed = parseFlowchart(initial);
  const checkNode = parsed.nodes.find((n) => n.label === 'Check Input')!;

  const renamed = updateNodeLabelInCode(initial, 'flowchart', checkNode, 'Verify Payload');
  assert.ok(renamed.includes('[Verify Payload]'));
  assert.equal(renamed.includes('Check Input'), false);

  const parsed2 = parseFlowchart(renamed);
  const verifyNode = parsed2.nodes.find((n) => n.label === 'Verify Payload')!;
  const reshaped = updateNodeShapeInCode(renamed, 'flowchart', verifyNode, 'decision');
  assert.ok(reshaped.includes('{Verify Payload}'));

  const parsed3 = parseFlowchart(reshaped);
  const edge = parsed3.edges[1];
  const updatedEdge = updateEdgeInCode(reshaped, 'flowchart', edge, {
    label: 'Approved',
    pattern: 'thick',
    arrowMode: 'end',
  });
  assert.ok(updatedEdge.includes('== Approved ==>'));
});

test('auto-infers shapes from plain bracket-less text including Indonesian keywords', () => {
  const res = parseFlowchart('Mulai -> Input Data -> Cek Valid? -> User DB -> Selesai');
  assert.equal(res.errors.length, 0);
  assert.equal(res.nodes.length, 5);
  const byLabel = new Map(res.nodes.map((n) => [n.label, n.shape]));
  assert.equal(byLabel.get('Mulai'), 'terminator');
  assert.equal(byLabel.get('Input Data'), 'process');
  assert.equal(byLabel.get('Cek Valid?'), 'decision');
  assert.equal(byLabel.get('User DB'), 'database');
  assert.equal(byLabel.get('Selesai'), 'terminator');
});

test('converts standard Mermaid flowcharts and strips Markdown code fences', () => {
  const fencedMermaid = `\`\`\`mermaid
flowchart LR
  A([Start]) --> B{Is Valid?}
  B -->|Yes| C[(Save DB)]
  B -->|No| D[Retry]
\`\`\``;
  const converted = convertMermaidToFlowInk(fencedMermaid);
  assert.equal(converted.direction, 'LR');
  const parsed = parseFlowchart(converted.code);
  assert.equal(parsed.errors.length, 0);
  assert.equal(parsed.nodes.length, 4);
  assert.equal(parsed.edges.length, 3);
  assert.equal(parsed.edges[1].label, 'Yes');
  assert.equal(parsed.edges[2].label, 'No');
});

test('two-way sync mutators add, connect, reverse, duplicate, and delete nodes/edges cleanly', () => {
  const initial = '([Start]) -> [Step A]';
  const added = addNodeToCode(initial, 'flowchart', 'Step B', 'process');
  assert.ok(added.nextCode.includes('[Step B]'));

  const p1 = parseFlowchart(added.nextCode);
  const stepA = p1.nodes.find((n) => n.label === 'Step A')!;
  const stepB = p1.nodes.find((n) => n.label === 'Step B')!;
  const connected = addEdgeToCode(added.nextCode, 'flowchart', stepA, stepB);
  const p2 = parseFlowchart(connected);
  assert.equal(p2.edges.length, 2);

  const edgeAB = p2.edges[1];
  const reversed = reverseEdgeInCode(connected, 'flowchart', edgeAB);
  const p3 = parseFlowchart(reversed);
  assert.equal(p3.edges[1].source, stepB.id);
  assert.equal(p3.edges[1].target, stepA.id);

  const dup = duplicateNodesInCode(reversed, 'flowchart', [stepB], p3.nodes);
  assert.equal(dup.clonedMap.length, 1);
  assert.ok(dup.nextCode.includes('[Step B Copy]'));

  const edgeDeleted = deleteEdgeFromCode(reversed, 'flowchart', p3.edges[1]);
  const p4 = parseFlowchart(edgeDeleted);
  assert.equal(p4.edges.length, 1);
  assert.equal(p4.nodes.length, 3);

  const nodeDeleted = deleteNodesFromCode(reversed, 'flowchart', [stepB.id], p3.nodes);
  const p5 = parseFlowchart(nodeDeleted);
  assert.equal(p5.nodes.some((n) => n.id === stepB.id), false);

  // Syntax highlight tokenizer preserves full line text identically
  const sampleLine = '([Start]) -- Yes --> {Valid?}';
  const spans = tokenizeLineForHighlight(sampleLine, 'flowchart');
  assert.equal(spans.map((s) => s.text).join(''), sampleLine);
  assert.ok(spans.some((s) => s.type === 'bracket'));
  assert.ok(spans.some((s) => s.type === 'edgeLabel' && s.text === 'Yes'));
});
