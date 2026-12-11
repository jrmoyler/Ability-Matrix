import { attemptFold } from './fold.js';
import { TerritoryHost } from './host.js';
import { DomainPresentation } from './presentation.js';
import { installDomainLab } from './lab.js';
import { elementOf } from '../config/elements.js';

export function installArena(app) {
  const host=new TerritoryHost(app.combat.manager,app.worldState.engine);
  if (matchMedia('(max-width:900px) and (max-height:480px)').matches) app.editor.gui.close();
  const view=new DomainPresentation(app.scene);
  host.fold=()=>attemptFold(app,host);
  const foldKey=e=>{
    if(e.code!=='KeyJ'||e.repeat||e.altKey||e.ctrlKey||e.metaKey||
      document.querySelector('dialog[open]')||e.target.closest?.('input,textarea,select,[contenteditable]')) return;
    const result=host.fold();
    app.hud.showToast(result.ok?'Crossed Twin Horizons':result.reason);
  };
  window.addEventListener('keydown',foldKey);
  const lab=installDomainLab(app,host);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  host.allowed=uid=>!app.combat.enabled || host.values('caster',elementOf(uid)).abilityEligibility!==false;
  host.render=()=>{
    host.attachMutation(app.metamorphosis.engine);
    const {engine,manager}=host;
    const actor=manager.entities.get('caster');
    const facts=actor && engine.facts(actor.position,{id:actor.id,teamId:actor.teamId});
    const visible=app.combat.enabled && (!host.paused || document.querySelector('dialog.sv-lab[open]'));
    view.update(visible?engine.instances:[],engine.tick,engine.history,reduced.matches||host.paused,facts);
  };
  const stop=host.dispose.bind(host);
  host.dispose=()=>{window.removeEventListener('keydown',foldKey);lab?.dispose();view.dispose();stop();};
  return host;
}
