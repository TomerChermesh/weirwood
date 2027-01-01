"""World map data for the Map page.

Two sources, kept in separate files because their licences differ:

- Land (coasts and islands): "Location map Known world.svg" by Abjiklam, A Wiki of Ice and Fire, CC BY-SA 3.0.
  Sampled into map_source/known_world_land.txt. Written to public/map/land.geojson.
- Everything else (places, rivers, lakes, roads, the Wall, forests and mountains, kingdoms, region and sea names):
  cadaei's "A Song of Ice and Fire Speculative World Map" GIS files (v2015-05-01, as bundled in plotnine-examples,
  data/lands-of-ice-and-fire), CC BY-NC-SA 3.0 - credit to cadaei, theMountainGoat and Tear, copyright
  George R. R. Martin. See map_source/README.txt and LICENSE.txt.

Changes made here (both licences ask us to say so): the two maps disagree on where Essos lies, so the cadaei layers
are bent onto the AWOIAF coasts with a thin-plate spline through the control points in map_source/control_points.json
(named islands, lakes, river mouths and the Westeros coast). Shapes are clipped to the land, simplified and rounded
for the web, cadaei's own islands are replaced by the AWOIAF ones, places in the sea are moved to the nearest shore,
places are matched to Weirwood houses by seat name and unnamed places are removed. The damaged .shp files are read
through their .shx index.

Usage: python3 map_data.py <folder with the cadaei .shp/.shx/.dbf files>
Writes public/map/*.geojson. Coordinates are map units: x east, y north (Leaflet CRS.Simple as [y, x]).
"""
import json
import re
import shutil
import struct
import sys
from pathlib import Path

import numpy as np
import shapefile
from scipy.interpolate import RBFInterpolator
from shapely.geometry import LineString, MultiLineString, MultiPolygon, Point, Polygon, mapping
from shapely.ops import nearest_points, unary_union
from shapely.validation import make_valid

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
OUT = ROOT / 'public' / 'map'
SEED = ROOT / 'supabase' / 'seed'
SOURCE = HERE / 'map_source'

# cadaei's map area in its own degrees; anything outside is a digitising error.
X_RANGE, Y_RANGE = (-15.0, 100.0), (-50.0, 55.0)
TOLERANCE = {'land': 0.02, 'lakes': 0.01, 'rivers': 0.015, 'roads': 0.015, 'landscape': 0.03, 'political': 0.03, 'wall': 0.005}
# East of Slaver's Bay cadaei's unnamed lakes, rivers, forests and mountains are guesses that the control points
# cannot place; only named ones are kept there.
EAST_LIMIT = 62.0
# Places the journeys need that cadaei's files lack, placed by hand in map units (moved onto land if they miss).
EXTRA_PLACES = [
    {'slug': 'casterly-rock', 'name': 'Casterly Rock', 'kind': 'castle', 'size': 3, 'confirmed': True, 'at': (7.3, 5.5)},
    {'slug': 'hardhome', 'name': 'Hardhome', 'kind': 'ruin', 'size': 2, 'confirmed': False, 'at': (24.0, 40.5)},
    {'slug': 'three-eyed-crow-cave', 'name': "Three-eyed crow's cave", 'kind': 'other', 'size': 1, 'confirmed': False, 'at': (13.0, 44.5)},
    {'slug': 'vaes-tolorro', 'name': 'Vaes Tolorro', 'kind': 'ruin', 'size': 2, 'confirmed': False, 'at': (76.5, -10.0)},
]
# Label names corrected to the books' spelling.
LABEL_NAMES = {'The Stone Shore': 'The Stony Shore', 'The orange Shore': 'The Orange Shore', 'Crownsland': 'The Crownlands', 'Stormlands': 'The Stormlands', 'Riverlands': 'The Riverlands'}
GENERIC_PLACES = {'village', 'sept', 'tower', 'holdfast', 'unnamed village', 'fishing village'}


