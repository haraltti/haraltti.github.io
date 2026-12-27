"""Makes the app pictures of the home pages from the store screenshots, and the link preview
pictures of the score keeper. Run only when the store pictures change:

    python _template/shots.py

Needs Pillow. Reads the app repositories beside this one; writes <slug>/shots/<lang>-<n>.webp
(480 px wide) and molkky/og-<lang>.jpg.
"""
from pathlib import Path

from PIL import Image

root = Path(__file__).resolve().parent.parent
apps = root.parent
LANGS = ['en', 'fi', 'fr', 'es-MX', 'ja']
COUNTER = apps / 'molkky' / 'Molkky_näyttökuvat' / 'valmiit-play'
SOURCES = {
    'molkky': lambda lang, n: COUNTER / lang / f'{n}_{lang}.png',
    'molkkygame': lambda lang, n: next((apps / 'molkky-peli/store/play' / lang).glob(f'kuva-{n}-*.png')),
    'cornhole': lambda lang, n: next((apps / 'cornhole-daily/store/play' / lang).glob(f'kuva-{n}-*.png')),
}
SHOTS = {'molkky': [1, 2, 4, 5], 'molkkygame': [1, 2, 4, 5], 'cornhole': [1, 3, 4, 6]}

total = 0
for slug, source in SOURCES.items():
    out = root / slug / 'shots'
    out.mkdir(parents=True, exist_ok=True)
    for lang in LANGS:
        for i, n in enumerate(SHOTS[slug], 1):
            im = Image.open(source(lang, n)).convert('RGB').resize((480, 960), Image.LANCZOS)
            file = out / f'{lang}-{i}.webp'
            im.save(file, quality=82, method=6)
            total += file.stat().st_size
for lang in LANGS:
    im = Image.open(COUNTER / lang / f'esittelykuva_{lang}.png').convert('RGB')
    im.save(root / 'molkky' / f'og-{lang}.jpg', quality=90)
print(f'{total // 1024} KB of app pictures')
