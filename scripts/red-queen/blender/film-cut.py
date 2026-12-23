# film-cut.py <graded png dir> <out png dir>: the film cut where Marcos drew it (23 Dec), 450x1058 out of the 640x1280
# rendered, from 94,106, moving where those lines cut a piece in half. It opens a touch wider, the bishop on the far left
# and the knight on the far right both whole, and settles on the left while the bishop plays there ("Can you do the same
# for the pieces on the left at the beginning of the puzzle and then go to the queen"); it drifts right with the pawn for
# her crowning, on the far right ("Let's do the drift approach"), and is on his lines as she lands the checkmate, to the
# end. Between pixels, or a drift this slow ticks from one to the next.
import os, sys
from multiprocessing import Pool
from PIL import Image
SRC, OUT = sys.argv[1:3]; W, H = 450, 1058
# frame it leaves, frame it is there, left edge, top edge, width of the cut
KEYS = [(0, 0, 32, 34, 520), (8, 44, 36, 106, 450), (102, 164, 160, 106, 450), (203, 224, 94, 106, 450)]
def ease(a, b, f): k = 1 if f >= b else max(0, (f - a) / (b - a)); return k * k * k * (k * (k * 6 - 15) + 10)
def cut(n):
    f = int(n[:3]); v = list(KEYS[0][2:])
    for a, b, *to in KEYS[1:]: k = ease(a, b, f); v = [p + (q - p) * k for p, q in zip(v, to)]
    x, y, w = v; s = w / W
    Image.open(f'{SRC}/{n}').convert('RGB').transform((W, H), Image.AFFINE, (s, 0, x, 0, s, y), Image.BICUBIC).save(f'{OUT}/{n}', compress_level=1)
if __name__ == '__main__':
    os.makedirs(OUT, exist_ok=True)
    with Pool(4) as p: p.map(cut, sorted(n for n in os.listdir(SRC) if n[:3].isdigit()))
