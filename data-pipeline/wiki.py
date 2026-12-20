"""Helpers for turning A Wiki of Ice and Fire infobox wikitext into plain facts."""
import re
import mwparserfromhell as mw

SOURCE_CODES = {
    'AGOT', 'ACOK', 'ASOS', 'AFFC', 'ADWD', 'TWOW', 'THK', 'TSS', 'TMK', 'TPATQ', 'TRP', 'TSOD', 'TWOIAF',
    'FAB', 'TROD', 'TPATQ', 'TSOD', 'TRP', 'SAMPLE',
}
BOOK_TITLES = {
    'A Game of Thrones': 'AGOT', 'A Clash of Kings': 'ACOK', 'A Storm of Swords': 'ASOS', 'A Feast for Crows': 'AFFC',
    'A Dance with Dragons': 'ADWD', 'The Winds of Winter': 'TWOW', 'The Hedge Knight': 'THK', 'The Sworn Sword': 'TSS',
    'The Mystery Knight': 'TMK', 'The World of Ice & Fire': 'TWOIAF', 'Fire & Blood': 'FAB',
    'The Princess and the Queen': 'TPATQ', 'The Rogue Prince': 'TRP', 'The Sons of the Dragon': 'TSOD',
    'The Rise of the Dragon': 'TROD', 'A Knight of the Seven Kingdoms': 'AKOTSK',
}


def parse_infobox(text: str):
    if not text:
        return None, {}
    code = mw.parse(text)
    tpls = code.filter_templates(recursive=False)
    if not tpls:
        return None, {}
    t = tpls[0]
    name = re.sub(r'^Template:', '', str(t.name).strip(), flags=re.I).split('<!--')[0].strip().lower()
    params = {}
    for p in t.params:
        params[str(p.name).strip().lower()] = str(p.value)
    return name, params


def refs(raw: str) -> list[str]:
    """Book codes cited in a field via {{Ref|AGOT|2}} templates."""
    found = []
    for m in re.finditer(r'\{\{\s*ref\s*\|\s*([A-Za-z]+)\s*(?:\|\s*([^}|]*))?', raw or '', re.I):
        code = m.group(1).upper()
        if code in SOURCE_CODES:
            chap = (m.group(2) or '').strip()
            found.append(f'{code} {chap}'.strip() if chap and len(chap) < 60 else code)
    return found


def strip_markup(raw: str) -> str:
    """Wikitext → readable text: links to their labels, refs/notes/comments removed."""
    if not raw:
        return ''
    s = re.sub(r'<!--.*?-->', '', raw, flags=re.S)
    s = re.sub(r'<ref[^>]*/>', '', s)
    s = re.sub(r'<ref[^>]*>.*?</ref>', '', s, flags=re.S)
    s = re.sub(r'\{\{\s*(ref|note|efn|cite)[^{}]*\}\}', '', s, flags=re.I)
    s = re.sub(r'\[\[(?:File|Image):[^\]]*\]\]', '', s, flags=re.I)
    s = re.sub(r'\{\{\s*date\s*\|\s*(-?\d+)\s*(?:\|\s*(-?\d+))?\s*\}\}', lambda m: _fmt_year(m.group(1)) + (('–' + _fmt_year(m.group(2))) if m.group(2) else ''), s, flags=re.I)
    s = re.sub(r'\[\[([^\]|]*)\|([^\]]*)\]\]', r'\2', s)
    s = re.sub(r'\[\[([^\]]*)\]\]', r'\1', s)
    s = re.sub(r'\[https?://\S+\s+([^\]]+)\]', r'\1', s)
    s = re.sub(r'\{\{[^{}]*\}\}', '', s)
    s = re.sub(r"'{2,}", '', s)
    s = re.sub(r'<br\s*/?>', '\n', s, flags=re.I)
    s = re.sub(r'<small>(.*?)</small>', r'(\1)', s, flags=re.S | re.I)
    s = re.sub(r'<[^>]+>', '', s)
    s = re.sub(r'\(\s*\(', '(', s)
    s = re.sub(r'\)\s*\)', ')', s)
    s = re.sub(r'[ \t]+', ' ', s)
    return s.strip()


def _fmt_year(y: str) -> str:
    n = int(y)
    return f'{abs(n)} BC' if n < 0 else f'{n} AC'


def split_lines(raw: str) -> list[str]:
    if not raw:
        return []
    parts = re.split(r'<br\s*/?>|\n\*|\n', raw, flags=re.I)
    return [p for p in (strip_markup(x).strip(' ,;*') for x in parts) if p]


def links(raw: str) -> list[str]:
    """Targets of [[links]] in order, without section anchors."""
    out = []
    for m in re.finditer(r'\[\[([^\]|#]+)(?:#[^\]|]*)?(?:\|[^\]]*)?\]\]', raw or ''):
        t = m.group(1).strip()
        if ':' in t and t.split(':', 1)[0].lower() in ('file', 'image', 'category'):
            continue
        out.append(t[0].upper() + t[1:] if t else t)
    return out


def parse_year(raw: str):
    """Returns (year, approx). Handles {{Date|263}}, ranges, 'c.', 'or before', 'between', plain 'NNN AC/BC'."""
    if not raw:
        return None, False
    clean = re.sub(r'<ref[^>]*>.*?</ref>|<ref[^>]*/>', '', raw, flags=re.S)
    approx = bool(re.search(r'\b(c\.|circa|about|around|or before|or after|before|after|between|approx|likely|probably|possibly|\?)', clean, re.I))
    m = re.search(r'\{\{\s*date\s*\|\s*(-?\d+)\s*(?:\|\s*(-?\d+))?', clean, re.I)
    if m:
        if m.group(2):
            approx = True
        return int(m.group(1)), approx
    m = re.search(r'(\d[\d,]*)\s*(AC|BC)', clean)
    if m:
        y = int(m.group(1).replace(',', ''))
        return (-y if m.group(2) == 'BC' else y), approx
    return None, approx


def books(raw: str) -> list[str]:
    out = []
    for title, code in BOOK_TITLES.items():
        if title in (raw or ''):
            out.append(code)
    return out


def page_name(title: str) -> str:
    """'Aegon (son of Aenys I)' → 'Aegon'; keeps regnal numbers."""
    return re.sub(r'\s*\([^)]*\)$', '', title).strip()


def slugify(s: str) -> str:
    s = s.lower().replace("'", '').replace('’', '')
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return s.strip('-')
