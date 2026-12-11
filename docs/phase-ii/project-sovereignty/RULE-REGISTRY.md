# Spatial Rule Registry

The registry in `packs/sandbox/src/sovereignty/rules.js` declares each v1 channel, unit, input type, range, neutral, intended consumer and allowed policies. Definitions carry one to twelve statements. Every statement has a channel, value and target. Optional fields are an elemental predicate, priority override, policy and positive weight for weighted means. Targeting includes all, the owner, allies including the owner, enemies with a known opposing team, or other identified actors. Missing team data cannot satisfy the enemy predicate. All checks use current control rather than the originating cast's damage source.

Only eligible occupants or traced segments contribute. The active, contested and unstable phases expose rules. Zero intensity or suppression disables them. Each domain pays the same declared upkeep regardless of how many occupants reuse its snapshot. Rules confer no direct authority to heal, move, deal damage or withdraw world resources. Consumers must follow their own permissions. Absent channels use neutral values.

## Resolution

1. Evaluate conditions before stacking. Scale deviation from neutral by intensity, clamp each input and sort by descending priority, typed source rule ID, then stable instance ID. IDs break ties independently of registration order. A rule's ID joins the definition ID, channel, target and element filter. A second assignment with those same keys is refused.
2. Resolve each channel independently. An explicit winning cancel clears that channel. Neutralization clears the channel when the winning source and a rival oppose each other and either requests neutralization. Exclusive and priority nominate a single contributor. A suppressing winner excludes opposing teams. A lower-ranked incompatible operator does not silently participate.
3. Scalar channels allow a bounded weighted mean, min, max and an operation appropriate to the unit. Components of a vector are only added, averaged or selected. Boolean permissions never use arithmetic. A contested equal-priority numerical tie with compatible operators uses a weighted mean. Allied reinforcement requires at least two distinct same-team sources aligned with the result relative to neutral. It increases scalar deviation by 10% once, subject to the channel cap. No pair enumeration is needed.
4. Freeze values and source rows. Check `active[].effectivePolicy`, optional `reinforced` and `suppressed[].reason` before displaying a win. Re-evaluate at exit or disposal. A rejected or expired domain has no local influence.

## Coverage

Run `node --test tests/sovereignty-rules.test.mjs`. The parameterized run visits 529 ordered pairs and 12,167 ordered triples. Sorting the input indices and counting sets without repetition verifies 253 mixed pairs and 1,771 distinct triples. Each run creates actual runtime instances. The test offsets origins so that even annuli and disconnected volumes include the shared sample, compresses formation and active duration to one tick each, and checks both teams, reversed rule input, permutation stability, owner balance, upkeep, bounds, expiration and disposal. This probes a common interior and does not exhaust every spatial arrangement or prove gameplay balance.

## Registered channels

| Channel | Intended consumer | Unit | Range | Default |
|---|---|---|---|---|
| elementalAmplification | UCSM | ratio | 1 … 2 | multiply |
| elementalSuppression | UCSM | ratio | 0.25 … 1 | minimum |
| elementalResistance | UCSM | ratio | 0.25 … 1 | multiply |
| elementalExposure | UCSM | ratio | 1 … 1.8 | multiply |
| movementSpeed | movement | ratio | 0.35 … 1.7 | multiply |
| acceleration | movement | ratio | 0.3 … 1.8 | multiply |
| gravityVector | movement | m/s² offset | -12 … 12 | add |
| projectileVelocity | Metamorphosis | ratio | 0.4 … 1.8 | multiply |
| projectileSteering | Metamorphosis | rad/s | -3 … 3 | add |
| targetAcquisition | targeting | ratio | 0.45 … 1.5 | multiply |
| visibility | targeting | ratio | 0.4 … 1.5 | multiply |
| resourceRegeneration | UCSM | ratio | 0.3 … 1.6 | multiply |
| resourceConsumption | UCSM | ratio | 0.6 … 1.8 | multiply |
| healingEligibility | UCSM | predicate | false … true | priority |
| damageMitigation | UCSM | fraction | 0 … 0.75 | add |
| statusDuration | UCSM | ratio | 0.5 … 1.5 | multiply |
| abilityEligibility | UCSM | predicate | false … true | priority |
| reactionThreshold | Catalyst | ratio | 0.5 … 2 | multiply |
| reactionInhibition | Catalyst | predicate | false … true | priority |
| mutationEligibility | Metamorphosis | predicate | false … true | priority |
| mutationStability | Metamorphosis | ratio | 0.5 … 1.5 | multiply |
| environmentalDeposition | Genesis | strength | 0 … 1 | add |
| spatialTraversal | traversal | predicate | false … true | priority |
| localTime | local progression | ratio | 0.5 … 1.5 | weighted |
