# film-cut.py <graded png dir> <out png dir>: the film cut where Marcos drew it (23 Dec), 450x1058 out of the 640x1280
# rendered, from 94,106; and while the pawn is crowned on the far right, where those lines cut her in half, the cut
# drifts right with her and is back on them as she lands the checkmate ("Let's do the drift approach"). Between pixels, or a drift
# this slow ticks from one to the next.
import os, sys
from multiprocessing import Pool
from PIL import Image
SRC, OUT = sys.argv[1:3]; X, Y, W, H = 94, 106, 450, 1058
FAR, GO, THERE, BACK, HOME = 66, 114, 164, 203, 224   # px to the right; the frames it leaves, arrives, turns back, is home (she hops back in as it turns)
def ease(a, b, f): k = min(1, max(0, (f - a) / (b - a))); return k * k * k * (k * (k * 6 - 15) + 10)
def cut(n):
    x = X + FAR * (ease(GO, THERE, int(n[:3])) - ease(BACK, HOME, int(n[:3])))
    im = Image.open(f'{SRC}/{n}').convert('RGB')
    (im.crop((X, Y, X + W, Y + H)) if x == X else im.transform((W, H), Image.AFFINE, (1, 0, x, 0, 1, Y), Image.BICUBIC)).save(f'{OUT}/{n}', compress_level=1)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p: p.map(cut, sorted(n for n in os.listdir(SRC) if n[:3].isdigit()))
