# Cuts the three looks Marcos is trying in eva01 (28 Dec: "Let's try both eva01 abc"): A, concrete and graphic; B, snow
# and graphic with 0195's flat black shadows; C, the desert painted in oil. Each look came from its style frame in four
# Weave runs: the far plate (the frame with her, the spikes and the near walls painted out), the near walls alone on
# white, and two transparent key-pose sheets of HER in that look (eight poses each, two rows of four):
#   sheet 1, the cross: hang, coil, push-off, the spin starting upright, mid-spin, flat like a swimmer, the swimmer's
#            roll, the kick in, feet first
#   sheet 2: landing on the far wall, settling there, the cat crouch, the spring straight up, the catch, the hold, hurt,
#            the hang at rest
# (Marcos: "She does one spin from her vertical position to an almost horizontal spin then a roll like a swimmer to get
# ready to kick in and hang from the next wall"; the hop "cat like no spin there"). The poses are keys, not a clip:
# ninja.js plays them with anime timing (hold, snap, ease into the wall), moving and turning each drawing smoothly
# between keys at the screen's frame rate (lab/paint/looks.js has the timing).
#
#   python3 scripts/ninja-tower/paint/looks.py <dir with X_s1.png, X_s2.png, X_bg.png, X_walls.png> [ABC]
#
# Writes lib/ninja-tower/lab/paint/look_<x>.webp and .json (her atlas: each pose cropped to herself, the hang 300 px
# tall, with the column of her body that meets the wall, read past any cast shadow), look_<x>.jpg (the far plate) and
# look_<x>_walls.jpg (the walls, each stretched to fill paint.js's EDGE strip at the painting size, the middle flat).
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = sys.argv[1]
STYLES = sys.argv[2] if len(sys.argv) > 2 else "ABC"
OUT = os.path.join(os.path.dirname(__file__), "../../../lib/ninja-tower/lab/paint")
PW, PH, EDGE = 1080, 1935, 0.175          # paint.js's painting size and strip share (as plates.py)
HANG_PX = 300
NAMES = {"1_1": "hang", "1_2": "coil", "1_3": "push", "1_4": "spin1", "1_5": "spin2", "1_6": "flat", "1_7": "roll",
         "1_8": "kick", "2_1": "land", "2_2": "settle", "2_3": "crouch", "2_4": "spring", "2_5": "catch", "2_6": "hold",
         "2_7": "hurt"}
# GPT drew a strip of wall beside some poses: which side, per pose (A drew none, only her cast shadows, which stay)
STRIP = {"B1_1": "L", "B1_2": "L", "C1_1": "L", "C2_1": "R", "C2_2": "R", "C2_3": "L", "C2_4": "L", "C2_5": "L",
         "C2_6": "L", "C2_7": "L", "C2_8": "L"}


def components(a):
    H = a.shape[0]
    lab, _ = ndimage.label(ndimage.binary_dilation(a[..., 3] > 24, iterations=6))
    boxes = []
    for i, sl in enumerate(ndimage.find_objects(lab)):
        if (lab[sl] == i + 1).sum() < 3000: continue
        y0, y1, x0, x1 = sl[0].start, sl[0].stop, sl[1].start, sl[1].stop
        if y1 - y0 > 0.62 * H:       # two poses joined through their strips: split at the emptiest row near the middle
            cnt = (a[int(0.4 * H):int(0.6 * H), x0:x1, 3] > 24).sum(axis=1)
            ys = int(0.4 * H) + int(np.argmin(cnt))
            boxes += [[x0, y0, x1, ys, i + 1], [x0, ys, x1, y1, i + 1]]
        else:
            boxes.append([x0, y0, x1, y1, i + 1])
    boxes.sort(key=lambda b: (0 if (b[1] + b[3]) / 2 < H / 2 else 1, b[0]))
    return lab, boxes


def red(p):
    r, g, b = (p[..., i].astype(int) for i in range(3))
    return (r > 95) & (r > 2.3 * g) & (r > 2.3 * b)


def fit(y, x):
    A = np.vstack([y, np.ones_like(y)]).T
    s, *_ = np.linalg.lstsq(A, x, rcond=None)
    r = np.abs(A @ s - x)
    k = r < np.percentile(r, 70) + 1
    s, *_ = np.linalg.lstsq(A[k], x[k], rcond=None)
    return s


def unstrip(p, side):
    """the strip: rows whose first opaque run is narrow (strip, then air) give its outer and inner edges as lines; every
    pixel between them, over the rows it spans, goes, but for her red where she touches it and its ink"""
    q = p[:, ::-1].copy() if side == "R" else p.copy()
    al = q[..., 3] > 60
    h, w = al.shape
    ys, xo, xi = [], [], []
    for y in range(h):
        xs = np.nonzero(al[y])[0]
        if not len(xs): continue
        s = e = xs[0]
        while e + 1 < w and al[y, e + 1]: e += 1
        ys.append(y); xo.append(s); xi.append(e + 1)
    ys, xo, xi = map(np.array, (ys, xo, xi))
    narrow = (xi - xo < 70) & (xi - xo >= 4)
    so, si = fit(ys[narrow], xo[narrow]), fit(ys[narrow], xi[narrow])
    on = np.abs(xo - (so[0] * ys + so[1])) <= 5          # rows where the strip is there
    y0, y1 = ys[on].min(), ys[on].max()
    keep = red(q) & al
    keep = ndimage.binary_dilation(keep, iterations=2) & ((q[..., :3].max(axis=2) < 90) | keep)
    for y in range(max(0, y0 - 2), min(h, y1 + 3)):
        xe = int(round(si[0] * y + si[1])) + 2
        row = q[y, :max(0, xe)]
        row[~keep[y, :max(0, xe)]] = 0
    return q[:, ::-1] if side == "R" else q


