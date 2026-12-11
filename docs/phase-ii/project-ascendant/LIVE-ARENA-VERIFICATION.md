# Live Arena Verification — Status & Gates

Current verified state (inherited + audited): Foundry validation uses
proxy actors and scripted controls; drafts cannot enter the regular arena
hotbar; the live Metamorphosis bridge is opt-in. Therefore liveArenaStatus
is at best `proxy-only` for Foundry/mutation entries. Nothing in this PR
claims live verification that did not occur.

Required implementation (existing arena/hotbar, no parallel system):
isolated development hotbar for validated Foundry drafts — compile, load
into an isolated live session, assign to an authorized development slot,
cast with real player controls (cast, manual Arm, charge/channel where
supported, interruption, cancellation, movement, targeting, collision,
damage/healing/status, environmental state, reactions, mutations, full
lifecycle cleanup), inspect runtime traces, reset, unload safely. Drafts
never overwrite shipped castables and never bypass publication gates.

Metamorphosis default-on gate: per vendored lifecycle hook verify
unmutated behavior identical; handoff at correct position/tick; no
duplicate visuals/damage/deposits/reaction submissions/hit registration;
no incorrect cancellation; no stale Catalyst/Genesis observers; no
unreleased restraints; no orphaned fields; no invalid lineage. Cover
non-traveling, line, instant-impact, held, persistent, summon/construct
abilities. Only then enable by default, retaining a documented rollback
flag and explicit capability-based exclusions with reasons.
