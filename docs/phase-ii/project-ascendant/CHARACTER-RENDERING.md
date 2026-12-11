# Character Rendering Integrity

Required regression coverage (audit standard): abilities must never cause
characters turning black, missing textures, incorrect skinning, broken
normal maps, invalid material replacement, incorrect emissive overrides,
permanent transparency, silhouette loss, broken animation blending,
incorrect visibility restoration, or persistent shader modification.
Shared materials must not be mutated per-character; isolated instances or
validated overrides only. Restoration is verified after status expiry,
cancellation, mutation, reaction, death, respawn, scene reset and
quality-tier change. The PR #36/#40 line of fixes (caster disappearance,
framing) is the regression baseline. Status: standard + audit checklist
established; per-scenario verification remains part of each entry's
review evidence.
