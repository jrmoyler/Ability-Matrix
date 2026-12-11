// This in-process host owns the references. Only frozen fact records reach consumers.
import { DomainEngine } from './engine.js';
import { sampleWorld } from '../catalyst/contracts.js';
import { deepFreeze } from '../metamorphosis/schema.js';

const player = 'caster';
const empty = Object.freeze({});
export class TerritoryHost {
  constructor(manager, world, seed=7) {
    if (manager.budget.tickRate !== 30) throw Error('territories require the 30 Hz UCSM adapter');
    this.manager=manager;
    this.world=world;
    this.reset(seed);
    manager.territory=this;
    this.unsubscribe=manager.onEvent(event=>this.commit(event));
  }
  reset(seed=7) {
    this.engine=new DomainEngine({seed});
    this.seed=seed;
    this.aimYaw=null;
    this.awaiting=new Map();
    this.serial=0;
    this.lastFoldTick=null;
    this.pending=null;
    this.log=[];
    this.start=this.engine.snapshot();
    this.lastResult=null;
    this.metrics={deposits:0,refusals:0,steps:0};
  }
  dispose() {
    this.unsubscribe();
    delete this.manager.territory;
    if(this.manager.catalyst) delete this.manager.catalyst.engine.territory;
    if(this.mutation) delete this.mutation.territory;
  }
  attachMutation(engine) {
    if(this.mutation && this.mutation!==engine) delete this.mutation.territory;
    this.mutation=engine;
    if(engine) engine.territory=this;
  }
  record(op,...args) {
    if(this.log.length>=1800) {
      this.start=this.engine.snapshot();
      this.log=[];
    }
    const result=this.engine[op](...args);
    this.log.push([op,...structuredClone(args)]);
    if(op!=='step') this.lastResult=result;
    return result;
  }
  // Re-simulate in isolation. Replaying may never deliver the same world deposit twice.
  replay() {
    const copy=new DomainEngine({seed:this.seed});
    copy.restore(this.start);
    for(const [op,...args] of this.log) copy[op](...args);
    const hash=copy.hash();
    return this.lastResult={ok:hash===this.engine.hash(),hash,commands:this.log.length};
  }
  arm(definition) {
    if(this.disabled) return this.lastResult={ok:false,reason:'combat disabled'};
    this.aimYaw=null;
    this.pending=deepFreeze(structuredClone(definition));
    return this.lastResult={ok:true,armed:definition.id};
  }
  aim(direction) {
    if(this.pending && Number.isFinite(direction?.x) && Number.isFinite(direction?.z) &&
        Math.hypot(direction.x,direction.z)>.001) this.aimYaw=Math.atan2(direction.x,direction.z);
  }
  disarm() { this.pending=null;this.aimYaw=null; }
  action(id,action) {return this.record('action',id,action);}
  cancel(id) {return this.record('cancel',id);}
  interrupt(id) {
    if(id===player) {this.pending=null;this.awaiting.clear();}
    for(const d of this.engine.instances) if(d.anchor?.id===id) this.cancel(d.id);
    if(this.engine.instances.some(d=>d.ownerId===id || d.followId===id)) this.record('removeOwner',id);
  }
  place(definition,hostile=false) {
    const actor=this.manager.entities.get(player);
    if(!actor?.alive || this.paused || this.disabled) return this.lastResult={ok:false,reason:'inactive caster or paused'};
    return this.record('create',definition,{ownerId:hostile?'rival':player,teamId:hostile?'opponents':actor.teamId,
      castId:'lab-'+(++this.serial),origin:[...actor.position]});
  }
  commit(event) {
    if(event.type==='interrupt') for(const id of event.targetIds) this.interrupt(id);
    if(!this.pending || event.type!=='cast-start' || event.ownerId!==player || this.paused) return;
    const actor=this.manager.entities.get(player);
    let def=this.pending;
    if(this.aimYaw!=null && ['cone','corridor'].includes(def.boundary.kind)) {
      def={...def,boundary:{...def.boundary,yaw:(def.boundary.yaw??0)+this.aimYaw}};
    }
    this.disarm();
    if(event.mechanic!=='standard') {
      // Cast-start records anticipation. Capture the actual activation receipt too.
      if(!this.manager.mechanics?.pending.some(c=>c.id===event.castId && c.ownerId===player))
        return this.lastResult={ok:false,reason:'unmatched anticipation'};
      this.awaiting.set(event.castId,{event,def});
      return;
    }
    this.admit(event,def,actor);
  }
  activation(id,reason) {
    const request=this.awaiting.get(id);
    if(!request) return;
    this.awaiting.delete(id);
    if(reason) return this.lastResult={ok:false,reason};
    this.admit(request.event,request.def,this.manager.entities.get(player));
  }
  admit(event,def,actor) {
    if(this.disabled || this.paused || !event.castId || !event.abilityUid || !actor?.alive || actor.pendingKill || actor.teamId!==event.teamId ||
      this.values(player,event.element).abilityEligibility===false) {
      this.lastResult={ok:false,reason:'unauthorized cast'};
      return;
    }
    this.record('create',def,{ownerId:player,teamId:actor.teamId,castId:event.castId,abilityId:event.abilityUid,origin:[...actor.position]});
  }
  values(id,element) {
    const e=this.manager.entities.get(id);
    return e && !this.paused && this.engine.instances.length ?
      this.engine.facts(e.position,{id,teamId:e.teamId,element}).values : empty;
  }
  damage(event,id,amount) {
    const attack=this.values(event.ownerId,event.element);
    const guard=this.values(id,event.element);
    const factor=(attack.elementalAmplification??1)*(attack.elementalSuppression??1)*
      (guard.elementalResistance??1)*(guard.elementalExposure??1)*(1-(guard.damageMitigation??0));
    return factor===1 ? amount : Math.min(10,amount*Math.min(2,Math.max(.1,factor)));
  }
  at(position,id,teamId,element,from) {
    if(!position || this.paused || !this.engine.instances.length) return empty;
    return this.engine.facts(position,{id,teamId,element},from).values;
  }
  advance() {
    if(this.paused) return;
    if(this.manager.catalyst) this.manager.catalyst.engine.territory=this;
    for(let i=0;i<2;i++) this.step(i===1);
  }
  step(continueSweep=false) {
    const positions={};
    for(const d of this.engine.instances) {
      const owner=this.manager.entities.get(d.ownerId);
      if((d.ownerId===player && !owner) || (owner && (!owner.alive || owner.pendingKill))) this.interrupt(d.ownerId);
      if(d.anchor) {
        const anchor=this.manager.entities.get(d.anchor.id);
        if(anchor?.alive) positions[d.anchor.id]=[...anchor.position];
        else if(anchor) this.cancel(d.id);
      }
      if(d.boundary.motion==='follow') for(const id of d.boundary.followIds??[d.followId]) {
        const entity=this.manager.entities.get(id);
        if(entity?.alive) positions[id]=[...entity.position];
        else if(id==='rival' && !entity) positions.rival=d.origin;
        else if(id) this.cancel(d.id);
      }
    }
    this.record('step',positions,continueSweep);
    this.metrics.steps++;
    if(this.paused || this.disabled) return;
    // One pulse per second per territory. Only contributors to the resolved deposit
    // may emit. Never resubmit contacts as domain creations.
    const tick=this.engine.tick;
    let emitted=0;
    for(const d of this.engine.instances) {
      if((tick-Math.max(d.activationTick,d.createdTick+1))%60 || !d.definition.rules.some(r=>r.channel==='environmentalDeposition')) continue;
      const f=this.engine.facts(d.origin,{id:d.ownerId,teamId:d.teamId,element:d.definition.element});
      const sources=f.active.filter(r=>r.channel==='environmentalDeposition');
      if(!sources.some(r=>r.domainId===d.id) || !(f.values.environmentalDeposition>0)) continue;
      if(emitted++>=16 || !this.world || this.manager.catalyst?.genesisBridge?.enabled===false) {
        this.metrics.refusals++;
        this.lastResult={ok:false,reason:'deposit capacity or Genesis unavailable',id:d.id};
        continue;
      }
      this.world.enqueue({eventId:'territory/'+d.id+'/'+tick,element:d.definition.element,position:d.origin,
        radius:Math.min(2,d.boundary.r),intensity:f.values.environmentalDeposition/sources.length,
        ownerId:d.ownerId,castId:d.castId,abilityUid:d.abilityId});
      this.metrics.deposits++;
    }
  }
  inspect() {
    const [x,,z]=this.manager.entities.get(player)?.position??[0,0,0];
    const unsupported=this.mutation?[]:[...new Set(this.engine.instances.flatMap(d=>
      d.definition.rules.map(r=>r.channel).filter(c=>['localTime','projectileVelocity','projectileSteering',
        'visibility','targetAcquisition','mutationEligibility','mutationStability'].includes(c))))];
    return {genesis:this.world?sampleWorld(this.world,x,z):null,catalyst:{...this.manager.catalyst?.engine.counts},
      metamorphosis:this.mutation?{enabled:true,mutations:this.mutation.stats.mutations}:{enabled:false,reason:'opt-in required',unsupported},
      entities:[...this.manager.entities.values()].slice(0,128).map(({id,teamId,position})=>({id,teamId,position:[...position]})),
      lastResult:this.lastResult,metrics:{...this.metrics}};
  }
}
