import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    port: 2400,
    strictPort: true, // show an error if 2400 is taken, instead of switching ports
    // Requests to /api go to the backend, so the frontend can just fetch('/api/...')
    proxy: { '/api': 'http://127.0.0.1:3001' },
  },
})