ATTRIBUTION = '''# Map data

These files are built by `data-pipeline/map_data.py`. They come from two fan-made maps under different licences.
The world and its places are the creation of George R. R. Martin.

## land.geojson - CC BY-SA 3.0

Coasts and islands from "Location map Known world.svg" by Abjiklam, A Wiki of Ice and Fire:
https://awoiaf.westeros.org/index.php/File:Location_map_Known_world.svg
Licence: https://creativecommons.org/licenses/by-sa/3.0/
Changes: paths sampled and simplified, tiny islets dropped, converted to map units.

## All other files - CC BY-NC-SA 3.0

places, rivers, lakes, roads, wall, landscape, political and labels come from "A Song of Ice and Fire Speculative World
Map" (2015-05-01) by cadaei, theMountainGoat and Tear, copyright George R. R. Martin. See README-cadaei.txt and
LICENSE-cadaei.txt. Licence: https://creativecommons.org/licenses/by-nc-sa/3.0/
Changes: bent onto the coasts above with a thin-plate spline, clipped to the land, simplified and rounded, some label
spellings corrected, places in the sea moved to the nearest shore, four places added by hand (Casterly Rock, Hardhome,
the three-eyed crow's cave, Vaes Tolorro), places matched to Weirwood houses, unnamed places removed.
These files stay under CC BY-NC-SA 3.0 and may not be used commercially.
'''


# ---------- reading ----------

def read(folder: Path, name: str):
    """Yields (attributes, geometry dict) for each record, locating shapes through the .shx index."""
    shp = (folder / f'{name}.shp').read_bytes()
    shx = (folder / f'{name}.shx').read_bytes()
    with open(folder / f'{name}.dbf', 'rb') as dbf:
        reader = shapefile.Reader(dbf=dbf)
        fields = [f[0] for f in reader.fields[1:]]
        records = [dict(zip(fields, r)) for r in reader.iterRecords()]
    for i, props in enumerate(records):
        offset = struct.unpack('>i', shx[100 + 8 * i:104 + 8 * i])[0] * 2
        geom = parse_shape(shp, offset + 8)
        if geom:
            yield props, geom


def parse_shape(buf: bytes, pos: int) -> dict | None:
    kind = struct.unpack('<i', buf[pos:pos + 4])[0]
    if kind == 1:
        x, y = struct.unpack('<2d', buf[pos + 4:pos + 20])
        return {'type': 'Point', 'coordinates': (x, y)}
    if kind not in (3, 5):
        return None
    nparts, npts = struct.unpack('<2i', buf[pos + 36:pos + 44])
    parts = list(struct.unpack(f'<{nparts}i', buf[pos + 44:pos + 44 + 4 * nparts])) + [npts]
    start = pos + 44 + 4 * nparts
    flat = struct.unpack(f'<{2 * npts}d', buf[start:start + 16 * npts])
    pts = list(zip(flat[::2], flat[1::2]))
    rings = [pts[parts[k]:parts[k + 1]] for k in range(nparts)]
    return {'type': 'Polygon' if kind == 5 else 'LineString', 'rings': rings}


def keep(props: dict, geom: dict) -> bool:
    if (props.get('name') or '').strip():
        return True
    xs = [p[0] for ring in geom.get('rings', []) for p in ring if inside(p)]
    return bool(xs) and sum(xs) / len(xs) <= EAST_LIMIT


def inside(pt) -> bool:
    return X_RANGE[0] <= pt[0] <= X_RANGE[1] and Y_RANGE[0] <= pt[1] <= Y_RANGE[1]


def read_land() -> list[Polygon]:
    """AWOIAF land rings, converted from SVG units to map units."""
    affine = np.array(json.loads((SOURCE / 'control_points.json').read_text())['affine'])
    polys = []
    for line in (SOURCE / 'known_world_land.txt').read_text().splitlines():
        if not line or line.startswith('#'):
            continue
        nums = [int(n) for n in line.split(':', 1)[1].split(',')]
        pts = np.cumsum(np.array(nums).reshape(-1, 2), axis=0).astype(float)
        if len(pts) >= 3:
            polys.append(make_valid(Polygon(np.c_[pts, np.ones(len(pts))] @ affine)))
    return polys


