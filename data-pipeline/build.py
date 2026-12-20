"""Build Weirwood's tables from the wiki crawl, the original Google Sheet and the curated lists.

Output: data/out/<table>.json, rows keyed by slug with foreign keys expressed as slugs.
"""
import csv
import json
import re
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from curated import CURATED_ALIASES, DRAGON_COLOURS, DRAGON_SUMMARIES, ERAS, EXTRA_CHARACTERS, EXTRA_DRAGON_RIDERS, EXTRA_DRAGONS, NOTES, REGIONS, SHEET_NAME_FIX, SOURCES, SWORDS, TV_ONLY_CHARACTERS, TV_ONLY_TITLES  # noqa: E402
from events_curated import EVENTS  # noqa: E402
from summaries import CHARACTERS as CHARACTER_SUMMARIES, HOUSES as HOUSE_SUMMARIES  # noqa: E402
from wiki import books, links, page_name, parse_infobox, parse_year, refs, slugify, split_lines, strip_markup  # noqa: E402

ROOT = Path(__file__).resolve().parent / 'work'
RAW = ROOT / 'raw'
OUT = ROOT / 'out'
OUT.mkdir(exist_ok=True)
WIKI = 'https://awoiaf.westeros.org/index.php/'

pages = json.load(open(RAW / 'awoiaf_pages.json'))
svg_meta = json.load(open(RAW / 'svg_meta.json'))

# Redirect aliases → canonical page title
alias = {}
for title, p in pages.items():
    alias[title] = title
    if p.get('from'):
        alias[p['from']] = title


def canon(t):
    if not t:
        return None
    t = CURATED_ALIASES.get(t, t)
    t = t.replace('_', ' ').strip()
    t = t[0].upper() + t[1:]
    return alias.get(t, t if t in pages else None)


def wiki_url(title):
    return WIKI + title.replace(' ', '_')


parsed = {}
for title, p in pages.items():
    kind, params = parse_infobox(p['infobox'])
    parsed[title] = (kind or '', params, p)

# ---------------------------------------------------------------- regions
REGION_BY_WIKI = {
    'North': 'the-north', 'Iron Islands': 'the-iron-islands', 'Riverlands': 'the-riverlands', 'Vale of Arryn': 'the-vale',
    'Vale': 'the-vale', 'Westerlands': 'the-westerlands', 'Reach': 'the-reach', 'Stormlands': 'the-stormlands', 'Dorne': 'dorne',
    'Crownlands': 'the-crownlands', 'Beyond the Wall': 'beyond-the-wall', 'Essos': 'essos', 'Valyria': 'valyria',
    'Sothoryos': 'sothoryos', 'Free Cities': 'essos', 'Lys': 'essos', 'Myr': 'essos', 'Tyrosh': 'essos', 'Braavos': 'essos',
    'Pentos': 'essos', 'Volantis': 'essos', 'Lorath': 'essos', 'Norvos': 'essos', 'Qohor': 'essos', 'Stepstones': 'essos',
    'Summer Isles': 'sothoryos', 'Gift': 'the-north', 'Neck': 'the-north', 'Dragonstone': 'the-crownlands',
}
SHEET_REGION = {
    'The North': 'the-north', 'The Westerlands': 'the-westerlands', 'The Reach': 'the-reach', 'The Stormlands': 'the-stormlands',
    'Dorne': 'dorne', 'Iron Islands': 'the-iron-islands', 'The Crownlands': 'the-crownlands', 'The Riverlands': 'the-riverlands',
    'The Vale': 'the-vale',
}
regions = [
    {'slug': s, 'name': n, 'capital': c, 'summary': summ, 'sort': i} for i, (s, n, c, summ) in enumerate(REGIONS)
]


def region_of(raw):
    for t in links(raw):
        t = re.sub(r'^the ', '', t, flags=re.I)
        if t in REGION_BY_WIKI:
            return REGION_BY_WIKI[t]
    txt = strip_markup(raw)
    for k, v in REGION_BY_WIKI.items():
        if re.search(r'\b' + re.escape(k) + r'\b', txt):
            return v
    return None


