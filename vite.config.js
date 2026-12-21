import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import vercel from './vercel.json'
import chat from './api/chat.js'
import retired from './api/tts.js'

// Match Vercel's same-origin endpoints during local development and preview.
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'GROQ_')
  for (const k of ['GROQ_API_KEY', 'GROQ_MODEL']) if (env[k]) process.env[k] = env[k]
  const attach = (server) => {
    server.middlewares.use('/api/chat', chat)
    server.middlewares.use('/api/tts', retired)
  }
  return {
    preview: {
      headers: Object.fromEntries(
        vercel.headers.flatMap((rule) => rule.headers.map(({ key, value }) => [key, value])),
      ),
    },
    plugins: [
      react(),
      { name: 'local-api', configureServer: attach, configurePreviewServer: attach },
    ],
    build: {
      // Keep small font subsets on the same origin under the production CSP.
      assetsInlineLimit: 0,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('/three/build/three.core')) return 'geometry'
            if (id.includes('/three/build/')) return 'webgl'
            if (id.includes('/gsap/')) return 'motion'
          },
        },
      },
    },
  }
})
