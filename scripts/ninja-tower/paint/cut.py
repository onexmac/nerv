# Cuts Weave's painted pass (17 Dec, Marcos: "rework the character, and add a tad more color to those 4 backgrounds.
# Let's go away from pixel art") into eva01's PAINT view. No palette, no pixel grid: the art keeps its own resolution.
#
#   python3 scripts/ninja-tower/paint/cut.py <dir with snow, market, windmill, shrine .png and the sheet> [sheet name] [cross frames dir] [hop frames dir]
#
# The sheet was charA (the masked ninja, 17 Dec); now herB (17 Dec, Marcos: "Let's make her look like this ones. Matching
# style. The main character see almost flat chest, thick thighs, not so tiny nose"): she, in the light climber's kit;
# now herR (17 Dec, Marcos: "Can we try HER with the current 2d artstyle of the ninja tower and put it on eva01"): his
# red-suit character in this style, herB's six poses redrawn with her face, ponytail, cropped jacket, suit and boots;
# now herS (27 Dec, Marcos: "Let's start making the game feel more coehesive like Sergio Pablos Klaus movie meets
# ghibli"; on the model sheet, "She is smaller, thicker, bigger head" and "Gpt is the one"): the same six poses drawn
# from her hand-drawn model sheet, coloured pencil and gouache on cream, long loose hair, no jacket.
#
# A painting missing from the folder is left as it is in lib/ninja-tower/lab/paint/, so a new sheet can be cut alone.
#
# The paintings (1536 x 2752) are kept whole as JPEGs: the PAINT view takes its far plate from the middle and the
# walls from the side strips of the same picture. The character sheet (2752 x 1536, six poses in a 3 x 2 grid on
# cream) is keyed and cut into one pose per frame, the frames the ninja needs made from those six: mirrored so every
# wall frame has its wall on the left, the flip turned a quarter at a time. Writes lib/ninja-tower/lab/paint/.
import sys, os, json
import numpy as np
from PIL import Image
from scipy import ndimage

SRC = sys.argv[1]
OUT = os.path.join(os.path.dirname(__file__), "../../../lib/ninja-tower/lab/paint")
os.makedirs(OUT, exist_ok=True)

for n in ["snow", "market", "windmill", "shrine"]:
    if not os.path.exists(os.path.join(SRC, n + ".png")): continue
    im = Image.open(os.path.join(SRC, n + ".png")).convert("RGB")
    im.resize((1080, round(1080 * im.height / im.width)), Image.LANCZOS).save(os.path.join(OUT, n + ".jpg"), quality=84, optimize=True)
    print(n, os.path.getsize(os.path.join(OUT, n + ".jpg")))

# ---- the character: key the cream out. Cream joined to the border goes (the ink outline closes every figure), and
# so does any enclosed pocket of the same cream (between an arm and the body) ----
SHEET = sys.argv[2] if len(sys.argv) > 2 else "herS"
sh = np.asarray(Image.open(os.path.join(SRC, SHEET + ".png")).convert("RGB")).astype(float)
Hs, Ws = sh.shape[:2]
bg = np.median(np.concatenate([sh[:20].reshape(-1, 3), sh[-20:].reshape(-1, 3)]), axis=0)
dist = np.sqrt(((sh - bg) ** 2).sum(-1))
# herS is drawn on grained paper with loose hair: the paper shows through every gap between curls, arm and body. So
# every patch of paper big enough to be a gap goes, joined to the border or not (her suit and skin are far from cream),
# and the edge is pulled from the paper by how far each pixel is from it, its colour freed of the cream it carried
near = dist < 16
lab, nl = ndimage.label(near)
areas0 = ndimage.sum(np.ones_like(lab), lab, index=np.arange(nl + 1))
# a pocket inside her counts as paper only when it is big and paper all through: the silver's lights are small and greyer
mean0 = ndimage.mean(dist, lab, index=np.arange(nl + 1))
edge = set(np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))) - {0}
objs0 = ndimage.find_objects(lab)
def light_ring(i):
    # a light left in paper on the silver fades out into pale tones (ringed ~210 bright); a gap in her hair or between
    # arm and body is ringed by hair, suit or skin line (~120-150)
    sl = tuple(slice(max(0, q.start - 3), q.stop + 3) for q in objs0[i - 1])
    m = lab[sl] == i
    ring = ndimage.binary_dilation(m, iterations=3) & ~m
    return sh[sl][ring].mean(0) @ [0.3, 0.59, 0.11] > 185
