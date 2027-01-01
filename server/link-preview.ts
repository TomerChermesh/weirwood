/**
 * Link previews for shared pages. Chat apps and social sites read a page's <meta> tags without running its
 * scripts, so the HTML that leaves the server must already carry the right title, description and picture.
 * This module works out those tags for a path (looking the page up in Supabase for detail pages) and writes
 * them into index.html. Runs in the Cloudflare Pages middleware (functions/_middleware.ts).
 */
import type { Env } from './db-proxy.ts'

export const SITE_URL = 'https://weirwood.tomerchermesh.com'
const SITE_NAME = 'Weirwood'
const DEFAULT_IMAGE = { url: `${SITE_URL}/og-image.jpg`, alt: 'The Weirwood logo: a pale tree with red leaves inside a ring' }
const DEFAULT_DESCRIPTION =
  'An illustrated guide to A Song of Ice and Fire, based on the books: its history, houses, people, dragons and swords.'

export interface Preview {
  title: string
  description: string
  url: string
  image: string
  imageAlt: string
  type: 'website' | 'article' | 'profile'
}

/** List and info pages: fixed text, matching each page's heading and description. */
const STATIC_PAGES: Record<string, { title: string; description: string }> = {
  '/': { title: 'Weirwood - A Chronicle of Ice and Fire', description: DEFAULT_DESCRIPTION },
  '/timeline': {
    title: 'Timeline',
    description:
      "Twelve thousand years of Westeros on one timeline, from the coming of the First Men to the War of the Five Kings. Years are counted from Aegon's Conquest.",
  },
  '/houses': { title: 'Houses', description: 'The noble houses of Westeros and beyond, with their arms, words, seats and liege lords.' },
  '/characters': {
    title: 'Characters',
    description: 'The people of the books, with their birth and death years, families, titles and the books they appear in.',
  },
  '/dragons': {
    title: 'Dragons',
    description: "The dragons of the books, from Balerion the Black Dread to Daenerys's three, drawn in the colours the books give them, with their riders.",
  },
  '/swords': {
    title: 'Swords',
    description: 'Named swords from the books, most of them Valyrian steel, with the houses that held them and everyone who wielded them.',
  },
  '/map': {
    title: 'Map',
    description:
      'A zoomable map of Westeros and Essos with the seats of the great houses and the journeys of the main characters, book by book.',
  },
  '/about': {
    title: 'About Weirwood',
    description: 'Where the facts on Weirwood come from, how dates are counted, and who made the art.',
  },
}

type Kind = 'houses' | 'characters' | 'dragons' | 'swords'
const DETAIL = /^\/(houses|characters|dragons|swords)\/([a-z0-9-]{1,120})\/?$/

/** Which page a path is: a known static page, a detail page (kind + slug), or neither. */
export const matchRoute = (pathname: string): { page: string } | { kind: Kind; slug: string } | null => {
  const path = pathname.length > 1 ? pathname.replace(/\/$/, '') : pathname
  if (STATIC_PAGES[path]) return { page: path }
  const m = DETAIL.exec(pathname)
  return m ? { kind: m[1] as Kind, slug: m[2] } : null
}

