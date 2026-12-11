# Genome and phenotype

## Genome

`tools/build-metamorphosis.mjs` reads the castables the sandbox ships (`presets/catalog.json` with each entry's preset file, plus `presets/expansion` and `presets/atelier`) and calls `genomeFromPreset` for each ability, buff and summon. That writes `packs/sandbox/src/metamorphosis/data/castables.js` (423 entries) and `docs/phase-ii/project-metamorphosis/data/compatibility.json`. `node tools/build-metamorphosis.mjs --check` fails when either file is stale, and a test runs it.

A genome holds:

- `uid`, `pack`, `kind`, `label`, `element`, `cast`
- `delivery`, classified from the cast shape:
  - `self` or buff → aura
  - summon → summon
  - `path` → tether
  - `gate`, `ring`, `scribe` → construct
  - `line` with a speed → projectile, without → beam
  - `zone` lasting ≥ 1.5 s → field, shorter → pulse
- `runtime`: `live` (403) or `cinematic` (20, from the shot packs)
- `deliveries`: the delivery plus the transitions it allows
- `channels` and `locked`: which of the ten channels mutations may write, with a reason for each lock
- `base`: speed, range, radius, length, `lifeTicks`, `cooldownTicks`, damage, energy, potency, stability, resistance

The numbers come from the preset's own settings. Damage is derived from cooldown, clamped to 0.3–1.5 UCSM units, because presets carry no common damage field. That derivation is an approximation and is documented as one in [Known limitations](KNOWN-LIMITATIONS.md).

Genomes are deep-frozen. The registry (`createGenomeRegistry`) is a Map by uid.

### Channel locks

| Delivery | Locked channels | Reason |
|---|---|---|
| field | kinetic | stationary zone has no authored movement |
| summon | delivery, kinetic, control, spatial | player-driven summon owns its movement, body and ownership |
| aura | kinetic, targeting, spatial, control | self buff is bound to the caster body |
| any cinematic shot | delivery, spatial, kinetic, targeting, control | cinematic shot owns its authored choreography |

A mutation that needs a locked channel is refused with `unsupported-channel`. Because of this rule, cinematic castables can never be **supported** in the matrix; a test enforces it.

### Delivery transitions

| From | Allowed to |
|---|---|
| projectile | field, pulse, construct, tether |
| beam | pulse, tether, field |
| pulse | field, projectile |
| field | construct, pulse |
| tether | beam, pulse |
| construct | field, pulse |
| aura | pulse |
| summon | none |

Any other transition is refused with `unsupported-delivery-transition`.

## Phenotype channels

| Channel | Fields | Example writers |
|---|---|---|
| elemental | `composition` (micro-shares summing to 1,000,000), `original` | transmutation, absorption, fusion |
| delivery | `delivery` | delivery-metamorphosis, morphogenesis |
| spatial | `radius`, `length`, `topology` (point, line, disc, ring, network, lattice, front), `branches` | morphogenesis, ascension |
| kinetic | `speed`, `accel`, `dir`, `curve`, `curveRate` | kinetic-adaptation, reversal |
| targeting | `mode`, `targetId`, `turnRate`, `acquireRadius`, `allegiance` | targeting-adaptation |
| effect | `damage`, `heal`, `statuses`, `pulseEvery`, `displacement` | absorption, transmutation, degradation |
| temporal | `lifeTicks`, `ageTicks`, `maxLifeTicks`, `renewals` | adaptive-persistence |
| energetic | `energy`, `potency`, `stability`, `resistance`, `absorbed` | every family (costs), resonant-evolution |
| control | `ownerId`, `teamId`, `phase` (material, ethereal, grounded), `reversed`, suppression and locks | reversal, phase-shift |
| presentation | `form`, `morph`, `palette`, `residue` | every family that changes the look |

The **dominant element** is the largest share; ties break alphabetically, so the result is deterministic. Element conditions and statuses use the dominant element.
