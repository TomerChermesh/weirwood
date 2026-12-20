import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import type { Database } from '@/types/database'

/**
 * The browser never talks to Supabase directly and holds no key. supabase-js is pointed at our own
 * /api/db proxy (server/db-proxy.ts), which adds the secret key server-side and only allows reads.
 * supabase-js requires a non-empty key, so a placeholder is sent; the proxy ignores it.
 */
const PROXY_PLACEHOLDER_KEY = 'proxied'

let client: SupabaseClient<Database> | null = null

export const getSupabase = (): SupabaseClient<Database> => {
  if (client) return client
  client = createClient<Database>(`${window.location.origin}/api/db`, PROXY_PLACEHOLDER_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  })
  return client
}
