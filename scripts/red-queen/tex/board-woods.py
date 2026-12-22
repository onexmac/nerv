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

# the dark squares ebonised (Marcos, 22 Dec, a photo of an ebony board: "a softer black brown, grayish. What I'm looking
# for is for the black pieces not to feel lost at the board"): dark_wood's grain alone, its red taken out, its contrast
# calmed, round a middle grey; the game tints it (scene3d BOARD.b) to the grey-brown of the photo's squares
im = Image.open(os.path.join(OUT, 'dark_wood-diff.webp')).convert('L')
mid = sorted(im.resize((256, 256)).getdata())[256 * 128]
im = im.point(lambda v: max(0, min(255, round(188 + (v - mid) * .85))))
im.convert('RGB').save(os.path.join(OUT, 'dark_wood-dye-diff.webp'), quality=88, method=6)
print('dark_wood dye', im.size, os.path.getsize(os.path.join(OUT, 'dark_wood-dye-diff.webp')) // 1024, 'KB')

# the dark wood as a finished board shows it (Marcos, 22 Dec: "a deep multicolored detailed walnut piece", then a rosewood
# board circled: "More like this board"). Read off that photo: a deep red brown, its light and dark only 15 to 20 % from the
# middle, purple-brown figure and fine fibre in the squares, a calmer, darker plank round them, gold only as a glint. So:
# each scan keeps its own colours (never one tint, never streaks laid on: "washed", "an old scratched board"), and only its
# middle and how far it strays from it are set, in log light, the extremes eased so no streak goes black or blonde
# Then quieter (Marcos, 22 Dec: "lower the contrast between the wood grain and the walnut"): the squares' spread halved
# (.85 to .42) and the frame's taken from 1.05 to .7. Under about .3 the grain goes flat and the board looks washed
#   dark_wood-rich: the squares, dark_wood in its own colours     sheesham: the frame, smoked_walnut_veneer (1 m, CC0)
import numpy as np
def _lin(a): a = a / 255.; return np.where(a <= .04045, a / 12.92, ((a + .055) / 1.055) ** 2.4)
def _srgb(l): l = np.clip(l, 0, 1); return np.where(l <= .0031308, l * 12.92, 1.055 * l ** (1 / 2.4) - .055) * 255
def grade(im, mid, spread, ease=.55):
    l = np.log(np.maximum(_lin(np.asarray(im, dtype=np.float64)), 1e-4)); d = l - np.median(l.reshape(-1, 3), 0)
    v = d.mean(2, keepdims=True); d = d * spread / (np.percentile(v, 90) - np.percentile(v, 10))
    v = d.mean(2, keepdims=True); c = d - v   # c: the colour's own stray; the darkest streaks keep little of it (they went grey, one square apart)
    d = c * (1 - .85 * np.clip(-v / ease - .3, 0, 1)) + ease * np.tanh(v / ease) * np.where(v < 0, .8, 1)
    return Image.fromarray(_srgb(np.exp(np.log(_lin(np.array(mid, float))) + d)).astype(np.uint8))
grade(Image.open(os.path.join(OUT, 'dark_wood-diff.webp')).convert('RGB'), (114, 55, 34), .42, .32).save(os.path.join(OUT, 'dark_wood-rich-diff.webp'), quality=90, method=6)
CUT = .8   # metres of the frame's sheet in a 2048 px tile (the game reads a tile as 50 cm): its figure finer than the scan's
for m, size, q in [('diff', 2048, 90), ('nor_gl', 1024, 90), ('rough', 1024, 85)]:
    f = os.path.join(SRC, f'smoked_walnut_veneer_{m}_8k.jpg')
    if not os.path.exists(f):
        urllib.request.urlretrieve(f'https://dl.polyhaven.org/file/ph-assets/Textures/jpg/8k/smoked_walnut_veneer/smoked_walnut_veneer_{m}_8k.jpg', f)
    im = Image.open(f).convert('RGB'); k = 2048 / (CUT * im.width)
    im = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    x, y = round(.25 * (im.width - 2048)), round(.35 * (im.height - 2048))
    im = im.crop((x, y, x + 2048, y + 2048))
    if m == 'diff': im = grade(grade(im, (102, 50, 30), 1.05), (102, 50, 30), .7)
    if size != 2048: im = im.resize((size, size), Image.LANCZOS)
    im.save(os.path.join(OUT, f'sheesham-{m}.webp'), quality=q, method=6)
    print('sheesham', m, os.path.getsize(os.path.join(OUT, f'sheesham-{m}.webp')) // 1024, 'KB')
