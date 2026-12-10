import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';
import pkg from './package.json' with { type: 'json' };

// Hasil build: dist/index.html berisi seluruh JS & CSS (satu file, jalan offline).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  define: {
    __VERSI__: JSON.stringify(pkg.version),
    __TANGGAL_BUILD__: JSON.stringify(new Date().toISOString().slice(0, 10)),
  },
  build: { outDir: 'dist', assetsInlineLimit: 100_000_000 },
});
