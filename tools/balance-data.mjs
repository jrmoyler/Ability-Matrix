/**
 * Node helper: load presets/balance.json (written by tools/measure-balance.mjs)
 * and install it into the Ability Compiler, so `fromPreset` uses the measured
 * (or derived) numbers instead of its inferred placeholders.
 *
 *   import { loadBalanceData } from './tools/balance-data.mjs';
 *   loadBalanceData();                 // reads presets/balance.json, calls setBalanceData
 *   loadBalanceData({ install: false }) // just returns the parsed table
 *
 * In the browser, fetch the same file and call `setBalanceData(json)` from
 * packs/sandbox/src/framework/compiler.js yourself.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { setBalanceData, BALANCE_FORMAT } from '../packs/sandbox/src/framework/compiler.js';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
export const BALANCE_PATH = path.join(ROOT, 'presets', 'balance.json');

/**
 * @param {{file?: string, install?: boolean}} [opts]
 * @returns {object} the parsed balance table
 */
export function loadBalanceData({ file = BALANCE_PATH, install = true } = {}) {
  const json = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (json.format !== BALANCE_FORMAT) throw new Error(`${file}: expected format ${BALANCE_FORMAT}, got ${json.format}`);
  if (install) setBalanceData(json);
  return json;
}
