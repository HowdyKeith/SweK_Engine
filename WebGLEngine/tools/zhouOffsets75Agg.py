#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouOffsets75Agg.py -- aggregates Round 75 of brain/STEALTH_ROUNDS_WIP.md (a bootstrap over crabs for Round 74's held-out gains), written BEFORE it was run.
#   python3 -I tools/zhouOffsets75Agg.py : the Round 74 models M0, M1, M2 (same folds, ridge, feature D; the code is imported by copy), per-crab held-out log-likelihood differences (M1 - M0, and M2 - M1 for each inward solution at T 1.25 and 2.5 s, median over solutions per crab); 10000 bootstrap resamples of the 55 crabs (seed 1), 95 percent percentile intervals of the summed difference.
import json, numpy as np
src = open("tools/zhouOffsets74Agg.py").read().split("runs = json.load")[0]; exec(src)
def percrab(X):
    ll = np.zeros(len(y))
    for f in range(11):
        w = fit(X[fo != f], y[fo != f]); p = np.clip(sig(X[fo == f] @ w), 1e-9, 1 - 1e-9); ll[fo == f] = np.where(y[fo == f] == 1, np.log(p), np.log(1 - p))
    cid = np.array([t[3] for t in tr]); return np.array([ll[cid == c].sum() for c in crabs])
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; rg = np.random.default_rng(1); idx = rg.integers(0, 55, size=(10000, 55))
def boot(d): s = d[idx].sum(axis=1); return d.sum(), np.percentile(s, 2.5), np.percentile(s, 97.5)
res = {}
for T in ("1.25", "2.5"):
    fl = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); d1, d2 = [], []
    for r in (r for r in runs if r["type"] == "inward"):
        W = np.array(r["W"]).reshape(-1); P = {k: float(sig(np.maximum(0, fl[k] @ W + r["b_r"]) + r["b"]).mean()) for k in fl.files}
        D = np.array([P[f"{'moving' if t[0] == 'Moving stripes' else 'static'}_{t[1]}"] - P[f"none_{t[1]}"] for t in tr]); D = D / (D.std() + 1e-12)
        M0, M1, M2 = design(D); a0, a1, a2 = percrab(M0), percrab(M1), percrab(M2); d1.append(a1 - a0); d2.append(a2 - a1)
    res[T] = (boot(np.median(d1, axis=0)), boot(np.median(d2, axis=0))); print(f"T {T} inward: M1 - M0 {res[T][0][0]:+.2f} [{res[T][0][1]:+.2f}, {res[T][0][2]:+.2f}]; M2 - M1 (median over solutions per crab) {res[T][1][0]:+.2f} [{res[T][1][1]:+.2f}, {res[T][1][2]:+.2f}]")
P1 = res["1.25"][0][1] <= 0; P2 = res["1.25"][1][1] <= 0
print(f"P1 (M1 - M0 interval includes 0) {P1} | P2 (inward M2 - M1 at 1.25 s interval includes 0) {P2}")
print(f"VERDICT: {'SUPPORTED' if res['1.25'][1][1] > 0 or res['2.5'][1][1] > 0 else 'NOT SUPPORTED'} (needs the lower end of the inward M2 - M1 interval above 0 at T 1.25 or 2.5)")
