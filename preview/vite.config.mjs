import { defineConfig } from 'vite';
import { pterodactylTestAliases } from '@pterodactyl/sdk/vitest';
import { quietUseClient } from '../scripts/quiet-use-client.mjs';

// The preview harness (preview/src/main.tsx). It is a development tool: nothing in it ships.
export default defineConfig({
    root: 'preview',
    base: './',
    plugins: [quietUseClient],
    resolve: { alias: pterodactylTestAliases({ root: process.cwd() }) },
    oxc: { jsx: { runtime: 'automatic' } },
    // The SDK's test runtime renders with React's act(), which only development builds of React export.
    mode: 'development',
    define: { 'process.env.NODE_ENV': JSON.stringify('development') },
    build: { outDir: 'dist', emptyOutDir: true, target: 'es2022', minify: false },
    preview: { port: 4178, strictPort: true },
});
