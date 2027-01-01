<p align="center">
  <img src="docs/banner.jpg" alt="Weirwood - a pale weirwood tree with blood-red leaves inside a ring, above the Weirwood wordmark" width="100%">
</p>

<p align="center">
  <a href="https://weirwood.tomerchermesh.com"><b>weirwood.tomerchermesh.com</b></a>
  ·
  <img src="https://img.shields.io/badge/React-19-d8c9ae?style=flat-square&labelColor=0e0d0c" alt="React 19">
  <img src="https://img.shields.io/badge/TypeScript-strict-d8c9ae?style=flat-square&labelColor=0e0d0c" alt="TypeScript strict">
  <img src="https://img.shields.io/badge/Supabase-Postgres-d8c9ae?style=flat-square&labelColor=0e0d0c" alt="Supabase">
  <img src="https://img.shields.io/badge/Cloudflare-Pages-d8c9ae?style=flat-square&labelColor=0e0d0c" alt="Cloudflare Pages">
</p>

**Weirwood** is an illustrated guide to George R. R. Martin's *A Song of Ice and Fire*, based on the books. It puts twelve
thousand years of Westeros on one timeline, from the Dawn Age to the War of the Five Kings, and lets you look up the houses,
people, dragons and swords behind it.

> Unofficial fan project. **The books are canon.** Anything that exists only in the HBO series is kept apart and labelled *TV only*.

<p align="center">
  <img src="docs/screenshots/home.jpg" alt="Home page: the Weirwood emblem and wordmark on black" width="100%">
</p>

## What's inside

