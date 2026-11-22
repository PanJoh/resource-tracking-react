import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import path from 'node:path';

const basePath = path.resolve(import.meta.dirname, '../..')

// https://vite.dev/config/
export default defineConfig({
  resolve: {
    alias: {
      '@resource-tracking/dto': path.resolve(basePath, './packages/dto/src/index.ts'),
    }
  },
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
})
