"""Turn the AI portraits into web images: a head-and-shoulders crop for the arched frames and the full painting.

Usage: python3 portraits.py <folder of <slug>.jpeg files>
Writes public/portraits/<slug>-{96,192,384}.webp (crop) and public/portraits/<slug>-full-{480,960}.webp,
and prints the slugs to add to PORTRAITS in curated.py.
"""
import sys
from pathlib import Path

from PIL import Image

from curated import PORTRAIT_FACES, PORTRAIT_FILE_ALIASES

OUT = Path(__file__).resolve().parent.parent / 'public' / 'portraits'
CROP_SIZES = (96, 192, 384)
FULL_SIZES = (480, 960)


def crop_head(im: Image.Image, face: tuple[int, int], face_width: int = 120) -> Image.Image:
    """3:4 crop around the face, with the face a little above the middle (as in a painted miniature)."""
    w = round(face_width * 3.6)
    h = round(w * 4 / 3)
    x0 = min(max(face[0] - w // 2, 0), im.width - w)
    y0 = min(max(face[1] - round(h * 0.4), 0), im.height - h)
    return im.crop((x0, y0, x0 + w, y0 + h))


def save(im: Image.Image, path: Path, width: int) -> None:
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(path, quality=84, method=6)


def main() -> None:
    src = Path(sys.argv[1])
    OUT.mkdir(parents=True, exist_ok=True)
    done = []
    for file in sorted(src.glob('*.jp*g')) + sorted(src.glob('*.png')) + sorted(src.glob('*.webp')):
        slug = PORTRAIT_FILE_ALIASES.get(file.stem, file.stem)
        if slug not in PORTRAIT_FACES:
            print(f'skip {file.name}: add its face position to PORTRAIT_FACES')
            continue
        im = Image.open(file).convert('RGB')
        head = crop_head(im, PORTRAIT_FACES[slug])
        for size in CROP_SIZES:
            save(head, OUT / f'{slug}-{size}.webp', size)
        for size in FULL_SIZES:
            save(im, OUT / f'{slug}-full-{size}.webp', min(size, im.width))
        done.append(slug)
    print('portraits:', done)


if __name__ == '__main__':
    main()
