import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  base: '/',
  plugins: [react(), tailwindcss()],
  build: {
    // Three is a single, intentionally isolated vendor chunk (~536 kB minified).
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/three')) {
            return 'three'
          }

          if (id.includes('node_modules/gsap')) {
            return 'gsap'
          }

          return undefined
        },
      },
    },
  },
})