# ---------- bending cadaei onto the AWOIAF coasts ----------

def load_warp():
    pairs = json.loads((SOURCE / 'control_points.json').read_text())['pairs']
    src = np.array([p['src'] for p in pairs])
    dst = np.array([p['dst'] for p in pairs])
    rbf = RBFInterpolator(src, dst - src, kernel='thin_plate_spline', smoothing=0.02)

    def warp(pts):
        p = np.asarray(pts, float).reshape(-1, 2)
        return p + rbf(p)
    return warp


def to_shape(geom: dict, warp):
    if geom['type'] == 'Point':
        return Point(warp([geom['coordinates']])[0])
    rings = [[p for p in ring if inside(p)] for ring in geom['rings']]
    if geom['type'] == 'Polygon':
        rings = [warp(r) for r in rings if len(r) >= 4]
        if not rings:
            return None
        # Shapefile polygons list outer rings clockwise and holes counter-clockwise.
        outers = [make_valid(Polygon(r)) for r in rings if not Polygon(r).exterior.is_ccw]
        holes = [make_valid(Polygon(r)) for r in rings if Polygon(r).exterior.is_ccw]
        if not outers:
            outers, holes = holes, []
        shape = unary_union(outers)
        return shape.difference(unary_union(holes)) if holes else shape
    lines = [LineString(warp(r)) for r in rings if len(r) >= 2]
    return MultiLineString(lines) if lines else None


# ---------- writing ----------

def rounded(geom: dict, digits: int = 3) -> dict:
    def r(c):
        return [round(c[0], digits), round(c[1], digits)] if isinstance(c[0], (int, float)) else [r(x) for x in c]
    return {'type': geom['type'], 'coordinates': r(geom['coordinates'])}


def only(geom, kinds: tuple[str, ...]):
    """Keeps the parts of a (possibly mixed) geometry that are of the given kinds."""
    if geom is None or geom.is_empty:
        return None
    parts = [g for g in getattr(geom, 'geoms', [geom]) if g.geom_type in kinds or g.geom_type.replace('Multi', '') in kinds]
    flat = [p for g in parts for p in getattr(g, 'geoms', [g])]
    if not flat:
        return None
    if flat[0].geom_type == 'Polygon':
        return MultiPolygon(flat) if len(flat) > 1 else flat[0]
    return MultiLineString(flat) if len(flat) > 1 else flat[0]


def feature(geom, props: dict, tolerance: float) -> dict | None:
    if geom is None or geom.is_empty:
        return None
    geom = geom.simplify(tolerance, preserve_topology=True)
    if geom.is_empty:
        return None
    return {'type': 'Feature', 'properties': props, 'geometry': rounded(mapping(geom))}


def write(name: str, features: list[dict | None]) -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    fc = {'type': 'FeatureCollection', 'features': [f for f in features if f]}
    (OUT / f'{name}.geojson').write_text(json.dumps(fc, ensure_ascii=False, separators=(',', ':')))
    print(f'{name}: {len(fc["features"])} features, {(OUT / f"{name}.geojson").stat().st_size // 1024} KB')


def slugify(s: str) -> str:
    return re.sub(r'[^a-z0-9]+', '-', s.lower()).strip('-')


def house_seats() -> dict[str, list[str]]:
    """Place name (lower case) -> slugs of houses seated there, from the seat text in the seed."""
    seats: dict[str, list[str]] = {}
    for h in json.loads((SEED / 'houses.json').read_text()):
        for part in re.split(r'[;,/]| and ', h.get('seat') or ''):
            name = re.sub(r'\(.*?\)', '', part).strip().lower()
            if name:
                seats.setdefault(name, []).append(h['slug'])
    return seats


def onto_land(pt: Point, land, inset: float = 0.08) -> Point:
    """Moves a point that fell in the sea to just inside the nearest shore."""
    if land.contains(pt):
        return pt
    shore = nearest_points(land, pt)[0]
    dx, dy = shore.x - pt.x, shore.y - pt.y
    d = (dx * dx + dy * dy) ** 0.5 or 1
    moved = Point(shore.x + dx / d * inset, shore.y + dy / d * inset)
    return moved if land.contains(moved) else shore


