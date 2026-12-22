import { actionOf } from '../../../../presets/eteru/gameplay.js';
import { STATUS_OF } from '../combat/ucsm/ontology.js';
import { marginalBlow } from '../combat/balance/budgets.js';

export function attackBudget(row) {
  return {
    role: row.ultimate ? 'ultimate' : row.cast === 'zone' ? 'zone' : 'strike',
    shape: Math.min(1, (row.zoneRadius || 1) / 12 + row.cooldown / 16)
  };
}

// The simulator and duel use the same role budget. Never let the framework
// guess offensive damage from the names of footsteps, wards or other utility.
export function eteruEffects(row, duration) {
  const action = actionOf(row);
  switch (action) {
    case 'line':
    case 'zone': {
      const { role, shape } = attackBudget(row);
      return [{ op: 'damage', amount: marginalBlow(role, 0, shape) }];
    }
    case 'terrain': return [{ op: 'terrain', duration }];
    case 'debuff': return [{ op: 'status', status: STATUS_OF[row.element], duration }];
    case 'ward': return [{ op: 'shield', amount: row.scale === 'epic' ? 0.65 : 0.4, duration }];
    case 'sanctuary': return [{ op: 'shield', amount: 0.25, duration }, { op: 'terrain', duration }];
    case 'heal': return [{ op: 'heal', amount: row.ultimate ? 0.8 : 0.32 }];
    case 'focus': return [{ op: 'resource', amount: 0.5 }];
    case 'empower': return [{ op: 'status', status: 'amplified', target: 'ally', duration }];
    case 'dash':
    case 'haste': return [{ op: 'haste', amount: 0.35, duration }];
    default: throw new Error('Unhandled Eteru role: ' + row.role);
  }
}

// Called once at contact after the adapter has registered live actors. A self
// activation is never a hit on the caster: earth footsteps must not root them.
export function resolveEteruLanding(adapter, row, meta, point, radius) {
  const { app, manager } = adapter;
  const event = {
    ownerId: 'caster', teamId: 'player', abilityUid: row.uid, element: row.element,
    castId: meta.castId, position: [point.x, 0, point.z]
  };
  if (row.cast === 'self') {
    const caster = manager.entities.get('caster');
    if (!caster?.alive || caster.pendingKill) return true;
    const action = actionOf(row);
    const [effect] = eteruEffects(row, row.duration);
    switch (action) {
      case 'dash': app.locomotion.requestDash(); break;
      case 'ward':
      case 'sanctuary':
        // Refresh a ward without stacking it or consuming a stronger shield.
        caster.shields = Math.max(caster.shields, effect.amount);
        if (action === 'sanctuary') {
          const [x, , z] = caster.position;
          manager.submit({ ...event, type: 'terrain-impact', position: [x,0,z], shape: { kind: 'disc', x, z, r: 2 } });
        }
        break;
      case 'heal':
        manager.commitHeal({ ...event, targetId: 'caster', amount: effect.amount });
        break;
      case 'focus':
        for (const [uid, seconds] of app.cooldowns) {
          if (uid !== row.uid && seconds > 0) app.cooldowns.set(uid, Math.max(0, seconds - effect.amount));
        }
        break;
      // Haste and reach track active casts, so cancellation also ends them.
    }
    return true;
  }
  if (row.role === 'debuff') {
    const targetIds = [];
    for (const [id, dummy] of adapter._byId) {
      if (!dummy.alive || !adapter._expansionTargetable(id)) continue;
      const { position } = dummy;
      if (Math.hypot(position.x - point.x, position.z - point.z) <= radius) targetIds.push(id);
    }
    if (targetIds.length) manager.submit({ ...event, type: 'status', targetIds });
  }
  return false;
}