# ---------------------------------------------------------------- locations (castles/cities)
locations = {}
for title, (kind, params, p) in parsed.items():
    if 'settlement' not in kind:
        continue
    st = strip_markup(params.get('settlement_type', '')).lower()
    lk = 'castle' if 'castle' in st or 'castle' in ' '.join(p['cats']).lower() else 'city' if 'city' in st else 'town' if 'town' in st or 'village' in st else 'ruin' if 'ruin' in st else 'other'
    locations[title] = {
        'slug': slugify(title), 'name': page_name(title), 'kind': lk,
        'region': region_of(params.get('location', '') + ' ' + params.get('region', '')),
        'summary': None, 'wiki_url': wiki_url(title),
    }
for title, p in pages.items():
    if title not in locations and 'Castles' in p['kinds']:
        locations[title] = {'slug': slugify(title), 'name': page_name(title), 'kind': 'castle', 'region': None, 'summary': None, 'wiki_url': wiki_url(title)}

# ---------------------------------------------------------------- heraldry colours
TINCT = {
    'black': '#1d1a18', 'white': '#ece8de', 'ice-white': '#eef1f2', 'silver': '#c9ccce', 'grey': '#8d8f8e', 'gray': '#8d8f8e',
    'gold': '#c9a13b', 'yellow': '#d9b33c', 'red': '#a3241d', 'crimson': '#8f1d22', 'scarlet': '#b52a1e', 'blue': '#2c4f86',
    'sky-blue': '#6f9fcf', 'light blue': '#6f9fcf', 'dark blue': '#1f355e', 'green': '#2f6b3a', 'dark green': '#1f4a29',
    'grey-green': '#6c7a63', 'sea green': '#3f8c7c', 'sea-green': '#3f8c7c', 'purple': '#5d3473', 'violet': '#6a4a8c',
    'orange': '#c96a22', 'brown': '#6e4a2b', 'pink': '#d48a9a', 'bronze': '#9a6b35', 'copper': '#a65c32', 'russet': '#8a4b2a',
    'maroon': '#6b1f24', 'tawny': '#b07a3a', 'blood-red': '#8a1612', 'ochre': '#b8863b', 'azure': '#2c4f86', 'sable': '#1d1a18',
    'argent': '#d9dbdc', 'or': '#c9a13b', 'gules': '#a3241d', 'vert': '#2f6b3a', 'purpure': '#5d3473', 'indigo': '#2e2a5e',
    'turquoise': '#3a9a99', 'cream': '#efe4c6', 'golden': '#c9a13b', 'silver-grey': '#a9adae', 'silvery': '#c9ccce', 'blood red': '#8a1612', 'mud red': '#7a3b2a', 'white-and-grey': '#d9dbdc', 'teal': '#2f7a78', 'lavender': '#9a86b8', 'olive': '#6b6b2f',
    'cerulean': '#3d7ab8', 'emerald': '#2d7a4f', 'mauve': '#9b7092', 'beige': '#d8c8a8', 'scarlet-red': '#b52a1e',
}
TINCT_KEYS = sorted(TINCT, key=len, reverse=True)


def colours_from(coat, cats):
    """Field first, then the remaining tinctures in order of appearance.

    Heraldic descriptions put the field last: "a grey direwolf on an ice-white field", "gold on crimson".
    """
    text = strip_markup(coat).lower().split('\n')[0]
    alt = '|'.join(re.escape(k) for k in TINCT_KEYS)
    found = []
    m = (re.search(r'\bon an? (' + alt + r')\b[^,.;]*?\bfield', text)
         or re.search(r'\bon a field of (' + alt + r')\b', text)
         or re.search(r'\b(?:on|upon) (?:an? )?(' + alt + r')\b(?![\w-])', text)
         or re.search(r'(' + alt + r') field', text))
    if m:
        found.append(TINCT[m.group(1)])
    for mm in re.finditer(r'\b(' + alt + r')\b(?![\w-])', text):
        c = TINCT[mm.group(1)]
        if c not in found:
            found.append(c)
    for cat in cats:
        mm = re.match(r'(.+) in heraldry$', cat)
        if mm and mm.group(1).lower() in TINCT and TINCT[mm.group(1).lower()] not in found:
            found.append(TINCT[mm.group(1).lower()])
    return found[:3]