| | |
|---|---|
| **Timeline** - twelve ages, from the First Men to the War of the Five Kings, with 205 dated events. Landmarks, major or everything; search; filter by house; a sticky table of ages. | <img src="docs/screenshots/timeline.jpg" alt="Timeline page"> |
| **Houses** - 513 houses, 351 with their coat of arms. Featured, A–Z, Z–A or grouped by region. Each house has its words, seat, liege lord, sworn houses, cadet branches, an expandable family tree and its events. | <img src="docs/screenshots/houses-by-region.jpg" alt="Houses grouped by region"> |
| **A house** - a hanging banner that sways, the house's story, and its members as a family tree. | <img src="docs/screenshots/house.jpg" alt="House Targaryen"> |
| **Characters** - 839 people with book-sourced dates, titles (TV-only titles kept apart), parents, siblings, spouses, children, blades, dragons and the books they appear in. Arrange by name, by era or by house. | <img src="docs/screenshots/character.jpg" alt="Rhaenyra Targaryen"> |
| **Map** - a zoomable map of Westeros and Essos with 236 places, rivers, roads and forests. Pick a place to see which houses are seated there, or follow the journeys of 13 main characters book by book; the spoiler shield hides stops from books you have not read. | <img src="docs/screenshots/map.jpg" alt="Map with Tyrion Lannister's journey"> |
| **Dragons** - 32 dragons, each drawn in the colours the books give it, with riders across the centuries. | <img src="docs/screenshots/dragons.jpg" alt="Dragons page"> |
| **Swords** - Valyrian steel and storied blades, each drawn from its book description, with wielders and reforgings (Ice → Oathkeeper & Widow's Wail). | <img src="docs/screenshots/swords.jpg" alt="Swords page"> |

**Motion everywhere, but never in the way.** Screens slide in the direction you travel; sigils, portraits, names,
dragons and swords morph from a list into their page; banners sway; leaves fall past the weirwood. Pages load their data
before the screen changes, so nothing pops in. All of it stops for visitors who prefer reduced motion.

**Night and parchment.** The brand's own black-and-ivory is the default; a parchment theme is one click away. Works on phones,
installs to the home screen, and shares with a proper preview card.

<p align="center">
  <img src="docs/screenshots/light-theme.jpg" alt="House Stark in the parchment theme" width="66%">
  <img src="docs/screenshots/mobile.jpg" alt="Weirwood on a phone" width="24%">
</p>

## Stack

| Layer | Choice |
|---|---|
| App | React 19, TypeScript (strict), Vite, React Router (data router with loaders), TanStack Query |
| Design | Tailwind CSS v4, Cinzel / Cinzel Decorative / EB Garamond, `motion`, View Transitions API, `lucide-react` |
| Data | Supabase (Postgres) - 13 tables, RLS on, no public access |
| Server | One Cloudflare Pages Function: a read-only proxy that holds the Supabase secret key |
| Hosting | Cloudflare Pages at `weirwood.tomerchermesh.com`, deployed from `main` |
| Quality | Vitest + Testing Library, ESLint, CI on every push, a GitHub release on every push to `main` |

## How data reaches the browser

The browser holds **no Supabase key**. `supabase-js` is pointed at `/api/db`, a read-only proxy
(`server/db-proxy.ts`) that runs as a Cloudflare Pages Function in production and as Vite middleware in development.
It adds `SUPABASE_SECRET_KEY`, allows only `GET` on whitelisted tables, and strips cookies and other headers.
The public `anon` role has no access to any table, so the database cannot be read except through the proxy.

## Getting started

```bash
npm install
cp .env.example .env.local   # SUPABASE_URL and SUPABASE_SECRET_KEY (server-side only, never VITE_*)
npm run dev
```

Scripts: `dev`, `build`, `typecheck`, `lint`, `test`, `preview`, `db:types`.

## Project structure

```
src/
  app/          Router, loaders (preload data before navigating), query client, error page
  api/          Supabase client (via the proxy), lore queries, query options
  components/   ui/ (buttons, links with view transitions, sections), layout/, lore/, heraldry/ (sigil, banner),
                timeline/, houses/ (family tree), characters/ (portrait), decor/ (emblem, dragons, swords)
  constants/    Labels, navigation, heraldic tinctures
  hooks/        TanStack Query hooks, theme, reduced motion, document title
  lib/          Pure logic + tests: calendar, timeline, families, arranging & sections, dragons' colours, sword designs
  pages/        Route components
  types/        Generated Supabase types + domain types
server/         The read-only Supabase proxy (+ tests)
functions/      Cloudflare Pages Functions entry point
supabase/       migrations/ (schema, locked-down access) and seed/ (JSON for every table + load.sql)
data-pipeline/  Python that builds the seed from the wiki, the original sheet and the curated lists; gaps report
public/         Icons, manifest, logo and wordmark, sigils/ (CC BY-SA arms + ATTRIBUTION.md), security headers
docs/           Banner, screenshots, DATA_GAPS.md
```

### Data model

`eras`, `regions`, `locations`, `houses` (liege lord, cadet branch, founder), `characters` (father, mother, house, sword,
`tv_only_titles`, `canon`), `marriages`, `swords` (reforged from) + `sword_wielders`, `dragons` + `dragon_riders`,
`events` (era, parent war) + `event_participants` (houses and characters, with side), `journey_steps` (character, book,
place and map position), `sources`. Map geometry is static GeoJSON in `public/map/`.
Years are integers on the AC calendar (negative = BC). What is still missing is listed in [docs/DATA_GAPS.md](docs/DATA_GAPS.md).

## Credits

- **Facts** were gathered with the help of [A Wiki of Ice and Fire](https://awoiaf.westeros.org) (CC BY-SA 3.0). Every
  record links back to its wiki page. Summaries are written for Weirwood.
- **House arms** are fan-drawn SVGs by the wiki's heraldry artists, used under CC BY-SA 3.0 - 
  see [public/sigils/ATTRIBUTION.md](public/sigils/ATTRIBUTION.md).
- **Map**: coasts from the Known World map by Abjiklam on A Wiki of Ice and Fire (CC BY-SA 3.0); places, rivers, roads and
  regions from the speculative world map by cadaei, theMountainGoat and Tear (CC BY-NC-SA 3.0), bent to fit those coasts -
  see [public/map/ATTRIBUTION.md](public/map/ATTRIBUTION.md). Drawn with [Leaflet](https://leafletjs.com) (BSD-2-Clause).
- **Fonts**: Cinzel, Cinzel Decorative and EB Garamond (SIL Open Font License).
- **Character portraits** are AI-generated for Weirwood, from the books' descriptions, and belong to the project. Characters without one show a placeholder.
- The Weirwood logo, wordmark and the dragon and sword illustrations belong to the project.

*A Song of Ice and Fire* and everything in it belong to George R. R. Martin. Game of Thrones and House of the Dragon are
trademarks of Home Box Office, Inc. Weirwood is not affiliated with either.

## License

Copyright © 2026 Tomer Chermesh. All rights reserved, except third-party material, which keeps its own licence - 
see [LICENSE](LICENSE).
