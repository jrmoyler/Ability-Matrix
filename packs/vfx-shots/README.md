<div align="center">

<img src="docs/screenshots/banner.jpg" alt="Ten spells mid-cast on the same rune arena: a prism cathedral, a mercury hydra, a solar lotus, a chrono fracture, an aurora whale, a sand djinn, a cryo dome, a spore bloom, an orbital lance mushroom cloud and a banshee spirit column" width="100%">

# VFX Shots

**Ten cinematic spells in real time, in your browser — and every one of them is yours to retune.**<br>
Freeze any frame, scrub the cast back and forth, and reshape a spell's size, glow and colours while you watch.

<br>

![three.js r185](https://img.shields.io/badge/three.js-r185-000000?logo=three.js&logoColor=white&style=flat-square)
![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white&style=flat-square)
![WebGPU + TSL](https://img.shields.io/badge/shaders-WebGPU%20%2B%20TSL-5586A4?style=flat-square)
![10 spells](https://img.shields.io/badge/spells-10-9dff2b?style=flat-square)
![200+ live controls](https://img.shields.io/badge/per--spell%20controls-200%2B-a878f0?style=flat-square)
![MIT](https://img.shields.io/badge/license-MIT-3fd8ff?style=flat-square)

[**The spells**](#the-spells) · [**Customise a spell**](#customise-a-spell) · [**Quick start**](#quick-start) · [**Controls**](#controls) · [**How it works**](#how-it-works)

</div>

<br>

## The spells

Press <kbd>1</kbd>–<kbd>0</kbd> and the spell is cast on the rune arena, where three training dummies take the hit.
Every image here is the renderer's own output, straight from the running app.

<table>
<tr>
<td align="center" width="20%"><img src="docs/screenshots/thumbs/prism.jpg" alt="Prism Cathedral"><br><b>Prism Cathedral</b><br><sub><kbd>1</kbd></sub></td>
<td align="center" width="20%"><img src="docs/screenshots/thumbs/mercury.jpg" alt="Mercury Hydra"><br><b>Mercury Hydra</b><br><sub><kbd>2</kbd></sub></td>
<td align="center" width="20%"><img src="docs/screenshots/thumbs/solar.jpg" alt="Solar Lotus"><br><b>Solar Lotus</b><br><sub><kbd>3</kbd></sub></td>
<td align="center" width="20%"><img src="docs/screenshots/thumbs/chrono.jpg" alt="Chrono Fracture"><br><b>Chrono Fracture</b><br><sub><kbd>4</kbd></sub></td>
<td align="center" width="20%"><img src="docs/screenshots/thumbs/aurora.jpg" alt="Aurora Leviathan"><br><b>Aurora Leviathan</b><br><sub><kbd>5</kbd></sub></td>
</tr>
<tr>
<td align="center"><img src="docs/screenshots/thumbs/djinn.jpg" alt="Sand Djinn"><br><b>Sand Djinn</b><br><sub><kbd>6</kbd></sub></td>
<td align="center"><img src="docs/screenshots/thumbs/cryo.jpg" alt="Cryo Dendrite Nova"><br><b>Cryo Dendrite Nova</b><br><sub><kbd>7</kbd></sub></td>
<td align="center"><img src="docs/screenshots/thumbs/spore.jpg" alt="Abyssal Spore Bloom"><br><b>Abyssal Spore Bloom</b><br><sub><kbd>8</kbd></sub></td>
<td align="center"><img src="docs/screenshots/thumbs/orbital.jpg" alt="Orbital Lance"><br><b>Orbital Lance</b><br><sub><kbd>9</kbd></sub></td>
<td align="center"><img src="docs/screenshots/thumbs/banshee.jpg" alt="Banshee Requiem"><br><b>Banshee Requiem</b><br><sub><kbd>0</kbd></sub></td>
</tr>
</table>

| | Spell | What happens |
| --- | --- | --- |
| <kbd>1</kbd> | **Prism Cathedral** | A beam splits into a full spectrum, raises a stained-glass cathedral around the arena, then shatters it into a storm of glass. |
| <kbd>2</kbd> | **Mercury Hydra** | A pool of liquid chrome rears up into mirror-bright serpent necks that crash down on the dummies. |
| <kbd>3</kbd> | **Solar Lotus** | A lotus of molten petals opens around a miniature sun that throws prominence loops, then chars to cinders. |
| <kbd>4</kbd> | **Chrono Fracture** | A brass clock-dial stops time: the floor lifts in hexagons, the dummies freeze, and the hourglass rewinds it all. |
| <kbd>5</kbd> | **Aurora Leviathan** | A translucent whale breaches a starlit portal and leaves the sky curtained in aurora. |
| <kbd>6</kbd> | **Sand Djinn** | A gold-banded funnel of sand becomes a djinn that slams the ground in a ring of dust and debris. |
| <kbd>7</kbd> | **Cryo Dendrite Nova** | Frost dendrites race across the floor, a dome of ice closes over the arena and bursts into shards. |
| <kbd>8</kbd> | **Abyssal Spore Bloom** | A bioluminescent mushroom spreads roots and erupts in clouds of glowing spores. |
| <kbd>9</kbd> | **Orbital Lance** | A red targeting laser, a strike from orbit, a molten crater and a mushroom cloud. |
| <kbd>0</kbd> | **Banshee Requiem** | Spectral fire, wraiths that wheel around the circle, and a column that pulls the spirits out of the dummies. |

---

<a id="customise-a-spell"></a>

## Customise a spell

The editor on the right opens on the spell you cast. Everything in it applies **on the next frame** — while the spell plays, and just as well on a frozen frame.

<table><tr>
<td width="64%"><img src="docs/screenshots/editor.jpg" alt="The Solar Lotus frozen mid-cast with the editor open: a Playback folder with play, a timeline, frame steps, speed and loop, then the spell's own sliders and colour pickers"></td>
<td width="36%" valign="top">

#### ▶ Playback

- **Play / Pause** and a **timeline** you can scrub
- **Frame steps** back and forward (1/60 s)
- **Speed** from a crawl to double time
- **Loop** the cast, or **replay** it from the top

#### ✦ The spell

Its own controls, grouped into **shape, size & motion**, **glow & intensity** and **colours**, with **Reset this spell** to go back to the shipped look.

</td>
</tr></table>

Scrubbing is a true re-simulation, not a recording: the cast is replayed deterministically up to the frame you
picked, so you can stop at any instant, orbit the camera around it, and tune what you see. Edit a slider while
paused and the frozen frame is re-simulated with the new value, so even values that act over time (a speed, a
spawn height) land exactly where they would have.

<img src="docs/screenshots/variants.jpg" alt="The same frozen frame of the Solar Lotus three times: the shipped orange, a cold blue palette, and a green one, all picked in the editor" width="100%">

<sub>One frozen frame, three looks: the shipped palette, then two picked in the colour pickers. Picking a colour recolours the whole spell — petals, sun, floor, sparks and the marks it leaves on the dummies.</sub>

Looks you like can be saved as **presets** (export / import as JSON) from the Presets folder.

---

## Quick start

Requirements: a WebGPU-capable browser (Chrome/Edge 113+).

```bash
npm install
npm run dev
```

Open the URL Vite prints. To build for production:

```bash
npm run build
```

---

## Controls

| Input | Action |
| --- | --- |
| <kbd>1</kbd>–<kbd>9</kbd>, <kbd>0</kbd> | Cast a spell (or arm it in MOBA mode) |
| **Drag** / **right drag** / **scroll** | Orbit / pan / zoom |
| <kbd>R</kbd> / **double-click** | Reset the view |
| <kbd>P</kbd> | Pause — the editor keeps applying |
| <kbd>G</kbd> | Show / hide the editor |
| <kbd>M</kbd> | Showcase mode / MOBA caster mode |
| **Left click** · <kbd>Esc</kbd> / **right click** | Cast · cancel (MOBA mode) |
| <kbd>C</kbd> | Clear effects |
| <kbd>H</kbd> | Hide the help panel |

In **MOBA mode** a rigged caster appears, the spell is aimed with a targeting circle, and the timeline replays the cast where it landed.

---

<a id="how-it-works"></a>

## How it works

<details>
<summary><b>Settings are the API</b></summary>

<br>

`src/config/settings.js` is the single source of truth. Shaders, particles and lights read it **every frame**, so the
editor binds straight to it and nothing is rebuilt when a value changes.

```js
import { settings } from './config/settings.js';
settings.cryo.domeRadius = 5;          // visible on the next frame
settings.solar.colorGold = '#38c8ff';  // the whole lotus turns blue
settings.global.timeScale = 0.1;       // slow everything to a crawl
```

</details>

<details>
<summary><b>Deterministic time</b></summary>

<br>

Each spell runs on its own local clock and a seeded RNG. `app.seekTo(id, seconds)` re-seeds, recasts and steps the
whole simulation at a fixed 1/60 s, so any instant always produces the same frame. The editor's timeline uses it,
and so does the URL:

```
/?shot=<id>&t=<seconds>&hud=0
```

</details>

<details>
<summary><b>Recolouring authored colours</b></summary>

<br>

Spells mix carefully tuned literal colours around their settings. `src/shaders/tsl/retint.js` re-colours each
literal relative to its setting — hue shift, saturation and brightness ratio against the default — so a new pick
recolours the whole spell, while the shipped default stays exactly as authored.

</details>

<details>
<summary><b>Checks</b></summary>

<br>

Two scripts run against the real GPU (Puppeteer, WebGPU) and keep the editor honest:

| Script | What it proves |
| --- | --- |
| `node tools/livecheck.mjs --all` | every spell control visibly changes a frozen frame, and seeking is deterministic |
| `node tools/colourcheck.mjs` | rotating a spell's colours recolours the spell, without blowing out to white or black |

</details>

---

## Project layout

```
src/
  abilities/shots/   one class per spell (local clock, onSpawn / onUpdate)
  materials/shots/   each spell's shaders and materials
  config/settings.js every tunable value, read live
  ui/                HUD, editor (Editor.js + SpellPanel.js), contact card
  world/             arena, rune circle, candles, training dummies
tools/               live-control, colour and README screenshot scripts
```

---

<div align="center">

Made by **Chiro** — [chirostudio.xyz](https://chirostudio.xyz) · [@chirovisuals](https://x.com/chirovisuals)

Open source under the [MIT license](LICENSE).

</div>