# ---------------------------------------------------------------- houses
sheet_houses = list(csv.DictReader(open(RAW / 'sheet_houses.csv')))
sheet_house_by_title = {}
for r in sheet_houses:
    t = canon('House ' + r['name'].replace(' (Red)', '')) or canon('House ' + r['name'])
    if t:
        sheet_house_by_title[t] = r

GREAT = {'House Stark', 'House Lannister', 'House Baratheon', 'House Tyrell', 'House Martell', 'House Greyjoy', 'House Arryn',
         'House Tully', 'House Targaryen', "House Baratheon of King's Landing", 'House Baratheon of Dragonstone'}
RELIGION_BY_REGION = {'the-north': 'Old gods of the forest', 'the-iron-islands': 'Drowned God', 'beyond-the-wall': 'Old gods of the forest'}

houses = {}
for title, (kind, params, p) in parsed.items():
    if kind != 'noble house':
        continue
    name = strip_markup(params.get('house_name', '')) or title
    image = re.search(r'([^\[\]|:=\n]+\.svg)', params.get('image', ''))
    img_file = image.group(1).strip().replace('_', ' ') if image else None
    if img_file and img_file not in svg_meta:
        img_file = None
    if img_file and 'nonfree' in svg_meta[img_file]['license']:
        img_file = None
    words_raw = params.get('words', '')
    sheet = sheet_house_by_title.get(title)
    region = ('the-crownlands' if title == 'House Targaryen' else None) or region_of(params.get('region', '')) or (SHEET_REGION.get(sheet['region']) if sheet else None)
    seat_links = [canon(t) for t in links(params.get('seat', ''))]
    seat_link = next((t for t in seat_links if t and t in locations), None)
    died = strip_markup(params.get('died_out', ''))
    houses[title] = {
        'slug': slugify(re.sub(r'^House ', '', title)),
        'name': title,
        'full_name': name,
        'words': strip_markup(words_raw).strip('"“” ') or (sheet['motto'] if sheet and sheet['motto'] != 'NULL' else None),
        'words_are_unofficial': bool(re.search(r'unofficial|\(motto\)|motto', words_raw, re.I)),
        'sigil': (strip_markup(params.get('coat_of_arms', '')).split('\n')[0].strip() or (sheet['sigil'] if sheet else None)),
        'blazon': (lambda m: m.group(1) if m else None)(re.search(r'\(([^()]*(?:argent|or|gules|azure|sable|vert|purpure)[^()]*)\)', strip_markup(params.get('coat_of_arms', '')), re.I)),
        'colors': colours_from(params.get('coat_of_arms', ''), [c for c in p['cats']] + []),
        'seat': ', '.join(split_lines(params.get('seat', ''))) or (sheet['seat'] if sheet else None),
        'seat_location': seat_link,
        'region': region,
        'is_great': title in GREAT or (sheet is not None and sheet['is_great'] == 'TRUE'),
        'is_royal': 'Royal houses' in p['cats'],
        'is_extinct': bool(died) or 'Extinct houses' in p['cats'],
        'religion': (sheet['religion'] if sheet and sheet.get('religion') not in (None, '', 'NULL') else RELIGION_BY_REGION.get(region, 'Faith of the Seven' if region not in ('essos', 'valyria', 'sothoryos', None) else None)),
        'culture': None,
        'founded': strip_markup(params.get('founded', '') or params.get('founded_in', '')) or None,
        'founder': next((canon(t) for t in links(params.get('founder', '')) if canon(t)), None),
        'overlord': next((canon(t) for t in links(params.get('overlord', '')) if canon(t) and canon(t).startswith('House ')), None),
        'cadets': [canon(t) for t in links(params.get('cadet_branch', '')) if canon(t)],
        'titles': split_lines(params.get('title', ''))[:8],
        'ancestral_weapon': ', '.join(split_lines(params.get('ancestral_weapon', ''))) or None,
        'died_out': died or None,
        'sigil_file': img_file,
        'wiki_url': wiki_url(title),
        'sources': sorted(set(refs(p['infobox'])))[:12],
        'legacy_sheet_id': int(sheet['id']) if sheet else None,
        'summary': HOUSE_SUMMARIES.get(title),
    }

