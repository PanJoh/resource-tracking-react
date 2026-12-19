import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import path from 'node:path';

const basePath = path.resolve(import.meta.dirname, '../..')

// https://vite.dev/config/
export default defineConfig({
  envDir: "./env",
  resolve: {
    alias: {
      '@resource-tracking/dto': path.resolve(basePath, './packages/dto/src/index.ts'),
      'saga-socket-io': path.resolve(basePath, './packages/saga-socket-io/src/index.ts'),
      'frontend-utils': path.resolve(basePath, './packages/frontend-utils/src/index.ts'),
      'jotai-state': path.resolve(basePath, './packages/jotai-state/src/index.ts'),
      'axios-http-access': path.resolve(basePath, './packages/axios-http-access/src/index.ts'),
      'event-bus': path.resolve(basePath,  './packages/event-bus/src/index.ts'),
    },
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
});