paper = [i for i in range(1, nl + 1) if i in edge or (areas0[i] >= 120 and mean0[i] < 8 and not light_ring(i))]
clear = np.isin(lab, paper)
hard = ndimage.binary_opening(~clear, iterations=1)
band = hard & ndimage.binary_dilation(~hard, iterations=3)
soft = np.clip((dist - 14) / 24, 0, 1)
af = np.where(band, np.minimum(soft, 1.0), hard.astype(float))
af = ndimage.gaussian_filter(af, 0.6) * ndimage.binary_dilation(hard, iterations=1)
k = np.clip(af, 1e-3, 1)[..., None]
sh = np.where(af[..., None] > 0, np.clip(bg + (sh - bg) / k, 0, 255), sh)
alpha = hard
a = np.clip(af * 255, 0, 255).astype(np.uint8)
figs, nf = ndimage.label(alpha)
objs = ndimage.find_objects(figs)
areas = ndimage.sum(alpha, figs, index=range(1, nf + 1))
order = np.argsort(areas)[::-1][:6]
boxes = []
for i in order:
    sl = objs[i]; boxes.append((sl[0].start, sl[0].stop, sl[1].start, sl[1].stop, i + 1))
# grid order: row (top half / bottom half), then x
boxes.sort(key=lambda b: (0 if (b[0] + b[1]) / 2 < Hs / 2 else 1, b[2]))
rgba = np.dstack([sh.astype(np.uint8), a])
poses = []
for (y0, y1, x0, x1, lbl) in boxes:
    pad = 6
    y0, x0, y1, x1 = max(0, y0 - pad), max(0, x0 - pad), min(Hs, y1 + pad), min(Ws, x1 + pad)
    crop = rgba[y0:y1, x0:x1].copy()
    keep = ndimage.binary_dilation(figs[y0:y1, x0:x1] == lbl, iterations=4)
    crop[..., 3] = np.where(keep, crop[..., 3], 0)
    poses.append(Image.fromarray(crop, "RGBA"))
print("poses", [p.size for p in poses])
CLING, COIL, LAUNCH, TUCK, KNEEL, HURT = poses
flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)
rot = lambda im, d: im.rotate(-d, expand=True, resample=Image.BICUBIC)   # clockwise
# every frame of the ninja's moves, as ninja.js names them, read off the LEFT wall: the sheet's cling has its wall on
# the right, so the left-wall frames are it mirrored. The cross lands on the right wall: those frames keep it as drawn
CL = flip(CLING); T90, T180, T270 = rot(TUCK, 90), rot(TUCK, 180), rot(TUCK, 270)
FR = {
    "cling": CL, "cling_b": CL, "grab": CL,
    "coil": COIL, "coil_sq": COIL,
    "launch_s": LAUNCH, "launch_m": LAUNCH, "spring_s": LAUNCH, "spring_m": LAUNCH,
    "tuck_a": TUCK, "tuck_b": T90, "tuck_c": T180, "tuck_d": T270,
    "flip_a": T270, "arch": TUCK, "flip_b": T90, "flip_c": T180,
    "hands": CLING, "hands_sq": CLING, "swing": CLING, "crouch": CLING, "turn1": CLING, "turn2": CLING, "turn3": CLING,
    "hurt": HURT, "kneel": KNEEL,
}
# one atlas, each distinct image once, shrunk to a working size: the cling about 300 px tall (about 8x its height on
# the 270-wide grid, so a phone's device pixels never run out)
K = 300 / CLING.height
# her moves from two Seedance clips (28 Dec, Marcos: "animation in game look clumsy, too few frames on the character
# or two fast, you cannot tell. Also she is in the edge of the wall not where the spikes are"; then "seedance the
# animations for jumping from one side to the other (jump spin roll land hang), and hanging on the wall and jumping up
# ... cat like no spin there"). Each clip was shot on a green screen with the camera locked, from her hang on the left
# wall to the hang it ends in: the cross on the right wall, the hop higher on the same wall. Their frames come keyed
# (an/key.py); here each is cleaned to her own body and cropped, and the move is read off the clip itself: where the
# action starts and ends, how far along each frame is (u: across for the cross, up for the hop), which frames touch a
# wall. Every frame of the action goes in, so the in-betweens are the clip's own; ninja.js plays them by these u's.
#   ... [cross frames dir] [hop frames dir]
CROSS = sys.argv[3] if len(sys.argv) > 3 else None
HOP = sys.argv[4] if len(sys.argv) > 4 else None
VK = {}                                   # each clip frame's own scale into the atlas (the sheet's frames take K)
CLIPS = {}
HANG_PX = 300                             # her hang, in atlas pixels: the sheet's cling is cut 300 tall
# each clip's parts, in its frames (24 a second), read off the clips themselves: the hang it starts from, the wind-up,
# the flight, the frame she first touches the wall, the settle, and the hang it ends in. The hop is drawn on twos (each
# drawing held two frames), so only its new drawings go in; the cross's glide holds still for a moment, and those
# frames go too. AIR is how long the flight lasts in the game (the clip takes 2.5 s to cross, the hop 0.17 s to spring)
PARTS = {
    "c": {"hang": 10, "wind": range(11, 24), "air": range(24, 84), "land": 84, "settle": range(86, 106, 2), "end": 106, "AIR": 800},
    "h": {"hang": 9, "wind": list(range(11, 27, 2)) + [43], "air": [45, 47], "land": 49, "settle": range(51, 77, 2), "end": 91, "AIR": 90},
}
def clipframes(d):
    out = []
    for f in sorted(os.listdir(d)):
        if not f.endswith(".png"): continue
        arr = np.asarray(Image.open(os.path.join(d, f)).convert("RGBA")).copy()
        al = arr[..., 3] > 40
        lab3, n3 = ndimage.label(ndimage.binary_dilation(al, iterations=3))
        big = 1 + int(np.argmax(ndimage.sum(al, lab3, index=range(1, n3 + 1))))
        arr[..., 3] = np.where(lab3 == big, arr[..., 3], 0)
        im = Image.fromarray(arr, "RGBA")
        x0, y0, x1, y1 = im.getbbox()
        box = (max(0, x0 - 4), max(0, y0 - 4), x1 + 4, y1 + 4)
        out.append({"im": im.crop(box), "box": box, "px": arr[..., :3].astype(float) * (arr[..., 3:] / 255.0)})
    return out
