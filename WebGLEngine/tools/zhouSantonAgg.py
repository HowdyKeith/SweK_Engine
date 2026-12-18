#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonAgg.py -- aggregates Round 70 of brain/STEALTH_ROUNDS_WIP.md (the trained M = 1 loom-detection filters of Round 69 on the Santon treadmill stimuli), written BEFORE the flows were computed or read.
#   python3 -I tools/zhouSantonAgg.py -> for each of the 20 trained M = 1 solutions: the model's native probability of hit for each of the 15 stimuli (mean over the 333 time steps of sigmoid(relu(b_r + <X, W>) + b)), a logistic readout P(response) = sigmoid(a + b*R) fitted on the 257 GREY trials only (R = the grey stimulus's native probability at the trial's contrast), then on the 497 striped trials:
#   model log-lik; plain null (stripes ignored: R of the grey stimulus at the same contrast); two-constant null (the observed pooled response rates of the static and of the moving trials: 2 free parameters, in sample, favourable to the null); A = model - plain null, B = model - two-constant null; the predicted rate of the moving stripes at contrast 0.2 (observed 0.041).
# Solutions are grouped by the Round 69 type (outward, inward, zero); medians per type.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); ll = lambda p, y: np.log(np.clip(p if y else 1 - p, 1e-9, 1))
trials = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]
trials = [(f[0], float(f[3]), int(f[6])) for f in trials]
assert len(trials) == 754
grey = [t for t in trials if t[0] == "Grey"]; striped = [t for t in trials if t[0] != "Grey"]; assert len(grey) == 257 and len(striped) == 497
fl = np.load("brain/zhouLrfRuns/santon_flows.npz"); runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]
KEY = {"Grey": "none", "Static stripes": "static", "Moving stripes": "moving"}
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
rate = {s: np.mean([t[2] for t in striped if t[0] == s]) for s in ("Static stripes", "Moving stripes")}
LL2 = sum(ll(rate[t[0]], t[2]) for t in striped)
out = []
for r in runs:
    W = np.array(r["W"]).reshape(-1); br, b = r["b_r"], r["b"]
    P = {k: float(np.mean(sig(np.maximum(0, fl[k] @ W + br) + b))) for k in fl.files}   # keys "none_0.2" ...
    Rg = {c: P[f"none_{c}"] for c in CS}
    xs = np.array([Rg[t[1]] for t in grey]); ys = np.array([t[2] for t in grey], float); a, bb = fit(xs, ys)
    pm = lambda s, c: float(sig(a + bb * P[f"{KEY[s]}_{c}"])); pn = lambda c: float(sig(a + bb * Rg[c]))
    L1 = sum(ll(pm(t[0], t[1]), t[2]) for t in striped); L0 = sum(ll(pn(t[1]), t[2]) for t in striped)
    out.append({"seed": r["seed"], "type": r["type"], "A": L1 - L0, "B": L1 - LL2, "mv02": pm("Moving stripes", 0.2), "st02": pm("Static stripes", 0.2), "ratio_mv_grey_1": P["moving_1.0"] / max(P["none_1.0"], 1e-12), "P_grey": [Rg[c] for c in CS], "P_static": [P[f"static_{c}"] for c in CS], "P_moving": [P[f"moving_{c}"] for c in CS], "slope": bb})
    print(f"seed {r['seed']:2d} {r['type']:8s} native P grey {np.round(out[-1]['P_grey'], 3)} static {np.round(out[-1]['P_static'], 3)} moving {np.round(out[-1]['P_moving'], 3)} | slope {bb:+.1f} A {L1 - L0:+.2f} B {L1 - LL2:+.2f} moving@0.2 {out[-1]['mv02']:.3f}")
print(f"\ntwo-constant null log-lik {LL2:.2f}; observed moving 0.2 rate 0.041")
med = {}
for ty in ("outward", "inward", "zero"):
    o = [x for x in out if x["type"] == ty]
    if not o: continue
    med[ty] = {"A": float(np.median([x["A"] for x in o])), "B": float(np.median([x["B"] for x in o])), "mv02": float(np.median([x["mv02"] for x in o])), "ratio": float(np.median([x["ratio_mv_grey_1"] for x in o])), "n": len(o)}
    print(f"{ty:8s} n {len(o):2d}  median A {med[ty]['A']:+.2f}  median B {med[ty]['B']:+.2f}  median predicted moving@0.2 {med[ty]['mv02']:.3f}  median R(moving)/R(grey) at contrast 1 {med[ty]['ratio']:.2f}")
P1 = all(m["ratio"] > 1 for t, m in med.items() if t != "zero"); P2 = all(m["B"] <= 0 for t, m in med.items() if t != "zero"); P3 = all(m["mv02"] > 0.041 for t, m in med.items() if t != "zero")
dm = lambda ty: float(np.median([np.mean(np.array(x["P_moving"][1:]) - np.array(x["P_static"][1:])) for x in out if x["type"] == ty])); P4 = dm("outward") > 0
print(f"\nP1 (moving stripes raise the native response above the plain ellipse at contrast 1, outward and inward medians) {P1} | P2 (no type has median B above 0) {P2} | P3 (predicted moving@0.2 above the observed 0.041 for both types) {P3} | P4 (outward: native response to moving stripes above static, contrasts 0.4 to 1) {P4}")
ok = [t for t, m in med.items() if t != "zero" and m["A"] > 10 and m["B"] > 0]
print(f"VERDICT: {'SUPPORTED' if ok else 'NOT SUPPORTED'} (needs a type with median A above 10 and median B above 0: {ok})")
