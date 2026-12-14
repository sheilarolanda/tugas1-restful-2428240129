import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/recipes': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
      '/kategori': {
        target: 'http://localhost:3000',
        changeOrigin: true,
      },
    },
  },
})