def readmove(name, d, end_wall):
    fr, P = clipframes(d), PARTS[name]
    hang = fr[P["hang"]]
    k = HANG_PX / (hang["box"][3] - hang["box"][1])
    seq, last = [], None
    def add(n, e, **kw):
        nonlocal last
        f = fr[n]
        # a frame that barely moved from the last one kept adds nothing but time
        if last is not None and kw.get("keep") is None and np.abs(f["px"] - fr[last]["px"]).mean() < 1.0: return
        kw.pop("keep", None)
        key = "%s%d" % (name, n)
        FR[key] = f["im"]; VK[id(f["im"])] = k
        # where the frame sits in the clip, from the move's first frame, in atlas pixels; ninja.js keeps the clip's own
        # motion, eased onto the game's walls and climb by e (0 on the first wall, 1 on the last)
        seq.append({"s": key, "X": round((f["box"][0] - hang["box"][0]) * k, 1), "Y": round((f["box"][1] - hang["box"][1]) * k, 1), "u": round(e, 3), **kw})
        last = n
    add(P["hang"], 0, w="L", ms=16, keep=True)
    for n in P["wind"]: add(n, 0, w="L", ms=16)
    seq[-1]["fx"] = "lift"
    air = list(P["air"])
    a0 = len(seq)
    for j, n in enumerate(air):
        t = (j + 1) / (len(air) + 1)
        add(n, t * t * (3 - 2 * t))                  # smoothstep: the clip's gap and climb become the game's, mid-flight
    na = len(seq) - a0
    for e in seq[a0:]: e["ms"] = round(P["AIR"] / max(1, na))
    add(P["land"], 1, w=end_wall, ms=34, land=True, fx="land", keep=True)
    for n in P["settle"]: add(n, 1, w=end_wall, ms=34, tail="skip")
    add(P["end"], 1, w=end_wall, ms=60, tail="skip", keep=True)
    CLIPS[name] = seq
    return fr, k
if CROSS:
    # the sheet's hurt pose is her without the jacket: with the clips she has none, and a hit is shown by her blinking
    FR.pop("hurt", None)
    readmove("c", CROSS, "R")
    CLIPS["cross"] = CLIPS.pop("c")
if HOP:
    hf, hk = readmove("h", HOP, "L")
    CLIPS["hop"] = CLIPS.pop("h")
    # at rest she hangs as the hop ends, breathing: four frames from its last second
    idle = []
    for n in [96, 104, 112, 120]:
        key = "i%d" % n; FR[key] = hf[n]["im"]; VK[id(hf[n]["im"])] = hk; idle.append({"s": key, "ms": 320})
    CLIPS["idle"] = idle
uniq, names = [], {}
for n, im in FR.items():
    idx = next((i for i, u in enumerate(uniq) if u is im), None)
    if idx is None: uniq.append(im); idx = len(uniq) - 1
    names[n] = idx
small = [u.resize((max(1, round(u.width * VK.get(id(u), K))), max(1, round(u.height * VK.get(id(u), K)))), Image.LANCZOS) for u in uniq]
AW = 2048; x = y = rowh = 0; rects = []
for s in small:
    if x + s.width > AW: x = 0; y += rowh + 2; rowh = 0
    rects.append((x, y, s.width, s.height)); x += s.width + 2; rowh = max(rowh, s.height)
atlas = Image.new("RGBA", (AW, y + rowh))
for s, r in zip(small, rects): atlas.paste(s, (r[0], r[1]))
# WebP keeps her alpha at a fraction of a PNG's size: the clips put dozens of painted frames in this atlas
atlas.save(os.path.join(OUT, "hero.webp"), quality=90, method=6)
if os.path.exists(os.path.join(OUT, "hero.png")): os.remove(os.path.join(OUT, "hero.png"))
# in art units: the cling stands 38 tall on the grid (the pixel ninja's 35, a touch more for the robe)
U = 38 / small[names["cling"]].height
meta = {"u": U, "f": {n: {"r": list(rects[i])} for n, i in names.items()}, "clips": CLIPS}
json.dump(meta, open(os.path.join(OUT, "hero.json"), "w"))
print("atlas", atlas.size, os.path.getsize(os.path.join(OUT, "hero.webp")))
