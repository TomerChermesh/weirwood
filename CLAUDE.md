# Weirwood - working agreement

Weirwood is an English-language React app that chronicles the world of *A Song of Ice and Fire*: houses, characters,
dragons, swords and a 12,000-year timeline. Data lives in Supabase (project `weirwood`, ref `xlmjlnfianitmvbcninw`).

These are Tomer's standards for every project. Follow them on every change.

## Stack

- React 19 + TypeScript (strict) + Vite. Tailwind CSS v4 with CSS variables for theming; Radix primitives where needed.
- Data: Supabase (Postgres). The browser holds **no key**: `@supabase/supabase-js` points at our own `/api/db` proxy
  (`server/db-proxy.ts`), which adds `SUPABASE_SECRET_KEY` server-side and allows only reads of whitelisted tables.
  Results are cached with TanStack Query.
- Animation: `motion`. Every animation must stop under `prefers-reduced-motion` (`usePrefersReducedMotion`).
- Icons: `lucide-react`. If `react-icons` is ever used, only MIT/Apache-2.0 sets (see `.cursor/rules/react-icons-licenses.mdc`).
- Tests: Vitest + Testing Library. Hosting: Cloudflare Pages (static SPA + Pages Functions in `functions/`), auto-deployed
  from `main`, served at https://weirwood.tomerchermesh.com. Headers and CSP live in `public/_headers`.
- Server code lives in `server/` and runs unchanged as Pages Functions in production and as Vite middleware in `npm run dev`.
- Only free tools and services.

## Code conventions

- Function components typed as `React.FC<Props>`, arrow functions, **named exports** only.
- Imports through the `@/` alias. No semicolons, single quotes, 2-space indent, trailing commas.
- Folders by role: `api/` (Supabase access), `components/{ui,layout,lore,heraldry,timeline,houses,characters,decor}`,
  `constants/`, `hooks/` (`use-*.ts`), `lib/` (pure, framework-free logic + `*.test.ts`), `pages/`, `types/`, `utils/`.
- Pure logic goes in `lib/` and gets unit tests. Components stay thin.
- Files that export components export only components (react-refresh rule); shared constants/helpers live in their own file.
- No `setState` inside `useEffect`; derive state instead.
- Accessibility: semantic landmarks, visible focus rings, labels on every control, `aria-live` for result counts,
  skip link, keyboard-operable everything. Colour contrast must hold in light and dark themes.
- Security: no secrets in the client and no `VITE_*` variable may hold a key (they are bundled into the browser code).
  Secrets live in Cloudflare (Variables and Secrets) and in the git-ignored `.env.local`. RLS is on for every table and
  the `anon`/`authenticated` roles have no access: only the server-side secret key can read. New tables must also be
  added to `READABLE_TABLES` in `server/db-proxy.ts`. Keep the CSP in `public/_headers` in sync when adding hosts.
  External links use `target="_blank" rel="noopener noreferrer"`. Never `dangerouslySetInnerHTML` on data.

## Brand and design

- Logo: `public/logo-*.webp` (emblem), `public/wordmark-*.webp` (wordmark). Icons and manifest are generated from the
  emblem; keep `index.html`, `site.webmanifest` and `og-image.jpg` in sync when the logo changes.
- Dark ("night") is the default theme: black stone, ivory `#D8C9AE` (`text-ivory` / `--ink`), weirwood red. The parchment
  theme is optional; the wordmark gets an ink filter there (`.wordmark`).
- Punctuation: no em dashes (—) anywhere, in UI text, data or docs; use a plain hyphen with spaces (" - ").
- Copy: plain English that says what is on the page and what to do next. No slogans, in-world riddles or quotes from the
  books/show as headings; buttons name the action ("Open the timeline"); empty states give the smallest fix. Section
  headings have no eyebrow label above them, and descriptions are not italic. Never claim numbers or facts without a source.
- Footer (`SiteFooter`): explore links, project links, sources and art credits (portraits marked AI-generated), copyright
  and the not-affiliated line. Support goes through `BuyMeACoffee` (`constants/support.ts`), in the footer and on About.
- Section dividers use `Ornament` (the weirwood between two gold rules).
- Facts with several values use `FactItems` (one per line, gold lozenge), never comma-joined strings.
- House members open on `BloodlineExplorer` (key figures, then a chart around one person, `?member=`); the full tree
  sits below in a collapsible section.
