"""Link-preview images (1200x630) for pages people share: characters with a portrait and houses with arms.

Usage: python3 og_cards.py            (all cards)
       python3 og_cards.py stark ...  (only these slugs)

Reads the seed JSON, the portraits in public/portraits and the arms in public/sigils, and writes
public/og/characters/<slug>.jpg and public/og/houses/<slug>.jpg. The link-preview function
(server/link-preview.ts) points at a card whenever the page has a portrait or arms, so run this after
adding either. Needs Pillow and rsvg-convert (librsvg).
"""
import io
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUBLIC = ROOT / 'public'
SEED = ROOT / 'supabase' / 'seed'
FONTS = ROOT / 'node_modules' / '@fontsource'
OUT = PUBLIC / 'og'

W, H = 1200, 630
BG = (14, 13, 12)
IVORY = (216, 201, 174)
MUTED = (160, 148, 128)
GOLD = (201, 164, 92)
RED = (200, 67, 47)


def font(family: str, weight: int, size: int, italic: bool = False) -> ImageFont.FreeTypeFont:
    style = 'italic' if italic else 'normal'
    return ImageFont.truetype(str(FONTS / family / 'files' / f'{family}-latin-{weight}-{style}.woff2'), size)


def background() -> Image.Image:
    """Black stone with a faint warm glow behind the picture, drawn at quarter size and blurred."""
    small = Image.new('RGB', (W // 4, H // 4), BG)
    d = ImageDraw.Draw(small)
    d.ellipse((-20, -30, 160, 190), fill=(52, 22, 18))
    small = small.filter(ImageFilter.GaussianBlur(28))
    return small.resize((W, H), Image.BICUBIC)


def wrap(text: str, f: ImageFont.FreeTypeFont, width: int) -> list[str]:
    lines, line = [], ''
    for word in text.split():
        trial = f'{line} {word}'.strip()
        if f.getlength(trial) <= width or not line:
            line = trial
        else:
            lines.append(line)
            line = word
    if line:
        lines.append(line)
    return lines


def fit_title(text: str, width: int, max_lines: int = 2) -> tuple[ImageFont.FreeTypeFont, list[str]]:
    # One line if the name fits at a generous size, otherwise the largest size that fits in two.
    for size in (76, 68, 60):
        f = font('cinzel', 600, size)
        if f.getlength(text) <= width:
            return f, [text]
    for size in (76, 68, 60, 54, 48, 42):
        f = font('cinzel', 600, size)
        lines = wrap(text, f, width)
        if len(lines) <= max_lines:
            return f, lines
    return f, lines[:max_lines]


def rule(card: Image.Image, x: int, y: int, length: int) -> None:
    """The site's divider: a gold line that thins out, with the weirwood at its start."""
    tree = Image.open(PUBLIC / 'tree-120.webp').convert('RGBA')
    tree = tree.resize((round(tree.width * 52 / tree.height), 52), Image.LANCZOS)
    card.paste(tree, (x, y - 26), tree)
    d = ImageDraw.Draw(card)
    start = x + tree.width + 14
    for i in range(length):
        alpha = 1 - i / length
        c = tuple(round(BG[k] + (GOLD[k] - BG[k]) * alpha) for k in range(3))
        half = 1.4 * alpha + 0.4
        d.line((start + i, y - half, start + i, y + half), fill=c)


def footer(card: Image.Image, x: int) -> None:
    mark = Image.open(PUBLIC / 'wordmark-640.webp').convert('RGBA')
    mark = mark.resize((220, round(mark.height * 220 / mark.width)), Image.LANCZOS)
    card.paste(mark, (x, H - 52 - mark.height), mark)
    d = ImageDraw.Draw(card)
    d.text((x + 236, H - 52 - mark.height / 2), 'weirwood.tomerchermesh.com', font=font('eb-garamond', 400, 24), fill=MUTED, anchor='lm')


def text_block(card: Image.Image, x: int, title: str, lines: list[str]) -> None:
    width = W - x - 70
    d = ImageDraw.Draw(card)
    tf, tlines = fit_title(title, width)
    body = font('eb-garamond', 400, 32)
    body_lines = [wl for line in lines if line for wl in wrap(line, body, width)][:4]
    line_h = tf.size * 1.12
    block = len(tlines) * line_h + 60 + len(body_lines) * 44
    y = max(70, (H - 90 - block) / 2)
    for t in tlines:
        d.text((x, y), t, font=tf, fill=IVORY)
        y += line_h
    rule(card, x, round(y + 26), 300)
    y += 64
    for line in body_lines:
        d.text((x, y), line, font=body, fill=MUTED)
        y += 44
    footer(card, x)


def gilt_frame(card: Image.Image, img: Image.Image, box: tuple[int, int, int, int]) -> None:
    x0, y0, x1, y1 = box
    d = ImageDraw.Draw(card)
    d.rectangle((x0 - 10, y0 - 10, x1 + 10, y1 + 10), fill=(42, 33, 24))
    d.rectangle((x0 - 10, y0 - 10, x1 + 10, y1 + 10), outline=GOLD, width=4)
    card.paste(img.resize((x1 - x0, y1 - y0), Image.LANCZOS), (x0, y0))


def save(card: Image.Image, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    card.save(path, 'JPEG', quality=80, optimize=True, progressive=True)


def year(y: int | None, approx: bool) -> str:
    if y is None:
        return '?'
    label = f'{y} AC' if y >= 0 else f'{-y} BC'
    return f'c. {label}' if approx else label


def lifespan(c: dict) -> str:
    born = year(c['birth_year'], c['birth_year_approx'])
    if c['death_year'] is None:
        return '' if c['birth_year'] is None else f'Born {born}'
    died = year(c['death_year'], c['death_year_approx'])
    if c.get('fate') == 'missing':
        return f'Born {born}, missing since {died}' if c['birth_year'] is not None else f'Missing since {died}'
    return f"{born} - {died}" + (' (presumed dead)' if c.get('fate') == 'presumed_dead' else '')


def character_card(c: dict) -> Image.Image:
    card = background()
    full = PUBLIC / 'portraits' / f"{c['slug']}-full-960.webp"
    painting = Image.open(full).convert('RGB')
    # 3:4 crop from the top third, where the face is.
    h = round(painting.width * 4 / 3)
    painting = painting.crop((0, 0, painting.width, min(h, painting.height)))
    gilt_frame(card, painting, (80, 75, 80 + 360, 75 + 480))
    title = c['titles'][0] if c['titles'] else None
    text_block(card, 520, c['name'], [lifespan(c), title])
    return card


def house_card(h: dict, regions: dict[str, str]) -> Image.Image:
    card = background()
    svg = PUBLIC / h['sigil_image_url'].lstrip('/')
    png = subprocess.run(['rsvg-convert', '-h', '420', str(svg)], check=True, capture_output=True).stdout
    arms = Image.open(io.BytesIO(png)).convert('RGBA')
    arms.thumbnail((380, 420), Image.LANCZOS)
    shadow = Image.new('RGBA', card.size, (0, 0, 0, 0))
    ax, ay = 60 + (400 - arms.width) // 2, (H - arms.height) // 2
    shadow.paste((0, 0, 0, 150), (ax + 6, ay + 16), arms.split()[-1])
    card = Image.alpha_composite(card.convert('RGBA'), shadow.filter(ImageFilter.GaussianBlur(14)))
    card.paste(arms, (ax, ay), arms)
    card = card.convert('RGB')
    words = f"\u201c{h['words']}\u201d" if h.get('words') else None
    where = ', '.join(p for p in [h.get('seat'), regions.get(h.get('region_slug') or '')] if p)
    text_block(card, 520, h['name'], [words, where])
    return card


def main() -> None:
    only = set(sys.argv[1:])
    characters = json.loads((SEED / 'characters.json').read_text())
    houses = json.loads((SEED / 'houses.json').read_text())
    regions = {r['slug']: r['name'] for r in json.loads((SEED / 'regions.json').read_text())}
    made = 0
    for c in characters:
        if c.get('portrait_url') and (not only or c['slug'] in only):
            save(character_card(c), OUT / 'characters' / f"{c['slug']}.jpg")
            made += 1
    for h in houses:
        if h.get('sigil_image_url') and (not only or h['slug'] in only):
            save(house_card(h, regions), OUT / 'houses' / f"{h['slug']}.jpg")
            made += 1
    print(f'{made} cards written to {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
