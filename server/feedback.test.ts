import { handleFeedback, parseFeedback, PER_DAY } from './feedback.ts'

const env = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' }

const post = (body: unknown, contentType = 'application/json') =>
  new Request('https://site/api/feedback', {
    method: 'POST',
    headers: { 'content-type': contentType, 'cf-connecting-ip': '1.2.3.4' },
    body: JSON.stringify(body),
  })

const upstream = (recentCount = 0) =>
  vi.fn<typeof fetch>(async (_url, init) =>
    init?.method === 'POST'
      ? new Response(null, { status: 201 })
      : new Response(JSON.stringify(Array.from({ length: recentCount }, (_, id) => ({ id }))), { status: 200 }),
  )

describe('parseFeedback', () => {
  it('trims and caps the message and keeps only a path as the page', () => {
    expect(parseFeedback({ message: '  hi  ', page: '/houses/stark' })).toEqual({ message: 'hi', page: '/houses/stark' })
    expect(parseFeedback({ message: 'x'.repeat(2000), page: 'https://evil' })).toEqual({ message: 'x'.repeat(1000), page: null })
  })

  it('rejects empty notes and flags the bot field', () => {
    expect(parseFeedback({ message: '   ' })).toBeNull()
    expect(parseFeedback(null)).toBeNull()
    expect(parseFeedback({ message: 'hi', website: 'spam.com' })).toBe('bot')
  })
})

describe('handleFeedback', () => {
  it('stores the note with the secret key and a hashed sender', async () => {
    const fetcher = upstream()
    const res = await handleFeedback(post({ message: 'Love it', page: '/' }), env, fetcher)
    expect(res.status).toBe(200)
    const [url, init] = fetcher.mock.calls[1]
    expect(url).toBe('https://example.supabase.co/rest/v1/feedback')
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer sb_secret_test')
    const row = JSON.parse(String(init?.body)) as { message: string; page: string; sender: string }
    expect(row.message).toBe('Love it')
    expect(row.page).toBe('/')
    expect(row.sender).toMatch(/^[0-9a-f]{64}$/)
    expect(row.sender).not.toContain('1.2.3.4')
  })

  it('limits each device per day', async () => {
    const fetcher = upstream(PER_DAY)
    const res = await handleFeedback(post({ message: 'again' }), env, fetcher)
    expect(res.status).toBe(429)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('accepts bot posts without storing them', async () => {
    const fetcher = upstream()
    const res = await handleFeedback(post({ message: 'hi', website: 'x' }), env, fetcher)
    expect(res.status).toBe(200)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('refuses non-JSON bodies, empty notes and a missing configuration', async () => {
    expect((await handleFeedback(post({ message: 'hi' }, 'text/plain'), env, upstream())).status).toBe(415)
    expect((await handleFeedback(post({ message: '' }), env, upstream())).status).toBe(400)
    expect((await handleFeedback(post({ message: 'hi' }), {}, upstream())).status).toBe(503)
  })

  it('emails the note when email is set up, and still succeeds if the email fails', async () => {
    const mailEnv = { ...env, EMAIL_API_TOKEN: 'tok', CF_ACCOUNT_ID: 'acc', FEEDBACK_TO: 'me@example.com', FEEDBACK_FROM: 'site@example.com' }
    const fetcher = vi.fn<typeof fetch>(async (url, init) => {
      if (String(url).includes('/email/sending/')) return new Response('nope', { status: 500 })
      return init?.method === 'POST' ? new Response(null, { status: 201 }) : new Response('[]', { status: 200 })
    })
    const res = await handleFeedback(post({ message: 'Wrong date for Robert', page: '/characters/robert' }), mailEnv, fetcher)
    expect(res.status).toBe(200)
    const [url, init] = fetcher.mock.calls[2]
    expect(url).toBe('https://api.cloudflare.com/client/v4/accounts/acc/email/sending/send')
    expect(new Headers(init?.headers).get('authorization')).toBe('Bearer tok')
    const mail = JSON.parse(String(init?.body)) as { to: string; text: string }
    expect(mail.to).toBe('me@example.com')
    expect(mail.text).toContain('/characters/robert')
    expect(mail.text).toContain('Wrong date for Robert')
  })

  it('sends no email when it is not set up', async () => {
    const fetcher = upstream()
    await handleFeedback(post({ message: 'hi' }), env, fetcher)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })
})
