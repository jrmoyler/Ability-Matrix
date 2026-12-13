"""Usage: python tools/sheet-review58.py CAST_DIR RETAKES_DIR MECHANICS_DIR OUT_DIR
Build small, labeled gameplay strips with no missing or synthesized frames.
"""
from pathlib import Path
import sys,json
from PIL import Image,ImageDraw,ImageFont
source,retake,mechanics,out=map(Path,sys.argv[1:])
out.mkdir(parents=True,exist_ok=True)
font=ImageFont.truetype('DejaVuSans.ttf',15)
def rows(group):
    return [entry for file in group for entry in json.loads(Path(f'presets/{file}catalog.json').read_text())['abilities'] if entry['status']=='live' and entry['kind'] in ['ability','summon','buff','mechanic']]
def frames(item):
    uid=item['uid']
    if item['kind']=='mechanic':
        base=mechanics/item['id']
        final={'weave':'','worldshape':'-sustained','stance':'-release',
               'counter':'-aftershock','convergence':'-decay'}[item['family']]
        if not Path(str(base)+final+'.jpg').exists():return
        for phase in ['aim','edge','charge','opening','','sustained','charged','release','return','aftershock','decay']:
            p=Path(str(base)+('-'+phase if phase else '')+'.jpg')
            if p.exists():yield phase or 'active',Image.open(p).convert('RGB')
        return
    key=uid.replace('/','__')
    for folder in (retake,source):
        path=folder/(key+'.json')
        if not path.exists():continue
        record=json.loads(path.read_text())
        if not record['ok']:continue
        assert record['uid']==uid
        img=Image.open(folder/(key+'.jpg'))
        assert img.size==(480*len(record['frames']),325),uid
        for i,f in enumerate(record['frames']):
            yield str(f['frame']),img.crop((480*i,0,480*(i+1),300))
        break
for group,items in [('cast',['','expansion/','atelier/']),('mechanic',['mechanics/'])]:
    index=[]
    entries=rows(items)
    for start in range(0,len(entries),6):
        batch=entries[start:start+6]
        page=Image.new('RGB',(1080,209*len(batch)),(8,14,26))
        draw=ImageDraw.Draw(page)
        name=f'{group}-{start//6+1:02}.webp'
        for i,entry in enumerate(batch):
            take=list(frames(entry))
            if not take:break
            uid=entry['uid']
            labels=' / '.join(t[0] for t in take)
            draw.text((10,209*i+4),uid,font=font,fill='#f2d695')
            draw.text((1070,209*i+4),labels,font=font,anchor='ra',fill='#95cddd')
            w=min(288,1070//len(take))
            for j,(_,frame) in enumerate(take):
                frame.thumbnail((w-3,179),Image.Resampling.LANCZOS)
                page.paste(frame,((1080-len(take)*w)//2+j*w,i*209+26))
            index.append(f'| {uid} | [{name}](./{name}) | {i+1} | {labels} |')
        else:
            page.save(out/name,quality=88)
            continue
        index=index[:start]
        break
    print(group,len(index),'of',len(entries))
    (out/(group+'.md')).write_text('| Entry | Sheet | Row | Frame or phase |\n|---|---|---:|---|\n'+'\n'.join(index)+'\n')
