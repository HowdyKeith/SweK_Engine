#!/usr/bin/env python3 -I
# WebGLEngine/tools/predTable90Agg.py -- Round 90 of brain/STEALTH_ROUNDS_WIP.md: the registered prediction table of the two model families for a new experiment with stripes moving DOWN and UP, and the number of trials per arm needed to see the difference, written BEFORE it was run. Reads committed runs and flows only.
#   python3 -I tools/predTable90Agg.py : (a) crab model, setting g 30, q 100, theta 0.03 (h 1, kappa 300, polarity "on"; the setting Round 87 chose at G1; at G2 it chose theta 0.1, for which no up runs exist, so theta 0.03 is used for both) at G1 and G2: R of plain, static, down, up per contrast (down and static and plain from the committed Round 56 runs, up from Round 89); the Round 81 readout fitted on the 257 grey trials; predicted response probability. (b) Zhou inward unit, median over the 14 inward solutions, MEAN feature at T = 1.25 and 2.5 s (flows santon_flows_T*.npz for plain, static, down; santon_flows_up_T*.npz for up), the Round 71 readout fitted on the grey trials. (c) for up versus down, mean of the predicted probability over contrasts 0.6, 0.8, 1, the difference, and n trials per arm for 80 percent power at a two-sided 0.05 (normal approximation for two independent proportions; crab clustering and repeated trials per crab ignored, so the number is a floor).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c)
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]; assert len(grey) == 257
def nper(p1, p2): pb = (p1 + p2) / 2; return (1.96 * np.sqrt(2 * pb * (1 - pb)) + 0.8416 * np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p1 - p2) ** 2
out = {}
for geo in ("G1", "G2"):
    j = {c: json.load(open(f"brain/crabCV56Runs/{geo}/CVu_g30_h1_k300_q100_t0.03_wc{c_(c)}.json")) for c in CS}; up = {c: json.load(open(f"brain/crabDir89Runs/{geo}/CVu_g30_h1_k300_q100_t0.03_wc{c_(c)}_up.json"))["moving"] for c in CS}
    R = {"plain": {c: Rv(j[c]["none"]) for c in CS}, "static": {c: Rv(j[c]["static"]) for c in CS}, "down": {c: Rv(j[c]["moving"]) for c in CS}, "up": {c: Rv(up[c]) for c in CS}}
    a, b = fit(np.array([R["plain"][c] for c, _ in grey]), np.array([y for _, y in grey], float)); P = {k: np.array([sig(a + b * R[k][c]) for c in CS]) for k in R}; out[f"crab {geo}"] = P
for T in ("1.25", "2.5"):
    dn = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); up = np.load(f"brain/zhouLrfRuns/santon_flows_up_T{T}.npz"); runs = [r for r in json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"] if r["type"] == "inward"]; acc = {k: [] for k in ("plain", "static", "down", "up")}
    for r in runs:
        W = np.array(r["W"]).reshape(-1); f = lambda X: float(sig(np.maximum(0, X @ W + r["b_r"]) + r["b"]).mean())
        F = {"plain": [f(dn[f"none_{c}"]) for c in CS], "static": [f(dn[f"static_{c}"]) for c in CS], "down": [f(dn[f"moving_{c}"]) for c in CS], "up": [f(up[f"moving_{c}"]) for c in CS]}
        a, b = fit(np.array(F["plain"])[[CS.index(c) for c, _ in grey]], np.array([y for _, y in grey], float))
        for k in acc: acc[k].append([sig(a + b * v) for v in F[k]])
    out[f"Zhou inward T {T}"] = {k: np.median(v, axis=0) for k, v in acc.items()}
res = {}
for name, P in out.items():
    print(f"{name}: predicted response probability by contrast {CS}")
    for k in ("plain", "static", "down", "up"): print(f"   {k:7s} {np.round(P[k], 3)}")
    d, u = P["down"][2:].mean(), P["up"][2:].mean(); n = nper(d, u) if abs(d - u) > 1e-6 else float("inf"); res[name] = (u - d, n); print(f"   up - down (mean over 0.6, 0.8, 1) {u - d:+.3f} (down {d:.3f}, up {u:.3f}); trials per arm for 80% power: {n:.0f}")
c1 = [res[f"crab {g}"][0] for g in ("G1", "G2")]; z1 = [res[f"Zhou inward T {T}"][0] for T in ("1.25", "2.5")]
P1 = all(v >= 0.15 for v in c1); P2 = all(abs(v) <= 0.02 for v in z1); P3 = all(res[f"crab {g}"][1] <= 60 for g in ("G1", "G2")); P4 = all(res[f"Zhou inward T {T}"][1] >= 1000 for T in ("1.25", "2.5"))
print(f"P1 (crab up - down at least +0.15 at G1 and G2) {P1} | P2 (Zhou |up - down| at most 0.02 at both T) {P2} | P3 (crab n per arm at most 60) {P3} | P4 (Zhou n per arm at least 1000) {P4}")
print(f"VERDICT: {'SUPPORTED' if P1 and P2 else 'NOT SUPPORTED'} (needs P1 and P2: the two families differ by at least 0.13 in predicted response probability for up versus down stripes at high contrast)")
