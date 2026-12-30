import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const projectDir = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig(() => ({
  root: projectDir,
  base: '/new-year-2027/',
  plugins: [
    react(),
    tailwindcss(),
    {
      name: 'copy-unbundled-src-assets',
      apply: 'build',
      closeBundle(error?: Error): void {
        if (error) return;
        const distDir = path.resolve(projectDir, '../dist');
        const srcAssets = path.resolve(projectDir, 'src/assets');
        const distAssets = path.resolve(distDir, 'src/assets');
        if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
          fs.cpSync(srcAssets, distAssets, { recursive: true, force: true });
        }
      },
    },
  ],
  optimizeDeps: { include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'] },
  resolve: { dedupe: ['react', 'react-dom'], alias: { '@': projectDir } },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
  build: {
    outDir: path.resolve(projectDir, '../dist/new-year-2027'),
    emptyOutDir: true,
    chunkSizeWarningLimit: 500,
    rollupOptions: { input: path.resolve(projectDir, 'index.html') },
  },
}));
