#!/usr/bin/env python3 -I
# WebGLEngine/tools/measureSantonApproach.py -- Round 67 measurement of the apparent size of the approaching cuttlefish in Santon et al. 2025 movies S2 and S3 (brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run.
#   python3 -I tools/measureSantonApproach.py MOVIE.mp4 OUT_PREFIX
# Method (all constants registered): decode at 20 frames/s, 480 px wide; background = per-pixel temporal MEDIAN (the camera is static in these two movies, as the first frames show); deviation = Euclidean RGB distance to the background; mask = deviation > THR (25 of 255; 15 and 40 reported as sensitivity), cleaned by a 5x5 box mean > 0.5;
# width = extent in x of the columns holding at least 4 mask pixels, taken over the widest run of such columns after bridging gaps up to 10 px; also sqrt(mask area). A frame is VALID if the width is nonzero and the extent touches neither side of the image.
# Models fitted on valid frames (2 parameters each, scale in closed form, 1-D grid on the other, minimising the sum of squared LOG errors): hyperbolic w = k/(t0 - t) (constant approach speed) and exponential w = w0*exp(t/tau).
# Output: OUT_PREFIX.json (series and fits) and OUT_PREFIX_masks.png (mask montage for the sanity look); nothing is rendered to the repo besides these small files.
import sys, json, subprocess, numpy as np
mov, outp = sys.argv[1], sys.argv[2]
FPS, W = 20, 480
info = json.loads(subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height,duration", "-of", "json", mov], capture_output=True, text=True).stdout)["streams"][0]
H = round(int(info["height"]) * W / int(info["width"]) / 2) * 2
proc = subprocess.run(["ffmpeg", "-v", "error", "-i", mov, "-map", "0:v:0", "-vf", f"fps={FPS},scale={W}:{H}", "-pix_fmt", "rgb24", "-f", "rawvideo", "-"], capture_output=True)
nerr = proc.stderr.decode(errors="ignore").count("\n")
fr = np.frombuffer(proc.stdout, np.uint8).reshape(-1, H, W, 3)
n = len(fr)
bg = np.median(fr.astype(np.float32), axis=0)
def box5(m):
    p = np.pad(m.astype(np.float32), 2); s = np.zeros_like(m, np.float32)
    for dy in range(5):
        for dx in range(5): s += p[dy:dy + m.shape[0], dx:dx + m.shape[1]]
    return s / 25
def measure(thr):
    out = []
    for i in range(n):
        dev = np.sqrt(((fr[i].astype(np.float32) - bg) ** 2).sum(axis=2))
        mk = box5(dev > thr) > 0.5
        cols = np.where(mk.sum(axis=0) >= 4)[0]
        if len(cols) == 0: out.append((i / FPS, 0, 0, False)); continue
        runs, s = [], cols[0]
        for a, b in zip(cols[:-1], cols[1:]):
            if b - a > 10: runs.append((s, a)); s = b
        runs.append((s, cols[-1])); lo, hi = max(runs, key=lambda r: r[1] - r[0])
        out.append((i / FPS, int(hi - lo + 1), float(np.sqrt(mk.sum())), bool(lo > 0 and hi < W - 1)))
    return out
def fits(series, key):
    v = [(t, w[key]) for t, w in series if w[key] > 0]
    t = np.array([a for a, _ in v]); w = np.array([b for _, b in v], float)
    if len(t) < 20: return None
    lw = np.log(w); best_h = None
    for t0 in np.linspace(t.max() + 0.01, t.max() + 60, 3000):
        z = -np.log(t0 - t); lk = np.mean(lw - z); e = np.sqrt(np.mean((lw - z - lk) ** 2))
        if best_h is None or e < best_h[0]: best_h = (e, float(t0), float(np.exp(lk)))
    A = np.vstack([t, np.ones_like(t)]).T; sol = np.linalg.lstsq(A, lw, rcond=None)[0]; e_exp = float(np.sqrt(np.mean((lw - A @ sol) ** 2)))
    return {"n": int(len(t)), "t_first": float(t[0]), "t_last": float(t[-1]), "w_first": float(np.mean(w[:5])), "w_last": float(np.mean(w[-5:])), "hyper_rms_log": float(best_h[0]), "hyper_t0": best_h[1], "exp_rms_log": e_exp, "exp_tau": float(1 / sol[0]) if sol[0] != 0 else None}
res = {"movie": mov.split("/")[-1], "frames_decoded": n, "frames_expected": round(float(info["duration"]) * FPS), "decoder_error_lines": nerr, "thr": {}}
for thr in (25, 15, 40):
    s = measure(thr); valid = [(t, {"w": w, "a": a}) for t, w, a, ok in s if ok and w > 0]
    res["thr"][str(thr)] = {"valid_frames": len(valid), "width": fits(valid, "w"), "sqrt_area": fits(valid, "a")}
    if thr == 25: res["series25"] = [(round(t, 3), w, round(a, 2), ok) for t, w, a, ok in s]
json.dump(res, open(outp + ".json", "w"))
idx = np.linspace(0, n - 1, 8).astype(int); tiles = []
for i in idx:
    dev = np.sqrt(((fr[i].astype(np.float32) - bg) ** 2).sum(axis=2)); mk = box5(dev > 25) > 0.5
    tiles.append(np.concatenate([fr[i].mean(axis=2) / 2, mk * 255.0], axis=0))
mont = np.concatenate([np.concatenate(tiles[:4], axis=1), np.concatenate(tiles[4:], axis=1)], axis=0).astype(np.uint8)
open(outp + "_masks.raw", "wb").write(mont.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "gray", "-s", f"{mont.shape[1]}x{mont.shape[0]}", "-i", outp + "_masks.raw", "-frames:v", "1", outp + "_masks.png"])
print(json.dumps({k: v for k, v in res.items() if k != "series25"}, indent=1))
