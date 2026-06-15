import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/api/unifi': {
        target: 'https://api.ui.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/unifi/, ''),
        secure: true,
      },
    },
  },
})
