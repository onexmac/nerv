# TOASTD's art, from Weave's sheets to the game's atlases. It finds each drawing by its transparency, measures it, scales
# it and packs it: nothing here draws or retouches a picture. Three kinds of sheet come in:
#   - drawn on grey and cut by Weave (Bria): the clean ones. What the paper left in the half-seen hairs is taken out.
#   - drawn on a transparent background: a soft edge and a film of dirt come with it, so the edge is tightened. Never
#     ask for these again.
#   - light on black (the effects): how bright it is, is how much of it there is.
#
#   python3 -I scripts/toastd/pack.py <sheets dir> <out dir>
#     → <out>/*.webp and <out>/atlas.json: per frame its texture, box, anchor and pixels per world unit, and the boxes
#       the kit's pieces collide with, measured from their own outline
import json, os, sys
from collections import deque
from concurrent.futures import ThreadPoolExecutor
import numpy as np
from PIL import Image, ImageFilter, ImageOps

SRC, OUT = sys.argv[1], sys.argv[2]
os.makedirs(OUT, exist_ok=True)
PX = 3.25           # atlas pixels per world unit (a phone shows about 3.27)
KIT = 8.34          # sheet pixels per world unit: the kit's long block is 200 units
PAD = 5             # the rim light looks a few pixels past a drawing, never into its neighbour

def tighten(im):
    a = np.asarray(im.convert("RGBA")).copy()
    a[..., 3] = (np.clip((a[..., 3].astype(np.float32) - 70) / 110, 0, 1) * 255).astype(np.uint8)
    return Image.fromarray(a, "RGBA")

def unpaper(im, paper):
    a = np.asarray(im.convert("RGBA")).astype(np.float32)
    k = a[..., 3:] / 255
    half = (k > 0.03) & (k < 0.985)
    rgb = np.where(half, (a[..., :3] - (1 - k) * np.array(paper, np.float32)) / np.maximum(k, 0.12), a[..., :3])
    return Image.fromarray(np.concatenate([np.clip(rgb, 0, 255), a[..., 3:]], 2).astype(np.uint8), "RGBA")

# his coat in the first, approved drawings: how light its shadows, its middle and its lights are
COAT = (30, 47, 59)

