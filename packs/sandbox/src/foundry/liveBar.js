import * as T from 'three';
import { fixtures, attachFoundry } from './live.js';
import { createContact } from './contact.js';
import { mantleMaterial, buildMantle, PRESENTATION_PRESETS } from './previewPresets.js';

// Presentation only. No encounter generator or independent animation clock.
function drawCast(app, state) {
  const d = state.compiled.definition;
  const group = new T.Group();
  const contact = createContact(group, d.uid);
  const ring = new T.Mesh(
    new T.RingGeometry(d.radius - 0.04, d.radius, 64),
    new T.MeshBasicMaterial({
      color: d.color,
      transparent: true,
      opacity: 0.65,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  ring.position.fromArray(state.aim).y = 0.035;
  ring.rotation.x = -Math.PI / 2;
  group.add(ring);
  app.scene.add(group);
  const preset = PRESENTATION_PRESETS[d.preset];
  const material = mantleMaterial(d, new T.Color(0xffedcb));
  const geometry = buildMantle(preset, d.quality === 'high');
  const meshes = [];
  return {
    update(s, still) {
      ring.visible = !s.released;
      const t = still ? 0.4 : (s.tick - state.tick) / 30;
      material.uniforms.age.value = t;
      material.uniforms.opening.value = 1;
      meshes.forEach((m) => (m.visible = false));
      s.bodies.forEach((pos, i) => {
        if (!meshes[i]) {
          meshes[i] = new T.Mesh(geometry, material);
          group.add(meshes[i]);
        }
        const m = meshes[i];
        m.visible = true;
        m.scale.setScalar(0.38);
        m.position.fromArray(pos);
        m.rotation[preset.wake ? 'z' : 'y'] = preset.spin * t;
      });
      if (s.impact)
        contact({
          position: s.impact.position,
          caster: s.origin,
          camera: app.camera.position,
          age: s.tick - s.impact.tick,
          opacity: 1,
          still,
        });
    },
    dispose() {
      group.removeFromParent();
      const resources = new Set([geometry, material]);
      group.traverse((o) => {
        if (o.isInstancedMesh) resources.add(o);
        if (o.geometry) resources.add(o.geometry);
        if (o.material) resources.add(o.material);
      });
      for (const r of resources) r.dispose();
    },
  };
}

export function installLiveBar(app) {
  const manager = app.combat.manager;
  const live = attachFoundry(manager, {
    available: () =>
      app.combat.enabled &&
      !app.paused &&
      app.character.root.visible &&
      !app._summonOut() &&
      !app.locomotion.dashing &&
      app.dummies.group.visible &&
      app.duel?.mode !== 'duel',
  });
  const views = new Map();
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const bar = document.createElement('section');
  bar.setAttribute('aria-label', 'Foundry live');
  bar.style.cssText =
    'position:fixed;bottom:13%;left:1rem;max-width:85vw;background:#081326ee;color:white;padding:8px;z-index:80;font:14px system-ui';
  const status = document.createElement('div');
  status.setAttribute('role', 'status');
  bar.append(status);
  let message = 'Nearest opponent';
  function button(label, press) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = label;
    b.style.cssText =
      'background:#142440;color:white;padding:9px;border:1px solid #668899;cursor:pointer';
    b.onclick = press;
    bar.append(b);
  }
  for (const uid of fixtures) {
    const label = uid
      .split('/')[1]
      .split('-')
      .map((w) => w[0].toUpperCase() + w.slice(1))
      .join(' ');
    button(label, () => {
      const result = live.cast(uid);
      message = result.ok ? label : label + ' · ' + result.reason;
    });
  }
  button('Cancel casts', () => {
    live.cancel();
    message = 'Cancelled';
  });
  document.body.append(bar);
  return {
    trace: live.trace,
    commands: live.commands,
    update() {
      const states = live.view();
      for (const [id, v] of views)
        if (!states.some((s) => s.id === id)) {
          v.dispose();
          views.delete(id);
        }
      for (const s of states) {
        if (!views.has(s.id)) views.set(s.id, drawCast(app, s));
        views.get(s.id).update(s, reduced.matches);
      }
      const line =
        'Experimental live · ' +
        Math.floor(manager.mechanics.actor('caster').energy) +
        ' energy · ' +
        message;
      if (status.textContent !== line) status.textContent = line;
    },
    dispose() {
      live.dispose();
      for (const v of views.values()) v.dispose();
      views.clear();
      bar.remove();
    },
  };
}
