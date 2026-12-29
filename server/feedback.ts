/**
 * POST /api/feedback: stores a short note from a reader in the Supabase `feedback` table.
 *
 * The table is write-only from here (it is not in READABLE_TABLES, so the db proxy never serves it). Nothing that
 * identifies the sender is kept: a salted hash of the IP and the day only limits each device to a few notes a day.
 * Runs unchanged in Cloudflare Pages Functions (production) and in the Vite dev server (local).
 */

import type { Env as DbEnv } from './db-proxy.ts'

export interface Env extends DbEnv {
  /** Optional random secret mixed into the sender hash; falls back to the Supabase key */
  FEEDBACK_SALT?: string
  /** Email for each note (all four needed): a token that can send email, its account and the two addresses */
  EMAIL_API_TOKEN?: string
  CF_ACCOUNT_ID?: string
  FEEDBACK_TO?: string
  FEEDBACK_FROM?: string
}

export const MAX_MESSAGE = 1000
export const PER_DAY = 10

export interface FeedbackInput {
  message: string
  page: string | null
}

const json = (status: number, body: unknown): Response =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } })

/** Checks the request body. Returns null for an empty note, 'bot' when the hidden field was filled in. */
export const parseFeedback = (body: unknown): FeedbackInput | 'bot' | null => {
  const b = (body ?? {}) as { message?: unknown; page?: unknown; website?: unknown }
  if (typeof b.website === 'string' && b.website.trim()) return 'bot'
  const message = typeof b.message === 'string' ? b.message.trim().slice(0, MAX_MESSAGE) : ''
  if (!message) return null
  const page = typeof b.page === 'string' && b.page.startsWith('/') ? b.page.slice(0, 200) : null
  return { message, page }
}

const sha256 = async (text: string): Promise<string> => {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)))
  return [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('')
}

const readJson = async (request: Request): Promise<unknown> => {
  try {
    return await request.json()
  } catch {
    return null
  }
}

export const handleFeedback = async (request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> => {
  if (request.method !== 'POST') return json(405, { error: 'method_not_allowed' })
  // A JSON body can't be sent by a plain cross-site form
  if (!request.headers.get('content-type')?.startsWith('application/json')) return json(415, { error: 'json_required' })

  const input = parseFeedback(await readJson(request))
  // Bots fill the hidden field; pretend it worked
  if (input === 'bot') return json(200, { ok: true })
  if (!input) return json(400, { error: 'empty' })

  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) {
    console.error('feedback: SUPABASE_URL or SUPABASE_SECRET_KEY is not set')
    return json(503, { error: 'unavailable' })
  }

  const base = `${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/feedback`
  const headers = { apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}` }

  const ip = request.headers.get('cf-connecting-ip') ?? 'unknown'
  const day = new Date().toISOString().slice(0, 10)
  const sender = await sha256(`${ip}|${day}|${env.FEEDBACK_SALT ?? env.SUPABASE_SECRET_KEY}`)

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  const recent = await fetcher(`${base}?select=id&sender=eq.${sender}&created_at=gte.${encodeURIComponent(since)}&limit=${PER_DAY}`, {
    headers,
  })
  if (!recent.ok) throw new Error(`feedback count failed: HTTP ${recent.status}`)
  if (((await recent.json()) as unknown[]).length >= PER_DAY) return json(429, { error: 'too_many' })

  const insert = await fetcher(base, {
    method: 'POST',
    headers: { ...headers, 'content-type': 'application/json', prefer: 'return=minimal' },
    body: JSON.stringify({ message: input.message, page: input.page, sender }),
  })
  if (!insert.ok) throw new Error(`feedback insert failed: HTTP ${insert.status} ${(await insert.text()).slice(0, 200)}`)
  // The row in Supabase is the record; the email is a heads-up, so a failed send doesn't fail the note
  await notify(env, input, fetcher).catch((error: unknown) => console.error('feedback email failed', error))
  return json(200, { ok: true })
}

/** Emails the note through Cloudflare Email Sending, when it's set up */
export const notify = async (env: Env, input: FeedbackInput, fetcher: typeof fetch = fetch): Promise<void> => {
  if (!env.EMAIL_API_TOKEN || !env.CF_ACCOUNT_ID || !env.FEEDBACK_TO || !env.FEEDBACK_FROM) return
  const text = [`Page: ${input.page ?? 'unknown'}`, '', input.message].join('\n')
  const response = await fetcher(`https://api.cloudflare.com/client/v4/accounts/${env.CF_ACCOUNT_ID}/email/sending/send`, {
    method: 'POST',
    headers: { authorization: `Bearer ${env.EMAIL_API_TOKEN}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      from: env.FEEDBACK_FROM,
      to: env.FEEDBACK_TO,
      subject: `Weirwood feedback: ${input.message.slice(0, 60)}`,
      text,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`HTTP ${response.status}: ${(await response.text()).slice(0, 300)}`)
}

/** Wraps handleFeedback so an upstream failure becomes a plain 500 */
export const handleFeedbackSafely = async (request: Request, env: Env, fetcher: typeof fetch = fetch): Promise<Response> => {
  try {
    return await handleFeedback(request, env, fetcher)
  } catch (error) {
    console.error('feedback error', error)
    return json(500, { error: 'server_error' })
  }
}
