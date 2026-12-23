# Grades film.py's frames (linear EXR) into the loading film: star glints off the brightest highlights with their colours
# split along the rays, a soft bloom, the cold-to-orange gradient laid as light (screened, so the board stays under it),
# faded blacks as on old film. The grain is not in here: it would double the file; the page lays it live.
#   python film-grade.py <exr dir> <png dir> [frame ...]
import sys, os, subprocess, numpy as np
from multiprocessing import Pool
from PIL import Image
SRC, DST = sys.argv[1:3]; os.makedirs(DST, exist_ok=True)
FR = [int(a) for a in sys.argv[3:]] or sorted({int(f[:3]) for f in os.listdir(SRC) if f.endswith('.exr')})
env = lambda k, d: float(os.environ.get(k, d))
def read(f):   # the crowning's frames come twice, 185.exr with the pawn and 185q.exr with the queen, and one dissolves into the other
    a = load(f'{SRC}/{f:03d}.exr')
    if f not in TWO: return a
    k = (f - TWO[0] + 1) / (len(TWO) + 1); k = k * k * (3 - 2 * k); return a * (1 - k) + load(f'{SRC}/{f:03d}q.exr') * k
TWO = sorted(int(x[:3]) for x in os.listdir(SRC) if x.endswith('q.exr'))
def load(p):
    w, h = map(int, subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', p]).decode().strip().strip(',').split(',')[:2])
    r = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', p, '-f', 'rawvideo', '-pix_fmt', 'gbrpf32le', '-']), '<f4').reshape(3, h, w); return np.stack([r[2], r[0], r[1]], -1).astype(np.float32)
lum = lambda c: c @ np.array([.2126, .7152, .0722], np.float32)
def kernels(h, w):   # the rays of a star filter, longest up to the right and down to the left, each colour at its own reach
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); y -= h // 2; x -= w // 2; u = h / 1280; out = []
    for ci, reach in enumerate((1.12, 1.0, .86)):
        k = np.zeros((h, w), np.float32)
        for deg, L, a in ((38, 58, 1), (142, 36, .55), (8, 18, .25)):
            c, s = np.cos(np.radians(deg)), -np.sin(np.radians(deg)); al, ac = np.abs(x * c + y * s), np.abs(-x * s + y * c)
            wd = u * (.9 + .010 * al / u); k += a * np.exp(-(al / (L * u * reach))) * np.exp(-(ac / wd) ** 2) * (.8 + .35 * np.cos(al / u * .16 * (1 + .12 * ci) + ci * 2.1))
        k *= np.clip(1.6 - np.hypot(x, y) / (270 * u), 0, 1) ** 1.5; k += 1.3 * np.exp(-(x * x + y * y) / (2 * (4.2 * u) ** 2)) + .22 * np.exp(-np.hypot(x, y) / (11 * u)); out.append(np.fft.rfft2(np.fft.ifftshift(k)))
    return out
def gauss(h, w, s): fy, fx = np.fft.fftfreq(h)[:, None], np.fft.rfftfreq(w)[None]; return np.exp(-2 * (np.pi * s) ** 2 * (fx * fx + fy * fy))
def pad(a, p): return np.pad(a, ((p, p), (p, p)))
LAST = 1 + max(int(x[:3]) for x in os.listdir(SRC) if x.endswith('.exr')) if len(FR) > 9 else 0
MEMO = {}
def peaks(f):
    if f in MEMO: return MEMO[f]
    im = read(f) * env('EXP', 1); h, w, _ = im.shape; u = h / 1280; L = lum(im); s = np.fft.irfft2(np.fft.rfft2(np.minimum(L, 60)) * gauss(h, w, 1.6 * u), s=(h, w)); out = []; s = s.copy(); s[:3] = s[-3:] = 0
    for _ in range(int(env('GLINTS', 3))):
        y, x = divmod(int(s.argmax()), w); v = s[y, x]
        if v < env('HOT', .9): break
        c = im[y, x] / max(L[y, x], 1e-4); edge = min(1, min(x, w - 1 - x) / (.12 * w)); out.append((y, x, (.25 + .75 * edge) * min((v - env('HOT', .9)) / env('CAP', 16), 1) ** .8, .3 * c + .7 * np.array([.80, .95, 1.18], np.float32)))
        yy, xx = np.ogrid[0:h, 0:w]; s[(yy - y) ** 2 + (xx - x) ** 2 < (env('APART', 70) * u) ** 2] = 0
    if len(MEMO) > 12: MEMO.pop(next(iter(MEMO)))
    MEMO[f] = out; return out
