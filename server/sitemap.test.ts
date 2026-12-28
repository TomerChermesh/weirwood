import { describe, expect, it, vi } from 'vitest'
import { buildSitemap, fetchSlugs } from './sitemap.ts'

describe('buildSitemap', () => {
  it('lists the list pages and one URL per slug', () => {
    const xml = buildSitemap({ houses: ['stark'], characters: ['jon-snow'] })
    expect(xml).toContain('<loc>https://weirwood.tomerchermesh.com/</loc>')
    expect(xml).toContain('<loc>https://weirwood.tomerchermesh.com/timeline</loc>')
    expect(xml).toContain('<loc>https://weirwood.tomerchermesh.com/houses/stark</loc>')
    expect(xml).toContain('<loc>https://weirwood.tomerchermesh.com/characters/jon-snow</loc>')
  })

  it('leaves out slugs that are not URL-safe', () => {
    const xml = buildSitemap({ houses: ['bad slug', '<x>'] })
    expect(xml).not.toContain('bad slug')
    expect(xml).not.toContain('<x>')
  })
})

describe('fetchSlugs', () => {
  it('returns nothing without Supabase settings', async () => {
    expect(await fetchSlugs({} as never)).toEqual({})
  })

  it('reads each table and skips one that fails', async () => {
    const fetcher = vi.fn(async (url: string) =>
      url.includes('/houses?') ? new Response(JSON.stringify([{ slug: 'stark' }, { slug: null }])) : new Response('no', { status: 500 }),
    )
    const slugs = await fetchSlugs({ SUPABASE_URL: 'https://x.supabase.co/', SUPABASE_SECRET_KEY: 'k' } as never, fetcher as unknown as typeof fetch)
    expect(slugs.houses).toEqual(['stark'])
    expect(slugs.characters).toEqual([])
  })
})
