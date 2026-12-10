#!/usr/bin/env python3 -I
# WebGLEngine/tools/measureStripeMotion.py -- Round 68 measurement of the stripe texture's motion on the mantle of the approaching cuttlefish in Santon movies S2 and S3 (brain/STEALTH_ROUNDS_WIP.md), written BEFORE it was run.
#   python3 -I tools/measureStripeMotion.py S2.mp4 S3.mp4 OUT.json
# Windows (registered; boxes read by eye from contact sheets with a 100 px grid, full-resolution pixels): 1 s each at 240 fps. For each, a MANTLE box and a FIN box (the same size, shifted sideways by 0.95 box widths toward the nearer fin).
#   a box is (t_start s, centre x, centre y, side). The fin box is the reference for the animal's whole-body motion; relative motion = mantle minus fin.
# Per box: gray crop resized to 96x96; Lucas-Kanade global flow (x right, y DOWN) between frames k and k+4 (1/60 s) for every k in the window, in box-heights per second (v_px/96*60); structure-tensor smaller/larger eigenvalue ratio (aperture); box contrast (std/mean) at the window's start and end.
# Reported: per window the median relative vy and vx and a bootstrap 95 percent interval over the frame pairs (2000 resamples, seed 68, mulberry-free numpy default_rng), and over windows the mean relative vy with a bootstrap interval over windows.
import sys, json, subprocess, numpy as np
S2, S3, OUT = sys.argv[1:4]
WIN = {"S2": [(14, 1125, 515, 270), (18, 1144, 457, 350), (22, 1182, 553, 400), (25, 1239, 515, 445), (28, 1201, 496, 470), (29, 1220, 457, 470)],
       "S3": [(14, 897, 294, 220), (18, 882, 470, 280), (24, 890, 330, 300), (30, 838, 265, 340)]}
N, GAP = 96, 4
def crop(mov, t, cx, cy, s):
    x0, y0 = int(cx - s / 2), int(cy - s / 2)
    p = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-t", "1", "-i", mov, "-map", "0:v:0", "-vf", f"crop={s}:{s}:{x0}:{y0},scale={N}:{N}:flags=area,format=gray", "-f", "rawvideo", "-"], capture_output=True).stdout
    return np.frombuffer(p, np.uint8).reshape(-1, N, N).astype(np.float32)
def lk(a, b):
    f = (a + b) / 2; ix = np.zeros_like(f); iy = np.zeros_like(f)
    ix[:, 1:-1] = (f[:, 2:] - f[:, :-2]) / 2; iy[1:-1, :] = (f[2:, :] - f[:-2, :]) / 2; it = (b - a)[1:-1, 1:-1]; ix, iy = ix[1:-1, 1:-1], iy[1:-1, 1:-1]
    A = np.array([[np.sum(ix * ix), np.sum(ix * iy)], [np.sum(ix * iy), np.sum(iy * iy)]]); r = -np.array([np.sum(ix * it), np.sum(iy * it)])
    ev = np.linalg.eigvalsh(A)
    if ev[0] < 1e-9: return None
    v = np.linalg.solve(A, r); return v[0], v[1], ev[0] / ev[1]
rng = np.random.default_rng(68)
def boot(x, B=2000):
    x = np.asarray(x); m = [np.median(rng.choice(x, len(x))) for _ in range(B)]; return float(np.percentile(m, 2.5)), float(np.percentile(m, 97.5))
res = {}
for name, mov in (("S2", S2), ("S3", S3)):
    rows = []
    for (t, cx, cy, s) in WIN[name]:
        side = -1 if cx > 940 else 1  # toward the nearer image side as a proxy for the nearer fin
        mant, fin = crop(mov, t, cx, cy, s), crop(mov, t, cx + side * 0.95 * s, cy, s)
        out = {"t": t, "box": [cx, cy, s], "frames": int(len(mant))}
        vs = {}
        for key, c in (("mantle", mant), ("fin", fin)):
            r = [lk(c[k], c[k + GAP]) for k in range(len(c) - GAP)]; r = [q for q in r if q is not None]
            vs[key] = np.array(r)
            out[key] = {"vx": float(np.median(vs[key][:, 0]) / N * 60), "vy": float(np.median(vs[key][:, 1]) / N * 60), "aperture": float(np.median(vs[key][:, 2])), "contrast_start": float(c[:10].std() / c[:10].mean()), "contrast_end": float(c[-10:].std() / c[-10:].mean())}
        n = min(len(vs["mantle"]), len(vs["fin"])); rel = (vs["mantle"][:n, :2] - vs["fin"][:n, :2]) / N * 60
        out["rel_vx"], out["rel_vy"] = float(np.median(rel[:, 0])), float(np.median(rel[:, 1])); out["rel_vy_ci"], out["rel_vx_ci"] = boot(rel[:, 1]), boot(rel[:, 0])
        rows.append(out)
    vy = np.array([r["rel_vy"] for r in rows]); vx = np.array([r["rel_vx"] for r in rows])
    bm = [np.mean(rng.choice(vy, len(vy))) for _ in range(2000)]
    res[name] = {"windows": rows, "mean_rel_vy": float(vy.mean()), "mean_rel_vy_ci": [float(np.percentile(bm, 2.5)), float(np.percentile(bm, 97.5))], "windows_positive_vy": int((vy > 0).sum()), "n_windows": len(vy), "median_abs_vx": float(np.median(np.abs(vx))), "median_abs_vy": float(np.median(np.abs(vy)))}
json.dump(res, open(OUT, "w"), indent=1)
for name in res:
    r = res[name]; print(f"\n== {name}: mean relative vy {r['mean_rel_vy']:+.4f} box-heights/s, 95% over windows [{r['mean_rel_vy_ci'][0]:+.4f}, {r['mean_rel_vy_ci'][1]:+.4f}], windows with vy>0: {r['windows_positive_vy']}/{r['n_windows']}; median |vx| {r['median_abs_vx']:.4f} vs median |vy| {r['median_abs_vy']:.4f}")
    for w in r["windows"]: print(f"  t {w['t']:>2}  box {w['box']}  mantle vx {w['mantle']['vx']:+.4f} vy {w['mantle']['vy']:+.4f} ap {w['mantle']['aperture']:.3f} | fin vx {w['fin']['vx']:+.4f} vy {w['fin']['vy']:+.4f} | rel vx {w['rel_vx']:+.4f} vy {w['rel_vy']:+.4f} [{w['rel_vy_ci'][0]:+.4f},{w['rel_vy_ci'][1]:+.4f}] | mantle contrast {w['mantle']['contrast_start']:.3f}->{w['mantle']['contrast_end']:.3f}")
p1 = all(r["mean_rel_vy_ci"][0] > 0 and r["windows_positive_vy"] / r["n_windows"] >= 0.75 for r in res.values())
p2 = all(r["median_abs_vx"] > r["median_abs_vy"] for r in res.values())
p4 = all(abs(w["mantle"]["contrast_end"] - w["mantle"]["contrast_start"]) / w["mantle"]["contrast_start"] > 0.2 for r in res.values() for w in r["windows"][:1])
print(f"\nP1 (downward relative motion in both movies: CI above 0 and at least 75% of windows positive) {p1} | P2 (|vx| above |vy| in both) {p2} | P4 (mantle contrast changes by more than 20% within the first window of each movie) {p4}")
print(f"VERDICT: {'SUPPORTED' if p1 else 'NOT SUPPORTED'} (needs P1)")