def tidy(p):
    al = p[..., 3] > 40
    lab, n = ndimage.label(ndimage.binary_dilation(al, iterations=2))
    sz = ndimage.sum(np.ones_like(lab), lab, range(1, n + 1))
    q = p.copy()
    q[~np.isin(lab, [i + 1 for i in range(n) if sz[i] >= max(200, 0.05 * sz.max())])] = 0
    ys, xs = np.nonzero(q[..., 3] > 10)
    return q[max(0, ys.min() - 3):ys.max() + 4, max(0, xs.min() - 3):xs.max() + 4]


def contact(im):
    """the columns of her body nearest each side over its lower half (feet, knees, hip), past any flat black shadow"""
    a = np.asarray(im)
    body = a[..., 3] > 128
    dark = (a[..., :3].max(axis=2) < 60) & body
    shadow = ndimage.binary_opening(dark, iterations=3)
    body &= ~ndimage.binary_dilation(shadow, iterations=1)
    h = body.shape[0]
    cols = np.nonzero(body[h // 2:].any(axis=0))[0]
    return [int(cols.min()), int(cols.max())] if len(cols) else [0, im.width - 1]


def walls(s):
    """each wall cut at its own inner face (the first near-white column, per row, its median) and stretched to fill the
    EDGE strip at the painting size; the middle left flat"""
    w = Image.open(os.path.join(SRC, f"{s}_walls.png")).convert("RGB")
    a = np.asarray(w).astype(int)
    white = a.min(axis=2) > 235
    W = a.shape[1]
    li = [next((x for x in range(W // 2) if white[y, x]), W // 2) for y in range(0, a.shape[0], 4)]
    ri = [next((x for x in range(W - 1, W // 2, -1) if white[y, x]), W // 2) for y in range(0, a.shape[0], 4)]
    L, R = int(np.median(li)) - 3, int(np.median(ri)) + 4
    e = int(np.ceil(PW * EDGE)) + 2
    flat = Image.new("RGB", (PW, PH), (128, 128, 128))
    flat.paste(w.crop((0, 0, L, w.height)).resize((e, PH), Image.LANCZOS), (0, 0))
    flat.paste(w.crop((R, 0, W, w.height)).resize((e, PH), Image.LANCZOS), (PW - e, 0))
    flat.save(os.path.join(OUT, f"look_{s.lower()}_walls.jpg"), quality=84, optimize=True)
    print(s, "walls cut at", L, R, "of", W)


for s in STYLES:
    poses = {}
    for n in "12":
        a = np.asarray(Image.open(os.path.join(SRC, f"{s}_s{n}.png")).convert("RGBA"))
        lab, boxes = components(a)
        assert len(boxes) == 8, f"{s}{n}: {len(boxes)} poses"
        for j, (x0, y0, x1, y1, li) in enumerate(boxes):
            key = f"{n}_{j + 1}"
            if key not in NAMES: continue
            p = a[y0:y1, x0:x1].copy()
            p[lab[y0:y1, x0:x1] != li] = 0
            if f"{s}{key}" in STRIP: p = unstrip(p, STRIP[f"{s}{key}"])
            poses[NAMES[key]] = Image.fromarray(tidy(p))
    # each sheet at its own scale, its hang 300 tall (sheet 1's hang, sheet 2's hold)
    k1, k2 = HANG_PX / poses["hang"].height, HANG_PX / poses["hold"].height
    small = {}
    for key, nm in NAMES.items():
        im = poses[nm]; k = k1 if key[0] == "1" else k2
        small[nm] = im.resize((round(im.width * k), round(im.height * k)), Image.LANCZOS)
    AW = 2048; x = y = rowh = 0; rects = {}
    for nm, im in small.items():
        if x + im.width > AW: x = 0; y += rowh + 2; rowh = 0
        rects[nm] = (x, y, im.width, im.height); x += im.width + 2; rowh = max(rowh, im.height)
    atlas = Image.new("RGBA", (AW, y + rowh))
    for nm, im in small.items(): atlas.paste(im, rects[nm][:2])
    atlas.save(os.path.join(OUT, f"look_{s.lower()}.webp"), quality=88, method=6)
    meta = {"u": 38 / HANG_PX, "f": {nm: {"r": list(rects[nm]), "ct": contact(small[nm])} for nm in small}}
    json.dump(meta, open(os.path.join(OUT, f"look_{s.lower()}.json"), "w"))
    bg = Image.open(os.path.join(SRC, f"{s}_bg.png")).convert("RGB")
    bg.save(os.path.join(OUT, f"look_{s.lower()}.jpg"), quality=86, optimize=True)
    walls(s)
    print(s, "atlas", atlas.size, os.path.getsize(os.path.join(OUT, f"look_{s.lower()}.webp")))
