import { type Env, handleFeedbackSafely } from '../../server/feedback.ts'

// Cloudflare Pages Function: stores a reader's note in Supabase (see server/feedback.ts).
export const onRequest = ({ request, env }: { request: Request; env: Env }): Promise<Response> => handleFeedbackSafely(request, env)
