// The host authorizes requests. This module owns only territory state and escrow.
import { hashOf, compare, seedFrom, canonicalStringify } from '../metamorphosis/determinism.js';
import { deepFreeze } from '../metamorphosis/schema.js';
import { validateDefinition, resolveRules } from './rules.js';
import { DomainIndex, contains, crosses, advanceBoundary, validateBoundary } from './spatial.js';

export const LIMITS = Object.freeze({
  domains:64, owner:8, overlap:16, depth:3, children:4, history:2048,
  pending:128, commands:128, entities:192, accounts:256, collapse:12
});
const live = new Set(['ACTIVE','SUPPRESSED','UNSTABLE','CONTESTED']);
const terminal = new Set(['EXPIRED','COLLAPSING','DISPOSED']);
const token = s => typeof s === 'string' && s.trim().length > 0 && s.length <= 128;
const point = p => Array.isArray(p) && p.length === 3 && Array.from(p).every(x => Number.isFinite(x) && Math.abs(x) <= 1e6);
const validAmount = n => Number.isFinite(n) && n > 0 && n <= 10000;
const order = (a,b) => compare(a.id,b.id);
const result = (id, reason = null) => ({ok:!reason, id, reason});
const stateOf = (d,t) => d.suppressedUntil > t || d.absorbedBy ? 'SUPPRESSED'
  : d.capture ? 'CONTESTED'
  : d.integrity <= d.definition.integrity * .25 || d.budget < 3*d.definition.maintenance ? 'UNSTABLE' : 'ACTIVE';
const volume = d => !terminal.has(d.state);
const snapshotVersion = 'ability-matrix/territories@1';

function copyData(obj,left=1024) {
  // No functions, NaN, cyclic references, class instances or lossy JSON coercions.

  function check(v,depth) {
    if (--left < 0 || depth > 24) throw Error('data-budget');
    if (v === null || Number.isFinite(v) || typeof v === 'boolean' || (typeof v === 'string' && v.length <= 4096)) return;
    if (!v || typeof v !== 'object' || !(Array.isArray(v) || Object.getPrototypeOf(v) === Object.prototype))
      throw Error('invalid-data');
    const keys=Object.keys(v);
    if (keys.length > left || (Array.isArray(v) && keys.length !== v.length)) throw Error('data-budget');
    for (const key of keys) {
      if (key.length>128 || !Object.hasOwn(Object.getOwnPropertyDescriptor(v,key),'value')) throw Error('invalid-data');
      check(v[key],depth+1);
    }
  }
  check(obj,0);
  return structuredClone(obj);
}

export class DomainEngine {
  #s;
  #index = new DomainIndex();
  #dirty = true;
  #view;
  #cache = new Map();

  constructor({seed=1, resources={}}={}) {
    if (!Number.isSafeInteger(seed) || !resources || Object.keys(resources).length > LIMITS.accounts ||
        Object.entries(resources).some(([k,v])=> !token(k) || !Number.isFinite(v) || v < 0 || v > 1e9))
      throw Error('invalid-account');
    this.#s = {seed,tick:0,accounts:{...resources},instances:[],history:[],pending:[],commands:0};
  }
  get tick() { return this.#s.tick; }
  get history() { return this.#s.history.slice(); }
  get instances() {
    return this.#view ??= deepFreeze(this.#s.instances.map(d => ({...d})));
  }
  balance(id) { return Object.hasOwn(this.#s.accounts,id) ? this.#s.accounts[id] : 1000; }
  #invalidate(spatial=false) {
    this.#dirty ||= spatial;
    this.#view = undefined;
    this.#cache.clear();
  }
  #reindex() {
    if (this.#dirty) {
      this.#index.rebuild(this.#s.instances.filter(volume));
      this.#dirty = false;
    }
  }
  #event(id,type,data={}) {
    const log = this.#s.history;
    if (log.length === LIMITS.history) log.shift();
    log.push(deepFreeze({tick:this.tick,id,type,...data}));
  }
  #state(d,state,reason=null) {
    if (d.state === state) return;
    const from = d.state;
    const allowed = (from === 'REQUESTED' && state === 'VALIDATING') ||
      (from === 'VALIDATING' && state === 'FORMING') ||
      ((from === 'FORMING' || live.has(from)) && (live.has(state) || state === 'COLLAPSING' || state === 'EXPIRED')) ||
      ((from === 'EXPIRED' || from === 'COLLAPSING') && state === 'DISPOSED');
    if (!allowed) throw Error('invalid transition ' + from + ' → ' + state);
    d.state = state;
    if (terminal.has(state)) {
      d.terminationReason ??= reason;
      // Cancel future commands now so they cannot target a later reuse of a cast ID.
      const pending=this.#s.pending;
      if (pending.some(e=>e.id===d.id)) {
        this.#s.pending=pending.filter(e=>e.id!==d.id);
        this.#event(d.id,'refused',{reason:'terminated',count:pending.length-this.#s.pending.length});
      }
      this.#invalidate(true);
    }
    this.#event(d.id,'state',{from,state,reason});
  }
  #accept() {
    if (this.#s.commands >= LIMITS.commands) return false;
    this.#s.commands++;
    return true;
  }

