import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// Relative base: the same build works on GitHub Pages and on a local server.
// Fonts are inlined because the Thmanyah licence only allows them inside a compiled bundle.
export default defineConfig({
  base: './',
  plugins: [react()],
  build: { assetsInlineLimit: (f) => (f.endsWith('.woff2') ? true : undefined), chunkSizeWarningLimit: 1500 },
})
