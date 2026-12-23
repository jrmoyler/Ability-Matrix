// Combine arena-frames.mjs batches without resizing, with an ID beside every
// row. Requires ImageMagick 6 (convert + identify) and DejaVu Sans Mono.
import { readFileSync, readdirSync, mkdirSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
import assert from 'node:assert/strict';

const [out, name, dir, from='1', to='4930'] = process.argv.slice(2);
mkdirSync(out, {recursive:true});
const batches = readdirSync(dir).filter(f=>f.endsWith('.json')).map(f=>parseInt(f,10))
  .filter(n => n >= Number(from) && n <= Number(to)).sort((a,b)=>a-b);
const index = {};
for (let i=0; i<batches.length; i+=10) {
  const group = batches.slice(i,i+10);
  const file = name+'-'+String(group[0]).padStart(4,'0')+'.webp';
  const args = ['-background','#0b111d','-fill','#c4d3ea','-font','DejaVu-Sans-Mono','-pointsize','15','-gravity','NorthWest'];
  // Top to bottom on the left, then top to bottom on the right.
  for (let k=0; k<group.length; k+=5) {
    args.push('(');
    for (const id of group.slice(k,k+5)) {
      const rows = JSON.parse(readFileSync(join(dir,id+'.json')));
      const image = join(dir,id+'.webp');
      const [w,h] = execFileSync('identify',['-format','%w %h',image],{encoding:'utf8'}).trim().split(' ').map(Number);
      assert.equal(h/rows.length,w*9/48);
      assert.equal(rows[0].id,id);
      args.push('(',image,'-splice','55x0');
      rows.forEach((r,j)=>{
        assert.equal(r.frames.length,3);
        assert(!index[r.id]);
        index[r.id] = { file, column: k ? 2 : 1, frames: r.frames };
        args.push('-annotate', '+6+'+Math.round((j+.5)*h/rows.length-10), '#'+r.id);
      });
      args.push(')');
    }
    args.push('-append',')');
  }
  execFileSync('convert',[...args,'+append','-quality','89',join(out,file)]);
  console.log(file);
}
writeFileSync(join(out,name+'.json'),JSON.stringify(index));
