import { type Env, handleDbProxy } from '../../../server/db-proxy.ts'

// Cloudflare Pages Function: every /api/db/* request goes through the read-only Supabase proxy.
export const onRequest = ({ request, env }: { request: Request; env: Env }): Promise<Response> => handleDbProxy(request, env)
