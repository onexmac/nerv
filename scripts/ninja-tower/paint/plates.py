# Cuts a zone's separate layers into eva01's PAINT view (27 Dec, Marcos: "then blender out the bg, the walls, the spikes
# separately and the character and bring them back here"). Weave split the Klaus x Ghibli snow frame into three plates:
# the far scene with the near walls painted out, the two near walls alone on transparent, and the spike trap alone.
#
#   python3 scripts/ninja-tower/paint/plates.py <dir with bg.png, walls.png, trap.png> <zone>
#
# Writes lib/ninja-tower/lab/paint/<zone>.jpg (the far plate, at its own size) and <zone>_walls.jpg (the walls, at the painting size the
# other zones use, so paint.js stacks every zone's strips alike: only the side strips are read, the middle is left flat
# to cost nothing), and trap.png (the trap, cropped to itself). The walls must cover paint.js's EDGE share of the width
# on each side: the script checks.
import sys, os
import numpy as np
from PIL import Image

SRC, ZONE = sys.argv[1], sys.argv[2]
OUT = os.path.join(os.path.dirname(__file__), "../../../lib/ninja-tower/lab/paint")
PW, PH = 1080, 1935          # the paintings' size in the lab (1536 x 2752 at 1080 wide)
EDGE = 0.175                 # paint.js: where each wall strip is cut, as a share of the width

# the far plate keeps its own pixels (up to 1620 wide): it is the picture with the most to show, and paint.js scales
# it by its own size (27 Dec, Marcos: "Bg looks lame, none of the oil color hyper detail of klaus or ghibli")
bg = Image.open(os.path.join(SRC, "bg.png")).convert("RGB")
if bg.width > 1620: bg = bg.resize((1620, round(1620 * bg.height / bg.width)), Image.LANCZOS)
bg.save(os.path.join(OUT, ZONE + ".jpg"), quality=86, optimize=True)

w = Image.open(os.path.join(SRC, "walls.png")).convert("RGBA").resize((PW, PH), Image.LANCZOS)
a = np.asarray(w)[..., 3]
e = int(np.ceil(PW * EDGE)) + 2
cover = min((a[:, :e] > 200).mean(), (a[:, PW - e:] > 200).mean())
print("walls cover their strips:", round(cover, 4))
assert cover > 0.995, "the walls don't fill paint.js's strips: cut them narrower or repaint"
flat = Image.new("RGBA", (PW, PH), (128, 128, 128, 255))
flat.paste(w.crop((0, 0, e, PH)), (0, 0))
flat.paste(w.crop((PW - e, 0, PW, PH)), (PW - e, 0))
flat.convert("RGB").save(os.path.join(OUT, ZONE + "_walls.jpg"), quality=84, optimize=True)

t = Image.open(os.path.join(SRC, "trap.png")).convert("RGBA")
ta = np.asarray(t)[..., 3]
ys, xs = np.nonzero(ta > 10)
t = t.crop((xs.min(), ys.min(), xs.max() + 1, ys.max() + 1))
t = t.resize((320, round(320 * t.height / t.width)), Image.LANCZOS)
t.save(os.path.join(OUT, "trap.png"), optimize=True)
for n in (ZONE + ".jpg", ZONE + "_walls.jpg", "trap.png"):
    print(n, os.path.getsize(os.path.join(OUT, n)))
