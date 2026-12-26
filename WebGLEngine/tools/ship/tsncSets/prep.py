# WebGLEngine/tools/ship/tsncSets/prep.py -- UNNUMBERED. Makes the nine texture sets of brain/TSNC_VS_BCN.md part 5 (the inputs of tools/ship/tsncRig.mjs):
#   py -3 tools\ship\tsncSets\prep.py [OUTDIR]       (default ~/.swek/tsnc/sets; needs numpy and pillow; the photo sets need network access to api.polyhaven.com and dl.polyhaven.org)
# Four CC0 photo-scan sets from Poly Haven at 2K PNG (wood_planks_grey, brick_wall_005, rusty_metal_02, fabric_pattern_07: its albedo is `col_1`) and five procedural sets (wood, brick, rock, metal, cloth), written as
# <kind>__<name>__{diff,norm,arm}.png, RGB, 2048 x 2048. The procedural normal strength is bisected per set to a mean tilt of 11.0 degrees from vertical (the photo sets' mean). Sets already there are not fetched or made again.
import os, sys, json, urllib.request
import numpy as np
from PIL import Image
OUT = os.path.abspath(sys.argv[1]) if len(sys.argv) > 1 else os.path.join(os.path.expanduser("~"), ".swek", "tsnc", "sets")
os.makedirs(OUT, exist_ok=True)
PHOTO = ["wood_planks_grey", "brick_wall_005", "rusty_metal_02", "fabric_pattern_07"]
def get(url, dest=None):
    with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "swek-tsnc-prep"}), timeout=120) as r: b = r.read()
    if dest: open(dest, "wb").write(b)
    return b
for a in PHOTO:
    if all(os.path.exists(f"{OUT}/photo__{a}__{c}.png") for c in ("diff", "norm", "arm")): print("have", a); continue
    d = json.loads(get("https://api.polyhaven.com/files/" + a))
    for m, c in (("Diffuse", "diff"), ("nor_gl", "norm"), ("arm", "arm")):
        node = d.get(m) or (d["col_1"] if m == "Diffuse" else None)
        tmp = f"{OUT}/_tmp.png"; get(node["2k"]["png"]["url"], tmp); Image.open(tmp).convert("RGB").save(f"{OUT}/photo__{a}__{c}.png"); os.remove(tmp)
    print("fetched", a)
if all(os.path.exists(f"{OUT}/proc__{n}__{c}.png") for n in ("wood", "brick", "rock", "metal", "cloth") for c in ("diff", "norm", "arm")): print("have the procedural sets"); sys.exit(0)

N = 2048
def fnoise(seed, beta, n=N):
    r = np.random.default_rng(seed); f = np.fft.fftfreq(n)
    k = np.sqrt(f[:, None] ** 2 + f[None, :] ** 2); k[0, 0] = 1
    z = np.fft.ifft2(np.fft.fft2(r.standard_normal((n, n))) / k ** beta).real
    return (z - z.mean()) / z.std()
def u01(z): return np.clip(0.5 + z / 6, 0, 1)
def norm01(a): return (a - a.min()) / (a.max() - a.min())
y, x = np.mgrid[0:N, 0:N] / N
TILT = 11.0   # target mean tilt from vertical in degrees: the mean of the four photo sets (20.2, 10.2, 7.9, 6.4)
def _nrm(h, s):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * s; gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * s
    l = np.sqrt(gx ** 2 + gy ** 2 + 1); return gx, gy, l
def normal(h):
    lo, hi = 1e-3, 1e4
    for _ in range(40):
        s = np.sqrt(lo * hi); gx, gy, l = _nrm(h, s)
        if np.degrees(np.arccos(1 / l)).mean() < TILT: lo = s
        else: hi = s
    gx, gy, l = _nrm(h, s)
    return np.stack([-gx / l, gy / l, 1 / l], -1) * 0.5 + 0.5
def ramp(t, stops):
    t = np.clip(t, 0, 1); out = np.zeros(t.shape + (3,))
    xs = [s[0] for s in stops]
    for c in range(3): out[..., c] = np.interp(t, xs, [s[1][c] for s in stops])
    return out
def save(name, col, h, ao, rough, metal):
    to8 = lambda a: np.clip(np.round(a * 255), 0, 255).astype(np.uint8)
    Image.fromarray(to8(col)).save(f"{OUT}/proc__{name}__diff.png"); Image.fromarray(to8(normal(h))).save(f"{OUT}/proc__{name}__norm.png")
    Image.fromarray(to8(np.stack([ao, rough, metal], -1))).save(f"{OUT}/proc__{name}__arm.png")
