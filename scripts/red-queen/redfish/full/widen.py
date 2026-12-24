# The narrow champion in the wide network's shape: the same player, its new half empty. It gives the wide build (-DHIDE=512) a rival
# that learnt from other games, for tests where neither side may know the other.   python3 widen.py fish256.raw <out>
import sys
import numpy as np

I, H = 1008, 256
a = np.fromfile(sys.argv[1], '<f4')
w, b, o, ob = a[:I * H].reshape(I, H), a[I * H:I * H + H], a[I * H + H:-8].reshape(8, 2, H), a[-8:]
np.concatenate([np.concatenate([w, w * 0], 1).ravel(), b, b * 0, np.concatenate([o, o * 0], 2).ravel(), ob]).astype('<f4').tofile(sys.argv[2])
