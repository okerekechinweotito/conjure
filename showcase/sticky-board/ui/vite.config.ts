import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The dashboard provides React, lucide-react and the App SDK at runtime through its
// import map, so they must stay external: bundling them breaks hooks.
// Add one entry per UI module the manifest declares (page, panel tab, session control).
export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: { index: 'src/App.tsx' },
      formats: ['es'],
      fileName: (_format, name) => `${name}.mjs`,
    },
    outDir: 'dist',
    rollupOptions: {
      external: [
        'react', 'react-dom', 'react/jsx-runtime', 'lucide-react',
        /^@kirocrew\/app-sdk/,
      ],
    },
  },
})
