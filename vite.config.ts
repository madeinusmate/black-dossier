import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@sim': path.resolve(__dirname, 'src/sim'),
      '@missions': path.resolve(__dirname, 'src/missions'),
      '@render': path.resolve(__dirname, 'src/render'),
      '@audio': path.resolve(__dirname, 'src/audio'),
      '@persistence': path.resolve(__dirname, 'src/persistence'),
      '@ui': path.resolve(__dirname, 'src/ui'),
      '@data': path.resolve(__dirname, 'src/data'),
    },
  },
  build: {
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
          react: ['react', 'react-dom'],
        },
      },
    },
  },
});
