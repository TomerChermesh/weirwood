"""Turn the AI portraits into web images: a head-and-shoulders crop for the arched frames and the full painting.

Usage: python3 portraits.py --detect <folder> [haarcascade_frontalface_alt2.xml]   (print face boxes for curated.py)
       python3 portraits.py <folder of <slug>.jpeg files>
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


FACE_SHARE = 0.34  # face width as a share of the crop width
FACE_HEIGHT = 0.40  # face centre as a share of the crop height, leaving room for hair and crowns under the arch


def crop_head(im: Image.Image, face: tuple[int, int, int]) -> Image.Image:
    """3:4 crop with the face the same size and in the same place in every portrait."""
    cx, cy, fw = face
    w = round(fw / FACE_SHARE)
    h = round(w * 4 / 3)
    if w > im.width or h > im.height:  # face too large for the margin we want: use the largest crop that fits
        w = min(im.width, round(im.height * 3 / 4))
        h = round(w * 4 / 3)
    x0 = min(max(cx - w // 2, 0), im.width - w)
    y0 = min(max(cy - round(h * FACE_HEIGHT), 0), im.height - h)
    return im.crop((x0, y0, x0 + w, y0 + h))


def detect(folder: Path, cascade: str) -> None:
    """Prints face boxes for new portraits, to paste into PORTRAIT_FACES (needs opencv-python and a Haar cascade)."""
    import cv2

    detector = cv2.CascadeClassifier(cascade)
    for file in sorted(folder.glob('*.jp*g')) + sorted(folder.glob('*.png')):
        grey = cv2.equalizeHist(cv2.cvtColor(cv2.imread(str(file)), cv2.COLOR_BGR2GRAY))
        found = detector.detectMultiScale(grey, 1.05, 5, minSize=(70, 70))
        slug = PORTRAIT_FILE_ALIASES.get(file.stem, file.stem)
        if len(found) == 0:
            print(f'    # {slug}: no face found, measure it by hand')
            continue
        x, y, w, h = max(found, key=lambda r: r[2] * r[3])
        print(f"    '{slug}': ({x + w // 2}, {y + h // 2}, {w}),")


def save(im: Image.Image, path: Path, width: int) -> None:
    im.resize((width, round(im.height * width / im.width)), Image.LANCZOS).save(path, quality=84, method=6)


def main() -> None:
    if sys.argv[1] == '--detect':
        detect(Path(sys.argv[2]), sys.argv[3] if len(sys.argv) > 3 else 'haarcascade_frontalface_alt2.xml')
        return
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
