# Weirwood

An illustrated, animated chronicle of George R. R. Martin's *A Song of Ice and Fire*: twelve thousand years of history,
the great and minor houses with their arms and words, ~840 characters with book-sourced dates and families, the dragons
of House Targaryen and the Valyrian steel blades of Westeros.

> Unofficial fan project. The books are canon; anything only in the HBO series is labelled **TV only**.

**Stack:** React 19 + Vite + TypeScript, Tailwind CSS v4, `motion`, TanStack Query, Supabase (Postgres), Vitest.
Hosted on Cloudflare Pages at https://weirwood.tomerchermesh.com, with one Pages Function that proxies reads to Supabase.

## What's inside

| Page | What you get |
|---|---|
| **Timeline** | 12 ages from the Dawn Age to the War of the Five Kings, ~200 dated events. Landmarks / major / everything, search, filter by house, sticky table of ages. |
| **Houses** | 513 houses, 331 with heraldic arms. Waving banners, words, seat, liege lord, sworn houses, cadet branches, an expandable family tree and the house's events. |
| **Characters** | 837 characters: lifespans, titles (TV-only titles kept apart), parents, siblings, spouses, children, blade, dragons, book appearances, sources. |
| **Dragons / Swords** | Riders and wielders across the centuries, reforgings (Ice → Oathkeeper & Widow's Wail). |

Light "maester's ledger" theme and dark "night on the Wall" theme. All motion stops under *prefers-reduced-motion*.

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in SUPABASE_SECRET_KEY (server-side only)
npm run dev
```

Scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `preview`, `db:types` (needs the Supabase CLI).

## How data reaches the browser

The browser holds no Supabase key. `supabase-js` is pointed at `/api/db`, a read-only proxy in `server/db-proxy.ts` that
runs as a Cloudflare Pages Function in production (`functions/api/db/[[path]].ts`) and as Vite middleware in development.
It adds `SUPABASE_SECRET_KEY`, allows only `GET` on whitelisted tables and strips cookies and other headers. The public
`anon` role has no access to any table, so the database cannot be read without going through the proxy.

## Deploy

Cloudflare Pages project `weirwood`, connected to this repository: every push to `main` builds (`npm run build` → `dist`)
and deploys. Environment variables: `SUPABASE_URL` and `SUPABASE_SECRET_KEY` (Secret). Security headers and the CSP are
in `public/_headers`.

## Project structure

```
src/
  app/          Router, app shell, route error page
  api/          Supabase client + lore queries
  components/   ui/, layout/, lore/ (chips, facts, sources), heraldry/ (sigil, banner),
                timeline/, houses/ (family tree), characters/ (portrait), decor/ (weirwood, swords, dragons)
  constants/    Labels, navigation, heraldic tinctures
  hooks/        TanStack Query hooks, theme, reduced motion, document title
  lib/          Pure logic + tests: years/calendar, timeline filtering, family trees, houses, characters
  pages/        Route components
  types/        Generated Supabase types + domain types
server/         Read-only Supabase proxy (+ tests), shared by Pages Functions and the Vite dev server
functions/      Cloudflare Pages Functions entry points
supabase/
  migrations/   Schema (tables, enums, indexes, read-only RLS)
  seed/         Seed JSON for every table + load.sql
data-pipeline/  Python scripts that build the seed from the wiki crawl, the original sheet and curated lists
public/sigils/  House arms (CC BY-SA 3.0) + ATTRIBUTION.md
```

### Data model

`eras`, `regions`, `locations`, `houses` (liege lord, cadet branch, founder), `characters` (father, mother, house, sword,
`tv_only_titles`, `canon`), `marriages`, `swords` (reforged from) + `sword_wielders`, `dragons` + `dragon_riders`,
`events` (era, parent war) + `event_participants` (houses and characters, with side), `sources`.
Years are integers on the AC calendar (negative = BC).

## Credits

Facts gathered with the help of [A Wiki of Ice and Fire](https://awoiaf.westeros.org) (CC BY-SA 3.0). House arms are
fan-drawn by the wiki's heraldry artists, used under CC BY-SA 3.0 — see `public/sigils/ATTRIBUTION.md`. Character portraits
are placeholders until book-accurate art with a suitable licence is available. The weirwood, sword and dragon
illustrations are original.
