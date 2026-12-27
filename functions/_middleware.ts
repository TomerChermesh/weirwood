import { injectPreview, previewFor } from '../server/link-preview.ts'
import type { Env } from '../server/db-proxy.ts'

interface Context {
  request: Request
  env: Env
  next: () => Promise<Response>
}

/** Writes page-specific link-preview tags into the HTML of every page (the app itself is a single index.html). */
export const onRequest = async ({ request, env, next }: Context): Promise<Response> => {
  const response = await next()
  const url = new URL(request.url)
  const isPage = request.method === 'GET' && !url.pathname.startsWith('/api/') && (response.headers.get('content-type') ?? '').includes('text/html')
  if (!isPage || !response.ok) return response

  const preview = await previewFor(url.pathname, env)
  if (!preview) return response
  const html = injectPreview(await response.text(), preview)
  const headers = new Headers(response.headers)
  headers.delete('content-length')
  headers.delete('etag')
  return new Response(html, { status: response.status, headers })
}