# sheet houses with no wiki page
for r in sheet_houses:
    t = canon('House ' + r['name'].replace(' (Red)', '')) or canon('House ' + r['name'])
    if t in houses:
        continue
    title = 'House ' + r['name']
    houses[title] = {
        'slug': slugify(r['name']), 'name': title, 'full_name': title, 'words': None if r['motto'] == 'NULL' else r['motto'],
        'words_are_unofficial': False, 'sigil': r['sigil'], 'blazon': None, 'colors': colours_from(r['sigil'], []), 'seat': r['seat'],
        'seat_location': None, 'region': SHEET_REGION.get(r['region']), 'is_great': r['is_great'] == 'TRUE', 'is_royal': False,
        'is_extinct': False, 'religion': r['religion'], 'culture': None, 'founded': None, 'founder': None, 'overlord': None,
        'cadets': [], 'titles': [], 'ancestral_weapon': None, 'died_out': None, 'sigil_file': None, 'wiki_url': None, 'sources': [],
        'legacy_sheet_id': int(r['id']), 'summary': None,
    }

cadet_of = {}
for t, h in houses.items():
    for c in h['cadets']:
        if c in houses and c != t:
            cadet_of[c] = t
for t, h in houses.items():
    h['cadet_of'] = cadet_of.get(t)
    if h['overlord'] not in houses or h['overlord'] == t:
        h['overlord'] = None

# ensure unique slugs
seen = Counter()
for h in houses.values():
    seen[h['slug']] += 1
    if seen[h['slug']] > 1:
        h['slug'] = f"{h['slug']}-{seen[h['slug']]}"

# ---------------------------------------------------------------- characters
TITLE_MALE = re.compile(r'\b(Ser|Lord|King|Prince|Maester|Septon|Brother|Khal|Archmaester|Grand Maester|Magister|Lord Commander|Sir)\b')
TITLE_FEMALE = re.compile(r'\b(Lady|Queen|Princess|Septa|Mother|Khaleesi|Maid|Silent Sister|Wife)\b')

sheet_chars = list(csv.DictReader(open(RAW / 'sheet_characters.csv')))


def sheet_title(name):
    n = SHEET_NAME_FIX.get(name, name)
    return canon(n)


sheet_by_title = defaultdict(list)
unmatched_sheet = []
for r in sheet_chars:
    t = sheet_title(r['name'])
    if t:
        sheet_by_title[t].append(r)
    else:
        unmatched_sheet.append(r)

