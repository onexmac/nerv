# the room in the board's lacquer (scene3d.src.js, roomSeen): the cubes' window wall (scripts/axis-cube/mirror/ref-back.jpg,
# the one Marcos marked), its render's black corners filled from their neighbours, its dust off, blurred and made small.
#   python3 scripts/red-queen/room-window.py [blur, in the picture's own pixels]
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter
R = Path(__file__).resolve().parents[2]; blur = float(sys.argv[1]) if len(sys.argv) > 1 else 7
im = np.asarray(Image.open(R / 'scripts/axis-cube/mirror/ref-back.jpg').convert('RGB')).astype(float); H, W = im.shape[:2]
for x0, x1, y0, y1 in [(0, 84, 0, 74), (1674, W, 0, 64), (1694, W, 988, H), (0, 24, 1040, H)]:
    ys, xs = np.mgrid[y0:y1, x0:x1]; sx = x1 if x0 == 0 else x0 - 1; sy = y1 if y0 == 0 else y0 - 1
    dx = np.abs(xs - sx)[..., None] + 1.; dy = np.abs(ys - sy)[..., None] + 1.
    im[y0:y1, x0:x1] = (im[y0:y1, sx][:, None] / dx + im[sy, x0:x1][None] / dy) / (1 / dx + 1 / dy)
g = Image.fromarray(im.clip(0, 255).astype('uint8')).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.GaussianBlur(blur))
g.resize((768, 432), Image.LANCZOS).save(R / 'public/kit/red-queen/tex/room-window.webp', quality=84)