def grade(f):
    im = read(f); h, w, _ = im.shape; u = h / 1280; p = int(420 * u); H, W = h + 2 * p, w + 2 * p; im = im * env('EXP', 1)
    global KS
    if 'KS' not in globals() or KS[0].shape[0] != H: KS = kernels(H, W)
    # each glint a point, not a band of light: the peak of each highlight, and its strength eased over the frames round it
    # (a glint that moves is one star that moves: matched to itself in the frames round it, never a trail of stars; one that
    # goes out fades where it was)
    pts = np.zeros((H, W, 3), np.float32); here = [[y, x, 0, col] for y, x, _, col in peaks(f)]; gone = []
    for k, a in zip(range(-3, 4), (.06, .12, .2, .24, .2, .12, .06)):
        for y, x, v, col in peaks(min(max(f + k, 0), LAST - 1) if LAST else f):
            j = min(here, key=lambda q: (q[0] - y) ** 2 + (q[1] - x) ** 2, default=None)
            if j is not None and (j[0] - y) ** 2 + (j[1] - x) ** 2 < (40 * u * (1 + abs(k))) ** 2: j[2] += a * v
            else: gone.append((y, x, a * v, col))
    for yy, xx, v, col in [*map(tuple, here), *gone]:
            py, px = yy + p, xx + p; y0, x0 = int(py), int(px); fy, fx = py - y0, px - x0; v = min(v, 1)
            for dy, dx, ww in ((0, 0, (1 - fy) * (1 - fx)), (0, 1, (1 - fy) * fx), (1, 0, fy * (1 - fx)), (1, 1, fy * fx)): pts[y0 + dy, x0 + dx] += v * ww * col
    star = np.stack([np.fft.irfft2(np.fft.rfft2(pts[..., c]) * KS[c], s=(H, W))[p:p + h, p:p + w] for c in range(3)], -1)
    soft = np.minimum(im, 3); fb = lambda s: np.stack([np.fft.irfft2(np.fft.rfft2(pad(soft[..., c], p)) * gauss(H, W, s * u), s=(H, W))[p:p + h, p:p + w] for c in range(3)], -1)
    c = im + np.maximum(star, 0) * env('STAR', 1.35) + fb(7) * .10 + fb(38) * .11
    # the gradient, as light in the air: cold from the upper left down to the line, orange from the lower right
    y, x = np.mgrid[0:h, 0:w].astype(np.float32); x = x / w; y = y / h
    cold = np.exp(-(((x + .15) / .75) ** 2 + ((y - .40) / .20) ** 2)) * env('COLD', .055); warm = np.exp(-(((x - 1.12) / .62) ** 2 + ((y - .86) / .30) ** 2)) * env('WARM', .11)
    c = c + cold[..., None] * np.array([.50, .68, .86]) + warm[..., None] * np.array([1, .27, .07])
    g = lum(c)[..., None]; c = g + (c - g) * env('SAT', 1.12); c = np.maximum(c, 0) ** 1.2 * 1.14
    c = 1 - np.exp(-np.maximum(c, 0) * 1.15)   # film's shoulder
    c = np.where(c <= .0031308, 12.92 * c, 1.055 * np.maximum(c, 1e-6) ** (1 / 2.4) - .055)
    c = .035 * np.array([1, 1.15, .95]) + c * np.array([.965, .955, .95]); c = c + .05 * (c - .5) * (1 - np.abs(2 * c - 1)) * 2
    Image.fromarray((np.clip(c, 0, 1) * 255 + np.random.RandomState(f).rand(h, w, 1))   # a hair of dither, or the dark gradient bands
                   .astype('uint8')).save(f'{DST}/{f:03d}.png')
if __name__ == '__main__':
    os.environ['OMP_NUM_THREADS'] = '1'
    with Pool(int(env('JOBS', 4))) as pool: pool.map(grade, FR)
