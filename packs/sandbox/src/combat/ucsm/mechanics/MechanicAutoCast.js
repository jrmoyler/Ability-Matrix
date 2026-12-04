import { Vector3 } from 'three';
import { MECHANIC_PRESETS, MECHANIC_VARIANTS } from './presets.js';

/**
 * One-click casting for every combat mechanic, wherever the caster stands.
 *
 * A mechanic is more than an aim and a click: a weave needs three anchors, a
 * terrain shape needs clear ground, a convergence needs a compatible elemental
 * imprint to charge, a counter needs an attack to answer and a stance needs
 * blows to bank before it can release. Played by hand that is a setup each
 * time. In the sandbox the caster gets all of it staged for them, so pressing
 * Cast performs the whole move as if it were on the terrain it was built for:
 *
 *   weave        three anchors in a triangle ahead, linked in order
 *   worldshape   raised on the first clear spot ahead (it tries several)
 *   convergence  the preset's own ingredient imprinted, then charged
 *   counter      the guard, then an attack of the kind it answers
 *   stance       the form, three blows to fill its bank, then the finisher
 *
 * Cooldowns, energy and recovery are refreshed before every step: the sandbox
 * casts on demand. Everything runs through the same UCSM commands a player
 * issues, so the results, presentation and sound are the real ones.
 *
 * Positions are written in the caster's own frame: `x` to the right of the
 * view, `z` toward the camera (negative is ahead), the same convention as the
 * gameplay capture tool these recipes come from.
 */

const ATTACKER = 'practice-attacker';

/** The kind of attack each counter answers (default: a pulse). */
const COUNTER_THREAT = { 'vacuum-riposte': 'melee', 'stellar-return': 'projectile' };
/** The element a stance's practice blows carry (default: fire). */
const STANCE_BLOW = { 'antivenom-paradox': 'poison', 'the-elderwild-avatar': 'nature' };

const _forward = new Vector3();
const _right = new Vector3();

export class MechanicAutoCast {
  /** @param {import('./MechanicHost.js').MechanicHost} host */
  constructor(host) {
    this.host = host;
    this.app = host.app;
    this._session = null;
    this._serial = 0;
  }

  get systems() {
    return this.host.systems;
  }

  /** The preset behind a mechanic uid (base family or variant). */
  presetOf(uid) {
    return MECHANIC_VARIANTS[uid] ?? Object.values(MECHANIC_PRESETS).find((p) => p.uid === uid) ?? null;
  }

  /** Stop any recipe in flight. */
  cancel() {
    this._session = null;
  }

  /**
   * Perform a mechanic from start to finish.
   * @returns {Promise<{ok: boolean, uid: string, reason?: string}>}
   */
  async cast(uid) {
    const preset = this.presetOf(uid);
    if (!preset) throw new Error(`Unknown mechanic ${uid}`);
    const session = (this._session = Symbol(uid));
    const live = () => this._session === session;
    const app = this.app;

    // "No matter what": wake the sandbox and the combat layer if they are off.
    if (app.paused) app.input.emit('action', 'togglePause');
    if (!this.host.adapter.enabled) this.host.adapter.enabled = true;
    app.activeAim?.cancel?.();

    // A held stance of another kind, or a half-built weave, would refuse or
    // join this one: start every mechanic from clean.
    this.host.clear();
    this._refresh();
    this.host.selected = null;
    this.host.selectedUid = null;
    await this._frames(2);
    if (!live()) return { ok: false, uid, reason: 'superseded' };

    const family = preset.family;
    const variant = MECHANIC_VARIANTS[uid] ? uid : null;
    const recipe = {
      weave: () => this._weave(family, variant, live),
      worldshape: () => this._worldshape(family, variant, live),
      convergence: () => this._convergence(family, variant, preset, live),
      counter: () => this._counter(family, variant, uid, live),
      stance: () => this._stance(family, variant, uid, live)
    }[family];
    if (!recipe) return { ok: false, uid, reason: `no recipe for ${family}` };
    const result = await recipe();
    if (live()) this._session = null;
    return { uid, ...result };
  }

  /* ------------------------------------------------------------------ */
  /* recipes                                                             */
  /* ------------------------------------------------------------------ */

