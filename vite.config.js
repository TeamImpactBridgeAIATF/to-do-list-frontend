import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_ORIGIN || 'http://41.78.80.126:8001'
  const isDev = mode === 'development'

  return {
    plugins: [react()],
    // Preview server config for production testing
    preview: {
      host: '0.0.0.0',
      port: process.env.PORT || 4173,
      strictPort: false,
      allowedHosts: [
        'to-do-list-frontend-8fm2.onrender.com',
        'iblist.onrender.com',
        '.onrender.com', // Allow all Render.com subdomains
      ],
    },
    // Development server with proxy
    server: {
      port: 5173,
      strictPort: true,
      // Only use proxy in development mode
      proxy: isDev ? {
        '/api': {
          target: backend,
          changeOrigin: true,
          secure: false,
          rewrite: (path) => path,
        },
        '/health': {
          target: backend,
          changeOrigin: true,
          secure: false,
        },
      } : undefined,
    },
  }
})
