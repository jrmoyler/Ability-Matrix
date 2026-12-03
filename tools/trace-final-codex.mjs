import { resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
// Run against an installed checkout. The same deterministic field at three
// ranges exercises target queries, strike force, carry, release and phase timing.
const root = resolve(process.argv[2] ?? fileURLToPath(new URL('../', import.meta.url)));
const ids =
  'whisperwell zodiac bindrune caustic censers chronowell hymnwell manawell noonblade photonwell prismfault quarkspire rotor shardchoir surgewell tidebar vowcage keystone'.split(
    ' '
  );
const load = (path) => import(pathToFileURL(resolve(root, path)));
const { Vector3 } = await load('node_modules/three/build/three.module.js');
const { settings } = await load('packs/sandbox/src/config/settings.js');
const result = {};
for (const id of ids) {
  let seed = 1729;
  Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const folder = 'packs/sandbox/src/abilities/codex/';
  const file = readdirSync(resolve(root, folder)).find(
    (f) =>
      f.endsWith('Ability.js') &&
      readFileSync(resolve(root, folder, f), 'utf8').includes("export const ID = '" + id + "'")
  );
  const Owner = (await load(folder + file))[file.slice(0, -3)];
  const spec = (await load('packs/sandbox/src/config/codex/' + id + '.js')).default;
  settings[id] ??= structuredClone(spec.settings);
  result[id] = {};
  for (const range of [4, 11, 16]) {
    const trace = [];
    let frame = 0;
    const targets = [
      [-0.3, 1],
      [0.6, 3],
      [0.2, 5],
      [-0.7, 7],
      [0.2, 9],
      [0.3, 11],
      [-2, 13],
      [0.7, 15],
      [2, 17],
      [9, 17]
    ].map(([x, z], slot) => ({
      position: new Vector3(x, 0, z),
      alive: true,
      kill(dx, dz, force, slice) {
        trace.push(['hit', slot, frame, dx, dz, { ...force }, slice]);
        this.alive = false;
        return true;
      },
      corrode() {},
      carry(field, ...args) {
        const v = new Vector3();
        field(this.position.x, this.position.y, this.position.z, v);
        trace.push(['carry', slot, frame, ...v.toArray(), ...args]);
      },
      release() {
        trace.push(['release', slot, frame]);
      }
    }));
    const uniforms = new Proxy(
      {},
      { get: (target, k) => (target[k] ??= { value: { set() {}, copy() {} } }) }
    );
    const ability = new Owner({
      particles: { get: () => ({ uniforms, emit() {}, setGradient() {} }) },
      lights: { acquire: () => ({}), set() {}, release() {} },
      bursts: { spawn() {} },
      decals: { spawn() {} },
      shake: { rumble() {}, add() {} },
      flash: { trigger() {} },
      dummies: {
        findTargets(x, z, r, out) {
          out.length = 0;
          trace.push(['query', frame, x, z, r]);
          for (const target of targets)
            if (target.alive && Math.hypot(x - target.position.x, z - target.position.z) <= r)
              out.push(target);
          return out;
        }
      }
    });
    ability.spawn(new Vector3(), new Vector3(0, 0, 1), range);
    while (ability.isActive && frame < 500) {
      frame++;
      ability.update(1 / 30);
      trace.push(['phase', frame, ability.phase]);
    }
    ability.dispose();
    result[id][range] = trace;
  }
}
const traces = Object.values(result).flatMap(Object.values);
const digest = createHash('sha256')
  .update(JSON.stringify(result) + '\n')
  .digest('hex');
console.log(
  JSON.stringify(
    { casts: traces.length, records: traces.reduce((n, trace) => n + trace.length, 0), sha256: digest },
    null,
    2
  )
);
