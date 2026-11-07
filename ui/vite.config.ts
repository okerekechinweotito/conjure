/// <reference types="vitest" />
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const mock = (p: string) => fileURLToPath(new URL(p, import.meta.url))

// The dashboard provides React, lucide-react and the App SDK through its import map:
// they stay external so the page shares the host's React instance.
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: { index: 'src/index.tsx' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.mjs`,
    },
    outDir: 'dist',
    cssCodeSplit: false,
    rollupOptions: {
      external: ['react', 'react-dom', 'react/jsx-runtime', 'lucide-react', /^@kirocrew\/app-sdk/],
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['src/test/setup.ts'],
    css: false,
    alias: {
      '@kirocrew/app-sdk/ui': mock('./src/test/sdk-ui.tsx'),
      '@kirocrew/app-sdk': mock('./src/test/sdk.tsx'),
    },
  },
})