  async _weave(family, uid, live) {
    // A triangle ahead: left, right, then the far point closes it.
    const points = [[-1.5, -2.8], [1.4, -3], [0, -5.2]];
    for (const [x, z] of points) {
      if (!live()) return { ok: false, reason: 'superseded' };
      const result = await this._command(family, uid, this.ahead(x, z));
      if (!result.ok) return result;
      await this._seconds(0.32);
    }
    return { ok: true };
  }

  async _worldshape(family, uid, live) {
    // Shapes are refused where bodies stand; walk the candidates until one rises.
    const candidates = [[1, -3], [0, -3.5], [-1, -3], [0, -2.4], [1.8, -4], [-1.8, -4], [0, -5], [2.4, -2.2], [-2.4, -2.2]];
    let last = { ok: false, reason: 'no clear ground' };
    for (const [x, z] of candidates) {
      if (!live()) return { ok: false, reason: 'superseded' };
      last = await this._command(family, uid, this.ahead(x, z));
      if (last.ok) return last;
    }
    return last;
  }

  async _convergence(family, uid, preset, live) {
    const at = this.ahead(1, -3);
    const ingredient = preset.ingredientExample ?? 'water';
    // The imprint a previous cast of the right element would have left there.
    this.systems.m.submit({
      eventId: `autocast:${preset.uid}:${++this._serial}`,
      type: 'terrain-impact',
      ownerId: 'caster',
      teamId: 'player',
      abilityUid: 'sandbox/imprint',
      element: ingredient,
      position: at,
      shape: { kind: 'disc', x: at[0], z: at[2], r: 1 }
    });
    await this._frames(3);
    if (!live()) return { ok: false, reason: 'superseded' };
    return this._command(family, uid, at);
  }

  async _counter(family, uid, fullUid, live) {
    const c = this.app.character.position;
    const issued = this._issue(family, uid, [c.x, c.y, c.z]);
    if (!issued.ok) return issued;
    const manager = this.app.combat.manager;
    // Strike as the guard opens, the moment it was made for.
    for (let i = 0; i < 60 && live() && !manager.counterWindows?.has('caster'); i++) await this._frames(1);
    if (!live()) return { ok: false, reason: 'superseded' };
    const slug = fullUid.split('/').at(-1);
    const attacker = this._attacker();
    this.systems.m.submit({
      type: 'hit',
      ownerId: attacker,
      teamId: 'targets',
      targetIds: ['caster'],
      damage: 0.4,
      abilityUid: 'sandbox/strike',
      element: 'fire',
      tags: [COUNTER_THREAT[slug] ?? 'pulse'],
      sourcePosition: this.systems.m.entities.get(attacker).position
    });
    await this._seconds(2.4);
    this._retireAttacker();
    return { ok: true };
  }

  async _stance(family, uid, fullUid, live) {
    const c = this.app.character.position;
    const issued = this._issue(family, uid, [c.x, c.y, c.z]);
    if (!issued.ok) return issued;
    const s = this.systems;
    let held = null;
    for (let i = 0; i < 90 && live() && !(held = s.stance.active.get('caster')); i++) await this._frames(1);
    if (!live()) return { ok: false, reason: 'superseded' };
    if (!held) return this._settle(issued.id, 'stance did not take');

    // Bank the form: three blows it can absorb.
    const preset = s.preset(held);
    const attacker = this._attacker();
    const slug = fullUid.split('/').at(-1);
    const m = s.m;
    const caster = m.entities.get('caster');
    if (caster) caster.shields = Math.max(caster.shields ?? 0, 50);
    for (let i = 0; i < 3 && live(); i++) {
      m.submit({
        type: 'hit',
        ownerId: attacker,
        teamId: 'targets',
        targetIds: ['caster'],
        damage: preset ? Math.min(10, preset.bankCap / preset.reduction / 3 + 0.02) : 0.4,
        abilityUid: 'sandbox/strike',
        element: STANCE_BLOW[slug] ?? 'fire',
        tags: ['pulse'],
        sourcePosition: m.entities.get(attacker).position
      });
      await this._seconds(0.12);
    }
    // Let the bank fill, then release the finisher.
    for (let i = 0; i < 120 && live(); i++) {
      const now = s.stance.active.get('caster');
      if (!now || now.bank >= preset.bankCap - 0.001) break;
      await this._frames(1);
    }
    if (!live()) return { ok: false, reason: 'superseded' };
    await this._seconds(0.35);
    const current = s.stance.active.get('caster');
    let finished = { ok: true };
    if (current) {
      this._refresh();
      finished = this.host.cast(family, null, [0, 0, 1], 'finish', current.uid) ?? { ok: false };
    }
    await this._seconds(1.2);
    this._retireAttacker();
    return { ok: !!finished.ok, reason: finished.reason };
  }

