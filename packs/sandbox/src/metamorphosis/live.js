/**
 * Live arena integration (opt-in).
 *
 * When enabled, every committed UCSM `cast-start` becomes a MutationEngine
 * instance with `authority: 'mutated'`: it shadows the vendored cast and
 * changes nothing until it (or its lineage) mutates. On the first mutation
 * the engine emits `transfer`; from then on:
 *   - UCSM hit / status / terrain events the vendored cast submits for that
 *     castId are dropped (the engine's own hits, tagged `metamorphosis`, are
 *     the cast's only combat output, so damage is never duplicated);
 *   - the vendored cast's Three.js group is hidden and the phenotype body
 *     (presentation.js) carries on from the same spot.
 * UCSM `interrupt` cancels the owner's instances; cancelled casts are never
 * respawned. Disabling restores `submit` and clears every instance.
 *
 * Order each frame (after App's combat update): engine.advance(dt) reads
 * Genesis (read-only), emits hits → UCSM queue (next manager tick), deposits →
 * Genesis queue, reactions → Catalyst queue; Catalyst records committed this
 * frame are observed for the next engine step.
 */
import { MutationEngine } from './engine.js';
import { observeWorld, combatPorts, tapCatalyst } from './simulation.js';
import { MetamorphosisPresentation } from './presentation.js';
import { LAYER } from '../core/Layers.js';

const VENDORED_TYPES = new Set(['hit', 'status', 'terrain-impact']);

export function installLiveMetamorphosis(app, { registry }) {
  const manager = app.combat?.manager;
  if (!manager) throw new Error('live Metamorphosis needs UCSM (app.combat)');
  const world = app.worldState?.engine;
  const pendingHits = new Map();
  const transferred = new Set();
  const records = [];
  let engine = null, presentation = null, unlisten = null, originalSubmit = null, untap = null, armedIds = [];

  function ports() {
    return {
      world: world ? { sample: (x, z) => observeWorld(world, x, z), deposit: d => world.enqueue(d), cellSize: world.cellSize } : undefined,
      reactions: app.catalyst ? { submit: input => { try { return app.catalyst.engine.submit(input); } catch (error) { return { accepted: false, reason: error.message }; } } } : undefined,
      combat: combatPorts(manager, pendingHits),
      lineOfSight: (a, b) => !manager.mechanics?.worldshape?.blocked?.(a, b)
    };
  }

  function onEvent(event) {
    if (!engine) return;
    if (event.type === 'cast-start' && event.abilityUid && registry.has(event.abilityUid) && !event.tags?.includes('metamorphosis')) {
      const yaw = app.aim?.facing ?? 0;
      engine.spawn({ uid: event.abilityUid, castId: event.castId, ownerId: event.ownerId ?? 'caster', teamId: event.teamId ?? 'player',
        position: event.position ?? [0, 0, 0], direction: [Math.sin(yaw), Math.cos(yaw)] });
    }
    if (event.type === 'interrupt' && event.ownerId) engine.interruptOwner(event.ownerId);
  }

  function hideVendored() {
    for (const ability of app.combat._tracked ?? []) {
      const meta = app.combat._meta?.get(ability);
      if (meta && transferred.has(meta.castId) && ability.group) ability.group.visible = false;
    }
  }

  const live = {
    get enabled() { return !!engine; },
    enable(modifierIds = armedIds) {
      if (engine) live.disable();
      armedIds = [...modifierIds];
      engine = new MutationEngine({ genomeOf: uid => registry.get(uid) ?? null, ports: ports(), authority: 'mutated', seed: 1 });
      engine.arm('caster', armedIds);
      presentation = new MetamorphosisPresentation(app.scene, { layer: LAYER.VFX, reducedMotion: () => matchMedia('(prefers-reduced-motion: reduce)').matches });
      unlisten = manager.onEvent(onEvent);
      if (app.catalyst) untap = tapCatalyst(app.catalyst, r => records.push(r));
      originalSubmit = manager.submit.bind(manager);
      manager.submit = (event, reaction) => {
        // A transferred cast's vendored combat output is replaced by the engine's own.
        if (VENDORED_TYPES.has(event?.type) && transferred.has(event.castId) && !event.tags?.includes('metamorphosis')) return null;
        return originalSubmit(event, reaction);
      };
      return armedIds;
    },
    disable() {
      if (!engine) return;
      unlisten?.(); unlisten = null;
      if (originalSubmit) manager.submit = originalSubmit;
      originalSubmit = null;
      presentation?.dispose(); presentation = null;
      engine = null; untap = null;
      transferred.clear(); pendingHits.clear(); records.length = 0;
    },
    update(dt) {
      if (!engine || app.paused) return;
      untap?.();
      for (const r of records.splice(0)) engine.observeReaction(r);
      engine.advance(Math.min(dt, 0.25));
      const out = engine.drain();
      for (const p of out.presentation) {
        if (p.kind === 'transfer') transferred.add(p.detail.castId);
      }
      presentation.accept(out.presentation);
      presentation.sync(engine, dt);
      hideVendored();
      // kill credit: a target our hit reached is dead once UCSM has stepped
      for (const [id, hit] of pendingHits) {
        const target = manager.entities.get(hit.targetId);
        if (target && target.alive === false) engine.confirmHit({ instanceId: hit.instanceId, targetId: hit.targetId, killed: true });
        if (manager.tick > (hit.tick ?? manager.tick) + 2 || !target) pendingHits.delete(id);
      }
    },
    reset() { if (engine) { engine.reset(); engine.arm('caster', armedIds); presentation?.reset(); transferred.clear(); } },
    state() {
      return engine
        ? { enabled: true, instances: engine.live().length, transferred: transferred.size, mutations: engine.stats.mutations, lastStepMs: engine.metrics.lastStepMs, armed: armedIds, refusals: { ...engine.stats.refusals } }
        : { enabled: false, instances: 0, transferred: 0, mutations: 0, lastStepMs: 0, armed: armedIds, refusals: {} };
    },
    get engine() { return engine; },
    dispose() { live.disable(); }
  };
  return live;
}
