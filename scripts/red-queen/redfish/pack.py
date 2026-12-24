# A network learn.cpp wrote, into the game's own file: python3 pack.py <in.net> <width> <out.js>
import sys, struct, base64, array
f, w, out = sys.argv[1], int(sys.argv[2]), sys.argv[3]
a = array.array('f', open(f, 'rb').read()); h = 32; k = 0; s = []; d = array.array('h')
assert len(a) == 380 * w + w + h * w + h + h + 1
for n in (380 * w, w, h * w, h, h):
    v = a[k:k + n]; k += n; q = max(max(abs(x) for x in v), 1e-6) / 32767; s.append(q); d.extend(round(x / q) for x in v)
s.append(a[k])
open(out, 'w').write("// Red Fish's network, written by scripts/red-queen/redfish/pack.py from what learn.cpp learnt (mind.js reads it)\nexport default {w:%d,h:%d,s:%s,d:'%s'};\n" % (w, h, [float('%.9g' % x) for x in s], base64.b64encode(d.tobytes()).decode()))
print(out, len(a), 'numbers')
