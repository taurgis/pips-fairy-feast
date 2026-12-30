import { defineConfig } from 'vite';
export default defineConfig({ base: './', build: { target: ['es2021', 'safari15'], assetsInlineLimit: 1e7, chunkSizeWarningLimit: 3000 }, resolve: { dedupe: ['three'] } });
