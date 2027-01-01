"""Turn data/out/*.json into the seed files committed to the repo (supabase/seed/*.json).

Each file is a flat array whose keys match table columns; foreign keys are given as slugs (`*_slug`)
and resolved to ids by supabase/seed/load.sql.
"""
import json
import re
import sys
from pathlib import Path

from curated import FATES, PORTRAIT_FACES

ROOT = Path(__file__).resolve().parent / 'work'
OUT = ROOT / 'out'
REPO = Path(sys.argv[1] if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent)
SEED = REPO / 'supabase' / 'seed'
SEED.mkdir(parents=True, exist_ok=True)
SIGILS = REPO / 'public' / 'sigils'
SIGILS.mkdir(parents=True, exist_ok=True)

load = lambda n: json.load(open(OUT / f'{n}.json'))  # noqa: E731
houses = load('houses')
chars = load('characters')
locations = load('locations')
swords = load('swords')
dragons = load('dragons')
events = load('events')
svg_meta = json.load(open(ROOT / 'raw' / 'svg_meta.json'))

hslug = {t: h['slug'] for t, h in houses.items()}
cslug = {t: c['slug'] for t, c in chars.items()}
lslug = {}
for loc in locations:
    lslug[loc['wiki_url'].rsplit('/', 1)[1].replace('_', ' ')] = loc['slug']


