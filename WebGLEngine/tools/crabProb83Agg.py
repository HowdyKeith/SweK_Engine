#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabProb83Agg.py -- aggregates Round 83 of brain/STEALTH_ROUNDS_WIP.md (paired comparison: per crab resample, predicted high-contrast gap minus observed high-contrast gap, same resamples as Round 82), written BEFORE it was run.
#   python3 -I tools/crabProb83Agg.py : Round 81's cases and readout (code copied); the 55 crabs resampled with replacement 2000 times (seed 1), the readout refitted on the resampled grey trials, the predicted high-contrast gap recomputed; 95 percent percentile interval per case. Also the observed high-contrast gap (Round 78) with the 55 crabs resampled the same way (per resample: mean over 0.6, 0.8, 1 of static rate - moving rate, trials of the resampled crabs).
import json, numpy as np
src = open("tools/crabProb81Agg.py").read().split("n_pos = n_band = 0")[0]; exec(src)
allrows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]
crabs = sorted(set(int(f[4]) for f in allrows)); g_by = {u: [(float(f[3]), int(f[6])) for f in allrows if int(f[4]) == u and f[0] == "Grey"] for u in crabs}
st = {u: [(float(f[3]), int(f[6]), f[0]) for f in allrows if int(f[4]) == u and f[0] != "Grey"] for u in crabs}
rg = np.random.default_rng(1); B = 2000; idx = rg.integers(0, 55, size=(B, 55)); Rc = {}
for name, d, stem in CASES:
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/{stem}_wc{'1' if c == 1.0 else c}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    Rc[name] = R
res = {n: [] for n in Rc}; obs = []
for b in range(B):
    cr = [crabs[i] for i in idx[b]]; g = [t for u in cr for t in g_by[u]]; xs0, ys = np.array([c for c, _ in g]), np.array([y for _, y in g], float)
    for name, R in Rc.items():
        a, bb = fit(np.array([R["none"][c] for c in xs0]), ys); res[name].append(np.mean([sig(a + bb * R["static"][c]) - sig(a + bb * R["moving"][c]) for c in (0.6, 0.8, 1.0)]))
    s_ = [t for u in cr for t in st[u]]
    obs.append(np.mean([np.mean([t[1] for t in s_ if t[2] == "Static stripes" and t[0] == c]) - np.mean([t[1] for t in s_ if t[2] == "Moving stripes" and t[0] == c]) for c in (0.6, 0.8, 1.0)]))
n_in = 0; ob = np.array(obs)
for name in Rc:
    d = np.array(res[name]) - ob; lo, hi = np.percentile(d, [2.5, 97.5]); n_in += lo <= 0 <= hi; print(f"{name}: predicted minus observed high gap, 95% interval [{lo:+.3f}, {hi:+.3f}] (median {np.median(d):+.3f}); includes 0: {lo <= 0 <= hi}")
P1 = n_in >= 3; print(f"P1 (the difference interval includes 0 in at least 3 of 4 cases) {P1} ({n_in})")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs P1)")
