import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const backend = env.BACKEND_ORIGIN

  return {
    plugins: [react()],
    server: {
      port: 5173,
      strictPort: true,
      proxy: backend
        ? {
            '/api': {
              target: backend,
              changeOrigin: true,
            },
          }
        : {},
    },
  }
})
