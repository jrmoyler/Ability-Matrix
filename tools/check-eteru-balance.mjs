// Uses only the vendored recipes and shipped Matrix rules. --csv emits the
// per-ID review rather than the summary, without changing the game files.
import assert from 'node:assert/strict';
import catalog from '../presets/eteru/catalog.json' with { type: 'json' };
import { actionOf, eteruSettings } from '../presets/eteru/gameplay.js';
import { attackValue, measureContact, tune } from '../scripts/eteru-balance.mjs';
import { byId } from '../packs/sandbox/src/vendor/eteru/renderer.js';
import { BUDGETS, marginalBlow } from '../packs/sandbox/src/combat/balance/budgets.js';
import { attackBudget, wizardDamage } from '../packs/sandbox/src/eteru/landing.js';

const round = n => Math.round(n * 100) / 100;

// Freeze the pre-tuning defaults from the first PR #60 commit for comparison.
// Both snapshots face exactly the same 30 Hz validation trajectories.
function baseline(row) {
  const size = { small:0, medium:1, epic:2 }[row.scale];
  const cooldown = round(1.8 + size * 0.45 + Math.min(5, byId.get(+row.id).duration) * 0.25 + (row.ultimate ? 4 : 0));
  const speed = row.cast === 'zone' ? 48 : Math.max(8, row.range / Math.min(1.5, row.duration * 0.46));
  const shape = Math.min(1, (row.zoneRadius || 1) / 12 + cooldown / 16);
  const hp = marginalBlow(attackBudget(row).role, 0, shape);
  return hp * attackValue(row, measureContact({ ...row, speed }, true)) / cooldown;
}

export function auditBalance(rows = catalog.abilities) {
  const review = [];
  assert.equal(new Set(rows.map(row => row.uid)).size, 4930);
  for (const row of rows) {
    const { uid, element, power, cooldown, ultimate } = row;
    const { speed, lifetime } = eteruSettings(row);
    const action = actionOf(row);
    const { contact, ...recipe } = row;
    delete recipe.speed;
    delete recipe.power;
    delete recipe.cooldown;
    const expected = tune(recipe, byId.get(+row.id));
    for (const key of ['speed','contact','power','cooldown']) assert.equal(row[key], expected[key], uid + ' ' + key);
    assert.ok(speed >= 1 && speed <= 120 && power > 0 && cooldown >= 1.5 && cooldown <= 15, uid);
    const record = { uid, element, action, ultimate, power, cooldown, speed: row.cast === 'self' ? null : speed };
    if (row.role === 'attack') {
      const band = BUDGETS[attackBudget(row).role];
      assert.ok(power >= band.floor && power <= band.stationaryMax && power < 90 && cooldown >= band.minCooldown, uid);
      const hits = measureContact(row, true);
      const pressure = power * attackValue(row, hits) / cooldown;
      assert.ok(hits >= 15 && hits <= 75, uid);
      assert.ok(ultimate ? pressure >= 8 && pressure <= 9.6 : pressure >= 9.3 && pressure <= 10.7, uid + ' pressure ' + pressure);
      Object.assign(record, {
        hits, hpPerSecond: round(power / cooldown), archmageDamage: wizardDamage(row, 16),
        priorPressure: round(baseline(row)), pressure: round(pressure)
      });
    } else {
      assert.equal(wizardDamage(row, 16), 0, uid);
      // Recovery limits are in native units per second. Shields refresh.
      if (action === 'ward' || action === 'sanctuary') assert.ok(power * 22 / cooldown <= 3.2, uid);
      if (action === 'heal') assert.ok(power * 22 / cooldown <= 2.5, uid);
      if (action === 'focus') assert.ok(power / cooldown <= 0.17, uid);
      if (action === 'terrain') assert.ok(power / cooldown <= 1.3, uid);
      if (action === 'debuff') assert.ok(power < cooldown && power <= 6, uid);
      if (['dash', 'haste', 'empower'].includes(action)) {
        assert.ok(lifetime < cooldown && lifetime * power / cooldown <= (action === 'empower' ? 0.141 : 0.231), uid);
      }
    }
    review.push(record);
  }
  return review;
}

if (import.meta.main) {
  const review = auditBalance();
  if (process.argv.includes('--csv')) {
    const keys = ['uid','element','action','ultimate','power','cooldown','speed','hits','hpPerSecond','archmageDamage','priorPressure','pressure'];
    console.log(keys.join(','));
    for (const row of review) console.log(keys.map(key => row[key]).join(','));
  } else {
    const groups = Object.groupBy(review, row => row.ultimate && row.hits ? 'finisher' : row.action);
    for (const [name, rows] of Object.entries(groups)) {
      const range = field => [Math.min(...rows.map(r => r[field])), Math.max(...rows.map(r => r[field]))];
      console.log(name, rows.length, 'power', range('power'), 'cooldown', range('cooldown'),
        ...(rows[0].hits ? ['pressure', range('priorPressure'), '→', range('pressure')] : []));
    }
  }
}
