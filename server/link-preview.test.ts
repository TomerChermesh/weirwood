import { clip, detailPreview, injectPreview, matchRoute, previewFor, structuredData } from './link-preview.ts'

const BASE_HTML = `<html><head>
    <title>Weirwood - A Chronicle of Ice and Fire</title>
    <meta name="description" content="default" />
    <link rel="canonical" href="https://weirwood.tomerchermesh.com/" />
    <meta property="og:title" content="default" />
    <meta property="og:image" content="https://weirwood.tomerchermesh.com/og-image.jpg" />
  </head><body></body></html>`

describe('matchRoute', () => {
  it('recognises static and detail pages', () => {
    expect(matchRoute('/')).toEqual({ page: '/' })
    expect(matchRoute('/houses/')).toEqual({ page: '/houses' })
    expect(matchRoute('/characters/daenerys-targaryen')).toEqual({ kind: 'characters', slug: 'daenerys-targaryen' })
  })

  it('ignores anything else, including slugs that could alter the database query', () => {
    expect(matchRoute('/assets/app.js')).toBeNull()
    expect(matchRoute('/houses/stark&select=*')).toBeNull()
    expect(matchRoute('/houses/Stark')).toBeNull()
  })
})

describe('clip', () => {
  it('keeps whole sentences within the limit', () => {
    expect(clip('One short sentence. Another one that is longer.', 25)).toBe('One short sentence.')
  })
  it('falls back to whole words with an ellipsis', () => {
    expect(clip('a very long sentence without any full stop at all', 20)).toBe('a very long…')
  })
})

describe('detailPreview', () => {
  it('uses the character card when there is a portrait', () => {
    const p = detailPreview('characters', 'daenerys-targaryen', {
      name: 'Daenerys Targaryen',
      summary: 'The last Targaryen princess.',
      portrait_url: '/portraits/daenerys-targaryen-384.webp',
      birth_year: 284,
      birth_year_approx: false,
      death_year: null,
    })
    expect(p.title).toBe('Daenerys Targaryen · Weirwood')
    expect(p.description).toBe('Born 284 AC. The last Targaryen princess.')
    expect(p.image).toBe('https://weirwood.tomerchermesh.com/og/characters/daenerys-targaryen.jpg')
    expect(p.imageAlt).toContain('AI-generated')
  })

  it('leads a house with its words and seat and falls back to the site image without arms', () => {
    const p = detailPreview('houses', 'nowhere', { name: 'House Nowhere', words: 'We Wait', seat: 'Nowhere', sigil_image_url: null })
    expect(p.description).toBe('“We Wait” Seat: Nowhere.')
    expect(p.image).toBe('https://weirwood.tomerchermesh.com/og-image.jpg')
  })
})

describe('character fates', () => {
  it('says missing or presumed dead instead of a plain death', () => {
    const base = { name: 'X', birth_year: 264, birth_year_approx: false, death_year: 298, death_year_approx: false, portrait_url: null }
    expect(detailPreview('characters', 'benjen-stark', { ...base, fate: 'missing' }).description).toBe('Born 264 AC. Missing since 298 AC.')
    expect(detailPreview('characters', 'sandor-clegane', { ...base, fate: 'presumed_dead' }).description).toBe('264 AC - 298 AC (presumed dead).')
    expect(detailPreview('characters', 'robb-stark', { ...base, fate: null }).description).toBe('264 AC - 298 AC.')
  })
})

describe('previewFor', () => {
  const env = { SUPABASE_URL: 'https://db.example', SUPABASE_SECRET_KEY: 'secret' }

  it('looks the page up with the secret key', async () => {
    const fetcher = vi.fn(async () => new Response(JSON.stringify([{ name: 'House Stark', words: 'Winter Is Coming', seat: 'Winterfell', sigil_image_url: '/sigils/house-stark.svg' }])))
    const p = await previewFor('/houses/stark', env, fetcher as unknown as typeof fetch)
    expect(p?.image).toBe('https://weirwood.tomerchermesh.com/og/houses/stark.jpg')
    const [url, init] = fetcher.mock.calls[0] as unknown as [string, RequestInit]
    expect(url).toContain('/rest/v1/houses?select=')
    expect(url).toContain('slug=eq.stark')
    expect((init.headers as Record<string, string>).apikey).toBe('secret')
  })

  it('keeps the defaults for unknown pages or a failed lookup', async () => {
    expect(await previewFor('/houses/stark', env, (async () => new Response('[]')) as unknown as typeof fetch)).toBeNull()
    expect(await previewFor('/houses/stark', env, (async () => { throw new Error('down') }) as unknown as typeof fetch)).toBeNull()
    expect(await previewFor('/nope', env)).toBeNull()
  })
})

describe('injectPreview', () => {
  it('replaces existing tags, adds missing ones and escapes values', () => {
    const html = injectPreview(BASE_HTML, {
      title: 'House "Stark" · Weirwood',
      description: 'Winter <is> coming',
      url: 'https://weirwood.tomerchermesh.com/houses/stark',
      image: 'https://weirwood.tomerchermesh.com/og/houses/stark.jpg',
      imageAlt: 'The arms of House Stark',
      type: 'article',
    })
    expect(html).toContain('<title>House &quot;Stark&quot; · Weirwood</title>')
    expect(html).toContain('<meta name="description" content="Winter &lt;is&gt; coming" />')
    expect(html).toContain('<link rel="canonical" href="https://weirwood.tomerchermesh.com/houses/stark" />')
    expect(html).toContain('<meta property="og:image" content="https://weirwood.tomerchermesh.com/og/houses/stark.jpg" />')
    expect(html).toContain('<meta name="twitter:image:alt" content="The arms of House Stark" />')
    expect(html.match(/og:title/g)).toHaveLength(1)
  })
})

describe('structuredData', () => {
  const base = { description: 'd', image: 'i', imageAlt: 'a', type: 'website' as const }

  it('describes the site on the home page', () => {
    expect(structuredData({ ...base, title: 'Weirwood', url: 'https://weirwood.tomerchermesh.com/' })).toMatchObject({ '@type': 'WebSite', name: 'Weirwood' })
  })

  it('gives a detail page a three-step breadcrumb', () => {
    const data = structuredData({ ...base, title: 'Jon Snow · Weirwood', url: 'https://weirwood.tomerchermesh.com/characters/jon-snow' })
    expect(data['@type']).toBe('BreadcrumbList')
    expect((data.itemListElement as { name: string }[]).map((c) => c.name)).toEqual(['Weirwood', 'Characters', 'Jon Snow'])
  })

  it('is written into the head once, with < escaped', () => {
    const p = { ...base, title: '<b> · Weirwood', url: 'https://weirwood.tomerchermesh.com/houses/x' }
    const once = injectPreview('<html><head><title>x</title></head></html>', p)
    const twice = injectPreview(once, p)
    expect(twice.match(/application\/ld\+json/g)).toHaveLength(1)
    expect(twice).toContain('\\u003cb>')
  })
})