def main() -> None:
    src = Path(sys.argv[1])
    warp = load_warp()

    land_polys = read_land()
    land = unary_union(land_polys)
    write('land', [feature(p, {}, TOLERANCE['land']) for p in getattr(land, 'geoms', [land])])

    def clip(shape, kinds):
        return only(shape.intersection(land), kinds) if shape is not None else None

    write('lakes', [feature(clip(to_shape(g, warp), ('Polygon',)), {'name': p['name'] or ''}, TOLERANCE['lakes']) for p, g in read(src, 'lakes') if keep(p, g)])
    write('rivers', [feature(clip(to_shape(g, warp), ('LineString',)), {'name': p['name'] or '', 'size': p['size']}, TOLERANCE['rivers']) for p, g in read(src, 'rivers') if keep(p, g)])
    write('roads', [feature(clip(to_shape(g, warp), ('LineString',)), {'name': p['name'] or '', 'size': p['size']}, TOLERANCE['roads']) for p, g in read(src, 'roads')])
    write('wall', [feature(to_shape(g, warp), {'name': p['name'] or 'The Wall'}, TOLERANCE['wall']) for p, g in read(src, 'wall')])
    write('landscape', [feature(clip(to_shape(g, warp), ('Polygon',)), {'name': p['name'] or '', 'type': p['type']}, TOLERANCE['landscape'])
                        for p, g in read(src, 'landscape') if p['type'] in ('forest', 'mountain', 'swamp') and keep(p, g)])
    write('political', [feature(clip(to_shape(g, warp), ('Polygon',)), {'name': LABEL_NAMES.get(p['name'], p['name'])}, TOLERANCE['political']) for p, g in read(src, 'political') if p['name']])

    # Region and sea names become label points.
    labels = []
    for p, g in read(src, 'regions'):
        shape = to_shape(g, warp)
        if not p['name'] or shape is None or shape.is_empty:
            continue
        pt = shape.representative_point()
        labels.append({'type': 'Feature', 'properties': {'name': LABEL_NAMES.get(p['name'], p['name']), 'type': p['type'], 'size': p['size']},
                       'geometry': {'type': 'Point', 'coordinates': [round(pt.x, 3), round(pt.y, 3)]}})
    write('labels', labels)

    seats = house_seats()
    places, seen = [], set()
    for p, g in read(src, 'locations'):
        name = (p['name'] or '').strip()
        if not name or name.lower() in GENERIC_PLACES:
            continue
        pt = onto_land(to_shape(g, warp), land)
        slug = slugify(name)
        if slug in seen:
            slug = f'{slug}-{len(seen)}'
        seen.add(slug)
        places.append({
            'type': 'Feature',
            'properties': {'slug': slug, 'name': name, 'kind': (p['type'] or 'Other').lower(), 'size': p['size'],
                           'confirmed': bool(p['confirmed']), 'houses': seats.get(name.lower(), [])},
            'geometry': {'type': 'Point', 'coordinates': [round(pt.x, 3), round(pt.y, 3)]},
        })
    for extra in EXTRA_PLACES:
        pt = onto_land(Point(extra['at']), land)
        props = {k: v for k, v in extra.items() if k != 'at'}
        places.append({'type': 'Feature', 'properties': {**props, 'houses': seats.get(extra['name'].lower(), [])},
                       'geometry': {'type': 'Point', 'coordinates': [round(pt.x, 3), round(pt.y, 3)]}})
    write('places', places)
    shutil.copy(SOURCE / 'LICENSE.txt', OUT / 'LICENSE-cadaei.txt')
    shutil.copy(SOURCE / 'README.txt', OUT / 'README-cadaei.txt')
    (OUT / 'ATTRIBUTION.md').write_text(ATTRIBUTION)
    print('houses linked to places:', sum(len(f['properties']['houses']) > 0 for f in places))


if __name__ == '__main__':
    main()