# 1 wood: rings along y with warp, fibres
w = fnoise(1, 1.6) * 0.012; rings = (x + w + 0.04 * np.sin(2 * np.pi * 3 * y + fnoise(2, 2) * 0.5)) * 38
g = (rings % 1.0); late = g ** 2.2; fib = fnoise(3, 0.6) * 0.5
h = norm01(late * 0.7 + 0.3 * fnoise(4, 1.0) * 0.2 + 0.1 * fib)
col = ramp(0.25 + 0.5 * late + 0.06 * fib + 0.04 * fnoise(5, 1.2), [(0, (0.42, 0.26, 0.12)), (0.5, (0.62, 0.42, 0.22)), (1, (0.78, 0.58, 0.34))])
save("wood", col, h, 1 - 0.35 * late, 0.55 + 0.25 * u01(fib), np.zeros((N, N)))
# 2 brick: 8 x 16 running bond, mortar
rows, cols = 16, 8; ry = y * rows; rx = x * cols + 0.5 * (np.floor(ry) % 2); fy = ry % 1; fx = rx % 1
d = np.minimum(np.minimum(fy, 1 - fy) * 0.5, np.minimum(fx, 1 - fx) * 1.0); brick = np.clip(d / 0.06, 0, 1)
bid = np.floor(ry) * 31 + np.floor(rx) % cols; bvar = (np.sin(bid * 12.9898) * 43758.5453) % 1
n1 = fnoise(6, 1.1); h = norm01(brick * 0.75 + 0.1 * n1 * brick + 0.05 * fnoise(7, 0.5))
col = brick[..., None] * ramp(0.2 + 0.5 * bvar + 0.1 * n1, [(0, (0.45, 0.16, 0.10)), (1, (0.70, 0.34, 0.22))]) + (1 - brick[..., None]) * ramp(0.4 + 0.2 * fnoise(8, 0.8), [(0, (0.55, 0.53, 0.50)), (1, (0.75, 0.73, 0.70))])
save("brick", col, h, 0.4 + 0.6 * brick, 0.75 + 0.2 * u01(n1), np.zeros((N, N)))
# 3 rock: fractal
r1 = fnoise(9, 1.5); r2 = fnoise(10, 0.9); h = norm01(r1 + 0.35 * r2)
col = ramp(h * 0.9 + 0.1 * u01(fnoise(11, 0.7)), [(0, (0.20, 0.19, 0.18)), (0.6, (0.42, 0.40, 0.37)), (1, (0.62, 0.59, 0.54))])
save("rock", col, h, 0.35 + 0.65 * h, 0.7 + 0.25 * u01(r2), np.zeros((N, N)))
# 4 scratched metal with rust patches: brushed streaks along x, random scratches, rust mask
rng = np.random.default_rng(12); streak = fnoise(13, 0.0)[:, :1] * np.ones((1, N)); streak = np.fft.ifft(np.fft.fft(fnoise(13, 0.0), axis=1) * np.exp(-(np.fft.fftfreq(N) * 90) ** 2)[None, :], axis=1).real; streak = (streak - streak.mean()) / streak.std()
sc = np.zeros((N, N))
for _ in range(220):
    a = rng.uniform(0, np.pi); cx, cy = rng.uniform(0, N, 2); L = rng.uniform(80, 500); t = np.linspace(0, L, int(L * 2))
    px = ((cx + t * np.cos(a)) % N).astype(int); py = ((cy + t * np.sin(a)) % N).astype(int); sc[py, px] = rng.uniform(0.4, 1.0)
sc = np.minimum(sc + np.roll(sc, 1, 0) * 0.5 + np.roll(sc, 1, 1) * 0.5, 1)
rust = norm01(fnoise(14, 1.7)) > 0.62; rustf = np.clip((norm01(fnoise(14, 1.7)) - 0.62) / 0.1, 0, 1)
h = norm01(0.5 * u01(streak) - 0.4 * sc + 0.3 * rustf * fnoise(15, 0.9))
metalc = ramp(0.55 + 0.1 * streak / 3 - 0.3 * sc, [(0, (0.45, 0.45, 0.47)), (1, (0.80, 0.80, 0.82))]); rustc = ramp(0.5 + 0.3 * fnoise(16, 1.0), [(0, (0.32, 0.14, 0.07)), (1, (0.58, 0.28, 0.12))])
col = metalc * (1 - rustf[..., None]) + rustc * rustf[..., None]
save("metal", col, h, 0.8 - 0.4 * rustf, 0.25 + 0.2 * u01(streak) + 0.5 * rustf + 0.2 * sc, 1 - rustf)
# 5 woven cloth: warp and weft threads
tx = (x * 96) ; ty = (y * 96); warp = 0.5 + 0.5 * np.sin(2 * np.pi * tx); weft = 0.5 + 0.5 * np.sin(2 * np.pi * ty); over = ((np.floor(tx) + np.floor(ty)) % 2) == 0
h = norm01(np.where(over, warp, weft) * 0.8 + 0.1 * fnoise(17, 0.4)); tv = u01(fnoise(18, 0.5))
col = ramp(0.35 + 0.4 * np.where(over, warp, weft) * 0.5 + 0.2 * tv, [(0, (0.10, 0.18, 0.35)), (1, (0.36, 0.50, 0.72))])
save("cloth", col, h, 0.55 + 0.45 * h, 0.85 + 0.1 * tv, np.zeros((N, N)))