  // Simultaneous requests are independent of host registration order. Sequential
  // create calls still respect the order of a cast followed by its child.
  createBatch(entries) {
    if (!Array.isArray(entries) || entries.length>LIMITS.commands) throw Error('command-limit');
    const batch=entries.map(entry=>copyData(entry));
    return batch.sort((a,b)=>compare(a.definition.id,b.definition.id)
      || compare(a.request.castId,b.request.castId)
      || compare(canonicalStringify(a),canonicalStringify(b)))
      .map(({definition,request})=>this.create(definition,request));
  }

  create(definition,request={}) {
    if (!this.#accept()) return result(null,'command-limit');
    let def, req;
    try {
      def = deepFreeze(copyData(definition));
      req = copyData(request);
      validateDefinition(def);
    } catch (e) { return result(null,e.message); }
    if (!req || Object.keys(req).some(k=>!['castId','ownerId','origin','abilityId','anchorId','teamId','followId','parentId'].includes(k)) ||
       !token(req.castId) || !token(req.ownerId) || !point(req.origin) ||
       [req.teamId,req.abilityId,req.followId,req.anchorId].some(x=>x!=null&&!token(x)))
      return result(null,'invalid-request');
    const {ownerId,teamId=ownerId,castId,origin} = req;
    const all = this.#s.instances;
    const id = JSON.stringify([def.id,castId]);
    if (all.some(d => d.id === id)) return result(id,'duplicate-cast');
    if (all.length >= LIMITS.domains) return result(id,'domain-limit');
    if (all.filter(d=>d.ownerId===ownerId).length >= LIMITS.owner) return result(id,'owner-limit');
    if (!Object.hasOwn(this.#s.accounts,ownerId) && Object.keys(this.#s.accounts).length >= LIMITS.accounts)
      return result(id,'account-limit');
    if (this.balance(ownerId) < def.cost || def.budget < def.maintenance) return result(id,'resources');
    const parent = req.parentId == null ? null : all.find(d=>d.id===req.parentId);
    if (req.parentId != null && (!parent || parent.ownerId !== ownerId || !live.has(parent.state) ||
        parent.state === 'SUPPRESSED' || parent.depth >= LIMITS.depth || parent.children >= LIMITS.children))
      return result(id,'invalid-parent');
    const activationTick = this.tick + def.formation;
    const d = {
      id,definition:def,castId,abilityId:req.abilityId??def.id,origin,boundary:def.boundary,
      originalOwnerId:ownerId,ownerId,teamId,followId:req.followId??def.boundary.followId??ownerId,
      parentId:parent?.id??null,rootId:parent?.rootId??id,depth:parent?parent.depth+1:0,children:0,
      createdTick:this.tick,activationTick,expirationTick:activationTick+def.duration,
      integrity:def.integrity,budget:def.budget,spent:def.cost,randomState:seedFrom(this.#s.seed,id),
      anchor:def.anchor?{id:req.anchorId??id+'@anchor',integrity:def.integrity,position:origin}:null,
      state:'REQUESTED',suppressedUntil:0,lockedUntil:0,capture:null,conflict:null,terminationReason:null
    };
    this.#reindex();
    const near = this.#index.overlaps(d);
    if (near.length >= LIMITS.overlap || near.some(n=>this.#index.overlaps(n).length >= LIMITS.overlap-1))
      return result(id,'overlap-limit');
    if (near.some(n=>def.conflict==='reject'||n.definition.conflict==='reject')) return result(id,'conflict-rejected');
    // No account, anchor, lineage, or ownership changes before admission succeeds.
    if (parent) parent.children++;
    Object.defineProperty(this.#s.accounts,ownerId,{value:this.balance(ownerId)-def.cost,
      writable:true,enumerable:true,configurable:true});
    all.push(d);
    all.sort(order);
    this.#invalidate(true);
    this.#state(d,'VALIDATING');
    this.#state(d,'FORMING');
    if (!def.formation) {
      d.budget-=def.maintenance;
      d.spent+=def.maintenance;
      this.#state(d,stateOf(d,this.tick));
    }
    return result(id);
  }

  #collapse(d,reason) {
    d.collapseTick = this.tick;
    this.#state(d,'COLLAPSING',reason);
    this.#unlink(d);
  }
  #unlink(d) {
    if (d.conflict?.type!=='fuse') return;
    d.absorbedBy=null;
    d.conflict=null;
    d.boundary=d.definition.boundary;
    this.#invalidate(true);
    for (const other of this.#s.instances) {
      if (other.absorbedBy===d.id && live.has(other.state)) {
        other.absorbedBy=null;
        other.conflict=null;
        this.#state(other,stateOf(other,this.tick));
      }
      if (other.conflict?.otherId===d.id && other.conflict.type==='fuse') {
        other.boundary=other.definition.boundary;
        other.conflict=null;
      }
    }
  }
  cancel(id,reason='cancelled') {
    const d=this.#s.instances.find(x=>x.id===id);
    if (!d || !volume(d)) return result(id,'inactive');
    this.#collapse(d,token(reason)?reason:'cancelled');
    return result(id);
  }
  removeOwner(ownerId) {
    for (const d of this.#s.instances) if (volume(d) && (d.anchor?.id===ownerId || d.ownerId===ownerId ||
      (d.boundary.motion==='follow' && d.followId===ownerId))) this.#collapse(d,'owner-removed');
  }
  queue(id,action,tick=this.tick+1) {
    if (!this.#accept()) return result(id,'command-limit');
    if (!this.#s.instances.some(d=>d.id===id && volume(d))) return result(id,'inactive');
    if (!Number.isSafeInteger(tick) || tick<=this.tick || tick>this.tick+3900) return result(id,'invalid-tick');
    if (this.#s.pending.length>=LIMITS.pending) return result(id,'queue-limit');
    try {
      const data=copyData(action);
      if (canonicalStringify(data).length>1024) return result(id,'action-limit');
      this.#s.pending.push({id,action:data,tick});
      return result(id);
    } catch { return result(id,'invalid-action'); }
  }
  action(id,action) {
    if (!this.#accept()) return result(id,'command-limit');
    let data;
    try { data=copyData(action); }
    catch { return result(id,'invalid-action'); }
    return this.#apply(id,data);
  }
  #transfer(d,ownerId,teamId,actorId) {
    if (ownerId!==null && (!token(ownerId) || !token(teamId) || ownerId===d.ownerId ||
      this.#s.instances.filter(x=>x.ownerId===ownerId).length>=LIMITS.owner)) return result(d.id,'invalid-owner');
    this.#event(d.id,'ownership',{actorId,from:d.ownerId,ownerId,teamId});
    d.ownerId=ownerId;
    d.teamId=teamId;
    d.capture=null;
    d.lockedUntil=this.tick+60;
    if (d.boundary.motion==='follow' && !d.definition.boundary.followId) d.followId=ownerId;
    this.#state(d,stateOf(d,this.tick));
    return result(d.id);
  }
  #apply(id,a) {
    const d=this.#s.instances.find(x=>x.id===id);
    if (!d || !live.has(d.state)) return result(id,'inactive');
    if (!a || !token(a.actorId)) return result(id,'invalid-action');
    const {type,actorId,amount,ticks}=a;
    const owner=actorId===d.ownerId;
    this.#invalidate();
    switch(type) {
      case 'transfer': case 'abandon':
        if (!owner || d.lockedUntil>this.tick || !d.definition.contestable || d.conflict?.type==='fuse')
          return result(id,'transfer-denied');
        return type==='abandon' ? this.#transfer(d,null,null,actorId)
          : this.#transfer(d,a.ownerId,a.teamId,actorId);
      case 'capture': {
        if (!d.definition.contestable || d.conflict?.type==='fuse' || !token(a.teamId) || owner || a.teamId===d.teamId ||
          d.lockedUntil>this.tick || !point(a.position) || !contains(d,a.position) ||
          !validAmount(amount) || amount>25 || d.capture?.tick===this.tick) return result(id,'capture-denied');
        const progress=(d.capture?.teamId===a.teamId?d.capture.progress:0)+amount;
        if (progress>=100) return this.#transfer(d,actorId,a.teamId,actorId);
        d.capture={actorId,teamId:a.teamId,progress,tick:this.tick};
        break;
      }
      case 'repair':
        if (!owner || !validAmount(amount) || d.budget<amount || amount>d.definition.integrity-d.integrity)
          return result(id,'repair-denied');
        d.integrity+=amount;
        d.budget-=amount;
        d.spent+=amount;
        break;
      case 'damage': case 'damageAnchor':
        if (!validAmount(amount) || (type==='damageAnchor' && !d.anchor)) return result(id,'damage-denied');
        if (type==='damageAnchor') {
          d.anchor={...d.anchor,integrity:Math.max(0,d.anchor.integrity-amount)};
          if (!d.anchor.integrity) this.#event(id,'anchor-destroyed',{actorId});
        } else d.integrity=Math.max(0,d.integrity-amount);
        break;
      case 'replaceAnchor':
        if (!owner || !d.anchor || !token(a.anchorId) || !point(a.position) || !contains(d,a.position) ||
            d.budget < d.definition.maintenance) return result(id,'anchor-denied');
        d.anchor={...d.anchor,id:a.anchorId,position:[...a.position]};
        d.budget-=d.definition.maintenance;
        d.spent+=d.definition.maintenance;
        break;
      case 'suppressAnchor':
        if (!d.anchor) return result(id,'anchor-denied');
        // Both anchor disruption and direct suppression use the same recovery clock.
      case 'suppress':
        if (!Number.isInteger(ticks)||ticks<1||ticks>180) return result(id,'invalid-duration');
        d.suppressedUntil=Math.max(d.suppressedUntil,this.tick+ticks);
        break;
      default: return result(id,'unknown-action');
    }
    this.#event(id,type,{actorId,amount:type==='replaceAnchor'?0:type.startsWith('suppress')?ticks:amount});
    if (d.suppressedUntil>this.tick && d.conflict?.type==='fuse') this.#unlink(d);
    if (d.anchor?.integrity===0 || !d.integrity) this.#collapse(d,d.integrity?'anchor-destroyed':'integrity');
    else this.#state(d,stateOf(d,this.tick));
    return result(id);
  }

  // Structural policies require a proven disk contact. Other shapes still compose
  // their channels at exact point membership, never by their broad phase bounds.
  #conflicts() {
    const eligible=d=>live.has(d.state) && d.state!=='SUPPRESSED' && !d.conflict &&
      d.boundary.kind==='cylinder' && (!d.boundary.motion || d.boundary.motion==='static');
    const occupied=new Set();
    for (const d of this.#s.instances) {
      const type=d.definition.conflict;
      if (!['fuse','fragment','displace','collapse'].includes(type) || !eligible(d) || occupied.has(d.id)) continue;
      this.#reindex();
      for (const other of this.#index.overlaps(d).sort(order)) {
        if (!eligible(other) || occupied.has(other.id)) continue;
        const same=d.teamId!==null && d.teamId===other.teamId;
        if (same !== (type==='fuse')) continue;
        const {r,height=2*r}=d.boundary;
        const b=other.boundary;
        const offset=other.origin.map((x,i)=>x-d.origin[i]);
        if (Math.hypot(offset[0],offset[2])>r+b.r || Math.abs(offset[1])>(height+(b.height??2*b.r))/2) continue;
        if (type==='fuse') {
          if (other.definition.conflict!=='fuse' || d.definition.id!==other.definition.id ||
              canonicalStringify(d.definition)!==canonicalStringify(other.definition)) continue;
          const union={kind:'composite',r,parts:[d.boundary,{...b,offset}]};
          try {validateBoundary(union);} catch {continue;}
          d.boundary=union;
          other.absorbedBy=d.id;
          other.conflict={type,otherId:d.id};
          this.#state(other,'SUPPRESSED','fuse');
        } else if (type==='fragment' && r>=.3) {
          d.boundary={kind:'composite',r,parts:[-1,1].map(sign=>({
            kind:'cylinder',r:r*.4,height,offset:[sign*r*.55,0,0]
          }))};
        } else if (type==='displace' && r>=.2) {
          // Concede the outer band, without moving actors or extending influence.
          d.boundary={...d.boundary,r:r*.5};
        } else if (type==='collapse') this.#collapse(d,'conflict');
        else continue;
        this.#event(d.id,type,{otherId:other.id});
        d.conflict={type,otherId:other.id};
        occupied.add(d.id);
        occupied.add(other.id);
        this.#invalidate(true);
        break;
      }
    }
  }

  step(positionsById={},continueSweep=false) {
    const s=this.#s;
    s.tick++;
    s.commands=0;
    this.#invalidate();
    // Commands stamped with the expiry tick get one final commit before teardown.
    const due=s.pending.filter(x=>x.tick===s.tick);
    s.pending=s.pending.filter(x=>x.tick!==s.tick);
    for (const {id,action} of due.sort((a,b)=>order(a,b)||compare(canonicalStringify(a.action),canonicalStringify(b.action)))) {
      const receipt=this.#apply(id,action);
      if (!receipt.ok) this.#event(id,'refused',{reason:receipt.reason});
    }
    for (const d of s.instances) {
      if (terminal.has(d.state)) {
        if (d.state==='EXPIRED' || s.tick-d.collapseTick>=LIMITS.collapse) this.#state(d,'DISPOSED',d.terminationReason);
        continue;
      }
      if (s.tick>=d.expirationTick) {
        this.#unlink(d);
        this.#state(d,'EXPIRED','lifetime');
        continue;
      }
      if (d.boundary.motion && d.boundary.motion!=='static' && (d.boundary.motion!=='follow' || d.followId)) {
        // Preserve motion across the two substeps consumed by one combat tick.
        if (!continueSweep || !d.previousOrigin) {
          d.previousOrigin=d.origin;
          d.previousBoundary=d.boundary;
        }
        Object.assign(d,advanceBoundary(d,s.tick-d.createdTick,positionsById));
        this.#dirty=true;
      }
      if (d.anchor) {
        const position=positionsById instanceof Map ? positionsById.get(d.anchor.id) : positionsById[d.anchor.id];
        if (point(position)) d.anchor={...d.anchor,position:[...position]};
      }
      if (s.tick<d.activationTick) continue;
      if (d.capture && s.tick-d.capture.tick>60) d.capture=null;
      const rate=d.definition.maintenance;
      if (d.budget<rate) {
        this.#collapse(d,'resources');
        continue;
      }
      d.budget-=rate;
      d.spent+=rate;
      this.#state(d,stateOf(d,s.tick));
    }
    s.instances=s.instances.filter(d=>d.state!=='DISPOSED');
    this.#conflicts();
    if (this.#dirty) {
      this.#reindex();
      // Simultaneous movement may exceed admission density. Retire excess
      // volumes in reverse stable order, independent of insertion history.
      if (s.instances.length>LIMITS.overlap) {
        for (const d of [...s.instances].reverse()) {
          if (!volume(d)) continue;
          const near=this.#index.overlaps(d).filter(volume);
          if (near.length>=LIMITS.overlap) this.#collapse(d,'movement-overflow');
        }
      }
    }
  }

  facts(position,subject={},previousPoint=position) {
    if (!point(position) || !point(previousPoint)) throw Error('invalid-position');
    this.#reindex();
    const swept=previousPoint!==position;
    const hits=this.#index.query(position,previousPoint).filter(d=>live.has(d.state) &&
      (swept?crosses(d,previousPoint,position):contains(d,position))).sort(order);
    const ids=hits.map(d=>d.id);
    // Rules only distinguish absent, owner, or other IDs. Squad members who
    // own none of these domains can share the same resolved snapshot.
    const owner=subject.id==null ? null : hits.some(d=>d.ownerId===subject.id) ? subject.id : false;
    const team=subject.teamId==null ? null : hits.some(d=>d.teamId===subject.teamId) ? subject.teamId : false;
    const element=subject.element && hits.some(d=>d.definition.rules.some(r=>r.element===subject.element))
      ? subject.element : null;
    const key=JSON.stringify([ids,owner,team,element]);
    if (!this.#cache.has(key)) {
      if (this.#cache.size>=LIMITS.entities) this.#cache.clear();
      this.#cache.set(key,deepFreeze({...resolveRules(hits,subject),domainIds:ids,tick:this.tick}));
    }
    return this.#cache.get(key);
  }
  sampleEntities(entities) {
    if (!Array.isArray(entities) || entities.length>LIMITS.entities) throw Error('entity-limit');
    return [...entities].sort(order).map(e=>this.facts(e.position,e,e.previousPosition));
  }
  snapshot() {
    const data=structuredClone(this.#s);
    return {version:snapshotVersion,data,checksum:hashOf(data)};
  }
  hash() { return hashOf(this.#s); }
  restore(snapshot) {
    const {version,data,checksum}=copyData(snapshot,500000);
    if (version!==snapshotVersion || hashOf(data)!==checksum || !Number.isSafeInteger(data.tick) || data.tick<0 ||
        data.instances.length>LIMITS.domains || data.history.length>LIMITS.history || data.pending.length>LIMITS.pending ||
        new Set(data.instances.map(d=>d.id)).size!==data.instances.length) throw Error('invalid-snapshot');
    if (!Number.isInteger(data.commands) || data.commands<0 || data.commands>LIMITS.commands ||
        data.pending.some(item=>!Number.isSafeInteger(item.tick) || item.tick<=data.tick ||
          !data.instances.some(d=>d.id===item.id && volume(d)))) throw Error('invalid-snapshot');
    // A checksum detects replay corruption, not a hostile host. Recheck the
    // authored limits before making any restored geometry queryable.
    new DomainEngine({seed:data.seed,resources:data.accounts});
    for (const d of data.instances) {
      validateDefinition(d.definition);
      if (['expand','contract','rotate'].includes(d.definition.boundary.motion)) {
        const age=Math.min(data.tick,d.expirationTick-1,d.collapseTick??Infinity)-d.createdTick;
        const matches=t=>canonicalStringify(t?advanceBoundary(d,t).boundary:d.definition.boundary)===canonicalStringify(d.boundary);
        if (!matches(age) && !(d.state==='COLLAPSING' && age>0 && matches(age-1))) throw Error('invalid-motion');
      } else validateBoundary(d.boundary);
      if (!point(d.origin) || (d.previousOrigin && !point(d.previousOrigin)) ||
          !['FORMING','EXPIRED','COLLAPSING',...live].includes(d.state) ||
          d.budget<0 || d.budget>d.definition.budget || d.integrity<0 || d.integrity>d.definition.integrity)
        throw Error('invalid-instance');
      deepFreeze(d.definition);
    }
    data.history.forEach(deepFreeze);
    this.#s=data;
    this.#invalidate(true);
    return this;
  }
}
