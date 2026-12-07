import test from 'node:test';
import assert from 'node:assert/strict';
import { Group } from 'three';
import { GRAVITY_SIGNATURE_DEFAULTS, GravitySignature } from '../packs/sandbox/src/abilities/gravity/GravitySignature.js';
import { spells } from '../packs/sandbox/src/atelier/roster.js';

const CONFIGS = ['codex/masslance','codex/perigee','codex/slingwell','codex/tidebar','codex/plumbswing','codex/shearorbit'];

test('gravity signature defaults carry the gs* keys', () => {
  for (const k of ['gsDepth','gsRadius','gsRing','gsPull','gsColorA','gsColorD']) assert.ok(k in GRAVITY_SIGNATURE_DEFAULTS, k);
});

test('codex gravity configs expose the gs* block', async () => {
  for (const id of CONFIGS) {
    const m = await import(`../packs/sandbox/src/config/${id}.js`);
    const cfg = Object.values(m).find(v => v && v.settings);
    assert.ok(cfg, id);
    assert.ok('gsDepth' in cfg.settings || Object.keys(cfg.settings).some(k => k.startsWith('gs')), id);
  }
});

test('gravity signature builds without a particle system and hides cleanly', () => {
  const group = new Group();
  const sig = new GravitySignature(null, group, 'test', {});
  sig.spawn();
  sig.hide();
  sig.dispose();
});

test('atelier gravity spells replay with the bent-space overlay', () => {
  const prev = Object.getOwnPropertyDescriptor(globalThis, 'matchMedia');
  Object.defineProperty(globalThis, 'matchMedia', { configurable: true, value: () => ({ matches: false }) });
  try {
    for (const id of ['rochelimit','tidalterrace','inversionrain','masscalipers','monolithcascade']) {
      const s = spells.find(x => x.id === id);
      assert.ok(s, id);
      const g = new Group(); const st = s.build(g);
      for (let r = 0; r < 2; r++) for (const t of [0, .2, .5, .8, 1]) s.update(st, t, 8, () => {});
    }
  } finally { if (prev) Object.defineProperty(globalThis, 'matchMedia', prev); else delete globalThis.matchMedia; }
});
