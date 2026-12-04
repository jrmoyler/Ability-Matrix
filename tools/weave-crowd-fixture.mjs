// Called inside the sandbox page. Stage normal targets/actions so each network
// can demonstrate its specific trigger in the crowded camera.
export function stageWeaveCrowd(p, uid, x, z) {
  if (!p.wave) return false;
  const h = app.combat.mechanics;
  const manager = h.systems.m;
  const anchors = [...manager.anchors.values()].filter((a) => a.uid === uid);
  const [first, second] = anchors;
  const mid = [(first.position[0] + second.position[0]) / 2, 0, (first.position[2] + second.position[2]) / 2];
  const { dummy } = app.dummies.ownSlots[0];
  if (p.behavior === 'standing-wave') dummy.place(x + 0.35, z, 0);
  else if (p.behavior === 'stellar-strike') {
    const center = anchors.reduce(([a, b], v) => [a + v.position[0] / 3, b + v.position[2] / 3], [0, 0]);
    dummy.place(center[0], center[1], 0);
  } else if (['root-conduit', 'contamination', 'solar-focus'].includes(p.behavior)) {
    dummy.place(mid[0], mid[2], 0);
  } else {
    if (p.behavior === 'shadow-step') {
      // Re-arm the entry trigger after the preceding scenario used the same lane.
      app.character.position.set(0, 0, 0);
      captureSteps(2);
    }
    app.character.position.set(...mid);
    if (p.behavior !== 'shadow-step') {
      captureSteps(1);
      manager.submit({
        type: 'hit',
        ownerId: app.combat._dummyId(dummy),
        teamId: 'targets',
        abilityUid: 'practice/telegraphed-strike',
        element: 'fire',
        targetIds: ['caster'],
        damage: 0.12,
        sourcePosition: [mid[0], 0, mid[2] - 4],
        position: mid,
        tags: ['projectile']
      });
    }
  }
  return true;
}
