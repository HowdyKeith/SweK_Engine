#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonAgg72.py -- aggregates Round 72 of brain/STEALTH_ROUNDS_WIP.md (the Round 69 trained M = 1 filters on the Santon stimuli, expansion compressed to 0.75, 1.0, 1.25, 1.5, 2.0 s), written BEFORE the new flows were computed or read.
#   python3 -I tools/zhouSantonAgg72.py : for each T (flows brain/zhouLrfRuns/santon_flows_T{T}.npz) and each of the 20 trained solutions, the MEAN feature of Round 71; the logistic readout on the feature fitted on grey trials; then (i) in-sample A, B as in Round 71 and (ii) 11-fold cross-validation by crab (crabs sorted by ID, fold = rank mod 11; readout fitted on the grey trials of the 10 other folds' crabs, two-constant null rates from their striped trials; scored on the held-out crabs' striped trials), A_cv and B_cv summed over folds; (iii) the number of the 5 contrasts at which the median inward prediction for moving stripes is below that for static stripes.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; TS = ["0.75", "1.0", "1.25", "1.5", "2.0"]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); ll = lambda p, y: np.log(np.clip(p if y else 1 - p, 1e-9, 1))
trials = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; trials = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in trials]
assert len(trials) == 754
crabs = sorted(set(t[3] for t in trials)); assert len(crabs) == 55; fold = {c: i % 11 for i, c in enumerate(crabs)}
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; KEY = {"Grey": "none", "Static stripes": "static", "Moving stripes": "moving"}
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
def score(P, tr, te):  # readout and two-constant null from tr trials, A and B on the striped trials in te
    g = [t for t in tr if t[0] == "Grey"]; a, bb = fit(np.array([P[f"none_{t[1]}"] for t in g]), np.array([t[2] for t in g], float))
    rate = {s: np.clip(np.mean([t[2] for t in tr if t[0] == s]), 1e-9, 1 - 1e-9) for s in ("Static stripes", "Moving stripes")}
    st = [t for t in te if t[0] != "Grey"]
    L1 = sum(ll(sig(a + bb * P[f"{KEY[t[0]]}_{t[1]}"]), t[2]) for t in st); L0 = sum(ll(sig(a + bb * P[f"none_{t[1]}"]), t[2]) for t in st); L2 = sum(ll(rate[t[0]], t[2]) for t in st)
    return L1 - L0, L1 - L2, bb
summary = {}
for T in TS:
    fl = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); print(f"\n===== expansion compressed to {T} s ({fl['none_1.0'].shape[0]} time steps) =====")
    rows = []
    for r in runs:
        W = np.array(r["W"]).reshape(-1); br, b = r["b_r"], r["b"]; P = {k: float(sig(np.maximum(0, fl[k] @ W + br) + b).mean()) for k in fl.files}
        A, B, sl = score(P, trials, trials); Acv = Bcv = 0.0
        for f in range(11):
            Ai, Bi, _ = score(P, [t for t in trials if fold[t[3]] != f], [t for t in trials if fold[t[3]] == f]); Acv += Ai; Bcv += Bi
        rows.append({"type": r["type"], "A": A, "B": B, "Acv": Acv, "Bcv": Bcv, "slope": sl, "static": [P[f"static_{c}"] for c in CS], "moving": [P[f"moving_{c}"] for c in CS]})
    for ty in ("outward", "inward", "zero"):
        o = [x for x in rows if x["type"] == ty]
        if not o: continue
        med = lambda k: float(np.median([x[k] for x in o])); st = np.median([x["static"] for x in o], axis=0); mv = np.median([x["moving"] for x in o], axis=0)
        summary[(T, ty)] = {"A": med("A"), "B": med("B"), "Acv": med("Acv"), "Bcv": med("Bcv"), "supp": int((mv < st).sum())}
        s = summary[(T, ty)]; print(f"{ty:8s} n {len(o):2d} in-sample A {s['A']:+8.2f} B {s['B']:+8.2f} | 11-fold by crab A_cv {s['Acv']:+8.2f} B_cv {s['Bcv']:+8.2f} | moving < static at {s['supp']} of 5 contrasts (static {np.round(st, 3)}, moving {np.round(mv, 3)})")
g = lambda T, k: summary[(T, "inward")][k]
P1 = g("1.25", "Acv") > 10 and g("1.25", "Bcv") > 0; P2 = all(summary[(T, ty)]["supp"] < 3 for T in TS for ty in ("inward", "outward") if (T, ty) in summary)
P3 = g("1.0", "A") > g("1.5", "A"); passes = [T for T in TS if g(T, "Acv") > 10 and g(T, "Bcv") > 0 and g(T, "supp") >= 3]
print(f"\nP1 (inward, T 1.25: A_cv > 10 and B_cv > 0) {P1} | P2 (no unit at any T has moving below static at 3 or more contrasts) {P2} | P3 (inward in-sample A at T 1.0 above that at 1.5) {P3}")
print(f"VERDICT: {'SUPPORTED' if passes else 'NOT SUPPORTED'} (needs, at some T, inward median A_cv > 10, B_cv > 0 AND moving below static at 3 or more of 5 contrasts: {passes})")
