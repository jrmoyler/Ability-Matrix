"""Compose labeled contact sheets after capture-foundry-69.mjs. Requires Pillow."""
import json, os
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

directory = Path(os.environ.get('FOUNDRY_OUT', 'docs/review58/foundry'))
hits = json.loads((directory / 'hits.json').read_text())
font = ImageFont.truetype("DejaVuSans.ttf", 16)
for start in range(0, len(hits), 12):
    group = hits[start:start+12]
    sheet = Image.new("RGB", (3 * 420, ((len(group)+2)//3)*290), "#0d1326")
    pen = ImageDraw.Draw(sheet)
    for index, hit in enumerate(group):
        x, y = index%3*420, index//3*290
        n = start + index + 1
        frame = Image.open(directory/f'{n}.webp')
        sheet.paste(frame.resize((416,260), Image.Resampling.LANCZOS), (x+2,y))
        pen.text((x+8,y+264), f"{n:02}   {hit['name']}", fill="#f5f5f5", font=font)
    sheet.save(directory/f'contacts-{start//12+1}.webp', quality=91)
