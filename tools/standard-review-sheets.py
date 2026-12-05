"""Build pack contact sheets and a per-UID index from capture-standard-catalog.mjs.

Run from the repository root: python tools/standard-review-sheets.py INPUT OUTPUT [CATALOG ...]
Requires Pillow 10.1 or newer. Missing or failed captures produce a nonzero exit.
"""

import json
import sys
from itertools import groupby
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageStat

source, destination = map(Path, sys.argv[1:3])
destination.mkdir(parents=True, exist_ok=True)
catalogs = sys.argv[3:] or [
    "presets/catalog.json", "presets/expansion/catalog.json", "presets/atelier/catalog.json"
]
moves = [
    row
    for filename in catalogs
    for row in json.loads(Path(filename).read_text())["abilities"]
    if row["status"] == "live" and row["kind"] in {"ability", "buff", "summon"}
]
manifest = []
width, margin, gap = 1440, 14, 8
title = ImageFont.load_default(size=25)
subhead = ImageFont.load_default(size=17)
caption = ImageFont.load_default(size=14)

def review_group(row):
    return (row["pack"], row["element"] if row["pack"] == "matrix-atelier" else "")


for (pack, element), entries in groupby(moves, key=review_group):
    entries = list(entries)
    for offset in range(0, len(entries), 5):
        page_rows = entries[offset : offset + 5]
        prepared = []
        for move in page_rows:
            key = move["uid"].replace("/", "__")
            metadata = source / (key + ".json")
            item = (
                json.loads(metadata.read_text())
                if metadata.exists()
                else {"ok": False, "issue": "No capture recorded"}
            )
            entry = {"uid": move["uid"], "label": move["label"], "ok": item["ok"]}
            if item["ok"]:
                try:
                    image = Image.open(source / (key + ".jpg")).convert("RGB")
                    frames = item["frames"]
                    if item["uid"] != move["uid"]:
                        raise ValueError("Metadata UID does not match requested move")
                    numbers = [frame["frame"] for frame in frames]
                    if not numbers or numbers != sorted(set(numbers)) or min(numbers) < 1:
                        raise ValueError("Expected increasing positive frame numbers")
                    if image.size != (480 * len(frames), 325):
                        raise ValueError("Capture dimensions or frame count mismatch")
                    if pack == "matrix-atelier":
                        for index, frame in enumerate(frames):
                            panel = image.crop((480 * index, 0, 480 * (index + 1), 300))
                            if max(high for low, high in panel.getextrema()) < 25:
                                raise ValueError(f"Empty gameplay panel at frame {frame['frame']}")
                            if sum(ImageStat.Stat(panel.resize((96, 60))).mean) / 3 > 150:
                                raise ValueError(f"Arena obscured by bloom at frame {frame['frame']}")
                    if pack.startswith("vfx-shots") and item.get("pipelineVersion") != 3:
                        raise ValueError("Shot requires a layered browser compositor capture")
                    prepared.append((move, frames, image, entry))
                except (ValueError, OSError, KeyError) as error:
                    entry.update(ok=False, issue=str(error))
            else:
                entry["issue"] = item["issue"]
            manifest.append(entry)
        if not prepared:
            continue
        filename = f"{pack}-{element}-{offset//5+1:02d}.jpg" if element else f"{pack}-{offset//5+1:02d}.jpg"
        heights = [
            int((width - 2 * margin - (len(frames) - 1) * gap) / len(frames) * 300 / 480)
            for _, frames, _, _ in prepared
        ]
        canvas = Image.new("RGB", (width, 68 + sum(heights) + len(heights) * 60 + 8), "#0b121b")
        draw = ImageDraw.Draw(canvas)
        heading = (pack + (" / " + element if element else "")).upper().replace("-", " ")
        draw.text((margin, 8), heading, fill="#f2f6fa", font=title)
        draw.text(
            (margin, 38),
            f"8 m gameplay camera   /   30 Hz   /   sheet {offset//5+1}",
            fill="#a5c0d1",
            font=caption,
        )
        y = 66
        for row_number, ((move, frames, image, entry), h) in enumerate(zip(prepared, heights), 1):
            draw.text((margin, y), move["label"] + "   /   " + move["uid"], fill="#e5ded2", font=subhead)
            y += 27
            for i, frame in enumerate(frames):
                w = (width - 2 * margin - (len(frames) - 1) * gap) // len(frames)
                x = margin + i * (w + gap)
                crop = image.crop((480 * i, 0, 480 * (i + 1), 300)).resize(
                    (w, h), Image.Resampling.LANCZOS
                )
                canvas.paste(crop, (x, y))
                phase = frame.get("phase") or ""
                draw.text(
                    (x, y + h + 3),
                    f"Frame {frame['frame']}  ·  {frame['frame']/30:.2f} s   {phase}",
                    fill="#b6cbd6",
                    font=caption,
                )
            entry.update(sheet=filename, row=row_number, frames=[f["frame"] for f in frames])
            if element:
                entry.update(element=element, samples=frames)
            y += h + 33
        canvas.save(destination / filename, quality=83, optimize=True)
(destination / "captures.json").write_text(json.dumps(manifest, indent=2) + "\n")
bad = [r for r in manifest if not r["ok"]]
print(
    f"{len(manifest)-len(bad)}/{len(manifest)} castables with validated frames; {len(bad)} missing or failed."
)
if bad:
    print(" ".join(r["uid"] for r in bad))
    sys.exit(1)
