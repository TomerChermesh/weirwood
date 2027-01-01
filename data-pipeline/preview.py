"""Screenshot the built app with Supabase's REST API mocked from the seed JSON (workspace has no route to Supabase)."""
import json
import re
import sys
from pathlib import Path
from urllib.parse import parse_qsl, urlparse

from playwright.sync_api import sync_playwright

SEED = Path(__file__).resolve().parent.parent / 'supabase' / 'seed'
load = lambda n: json.load(open(SEED / f'{n}.json'))  # noqa: E731

T = {n: load(n) for n in ['sources', 'eras', 'regions', 'locations', 'houses', 'characters', 'marriages', 'swords',
                          'sword_wielders', 'dragons', 'dragon_riders', 'events', 'event_participants', 'journeys']}
T['journey_steps'] = T.pop('journeys')
for n in ['eras', 'regions', 'locations', 'houses', 'characters', 'swords', 'dragons', 'events', 'marriages']:
    for i, r in enumerate(T[n], 1):
        r['id'] = i
ids = {n: {r['slug']: r['id'] for r in T[n] if 'slug' in r} for n in T}


def fk(row, src, table, dst):
    row[dst] = ids[table].get(row.pop(src, None))


for r in T['locations']:
    fk(r, 'region_slug', 'regions', 'region_id')
for r in T['houses']:
    fk(r, 'region_slug', 'regions', 'region_id'); fk(r, 'overlord_slug', 'houses', 'overlord_house_id')
    fk(r, 'cadet_of_slug', 'houses', 'cadet_of_house_id'); fk(r, 'seat_location_slug', 'locations', 'seat_location_id')
    fk(r, 'founder_slug', 'characters', 'founder_id')
for r in T['characters']:
    fk(r, 'house_slug', 'houses', 'house_id'); fk(r, 'father_slug', 'characters', 'father_id')
    fk(r, 'mother_slug', 'characters', 'mother_id'); fk(r, 'sword_slug', 'swords', 'sword_id')
for r in T['swords']:
    fk(r, 'house_slug', 'houses', 'house_id'); fk(r, 'reforged_from_slug', 'swords', 'reforged_from_id')
for r in T['events']:
    fk(r, 'era_slug', 'eras', 'era_id'); fk(r, 'parent_slug', 'events', 'parent_event_id')
for r in T['marriages']:
    fk(r, 'character_slug', 'characters', 'character_id'); fk(r, 'spouse_slug', 'characters', 'spouse_id')
for r in T['sword_wielders']:
    fk(r, 'sword_slug', 'swords', 'sword_id'); fk(r, 'character_slug', 'characters', 'character_id')
for r in T['dragon_riders']:
    fk(r, 'dragon_slug', 'dragons', 'dragon_id'); fk(r, 'character_slug', 'characters', 'character_id')
for r in T['event_participants']:
    fk(r, 'event_slug', 'events', 'event_id'); fk(r, 'character_slug', 'characters', 'character_id'); fk(r, 'house_slug', 'houses', 'house_id')
for r in T['journey_steps']:
    fk(r, 'character_slug', 'characters', 'character_id')
byid = {n: {r['id']: r for r in T[n] if 'id' in r} for n in T}


def cast(v):
    if v in ('true', 'false'):
        return v == 'true'
    if v == 'null':
        return None
    try:
        return int(v)
    except ValueError:
        return v


def match(row, col, expr):
    op, _, val = expr.partition('.')
    if op == 'eq':
        return row.get(col) == cast(val)
    if op == 'neq':
        return row.get(col) != cast(val)
    if op == 'in':
        return row.get(col) in [cast(x) for x in val.strip('()').split(',')]
    if op == 'is':
        return row.get(col) is cast(val)
    return True


def embed(table, rows, select):
    if table == 'events' and 'event_participants(' in select:
        parts = {}
        for p in T['event_participants']:
            parts.setdefault(p['event_id'], []).append({'house_id': p['house_id'], 'character_id': p['character_id']})
        rows = [{**r, 'event_participants': parts.get(r['id'], [])} for r in rows]
    if 'dragon:dragons' in select:
        rows = [{**r, 'dragon': byid['dragons'].get(r['dragon_id'])} for r in rows]
    if 'character:characters' in select:
        rows = [{**r, 'character': byid['characters'].get(r['character_id'])} for r in rows]
    return rows


def handle(route):
    u = urlparse(route.request.url)
    table = u.path.rsplit('/', 1)[1]
    q = parse_qsl(u.query)
    rows = list(T.get(table, []))
    select = ''
    order = []
    for k, v in q:
        if k == 'select':
            select = v
        elif k == 'order':
            order = v.split(',')
        elif k == 'or':
            conds = [c.split('.', 1) for c in v.strip('()').split(',')]
            rows = [r for r in rows if any(match(r, c, e) for c, e in conds)]
        elif k in ('limit', 'offset'):
            pass
        else:
            rows = [r for r in rows if match(r, k, v)]
    for o in reversed(order):
        col, *mods = o.split('.')
        desc = 'desc' in mods
        rows.sort(key=lambda r: (r.get(col) is None, r.get(col) if r.get(col) is not None else 0), reverse=desc)
    rows = embed(table, rows, select)
    rng = route.request.headers.get('range')
    if rng:
        a, b = map(int, rng.split('-'))
        rows = rows[a:b + 1]
    accept = route.request.headers.get('accept', '')
    if 'vnd.pgrst.object' in accept:
        body = json.dumps(rows[0]) if rows else 'null'
        if not rows:
            return route.fulfill(status=406, body=json.dumps({'message': 'not found', 'code': 'PGRST116'}), content_type='application/json')
        return route.fulfill(status=200, body=body, content_type='application/json')
    return route.fulfill(status=200, body=json.dumps(rows), content_type='application/json', headers={'access-control-allow-origin': '*'})


def main():
    shots = sys.argv[1:] or ['/']
    out = Path(__file__).resolve().parent / 'work' / 'shots'
    out.mkdir(exist_ok=True)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for spec in shots:
            path, _, opts = spec.partition('@')
            dark = 'dark' in opts
            mobile = 'mobile' in opts
            ctx = b.new_context(viewport={'width': 390, 'height': 844} if mobile else {'width': 1360, 'height': 900},
                                color_scheme='dark' if dark else 'light', reduced_motion='reduce' if 'still' in opts else 'no-preference')
            if 'light' in opts:
                ctx.add_init_script("localStorage.setItem('weirwood-theme', 'light')")
            page = ctx.new_page()
            errors = []
            page.on('pageerror', lambda e: errors.append(str(e)))
            page.on('console', lambda m: m.type == 'error' and errors.append(m.text))
            page.route(re.compile(r'.*/api/db/rest/v1/.*'), handle)
            page.route(re.compile(r'.*awoiaf.*'), lambda r: r.abort())
            page.goto('http://localhost:4173' + path, wait_until='networkidle')
            page.wait_for_timeout(1800)
            name = (path.strip('/').replace('/', '_') or 'home') + ('_' + opts if opts else '')
            page.screenshot(path=str(out / f'{name}.png'), full_page='full' in opts)
            print(name, 'errors:', errors[:5])
            ctx.close()
        b.close()


main()