/** Shortens text to whole sentences within `max` characters, or to whole words with an ellipsis. */
export const clip = (text: string, max = 200): string => {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= max) return clean
  const sentences = clean.match(/[^.!?]+[.!?]+(\s|$)/g) ?? []
  let out = ''
  for (const s of sentences) {
    if ((out + s).trim().length > max) break
    out += s
  }
  if (out.trim()) return out.trim()
  const cut = clean.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:\s]+$/, '')}…`
}

const year = (y: number, approx: boolean): string => `${approx ? 'c. ' : ''}${y >= 0 ? `${y} AC` : `${-y} BC`}`

interface Row {
  name: string
  summary?: string | null
  words?: string | null
  seat?: string | null
  sigil_image_url?: string | null
  titles?: string[] | null
  portrait_url?: string | null
  birth_year?: number | null
  birth_year_approx?: boolean | null
  death_year?: number | null
  death_year_approx?: boolean | null
  colors?: string | null
  is_valyrian_steel?: boolean | null
  fate?: string | null
}

const COLUMNS: Record<Kind, string> = {
  houses: 'name,summary,words,seat,sigil_image_url',
  characters: 'name,summary,titles,portrait_url,birth_year,birth_year_approx,death_year,death_year_approx,fate',
  dragons: 'name,summary,colors',
  swords: 'name,summary,is_valyrian_steel',
}

/** Builds the preview for one detail page from its database row. */
export const detailPreview = (kind: Kind, slug: string, row: Row): Preview => {
  const url = `${SITE_URL}/${kind}/${slug}`
  const title = `${row.name} · ${SITE_NAME}`
  if (kind === 'houses') {
    const lead = [row.words ? `“${row.words}”` : null, row.seat ? `Seat: ${row.seat}.` : null].filter(Boolean).join(' ')
    const description = clip([lead, row.summary].filter(Boolean).join(' ')) || `${row.name}, a noble house of Westeros.`
    return row.sigil_image_url
      ? { title, description, url, type: 'article', image: `${SITE_URL}/og/houses/${slug}.jpg`, imageAlt: `The arms of ${row.name}` }
      : { title, description, url, type: 'article', image: DEFAULT_IMAGE.url, imageAlt: DEFAULT_IMAGE.alt }
  }
  if (kind === 'characters') {
    const born = row.birth_year ?? null
    const died = row.death_year ?? null
    const bornText = born === null ? null : `Born ${year(born, !!row.birth_year_approx)}.`
    const dates =
      born === null && died === null
        ? null
        : died === null
          ? bornText
          : row.fate === 'missing'
            ? [bornText, `Missing since ${year(died, !!row.death_year_approx)}.`].filter(Boolean).join(' ')
            : `${born === null ? '?' : year(born, !!row.birth_year_approx)} - ${year(died, !!row.death_year_approx)}${row.fate === 'presumed_dead' ? ' (presumed dead)' : ''}.`
    const description =
      clip([dates, row.summary ?? (row.titles?.length ? `${row.titles[0]}.` : null)].filter(Boolean).join(' ')) ||
      `${row.name}, a character in A Song of Ice and Fire.`
    return row.portrait_url
      ? { title, description, url, type: 'profile', image: `${SITE_URL}/og/characters/${slug}.jpg`, imageAlt: `A portrait of ${row.name}, AI-generated for Weirwood` }
      : { title, description, url, type: 'profile', image: DEFAULT_IMAGE.url, imageAlt: DEFAULT_IMAGE.alt }
  }
  if (kind === 'dragons') {
    const description = clip(row.summary ?? (row.colors ? `${row.name}, a dragon of ${row.colors}.` : `${row.name}, a dragon of House Targaryen.`))
    return { title, description, url, type: 'article', image: DEFAULT_IMAGE.url, imageAlt: DEFAULT_IMAGE.alt }
  }
  const description = clip(row.summary ?? `${row.name}, ${row.is_valyrian_steel ? 'a sword of Valyrian steel' : 'a named sword'}.`)
  return { title, description, url, type: 'article', image: DEFAULT_IMAGE.url, imageAlt: DEFAULT_IMAGE.alt }
}

const staticPreview = (page: string): Preview => {
  const p = STATIC_PAGES[page]
  return {
    title: page === '/' ? p.title : `${p.title} · ${SITE_NAME}`,
    description: p.description,
    url: `${SITE_URL}${page === '/' ? '/' : page}`,
    image: DEFAULT_IMAGE.url,
    imageAlt: DEFAULT_IMAGE.alt,
    type: 'website',
  }
}

/** The preview for a path, or null when the path is not a page we describe (unknown routes keep the defaults). */
export const previewFor = async (pathname: string, env: Env, fetcher: typeof fetch = fetch): Promise<Preview | null> => {
  const route = matchRoute(pathname)
  if (!route) return null
  if ('page' in route) return staticPreview(route.page)
  if (!env.SUPABASE_URL || !env.SUPABASE_SECRET_KEY) return null
  const url = `${env.SUPABASE_URL.replace(/\/$/, '')}/rest/v1/${route.kind}?select=${COLUMNS[route.kind]}&slug=eq.${route.slug}&limit=1`
  try {
    const res = await fetcher(url, { headers: { apikey: env.SUPABASE_SECRET_KEY, authorization: `Bearer ${env.SUPABASE_SECRET_KEY}`, accept: 'application/json' } })
    if (!res.ok) return null
    const rows = (await res.json()) as Row[]
    return rows[0] ? detailPreview(route.kind, route.slug, rows[0]) : null
  } catch {
    return null
  }
}

const SECTION_NAMES: Record<string, string> = {
  timeline: 'Timeline',
  houses: 'Houses',
  characters: 'Characters',
  dragons: 'Dragons',
  swords: 'Swords',
  about: 'About',
}

/** schema.org data for search engines: the site itself on the home page, a breadcrumb trail everywhere else. */
export const structuredData = (p: Preview): Record<string, unknown> => {
  const parts = new URL(p.url).pathname.split('/').filter(Boolean)
  if (parts.length === 0) {
    return { '@context': 'https://schema.org', '@type': 'WebSite', name: SITE_NAME, url: `${SITE_URL}/`, description: p.description, inLanguage: 'en' }
  }
  const crumbs = [
    { name: SITE_NAME, item: `${SITE_URL}/` },
    { name: SECTION_NAMES[parts[0]] ?? parts[0], item: `${SITE_URL}/${parts[0]}` },
    ...(parts[1] ? [{ name: p.title.replace(` · ${SITE_NAME}`, ''), item: p.url }] : []),
  ]
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })),
  }
}

/** JSON for a <script> tag: `<` is escaped so data can't close the tag. */
const scriptJson = (data: unknown): string => JSON.stringify(data).replace(/</g, '\\u003c')

const escape = (s: string): string => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Replaces the page's title, description, canonical link and Open Graph / Twitter tags with the preview's. */
export const injectPreview = (html: string, p: Preview): string => {
  const set = (doc: string, attr: 'name' | 'property', key: string, value: string): string => {
    const tag = `<meta ${attr}="${key}" content="${escape(value)}" />`
    const re = new RegExp(`<meta ${attr}="${key.replace(/[:.]/g, '\\$&')}" content="[^"]*"\\s*/?>`)
    return re.test(doc) ? doc.replace(re, tag) : doc.replace('</head>', `    ${tag}\n  </head>`)
  }
  let out = html.replace(/<title>[^<]*<\/title>/, `<title>${escape(p.title)}</title>`)
  out = out.replace(/<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${escape(p.url)}" />`)
  const tags: [attr: 'name' | 'property', key: string, value: string][] = [
    ['name', 'description', p.description],
    ['property', 'og:type', p.type],
    ['property', 'og:title', p.title],
    ['property', 'og:description', p.description],
    ['property', 'og:url', p.url],
    ['property', 'og:image', p.image],
    ['property', 'og:image:alt', p.imageAlt],
    ['name', 'twitter:title', p.title],
    ['name', 'twitter:description', p.description],
    ['name', 'twitter:image', p.image],
    ['name', 'twitter:image:alt', p.imageAlt],
  ]
  for (const [attr, key, value] of tags) out = set(out, attr, key, value)
  const ld = `<script type="application/ld+json" id="structured-data">${scriptJson(structuredData(p))}</script>`
  out = /<script type="application\/ld\+json" id="structured-data">[^<]*<\/script>/.test(out)
    ? out.replace(/<script type="application\/ld\+json" id="structured-data">[^<]*<\/script>/, () => ld)
    : out.replace('</head>', () => `    ${ld}\n  </head>`)
  return out
}
