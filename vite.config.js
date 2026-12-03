import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

function openAlexProxy(apiKey) {
  return {
    target: 'https://api.openalex.org',
    changeOrigin: true,
    secure: true,
    rewrite: (path) => path.replace(/^\/\.netlify\/functions\/openalex/, '/works'),
    configure(proxy) {
      if (apiKey) {
        proxy.on('proxyReq', (proxyRequest) => {
          proxyRequest.setHeader('Authorization', `Bearer ${apiKey}`)
        })
      }
    },
  }
}

export default defineConfig(({ mode }) => {
  const { OPENALEX_API_KEY } = loadEnv(mode, process.cwd(), '')
  return {
    plugins: [react()],
    server: {
      proxy: { '/.netlify/functions/openalex': openAlexProxy(OPENALEX_API_KEY) },
    },
    preview: {
      proxy: { '/.netlify/functions/openalex': openAlexProxy(OPENALEX_API_KEY) },
    },
  }
})
