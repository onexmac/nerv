# Cuts Weave's empty-belt window (ld-empty.png, after sheet A: Marcos, 19 Dec, "let's make the assets in weave ... and
# then we stick them here") into the loading screen's layers, at three times its size on the screen, into
# public/kit/sr-cubo/loader/, and writes where each sits to lib/sr-cubo/loader-art.ts.
#   bg     the window as Weave drew it
#   fg     the two housings, over the packages, their mouths open so a package shows going in and coming out
#   slats  a tile of the belt's slanted slats, which slides a place with each step
#   links  a tile of the chain's links under them, sliding with them
#          (each one pitch, cut where it repeats best against the next two, so the slats all lean one way: Weave drew them leaning
#          two ways for perspective, which made a V at every seam of a longer tile)
#   hub    a roller's hub, with a lit notch, which turns a quarter at a time
#   bulb   the lamp's bulb lit in honey, shown on the rests
# Run from the repo: python3 scripts/sr-cubo/weave/cut-loader.py
from PIL import Image
import numpy as np, json

SRC = "scripts/sr-cubo/weave/ld-empty.png"
OUT = "public/kit/sr-cubo/loader/"
CSS_W = 330                       # the window's width on the screen, in px
X0, Y0, X1, Y1 = 78, 59, 2646, 1468  # the window in Weave's image
img = Image.open(SRC).convert("RGB").crop((X0, Y0, X1, Y1))
W, H = img.size
s = CSS_W / W                     # Weave's px to the screen's
e = 3 * s                         # to the files'

def save(im, name, colours=0):
    """At the files' size; the big layers as WebP (a tenth of a PNG of Weave's soft pixels), the small ones as PNG."""
    w, h = max(1, round(im.size[0] * e)), max(1, round(im.size[1] * e))
    im = im.resize((w, h), Image.BOX)
    if not colours:
        im.save(OUT + name + ".webp", "WEBP", quality=90)
        return
    im = im.quantize(colors=colours, method=Image.Quantize.FASTOCTREE) if im.mode == "RGBA" else im.quantize(colors=colours)
    im.save(OUT + name + ".png", optimize=True)

def X(x): return x - X0
def Y(y): return y - Y0

save(img, "bg")

# the housings: everything outside them clear, and their mouths clear where a package rides through
fg = img.convert("RGBA"); a = np.zeros((H, W), np.uint8)
for x0, x1 in [(78, 483), (2242, 2646)]: a[:, X(x0):X(x1)] = 255
for x0, x1 in [(286, 405), (2320, 2440)]: a[Y(740):Y(1160), X(x0):X(x1)] = 0
fg.putalpha(Image.fromarray(a))
save(fg, "fg")

# the belt's two moving bands: rows, and the tile's start and length
SL = (1088, 1156, 734, 64); LK = (1164, 1188, 1278, 69)
for name, (y0, y1, x0, n) in [("slats", SL), ("links", LK)]:
    save(img.crop((X(x0), Y(y0), X(x0 + n), Y(y1))), name, 32)

# a roller's hub, its notch lit
CX, CY, R = 712, 1247, 28
hub = img.crop((X(CX - 30), Y(CY - 30), X(CX + 30), Y(CY + 30))).convert("RGBA")
yy, xx = np.mgrid[0:60, 0:60]; ha = ((xx + 0.5 - 30) ** 2 + (yy + 0.5 - 30) ** 2 <= R * R).astype(np.uint8) * 255
hub.putalpha(Image.fromarray(ha))
hp = hub.load()
for y in range(6, 15):
    for x in range(25, 35): hp[x, y] = (168, 192, 204, 255)
save(hub, "hub", 32)

# the bulb, lit
bx0, by0, bx1, by1 = 1328, 488, 1394, 522
bulb = img.crop((X(bx0), Y(by0), X(bx1), Y(by1))).convert("RGBA"); bp = bulb.load()
for y in range(bulb.size[1]):
    for x in range(bulb.size[0]):
        r, g, b, _ = bp[x, y]; L = (r + g + b) / 3
        bp[x, y] = (253, 230, 166, 255) if L > 170 else (246, 196, 83, 255) if L > 110 else (0, 0, 0, 0)
save(bulb, "bulb", 8)

c = lambda v: round(v * s, 2)
geo = {
    "w": CSS_W, "h": c(H),
    "top": c(Y(1112)),                      # where a package's foot sits on the belt
    "belt": {"x": c(X(286)), "w": c(2440 - 286)},
    "slats": {"y": c(Y(SL[0])), "h": c(SL[1] - SL[0]), "tile": c(SL[3]), "at": c(SL[2] - 286)},
    "links": {"y": c(Y(LK[0])), "h": c(LK[1] - LK[0]), "tile": c(LK[3]), "at": c(LK[2] - 286)},
    "hub": {"size": c(60), "y": c(Y(CY - 30)), "xs": [c(X(451.5 + 130.5 * k - 30)) for k in range(15)]},
    "bulb": {"x": c(X(bx0)), "y": c(Y(by0)), "w": c(bx1 - bx0), "h": c(by1 - by0)},
}
with open("lib/sr-cubo/loader-art.ts", "w") as f:
    f.write("// Where the loading screen's layers sit, in the screen's px (written by scripts/sr-cubo/weave/cut-loader.py).\n")
    f.write("export const ART = " + json.dumps(geo) + " as const;\n")
print(json.dumps(geo))
