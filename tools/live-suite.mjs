// Replay one family on a fresh output directory. A renderer crash retries only
// moves which still lack both frames and a trace from this particular run.
import {spawn} from 'node:child_process';
import {mkdtemp,readFile,stat,writeFile,mkdir} from 'node:fs/promises';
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
      return route && route.inputs.includes(mode==='arm'?'Arm':'Cast') &&
        phase.trigger.tick<phase.payoff.tick && phase.trigger.tick>=route.before.tick;
    }) && (await stat(base+'.jpg')).size>0;
  } catch {return false;}
}
let pending=[...rows], attempts=[];
for(let pass=1;pass<=2 && pending.length;pass++){
  for(let i=0;i<pending.length;i+=6){
    const group=pending.slice(i,i+6).map(row=>row.id);
    attempts.push({pass,group,...await launch(group)});
  }
  const missing=[];
  for(const row of pending) if(!await complete(row))missing.push(row);
  pending=missing;
}
const pairs=await launch(['pairs']);
const summary={sha,family,out,successfulRoutes:(rows.length-pending.length)*2,missing:pending.map(m=>m.uid),pairs,attempts};
await writeFile(join(out,'summary.json'),JSON.stringify(summary,null,2)+'\n');
console.log(JSON.stringify(summary));
const unresolvedError=attempts.some(attempt=>attempt.code!==0 &&
  attempt.group.some(slug=>!attempts.some(retry=>retry.pass>attempt.pass && retry.code===0 && retry.group.includes(slug))));
if(pending.length || pairs.code!==0 || unresolvedError) process.exitCode=1;
