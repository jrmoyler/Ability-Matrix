import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'hosted-djinn-rotation',
    enforce: 'pre',
    resolveId(source, importer) {
      if (source === 'three' && importer?.endsWith('/vendor/vfx-shots/abilities/shots/DjinnAbility.js')) {
        return fileURLToPath(new URL('./src/sandbox/shots/djinnRotations.js', import.meta.url));
      }
    }
  }],
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false
  },
  build: {
    target: 'es2022',
    sourcemap: true,
    chunkSizeWarningLimit: 2000
  },
  // Large binary assets (FBX / HDR) live in /public and are served untouched.
  assetsInclude: ['**/*.fbx', '**/*.hdr']
});
