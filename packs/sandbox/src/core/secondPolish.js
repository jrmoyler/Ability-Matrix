// Arena-only presentation defaults for the weaker samples in second-grades.md.
// No changes to the exported presets, hit volumes, travel or cast clocks.
const accents = {
  mournhalo: { landDust: 19, dustOpacity: .55, haloRim: .54 },
  absence: { trenchOpacity: .68, lanceRimGlow: .82, plantDust: 11 },
  hollowvolley: { dustRate: 52, seedLandDust: 4, wellGlow: .84 },
  riftpendulum: { bladeSpan: 3.55, bladeEdgeGlow: 1.12 },
  quietus: { groundOpacity: .71, heroOpacity: .76, burstOpacity: .19 },
  unspire: { groundOpacity: .62, groundGlow: 1.08, markEdgeWidth: .062 },
  leywhip: { whipPulseGlow: 2.56, whipRimGlow: .88, fissureDust: 12 },
  sigilvolley: { dustRate: 22, trailWidth: .23, impactFlash: .09 },
  mirrorhalo: { mirrorRim: .74, poolOpacity: .7, crackGlow: 1.81 },
  glamour: { bladeHeight: 3.13, ghostScale: .71 },
  latebolt: { boltRim: .16, fanScale: .48, strikeDust: 4 },
  chronowell: { groundOpacity: .73, impactDust: 7, groundGlow: .65 },
  tickcage: { groundGlow: 1.01, impactFlash: .075, markRimGlow: 1.44 },
  vectorlance: { dustRate: 38, dustOpacity: .34, trailGlow: 1.42 },
  slingvolley: { dustRate: 18, impactFlash: .048, stoneCrackGlow: 1.49 },
  shearstep: { dustRate: 42, impactFlash: .072, burstOpacity: .07 },
  kinethalo: { smearOpacity: .13, wheelRimGlow: .19, dustRate: 47 },
  servopylon: { machineSeamGlow: 1.11, machineHeatGlow: .81, strokeLight: 2.1 },
  raster: { bodyGlow: .52, trailGlow: 1.47, dustRate: 26 },
  impulse: { slabSize: .9, dustRate: 45, dustLife: .55 },
  tensor: { impactDust: 13, dustOpacity: .35, dustLife: .56 },
  vectorhalo: { arrowEdgeGlow: 1.32, gougeGlow: 1.21, flightFlare: .2 },
  moment: { maulRim: .72, maulHeatFlight: .48, rockDust: 55 },
  presslance: { bodyGlow: .47, impactDust: 12, trailWidth: .47 },

  'absolute-zero-thread': { rimeOpacity: .56, rimeGlow: .62, needleGlow: 1.95 },
  'fulminant-relay': { coronaOpacity: .35, arcGlow: 1.65, orbitOpacity: .64 },
  'thunderhead-parasite': { cloudSkyFill: .48, cloudCrownLight: .77, cloudHeight: 2.45 },
  'faultwake-bastion': { dustCover: .39, dustPerColumn: 7, dustOpacity: .39 },
  'exp-toxin-evolution': { membraneOpacity: .47, tendrilRim: .55, tendrilVeinGlow: .98 },
  'exp-nightshade-inheritance': { petalColor: '#352247', bellGlow: 1.18, petalWidth: 1.36 },
  'exp-heliostat-verdict': { mirrorScale: 1.31, panelScale: .89 },
  'exp-vigil-of-embers': { crownGlow: .93, curtainGlow: .21, shaftGlow: .25 },
  'exp-mass-weft': { gsRingHeight: 2.35, coreScale: 1.14, archSeamGlow: 1.14 },
  'exp-hollow-meridian': { rimWidth: .16, fractureGlow: 1.86, shardScale: .78 },
  pulseCovenant: { poolOpacity: .61, floorGlow: .84, arteryGlow: 1.33 },
  vectorBreakwater: { burstOpacity: .22, dustRate: 24, frontRim: .96 },
  wintersBorrowedBreath: { fieldGlow: .72, fieldOpacity: .69, plumeOpacity: .56 },
  synapticOverride: { arcGlow: 1.98, burstOpacity: .4, sparkGlow: 1.55 },
  skyhookDraft: { sheathOpacity: .62, coreGlow: 1.24, frontDust: 28 },
  martyrsAccord: { auraOpacity: .33, gloryGlow: .71, heartEmissiveGlow: .91 },
  vacuumGenesis: { skinOpacity: .21, webGlow: 1.43, knotGlow: 2.03 },
  equivalenceEngine: { fieldGlow: .62, gsGlow: 1.46, rimGlow: 1.56 },
  existenceTax: { finHeight: .77, rimHeight: .99, vortexOpacity: .61 },
  hematiteArsenal: { mistRate: 13, woundRim: '#ff684c', edgeGlow: 1.63 },
  falseVictory: { daisOpacity: .67, glitterGlow: 1.17, spotDust: .52 },
  impactDividend: { petalWidth: .8, petalHeight: 1.01, seamGlow: 2.54 },
  trajectoryHijack: { trailOpacity: .68, trailGlow: 1.86, bandGlow: 1.16 },
  'cinder-crown': { sculptureGlow: .81, shellGlow: .95, groundOpacity: .47 },
  'glacier-bell': { bellHeight: 1.54, floorOpacity: .65, groundGlow: .78 },
  lithicMomentum: { lightColor: '#cfaa82', lightIntensity: 4.2 },
  spatialExcision: { heroScale: .89, lightColor: '#b89ee9', lightIntensity: 4.4 },
  inertiaVerdict: { lightIntensity: 2.5, lightRadius: 6.8 }
};

