# Weirwood — working agreement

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

## Canon and content rules

- **The books are the source of truth** (ASOIAF, Dunk & Egg, Fire & Blood, TWOIAF, the novellas). The TV series are a
  secondary source: TV-only facts go in `tv_only_titles` / `canon = 'tv_only'` and are labelled in the UI, never merged.
- Years are integers: positive = AC, negative = BC. Uncertain dates set the `*_approx` flag and display as "c.".
- Summaries are written in our own words. Never paste prose from the wiki or the books.
- Character art must look like the books, not the show. Until we have art we may legally use, portraits stay placeholders.
- House arms come from A Wiki of Ice and Fire under CC BY-SA 3.0. Any new sigil must be listed in
  `public/sigils/ATTRIBUTION.md` with artist and licence. Never add art with an unknown or non-free licence.

## Data workflow

- Schema changes: add a SQL file in `supabase/migrations/` (timestamped) and apply it with the Supabase MCP
  `apply_migration`. Then regenerate types into `src/types/database.ts` (`npm run db:types` or MCP `generate_typescript_types`).
- Content changes: edit `data-pipeline/curated.py` / `events_curated.py`, run `build.py` then `gen_seed.py`, and reload with
  `supabase/seed/load.sql`. See `data-pipeline/README.md`.
- The Google Sheet "GOT DB" mirrors the tables for browsing; Supabase is the source of truth.

## Before committing

Run the `commit-push` skill (`.cursor/skills/commit-push/SKILL.md`): typecheck, lint and tests must pass, then a short,
factual, imperative commit message with no prefixes, ticket ids or tool mentions. Run `/vulns` periodically.
