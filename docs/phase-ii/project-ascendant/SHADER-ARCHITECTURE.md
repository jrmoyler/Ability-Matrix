# Shader Architecture — Audit Standard

Audit findings to apply per entry (no indiscriminate rewrites): repeated
generic shaders, incorrect blending, excessive additive rendering, depth /
transparency-sorting defects, washed-out colors, unbounded emissive,
incorrect normals, flat material response, shader compile spikes, excessive
material allocation, redundant variants. Reusable components are justified
only where multiple entries share a real need: procedural volumetric
density, turbulent flow, directional advection, surface erosion, phase
transitions, controlled refraction, Fresnel, anisotropic crystal response,
heat distortion, energy accumulation, spatial compression, organic growth
masks, fracture propagation, dissolution, boundary interference, elemental
residue, depth-aware soft particles, ground-contact shading. Each component
must ship quality-tier alternatives and prewarm/compile without frame
spikes. Shader complexity is not a quality metric. Status: standard
established; per-entry shader remediation is tracked per manifest and is
not claimed complete.
