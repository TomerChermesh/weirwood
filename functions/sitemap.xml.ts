import type { Env } from '../server/db-proxy.ts'
import { buildSitemap, fetchSlugs } from '../server/sitemap.ts'

// Cloudflare Pages Function: /sitemap.xml, built from the database and cached for a day.
export const onRequest = async ({ env }: { env: Env }): Promise<Response> =>
  new Response(buildSitemap(await fetchSlugs(env)), {
    headers: { 'content-type': 'application/xml; charset=utf-8', 'cache-control': 'public, max-age=86400' },
  })
