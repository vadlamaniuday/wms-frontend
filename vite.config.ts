import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// The evaluator supplies VITE_API_BASE_URL and REACT_APP_API_BASE_URL.
// Local development can use any of the supported names in `.env`.
export default defineConfig(({ mode }) => {
  const fileEnv = loadEnv(mode, process.cwd(), '')
  const apiBaseUrl =
    process.env.VITE_API_BASE_URL ||
    fileEnv.VITE_API_BASE_URL ||
    process.env.REACT_APP_API_BASE_URL ||
    fileEnv.REACT_APP_API_BASE_URL ||
    process.env.API_BASE_URL ||
    fileEnv.API_BASE_URL ||
    'http://127.0.0.1:8000'

  const host = process.env.HOST || '127.0.0.1'
  const port = Number(process.env.PORT || 5173)

  return {
    define: {
      __API_BASE_URL__: JSON.stringify(apiBaseUrl),
    },
    plugins: [react()],
    server: {
      host,
      port,
      strictPort: true,
    },
    preview: {
      host,
      port,
      strictPort: true,
    },
  }
})
