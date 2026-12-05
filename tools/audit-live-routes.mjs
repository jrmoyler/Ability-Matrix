// Read-only evidence integrity. Visual judgement and move-specific outcomes
// have separate entries in docs/live-combat/review.md.
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { createHash } from 'node:crypto';

const args = process.argv.slice(2);
const checkReviewed = args.includes('--reviewed');
const dir = resolve(args.find(arg => arg !== '--reviewed') || 'docs/live-combat/evidence');
const reviewed = checkReviewed
  ? JSON.parse(await readFile('docs/live-combat/reviewed-sheets.json', 'utf8'))
  : null;
const roster = JSON.parse(await readFile('presets/mechanics/catalog.json')).abilities;
// Some manual recipes select and cast a separate move to supply an imprint.
// Only an arena input while the reviewed move is armed demonstrates its route.
function usedControl(inputs, uid, mode) {
  if (!Array.isArray(inputs)) return false;
  let selected;
  let armed;
  for (const input of inputs) {
    if (input?.select) {
      selected = input.select;
      armed = undefined;
    } else if (input === 'Cast' && mode === 'cast' && selected === uid) {
      return true;
    } else if (input === 'Arm') {
      armed = selected;
    } else if (mode === 'arm' && armed === uid && Array.isArray(input?.arena) &&
               input.arena.length === 2 && input.arena.every(Number.isFinite)) {
      return true;
    }
  }
  return false;
}

const failures = [];
let complete = 0;
for (const move of roster) {
  const base = resolve(dir, move.family, move.id);
  try {
    const bytes = await readFile(base + '.json');
    const trace = JSON.parse(bytes);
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
      if (!Number.isInteger(route?.before?.tick) || !Number.isInteger(route?.after?.tick))
        throw Error(mode + ' missing route boundary ticks');
      if (!usedControl(route.inputs, move.uid, mode))
        throw Error(mode + ' missing player input for ' + move.uid);
      if (route.before.tick <= precedingEnd || trigger.tick < route.before.tick || payoff.tick > route.after.tick)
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
    if (reviewed) {
      const fingerprint = createHash('sha256').update(bytes).update(image).digest('hex');
      if (!Object.hasOwn(reviewed, move.id)) throw Error('Independent review missing');
      if (reviewed[move.id] !== fingerprint) throw Error('Trace or sheet changed since independent review');
    }
    complete++;
  } catch (error) {
    failures.push([move.uid, error.code === 'ENOENT' ? 'Evidence missing' : error.message]);
  }
}
console.log(JSON.stringify({complete, expected:roster.length, failures},null,2));
if (failures.length) process.exitCode = 1;