chars = {}
for title, (kind, params, p) in parsed.items():
    if kind not in ('infobox character', 'infobox monarch'):
        continue
    if not ('character' in p['kinds'] or 'extra' in p['kinds'] or 'POV characters' in p['kinds'] or 'Kingsguard' in p['kinds']
            or 'Hands of the King' in p['kinds'] or "Lords Commander of the Night's Watch" in p['kinds'] or 'Grand Maesters' in p['kinds']
            or title in sheet_by_title):
        continue
    g = lambda k: params.get(k, '') or params.get(k.lower(), '')  # noqa: E731
    by, by_approx = parse_year(g('Date_of_Birth') or params.get('dateofbirth', ''))
    dy, dy_approx = parse_year(g('Date_of_Death') or params.get('dateofdeath', ''))
    # Year categories as a fallback (the wiki files characters under "263 AC births").
    for c in p['cats']:
        m = re.match(r'(\d+) (AC|BC) (births|deaths)$', c)
        if m:
            y = int(m.group(1)) * (-1 if m.group(2) == 'BC' else 1)
            if m.group(3) == 'births' and by is None:
                by = y
            if m.group(3) == 'deaths' and dy is None:
                dy = y
    alleg_links = [canon(t) for t in links(g('Allegiance') or params.get('allegiance', '') or params.get('royalhouse', ''))]
    house = next((t for t in alleg_links if t and t in houses), None)
    if not house:
        last = strip_markup(params.get('lastname', ''))
        if last and canon('House ' + last) in houses:
            house = canon('House ' + last)
    titles = split_lines(g('Title') + '\n' + params.get('othertitles', ''))
    honor = strip_markup(params.get('title', ''))
    text_for_gender = honor + ' ' + ' '.join(titles[:3])
    gender = 'male' if TITLE_MALE.search(text_for_gender) else 'female' if TITLE_FEMALE.search(text_for_gender) else 'unknown'
    spouse_raw = g('Spouse')
    aliases = split_lines(g('Alias'))
    cats = p['cats']
    chars[title] = {
        'slug': slugify(title),
        'name': page_name(title) if not re.search(r'\((son|daughter) of', title) else title,
        'aliases': [a for a in aliases if len(a) < 80][:10],
        'gender': gender,
        'house': house,
        'allegiances': [t for t in alleg_links if t][:8],
        'culture': ', '.join(split_lines(g('Culture'))) or None,
        'father': next((canon(t) for t in links(g('Father')) if canon(t)), None),
        'mother': next((canon(t) for t in links(g('Mother')) if canon(t)), None),
        'father_text': strip_markup(g('Father')) or None,
        'mother_text': strip_markup(g('Mother')) or None,
        'spouses': [canon(t) for t in links(spouse_raw) if canon(t)],
        'spouse_texts': split_lines(spouse_raw),
        'is_westeros_monarch': kind == 'infobox monarch' and bool(re.search(r'Andals|Seven Kingdoms|Iron Throne', ' '.join(titles) + params.get('othertitles', ''))),
        'is_local_monarch': bool(re.search(r'\bKing (in|of)\b(?!.*Andals)', ' '.join(titles))) and kind != 'infobox monarch',
        'is_lord': bool(re.search(r'\bLord of\b|\bLady of\b|\bPrince of Dorne\b', ' '.join(titles))),
        'is_bastard': 'Bastards' in ' '.join(cats) or bool(re.search(r'\b(Snow|Sand|Rivers|Hill|Pyke|Stone|Flowers|Storm|Waters)$', page_name(title))),
        'is_pov': 'POV characters' in cats,
        'titles': [t for t in titles if len(t) < 120][:12],
        'tv_only_titles': [],
        'birth_year': by, 'birth_year_approx': by_approx,
        'birth_place': ', '.join(split_lines(g('Place_of_Birth'))) or None,
        'death_year': dy, 'death_year_approx': dy_approx,
        'death_place': ', '.join(split_lines(g('Place_of_Death') or params.get('placeofdeath', ''))) or None,
        'is_alive_in_books': None if dy else (False if 'deaths' in ' '.join(cats).lower() else None),
        'book_appearances': books(g('Books')),
        'tv_series': bool(strip_markup(params.get('tv_series', ''))),
        'sources': sorted(set(refs(p['infobox'])))[:20],
        'wiki_url': wiki_url(title),
        'canon': 'books',
        'summary': CHARACTER_SUMMARIES.get(title),
        'notes': NOTES.get(title),
        'legacy_sheet_id': None,
        'sword': None,
    }

# merge the sheet: legacy ids, gender, monarch flags, bastard flag, tv-only titles
for t, rows in sheet_by_title.items():
    c = chars.get(t)
    if not c:
        continue
    r = rows[0]
    c['legacy_sheet_id'] = int(r['id'])
    if c['gender'] == 'unknown' and r['gender'] in ('Male', 'Female'):
        c['gender'] = r['gender'].lower()
    c['is_westeros_monarch'] = c['is_westeros_monarch'] or r['is_westeros_monarch'] == 'TRUE'
    c['is_bastard'] = c['is_bastard'] or r['is_bastard'] == 'TRUE'
    c['is_lord'] = c['is_lord'] or r['is_lord'] == 'TRUE'
for t, tv in TV_ONLY_TITLES.items():
    if t in chars:
        c = chars[t]
        c['tv_only_titles'] = tv
        c['titles'] = [x for x in c['titles'] if x not in tv]

# Jon Snow: books treat him as Eddard's son.
if 'Jon Snow' in chars:
    chars['Jon Snow']['father'] = 'Eddard Stark'
    chars['Jon Snow']['mother'] = None
    chars['Jon Snow']['canon'] = 'books'

