import { defineConfig } from 'vite';
// The same film, built for the WordPress theme. scripts/build-wp.mjs packs the result.
export default defineConfig({
  base: './', publicDir: false,
  build: { target: 'es2022', chunkSizeWarningLimit: 900, outDir: 'wordpress/solenne/assets/film', emptyOutDir: true, assetsDir: '', manifest: 'manifest.json', rollupOptions: { input: 'src/main.js' } },
});
