# The crimson king's tray (Marcos, 20 Dec: "Red queen lesson 5 is broken. Nobody knows what to do"): his red square
# stands under him, so his tray has none, and no pocket either: the ledge closed from frame to frame. Not rendered,
# composed from tray 01's renders (python3 scripts/red-queen/blender/tray-k.py): the camera is orthographic and straight
# down the board's length, so a1-b1 closed is c1-d1's plank seen in a mirror, bookmatched at the middle; the light falls
# off from the window on the left, so the mirrored half is lifted by a ramp, matched to the rim under it at the frame
# and to the plank it meets at the middle. The seam where the red pocket's wall was is carried over by the grain, which
# runs across. Every render the game reads: the flat tray (board/), the relit layers and the won ones (relit/).
import numpy as np
from PIL import Image
R = 'public/kit/red-queen/'
def compose(src_path, out_path):
    im = Image.open(src_path); mode = im.mode; a = np.asarray(im.convert('RGBA')).astype(float)
    h, w = a.shape[:2]; y0 = int(h * .7); c = w // 2; x0 = round(w * 84 / 1032)
    top, bot = y0 + 6, y0 + 196
    src = a[top:bot, c:w - x0][:, ::-1].copy(); W = src.shape[1]
    gl = a[bot + 2:bot + 10, x0 + 6:x0 + 46, :3].mean((0, 1)) / np.maximum(src[-8:, 6:46, :3].mean((0, 1)), 1)
    t = np.linspace(1, 0, W)[None, :, None]
    src[:, :, :3] *= 1 + (gl[None, None, :] - 1) * t
    out = a.copy(); out[top:bot, x0:x0 + W] = src
    for x in range(c - 12, c + 1): out[top:bot, x] = out[top:bot, c - 13]
    for x in range(c + 1, c + 14): out[top:bot, x] = out[top:bot, c + 14]
    Image.fromarray(np.clip(out, 0, 255).astype('uint8')).convert(mode).save(out_path, quality=92, method=6)
for th in ('light', 'dark'):
    compose(f'{R}board/{th}-01.webp', f'{R}board/{th}-k.webp')
    for won in ('', 'w'):
        for n in ('room', 'c', 'l', 'r', 'f', 'b'):
            compose(f'{R}relit/{th}-01{won}-{n}.webp', f'{R}relit/{th}-k{won}-{n}.webp')
print('tray k: board/*-k.webp, relit/*-k*.webp')