def write(name, rows):
    json.dump(rows, open(SEED / f'{name}.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    print(name, len(rows))


write('sources', load('sources'))
write('eras', load('eras'))
write('regions', load('regions'))
write('locations', [{'slug': loc['slug'], 'name': loc['name'], 'kind': loc['kind'], 'region_slug': loc['region'], 'summary': loc['summary'], 'wiki_url': loc['wiki_url']} for loc in locations])

write('houses', [{
    'slug': h['slug'], 'name': h['name'], 'words': h['words'], 'words_are_unofficial': h['words_are_unofficial'], 'sigil': h['sigil'],
    'blazon': h['blazon'], 'colors': h['colors'], 'seat': h['seat'], 'seat_location_slug': lslug.get(h['seat_location']),
    'region_slug': h['region'], 'is_great': h['is_great'], 'is_royal': h['is_royal'], 'is_extinct': h['is_extinct'],
    'religion': h['religion'], 'culture': h['culture'], 'founded': h['founded'], 'founder_slug': cslug.get(h['founder']),
    'overlord_slug': hslug.get(h['overlord']), 'cadet_of_slug': hslug.get(h['cadet_of']), 'titles': h['titles'],
    'ancestral_weapon': h['ancestral_weapon'], 'summary': h.get('summary'), 'sigil_image_url': h['sigil_image'], 'wiki_url': h['wiki_url'],
    'sources': h['sources'], 'notes': (f"Died out: {h['died_out']}" if h['died_out'] else None), 'legacy_sheet_id': h['legacy_sheet_id'],
} for h in houses.values()])

write('characters', [{
    'slug': c['slug'], 'name': c['name'], 'aliases': c['aliases'], 'gender': c['gender'], 'house_slug': hslug.get(c['house']),
    'allegiances': [houses[a]['name'] if a in houses else a for a in c['allegiances']], 'culture': c['culture'],
    'father_slug': cslug.get(c['father']), 'mother_slug': cslug.get(c['mother']),
    'is_westeros_monarch': c['is_westeros_monarch'], 'is_local_monarch': c['is_local_monarch'], 'is_lord': c['is_lord'],
    'is_bastard': c['is_bastard'], 'is_pov': c['is_pov'], 'titles': c['titles'], 'tv_only_titles': c['tv_only_titles'],
    'sword_slug': c['sword'], 'birth_year': c['birth_year'], 'birth_year_approx': c['birth_year_approx'], 'birth_place': c['birth_place'],
    'death_year': c['death_year'], 'death_year_approx': c['death_year_approx'], 'death_place': c['death_place'],
    'is_alive_in_books': None if c['slug'] in FATES else c['is_alive_in_books'],
    'fate': FATES.get(c['slug'], (None, None))[0], 'fate_note': FATES.get(c['slug'], (None, None))[1], 'summary': c.get('summary'), 'portrait_url': f"/portraits/{c['slug']}-384.webp" if c['slug'] in PORTRAIT_FACES else None, 'wiki_url': c['wiki_url'],
    'book_appearances': c['book_appearances'], 'sources': c['sources'], 'canon': c['canon'], 'notes': c['notes'],
    'legacy_sheet_id': c['legacy_sheet_id'],
} for c in chars.values()])

marriages = []
seen = set()
for t, c in chars.items():
    for s in c['spouses']:
        key = tuple(sorted((cslug[t], cslug[s])))
        if key in seen:
            continue
        seen.add(key)
        marriages.append({'character_slug': cslug[t], 'spouse_slug': cslug[s], 'spouse_name': None, 'year': None})
write('marriages', marriages)

write('swords', [{
    'slug': s['slug'], 'name': s['name'], 'is_valyrian_steel': s['is_valyrian_steel'], 'reforged_from_slug': s['reforged_from'],
    'house_slug': hslug.get(s['house']), 'summary': s['summary'], 'wiki_url': s['wiki_url'], 'sources': s['sources'],
    'canon': s['canon'], 'legacy_sheet_id': s['legacy_sheet_id'],
} for s in swords])
write('sword_wielders', [{'sword_slug': s['slug'], 'character_slug': cslug[w], 'from_year': a, 'to_year': b} for s in swords for w, a, b in s['wielders']])

write('dragons', [{
    'slug': d['slug'], 'name': d['name'] + (f" {d['epithet']}" if d['epithet'] and d['epithet'] != d['name'] and not d['epithet'].lower().startswith('the') else ''),
    'colors': d['colors'], 'hatched_year': d['hatched_year'], 'death_year': d['death_year'], 'death_place': d['death_place'],
    'summary': d.get('summary') or (f"Called {d['epithet']}." if d['epithet'] and d['epithet'] != d['name'] else None), 'wiki_url': d['wiki_url'], 'sources': d['sources'], 'canon': d['canon'],
} for d in dragons])
write('dragon_riders', [{'dragon_slug': d['slug'], 'character_slug': cslug[r], 'from_year': None, 'to_year': None} for d in dragons for r in dict.fromkeys(d['riders'])])

write('events', [{
    'slug': e['slug'], 'name': e['name'], 'kind': e['kind'], 'year': e['year'], 'end_year': e['end_year'], 'year_approx': e['year_approx'],
    'era_slug': e['era'], 'parent_slug': e['parent'], 'location': e['location'], 'summary': e['summary'], 'outcome': e['outcome'],
    'importance': e['importance'], 'wiki_url': e['wiki_url'], 'sources': e['sources'], 'canon': e['canon'],
} for e in events])
parts = []
for e in events:
    sides = e.get('sides', {})
    for h in e['houses']:
        parts.append({'event_slug': e['slug'], 'house_slug': hslug[h], 'character_slug': None, 'side': str(sides[h]) if h in sides else None, 'role': None})
    for c in e['characters']:
        parts.append({'event_slug': e['slug'], 'house_slug': None, 'character_slug': cslug[c], 'side': str(sides[c]) if c in sides else None, 'role': None})
write('event_participants', parts)

# ---- sigil artwork (CC BY-SA 3.0, from A Wiki of Ice and Fire) + attribution file
used = {}
for h in houses.values():
    f = h['sigil_file']
    if not f:
        continue
    dest = SIGILS / Path(h['sigil_image']).name
    src = ROOT / 'raw' / 'svg' / f.replace('/', '_')
    svg = src.read_text()
    # Strip scripts/handlers defensively; these are static artworks.
    svg = re.sub(r'<script[\s\S]*?</script>', '', svg, flags=re.I)
    svg = re.sub(r'\son\w+="[^"]*"', '', svg)
    dest.write_text(svg)
    used[dest.name] = {'house': h['name'], **svg_meta[f]}

lines = [
    '# Sigil artwork credits', '',
    'The coats of arms in this folder are fan-drawn SVGs from [A Wiki of Ice and Fire](https://awoiaf.westeros.org),',
    'licensed under [Creative Commons Attribution-ShareAlike 3.0](https://creativecommons.org/licenses/by-sa/3.0/).',
    'They are redistributed with scripts removed and file size optimised with SVGO; the artwork itself is unchanged. The heraldry they depict comes from',
    "George R. R. Martin's *A Song of Ice and Fire*.", '',
    '| File | House | Artist | License | Source |', '|---|---|---|---|---|',
]
for name, m in sorted(used.items()):
    author = re.sub(r'<[^>]+>', ' ', m['author']).replace('|', '/').strip() or 'Unknown'
    lines.append(f"| `{name}` | {m['house']} | {author} | {m['license']} | [file page]({m['page']}) |")
(SIGILS / 'ATTRIBUTION.md').write_text('\n'.join(lines) + '\n')
print('sigils', len(used))
