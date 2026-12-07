import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const root = 'packs/sandbox/src/abilities/';
const casts = [
  'codex/VectorLanceAbility.js', 'codex/ShearStepAbility.js', 'codex/SurgeWellAbility.js',
  'codex/KineticHaloAbility.js', 'codex/OrbitPendulumAbility.js', 'codex/PressCageAbility.js',
  'codex/SlingVolleyAbility.js', 'codex/PendulumCleaverAbility.js',
  'expansion-2026/momentum-ledger/index.js', 'expansion-2026/trajectory-hijack/index.js',
  'atlas/ParallaxBlinkAbility.js', 'collective/BlinkStepAbility.js'
];

test('motion kit exposes the rig and spec factory', () => {
  const kit = readFileSync(root + 'motion/MotionKit.js', 'utf8');
  assert.match(kit, /export function createMotionRig/);
  for (const k of ['streakMesh', 'skidMesh', 'ghostMesh', 'reset', 'hide', 'dispose']) assert.ok(kit.includes(k), k);
  assert.match(readFileSync(root + 'motion/MotionBind.js', 'utf8'), /export function motionSpec/);
});

test('every motion cast builds, resets, hides and disposes its rig', () => {
  for (const f of casts) {
    const src = readFileSync(root + f, 'utf8');
    assert.match(src, /createMotionRig/, f);
    assert.match(src, /motion\.reset\(\)/, f + ' reset');
    assert.match(src, /motion\.hide\(\)/, f + ' hide');
    assert.match(src, /motion\.dispose\(\)/, f + ' dispose');
  }
});
