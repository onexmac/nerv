"""The board's two woods at their real size (Marcos, 21 Dec: "I think the wood grain is too small"; "If wood scans don't
work look for ones with bigger wood grain").

The old board tiled rosewood_veneer1, a 2.43 m sheet whose crown figure repeats four times, so one square of the board
showed about 20 cm of figure. A real board's square is 5.5 cm of veneer. These are Poly Haven scans (CC0) cut at 4.1 px a
millimetre, 2048 px = 50 cm, so a square shows 5.5 cm of wood and the whole puzzles' board (26 x 32 cm) fits in one
tile. The game wraps them mirrored, as veneer is bookmatched, where a board is longer than a tile (Red Chess).

  dark_wood (2 m): long straight dark streaks in a warm red brown, the frame and the dark squares
  white_maple_veneer (1 m): pale maple, its figure faint, the light squares (as maple_board, so the pieces' maple stays)

python3 -I scripts/red-queen/tex/board-woods.py <8k downloads dir>   (fetches what is missing, writes public/kit/red-queen/tex)
"""
import os, sys, urllib.request
from PIL import Image
Image.MAX_IMAGE_PIXELS = None
SRC = sys.argv[1]; OUT = os.path.join(os.path.dirname(__file__), '..', '..', '..', 'public', 'kit', 'red-queen', 'tex')
# name out, scan, its size in metres, where the cut's top-left corner sits on the 8k sheet (0-1)
WOODS = [('dark_wood', 'dark_wood', 2.0, (.30, .22)), ('maple_board', 'white_maple_veneer', 1.0, (.0, .0))]
PXMM = 2048 / 500   # 50 cm a tile
for out, scan, metres, (cx, cy) in WOODS:
    for m, size, q in [('diff', 2048, 88), ('nor_gl', 1024, 90), ('rough', 1024, 85)]:
        f = os.path.join(SRC, f'{scan}_{m}_8k.jpg')
        if not os.path.exists(f):
            urllib.request.urlretrieve(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/8k/{scan}/{scan}_{m}_8k.jpg', f)
        im = Image.open(f).convert('RGB')
        k = PXMM * metres * 1000 / im.width             # the sheet scaled to 4.1 px a mm
        if abs(k - 1) > 1e-3: im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
        x, y = round(cx * (im.width - 2048)), round(cy * (im.height - 2048))
        im = im.crop((x, y, x + 2048, y + 2048))
        if size != 2048: im = im.resize((size, size), Image.LANCZOS)
        im.save(os.path.join(OUT, f'{out}-{m}.webp'), quality=q, method=6)
        print(out, m, im.size, os.path.getsize(os.path.join(OUT, f'{out}-{m}.webp')) // 1024, 'KB')
