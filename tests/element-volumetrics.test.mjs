// Volumetric layers: every element has its own, and every cast reaches them.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ELEMENT_GROUPS } from '../packs/sandbox/src/config/elements.js';
import { ELEMENT_IDS } from '../packs/sandbox/src/combat/ucsm/ontology.js';
import { VOLUME_PROFILES, VOLUME_KIND, volumeLayers, EVENT_RADIUS } from '../packs/sandbox/src/config/volumeProfiles.js';

const HEX = /^#[0-9a-f]{6}$/i;
const KINDS = new Set(Object.values(VOLUME_KIND));
const EVENTS = ['cast', 'trail', 'hit', 'impact'];

test('every element has a volumetric profile, and only elements do', () => {
  const elements = new Set([...ELEMENT_GROUPS.map((g) => g.id), ...ELEMENT_IDS]);
  assert.equal(elements.size, 23);
  assert.deepEqual(new Set(Object.keys(VOLUME_PROFILES)), elements);
});

test('every event of every element resolves to well-formed layers', () => {
  for (const element of Object.keys(VOLUME_PROFILES)) {
    for (const event of EVENTS) {
      const layers = volumeLayers(element, event);
      assert.ok(layers.length >= 1, `${element}/${event}`);
      for (const l of layers) {
        assert.ok(KINDS.has(l.kind), `${element}/${event} kind`);
        assert.match(l.core, HEX, `${element}/${event} core`);
        assert.match(l.edge, HEX, `${element}/${event} edge`);
        assert.ok(l.absorb >= 0 && l.absorb <= 1, `${element}/${event} absorb`);
        assert.ok(l.density > 0 && l.life > 0 && l.grow > 0, `${element}/${event} density/life/grow`);
        assert.equal(l.size.length, 3);
        assert.equal(l.flow.length, 3);
        for (const n of [...l.size, ...l.flow, l.lift, l.rise, l.noise, l.swirl]) assert.ok(Number.isFinite(n), `${element}/${event} numbers`);
      }
    }
  }
  for (const event of [...EVENTS, 'reaction']) assert.ok(EVENT_RADIUS[event] > 0, event);
});

test('every landing stacks at least three distinct volumes', () => {
  for (const element of Object.keys(VOLUME_PROFILES)) {
    const layers = volumeLayers(element, 'impact');
    assert.ok(layers.length >= 3, element);
    assert.ok(new Set(layers.map((l) => l.kind)).size >= 2, `${element} varies its shapes`);
  }
});

test('unknown elements fall back instead of throwing', () => {
  assert.ok(volumeLayers('nope', 'impact').length >= 3);
  assert.ok(volumeLayers('fire', 'nope').length >= 1);
});

test('the combat adapter feeds the volumes from every cast and every event', () => {
  const src = readFileSync(new URL('../packs/sandbox/src/combat/ucsm/PackAdapter.js', import.meta.url), 'utf8');
  assert.match(src, /new ElementVolumetrics\(/);
  assert.match(src, /this\.volumes\?\.observe\(event\)/, 'manager events (mechanics, expansion)');
  assert.match(src, /this\.volumes\?\.track\(ability/, 'tagged casts (native and hosted engines)');
  assert.match(src, /this\.volumes\?\.reaction\(/, 'reactions');
  assert.match(src, /this\.volumes\?\.update\(dt\)/);
  const app = readFileSync(new URL('../packs/sandbox/src/core/App.js', import.meta.url), 'utf8');
  assert.match(app, /this\.combat\?\.volumes\?\.clear\(\)/, 'Clear removes them');
});