def grade(im):
    """The same coat and the same scarf on every sheet: each came back a little lighter or greyer than the last, and he
    flickered from one move to the next. Only the tone moves, by the sheet's own darks; no line does, and his fur stays."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32).copy()
    c = a[..., :3]
    L, hi, lo = c.mean(2), c.max(2), c.min(2)
    own = np.percentile(L[(a[..., 3] > 250) & (L < 115) & (hi - lo < 40)], (10, 50, 85))
    k = np.interp(L, [0, *own, own[2] + 75, 205, 255], [0, *COAT, COAT[2] + 88, 205, 255]) / np.maximum(L, 1)
    even = c * k[..., None]
    # the scarf: orange, and only orange. Its white comes out, its red stays
    span = np.maximum(hi - lo, 1); hue = (c[..., 1] - c[..., 2]) / span
    w = np.clip((span - 70) / 45, 0, 1) * np.clip((hue - 0.16) / 0.1, 0, 1) * np.clip((0.62 - hue) / 0.1, 0, 1) * (c[..., 0] >= hi - 0.5) * np.clip((L - 95) / 30, 0, 1)
    out = c - lo[..., None] * 0.68 * np.clip((lo[..., None] - 20) / 40, 0, 1)
    out *= (np.minimum(hi, 212) / np.maximum(out.max(2), 1))[..., None]
    a[..., :3] = np.clip(even * (1 - w[..., None]) + out * w[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")

def blocks(a):
    """The flat blue blocks a sheet stands him on, as Weave's cutter leaves them: left, top, right and foot of each."""
    r, g, b = (a[..., i].astype(int) for i in range(3))
    m = (b - r > 45) & (g - r > 25) & (a[..., 3] > 200)
    out = []
    for c in comps((m * 255).astype(np.uint8), least=48000):
        x0, y0, x1, y1 = max(0, c["x0"] - 4), max(0, c["y0"] - 4), c["x1"] + 4, c["y1"] + 4
        q = m[y0:y1, x0:x1]; low = [np.where(v)[0] for v in q[q.shape[0] // 2::5] if v.any()]
        top = np.median([np.where(q[:, i])[0][0] for i in range(0, q.shape[1], 5) if q[:, i].any()])
        out.append((x0 + int(np.median([v[0] for v in low])), y0 + int(top), x0 + int(np.median([v[-1] for v in low])) + 1, y1))
    return sorted(out, key=lambda b: (b[1] // (a.shape[0] // 2), b[0]))

def unblock(im):
    """The block out by its colour, which he has nowhere; his own outline stays as it was cut. Also, where the blocks stood."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32).copy()
    found = blocks(a)
    for l, t, r, b in found:
        m = 14; y0, y1, x0, x1 = max(0, t - m), min(a.shape[0], b + m), max(0, l - m), min(a.shape[1], r + m)
        c = a[y0:y1, x0:x1]
        blue = np.median(a[t + 40:t + 100, (l + r) // 2 - 20:(l + r) // 2 + 20, :3].reshape(-1, 3), 0)
        k = np.clip((c[..., 2] - c[..., 0] - 4) / ((blue[2] - blue[0] - 4) * 0.93), 0, 1)[..., None]
        own = np.where(k < 0.97, (c[..., :3] - k * blue) / np.maximum(1 - k, 0.03), c[..., :3])
        c[..., :3] = np.clip(np.where(k > 0.08, np.minimum(own, c[..., :3]), c[..., :3]), 0, 255)
        al = c[..., 3] * (1 - k[..., 0]); H, W = al.shape; h = 5
        # the hairline around it goes too, but for what he covers
        yy, xx = np.arange(y0, y1), np.arange(x0, x1)
        al[np.ix_(np.abs(yy - t) <= h, ~((a[max(0, t - 12), x0:x1, 3] > 120) | (al[min(H - 1, t + 12 - y0)] > 120)))] = 0
        for x in (l, r):
            keep = (al[:, np.clip(x - 12 - x0, 0, W - 1)] > 120) | (al[:, np.clip(x + 12 - x0, 0, W - 1)] > 120) | (yy < t - h)
            al[np.ix_(~keep, np.abs(xx - x) <= h)] = 0
        al[np.ix_(np.abs(yy - b) <= h + 8, (xx >= l - h) & (xx <= r + h))] = 0
        c[..., 3] = al
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"), found

def unpole(im):
    """The thin blue pole he swings on, out by its colour, and the hairline down both its sides. Also, where each one stood."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32).copy()
    top, out = a[:im.height // 2], []
    r, b, al = top[..., 0], top[..., 2], top[..., 3]
    m = (b - r > 45) & (al > 200)
    for i in range(4):
        x0 = i * im.width // 4; cols = np.where(m[:, x0:x0 + im.width // 4].sum(0) > 200)[0]
        l, rr = x0 + int(cols[0]), x0 + int(cols[-1]) + 1
        c = top[:, l - 22:rr + 22]; blue = np.median(top[..., :3][:, l + 8:rr - 8][m[:, l + 8:rr - 8]], 0)
        k = np.clip((c[..., 2] - c[..., 0] - 4) / ((blue[2] - blue[0] - 4) * 0.9), 0, 1)
        own = np.where(k[..., None] < 0.97, (c[..., :3] - k[..., None] * blue) / np.maximum(1 - k[..., None], 0.03), c[..., :3])
        c[..., :3] = np.clip(np.where(k[..., None] > 0.08, np.minimum(own, c[..., :3]), c[..., :3]), 0, 255)
        w = rr - l; bare = k[:, 22 + w // 4:22 + w - w // 4].min(1) > 0.85
        was = c[..., 3].copy(); c[..., 3] = was * (1 - k)
        # where nothing of him crosses it, the hairline goes with it; where he touches its side, his own line stays
        for side, near, far in ((slice(14, 27), 16, 6), (slice(22 + w - 5, 22 + w + 8), 22 + w + 6, 22 + w + 16)):
            gone = bare & (was[:, far] < 120)
            c[np.ix_(gone, range(side.start, side.stop), [3])] = 0
        out.append((l + rr) / 2)
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"), out

def unblade(im):
    """The flat blue of his sword out by its colour: him without it, and the blade alone, how blue it is being how much of it
    there is. The game paints it as light. The hairline it had goes with it; his own lines stay."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32).copy()
    r, g, b, al = (a[..., i].copy() for i in range(4))
    m = (b - r > 45) & (g - r > 20) & (al > 200)
    if m.sum() < 400: return im, Image.new("RGBA", im.size)
    blue = np.median(a[m][:, :3], 0)
    k = np.clip((b - r - 6) / ((blue[2] - blue[0] - 6) * 0.86), 0, 1) * (g > r - 4)
    # only the blade's own blue: a cool glint on the gun is nobody's blade
    k *= np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    own = np.where(k[..., None] < 0.97, (a[..., :3] - k[..., None] * blue) / np.maximum(1 - k[..., None], 0.03), a[..., :3])
    left = al * (1 - k)
    # what's left along its edge is only a line, unless it belongs to something thicker
    solid = Image.fromarray(np.clip(left, 0, 255).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(13))
    near = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(17))) > 0
    left = np.where(near, np.minimum(left, np.asarray(solid)), left)
    a[..., :3] = np.clip(np.where(k[..., None] > 0.08, np.minimum(own, a[..., :3]), a[..., :3]), 0, 255); a[..., 3] = left
    w = np.full(a.shape, 255, np.float32); w[..., 3] = al * k
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"), Image.fromarray(w.astype(np.uint8), "RGBA")

def load(name):
    # the sheets as they came, or as the backup keeps them
    p = f"{SRC}/{name}.png"
    return Image.open(p if os.path.exists(p) else p[:-3] + "webp")

def light(im, full=245):
    # `full` is how bright it has to be to hide what's behind: low for a thing with a body, high for smoke and fire
    a = np.asarray(im.convert("RGB")).astype(np.float32)
    k = np.clip((a.max(2, keepdims=True) - 9) / (full - 9), 0, 1)
    return Image.fromarray(np.concatenate([np.clip(a / np.maximum(k, 0.04), 0, 255), k * 255], 2).astype(np.uint8), "RGBA")

def comps(alpha, step=4, thr=36, least=500):
    s = alpha[::step, ::step] > thr
    H, W = s.shape
    seen = np.zeros_like(s)
    out = []
    for y, x in zip(*np.where(s)):
        if seen[y, x]: continue
        q = deque([(y, x)]); seen[y, x] = True
        y0 = y1 = y; x0 = x1 = x; n = 0; sx = sy = 0
        while q:
            j, i = q.popleft(); n += 1; sx += i; sy += j
            y0 = min(y0, j); y1 = max(y1, j); x0 = min(x0, i); x1 = max(x1, i)
            for v in (j - 1, j, j + 1):
                for u in (i - 1, i, i + 1):
                    if 0 <= v < H and 0 <= u < W and s[v, u] and not seen[v, u]:
                        seen[v, u] = True; q.append((v, u))
        if n * step * step >= least:
            out.append(dict(x0=int(x0 * step), y0=int(y0 * step), x1=int((x1 + 1) * step), y1=int((y1 + 1) * step), n=int(n * step * step), cx=sx / n * step, cy=sy / n * step))
    return out

def tight(im, box, m=4):
    x0, y0, x1, y1 = box
    x0 = max(0, x0 - 8); y0 = max(0, y0 - 8); x1 = min(im.width, x1 + 8); y1 = min(im.height, y1 + 8)
    c = im.crop((x0, y0, x1, y1))
    a = np.asarray(c.getchannel("A")) > 24
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    return c.crop((max(0, xs[0] - m), max(0, ys[0] - m), min(c.width, xs[-1] + 1 + m), min(c.height, ys[-1] + 1 + m)))

# a page is squeezed on the side while the next one is measured
PRESS, pages = ThreadPoolExecutor(2), []

class Atlas:
    """Shelves, tallest first."""
    def __init__(self, name, width): self.name, self.w, self.items = name, width, []
    def add(self, key, im, meta): self.items.append((key, im, meta))
    def pack(self, frames, tex, q=88):
        self.items.sort(key=lambda t: -t[1].height)
        x = y = PAD; shelf = 0; place = []
        for key, im, meta in self.items:
            if x + im.width + PAD > self.w: x = PAD; y += shelf + PAD * 2; shelf = 0
            place.append((x, y)); shelf = max(shelf, im.height); x += im.width + PAD * 2
        H = y + shelf + PAD
        sheet = Image.new("RGBA", (self.w, H), (0, 0, 0, 0))
        for (key, im, meta), (px, py) in zip(self.items, place):
            sheet.paste(im, (px, py))
            frames[key] = dict(t=tex, x=px, y=py, w=im.width, h=im.height, **meta)
        to = os.path.join(OUT, self.name + ".webp")
        def save():
            sheet.save(to, quality=q, alpha_quality=92, method=6)
            print(os.path.basename(to), sheet.size, os.path.getsize(to) // 1024, "KB")
        pages.append(PRESS.submit(save))
        return [self.w, H]

def shrink(im, k):
    # by premultiplied colour, so an edge never picks up what lies under the empty paper
    return im.convert("RGBa").resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS).convert("RGBA")

def label(s):
    """The pieces of a mask, corners touching, numbered from 1: run by run, each joined to the ones over it."""
    H, W = s.shape
    d = np.diff(np.pad(s, ((0, 0), (1, 1))).astype(np.int8), axis=1)
    (r, a), b = np.nonzero(d == 1), np.nonzero(d == -1)[1]
    up = list(range(len(r)))
    def root(i):
        while up[i] != i: up[i] = up[up[i]]; i = up[i]
        return i
    first = np.searchsorted(r, np.arange(H + 1))
    for y in range(1, H):
        i, end, j, stop = first[y - 1], first[y], first[y], first[y + 1]
        while i < end and j < stop:
            if a[j] <= b[i] and a[i] <= b[j]: up[root(j)] = root(i)
            if b[i] < b[j]: i += 1
            else: j += 1
    who = np.array([root(i) for i in range(len(r))], int)
    ids, num = np.unique(who, return_inverse=True)
    lab = np.zeros((H, W + 1), np.int64)
    np.add.at(lab, (r, a), num + 1); np.add.at(lab, (r, b), -(num + 1))
    return np.cumsum(lab, axis=1)[:, :W], len(ids)

def cells(im, cols, rows, cut=None, least=260, crumb=0.02):
    """Each cell's drawing: every piece of ink whose middle is in the cell, and nothing of its neighbours."""
    a = np.asarray(im.getchannel("A")).copy()
    if cut: a[cut - 1:cut + 1] = 0
    st = 4
    s = a[::st, ::st] > 60
    lab, n = label(s)
    ys, xs = np.nonzero(lab); on = lab[ys, xs]; c = np.maximum(1, np.bincount(on, minlength=n + 1))
    sx, sy = np.bincount(on, xs, n + 1) / c, np.bincount(on, ys, n + 1) / c
    info = [None] + [(int(c[i]) * st * st, int(sx[i] * st / (im.width / cols)), int(sy[i] * st / (im.height / rows))) for i in range(1, n + 1)]
    rgb = np.asarray(im)
    out = []
    for ry in range(rows):
        for rx in range(cols):
            mine = [k for k in range(1, n + 1) if info[k][1] == rx and info[k][2] == ry]
            if not mine: out.append(None); continue
            big = max(info[k][0] for k in mine)
            keep = []
            for k in mine:
                if info[k][0] < least: continue
                if info[k][0] < big * crumb:
                    # a torn bit of scarf stays; a grey crumb goes
                    m = lab == k; col = rgb[::st, ::st, :3][m].astype(int).mean(0)
                    if col[0] - col[2] < 70: continue
                keep.append(k)
            m = np.isin(lab, keep)
            for _ in range(2):
                d = m.copy(); d[1:] |= m[:-1]; d[:-1] |= m[1:]; d[:, 1:] |= m[:, :-1]; d[:, :-1] |= m[:, 1:]; m = d
            ys = np.where(m.any(1))[0]; xs = np.where(m.any(0))[0]
            y0, y1, x0, x1 = ys[0] * st, min(im.height, (ys[-1] + 1) * st), xs[0] * st, min(im.width, (xs[-1] + 1) * st)
            big_m = np.repeat(np.repeat(m[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], st, 0), st, 1)[:y1 - y0, :x1 - x0]
            c = rgb[y0:y1, x0:x1].copy()
            if cut and y0 < cut < y1: c[:cut - y0, :, 3] = 0
            c[..., 3] = np.where(big_m, c[..., 3], 0)
            out.append((Image.fromarray(c, "RGBA"), int(x0), int(y0)))
    return out

def trim(p):
    im, x0, y0 = p
    a = np.asarray(im.getchannel("A")) > 20
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    l, t = max(0, xs[0] - 3), max(0, ys[0] - 3)
    return im.crop((l, t, min(im.width, xs[-1] + 4), min(im.height, ys[-1] + 4))), x0 + int(l), y0 + int(t)

def hold(im, how):
    """Where a drawing is held, in its own pixels: by its feet, by the paws on the wall or the ceiling, or by its weight."""
    a = np.asarray(im.getchannel("A")) > 110
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]; n = a.sum()
    cx, cy = (a.sum(0) * np.arange(a.shape[1])).sum() / n, (a.sum(1) * np.arange(a.shape[0])).sum() / n
    if how == "feet":
        f = np.where(a[ys[-1] - max(4, int(a.shape[0] * 0.05)):].any(0))[0]
        return (f[0] + f[-1]) / 2, ys[-1] - 1
    if how == "flat": return cx, ys[-1] - 1
    if how == "core":
        # what's left of him when everything thin is worn away: his body, never the crescents he throws or his scarf
        b = np.asarray(im.getchannel("A").resize((im.width // 4, im.height // 4)).point(lambda v: 255 * (v > 110)).filter(ImageFilter.MinFilter(23))) > 0
        if b.any(): y, x = np.where(b); return x.mean() * 4 + 2, y.mean() * 4 + 2
    if how == "ceil":
        f = np.where(a[ys[0]:ys[0] + max(4, int(a.shape[0] * 0.04))].any(0))[0]
        return (f[0] + f[-1]) / 2, ys[0] + 1
    if how == "left": return xs[0] + 1, cy
    return cx, cy

def outline(im, slices):
    """The boxes a piece collides with, in units from its top left: per slice of its width, from its top to its foot."""
    a = np.asarray(im.getchannel("A")) > 128
    boxes = []
    ys = np.where(a.any(1))[0]; xs = np.where(a.any(0))[0]
    top = np.median([np.where(a[:, c])[0][0] for c in range(xs[0] + 6, xs[-1] - 6, 4) if a[:, c].any()])
    for f0, f1 in slices:
        c0, c1 = int(xs[0] + (xs[-1] - xs[0]) * f0), int(xs[0] + (xs[-1] - xs[0]) * f1)
        feet = [np.where(a[:, c])[0][-1] for c in range(c0 + 2, c1 - 2, 3) if a[:, c].any()]
        boxes.append([round(c0 / PX, 1), round(float(top) / PX, 1), round((c1 - c0) / PX, 1), round((float(np.median(feet)) - float(top)) / PX, 1)])
    return boxes

ROWS = {
    "O": [["long", "mid", "small", "col"], ["ledge", "short", "collar", "crate"], ["spikes", "spikes3", "saw", "mine", "-"]],
    "B": [["long", "mid", "small", "col"], ["ledge", "short", "collar", "crate"], ["spikes", "spikes3", "coil", "mine", "-"]],
    "R": [["long", "mid", "small", "col"], ["ledge", "short", "collar", "crate"], ["spikes", "spikes3", "saw", "turret", "-"]],
}
# the floor between two rooms, as thick as the port's frame (Marcos, 30 Dec: "can we make the surrounding platform as thick?"). It's the
# walls' own drawing laid on its side: one strip looks down and is its underside, lit as the walls are, the other fills it from above; and
# along the top runs the edge of the slab he has stood on all along, straight, because he stands on it. All of it as it was painted, joined where it's dark
DECK = dict(wide=388, tall=123, big=dict(O=1.45, B=1.75, R=1.75))
def deck(w, slab, strips):
    q = PX / KIT * DECK["big"][w]
    W, H, over = round(DECK["wide"] * PX), round(DECK["tall"] * PX), 40
    def laid(strip, up):
        a = np.asarray(strip.getchannel("A")) > 128
        rim = float(np.median([np.where(r)[0][-1] for r in a[::8] if r.any()])) * q
        p = shrink(strip.rotate(90 if up else -90, expand=True), q)
        x = (p.width - W) // 2
        return np.asarray(p.crop((x, 0, x + W, p.height))).astype(np.float32), rim
    fade = lambda n, a, b: np.clip((np.arange(n) - a) / (b - a), 0, 1)[:, None, None]
    over_ = lambda under, x, y, im: Image.Image.alpha_composite(under, Image.fromarray(im.clip(0, 255).astype(np.uint8), "RGBA"), (x, y))
    # both go dark towards the middle: where they lie over one another the lighter one shows, as two coats of the same paint would
    body = np.zeros((H, W, 3), np.float32)
    up, high = laid(strips[0], True)
    top = up[round(up.shape[0] - high) + 18:][:H, :, :3]
    body[:top.shape[0]] = top * (1 - fade(top.shape[0], top.shape[0] * 0.7, top.shape[0]))
    down, rim = laid(strips[1], False)
    y = round(H - rim); low = down[:H - y, :, :3] * fade(H - y, 0, (H - y) * 0.3)
    body[y:] = np.maximum(body[y:], low)
    # nowhere darker than the slabs' own shade
    body = np.maximum(body, np.percentile(np.asarray(slab.convert("RGB")).reshape(-1, 3)[np.asarray(slab.getchannel("A")).reshape(-1) > 250], 14, axis=0))
    out = Image.new("RGBA", (W, H + over), (0, 0, 0, 0))
    out.paste(Image.fromarray(body.clip(0, 255).astype(np.uint8), "RGB"), (0, 0))
    # its underside steps up and down round the frame's foot: there the drawing's own outline is the edge
    cut = H - 40; foot = down[cut - y:][:H + over - cut]
    out.paste(Image.fromarray(foot.astype(np.uint8), "RGBA"), (0, cut))
    # the slab's edge, once each way: they meet behind a port
    s = np.asarray(shrink(slab, PX / KIT)).astype(np.float32); first = int(np.where((s[..., 3] > 128).any(1))[0][0])
    s = s[first:]; s[..., 3:] *= 1 - fade(s.shape[0], 10, 56)
    over_(out, 0, 0, s); over_(out, W - s.shape[1], 0, s[:, ::-1])
    return out, dict(ax=round(W / 2, 1), ay=0, s=PX)
frames, solid, textures = {}, {}, []
for w in "OBR":
    im = tighten(load(f"kit{w}"))
    cs = [c for c in comps(np.asarray(im.getchannel("A"))) if c["n"] > 20000]
    assert len(cs) == 13, (w, len(cs))
    cs.sort(key=lambda c: (c["y0"] + c["y1"]) / 2)
    at = Atlas("kit" + w, 1300)
    k = PX / KIT
    i = 0
    for row in ROWS[w]:
        part = sorted(cs[i:i + len(row)], key=lambda c: c["x0"]); i += len(row)
        for name, c in zip(row, part):
            # the kit's old round door, which the hydrant took over from
            if name == "-": continue
            p = shrink(tight(im, (c["x0"], c["y0"], c["x1"], c["y1"])), k)
            at.add(f"{w}.{name}", p, dict(ax=round(p.width / 2, 1), ay=round(p.height / 2, 1), s=PX))
            if name in ("long", "mid", "small", "col", "crate"): solid[f"{w}.{name}"] = outline(p, [(0, 1)])
            if name in ("ledge", "short"): solid[f"{w}.{name}"] = outline(p, [(0.42, 1), (0, 0.42)])
    walls = tighten(load(f"walls{w}"))
    wa = np.asarray(walls.getchannel("A"))
    strips = sorted([c for c in comps(wa) if c["n"] > 200000], key=lambda c: c["x0"])
    assert len(strips) == 2, (w, len(strips))
    for n, c in enumerate(strips):
        full = walls.crop((c["x0"], 0, min(walls.width, c["x1"] + 6), walls.height))
        # the wall's edge: where its lit side usually stands, in units from the strip's left
        a = np.asarray(full.getchannel("A")) > 128
        edge = float(np.median([np.where(r)[0][-1] for r in a[::8] if r.any()]))
        p = shrink(full, k)
        at.add(f"{w}.wall{n}", p, dict(ax=round(edge * k, 1), ay=0, s=PX))
    at.add(f"{w}.deck", *deck(w, [tight(im, (c["x0"], c["y0"], c["x1"], c["y1"])) for c in sorted(cs[:4], key=lambda c: c["x0"])[:1]][0], [walls.crop((c["x0"], 0, min(walls.width, c["x1"] + 6), walls.height)) for c in strips]))
    size = at.pack(frames, len(textures))
    textures.append(dict(name="kit" + w, size=size))
for w in "OBR":
    im = load(f"far{w}").convert("RGB").resize((1080, 1920), Image.LANCZOS)
    im.save(f"{OUT}/far{w}.webp", quality=80, method=6)
    frames[f"{w}.far"] = dict(t=len(textures), x=0, y=0, w=1080, h=1920, ax=540, ay=960, s=PX)
    textures.append(dict(name="far" + w, size=[1080, 1920]))
    print("far" + w, os.path.getsize(f"{OUT}/far{w}.webp") // 1024, "KB")

# the dog: 86 units from his soles to the tip of his ear, big enough for his face to be read
DOG = 8.1
SHEETS = [
    ("q1", 5, 3, None, "idle0 idle1 - idle2 look dip crush pancake burst! smear! - rebound settle blow win", "feet"),
    ("q2", 5, 3, None, "fly0 fly1 fly2 brake blown ball0 ball1 ball2 ball3 panic0 panic1 hurt air0 air45 air90", "mass"),
    ("q3", 5, 3, 1437, "aim90 aim60 aim30 aim0 kick - - - - - ceil0 ceil45 ceil90 ceilkick reload", "feet"),
    ("q4", 5, 3, None, "slamW slung0 slung1 slung2 - leapW! slamC hang0 hang1 hang2 windC leapC! up! dive! splat", "feet"),
]
HOLD = dict(ceil0="ceil", ceil45="ceil", ceil90="ceil", ceilkick="ceil", hang0="ceil", hang1="ceil", hang2="ceil", slamC="ceil", windC="ceil",
            slamW="left", pancake="flat", splat="flat", kick="flat", win="flat")
# Weave drew him larger on the wall and smaller under the ceiling: every head the same size again
EVEN = dict(ceil0=1.2, ceil45=1.2, ceil90=1.2, ceilkick=1.2, hang0=1.1, hang1=1.1, hang2=1.1, windC=1.1, up=1.22, dive=1.08, rise=0.91, skid=1.05)
WALLS = 1 / 1.2
dog = Atlas("dog", 2048)
k = PX / DOG
for name, cols, rows, cut, names, how in SHEETS:
    for key, p in zip(names.split(), cells(tighten(load(f"{name}")), cols, rows, cut)):
        if key == "-": continue
        mass = key.endswith("!"); key = key.rstrip("!")
        im, _, _ = trim(p)
        ax, ay = hold(im, "mass" if mass else HOLD.get(key, how))
        e = k * EVEN.get(key, 1)
        dog.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
# the wall's own sheet: he holds a blue bar there, and its right edge is the wall
PAPER = (171, 160, 154)
BAR = [198, 1162, 2049, 2959]
wall = cells(grade(unpaper(load(f"wall_cut"), PAPER)), 4, 2)
for i, (key, p) in enumerate(zip("wall0 wall1 - wallkick wall90 wall45 wall00 wall-45".split(), wall)):
    if key == "-": continue
    im, x0, y0 = trim(p)
    # held at one height in every drawing: between his hand and his feet
    e = k * WALLS
    dog.add("d." + key, shrink(im, e), dict(ax=round((BAR[i % 4] - x0) * e, 1), ay=round(((560 if i < 4 else 1655) - y0) * e, 1), s=PX))
ROLL = 0.77  # he stands 914 px tall on these
# the roll: two clean sheets, him at one size in both. On the ground he's held by the lowest thing he rests on, in the air
# (and as a ball, which turns) by his middle
for sheet, names in (("roll_cut", "roll0 roll1 roll2! roll3! roll4! roll5 - rise"), ("roll2_cut", "skid - spring - tuck! quarter! - open!")):
    im0 = load(sheet)
    for key, p in zip(names.split(), cells(grade(unpaper(im0, PAPER)), 4, 2)):
        if key == "-": continue
        im, _, _ = trim(p)
        mass = key.endswith("!"); key = key.rstrip("!")
        ax, ay = hold(im, "mass" if mass else "flat")
        e = k * ROLL * EVEN.get(key, 1)
        dog.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
# on a ledge: he's pinned to its corner, so nothing slides while the drawings change. The climb by the corner itself, what
# stands up there as far from it as the game stands him (`STEP` and the rest in lib/toastd/sim.ts)
for sheet, size, side, names in (
        ("climb_cut", 0.95, 0, "catch - - - - knee tent done:14"),
        ("climb2_cut", 0.95, 0, "hang kickA kickB pull belly - - -"),
        ("edge_cut", 0.88, 2, "back:-3 back2:-3 - skate:-3 fore:-3 whirl:-3 low:-3 frozen:-3"),
        ("flail_cut", 0.84, 2, "- - - - - - - phew:-8")):
    im0, found = unblock(unpaper(load(sheet), (179, 171, 169)))
    im0 = grade(im0)
    for key, p, b in zip(names.split(), cells(im0, 4, 2), found):
        if key == "-": continue
        key, _, off = key.partition(":")
        im, x0, y0 = trim(p)
        e = k * size * EVEN.get(key, 1)
        dog.add("d." + key, shrink(im, e), dict(ax=round((b[side] - x0) * e + float(off or 0) * PX, 1), ay=round((b[1] - y0) * e, 1), s=PX))
# what a shot in the air does to him: held by his weight, since he turns with the shot and then right over
RECOIL = 0.86
for sheet, names in (("recoil_cut", "kick0 - - - - - star snap"), ("recoil2_cut", "thrown1 thrown0 over0 over1 over2 - over3 -")):
    for key, p in zip(names.split(), cells(grade(unpaper(load(sheet), (179, 170, 165))), 4, 2)):
        if key == "-": continue
        im, _, _ = trim(p)
        ax, ay = hold(im, "mass")
        e = k * RECOIL * EVEN.get(key, 1)
        dog.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
# on a chain he's held by his paws, and turns with it; against a spring wall by his soles on it; flying off it by his weight
im0, poles = unpole(unpaper(load("swing_cut"), (186, 179, 176)))
im0, found = unblock(im0)
im0 = grade(im0)
SWING = 0.9
for i, (key, p) in enumerate(zip("swing0 swing1 swing2 swing3 bounce0 bounce1 launch cruise".split(), cells(im0, 4, 2))):
    im, x0, y0 = trim(p)
    e = k * SWING
    if i < 4:
        # the paws are the topmost light thing on the pole
        a = np.asarray(im).astype(int); near = a[:, max(0, int(poles[i] - x0) - 30):int(poles[i] - x0) + 40]
        rows = np.where(((near[..., 0] > 190) & (near[..., 3] > 200)).sum(1) > 24)[0]; rows = rows[rows < rows[0] + 200]
        ax, ay = poles[i] - x0, (rows[0] + rows[-1]) / 2
    else:
        ax, ay = hold(im, "mass")
        if i < 6: ax = found[i - 4][2] - x0
    dog.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
textures.append(dict(name="dog", size=dog.pack(frames, len(textures), 90)))
# his sword: him in one drawing, the blade in others held by the same point.
# He's held by his own weight in all of them, the crescents of a smear left out, so his body stays where it is while they fly
SWORD = 0.86
sword = Atlas("sword", 2048)
def lit(atlas, key, blade, ax, ay, e):
    """The blade as light: its edge, its white-hot middle, and the glow around it, three strengths of the same shape, held where he's held."""
    if blade.getbbox() is None: return
    m, bx, by = trim((blade, 0, 0))
    m = ImageOps.expand(m.getchannel("A"), 90)
    for kind, q, z in (("b.", m, 1), ("h.", m.filter(ImageFilter.MinFilter(15)).filter(ImageFilter.GaussianBlur(1.5)), 1), ("g.", m.filter(ImageFilter.GaussianBlur(26)), 0.3)):
        w = Image.new("RGBA", q.size, (255, 255, 255, 0)); w.putalpha(q)
        box = q.point(lambda v: 255 * (v > 5)).getbbox()
        if box: atlas.add(kind + key, shrink(w.crop(box), e * z), dict(ax=round((ax - bx + 90 - box[0]) * e * z, 1), ay=round((ay - by + 90 - box[1]) * e * z, 1), s=PX * z))
# Weave drew his head smaller on two of the new pages: each page by its own size, so his head never is
GREY, WARM = (184, 175, 170), (178, 170, 165)
BLADES = (("sword_cut", GREY, 1, "sword0 - sword2 sword3 - - sword6 sword7"), ("smear_cut", GREY, 1, "slash0 - slash2 slash3 slash4 slash5 slash6 -"),
          ("wheel_cut", WARM, 1.08, "wheel0 wheel1 wheel2 wheel3 wheel4 wheel5 wheel6 wheel7"), ("show_cut", WARM, 0.98, "show0 show1 show2 show3 show4 show5 show6 show7"),
          ("wild_cut", WARM, 1.1, "wild0 wild1 wild2 wild3 wild4 wild5 wild6 wild7"))
for sheet, paper, size, names in BLADES:
    # a smear is loose crescents: every one of them stays
    for i, (key, p) in enumerate(zip(names.split(), cells(grade(unpaper(load(sheet), paper)), 4, 2, crumb=0.02 if sheet == "sword_cut" else 0))):
        if key == "-": continue
        im, x0, y0 = trim(p)
        im, blade = unblade(im)
        if key == "wheel5":
            # the crouch came with a line of shadow under it, and he does it in the air: whatever is faint and lies away from him goes
            a = np.asarray(im).copy(); firm = np.asarray(im.getchannel("A").point(lambda v: 255 * (v > 225)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(21))) > 0
            a[..., 3][~firm & (a[..., 3] < 235)] = 0; im = Image.fromarray(a, "RGBA")
        e = k * SWORD * size * EVEN.get(key, 1)
        ax, ay = hold(im, "mass" if paper is GREY else "core")
        sword.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
        lit(sword, key, blade, ax, ay, e)
# the shotgun goes round his paw, up in the air, and home on his back: on his feet, and as tall as he stands at rest
TWIRL = 0.75
for sheet, names in (("spin_cut", "twirl0 twirl1 twirl3 twirl2 twirl4 - toss -"), ("twirl_cut", "- - - - caught over home dust")):
    for key, p in zip(names.split(), cells(grade(unpaper(load(sheet), WARM)), 4, 2)):
        if key == "-": continue
        im, _, _ = trim(p)
        ax, ay = hold(im, "feet")
        e = k * TWIRL * EVEN.get(key, 1)
        sword.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
textures.append(dict(name="sword", size=sword.pack(frames, len(textures), 90)))

# the sword while he hangs from a wall or a ceiling, and his legs treading the air while he aims in the middle of a jump
hang = Atlas("hang", 2048)
def ungreen(im):
    """The wall and the ceiling were a green bar on these pages, and it shines through his paws. Nothing of his is green."""
    a = np.asarray(im).copy(); a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2])); return Image.fromarray(a, "RGBA")
def unpink(im, mouth):
    """One drawing came with a purple chin and scarf: only their colour goes back to cream and orange. His tongue stays pink."""
    a = np.asarray(im).astype(np.float32).copy(); r, g, b = a[..., 0], a[..., 1], a[..., 2]; L = (r + g + b) / 3
    k = np.clip((b - g + 6) / 20, 0, 1) * (r - g > 12)
    yy, xx = np.mgrid[:im.height, :im.width]; k *= np.clip((np.hypot((xx - mouth[0]) / 44, (yy - mouth[1]) / 40) - 0.95) / 0.1, 0, 1); deep = np.clip((r - g - 60) / 40, 0, 1) * np.clip((150 - L) / 30, 0, 1)
    light = np.stack([L * 1.09, L * 0.99, L * 0.88], 2); dark = np.stack([np.minimum(r * 1.15, 235), r * 0.5, r * 0.16], 2)
    to = light * (1 - deep[..., None]) + dark * deep[..., None]
    a[..., :3] = np.clip(a[..., :3] * (1 - k[..., None]) + to * k[..., None], 0, 255)
    return Image.fromarray(a.astype(np.uint8), "RGBA")
# on the wall: held by the bar's right edge, and as far under his paw as in the drawings he rests in
CLING, BARS, PAWS = 0.92, (185, 1112, 2055, 3028), (263, 247, 277, 266, 1350, 1350, 1352, 1350)
page = ungreen(grade(unpaper(load("cling_cut"), WARM)))
for whole in (0, 1):
    # a smear is loose crescents, every one of them stays; round a pose nothing loose does
    for i, p in enumerate(cells(page, 4, 2, crumb=0 if whole else 0.02)):
        if whole != (i in (1, 3, 5, 6)): continue
        im, x0, y0 = trim(p)
        im, blade = unblade(im)
        if i == 1: im = unpink(im, (1406 - x0, 328 - y0))
        e = k * CLING
        ax, ay = BARS[i % 4] - x0, PAWS[i] + 262 / CLING - y0
        hang.add(f"d.cling{i}", shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
        lit(hang, f"cling{i}", blade, ax, ay, e)
# under the ceiling: held by that one paw
FAN = 0.95
for key, p in zip("fan0 fan1 fan2 - - fan3 fan4 -".split(), cells(ungreen(grade(unpaper(load("fan_cut"), WARM))), 4, 2, crumb=0)):
    if key == "-": continue
    im, _, _ = trim(p)
    ax, ay = hold(im, "ceil")
    im, blade = unblade(im)
    e = k * FAN
    hang.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
    lit(hang, key, blade, ax, ay, e)
# in the air: each angle's drawings are laid over the first by his head, his arms and the gun, so only his legs move.
# Sheet, drawing, name, the first drawing of that angle, how much smaller it has to be, and where that piece of him is in it
FLOAT, HEAD = 0.80, {0: (330, 60), 2: (230, 60), 4: (400, 120)}
air = {n: cells(grade(unpaper(load(n), WARM)), 4, 2) for n in ("float_cut", "tread_cut")}
for sheet, i, key, base, z, x, y in (
        ("float_cut", 0, "lev0", 0, 1, 330, 60), ("tread_cut", 0, "lev1", 0, 0.96, 320, 21), ("tread_cut", 1, "lev2", 0, 0.96, 305, 21), ("float_cut", 1, "lev3", 0, 1, 340, 60), ("float_cut", 6, "oh", 0, 1, 325, 62),
        ("float_cut", 2, "asc0", 2, 1, 230, 60), ("tread_cut", 2, "asc1", 2, 1.04, 228, 34), ("tread_cut", 3, "asc2", 2, 1.04, 238, 36), ("float_cut", 3, "asc3", 2, 1.04, 252, 67), ("float_cut", 7, "gulp", 2, 1, 225, 82),
        ("float_cut", 4, "des0", 4, 1, 400, 120), ("tread_cut", 4, "des1", 4, 0.96, 323, 47), ("tread_cut", 5, "des2", 4, 1, 408, 98), ("float_cut", 5, "des3", 4, 0.98, 408, 125)):
    first, fx0, fy0 = trim(air["float_cut"][base])
    hx, hy = hold(first, "core"); hx += fx0 - base % 4 * 960 - HEAD[base][0]; hy += fy0 - base // 4 * 1080 - HEAD[base][1]
    im, x0, y0 = trim(air[sheet][i])
    e = k * FLOAT * z
    hang.add("d." + key, shrink(im, e), dict(ax=round((x + hx / z - (x0 - i % 4 * 960)) * e, 1), ay=round((y + hy / z - (y0 - i // 4 * 1080)) * e, 1), s=PX))
textures.append(dict(name="hang", size=hang.pack(frames, len(textures), 90)))

# The guns, what he does with them, and him with nothing on his back: five pages laid out for the cutter from the sheets Weave
# drew (guns.json says which piece of which sheet lies where, and, for the poses drawn again without the shotgun, the very
# point the old drawing was held by, so one takes the other's place without a step)
GUNS = json.load(open(f"{SRC}/guns.json"))
def unbar(im):
    """The green bar he held on to, out by its colour, and its hairline with it. Where it was: its right edge, and its foot."""
    a = np.asarray(im.convert("RGBA")).astype(np.float32).copy()
    r, g, b, al = (a[..., i].copy() for i in range(4))
    m = (g - r > 26) & (g - b > 8) & (al > 200)
    if m.sum() < 9000: return im, None, None
    bar = np.median(a[m][:, :3], 0)
    k = np.clip((g - np.maximum(r, b) - 3) / ((bar[1] - max(bar[0], bar[2]) - 3) * 0.8), 0, 1)
    k *= np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    left = al * (1 - k)
    solid = Image.fromarray(np.where(left > 215, 255, 0).astype(np.uint8)).filter(ImageFilter.MinFilter(9)).filter(ImageFilter.MaxFilter(15))
    near = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(61))) > 0
    a[..., 3] = np.where(near, np.minimum(left, np.asarray(solid)), left)
    a[..., 1] = np.minimum(a[..., 1], np.maximum(a[..., 0], a[..., 2]))
    cols, rows = np.where(m.sum(0) > m.shape[0] * 0.5)[0], np.where(m.sum(1) > m.shape[1] * 0.45)[0]
    return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8), "RGBA"), (int(cols[-1]) + 1 if len(cols) else None), (int(rows[-1]) + 1 if len(rows) else None)
def grounded(im, far=1):
    """The line of shadow under his feet: whatever is faint and lies away from him goes."""
    a = np.asarray(im).copy(); firm = np.asarray(im.getchannel("A").point(lambda v: 255 * (v > 215)).filter(ImageFilter.MinFilter(17)).filter(ImageFilter.MaxFilter(23))) > 0
    a[..., 3][~firm & (np.arange(a.shape[0])[:, None] > a.shape[0] * 0.93) & (np.arange(a.shape[1]) < a.shape[1] * far)] = 0; return Image.fromarray(a, "RGBA")
def alone(im, only=False):
    """Him, without what a neighbour left in his corner."""
    a = np.asarray(im).copy(); s = a[::4, ::4, 3] > 60; lab, n = label(s); c = np.bincount(lab.ravel(), minlength=n + 1); c[0] = 0
    big = c.argmax(); keep = np.zeros(n + 1, bool); H, W = s.shape
    for q in range(1, n + 1):
        ys, xs = np.nonzero(lab == q)
        edge = ys.min() == 0 or xs.min() == 0 or ys.max() == H - 1 or xs.max() == W - 1
        keep[q] = q == big or (not only and c[q] > 12 and not edge and c[q] < c[big] * 0.5)
    m = np.repeat(np.repeat(keep[lab], 4, 0), 4, 1)[:a.shape[0], :a.shape[1]]
    m = np.asarray(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9))) > 0
    a[..., 3] = np.where(m, a[..., 3], 0); return Image.fromarray(a, "RGBA")
# how many of a sheet's pixels make a unit, by the size of his head beside the old drawings'; and how each is held
ARMED = dict(rf90=(7.4, "feet"), rf60=(7.4, "feet"), rf30=(7.4, "feet"), rf0=(7.4, "feet"), rfdn=(7.4, "feet"), rw90=(5.9, "wall"), rw45=(5.9, "wall"), rw0=(5.9, "wall"), rwdn=(5.9, "wall"),
             rc0=(5.6, "roof"), rc45=(5.6, "roof"), rc90=(5.6, "roof"), rair0=(6.5, "core"), rair45=(6.5, "core"),
             sf70=(7.0, "feet"), sf35=(7.0, "feet"), sf0=(7.0, "feet"), sfdn=(7.0, "feet"), sc45=(5.9, "roof"), sair=(6.2, "core"), yoke=(7.2, "feet"), heavy=(7.2, "feet"), flat3=(7.4, "flat"),
             gasp=(7.3, "feet"), hoist1=(7.3, "feet"), hoist3=(6.9, "feet"), fling1=(7.3, "feet"), fling3=(7.3, "feet"), coilF=(8.2, "feet"), coilW=(6.0, "wall"), coilC=(5.9, "roof"),
             RIFLE=(13.6, "mass"), SNIPER=(8.55, "mass"), SHOTGUN=(11.2, "mass"))
arms, bare, sheets = Atlas("arms", 2048), Atlas("bare", 2048), {}
for key, q in GUNS.items():
    if key == "flung": continue
    if q["page"] not in sheets: sheets[q["page"]] = load(f"guns{q['page']}")
    x, y, w, h = q["box"]
    im = unpaper(sheets[q["page"]].crop((x, y, x + w, y + h)), (174, 166, 161))
    im, edge, foot = unbar(im)
    if key not in ("RIFLE", "SNIPER", "SHOTGUN"): im = grade(im)
    if key in ("fling1", "fling3", "sfdn", "rfdn"): im = alone(im, key == "fling1")
    if key in ARMED:
        unit, how = ARMED[key]
        im, x0, y0 = trim((im, 0, 0)); e = PX / unit
        if how in ("feet", "flat"): im, _, _ = trim((grounded(im, 0.72 if key == "rfdn" else 1), 0, 0))
        if how == "wall":
            # by the wall's edge, and halfway from his hand to his lowest foot
            a = np.asarray(im.getchannel("A")) > 110; on = np.where(a[:, :edge - x0 - 4].any(1))[0]; ax, ay = edge - x0, (on[0] + on[-1]) / 2
        elif how == "roof":
            a = np.asarray(im.getchannel("A")) > 110; f = np.where(a[max(0, foot - y0 - 12):foot - y0 + 10].any(0))[0]; ax, ay = (f[0] + f[-1]) / 2, foot - y0
        else:
            ax, ay = hold(im, how)
            # its muzzle hangs lower than his feet
            if key == "sfdn": ax, ay = hold(im.crop((0, 0, im.width // 2, im.height)).crop(im.crop((0, 0, im.width // 2, im.height)).getbbox()), "feet")
        arms.add("d." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
    else:
        im, blade = unblade(im)
        im, x0, y0 = trim((im, 0, 0)); e = PX / q["unit"]
        ax, ay = q["at"][0] - x0, q["at"][1] - y0
        # him scared, slipping and burnt go with the guns: this page is as tall as a phone is sure to take (4096)
        to = arms if key.startswith(("fear", "slip", "burn")) else bare
        to.add("n." + key, shrink(im, e), dict(ax=round(ax * e, 1), ay=round(ay * e, 1), s=PX))
        lit(to, "n." + key, blade, q["at"][0], q["at"][1], e)
textures.append(dict(name="arms", size=arms.pack(frames, len(textures), 90)))
textures.append(dict(name="bare", size=bare.pack(frames, len(textures), 90)))

bits = Atlas("bits", 2048)
# px per unit on the sheet, so each stands as tall as it should beside him
foes = cells(unpaper(load(f"foes_cut"), PAPER), 4, 3)
for key, p, u, how in zip("drone0 drone1 drone2 drone3 toaster0 toaster1 toaster2 toaster3 toast bone shell plasma".split(), foes, [12.6] * 4 + [11.6] * 4 + [15, 15, 15, 15], ["mass"] * 4 + ["feet"] * 4 + ["mass"] * 4):
    im, _, _ = trim(p)
    ax, ay = hold(im, how)
    q = PX / u
    bits.add("f." + key, shrink(im, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
# the second page of them: a vacuum cleaner and the oven that guards a door; the third: the armoured cooker
for sheet, paper, rows, names, unit in (
        ("foes2_cut", (178, 170, 166), 3, "vac0 vac1 vac2 vac3 vac4 vac5 guard0 guard1 guard2 guard3 guard4 guard5", dict(vac=10.6, guard=8.7)),
        ("cook_cut", (177, 170, 166), 2, "cook0 cook1 cook2 cook3 cook4 cook5 cook6 cook7", dict(cook=13.2))):
    for i, (key, p) in enumerate(zip(names.split(), cells(unpaper(load(sheet), paper), 4, rows))):
        im, x0, y0 = trim(p)
        q = PX / unit[key.rstrip("0123456789")]
        # an oven is held by its box, whatever its arms do; the others by their feet
        ax, ay = hold(im, "feet" if not key.startswith("guard") else "mass")
        if key.startswith("cook") or key.startswith("vac"):
            # by the middle of the body, which is what the others measure from: never by a trunk or a spike
            a = np.asarray(im.getchannel("A")) > 110; thick = np.where(a.sum(0) > a.sum(0).max() * 0.62)[0]; ax = (thick[0] + thick[-1]) / 2
        # its open mouth is as tall as it is: this one by the wheel and the eye
        if key == "vac3": ax = im.width * 0.42
        bits.add("f." + key, shrink(im, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
# the rooms' own things: each by its box on the sheet, its pixels per unit, and the point it's held by (shares of its box)
prop = unpaper(load("props_cut"), (177, 170, 165))
for key, box, u, at in (
        ("band", (90, 90, 3750, 380), 12, (0, 1)), ("bracket", (190, 510, 760, 980), 12, (0.5, 0)), ("link", (1080, 510, 1420, 970), 21, (0.5, 0.5)), ("edge", (1850, 510, 2010, 970), 21, (0.5, 0.5)),
        ("grip", (2524, 430, 2800, 1030), 13, (None, 0)), ("lamp", (3160, 520, 3610, 940), 42, (0.5, 0.5)), ("zap0", (210, 1100, 1840, 1380), 15.4, (0.5, None)), ("zap1", (2030, 1040, 3620, 1380), 15.4, (0.5, None)),
        ("swapA1", (350, 1480, 890, 2020), 12.4, (0.5, 0.5)), ("swapA0", (1170, 1480, 1710, 2020), 12.4, (0.5, 0.5)), ("swapB1", (2150, 1480, 2684, 2020), 12.4, (0.5, 0.5)), ("swapB0", (2966, 1480, 3500, 2020), 12.4, (0.5, 0.5))):
    im = tight(prop, box)
    q = PX / u
    # the grip hangs by its eye; a plate lies with the foot of its copper on the floor line
    ax = im.width * at[0] if at[0] is not None else np.mean(np.where((np.asarray(im.getchannel("A")) > 128)[:60].any(0))[0])
    ay = im.height * at[1] if at[1] is not None else im.height - 118
    bits.add("p." + key, shrink(im, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
# the checkpoint: a glass hydrant, off, filling, catching and lit. The same drawing four times, so each is held by the middle
# of its foot plate, and a lid in the air moves nothing
for i, p in enumerate(cells(unpaper(load("hyd_cut"), (175, 167, 162)), 4, 1)):
    im, _, _ = trim(p)
    ax, ay = hold(im, "feet")
    q = PX / 16.4
    bits.add(f"p.hyd{i}", shrink(im, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
# the way to the next room: a wheel with a passage cut through it, and the frame it turns in. One of each a world, the wheel's
# circle as wide as the frame's hole and a hair over, both by their very middle; the frame's own middle is its hole's
port = load("port_cut")
HOLE = 88
for n, w in enumerate("OBR"):
    for key, y0, y1, across in ("wheel", 60, 1000, 836), ("frame", 1080, 1960, 564):
        im = tight(port, (n * 1280 + 80, y0, n * 1280 + 1240, y1))
        q = PX * HOLE * (1.03 if key == "wheel" else 1) / across
        a = np.asarray(im.getchannel("A")) > 128
        rows, cols = np.where(a.any(1))[0], np.where(a.any(0))[0]
        bits.add(f"p.{key}{w}", shrink(im, q), dict(ax=round((cols[0] + cols[-1] + 1) / 2 * q, 1), ay=round((rows[0] + rows[-1] + 1) / 2 * q, 1), s=PX))
fx = load(f"fxk")
top = light(fx.crop((0, 0, 3840, 1500)))
for key, p in zip("blast0 blast1 blast2 puff0 puff1 boom0 boom1 boom2 boom3 dust".split(), cells(top, 5, 2, None, 60)):
    im, _, _ = trim(p)
    ax, ay = hold(im, "flat" if key == "dust" else "mass")
    # a blast starts at the barrels
    if key.startswith("blast"):
        a = np.asarray(im.getchannel("A")) > 150; ax = np.where(a.sum(0) > 12)[0][0]; ay = float(np.median(np.where(a[:, int(ax):int(ax) + 14].any(1))[0]))
    q = PX / dict(blast=6.6, puff=11, boom=5.6, dust=7.4)[key.rstrip("0123456789")]
    bits.add("x." + key, shrink(im, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
# the carpet: one long strip a world, light on black. `ay` is where the slab's edge runs under it, `foot` where its body
# ends and only the fringe hangs
rug = load(f"carpet")
for w, (y0, y1) in dict(O=(160, 600), B=(890, 1340), R=(1540, 1980)).items():
    im, _, _ = trim((light(rug.crop((0, y0, 3840, y1)), 88), 0, 0))
    a = np.asarray(im.getchannel("A")) > 128
    cols = [np.where(a[:, c])[0] for c in range(200, im.width - 200, 6)]
    t, b = float(np.median([c[0] for c in cols])), float(np.percentile([c[-1] for c in cols], 25))
    q = PX / 13.2
    bits.add("c." + w, shrink(im, q), dict(ax=0, ay=round((t + (b - t) * 0.42) * q, 1), foot=round(b * q, 1), s=PX))
# ice: a sheet with both its round ends, so it's laid as a carpet is. Each is the same end of two of the page's slabs, one of them
# turned over, since the other end of a slab hangs as icicles, away from where the wall's foot is. The icicle by itself does that
cold = load("ice")
slab = [light(cold.crop((80, y, 2060, y + 330)), 30) for y in (130, 605, 1075)]
for n, (a, b) in enumerate(((0, 1), (2, 0))):
    im = Image.new("RGBA", (slab[0].width * 2, slab[0].height)); im.paste(slab[a], (0, 0)); im.paste(ImageOps.mirror(slab[b]), (slab[0].width, 0))
    im, _, _ = trim((im, 0, 0))
    q = PX / 13.2
    bits.add(f"c.I{n}", shrink(im, q), dict(ax=0, ay=round(im.height * 0.4 * q, 1), foot=round(im.height * 0.8 * q, 1), s=PX))
def pieces(im, box, names, u):
    # what lies apart in a corner of the page, biggest first, each held by its weight
    im = light(im.crop(box), 30); lab, n = label(np.asarray(im.getchannel("A")) > 70); size = np.bincount(lab.ravel()); size[0] = 0
    for key, k in zip(names.split(), np.argsort(-size)):
        one = np.asarray(im).copy(); one[..., 3] = np.where(np.asarray(Image.fromarray(((lab == k) * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0, one[..., 3], 0)
        q = PX / u; p, _, _ = trim((Image.fromarray(one), 0, 0)); ax, ay = hold(p, "mass")
        bits.add("x." + key, shrink(p, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
def whole(im, box, key, u, how):
    p, _, _ = trim((light(im.crop(box), 30), 0, 0)); q = PX / u; ax, ay = hold(p, how) if how != "top" else (p.width / 2, 8)
    bits.add("x." + key, shrink(p, q), dict(ax=round(ax * q, 1), ay=round(ay * q, 1), s=PX))
pieces(cold, (1240, 1500, 1820, 1990), "chip0 chip1 chip2 chip3", 17)
pieces(cold, (2110, 1520, 2810, 2010), "shave0 shave1 shave2", 17)
whole(cold, (3160, 1540, 3420, 2010), "icicle", 14, "top")
# lava: two lengths of its skin, a little wider than the shaft, so each can heave to and fro behind the other. Held by the line
# most of its top lies on
hot = load("lava")
for n, (y0, y1) in enumerate(((60, 560), (730, 1230))):
    im, _, _ = trim((light(hot.crop((0, y0, 3840, y1)), 30), 0, 0))
    a = np.asarray(im.getchannel("A")) > 128; top = float(np.median([np.where(a[:, c])[0][0] for c in range(200, im.width - 200, 6)])); q = PX / 11
    bits.add(f"l.{n}", shrink(im, q), dict(ax=round(im.width / 2 * q, 1), ay=round((top + 14) * q, 1), s=PX))
for key, box, u in (("bub0", (30, 1500, 640, 1890), 14), ("bub1", (670, 1480, 1340, 1910), 14), ("lick", (1380, 1330, 1830, 1930), 12), ("crown", (1890, 1500, 2660, 1930), 11), ("crust", (3190, 1530, 3810, 1880), 13)): whole(hot, box, key, u, "flat" if key != "crust" else "mass")
pieces(hot, (2720, 1500, 3140, 1930), "drop0 drop1 drop2 drop3", 15)
im, _, _ = trim((light(fx.crop((0, 1500, 3840, 1960))), 0, 0))
im = shrink(im, 0.42)
bits.add("x.mist", im, dict(ax=im.width / 2, ay=im.height / 2, s=PX))
textures.append(dict(name="bits", size=bits.pack(frames, len(textures), 88)))
json.dump(dict(textures=textures, frames=frames, solid=solid), open(f"{OUT}/atlas.json", "w"), separators=(",", ":"))
for k2, v in solid.items(): print(k2, v)
