/**
 * Elemental sovereignty forms.
 *
 * A stance is held, not fired: it follows the caster for up to `life`
 * seconds, scales their movement by `speed`, reduces incoming damage by
 * `reduction`, drains `drain` sovereignty per second and banks absorbed
 * impact up to `bankCap`. Selecting the held stance again releases the bank as
 * a radial finisher of `finisherRadius` metres. Each form adds one passive
 * (`passive`), resolved by `StanceManager`; `detail` is the player-facing
 * description. The presentation lives in `stance-presentation.js`,
 * `StanceHeroGeometry.js` and `StancePhaseGeometry.js`.
 *
 * All timing is in seconds, distances in metres.
 */
const stance = (slug, name, element, data) =>
  Object.freeze({
    uid: `mechanics/stance/${slug}`,
    family: 'stance',
    name,
    element,
    range: 18,
    cost: 14, // sovereignty to enter
    cooldown: 18,
    anticipation: 0.5,
    recovery: 0.5,
    castAnim: 'cast3',
    life: 15, // maximum hold
    drain: 5, // sovereignty per second while held
    bankCap: 2, // banked impact multiplier ceiling for the finisher
    ...data
  });

export const STANCE_VARIANTS = Object.freeze([
  stance('crown-of-the-first-ember', 'Crown of the First Ember', 'fire', {
    speed: 1.05, reduction: 0.20, finisherRadius: 4.3, damage: 1.3,
    passive: 'ember', detail: 'Every third cast ignites a close fire burst.'
  }),
  stance('the-pale-monarch', 'The Pale Monarch', 'frost', {
    speed: 0.88, reduction: 0.50, finisherRadius: 4.5, damage: 0.8,
    passive: 'retaliate', detail: 'Blocking a nearby attacker returns a chilling shard.'
  }),
  stance('thundergod-conduction', 'Thundergod Conduction', 'storm', {
    speed: 1.20, reduction: 0.15, finisherRadius: 3.8, damage: 1,
    passive: 'chain', detail: 'Every second standard cast knockdown or freeze arcs to a nearby enemy.'
  }),
  stance('leviathans-mantle', "Leviathan's Mantle", 'water', {
    speed: 1.00, reduction: 0.35, finisherRadius: 5.4, damage: 0.9,
    passive: 'tide', detail: 'Every second cast sends a wet pulse around the caster.'
  }),
  stance('titan-of-the-deep-strata', 'Titan of the Deep Strata', 'earth', {
    speed: 0.62, reduction: 0.70, finisherRadius: 5.8, damage: 1.15,
    drain: 6, bankCap: 3, passive: 'quakes', detail: 'Absorbing impact periodically releases a close tremor.'
  }),
  stance('diamond-sovereign', 'Diamond Sovereign', 'crystal', {
    speed: 0.80, reduction: 0.48, finisherRadius: 4.8, damage: 0.95,
    passive: 'facet', detail: 'Blocks unfold three blade facets. Every second block adds 0.35 shield, up to one shield.'
  }),
  stance('skybreaker-form', 'Skybreaker Form', 'wind', {
    speed: 1.32, reduction: 0.17, finisherRadius: 5.2, damage: 0.85,
    passive: 'slipstream', detail: 'Every three metres raises an aerial step and banks 0.3 power. Standard hits during the step juggle a target. Release for a cyclone dive.'
  }),
  stance('maestro-of-ruin', 'Maestro of Ruin', 'sound', {
    speed: 1.08, reduction: 0.25, finisherRadius: 4.9, damage: 1,
    passive: 'cadence', detail: 'Land three distinct casts 0.3–1.25 s apart to bank 0.85 power.'
  }),
  stance('the-elderwild-avatar', 'The Elderwild Avatar', 'nature', {
    speed: 0.84, reduction: 0.42, finisherRadius: 5.3, damage: 0.84,
    passive: 'regrowth', detail: 'A block plants a 2.2 m living root bed that lasts two seconds. Bark can sprout once every 1.5 s.'
  }),
  stance('venom-regent', 'Venom Regent', 'poison', {
    speed: 1.10, reduction: 0.24, finisherRadius: 4.1, damage: 0.95,
    passive: 'venom', detail: 'Link distinct casts within two seconds to evolve three venom stages. Poisoned foes feed the bank. Stage three lands a toxic bite.'
  }),
  stance('solar-ascendant', 'Solar Ascendant', 'light', {
    speed: 1.14, reduction: 0.22, finisherRadius: 4.6, damage: 1.05,
    passive: 'horizon', detail: 'Cross two cast trails within 2.5 seconds to strike foes within 1.35 m of the crossing and bank 0.45 power.'
  }),
  stance('seraphic-judgment', 'Seraphic Judgment', 'holy', {
    speed: 0.93, reduction: 0.45, finisherRadius: 5.1, damage: 1,
    passive: 'intercession', detail: 'A block wards the most injured visible ally within six metres with 75% of the blocked damage, up to one shield.'
  })
]);
