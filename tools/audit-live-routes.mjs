// Read-only evidence integrity. Visual judgement and move-specific outcomes
// have separate entries in docs/live-combat/review.md.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const dir = resolve(process.argv[2] || 'docs/live-combat/evidence');
const roster = JSON.parse(await readFile('presets/mechanics/catalog.json')).abilities;
const failures = [];
let complete = 0;
for (const move of roster) {
  const base = resolve(dir, move.family, move.id);
  try {
    const trace = JSON.parse(await readFile(base + '.json'));
    if (trace.uid !== move.uid) throw Error('Trace UID mismatch');
    const image = await readFile(base + '.jpg');
    if (image.length < 4 || image.readUInt16BE(0) !== 0xffd8 || image.readUInt16BE(image.length - 2) !== 0xffd9)
      throw Error('Missing complete JPEG');
    let precedingEnd = -1;
    const priorIDs = new Set();
    for (const mode of ['cast','arm']) {
      const {trigger, payoff} = trace[mode] ?? {};
      if (!(trigger?.tick > precedingEnd && payoff?.tick > trigger?.tick && trigger.description && payoff.description))
        throw Error(mode + ' phases missing or unordered');
      const route = trace.routes?.[mode];
      if (!route?.before || !route.after || !route.inputs?.includes(mode === 'cast' ? 'Cast' : 'Arm'))
        throw Error(mode + ' missing control or boundary ledger');
      if (mode === 'arm' && !route.inputs.some(input => Array.isArray(input?.arena)))
        throw Error('No recorded manual arena input');
      if (trigger.tick < route.before.tick || payoff.tick > route.after.tick)
        throw Error(mode + ' phases outside route window');
      const mentions = (trigger.description + ' ' + payoff.description).matchAll(/mc:(\d+):(\d+)/g);
      const ids = new Set();
      for (const [id, tick] of mentions) {
        if (+tick < route.before.tick || +tick > payoff.tick || priorIDs.has(id))
          throw Error(mode + ' stale or foreign command ' + id);
        ids.add(id);
      }
      for (const id of ids) priorIDs.add(id);
      precedingEnd = route.after.tick;
    }
    complete++;
  } catch (error) {
    failures.push([move.uid, error.code === 'ENOENT' ? 'Evidence missing' : error.message]);
  }
}
console.log(JSON.stringify({complete, expected:roster.length, failures},null,2));
if (failures.length) process.exitCode = 1;
