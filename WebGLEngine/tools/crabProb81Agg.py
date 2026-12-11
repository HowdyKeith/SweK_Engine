#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabProb81Agg.py -- aggregates Round 81 of brain/STEALTH_ROUNDS_WIP.md (the crab network's moving-below-static gap in PROBABILITY units, through a readout fitted on grey trials only), written BEFORE it was run.
#   python3 -I tools/crabProb81Agg.py : for the four Round 64 cases (committed cell files, keys none / static / moving = the alarm size in degrees, null = no alarm; R = (74 - size)/74, 0 if none), a logistic readout p = sigmoid(a + b*R) fitted on the 257 grey trials with R of the plain ellipse at each trial's contrast (Newton, ridge 1e-6), then predicted p for static and moving at each contrast; gap = p_static - p_moving; high = mean over 0.6, 0.8, 1; low = mean over 0.2, 0.4. Observed (Round 78): high +0.174, low -0.047. Also the slope b.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
CASES = [("G1", "crabCV56Runs/G1", "CVu_g30_h1_k300_q100_t0.03"), ("G2", "crabCV56Runs/G2", "CVu_g30_h1_k300_q100_t0.1"), ("G3", "crabCV57Runs/G3", "CVu_g100_h1_k300_q0_t0.3"), ("exponential", "crabCV61Runs/exp", "CVk_g1000_h3_k300_q1000_c0.12_n8")]
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]; assert len(grey) == 257
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
n_pos = n_band = 0
for name, d, stem in CASES:
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/{stem}_wc{'1' if c == 1.0 else c}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    a, b = fit(np.array([R["none"][c] for c, _ in grey]), np.array([y for _, y in grey], float))
    ps = np.array([sig(a + b * R["static"][c]) for c in CS]); pm = np.array([sig(a + b * R["moving"][c]) for c in CS]); gap = ps - pm; hi, lo = gap[2:].mean(), gap[:2].mean()
    print(f"{name}: readout slope {b:+.2f}; predicted static {np.round(ps, 3)} moving {np.round(pm, 3)}; gap {np.round(gap, 3)}; high {hi:+.3f}, low {lo:+.3f}")
    n_pos += hi > 0; n_band += 0.087 <= hi <= 0.261
P1 = n_pos >= 4; P2 = n_band >= 3
print(f"observed (Round 78): high +0.174, low -0.047 | P1 (predicted high gap above 0 in all four) {P1} ({n_pos}) | P2 (high gap within 0.087 to 0.261 in at least 3 of 4) {P2} ({n_band})")
print(f"VERDICT: {'SUPPORTED' if P2 else 'NOT SUPPORTED'} (needs P2: the network's gap in probability units within half to one and a half times the observed 0.174 at 3 of 4 cases)")