  /* ------------------------------------------------------------------ */
  /* plumbing                                                            */
  /* ------------------------------------------------------------------ */

  /** A point in the caster's frame (see the class comment), on the floor. */
  ahead(x, z) {
    const cam = this.app.camera;
    cam.getWorldDirection(_forward);
    _forward.y = 0;
    if (_forward.lengthSq() < 1e-6) _forward.set(0, 0, -1);
    _forward.normalize();
    _right.set(-_forward.z, 0, _forward.x);
    const c = this.app.character.position;
    return [c.x + _right.x * x - _forward.x * z, 0, c.z + _right.z * x - _forward.z * z];
  }

  /**
   * Full energy, no cooldown, no recovery, and standing at full health: the
   * sandbox casts on demand, and the practice blows that stage a counter or a
   * stance must never leave the caster too hurt (or dead) to cast the next one.
   */
  _refresh() {
    const s = this.systems;
    const body = s.m.entities.get('caster');
    if (body) {
      if (!body.alive) s.m.setAlive('caster', true);
      body.pendingKill = false;
      body.health = body.maxHealth;
    }
    const actor = s.actor('caster');
    actor.energy = s.b.energy;
    actor.cooldowns = {};
    actor.recoveryUntil = 0;
  }

  /** Issue a command toward `position` (the body turns onto it). */
  _issue(family, uid, position) {
    this._refresh();
    const c = this.app.character.position;
    const dx = position[0] - c.x;
    const dz = position[2] - c.z;
    const length = Math.hypot(dx, dz);
    const direction = length > 1e-3 ? [dx / length, 0, dz / length] : [Math.sin(this.app.character.facing), 0, Math.cos(this.app.character.facing)];
    return this.host.cast(family, position, direction, 'cast', uid) ?? { ok: false, reason: 'refused' };
  }

  /** Issue, then wait for UCSM to activate (or refuse) it. */
  async _command(family, uid, position) {
    const issued = this._issue(family, uid, position);
    if (!issued.ok) return issued;
    return this._settle(issued.id);
  }

  /** The activation result for a command id, waited for over a few ticks. */
  async _settle(id, fallback = 'no activation') {
    const results = this.systems.results;
    for (let i = 0; i < 150; i++) {
      const found = results.findLast?.((r) => r.id === id) ?? [...results].reverse().find((r) => r.id === id);
      if (found) return { ok: found.ok, reason: found.reason ?? undefined };
      await this._frames(1);
    }
    return { ok: false, reason: fallback };
  }

  /**
   * Who strikes the caster: the nearest standing target in front of it when
   * there is one (so the counter's return lands on a body), else a practice
   * attacker placed where one would stand.
   */
  _attacker() {
    const m = this.systems.m;
    const adapter = this.app.combat;
    const c = this.app.character.position;
    let best = null;
    let bestD = Infinity;
    for (const slot of this.app.dummies?.ownSlots ?? []) {
      const dummy = slot.dummy;
      if (!dummy?.root?.visible) continue;
      const id = adapter._dummyId?.(dummy);
      if (!id || !m.entities.get(id)?.alive) continue;
      const d = Math.hypot(dummy.position.x - c.x, dummy.position.z - c.z);
      if (d < bestD && d < 9) {
        best = id;
        bestD = d;
      }
    }
    if (best) return best;
    m.upsertEntity({ id: ATTACKER, teamId: 'targets', position: this.ahead(1, -3), health: 50, alive: true });
    this._practice = true;
    return ATTACKER;
  }

  _retireAttacker() {
    if (!this._practice) return;
    this._practice = false;
    this.app.combat.manager.setAlive?.(ATTACKER, false);
  }

  /** Wait `n` rendered frames. */
  _frames(n) {
    return new Promise((resolve) => {
      let left = n;
      const step = () => (--left <= 0 ? resolve() : requestAnimationFrame(step));
      requestAnimationFrame(step);
    });
  }

  /** Wait `seconds` of sandbox time (it stands still while paused). */
  async _seconds(seconds) {
    const end = this.app.elapsed + seconds;
    const deadline = performance.now() + seconds * 1000 + 4000;
    while (this.app.elapsed < end && performance.now() < deadline) await this._frames(1);
  }
}
