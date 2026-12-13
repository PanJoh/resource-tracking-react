import { defineConfig } from 'vite';
import path from 'node:path';

const basePath = path.resolve('../..');

export default defineConfig({
    resolve: {
        alias: {
            '@resource-tracking/dto': path.resolve(basePath, 'packages/dto/src/index.ts'),
        },
    },
});