- Link previews: `functions/_middleware.ts` + `server/link-preview.ts` write page-specific title, description and
  image into the HTML (crawlers don't run JS). Cards live in `public/og/` and are built by `data-pipeline/og_cards.py`:
  rerun it after adding a portrait or arms. New routes go in `STATIC_PAGES`/`matchRoute` and `public/_routes.json`.
- Spoiler shield (`SpoilerMenu` in the header, `useSpoilerShield`, `lib/spoilers.ts`): readers pick the last book they
  finished; `events.revealed_in`, `characters.death_revealed_in` / `story_until` and `houses.story_until` decide what
  hides. Wrap new story text in `SpoilerGuard`, use `shieldedLifespan` for lifespans and `visibleEvents` + `HiddenNote`
  for event lists. Values come from `data-pipeline/spoilers.py` (curated deaths in `DEATH_REVEALED_IN`, cautious by
  year otherwise); rerun it and `supabase/seed/spoilers.sql` after data changes.
- Map (`/map`, `MapPage`, `components/map/`, `lib/world-map.ts`): Leaflet with `CRS.Simple` over static GeoJSON in
  `public/map/` (map units, [y, x] for Leaflet), styled only through `.wm-*` CSS variables so both themes apply. Built by
  `data-pipeline/map_data.py`: coasts from AWOIAF (CC BY-SA, `land.geojson` only), everything else from cadaei's map
  (CC BY-NC-SA) bent onto those coasts. Keep the two licences in separate files and credited (map page, footer, About,
  LICENSE, `public/map/ATTRIBUTION.md`). Every place must stay reachable without a pointer (Find a place). Journeys live in
  `journeys_curated.py` (book, place slug or `label:<name>`, note in our own words); run `journeys.py` and load
  `supabase/seed/journeys.sql`. A step's book drives the spoiler shield (`visibleSteps`).
- Mobile and the installed web app: keep sticky bars and the header clear of the notch with `env(safe-area-inset-*)`.
- Type: Cinzel for headings and labels (brand lettering: uppercase, `letter-spacing` 5–7px - `.brand-caps`),
  Cinzel Decorative for flourishes, EB Garamond for text.
- Every list page offers sorting/grouping (A–Z, Z–A, and a domain grouping such as region, era or house) through
  `lib/arrange.ts` + `components/ui/sections.tsx`, with a jump bar and the choice kept in the URL (`?arrange=`).
- Screen changes use the View Transitions API through `components/ui/link.tsx` (always use it, not react-router's
  `Link`); route loaders preload data so shared elements can morph. Shared elements get unique `viewTransitionName`s.
- Dragons and swords are original illustrations driven by data (`lib/dragons.ts` colours from the books,
  `lib/swords.ts` designs from the books). Never copy TV designs or product photos.

## Canon and content rules

- **The books are the source of truth** (ASOIAF, Dunk & Egg, Fire & Blood, TWOIAF, the novellas). The TV series are a
  secondary source: TV-only facts go in `tv_only_titles` / `canon = 'tv_only'` and are labelled in the UI, never merged.
- Years are integers: positive = AC, negative = BC. Uncertain dates set the `*_approx` flag and display as "c.".
- A death the books don't show is not a death: characters who vanished are `fate = 'missing'` (death_year = last seen)
  and reported deaths are `'presumed_dead'`, each with a `fate_note`. Curate them in `FATES` (`curated.py`), run
  `data-pipeline/fates.py` and load `supabase/seed/fates.sql`; the UI says "missing since" / "presumed dead".
- Summaries are written in our own words. Never paste prose from the wiki or the books.
- Character art must look like the books, not the show (check eyes, hair and build against the books). Portraits are
  AI paintings made for the project: process them with `data-pipeline/portraits.py` (face box from
  `portraits.py --detect` into `PORTRAIT_FACES` in `curated.py`; every crop puts the face at the same size and place); bump `PORTRAIT_VERSION`
  in `lib/portraits.ts` when replacing or re-cropping into `public/portraits/`; `portrait_url` stores the 384px crop. Others stay placeholders.
- House arms come from A Wiki of Ice and Fire under CC BY-SA 3.0. Any new sigil must be listed in
  `public/sigils/ATTRIBUTION.md` with artist and licence. Never add art with an unknown or non-free licence.

## Data workflow

- Schema changes: add a SQL file in `supabase/migrations/` (timestamped) and apply it with the Supabase MCP
  `apply_migration`. Then regenerate types into `src/types/database.ts` (`npm run db:types` or MCP `generate_typescript_types`).
- Content changes: edit `data-pipeline/curated.py` / `events_curated.py`, run `build.py` then `gen_seed.py`, and reload with
  `supabase/seed/load.sql`. See `data-pipeline/README.md`.
- The Google Sheet "GOT DB" mirrors the tables for browsing; Supabase is the source of truth.
- After a data change run `data-pipeline/gaps.py` to refresh `docs/DATA_GAPS.md`.

## Releases

- Every push to `main` runs CI (`.github/workflows/ci.yml`) and publishes a GitHub Release with the next patch version
  (`.github/workflows/release.yml`). Cloudflare Pages deploys `main` automatically.

## Before committing

Run the `commit-push` skill (`.cursor/skills/commit-push/SKILL.md`): typecheck, lint and tests must pass, then a short,
factual, imperative commit message with no prefixes, ticket ids or tool mentions. Run `/vulns` periodically.

## Admin site

Tomer's private admin site (admin.tomerchermesh.com, repo `TomerChermesh/admin`) tracks every app. After any task or idea
for this app, update it in the same session:

- Tasks and ideas live in Cloudflare KV (namespace `admin-state`, binding `STATE`), keys `tasks` and `ideas`. Add new
  ones, close finished tasks (`done: { at, by: 'Claude' }`, `queued: false`) and archive ideas that were built. The format
  is in the admin repo's README ("Tasks and ideas"). Leave `n` out: the site numbers new items. Keep every other item as it is.
- The app's facts and capabilities (what it runs on, what's live, what's missing) live in `public/data.js` in the admin
  repo: update them in a PR there.
