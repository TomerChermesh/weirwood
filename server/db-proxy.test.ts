import { handleDbProxy } from './db-proxy.ts'

const env = { SUPABASE_URL: 'https://example.supabase.co', SUPABASE_SECRET_KEY: 'sb_secret_test' }

const upstreamOk = () =>
  vi.fn<typeof fetch>(async () =>
    new Response('[]', { status: 200, headers: { 'content-type': 'application/json', 'content-range': '0-0/1', 'set-cookie': 'x=1' } }),
  )

describe('handleDbProxy', () => {
  it('forwards whitelisted reads with the secret key and the query string', async () => {
    const fetcher = upstreamOk()
    const res = await handleDbProxy(
      new Request('https://site/api/db/rest/v1/houses?select=id,name&slug=eq.stark', {
        headers: { range: '0-999', apikey: 'from-browser', cookie: 'secret=1' },
      }),
      env,
      fetcher,
    )
    expect(res.status).toBe(200)
    const [url, init] = fetcher.mock.calls[0]
    expect(url).toBe('https://example.supabase.co/rest/v1/houses?select=id,name&slug=eq.stark')
    const headers = new Headers(init?.headers)
    expect(headers.get('apikey')).toBe('sb_secret_test')
    expect(headers.get('authorization')).toBe('Bearer sb_secret_test')
    expect(headers.get('range')).toBe('0-999')
    expect(headers.get('cookie')).toBeNull()
    expect(res.headers.get('content-range')).toBe('0-0/1')
    expect(res.headers.get('set-cookie')).toBeNull()
    expect(res.headers.get('cache-control')).toContain('max-age')
  })

  it('refuses writes', async () => {
    const fetcher = upstreamOk()
    const res = await handleDbProxy(new Request('https://site/api/db/rest/v1/houses', { method: 'POST', body: '{}' }), env, fetcher)
    expect(res.status).toBe(405)
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('refuses tables and paths outside the whitelist', async () => {
    const fetcher = upstreamOk()
    for (const path of ['/api/db/rest/v1/users', '/api/db/rest/v1/houses/../users', '/api/db/rpc/anything', '/api/db/auth/v1/user']) {
      const res = await handleDbProxy(new Request(`https://site${path}`), env, fetcher)
      expect(res.status).toBe(404)
    }
    expect(fetcher).not.toHaveBeenCalled()
  })

  it('reports a missing configuration without calling Supabase', async () => {
    const fetcher = upstreamOk()
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})
    const res = await handleDbProxy(new Request('https://site/api/db/rest/v1/houses'), {}, fetcher)
    expect(res.status).toBe(503)
    expect(fetcher).not.toHaveBeenCalled()
    error.mockRestore()
  })
})
