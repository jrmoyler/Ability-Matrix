import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), 'utf8');
const mechanics = JSON.parse(read('presets/mechanics/catalog.json')).abilities;
const auto = read('packs/sandbox/src/combat/ucsm/mechanics/MechanicAutoCast.js');
const bridge = read('packs/sandbox/src/bridge/MatrixBridge.js');
const app = read('packs/sandbox/src/core/App.js');
const html = read('index.html');

test('every mechanic family has a one-click recipe', () => {
  for (const family of new Set(mechanics.map((a) => a.family))) {
    assert.match(auto, new RegExp(`\\b${family}: \\(\\) => this\\._${family}\\(`), `${family} has no recipe`);
  }
});

test('recipe special cases name real mechanics', () => {
  const slugs = new Set(mechanics.map((a) => a.id));
  for (const table of ['COUNTER_THREAT', 'STANCE_BLOW']) {
    const body = auto.match(new RegExp(`const ${table} = \\{([^}]*)\\}`))[1];
    for (const [, slug] of body.matchAll(/'([a-z0-9-]+)':/g)) assert.ok(slugs.has(slug), `${table} names unknown ${slug}`);
  }
});

test('the matrix Cast button performs mechanics instead of only arming them', () => {
  assert.match(html, /matrix: 'castMechanic', uid: a\.uid/);
  assert.match(bridge, /case 'castMechanic':/);
  assert.match(bridge, /castMechanic\(uid\)/);
  // Arm keeps the manual aim-and-click route.
  assert.match(html, /current\.kind === 'mechanic' \? 'selectMechanic'/);
});

test('casts are free and fire on the same frame unless cooldowns are asked for', () => {
  assert.match(app, /get\('cooldowns'\) !== '1'/);
  assert.match(bridge, /fireNow\(/);
  assert.match(app, /async warmEverything\(\)/);
  assert.match(read('packs/sandbox/src/main.js'), /app\.warmEverything\(\)/);
});

test('body feel tuning stays in natural ranges', async () => {
  const { BODY_FEEL } = await import('../packs/sandbox/src/sandbox/SandboxCharacter.js');
  assert.ok(BODY_FEEL.hipYawMax > 0 && BODY_FEEL.hipYawMax < Math.PI / 2);
  assert.ok(BODY_FEEL.leanMax > 0 && BODY_FEEL.leanMax <= 0.25);
  assert.ok(BODY_FEEL.whipTime > 0 && BODY_FEEL.whipTime < 0.2);
});
