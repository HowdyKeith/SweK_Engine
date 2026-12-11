#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabDrift86Agg.py -- aggregates Round 86 of brain/STEALTH_ROUNDS_WIP.md (does the drift gain contribute to the high-contrast gap?), written BEFORE the runs.
#   python3 -I tools/crabDrift86Agg.py : new runs brain/crabDrift86Runs/G1|G2/CVu_g0_h1_k300_q{q}_t{theta}_wc{c}.json (g = 0: no drift gain; q in 0, 100, 1000; theta in 0.03, 0.3; five contrasts; made by brain/crabThr55.mjs) against the committed g = 30 runs of Round 56 at the same q and theta. Round 81's grey-fitted readout and gap (high = mean over 0.6, 0.8, 1; low = mean over 0.2, 0.4). Rule: at both G1 and G2, over the six (q, theta) pairs, the mean high gap at g = 0 is below half the mean at g = 30.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]
def gap(d, g, q, t):
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/CVu_g{g}_h1_k300_q{q}_t{t}_wc{'1' if c == 1.0 else c}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    a, b = fit(np.array([R["none"][c] for c, _ in grey]), np.array([y for _, y in grey], float)); gp = np.array([sig(a + b * R["static"][c]) - sig(a + b * R["moving"][c]) for c in CS]); return gp[2:].mean(), gp[:2].mean(), b
ok = []
for geo in ("G1", "G2"):
    h0, h30 = [], []
    for q in (0, 100, 1000):
        for t in ("0.03", "0.3"):
            a0, l0, b0 = gap(f"crabDrift86Runs/{geo}", 0, q, t); a3, l3, b3 = gap(f"crabCV56Runs/{geo}", 30, q, t); h0.append(a0); h30.append(a3)
            print(f"{geo} q {q:4d} theta {t:4s}: g 0 high {a0:+.3f} low {l0:+.3f} (slope {b0:+.1f}) | g 30 high {a3:+.3f} low {l3:+.3f} (slope {b3:+.1f})")
    ok.append(np.mean(h0) < 0.5 * np.mean(h30)); print(f"{geo}: mean high gap g 0 {np.mean(h0):+.3f}, g 30 {np.mean(h30):+.3f}")
P1 = all(ok); print(f"P1 (mean high gap at g 0 below half that at g 30, at both geometries) {P1}")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs P1: the drift gain carries at least half of the high-contrast gap)")
