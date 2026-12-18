import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
// base './' so the built files load by relative path inside the artifact
export default defineConfig({ plugins: [react()], base: './', build: { outDir: 'dist', assetsDir: 'assets' } });
