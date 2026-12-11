import * as THREE from 'three';
import { MetamorphosisPresentation, PALETTE } from './presentation.js';

/**
 * The Metamorphosis Lab's own WebGL view of its arena. It exists only while
 * the Lab is open; it draws the Lab simulation's actual state: UCSM bodies,
 * Genesis cells and Metamorphosis phenotypes. Nothing here is authoritative.
 */
export function createMutationStage(host, { reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a121c);
  scene.fog = new THREE.FogExp2(0x0a121c, 0.034);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.05, 120);
  camera.position.set(10.5, 10.5, -5.5);
  camera.lookAt(0, 0, 6.5);
  const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.domElement.dataset.metamorphosisStage = '';
  renderer.domElement.setAttribute('aria-label', 'Mutation stage. Lineage, phenotype and refusal details are listed in the inspector.');
  host.replaceChildren(renderer.domElement);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.MeshStandardMaterial({ color: 0x1d2a37, roughness: 0.86 }));
  floor.rotation.x = -Math.PI / 2;
  const grid = new THREE.GridHelper(40, 20, 0x3e5264, 0x2b3a48);
  grid.position.y = 0.004;
  const sun = new THREE.DirectionalLight(0xe6f1ff, 2.2);
  sun.position.set(4, 9, -3);
  scene.add(floor, grid, sun, new THREE.HemisphereLight(0xe8f2ff, 0x40566a, 1.35));

  // Genesis cells: one tile per live cell, tinted by its dominant element.
  const cellSize = 2;
  const tiles = new THREE.InstancedMesh(new THREE.PlaneGeometry(cellSize * 0.94, cellSize * 0.94),
    new THREE.MeshBasicMaterial({ transparent: true, opacity: 0.42, depthWrite: false, vertexColors: false }), 256);
  tiles.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(256 * 3), 3);
  tiles.count = 0;
  tiles.frustumCulled = false;
  scene.add(tiles);

  // UCSM bodies: capsules with a health collar.
  const bodyGeometry = new THREE.CapsuleGeometry(0.32, 0.9, 6, 12);
  const collarGeometry = new THREE.TorusGeometry(0.46, 0.04, 6, 32);
  const bodies = new Map();
  const team = { player: 0x8fd4ff, opponents: 0xff9b7a };

  const presentation = new MetamorphosisPresentation(scene, { capacity: 96, reducedMotion });
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-Math.PI / 2, 0, 0));
  const one = new THREE.Vector3(1, 1, 1);

  function syncCells(world) {
    let i = 0;
    for (const cell of world.cells.values()) {
      if (i >= 256) break;
      if (!cell.dominantElement) continue;
      m.compose(new THREE.Vector3(cell.x, 0.012, cell.z), q, one);
      tiles.setMatrixAt(i, m);
      const c = new THREE.Color(PALETTE[cell.dominantElement]?.[0] ?? 0x666666).multiplyScalar(0.55 + 0.45 * Math.min(1, cell.saturation ?? 0.5));
      tiles.setColorAt(i, c);
      i++;
    }
    tiles.count = i;
    tiles.instanceMatrix.needsUpdate = true;
    if (tiles.instanceColor) tiles.instanceColor.needsUpdate = true;
  }

  function syncBodies(manager) {
    const seen = new Set();
    for (const e of manager.entities.values()) {
      seen.add(e.id);
      let b = bodies.get(e.id);
      if (!b) {
        const mat = new THREE.MeshStandardMaterial({ color: team[e.teamId] ?? 0xcccccc, roughness: 0.55, metalness: 0.05 });
        const mesh = new THREE.Mesh(bodyGeometry, mat);
        const collar = new THREE.Mesh(collarGeometry, new THREE.MeshBasicMaterial({ color: 0x9fffc1 }));
        collar.rotation.x = Math.PI / 2;
        scene.add(mesh, collar);
        b = { mesh, collar, max: e.maxHealth ?? e.health ?? 1 };
        bodies.set(e.id, b);
      }
      b.mesh.position.set(e.position[0], 0.78, e.position[2]);
      b.collar.position.set(e.position[0], 1.72, e.position[2]);
      const h = Math.max(0, (e.health ?? 0) / (b.max || 1));
      b.collar.scale.setScalar(0.35 + 0.65 * h);
      b.collar.material.color.setHSL(0.33 * h, 0.75, 0.6);
      b.mesh.material.opacity = e.alive === false ? 0.25 : 1;
      b.mesh.material.transparent = e.alive === false;
    }
    for (const [id, b] of bodies) if (!seen.has(id)) { scene.remove(b.mesh, b.collar); b.mesh.material.dispose(); b.collar.material.dispose(); bodies.delete(id); }
  }

  let lastCells = -1;
  function draw(sim, dt) {
    const width = Math.max(1, host.clientWidth), height = Math.max(1, host.clientHeight);
    if (renderer.domElement.clientWidth !== width || renderer.domElement.clientHeight !== height || camera.aspect !== width / height) {
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
    }
    if (sim) {
      if (sim.world.revision !== lastCells) { syncCells(sim.world); lastCells = sim.world.revision; }
      syncBodies(sim.manager);
      presentation.sync(sim.engine, dt);
    }
    renderer.render(scene, camera);
  }

  return {
    draw,
    accept: events => presentation.accept(events),
    reset() { presentation.reset(); lastCells = -1; },
    info: () => ({ ...renderer.info.render, ...presentation.info() }),
    canvas: renderer.domElement,
    dispose() {
      presentation.dispose();
      for (const b of bodies.values()) { b.mesh.material.dispose(); b.collar.material.dispose(); }
      bodyGeometry.dispose(); collarGeometry.dispose();
      tiles.geometry.dispose(); tiles.material.dispose();
      floor.geometry.dispose(); floor.material.dispose();
      grid.geometry.dispose(); grid.material.dispose();
      renderer.dispose(); renderer.forceContextLoss(); host.replaceChildren();
    }
  };
}
