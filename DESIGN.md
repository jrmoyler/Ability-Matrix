# Mechanic controls extension
Preserve the existing sandbox, camera, HUD and cast browser. Add a collapsible
Combat mechanics panel at the left edge, using native buttons (no UI dependency).
Dark #101923 surface, #e8edf5 text, #e9b75b focus/selection, 1px #435268 borders.
System sans 12–14px, 6/12px gaps, 44px touch targets. At <=600px the panel is
collapsed initially, bounded to 90vw and 45vh with scrolling. Buttons expose
name, hotkey, cooldown and instruction; keyboard focus is visible. No decorative
SVG. Live status is text, never color alone. Optional drill and sound default off.
VFX use solid silhouettes, restrained emissive accents and simulation-driven
motion; reduced motion removes orbital flourish without changing timing/collision.

## Demiurge workstation

Design for combat authors testing and revising a single ability. A modal dark
workspace keeps the launcher and arena inputs separate. Place the source
library at left, a dotted drafting surface and tick ruler in the middle, and
a Three.js playback stage above the inspector at right. Use the available
Space Grotesk and JetBrains Mono families with local fallbacks, navy #050A18,
surfaces #0D1326 and #111827, gold #D4A843 for active selection, teal #00D9B5
for simulation, and text #F5F5F5 / #AABAD0. Pair color with labels and shape.
Use Canvas wires, native controls, focus outlines, and no UI animation.
Compact devices switch among full-width source, graph, and playback panes.
Success means a creator can edit, compile, seek, inspect and save without
reloading the world or committing any preview effects to the arena.
