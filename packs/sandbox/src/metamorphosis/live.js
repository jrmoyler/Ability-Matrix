/**
 * Live arena integration (opt-in).
 *
 * When enabled, every committed UCSM `cast-start` of a vendored cast becomes a
 * MutationEngine instance with `authority: 'mutated'`: it shadows the vendored
 * cast and changes nothing — it emits no hits and is not drawn — until it (or
 * its lineage) mutates. On the first mutation the engine emits `transfer`;
 * from then on:
 *   - the vendored cast is retired through its own manager (phase `done`, so
 *     the manager destroys and pools it next frame: group, light, particles
 *     and landing all stop), and its group is hidden this frame;
 *   - UCSM hit / status / terrain events the vendored cast still submits for
 *     that castId are dropped (the engine's own hits, tagged `metamorphosis`,
 *     are the cast's only combat output, so damage is never duplicated);
 *   - pack-local reactions on the dummies done in that cast's attribution
 *     scope (kill/ragdoll, freeze, carry, hold, target searches) are refused,
 *     for casts that cannot be retired;
 *   - the phenotype body (presentation.js) is drawn from the shadow's
 *     position, which tracks the vendored front.
 * A shadow whose vendored cast lands or ends without mutating is cancelled:
 * it never takes over a cast the player has already seen resolve.
 * UCSM `interrupt` cancels the interrupted entities' instances (its
 * targetIds); cancelled casts are never respawned. `disable()` restores
 * `submit`, the Catalyst step, the dummy hooks, and clears every instance.
 *
 * Order each frame (after App's combat update): engine.advance(dt) reads
 * Genesis (read-only), emits hits → UCSM queue (next manager tick), deposits →
 * Genesis queue, reactions → Catalyst queue; Catalyst records committed this
 * frame are observed for the next engine step.
 */
import { MutationEngine } from './engine.js';
import { observeWorld, combatPorts } from './simulation.js';
import { MetamorphosisPresentation } from './presentation.js';
import { LAYER } from '../core/Layers.js';
import { Dummy } from '../combat/Dummy.js';

const VENDORED_TYPES = new Set(['hit', 'status', 'terrain-impact']);
/** Vendored ability phases that can be retired early (every pack's AbilityPhase). */
const RETIRABLE = new Set(['travel', 'impact', 'fade']);
/** Deliveries whose shadow travels with the vendored front. */
const TRAVELLING = new Set(['projectile', 'pulse']);
/** Dummy methods through which a cast reacts on a body on its own. */
const DUMMY_REACTIONS = ['kill', 'freeze', 'carry', 'hold'];
/** Pending own hits older than this many UCSM ticks were rejected or lost. */
const PENDING_TTL = 30;