# Sheet characters not on the wiki → keep as TV-only rows.
for r in unmatched_sheet:
    if r['name'] in TV_ONLY_CHARACTERS or True:
        slug = slugify(r['name'])
        if any(c['slug'] == slug for c in chars.values()):
            continue
        hs = next((h for h in houses if houses[h]['legacy_sheet_id'] == int(r['house_id'] or 0)), None) if r['house_id'] not in ('', 'NULL') else None
        chars[r['name']] = {
            'slug': slug, 'name': r['name'], 'aliases': [] if r['alias'] == 'NULL' else [r['alias']], 'gender': r['gender'].lower() if r['gender'] in ('Male', 'Female') else 'unknown',
            'house': hs, 'allegiances': [hs] if hs else [], 'culture': None, 'father': None, 'mother': None, 'father_text': None, 'mother_text': None,
            'spouses': [], 'spouse_texts': [], 'is_westeros_monarch': r['is_westeros_monarch'] == 'TRUE', 'is_local_monarch': r['is_local_monarch'] == 'TRUE',
            'is_lord': r['is_lord'] == 'TRUE', 'is_bastard': r['is_bastard'] == 'TRUE', 'is_pov': False, 'titles': [] if r['titles'] == 'NULL' else [x.strip() for x in r['titles'].split(',')],
            'tv_only_titles': [], 'birth_year': None, 'birth_year_approx': False, 'birth_place': None, 'death_year': None, 'death_year_approx': False,
            'death_place': None, 'is_alive_in_books': None, 'book_appearances': [], 'tv_series': True, 'sources': ['GOT_TV'], 'wiki_url': None,
            'canon': 'tv_only' if r['name'] in TV_ONLY_CHARACTERS else 'books_disputed', 'notes': 'Only in the TV series; not found in the books.' if r['name'] in TV_ONLY_CHARACTERS else 'From the original sheet; not yet matched to a book source.',
            'legacy_sheet_id': int(r['id']), 'sword': None, 'summary': None,
        }

for c in chars.values():
    if c['father'] not in chars:
        c['father'] = None
    if c['mother'] not in chars:
        c['mother'] = None
    c['spouses'] = [s for s in c['spouses'] if s in chars and s != c['slug']]
    if c['house'] and c['house'] not in houses:
        c['house'] = None

# Characters the crawl missed (see curated.EXTRA_CHARACTERS).
for title, extra in EXTRA_CHARACTERS.items():
    if title in chars:
        chars[title].update({k: v for k, v in extra.items() if k == 'summary' or not chars[title].get(k)})
        continue
    chars[title] = {
        'slug': slugify(title), 'name': title, 'aliases': extra.get('aliases', []), 'gender': extra.get('gender', 'unknown'),
        'house': None, 'allegiances': [], 'culture': extra.get('culture'), 'father': None, 'mother': None, 'father_text': None,
        'mother_text': None, 'spouses': [], 'spouse_texts': [], 'is_westeros_monarch': False, 'is_local_monarch': False,
        'is_lord': False, 'is_bastard': False, 'is_pov': False, 'titles': [], 'tv_only_titles': [],
        'birth_year': extra.get('birth_year'), 'birth_year_approx': False, 'birth_place': extra.get('birth_place'),
        'death_year': None, 'death_year_approx': False, 'death_place': None, 'is_alive_in_books': None, 'book_appearances': ['FAB'],
        'tv_series': False, 'sources': ['FAB'], 'wiki_url': wiki_url(title), 'canon': 'books', 'notes': None,
        'legacy_sheet_id': None, 'sword': None, 'summary': extra.get('summary'),
    }

# Gender from family links: fathers are men, mothers women; a spouse of a known gender implies the other.
for _ in range(2):
    for c in chars.values():
        if c['father'] and chars[c['father']]['gender'] == 'unknown':
            chars[c['father']]['gender'] = 'male'
        if c['mother'] and chars[c['mother']]['gender'] == 'unknown':
            chars[c['mother']]['gender'] = 'female'
    for t, c in chars.items():
        if c['gender'] != 'unknown':
            for s_ in c['spouses']:
                if chars[s_]['gender'] == 'unknown':
                    chars[s_]['gender'] = 'female' if c['gender'] == 'male' else 'male'

seen = Counter()
for c in chars.values():
    seen[c['slug']] += 1
    if seen[c['slug']] > 1:
        c['slug'] = f"{c['slug']}-{seen[c['slug']]}"

# ---------------------------------------------------------------- swords
swords = []
for slug, name, vs, house, wiki, summ, ref_from, cn, wielders in SWORDS:
    swords.append({
        'slug': slug, 'name': name, 'is_valyrian_steel': vs, 'house': house if house in houses else None, 'wiki_url': wiki_url(wiki),
        'summary': summ, 'reforged_from': ref_from, 'canon': cn,
        'wielders': [(canon(w) or w, a, b) for w, a, b in wielders if (canon(w) or w) in chars],
        'legacy_sheet_id': None, 'sources': [],
    })
