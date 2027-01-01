# Data pipeline

How Weirwood's lore gets from sources into Supabase.

```
A Wiki of Ice and Fire (infoboxes, CC BY-SA)  ─┐
Original "GOT DB" Google Sheet               ─┼─► build.py ─► work/out/*.json ─► gen_seed.py ─► supabase/seed/*.json ─► load.sql ─► Supabase
curated.py + events_curated.py (hand-written) ─┘                                       └─► public/sigils/*.svg + ATTRIBUTION.md
```

## Files

| File | What it does |
|---|---|
| `wiki.py` | Parses wiki infobox templates: dates (`{{Date|263}}`, BC/AC, "c."), links, book references. |
| `curated.py` | Sources, eras, regions, swords and their wielders, TV-only titles and canon notes. **Edit this to fix facts.** |
| `events_curated.py` | The landmark timeline events with original summaries. **Edit this to add history.** |
| `build.py` | Merges wiki pages + sheet + curated lists, de-duplicates, resolves families, houses, liege lords, battles. |
| `gen_seed.py` | Writes `supabase/seed/*.json` (foreign keys as slugs) and copies licensed sigils with attribution. |
| `map_data.py` | Builds `public/map/*.geojson`: AWOIAF coasts (`map_source/known_world_land.txt`) plus cadaei's GIS layers, bent onto those coasts through `map_source/control_points.json`. Usage: `python3 map_data.py <folder with cadaei's .shp/.shx/.dbf>`. |
| `journeys_curated.py` | Where the main characters go, book by book. **Edit this to change journeys.** |
| `journeys.py` | Checks the journeys against the map and writes `supabase/seed/journeys.json` and `journeys.sql`. |
| `preview.py` | Screenshots the built app in headless Chrome with Supabase mocked from the seed files. |

## Rebuilding

1. Put the crawl in `data-pipeline/work/raw/`: `awoiaf_pages.json`, `svg_meta.json`, `svg/*.svg`, and the sheet CSVs
   (`sheet_characters.csv`, `sheet_houses.csv`, `sheet_swords.csv`). The crawl is not committed; it was fetched from the
   wiki's public MediaWiki API (`action=query&prop=revisions|categories`) for every page in the `NNN AC births/deaths`
   categories plus houses, battles, wars, dragons and castles.
2. `pip install mwparserfromhell` then `python3 build.py && python3 gen_seed.py`.
3. Load: put each `supabase/seed/<name>.json` into a temp table `seed_files(name, body jsonb)` and run
   `supabase/seed/load.sql` (it truncates and reloads every lore table in one transaction).

## The map

cadaei's shapefiles (v2015-05-01) are bundled in the `plotnine-examples` repository under
`examples/data/lands-of-ice-and-fire`. Some of the `.shp` files there are damaged; `map_data.py` reads them through their
`.shx` index, and the continents layer is replaced by the AWOIAF coasts. After changing the map, rerun `journeys.py`
(journey steps store map positions), reload `supabase/seed/journeys.sql`, and check `/map` with `preview.py`.

## Known gaps

- ~380 characters have no recorded birth year; the wiki itself often has none.
- Gender is inferred from titles and family links; ~240 characters remain `unknown`.
- Marriages are only linked when both spouses have pages.
- House summaries and character biographies are empty — to be written in our own words.
