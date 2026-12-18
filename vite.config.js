import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// base './' makes every built file load by relative path, so the same build works on
// GitHub Pages (https://<user>.github.io/<repo>/), on a custom domain, and inside a claude.ai artifact.
export default defineConfig({
  plugins: [react()],
  base: './',
  build: { outDir: 'dist', assetsDir: 'assets' },
});
