// Replay one family on a fresh output directory. A renderer crash retries only
// the affected group. A fresh directory prevents reuse of previous traces.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,stat,writeFile,mkdir,rm,readdir} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {tmpdir} from 'node:os';
import {resolve,join} from 'node:path';
import {execFileSync} from 'node:child_process';
const [family]=process.argv.slice(2);
const rows=JSON.parse(await readFile('presets/mechanics/catalog.json')).abilities.filter(m=>m.family===family);
if(rows.length!==23) throw Error('Pass weave, stance, counter, worldshape or convergence.');
const root=process.env.REPLAY_ROOT || tmpdir();
await mkdir(root,{recursive:true});
const out=await mkdtemp(join(resolve(root),'replay-'+family+'-'));
const sha=execFileSync('git',['rev-parse','HEAD'],{encoding:'utf8'}).trim();
// Record the bundle served to the browser even when the build predates the
// evidence commit. A Git SHA alone does not identify an unstaged build.
const assets=resolve('packs/sandbox',process.env.CAPTURE_DIST_DIR || 'dist','assets');
const bundle=createHash('sha256');
for (const name of (await readdir(assets)).filter(name=>name.endsWith('.js')).sort()) {
  bundle.update(name).update('\0').update(await readFile(join(assets,name))).update('\0');
}
const bundleSha256=bundle.digest('hex');
console.log('Replay',sha,out);
async function launch(args) {
  return new Promise((done,reject)=>{
    const child=spawn(process.execPath,['tools/live-combat.mjs',family,...args],{
      env:{...process.env,MECHANICS_EVIDENCE_DIR:out},stdio:'inherit'
    });
    child.on('error',reject);
    child.on('exit',(code,signal)=>done({code,signal}));
  });
}
async function complete(row) {
  try {
    const base=join(out,family,row.id);
    const trace=JSON.parse(await readFile(base+'.json'));
    return trace.uid===row.uid && ['cast','arm'].every(mode=>{
      const phase=trace[mode], route=trace.routes?.[mode];
      if (!route || !route.inputs.includes(mode === 'arm' ? 'Arm' : 'Cast')) return false;
      if (mode === 'arm' && !route.inputs.some(input => Array.isArray(input?.arena))) return false;
      return phase.trigger.tick < phase.payoff.tick && phase.trigger.tick >= route.before.tick &&
        phase.payoff.tick <= route.after.tick && (mode === 'cast' || phase.trigger.tick > trace.routes.cast.after.tick);
    }) && (await stat(base+'.jpg')).size>0;
  } catch {return false;}
}
let pending=[...rows], attempts=[];
for(let pass=1;pass<=2 && pending.length;pass++){
  const missing=[];
  // Isolate each retry so a failing renderer cannot invalidate its neighbors.
  const batchSize = pass === 1 ? 3 : 1;
  for(let i=0;i<pending.length;i+=batchSize){
    const group=pending.slice(i,i+batchSize);
    const slugs=group.map(row=>row.id);
    if(pass>1) {
      // A successful retry must produce both files itself.
      for(const slug of slugs) for(const ext of ['json','jpg'])
        await rm(join(out,family,slug+'.'+ext),{force:true});
    }
    const result=await launch(slugs);
    attempts.push({pass,group:slugs,...result});
    if(result.code!==0) {
      // Shader and renderer failures are group-wide. Retest even moves whose
      // files were written before a later move in this process failed.
      missing.push(...group);
    } else {
      for(const row of group) if(!await complete(row)) missing.push(row);
    }
  }
  pending=missing;
}
let pairs=await launch(['pairs']);
if (pairs.code!==0) pairs=await launch(['pairs']);
const summary={sha,bundleSha256,family,out,successfulRoutes:(rows.length-pending.length)*2,missing:pending.map(m=>m.uid),pairs,attempts};
await writeFile(join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
if(pending.length || pairs.code!==0) process.exitCode=1;
