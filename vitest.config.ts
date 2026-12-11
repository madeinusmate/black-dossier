import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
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
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    globals: true,
  },
});
