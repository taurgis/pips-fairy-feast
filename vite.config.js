import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';
import { manifest, offline } from 'pips-engine/page/install.mjs';
import { unsupportedPlugin } from 'pips-engine/page/plugin.mjs';
import { VOICE_CACHE } from './src/shared/voice-cache.js';

export default defineConfig({
  // The folder on the origin, which the other Pip games share.
  base: '/pips-fairy-feast/',
  build: {
    target: ['es2021', 'safari15'],
    sourcemap: true,
    chunkSizeWarningLimit: 1000,
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [{ name: 'three', test: (id) => /node_modules[\\/]three[\\/]/.test(id) }],
        },
      },
    },
  },
  plugins: [
    // The script for a browser that is too old, written into the build.
    unsupportedPlugin('Fairy Feast'),
    VitePWA({
      // 'prompt': a new version waits, so a child is never reloaded in the middle of a tale.
      registerType: 'prompt',
      injectRegister: null,
      includeManifestIcons: false,
      manifest: {
        ...manifest({
          folder: 'pips-fairy-feast',
          name: "Pip's Fairy Feast",
          shortName: 'Fairy Feast',
          description: 'Fairy tales that move and are read aloud. No ads, no tracking, plays offline.',
          colour: '#bfe3f2',
        }),
        categories: ['education', 'books', 'kids'],
      },
      // The sound is not fetched with the game but with each tale (app/library.js). The worker answers from
      // what was fetched, also the parts of a file that Safari asks for.
      workbox: offline({
        runtimeCaching: [{
          urlPattern: /\/pips-fairy-feast\/voice\/.+\.mp3(\?.*)?$/,
          handler: 'CacheFirst',
          options: {
            cacheName: VOICE_CACHE,
            rangeRequests: true,
            cacheableResponse: { statuses: [200] },
            matchOptions: { ignoreVary: true },
          },
        }],
      }),
    }),
  ],
});
