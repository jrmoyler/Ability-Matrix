export function eteruSettings(row) {
  const { range, minRange, cooldown, castAnim, zoneRadius, duration, cast, ultimate } = row;
  return {
    range, minRange, cooldown, castAnim,
    ...(cast === 'self' ? { aimStyle: 'self' } : {}),
    ...(cast === 'zone' ? { zoneRadius } : {}),
    speed: cast === 'line' ? Math.max(8, range / Math.min(1.5, duration * 0.46)) : 48,
    lifetime: Math.max(0.5, Math.min(duration, 12)), scale: 1,
    lightColor: row.accent, lightIntensity: ultimate ? 7 : 3, lightRadius: ultimate ? 8 : 4
  };
}

// One set of gameplay rules shared by the book, framework and live arena.
// The source "summon" facet includes weapons and wings, not controllable pets.
export function actionOf(row) {
  if (row.role === 'movement') return ['portal','rift'].includes(row.type) ? 'dash' : 'haste';
  if (row.role === 'defense') return 'ward';
  if (row.role === 'feedback') return 'focus';
  if (row.role === 'support') {
    if (row.type === 'heal' || ['918','928','939','962'].includes(row.id)) return 'heal';
    if (['916','936'].includes(row.id)) return 'haste';
    if (['921','943','946'].includes(row.id) || row.type === 'summon') return 'ward';
    if (row.type === 'seal') return 'sanctuary';
    if (['917','920'].includes(row.id) || row.type === 'buff') return 'empower';
    return 'focus';
  }
  if (row.role === 'attack') return row.cast;
  return row.role === 'debuff' ? 'debuff' : 'terrain';
}

export function describeEteru(row) {
  return {
    line: 'Strikes along the aimed path.',
    zone: 'Strikes inside the circle on landing.',
    dash: 'Dashes and boosts movement speed by 35%.',
    haste: 'Boosts movement speed by 35% while active.',
    ward: 'Refreshes a protective shield.',
    focus: 'Shortens other running cooldowns by half a second.',
    heal: 'Restores missing health.',
    empower: 'Extends cast reach by 20% while active.',
    sanctuary: 'Grants a ward and places an elemental field at your feet.',
    debuff: 'Applies an elemental status to enemies in the circle.',
    terrain: 'Leaves an elemental field for reactions.'
  }[actionOf(row)];
}
