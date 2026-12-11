/**
 * Project Genesis — Zero-GC GPU World State Mirror & Debug Overlay Driver.
 *
 * Mirrors the active `ElementalWorldEngine` cells in a moving square window
 * centred on the caster into two lightweight RGBA `DataTexture`s read directly
 * by `Ground.js`:
 *
 *   - `stateTexture` (RGBA Uint8):
 *       R = thermal normalized (0.5 = ambient; >0.5 hot; <0.5 freezing)
 *       G = moisture / wetness (0..1)
 *       B = electrical charge & live conductivity surge (0..1)
 *       A = contamination (0..1)
 *   - `detailTexture` (RGBA Uint8):
 *       R = scorch (0..1)
 *       G = ice / frost glaze (0..1)
 *       B = live burn / ember intensity (0..1)
 *       A = elemental saturation (0..1)
 *
 * All typed arrays are allocated once at construction. GPU uploads occur only
 * when `engine.revision` advances or the caster window shifts by half a cell.
 */
import { DataTexture, LinearFilter, ClampToEdgeWrapping, RGBAFormat, UnsignedByteType, Vector2 } from 'three';
import { clamp, resolveDeviceProfile } from './materials.js';

export const OVERLAY_MODES = Object.freeze([
  'off',
  'composite',
  'temperature',
  'moisture',
  'conductivity',
  'contamination',
  'saturation'
]);

export const OVERLAY_MODE_CODE = Object.freeze(
  Object.fromEntries(OVERLAY_MODES.map((m, i) => [m, i]))
);

function makeTexture(data, size) {
  const tex = new DataTexture(data, size, size, RGBAFormat, UnsignedByteType);
  tex.magFilter = LinearFilter;
  tex.minFilter = LinearFilter;
  tex.wrapS = ClampToEdgeWrapping;
  tex.wrapT = ClampToEdgeWrapping;
  tex.generateMipmaps = false;
  tex.needsUpdate = true;
  return tex;
}

export class WorldStateOverlay {
  constructor(engine, { device = typeof navigator !== 'undefined' ? navigator : null, textureSize = null, worldExtent = null } = {}) {
    this.engine = engine;
    const profile = resolveDeviceProfile(device);
    this.profile = profile;
    this.size = textureSize ?? profile.textureSize;
    this.extent = worldExtent ?? profile.worldExtent; // half-width in metres (covers [-extent, +extent])

    this.enabled = true;
    this.strength = 1.0;
    this.debugMode = 'off';
    this.debugOpacity = 0.72;

    this._stateBytes = new Uint8Array(this.size * this.size * 4);
    this._detailBytes = new Uint8Array(this.size * this.size * 4);
    // Initialise state neutral (R=128 ambient temp, G/B/A=0).
    for (let i = 0; i < this.size * this.size; i++) this._stateBytes[i * 4] = 128;

    this.stateTexture = makeTexture(this._stateBytes, this.size);
    this.detailTexture = makeTexture(this._detailBytes, this.size);
    this.origin = new Vector2(0, 0);

    this._lastRevision = -1;
    this._lastOriginX = NaN;
    this._lastOriginZ = NaN;
    this.uploads = 0;
    this.lastUploadMs = 0;
  }

  setMode(mode) {
    if (!(mode in OVERLAY_MODE_CODE)) throw new Error(`Unknown world-state overlay mode: "${mode}"`);
    this.debugMode = mode;
    return this.debugMode;
  }

  get modeCode() {
    return OVERLAY_MODE_CODE[this.debugMode] ?? 0;
  }

  /**
   * Synchronise the GPU mirror window around `(focusX, focusZ)`.
   * No-ops when nothing changed since the previous upload.
   */
  sync(focusX = 0, focusZ = 0, force = false) {
    const engine = this.engine;
    const cs = engine.cellSize;
    // Snap window origin to half-cell increments to prevent shimmering during walk.
    const snapStep = cs * 0.5;
    const ox = Math.round((Number.isFinite(focusX) ? focusX : 0) / snapStep) * snapStep;
    const oz = Math.round((Number.isFinite(focusZ) ? focusZ : 0) / snapStep) * snapStep;

    const rev = engine.revision;
    if (!force && rev === this._lastRevision && ox === this._lastOriginX && oz === this._lastOriginZ) {
      return false;
    }

    const t0 = typeof performance !== 'undefined' ? performance.now() : Date.now();
    this._lastRevision = rev;
    this._lastOriginX = ox;
    this._lastOriginZ = oz;
    this.origin.set(ox, oz);

    const N = this.size;
    const extent = this.extent;
    const span = extent * 2;
    const state = this._stateBytes;
    const detail = this._detailBytes;
    const amb = engine.ambient;
    const ambTemp = amb.temperature;

    // Fast path: untouched ambient world (0 active cells) fills uniformly from ambient.
    const hasCells = engine.cells.size > 0;
    const ambMoistByte = Math.round(clamp(amb.moisture) * 255);
    const ambIceByte = Math.round(clamp(amb.ice + amb.snow * 0.5) * 255);

    if (!hasCells) {
      for (let i = 0; i < N * N; i++) {
        const o = i * 4;
        state[o] = 128;
        state[o + 1] = ambMoistByte;
        state[o + 2] = 0;
        state[o + 3] = 0;
        detail[o] = 0;
        detail[o + 1] = ambIceByte;
        detail[o + 2] = 0;
        detail[o + 3] = 0;
      }
    } else {
      const grid = engine.grid;
      for (let py = 0; py < N; py++) {
        const wz = oz - extent + ((py + 0.5) / N) * span;
        const iz = Math.floor(wz / cs);
        const row = py * N;
        for (let px = 0; px < N; px++) {
          const wx = ox - extent + ((px + 0.5) / N) * span;
          const ix = Math.floor(wx / cs);
          const cell = grid.peekIndex(ix, iz);
          const o = (row + px) * 4;
          if (!cell) {
            state[o] = 128;
            state[o + 1] = ambMoistByte;
            state[o + 2] = 0;
            state[o + 3] = 0;
            detail[o] = 0;
            detail[o + 1] = ambIceByte;
            detail[o + 2] = 0;
            detail[o + 3] = 0;
          } else {
            const dT = cell.temperature - ambTemp;
            const normT =
              dT >= 0
                ? 0.5 + clamp(dT / 260, 0, 0.5)
                : 0.5 - clamp(-dT / 70, 0, 0.5);
            const elec = clamp(cell.charge * 0.85 + Math.max(0, cell.conductivity - 0.35) * 0.45);
            state[o] = Math.round(normT * 255);
            state[o + 1] = Math.round(clamp(cell.moisture) * 255);
            state[o + 2] = Math.round(elec * 255);
            state[o + 3] = Math.round(clamp(cell.contamination) * 255);

            detail[o] = Math.round(clamp(cell.scorch) * 255);
            detail[o + 1] = Math.round(clamp(cell.ice + cell.snow * 0.45) * 255);
            detail[o + 2] = Math.round(clamp(cell.burn) * 255);
            detail[o + 3] = Math.round(clamp(cell.saturation) * 255);
          }
        }
      }
    }

    this.stateTexture.needsUpdate = true;
    this.detailTexture.needsUpdate = true;
    this.uploads++;
    this.lastUploadMs = Number(((typeof performance !== 'undefined' ? performance.now() : Date.now()) - t0).toFixed(3));
    return true;
  }

  dispose() {
    this.stateTexture.dispose();
    this.detailTexture.dispose();
  }
}
