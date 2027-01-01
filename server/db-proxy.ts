/**
 * Read-only proxy from the browser to Supabase's REST API (PostgREST).
 *
 * The browser calls /api/db/rest/v1/<table>?<postgrest query>. This handler forwards the request with the
 * Supabase secret key, which therefore never reaches the client. Only GET/HEAD on whitelisted tables pass.
 * Runs unchanged in Cloudflare Pages Functions (production) and in the Vite dev server (local).
 */

export interface Env {
  SUPABASE_URL?: string
  SUPABASE_SECRET_KEY?: string
}

export const DB_PREFIX = '/api/db/rest/v1/'

export const READABLE_TABLES = new Set([
  'sources',
  'eras',
  'regions',
  'locations',
  'houses',
  'characters',
  'marriages',
  'swords',
  'sword_wielders',
  'dragons',
  'dragon_riders',
  'events',
  'event_participants',
  'journey_steps',
])

/** Request headers PostgREST needs for selects, ranges and single-row reads. Everything else is dropped. */
const FORWARDED_REQUEST_HEADERS = ['accept', 'range', 'range-unit', 'prefer', 'accept-profile']
const FORWARDED_RESPONSE_HEADERS = ['content-type', 'content-range', 'preference-applied']

const json = (status: number, body: unknown, extra: Record<string, string> = {}): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...extra } })

export const handleDbProxy = async (request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> => {
  const url = new URL(request.url)
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return json(405, { message: 'read_only' }, { allow: 'GET, HEAD' })
  }
  if (!url.pathname.startsWith(DB_PREFIX)) return json(404, { message: 'not_found' })

  const table = url.pathname.slice(DB_PREFIX.length)
  if (!READABLE_TABLES.has(table)) return json(404, { message: 'not_found' })

  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    console.error('db proxy: SUPABASE_URL or SUPABASE_SECRET_KEY is not set')
    return json(503, { message: 'not_configured' })
  }

  const headers = new Headers({ apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}` })
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }

  const upstream = await fetcher(`${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${table}${url.search}`, {
    method: request.method,
    headers,
  })

  const out = new Headers()
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name)
    if (value) out.set(name, value)
  }
  // Lore changes rarely: let browsers keep it briefly and the edge a little longer.
  if (upstream.ok) out.set('cache-control', 'public, max-age=60, stale-while-revalidate=300')
  return new Response(upstream.body, { status: upstream.status, headers: out })
}
