import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { viteSingleFile } from 'vite-plugin-singlefile';

// Hasil build: dist/index.html berisi seluruh JS & CSS (satu file, jalan offline).
export default defineConfig({
  plugins: [react(), viteSingleFile()],
  base: './',
  build: { outDir: 'dist', assetsInlineLimit: 100_000_000 },
});
