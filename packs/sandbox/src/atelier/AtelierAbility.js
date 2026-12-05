import { ContactLight } from './ContactLight.js';
import { Ability, AbilityPhase } from '../abilities/Ability.js';
import { settings } from '../config/settings.js';

// Art is authored in metres in a local frame. The same transform places its
// visible contact and its hit volume in the arena, including rotated casts.
export function abilityFor(spell) {
  return class AtelierAbility extends Ability {
    constructor(context) {
      super(spell.id, context);
      this.group.matrixAutoUpdate = true;
      this.art = spell.build(this.group);
      this.contactLight = new ContactLight(context, spell);
      this.struck = new Map();
      this.targets = [];
      this.contacts = [];
      this.contactCount = 0;
      this.strike = this._strike.bind(this);
    }

    get handlesOwnHits() { return true; }

    onSpawn() {
      this.contactLight.reset();
      this.contacted = false;
      this.struck.clear();
      this.contactCount = 0;
      this.duration = Math.max(0.2, Math.min(12, this.config.lifetime * settings.global.lifetime));
      this.scale = spell.cast === 'zone' ? this.config.zoneRadius / spell.radius : 1;
      this.scale = Math.max(0.1, Math.min(4, this.scale));
      this.group.scale.setScalar(this.scale);
      this.group.rotation.y = Math.atan2(this.direction.x, this.direction.z);
      this.pointAt(spell.cast === 'zone' ? 1 : 0, this.group.position);
      this.group.updateMatrix();
      spell.update(this.art, 0, this.length, this.strike);
    }

    _strike(key, x, z, radius) {
      this.contacted = true;
      const dx = this.direction.x, dz = this.direction.z;
      const wx = this.group.position.x + (dz * x + dx * z) * this.scale;
      const wz = this.group.position.z + (dz * z - dx * x) * this.scale;
      const r = radius * this.scale;
      if (this.contactLight.stamp(this.age, wx, wz, r)) this.lightBoost = 1.8;
      if (this.ctx.expansionOwnerId) {
        const disc = this.contacts[this.contactCount] ??= {};
        Object.assign(disc, { x: wx, z: wz, r });
        this.contactCount++;
      }
      const field = this.ctx.dummies;
      if (!field) return;
      field.findTargets(wx, wz, r, this.targets);
      let seen = this.struck.get(key);
      if (!seen) this.struck.set(key, seen = new Set());
      const hit = settings.dummies.hit;
      for (const body of this.targets) {
        if (seen.has(body) || body.immuneTo?.(this)) continue;
        if (!hit.enabled && !field.slots.some(slot => slot.external && slot.dummy === body)) continue;
        seen.add(body);
        this.contactLight.bodyContact(this.age, body.position, r);
        const sx = body.position.x - wx, sz = body.position.z - wz;
        const d = Math.hypot(sx, sz);
        body.kill(d > 0.001 ? sx / d : dx, d > 0.001 ? sz / d : dz, hit);
      }
    }

    touchesBody(body) {
      for (let i = 0; i < this.contactCount; i++) {
        const p = this.contacts[i];
        if (Math.hypot(p.x - body.x, p.z - body.z) <= p.r + body.r) return true;
      }
      return false;
    }

    update(dt) {
      if (!this.isActive || dt <= 0) return;
      this.contactCount = 0;
      const end = Math.min(this.duration, this.age + dt * settings.global.speed);
      const steps = Math.ceil((end - this.age) * 60);
      const delta = steps ? (end - this.age) / steps : 0;
      for (let i = 0; i < steps; i++) {
        this.age = i + 1 === steps ? end : this.age + delta;
        const t = this.age / this.duration;
        spell.update(this.art, t, this.length, this.strike);
        this.phase = t >= 0.88 ? AbilityPhase.FADE : this.contacted ? AbilityPhase.IMPACT : AbilityPhase.TRAVEL;
        this.u = spell.cast === 'zone' && this.contacted ? 1 : Math.min(1, t / 0.8);
        this.front = this.u * this.length;
        this.pointAt(spell.cast === 'zone' ? 1 : this.u, this.position);
      }
      this._updateLight(dt, Math.sin(Math.PI * this.age / this.duration));
      if (this.age >= this.duration) this.phase = AbilityPhase.DONE;
    }

    onDestroy() {
      this.struck.clear();
      this.targets.length = this.contactCount = 0;
    }

    dispose() {
      const resources = new Set();
      this.group.traverse(o => {
        if (o.geometry) resources.add(o.geometry);
        for (const material of [].concat(o.material ?? [])) resources.add(material);
      });
      for (const resource of resources) resource.dispose();
      super.dispose();
    }
  };
}
