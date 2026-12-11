# Local projects

Each localStorage key under `demiurge/project@1/` represents one randomly identified project with a revision list. Browser storage belongs to the current origin. Saving on a different port creates a different collection. Graph and layout are separate fields. No compiler handles, external credentials, unrelated storage, combat frames or review receipts travel with a layout.

Create, save or duplicate in Projects. Edit Name to rename the next revision. Restore creates an edit, preserving later snapshots. Trash is recoverable. A single-key write avoids half-written snapshots. A stale revision check catches edits already saved in other windows. It cannot guarantee transactional simultaneous multi-tab writes. History has no silent eviction. Storage exhaustion fails visibly. An interrupted session can reopen its last autosave. Changes in the two-second debounce window may be lost. Export important work before clearing browser data.

**Export project** writes a compilable graph and bounded layout, without history. Import opens a separate copy. The package export omits layout as well. Incomplete graphs can be saved locally, but portable export requires a valid graph.

## Legacy drafts

`compileFoundryDraft` remains the session path for `spell-foundry/metamorphosis-draft@1`. The programmatic `migrate(draft,{energy:20,damage:0.5})` adapter in package.js returns the original plus a graph and previous profile value. It requires explicit gameplay values. Review the conversion before saving. Multiple modifiers or custom definitions require manual review, so the conversion refuses those drafts. The original compiler still accepts them on its own terms. Local graph extensions use the existing mutation validator's elemental prefix and a reserved slug, for example `fire/foundry-front`.
