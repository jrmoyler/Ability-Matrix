// Check inventory, expected/observed phases and referenced images. Family
// gameplay drivers assert combat outcomes. The independent scorecard assesses
// visual readability and records the initial and revised judgement.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { basename, dirname, join, resolve } from 'node:path';

const root = resolve(process.argv[2] || 'docs/live-combat/evidence');
const { abilities } = JSON.parse(await readFile('presets/mechanics/catalog.json', 'utf8'));
const familyByMove = new Map(abilities.flatMap(move => [
  [move.uid, move.family],
  [move.label, move.family]
]));
const pairs = [
  ['weave/stance', ['weave/weave-stance']],
  ['weave/counter', ['weave/weave-counter']],
  ['weave/worldshape', ['worldshape/worldshape-weave-wall-first', 'worldshape/worldshape-weave-anchors-first']],
  ['weave/convergence', ['convergence/weave-convergence']],
  ['stance/counter', ['stance/aegis-backdraft']],
  ['stance/worldshape', ['stance/aegis-ridge-stance-first', 'stance/aegis-ridge-terrain-first']],
  ['stance/convergence', ['convergence/stance-convergence']],
  ['counter/worldshape', ['counter/counter-terrain-terrain-first', 'counter/counter-terrain-counter-first']],
  ['counter/convergence', ['counter/counter-convergence']],
  ['worldshape/convergence', ['worldshape/worldshape-convergence-charge-first', 'worldshape/worldshape-convergence-field-first']]
];

function imageNames(value, names = new Set()) {
  if (typeof value === 'string' && value.endsWith('.jpg')) {
    assert.equal(value, basename(value), 'Expected local frame filename');
    names.add(value);
  } else if (value && typeof value === 'object') {
    for (const child of Object.values(value)) imageNames(child, names);
  }
  return names;
}

async function checkTrace(relative, families) {
  const file = join(root, relative + '.json');
  const trace = JSON.parse(await readFile(file, 'utf8'));
  const moves = trace.moves || trace.names || [];
  assert.deepEqual(moves.map(move => familyByMove.get(move)).sort(),
    families.split('/').sort(), 'Trace must identify moves from the specified families');
  const scenarios = trace.cases || trace.scenarios;
  if (scenarios) {
    for (const kind of ['successful', 'contested']) {
      const row = scenarios.find(scenario => scenario.kind === kind);
      assert(row, 'Missing ' + kind + ' scenario');
      assert((row.input || row.inputOrder)?.length, 'Missing input order');
      assert(row.expected != null && row.observed != null, 'Missing predicted or observed result');
      assert(imageNames(row).size >= 2, 'Missing trigger or payoff frame');
    }
  } else {
    assert((trace.inputs || trace.input)?.length && trace.expected, 'Missing order or expectation');
    assert(trace.log?.length >= 2, 'Missing encounter history');
    let previous = -1;
    for (const row of trace.log) {
      const tick = row.tick ?? row.observed?.tick;
      assert(Number.isInteger(tick) && tick > previous, 'Unordered encounter phase');
      previous = tick;
      assert(imageNames(row).size, 'Missing phase image');
    }
  }
  const names = imageNames(trace);
  for (const name of names) {
    const data = await readFile(join(dirname(file), name));
    assert(data.length > 4 && data.readUInt16BE() === 0xffd8 &&
      data.readUInt16BE(data.length - 2) === 0xffd9, 'Incomplete JPEG ' + name);
  }
  return names.size;
}

let complete = 0;
const failures = [];
for (const [families, traces] of pairs) {
  try {
    for (const trace of traces) await checkTrace(trace, families);
    complete++;
  } catch (error) {
    failures.push({ families, reason: error.message });
  }
}
console.log(JSON.stringify({complete, expected:pairs.length, failures}, null, 2));
if (failures.length) process.exitCode = 1;