// Shorter throw separates overlapping footprints. Reduce extra spray and
// the contact decal only, keeping the authored model and damage in sync.
// [peak intensity, throw in metres, contact multiplier, optional vertical fit]
export const atelierBalance = {
  slagladle: [13, 10, .92, .84], snowshoeprints: [7, 8, .68],
  fulgurkite: [16, 12, .85, .84], stormstitch: [15, 11, .72],
  thunderstylus: [13, 10, .68], upwellingsteps: [5, 7, .7],
  beadchain: [5.5, 8, .76], taluszipper: [7.5, 6, .66],
  mortarwheel: [6, 6, .7], screeabacus: [6.6, 7, .82],
  'tourmaline-suture': [8, 9, .68], 'eyewall-iris': [4, 7, .71],
  'leeward-ladder': [3.8, 7, .71], 'dustwing-migration': [6, 7, .69],
  'pedal-reeds': [6, 7, .78], 'rest-scissors': [5.2, 7, .66],
  'bramble-shuttle': [4, 6.5, .67], 'oakfall-cache': [4.2, 7, .75],
  'gall-retort': [5.2, 7, .67], 'vesper-pomander': [5.7, 7, .85, .88],
  'slug-script': [4.8, 6, .64], 'bitter-capsule': [5.6, 7, .8, .87],
  luxweaver: [13, 11, .71], pilgrimstairs: [11, 10, .81],
  vesperscales: [12, 10, .9, .86], brimminggrail: [10, 9, .71, .81],
  ladleofstars: [10, 11, .74], tidalterrace: [6.5, 9, .7],
  inversionrain: [6, 8, .72], monolithcascade: [10, 7, .63],
  gloammoth: [7.5, 7, .81], longhound: [8, 7.5, .78],
  nightgnomon: [6.5, 7, .88], cellardoor: [8, 6, .76],
  thornstitch: [10, 6.5, .62], 'oubliette-reel': [8, 8, .8],
  'hollow-spindle': [8.5, 7, .74], 'blank-monument': [8, 7, .73],
  'red-seamstress': [5.5, 7, .72], 'carmine-pennon': [5.7, 7, .8],
  'meridian-divider': [8.5, 9, .76], 'casting-bones': [8, 8, .72],
  'venetian-wink': [5.8, 7, .7], 'painted-ladies': [6, 8, .75],
  'exposure-strip': [7, 8, .75], 'leap-second': [7, 9, .72],
  'banked-slalom': [5, 7, .65], 'relay-handoff': [4.8, 7, .59],
  'skipjack-trio': [5.2, 7, .65], 'pen-plotter': [6, 7, .78],
  'perforator-bed': [5.8, 7, .75], 'packet-switch': [6, 7, .66]
};

export function secondPolish(settings) {
  for (const [id, patch] of Object.entries(accents)) {
    if (settings[id]) Object.assign(settings[id], patch);
  }
  for (const [id, [lightIntensity, lightRadius]] of Object.entries(atelierBalance)) {
    if (settings[id]) Object.assign(settings[id], { lightIntensity, lightRadius });
  }
}
