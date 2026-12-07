# Holy radiance (element-identity pass)

`packs/sandbox/src/assets/holy/HolyRadiance.js` gives holy casts the four things read as "holy" before shape: pillars of light, a nimbus (flat + wheeling tilted ring), rising gold motes/four-point stars, and a consecration seal on the floor (ring pair, 12 ticks, {8/3} star, cross, outgoing pulse). Ramp: deep amber -> gold -> pale -> white core, additive on LAYER.VFX.
Beats: gathers during travel (u), blooms on impact, seal writes outward, pulse ring leaves, everything fades with `st.fade`.
Used by: codex hymnwell, vowcage, censers, reliclash (signature assemblies), haloguillotine and atlas/sanctuary (ability layer, sanctuary also recoloured to gold). Atelier holy casts use cast-local `crown/pillar/motes` helpers in `atelier/third/holy.js`. Consecrated Ground and Sacred Concordance gained gold palettes and nimbus geometry.
