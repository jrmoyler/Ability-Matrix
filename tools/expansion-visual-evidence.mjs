// Exercise the live expansion roster through the production arm and confirm path.
// The shared capture tool writes a gameplay strip and phase/timing JSON per UID.
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('./capture-standard-catalog.mjs', import.meta.url));
const result = spawnSync(process.execPath, [
  script,
  process.env.EXPANSION_EVIDENCE_DIR || 'evidence/expansion-ci',
  'matrix-expansion',
  '--frames=15,45,90',
  ...process.argv.slice(2)
], { stdio: 'inherit' });
if (result.error) throw result.error;
process.exitCode = result.status ?? 1;
