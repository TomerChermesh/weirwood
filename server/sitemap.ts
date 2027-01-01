/**
 * sitemap.xml for search engines: every list page plus one URL per house, character, dragon and sword.
 * Built on request from Supabase (functions/sitemap.xml.ts), so new pages appear without a deploy.
 */
import type { Env } from './db-proxy.ts'
import { SITE_URL } from './link-preview.ts'

export const LIST_PAGES = ['/', '/timeline', '/map', '/houses', '/characters', '/dragons', '/swords', '/about'] as const
export const DETAIL_KINDS = ['houses', 'characters', 'dragons', 'swords'] as const
export type DetailKind = (typeof DETAIL_KINDS)[number]

const SLUG = /^[a-z0-9-]{1,120}$/

/** The sitemap XML for the list pages and the given detail slugs. Slugs that aren't URL-safe are left out. */
export const buildSitemap = (slugs: Partial<Record<DetailKind, string[]>>): string => {
  const urls = [
    ...LIST_PAGES.map((p) => `${SITE_URL}${p}`),
    ...DETAIL_KINDS.flatMap((kind) => (slugs[kind] ?? []).filter((s) => SLUG.test(s)).map((s) => `${SITE_URL}/${kind}/${s}`)),
  ]
  const body = urls.map((u) => `  <url><loc>${u}</loc></url>`).join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`
}

/** Reads every detail slug from Supabase. A table that fails to load is skipped rather than failing the whole map. */
export const fetchSlugs = async (env: Env, fetcher: typeof fetch = fetch): Promise<Partial<Record<DetailKind, string[]>>> => {
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return {}
  const base = env.SUPABASE_URL.replace(/\/$/, '')
  const headers = { apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`, accept: 'application/json' }
  const entries = await Promise.all(
    DETAIL_KINDS.map(async (kind) => {
      try {
        const res = await fetcher(`${base}/rest/v1/${kind}?select=slug&order=slug&limit=10000`, { headers })
        if (!res.ok) return [kind, []] as const
        const rows = (await res.json()) as { slug: string | null }[]
        return [kind, rows.flatMap((r) => (r.slug ? [r.slug] : []))] as const
      } catch {
        return [kind, []] as const
      }
    }),
  )
  return Object.fromEntries(entries)
}
