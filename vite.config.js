import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import { env, cwd } from 'node:process'
import { Buffer } from 'node:buffer'
import chat from './api/chat.js'

// Vite serves the identical node handler in development and local preview.
function local(server) {
  const config = loadEnv(server.config.mode, cwd(), 'GROQ_')
  for (const name of ['GROQ_API_KEY', 'GROQ_MODEL']) env[name] ??= config[name] || ''
  server.middlewares.use('/api/chat', async (req, res) => {
    const chunks = []
    let length = 0
    try {
      for await (const chunk of req) {
        length += chunk.length
        if (length > 16384) {
          res.writeHead(413)
          res.end()
          return
        }
        chunks.push(chunk)
      }
      req.body = length ? JSON.parse(Buffer.concat(chunks)) : null
    } catch {
      res.writeHead(400)
      res.end()
      return
    }
    await chat(req, res)
  })
}
export default defineConfig({
  plugins: [react(), { name: 'local-chat', configureServer: local, configurePreviewServer: local }],
  appType: 'mpa',
})
