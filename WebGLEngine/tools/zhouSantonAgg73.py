#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonAgg73.py -- aggregates Round 73 of brain/STEALTH_ROUNDS_WIP.md (do the trained Round 69 filters, which are mirror-symmetric about the horizontal axis, respond differently to stripes moving UP than DOWN?), written BEFORE the upward flows were computed or read.
#   python3 -I tools/zhouSantonAgg73.py : for T in 1.25 and 2.5 s, MEAN feature (as Round 71) of each trained solution for downward moving stripes (flows brain/zhouLrfRuns/santon_flows_T{T}.npz, key moving_c) and upward (brain/zhouLrfRuns/santon_flows_up_T{T}.npz); per type, median over solutions of the relative difference |up - down| / down at each contrast, and whether sign(moving - static) agrees between up and down.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; res = {}
for T in ("1.25", "2.5"):
    dn = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); up = np.load(f"brain/zhouLrfRuns/santon_flows_up_T{T}.npz")
    for ty in ("inward", "outward"):
        rel, agree = [], []
        for r in (r for r in runs if r["type"] == ty):
            W = np.array(r["W"]).reshape(-1); f = lambda X: float(sig(np.maximum(0, X @ W + r["b_r"]) + r["b"]).mean())
            d = np.array([f(dn[f"moving_{c}"]) for c in CS]); u = np.array([f(up[f"moving_{c}"]) for c in CS]); s = np.array([f(dn[f"static_{c}"]) for c in CS])
            rel.append(np.abs(u - d) / d); agree.append(np.sign(u - s) == np.sign(d - s))
        res[(T, ty)] = (np.median(rel, axis=0), np.mean(agree, axis=0)); print(f"T {T} {ty:7s} n {len(rel)}: median |up-down|/down by contrast {np.round(res[(T, ty)][0], 4)}; fraction of solutions with the same sign of (moving - static) {np.round(res[(T, ty)][1], 2)}")
P1 = all(res[(T, "inward")][0].mean() < 0.03 for T in ("1.25", "2.5")); P2 = all(res[(T, "outward")][0].mean() < 0.03 for T in ("1.25", "2.5")); P3 = all((res[(T, ty)][1] >= 0.75).sum() >= 4 for T in ("1.25", "2.5") for ty in ("inward", "outward"))
ok = all(res[(T, "inward")][0].mean() < 0.03 and res[(T, "inward")][0].max() < 0.08 for T in ("1.25", "2.5"))
print(f"P1 (inward: mean over contrasts of the median relative difference < 0.03 at both T) {P1} | P2 (same for outward) {P2} | P3 (at 4 or more contrasts at least 75% of solutions agree in sign of moving - static, both types and T) {P3}")
print(f"VERDICT: {'SUPPORTED' if ok else 'NOT SUPPORTED'} (needs, at both T, inward mean relative difference < 0.03 and max over contrasts < 0.08, i.e. the units are blind to the stripes' direction)")