sheet_swords = {r['name']: r for r in csv.DictReader(open(RAW / 'sheet_swords.csv'))}
for s in swords:
    if s['name'] in sheet_swords:
        s['legacy_sheet_id'] = int(sheet_swords[s['name']]['id'])
# current blade per character
for s in swords:
    for w, a, b in s['wielders']:
        if b is None or w in ('Eddard Stark', 'Jon Snow', 'Arya Stark', 'Arthur Dayne', 'Randyll Tarly', 'Lyn Corbray', 'Yohn Royce'):
            chars[w]['sword'] = s['slug']

# ---------------------------------------------------------------- dragons
dragons = []
for title, (kind, params, p) in parsed.items():
    if kind != 'infobox dragon' and not ('Dragons' in p['kinds'] and kind == 'infobox animal character'):
        continue
    if 'Dragons' not in p['kinds'] and kind != 'infobox dragon':
        continue
    hy, _ = parse_year(params.get('date_of_birth', ''))
    dy, _ = parse_year(params.get('date_of_death', ''))
    riders = [canon(t) for t in links(params.get('rider', '') or params.get('owner', '')) if canon(t) in chars]
    dragons.append({
        'slug': slugify(title), 'name': page_name(title),
        'colors': ', '.join(split_lines(params.get('color', ''))) or DRAGON_COLOURS.get(page_name(title)),
        'hatched_year': hy, 'death_year': dy, 'death_place': ', '.join(split_lines(params.get('place_of_death', ''))) or None,
        'epithet': strip_markup(params.get('epithet', '')) or None, 'riders': riders, 'wiki_url': wiki_url(title),
        'sources': sorted(set(refs(p['infobox'])))[:10], 'canon': 'books',
        'summary': DRAGON_SUMMARIES.get(page_name(title)),
    })
for slug, name, colours, hatched, died, place, wiki, summ in EXTRA_DRAGONS:
    if not any(d['slug'] == slug for d in dragons):
        dragons.append({'slug': slug, 'name': name, 'colors': colours, 'hatched_year': hatched, 'death_year': died, 'death_place': place,
                        'epithet': None, 'riders': [], 'wiki_url': wiki_url(wiki), 'sources': [], 'canon': 'books', 'summary': summ})
for dragon_page, rider in EXTRA_DRAGON_RIDERS:
    d = next((x for x in dragons if x['wiki_url'] == wiki_url(dragon_page)), None)
    if d and canon(rider) in chars and canon(rider) not in d['riders']:
        d['riders'].append(canon(rider))
    elif d and rider in chars and rider not in d['riders']:
        d['riders'].append(rider)

# ---------------------------------------------------------------- events
era_ranges = [(s, a, b) for s, _, a, b, _ in ERAS]


def era_for(year):
    if year is None:
        return None
    for s, a, b in era_ranges:
        if a <= year < b:
            return s
    return era_ranges[-1][0] if year >= era_ranges[-1][1] else None


events = {}
for slug, name, kind, year, end, approx, era, imp, loc, summ, srcs, hs, cs, wiki in EVENTS:
    events[slug] = {
        'slug': slug, 'name': name, 'kind': kind, 'year': year, 'end_year': end, 'year_approx': approx, 'era': era, 'importance': imp,
        'location': loc, 'summary': summ, 'outcome': None, 'sources': srcs, 'canon': 'books', 'wiki_url': wiki_url(canon(wiki) or wiki),
        'houses': [canon(h) or h for h in hs if (canon(h) or h) in houses],
        'characters': [canon(c) or c for c in cs if (canon(c) or c) in chars], 'parent': None,
    }
curated_wiki = {e['wiki_url'] for e in events.values()}