export function installLiveMetamorphosis(app, { registry }) {
  const manager = app.combat?.manager;
  if (!manager) throw new Error('live Metamorphosis needs UCSM (app.combat)');
  const world = app.worldState?.engine;
  const pendingHits = new Map();
  /** castId → { uid, ability, delivery } for every shadowed vendored cast. */
  const shadows = new Map();
  /** castId → { uid, ownerId, teamId, ability } stationary casts waiting for their front to land. */
  const deferred = new Map();
  const transferred = new Set();
  const records = [];
  const restore = [];
  let engine = null, presentation = null, armedIds = [];
  let catalystTap = null;

  const adapter = () => app.combat;
  /** The vendored ability instance of a castId, if it is still tracked. */
  function vendoredOf(castId) {
    const combat = adapter();
    for (const ability of combat?._tracked ?? []) if (combat._meta?.get(ability)?.castId === castId) return ability;
    return null;
  }
  /** Is a pack-local reaction being made right now on behalf of a transferred cast? */
  function muted() {
    const scope = adapter()?.scope;
    return !!(engine && scope && !scope.reactionId && transferred.has(scope.castId));
  }

  function ports() {
    return {
      world: world ? { sample: (x, z) => observeWorld(world, x, z), deposit: d => world.enqueue(d), cellSize: world.cellSize } : undefined,
      reactions: app.catalyst ? { submit: input => { try { return app.catalyst.engine.submit(input); } catch (error) { return { accepted: false, reason: error.message }; } } } : undefined,
      combat: combatPorts(manager, pendingHits),
      lineOfSight: (a, b) => !manager.mechanics?.worldshape?.blocked?.(a, b)
    };
  }

  /** Observe every Catalyst step; restorable, and re-attached if the bridge swaps engines. */
  function tapCatalyst() {
    const bridge = app.catalyst;
    if (!bridge?.engine || catalystTap?.engine === bridge.engine) return;
    const target = bridge.engine;
    const original = target.step;
    target.step = function (...args) {
      const out = original.apply(this, args);
      if (engine) for (const r of out ?? []) records.push(r);
      return out;
    };
    catalystTap = { engine: target, original, wrapper: target.step };
  }
  function untapCatalyst() {
    if (catalystTap && catalystTap.engine.step === catalystTap.wrapper) catalystTap.engine.step = catalystTap.original;
    catalystTap = null;
  }

  function spawnShadow({ uid, castId, ownerId, teamId, position, direction, ability }) {
    // the vendored cast's aimed length is where the player sees it land; range-end mutations fire there
    const range = Number.isFinite(ability?.length) && ability.length > 0 ? ability.length : null;
    const id = engine.spawn({ uid, castId, ownerId, teamId, position, direction, range });
    if (id) shadows.set(castId, { uid, ability, delivery: registry.get(uid)?.delivery });
  }

  function onEvent(event, m) {
    if (!engine) return;
    if (event.type === 'cast-start' && event.abilityUid && registry.has(event.abilityUid) && !event.tags?.includes('metamorphosis')) {
      const ownerId = event.ownerId ?? 'caster', teamId = event.teamId ?? 'player';
      const ability = vendoredOf(event.castId);
      const genome = registry.get(event.abilityUid);
      if (ability && genome.delivery === 'field') {
        // A stationary zone stands where the vendored front lands, not at the caster.
        deferred.set(event.castId, { uid: event.abilityUid, ownerId, teamId, ability });
        return;
      }
      // The vendored instance knows where it really started and which way it went
      // (hosted runtimes aim with their own aim, not app.aim).
      const yaw = app.aim?.facing ?? 0;
      const direction = ability?.direction ? [ability.direction.x, ability.direction.z] : [Math.sin(yaw), Math.cos(yaw)];
      const position = ability?.origin ? [ability.origin.x, 0, ability.origin.z] : (event.position ?? [0, 0, 0]);
      spawnShadow({ uid: event.abilityUid, castId: event.castId, ownerId, teamId, position, direction, ability });
    }
    // UCSM semantics (MechanicSystems): an interrupt cancels its targets.
    if (event.type === 'interrupt') {
      const victims = event.targetIds?.length ? event.targetIds : (event.ownerId ? [event.ownerId] : []);
      for (const id of victims) engine.interruptOwner(id);
    }
    // Kill credit: our hit was just committed; its damage effect says whether it felled the body.
    if (event.type === 'hit' && pendingHits.has(event.eventId)) {
      const hit = pendingHits.get(event.eventId);
      pendingHits.delete(event.eventId);
      const fx = m?.effects?.find(e => e.kind === 'damage' && e.effectId === `damage:${event.eventId}:${hit.targetId}`);
      if (fx) engine.confirmHit({ instanceId: hit.instanceId, targetId: hit.targetId, killed: fx.health === 0 });
    }
  }

  /** Hand a transferred cast over: retire the vendored instance, or at least hide it. */
  function retireVendored() {
    const combat = adapter();
    for (const ability of combat?._tracked ?? []) {
      const meta = combat._meta?.get(ability);
      if (!meta || !transferred.has(meta.castId)) continue;
      if (ability.group) ability.group.visible = false;
      if (RETIRABLE.has(ability.phase)) ability.phase = 'done';
    }
  }

  /** Shadows whose vendored cast resolved without a mutation never take over. */
  function settleShadows() {
    for (const [castId, s] of shadows) {
      if (transferred.has(castId)) continue;
      const live = engine.live().some(i => i.castId === castId);
      if (!live) { shadows.delete(castId); continue; }
      const a = s.ability;
      const ended = a && !a.isActive;
      const landed = a && TRAVELLING.has(s.delivery) && (a.u ?? 0) >= 1;
      if (ended || landed) {
        engine.cancel(castId, 'vendored-resolved');
        shadows.delete(castId);
      }
    }
    for (const [castId, d] of deferred) {
      if (!d.ability.isActive) { deferred.delete(castId); continue; }
      if ((d.ability.u ?? 1) < 1) continue;
      deferred.delete(castId);
      const p = d.ability.pointAt ? d.ability.pointAt(1, d.ability.position.clone()) : d.ability.position;
      spawnShadow({ uid: d.uid, castId, ownerId: d.ownerId, teamId: d.teamId, position: [p.x, 0, p.z], direction: [d.ability.direction.x, d.ability.direction.z], ability: d.ability });
    }
    // forget casts that are entirely over
    for (const castId of transferred) {
      if (!engine.live().some(i => i.castId === castId) && !vendoredOf(castId)) transferred.delete(castId);
    }
  }

  /** What the renderer may draw: only instances that own their cast (never a silent shadow). */
  function drawable() {
    const instances = new Map();
    for (const [id, inst] of engine.instances) if (engine.isAuthoritative(inst)) instances.set(id, inst);
    return { instances };
  }

  function hookDummies() {
    for (const name of DUMMY_REACTIONS) {
      const original = Dummy.prototype[name];
      if (typeof original !== 'function') continue;
      const wrapped = function (...args) { return muted() ? (name === 'kill' || name === 'freeze' ? false : undefined) : original.apply(this, args); };
      Dummy.prototype[name] = wrapped;
      restore.push(() => { if (Dummy.prototype[name] === wrapped) Dummy.prototype[name] = original; });
    }
    const field = app.dummies;
    for (const name of ['findTargets', 'findBodies']) {
      if (!field || typeof field[name] !== 'function') continue;
      const own = Object.prototype.hasOwnProperty.call(field, name);
      const original = field[name];
      const wrapped = function (x, z, radius, out = []) {
        if (muted()) { out.length = 0; return out; }
        return original.call(this, x, z, radius, out);
      };
      field[name] = wrapped;
      restore.push(() => { if (field[name] === wrapped) { if (own) field[name] = original; else delete field[name]; } });
    }
  }

  let originalSubmit = null, submitWrapper = null, unlisten = null;

  const live = {
    get enabled() { return !!engine; },
    enable(modifierIds = armedIds) {
      if (engine) live.disable();
      armedIds = [...modifierIds];
      engine = new MutationEngine({ genomeOf: uid => registry.get(uid) ?? null, ports: ports(), authority: 'mutated', seed: 1 });
      engine.arm('caster', armedIds);
      presentation = new MetamorphosisPresentation(app.scene, { layer: LAYER.VFX, reducedMotion: () => !!globalThis.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches });
      unlisten = manager.onEvent(onEvent);
      tapCatalyst();
      hookDummies();
      originalSubmit = manager.submit;
      submitWrapper = (event, reaction) => {
        // A transferred cast's vendored combat output is replaced by the engine's own.
        if (engine && VENDORED_TYPES.has(event?.type) && transferred.has(event.castId) && !event.tags?.includes('metamorphosis')) return null;
        return originalSubmit.call(manager, event, reaction);
      };
      manager.submit = submitWrapper;
      return armedIds;
    },
    disable() {
      if (!engine) return;
      unlisten?.(); unlisten = null;
      // Restore the exact original unless something wrapped us since; then our wrapper is inert (engine is null).
      if (manager.submit === submitWrapper) manager.submit = originalSubmit;
      originalSubmit = submitWrapper = null;
      untapCatalyst();
      for (const undo of restore.splice(0).reverse()) undo();
      presentation?.dispose(); presentation = null;
      engine = null;
      transferred.clear(); shadows.clear(); deferred.clear(); pendingHits.clear(); records.length = 0;
    },
    update(dt) {
      if (!engine || app.paused) return;
      tapCatalyst();
      for (const r of records.splice(0)) engine.observeReaction(r);
      engine.advance(Math.min(dt, 0.25));
      const out = engine.drain();
      for (const p of out.presentation) {
        if (p.kind === 'transfer') transferred.add(p.detail.castId);
      }
      retireVendored();
      settleShadows();
      // Draw: a newly transferred body is created at the shadow's position this
      // frame; mutate/transfer cues are re-applied once its record exists.
      presentation.accept(out.presentation);
      presentation.sync(drawable(), dt);
      presentation.accept(out.presentation.filter(p => p.kind === 'mutate' || p.kind === 'transfer'));
      for (const [id, hit] of pendingHits) if (manager.tick > (hit.tick ?? manager.tick) + PENDING_TTL) pendingHits.delete(id);
    },
    reset() {
      if (!engine) return;
      engine.reset(); engine.arm('caster', armedIds); presentation?.reset();
      transferred.clear(); shadows.clear(); deferred.clear(); pendingHits.clear(); records.length = 0;
    },
    state() {
      return engine
        ? { enabled: true, instances: engine.live().length, shadows: shadows.size, transferred: transferred.size, mutations: engine.stats.mutations, lastStepMs: engine.metrics.lastStepMs, armed: armedIds, refusals: { ...engine.stats.refusals } }
        : { enabled: false, instances: 0, shadows: 0, transferred: 0, mutations: 0, lastStepMs: 0, armed: armedIds, refusals: {} };
    },
    get engine() { return engine; },
    dispose() { live.disable(); }
  };
  return live;
}
