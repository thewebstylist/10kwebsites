import { defineConfig } from 'vite';
// Relative base so the built folder works from any path or subfolder.
export default defineConfig({ base: './', build: { target: 'es2022', chunkSizeWarningLimit: 900 } });
