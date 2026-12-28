/// <reference types="vitest/config" />
import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { type Plugin, defineConfig, loadEnv } from 'vite'
import { handleDbProxy } from './server/db-proxy.ts'
import { type Env, handleFeedbackSafely } from './server/feedback.ts'
import { injectPreview, previewFor } from './server/link-preview.ts'
import { buildSitemap, fetchSlugs } from './server/sitemap.ts'

// Serves /api/db/* and /api/feedback during `npm run dev`; in production Cloudflare runs functions/api/db/[[path]].ts.
const devApi = (env: Env): Plugin => ({
  name: 'dev-api',
  apply: 'serve',
  configureServer(server) {
    server.middlewares.use('/sitemap.xml', (_req, res) => {
      void fetchSlugs(env).then((slugs) => {
        res.setHeader('content-type', 'application/xml; charset=utf-8')
        res.end(buildSitemap(slugs))
      })
    })
    server.middlewares.use('/api/feedback', (req, res) => {
      const chunks: Buffer[] = []
      req.on('data', (chunk: Buffer) => chunks.push(chunk))
      req.on('end', () => {
        const headers = new Headers()
        for (const [key, value] of Object.entries(req.headers)) {
          if (typeof value === 'string') headers.set(key, value)
        }
        const hasBody = req.method !== 'GET' && req.method !== 'HEAD'
        const request = new Request(`http://${req.headers.host}/api/feedback`, {
          method: req.method,
          headers,
          body: hasBody ? Buffer.concat(chunks) : undefined,
        })
        void handleFeedbackSafely(request, env).then(async (response) => {
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        })
      })
    })
    server.middlewares.use('/api/db', (req, res) => {
      const headers = new Headers()
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') headers.set(key, value)
      }
      void handleDbProxy(new Request(`http://${req.headers.host}${req.originalUrl ?? req.url}`, { method: req.method, headers }), env)
        .then(async (response) => {
          res.statusCode = response.status
          response.headers.forEach((value, key) => res.setHeader(key, value))
          res.end(Buffer.from(await response.arrayBuffer()))
        })
        .catch((error: unknown) => {
          console.error('dev api error', error)
          res.statusCode = 500
          res.end()
        })
    })
  },
  // Same link-preview tags as the production middleware, so they can be checked locally.
  async transformIndexHtml(html, ctx) {
    const preview = await previewFor(new URL(ctx.originalUrl ?? ctx.path, 'http://localhost').pathname, env)
    return preview ? injectPreview(html, preview) : html
  },
})

export default defineConfig(({ mode }) => ({
  plugins: [react(), tailwindcss(), devApi(loadEnv(mode, process.cwd(), ''))],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
    },
  },
  build: {
    chunkSizeWarningLimit: 600,
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/@supabase')) return 'supabase'
          if (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion')) return 'motion'
        },
      },
    },
  },
  test: {
    include: ['src/**/*.test.{ts,tsx}', 'server/**/*.test.ts'],
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
  },
}))
