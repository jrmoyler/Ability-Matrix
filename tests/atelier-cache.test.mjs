import test from 'node:test';
import assert from 'node:assert/strict';
import { ObjectPool } from '../packs/sandbox/src/utils/ObjectPool.js';
import { AtelierCache, hasLimitedGraphicsMemory } from '../packs/sandbox/src/atelier/AtelierCache.js';

test('touch devices with no memory estimate use the constrained graphics budget', () => {
  assert.equal(hasLimitedGraphicsMemory({ maxTouchPoints: 5 }), true);
  assert.equal(hasLimitedGraphicsMemory({ maxTouchPoints: 0 }), false);
  assert.equal(hasLimitedGraphicsMemory({ deviceMemory: 2 }), true);
  assert.equal(hasLimitedGraphicsMemory({ deviceMemory: 8, maxTouchPoints: 5 }), false);
});

test('browsing the roster frees old idle GPU instances, preserves live casts and allows revisits', () => {
  const cache = new AtelierCache(), pools = new Map(), warmed = new Set(), retired = [];
  function select(id) {
    cache.select(id, { pools }, warmed);
    if (warmed.has('matrix-atelier/' + id)) return;
    if (!pools.has(id)) pools.set(id, new ObjectPool(() => ({
      dispose(options) { assert.equal(options.keepSharedGeometry, true); retired.push(id); }
    })));
    const pool = pools.get(id);
    pool.release(pool.acquire());
    warmed.add('matrix-atelier/' + id);
  }
  select(0);
  const active = pools.get(0).acquire();
  for (let id = 1; id < 20; id++) select(id);
  assert.deepEqual(retired, [1, 2, 3, 4, 5]);
  assert.equal(pools.get(0).activeCount, 1);
  assert.equal(warmed.size, 15);
  pools.get(0).release(active);
  select(1);
  assert.equal(retired.at(-1), 0);
  assert.equal(pools.get(1).free.length, 1);
});
