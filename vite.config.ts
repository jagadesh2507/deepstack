import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// `vite build --mode ghpages` produces a bundle for GitHub Pages project hosting
// at https://<user>.github.io/deepstack/. Regular dev, build and preview runs
// keep the site at the root path.
export default defineConfig(({ mode }) => ({
  base: mode === 'ghpages' ? '/deepstack/' : '/',
  plugins: [react()],
  server: { port: 5173 },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
}))