wars = {}
for title, (kind, params, p) in parsed.items():
    if not (kind.startswith('battlebox') or kind == 'infobox military conflict' or kind == 'infobox event'):
        continue
    if wiki_url(title) in curated_wiki:
        # enrich the curated one with participants
        ev = next(e for e in events.values() if e['wiki_url'] == wiki_url(title))
    else:
        y, approx = parse_year(params.get('date', ''))
        is_war = kind == 'infobox military conflict' or 'Wars' in p['kinds']
        ev = {
            'slug': slugify(title), 'name': page_name(title), 'kind': 'war' if is_war else 'battle', 'year': y, 'end_year': None,
            'year_approx': approx, 'era': era_for(y), 'importance': 2 if is_war else 3,
            'location': ', '.join(split_lines(params.get('place', '') or params.get('location', ''))) or None,
            'summary': None, 'outcome': strip_markup(params.get('result', '')).split('\n')[0] or None,
            'sources': sorted(set(refs(p['infobox'])))[:10], 'canon': 'books', 'wiki_url': wiki_url(title),
            'houses': [], 'characters': [], 'parent': None,
        }
        m = re.findall(r'\{\{\s*date\s*\|\s*(-?\d+)', params.get('date', ''), re.I)
        if len(m) > 1:
            ev['end_year'] = int(m[-1])
        events[ev['slug']] = ev
    parent = next((canon(t) for t in links(params.get('conflict', '') or params.get('part_of', '')) if canon(t)), None)
    if parent:
        ev['parent_title'] = parent
    for side in range(1, 9):
        for t in links(params.get(f'combatant{side}', '')) + links(params.get(f'commander{side}', '')):
            ct = canon(t)
            if ct in houses or ct in chars:
                bucket = ev['houses'] if ct in houses else ev['characters']
                if ct not in bucket:
                    bucket.append(ct)
                ev.setdefault('sides', {}).setdefault(ct, side)
        # House sigils in battleboxes are files named "House X.svg": infer houses from them too.
        for f in re.findall(r'File:(House [^|\]]+?)\.svg', params.get(f'combatant{side}', '') + params.get(f'commander{side}', '')):
            ct = canon(f)
            if ct in houses and ct not in ev['houses']:
                ev['houses'].append(ct)
                ev.setdefault('sides', {})[ct] = side
    if kind.startswith('battlebox') or kind == 'infobox military conflict':
        if not ev.get('summary') and ev.get('outcome'):
            loc = ev['location']
            ev['summary'] = f"Fought{' at ' + loc if loc else ''}. Result: {ev['outcome']}."

title_to_event = {e['wiki_url']: s for s, e in events.items()}
for e in events.values():
    pt = e.pop('parent_title', None)
    if pt:
        ps = title_to_event.get(wiki_url(pt))
        if ps and ps != e['slug']:
            e['parent'] = ps
    if e['era'] is None:
        e['era'] = era_for(e['year'])

# drop events without a year (cannot be placed on the timeline) unless curated
events = {s: e for s, e in events.items() if e['year'] is not None}

# ---------------------------------------------------------------- sigil attribution
for h in houses.values():
    f = h['sigil_file']
    h['sigil_image'] = f"/sigils/{slugify(f.rsplit('.', 1)[0])}.svg" if f else None

# ---------------------------------------------------------------- write
def dump(name, rows):
    json.dump(rows, open(OUT / f'{name}.json', 'w'), indent=1, ensure_ascii=False)


dump('sources', [{'code': c, 'title': t, 'kind': k, 'published_year': y, 'sort': i} for i, (c, t, k, y) in enumerate(SOURCES)])
dump('eras', [{'slug': s, 'name': n, 'start_year': a, 'end_year': b, 'summary': sm, 'sort': i} for i, (s, n, a, b, sm) in enumerate(ERAS)])
dump('regions', regions)
dump('locations', list(locations.values()))
dump('houses', houses)
dump('characters', chars)
dump('swords', swords)
dump('dragons', dragons)
dump('events', list(events.values()))

print('houses', len(houses), 'with sigil', sum(1 for h in houses.values() if h['sigil_file']))
print('characters', len(chars), 'with birth', sum(1 for c in chars.values() if c['birth_year'] is not None),
      'with death', sum(1 for c in chars.values() if c['death_year'] is not None), 'with house', sum(1 for c in chars.values() if c['house']))
print('gender', Counter(c['gender'] for c in chars.values()))
print('swords', len(swords), 'dragons', len(dragons), 'events', len(events), 'locations', len(locations))
print('unmatched sheet', [r['name'] for r in unmatched_sheet])
