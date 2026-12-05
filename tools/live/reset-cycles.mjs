// Compare post-Clear resource counts across repeated casts in one renderer.
import assert from 'node:assert/strict';
import { writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const moves = [
  'mechanics/worldshape/the-living-floodplain',
  'mechanics/convergence/storm-catalyst',
  'mechanics/weave/infernal-circuit'
];

export async function run(d) {
  const state = () => d.frame.evaluate(() => {
    review.snapshot();
    const s = app.combat.mechanics.systems;
    const { geometries, textures } = app.renderer.gl.info.memory;
    return {
      geometries, textures, anchors: s.m.anchors.size, links: s.weave.links.length,
      fields: s.worldshape.regions.size, imprints: s.m.regions.size,
      responses: s.convergence.responses.size, queued: s.pending.length,
      visuals: app.combat.mechanics.presentation.items.size
    };
  });
  await d.reset(moves[0], 'pair');
  const before = await state();
  const cycles = [];
  for (let i = 0; i < 4; i++) {
    const casts = [];
    for (const uid of moves) {
      await d.select(uid);
      await d.page.evaluate(() => { replies.length = 0; });
      await d.clickCast();
      let receipt;
      for (let steps = 0; steps < 240 && !receipt; steps++) {
        await d.advance(2);
        receipt = await d.page.evaluate(uid => replies.find(r => r.matrix === 'cast' && r.uid === uid), uid);
      }
      assert.ok(receipt?.fired, uid + ' failed in cycle ' + (i + 1));
      casts.push(await state());
    }
    assert.equal(casts[0].fields, 1);
    assert.equal(casts[2].anchors, 3);
    assert.ok(casts[2].links > 0);
    await d.page.locator('#clearBtn').click();
    await d.advance(120);
    const cleared = await state();
    for (const key of ['anchors','links','fields','imprints','responses','queued','visuals']) {
      assert.equal(cleared[key], 0, key + ' remains after Clear');
    }
    cycles.push({ casts, cleared });
  }
  // The first use warms renderer resources. Subsequent identical rounds must
  // leave the same number of resident geometries and textures.
  for (const { cleared } of cycles.slice(1)) {
    assert.equal(cleared.geometries, cycles[0].cleared.geometries);
    assert.equal(cleared.textures, cycles[0].cleared.textures);
  }
  await writeFile(join(d.out, 'reset-cycles.json'), JSON.stringify({ moves, before, cycles }, null, 2) + '\n');
}
