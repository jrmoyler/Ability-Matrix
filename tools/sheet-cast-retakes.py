"""Build stable review sheets from successful arena captures.

Run from the repository root with
python tools/sheet-cast-retakes.py /tmp/casts58 first
Use --partial while rendering to write complete batches as they arrive.
Use --recheck for a directory containing only the corrected retakes.
Use --suffix for a separate recheck batch such as native or vendor.
"""
import argparse
import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont


def selected(path):
    for line in path.read_text().splitlines():
        if not line.startswith('|'):
            continue
        _, uid, score, *_ = [s.strip() for s in line.split('|')]
        if '/' in uid and float(score) <= 8.5:
            yield uid


def read_strip(source, uid):
    stem = source / uid.replace('/', '__')
    meta = stem.with_suffix('.json')
    jpg = stem.with_suffix('.jpg')
    if not meta.exists() or not jpg.exists():
        return
    data = json.loads(meta.read_text())
    if not data['ok']:
        return
    frames = data['frames']
    with Image.open(jpg) as strip:
        if data['uid'] != uid or not frames or strip.size != (480 * len(frames), 325):
            raise ValueError(f'Invalid arena strip for {uid}')
        return [(str(f['frame']), strip.crop((480*i, 0, 480*(i+1), 300)))
                for i, f in enumerate(frames)]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path)
    parser.add_argument('group', choices=['first', 'second'])
    parser.add_argument('--partial', action='store_true')
    parser.add_argument('--recheck', action='store_true')
    parser.add_argument('--suffix', default='', choices=['', 'vendor', 'native', 'final'])
    args = parser.parse_args()
    root = Path('docs/review58')
    out = root / 'retakes' / args.group
    entries = list(selected(root / f'{args.group}-grades.md'))
    if args.recheck:
        # Derive order from the original report, not the directory listing.
        # Rebuild after capture finishes to avoid renumbering partial sheets.
        entries = [uid for uid in entries
                   if (args.source / (uid.replace('/', '__') + '.json')).exists()]
        out = out.with_name(args.group + '-recheck')
        if args.suffix:
            out = out / args.suffix
    if not entries or len(entries) != len(set(entries)):
        raise ValueError('Expected unique IDs with numeric scores')
    out.mkdir(parents=True, exist_ok=True)
    font = ImageFont.truetype('DejaVuSans.ttf', 16)
    rows = []
    missing = []
    for start in range(0, len(entries), 6):
        batch = entries[start:start+6]
        samples = {uid: read_strip(args.source, uid) for uid in batch}
        name = f'cast-{start//6+1:02}.webp'
        if not all(samples.values()):
            missing.extend(uid for uid, sample in samples.items() if not sample)
            continue
        page = Image.new('RGB', (1320, 245*len(batch)), '#080e1a')
        draw = ImageDraw.Draw(page)
        for i, (uid, frames) in enumerate(samples.items()):
            labels = ' / '.join(f for f, _ in frames)
            draw.text((12, 245*i+4), uid, font=font, fill='#f2d695')
            draw.text((1308, 245*i+4), labels, font=font, fill='#95cddd', anchor='ra')
            width = min(340, 1312//len(frames))
            for j, (_, frame) in enumerate(frames):
                frame.thumbnail((width-4, 210), Image.Resampling.LANCZOS)
                page.paste(frame, ((1320-len(frames)*width)//2+j*width, 245*i+28))
            rows.append(f'| {uid} | [{name}](./{name}) | {i+1} | {labels} |')
        page.save(out / name, quality=91)
    print(f'{len(rows)}/{len(entries)} indexed, {len(missing)} missing or failed')
    if missing and not args.partial:
        raise SystemExit('Missing captures for ' + ', '.join(missing))
    (out / 'README.md').write_text(
        '| Entry | Sheet | Row | Frames |\n|---|---|---:|---|\n' + '\n'.join(rows) + '\n')


if __name__ == '__main__':
    main()
