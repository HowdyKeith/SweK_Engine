#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabTerm84Agg.py -- aggregates Round 84 of brain/STEALTH_ROUNDS_WIP.md (which crab-model term makes the high-contrast moving-below-static gap?), written BEFORE it was run.
#   python3 -I tools/crabTerm84Agg.py : the 24 committed settings per geometry (g in {30, 100} the drift gain, q in {0, 100, 1000} the texture-masking strength, theta in {0.03, 0.1, 0.3, 1} the threshold; h 1, kappa 300; polarity "on") of Round 56 at G1 (brain/crabCV56Runs/G1) and G2 (G2). For each setting: Round 81's grey-fitted readout (copied), the predicted high-contrast gap (mean over 0.6, 0.8, 1 of p_static - p_moving) and the low-contrast gap (0.2, 0.4). Means by q, by g and by theta. No new simulation.
import json, numpy as np
src = open("tools/crabProb81Agg.py").read().split("CASES = ")[0]; exec(src)
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]
src2 = open("tools/crabProb81Agg.py").read(); exec("def fit" + src2.split("def fit")[1].split("n_pos = n_band = 0")[0])
out = {}
for geo in ("G1", "G2"):
    res = []
    for g in (30, 100):
        for q in (0, 100, 1000):
            for t in ("0.03", "0.1", "0.3", "1"):
                R = {s: {} for s in ("none", "static", "moving")}
                for c in CS:
                    j = json.load(open(f"brain/crabCV56Runs/{geo}/CVu_g{g}_h1_k300_q{q}_t{t}_wc{'1' if c == 1.0 else c}.json"))
                    for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
                a, b = fit(np.array([R["none"][c] for c, _ in grey]), np.array([y for _, y in grey], float))
                gap = np.array([sig(a + b * R["static"][c]) - sig(a + b * R["moving"][c]) for c in CS]); res.append({"g": g, "q": q, "t": t, "hi": gap[2:].mean(), "lo": gap[:2].mean(), "b": b})
    out[geo] = res
    for key, vals in (("q", (0, 100, 1000)), ("g", (30, 100)), ("t", ("0.03", "0.1", "0.3", "1"))):
        print(f"{geo} by {key}: " + "; ".join(f"{v}: high {np.mean([r['hi'] for r in res if r[key] == v]):+.3f} low {np.mean([r['lo'] for r in res if r[key] == v]):+.3f}" for v in vals))
    print(f"{geo}: settings with high gap above 0.087: {sum(r['hi'] > 0.087 for r in res)} of 24; with positive readout slope: {sum(r['b'] > 0 for r in res)} of 24")
f = lambda geo: np.mean([r["hi"] for r in out[geo] if r["q"] == 0]) < 0.5 * np.mean([r["hi"] for r in out[geo] if r["q"] > 0])
P1 = f("G1") and f("G2"); P2 = all(np.mean([r["hi"] for r in out[geo] if r["q"] == 1000]) > np.mean([r["hi"] for r in out[geo] if r["q"] == 100]) for geo in out)
print(f"P1 (high gap with q = 0 below half of the mean with q above 0, at G1 and G2) {P1} | P2 (mean high gap at q = 1000 above q = 100 at both) {P2}")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs P1: the texture-masking term carries the high-contrast gap)")
