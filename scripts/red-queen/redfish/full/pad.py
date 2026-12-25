# a narrow network in a wider one's shape (its new part empty): python3 pad.py in.raw H_in H_out out.raw
import sys, numpy as np
I, H, W = 1008, int(sys.argv[2]), int(sys.argv[3]); a = np.fromfile(sys.argv[1], '<f4'); assert a.size == I * H + H + 16 * H + 8, a.size
w, b, o, ob = a[:I * H].reshape(I, H), a[I * H:I * H + H], a[I * H + H:-8].reshape(8, 2, H), a[-8:]
z = lambda x, ax: np.concatenate([x, np.zeros(x.shape[:ax] + (W - H,) + x.shape[ax + 1:], '<f4')], ax)
np.concatenate([z(w, 1).ravel(), z(b, 0), z(o, 2).ravel(), ob]).astype('<f4').tofile(sys.argv[4])
