// The caster must never be left hidden or squeezed. Blink Step and Voidstep
// Rift each hide and reshape the body for a moment; they used to track their
// holder separately, so one could save the other's "hidden" state as the
// body's real one and restore it — leaving the caster invisible for good.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Object3D, Vector3 } from 'three';
import { BlinkStepAbility } from '../packs/sandbox/src/abilities/collective/BlinkStepAbility.js';
import { VoidstepRiftAbility } from '../packs/sandbox/src/abilities/matrix-new/VoidstepRiftAbility.js';
import { bodyLease } from '../packs/sandbox/src/sandbox/BodyLease.js';

/** Just the body-handling half of a cast, on a shared character. */
const holder = (Type, character) => {
  const cast = Object.create(Type.prototype);
  cast.ctx = { character };
  cast._savedScale = new Vector3(1, 1, 1);
  cast._savedVisible = true;
  cast._owns = false;
  return cast;
};

test('a blink and a voidstep started on top of each other leave the caster whole', () => {
  for (const [First, Second] of [[BlinkStepAbility, VoidstepRiftAbility], [VoidstepRiftAbility, BlinkStepAbility]]) {
    bodyLease.owner = null;
    const character = { root: new Object3D() };
    const first = holder(First, character);
    const second = holder(Second, character);
    first._takeCharacter();
    first._shapeBody(0.08, 1.35, false); // mid-vanish: hidden and squeezed
    second._takeCharacter(); // hands the body back before saving it
    assert.equal(second._savedVisible, true);
    assert.deepEqual(second._savedScale.toArray(), [1, 1, 1]);
    second._shapeBody(0.2, 1.2, false);
    first._releaseCharacter(); // no longer the holder: must not touch the body
    second._releaseCharacter();
    assert.equal(character.root.visible, true);
    assert.deepEqual(character.root.scale.toArray(), [1, 1, 1]);
    assert.equal(bodyLease.owner, null);
  }
});

test('the frame loop restores a body no cast holds', () => {
  const app = readFileSync(new URL('../packs/sandbox/src/core/App.js', import.meta.url), 'utf8');
  assert.match(app, /this\._keepBodyVisible\(\);/);
  const keep = app.slice(app.indexOf('  _keepBodyVisible() {'));
  // A holder keeps the body only for BODY_LEASE_LIMIT seconds; past that the
  // loop hands it back itself, so a cast that is never stepped again (cleared,
  // pooled) cannot leave the caster hidden.
  assert.match(keep, /if \(bodyLease\.owner\) \{/);
  assert.match(keep, /BODY_LEASE_LIMIT\) return;/);
  assert.match(keep, /bodyLease\.owner\._releaseCharacter\?\.\(\)/);
  assert.match(keep, /bodyLease\.owner = null;/);
  assert.match(keep, /root\.visible = true/);
  assert.match(keep, /root\.scale\.copy\(this\._bodyRest\)/);
});

test('no body-taking cast keeps a private owner of its own', () => {
  for (const file of ['abilities/collective/BlinkStepAbility.js', 'abilities/matrix-new/VoidstepRiftAbility.js']) {
    const source = readFileSync(new URL(`../packs/sandbox/src/${file}`, import.meta.url), 'utf8');
    assert.doesNotMatch(source, /let characterOwner/, file);
    assert.match(source, /takeBody\(this\)/, file);
  }
});
