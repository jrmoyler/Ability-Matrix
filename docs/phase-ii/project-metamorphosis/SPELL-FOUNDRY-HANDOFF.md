# Spell Foundry handoff (preparation only)

Spell Foundry is not built here. This insertion only prepares the interface it will use, so that Foundry drafts go through the same validators as shipped content.

## Draft format: `spell-foundry/metamorphosis-draft@1`

```js
{
  schema: 'spell-foundry/metamorphosis-draft@1',
  castable: { uid: 'foundry/ember-dart', element: 'fire', delivery: 'projectile', speed, range, radius, lifetime, cooldown },
  modifiers: ['fire/ignition-front'],           // shipped or draft modifier ids
  mutations: [ /* optional new definitions in the mutation schema */ ]
}
```

## `compileFoundryDraft(draft)` (`foundry.js`)

- The schema string must match exactly.
- The castable uid must live under `foundry/`, so a draft cannot overwrite a shipped castable. `casting/dragon` is rejected in the test.
- The genome is built with `syntheticGenome` and checked with `validateGenome`.
- New mutation definitions are checked with `validateMutation`, the same validator as the 46 signatures. Ids may not collide with a shipped modifier.
- Every modifier id must exist in the resulting graph (an unknown id is rejected in the test).
- It returns `{ genome, graph, modifiers }`: a session graph that contains the shipped signatures plus the draft's own.

## Persistence

None. A draft lives for one Lab or encounter session. Nothing is written to `presets/`, the catalog, storage or the shipped graph. The Lab does not yet expose a Foundry draft editor; drafts can be compiled headlessly and passed to `createSimulation({ genomes })`.

## Remaining for Spell Foundry

- An authoring UI.
- Saving drafts, if wanted, with its own review gate.
- A rule for whether a draft modifier may ride on shipped castables in live play (today it can only reach a session graph).
