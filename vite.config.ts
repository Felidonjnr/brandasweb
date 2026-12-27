import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => ({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  server: { hmr: process.env.DISABLE_HMR !== 'true' },
  build: {
    chunkSizeWarningLimit: 500,
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        contact: path.resolve(__dirname, 'contact/index.html'),
        brandIdentity: path.resolve(__dirname, 'services/brand-identity/index.html'),
        websites: path.resolve(__dirname, 'services/websites/index.html'),
        aiAutomation: path.resolve(__dirname, 'services/ai-automation/index.html'),
        digitalGrowth: path.resolve(__dirname, 'services/digital-growth/index.html'),
      },
      output: {
        manualChunks(id) {
          if (id.includes('/node_modules/react/') || id.includes('/node_modules/react-dom/')) return 'react-vendor';
          if (id.includes('/node_modules/motion/') || id.includes('/node_modules/motion-dom/')) return 'motion-vendor';
          if (id.includes('/node_modules/lucide-react/')) return 'icons';
          if (id.includes('/node_modules/@vercel/')) return 'vercel-tools';
          return undefined;
        },
      },
    },
  },
}));
