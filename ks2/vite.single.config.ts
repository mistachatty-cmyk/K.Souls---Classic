// Test build only (not deployed): each edition as its own self-contained bundle.
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

const classic = process.env.EDITION === 'classic';
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: `dist-single/${classic ? 'classic' : 'modern'}`,
    modulePreload: false,
    copyPublicDir: false,
    rollupOptions: { input: classic ? 'original/src/main.tsx' : 'src/main.tsx', output: { entryFileNames: 'app.js' } },
  },
});
