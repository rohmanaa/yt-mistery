# Gabungkan pratinjau menjadi lembar kontak, lalu hapus potongan per pose. Jalankan sesudah render.mjs.
from pathlib import Path
from PIL import Image, ImageDraw
D = Path(__file__).parent / 'png'
NAMES = ['ari', 'lina', 'father', 'mother']
MOVES = ['netral', 'diam', 'jalan', 'lari', 'putar', 'toleh-kiri', 'toleh-kanan', 'dongak', 'tunduk', 'kaget', 'takut', 'duduk']
c = Image.new('RGB', (6 * 300, 8 * 400))
for r, w in enumerate(NAMES):
    for i, m in enumerate(MOVES):
        x, y = (i % 6) * 300, (r * 2 + i // 6) * 400
        c.paste(Image.open(D / f'gerak-{w}-{m}.png').crop((370, 0, 910, 720)).resize((300, 400)), (x, y))
        ImageDraw.Draw(c).text((x + 6, y + 6), f'{w} - {m}', fill='black')
        (D / f'gerak-{w}-{m}.png').unlink()
c.save(D / 'pameran-gerak.png')
t = Image.new('RGB', (2 * 640, 4 * 360))
for i, w in enumerate(NAMES):
    for j, k in enumerate(['pintu', 'benda']):
        t.paste(Image.open(D / f'tangan-{w}-{k}.png').resize((640, 360)), (j * 640, i * 360))
        (D / f'tangan-{w}-{k}.png').unlink()
t.save(D / 'interaksi-tangan.png')
