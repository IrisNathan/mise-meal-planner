/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/health': 'http://localhost:8000',
      '/auth': { target: 'http://localhost:8000' },
      '/recipes': {
        target: 'http://localhost:8000',
        bypass(req) {
          if (req.headers.accept?.includes('text/html')) return req.url
        },
      },
      '/ingredients': { target: 'http://localhost:8000' },
      '/uploads': { target: 'http://localhost:8000' },
      '/meal-plans': { target: 'http://localhost:8000', 
        bypass(req) {
          if (req.headers.accept?.includes('text/html')) return req.url
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts']
  },
})
