#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouOffsets74Agg.py -- aggregates Round 74 of brain/STEALTH_ROUNDS_WIP.md (Round 64's test applied to the trained Zhou inward loom unit), written BEFORE it was run.
#   python3 -I tools/zhouOffsets74Agg.py : on the 497 striped trials, logistic models of the response, held-out by 11-fold cross-validation by crab (crabs sorted by ID, fold = rank mod 11), log-likelihood summed over held-out trials:
#     M0: one free offset per contrast (5 values, shared by static and moving stripes); M1: M0 + one free shift for moving stripes; M2: M1 + g * D, D = the unit's MEAN native response to the striped stimulus minus its response to the plain ellipse at the same contrast (T = 1.25 and 2.5 s, each inward and each outward solution; medians by type).
#   Ridge 1e-3 on all coefficients, Newton fit.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]
tr = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in rows if f[0] != "Grey"]; assert len(tr) == 497
crabs = sorted(set(int(f[4]) for f in rows)); assert len(crabs) == 55; fold = {c: i % 11 for i, c in enumerate(crabs)}
y = np.array([t[2] for t in tr], float); fo = np.array([fold[t[3]] for t in tr]); mv = np.array([t[0] == "Moving stripes" for t in tr], float); ci = np.array([CS.index(t[1]) for t in tr])
def design(extra):
    cols = [(ci == k).astype(float) for k in range(5)]; M0 = np.stack(cols, 1); M1 = np.concatenate([M0, mv[:, None]], 1); return M0, M1, np.concatenate([M1, extra[:, None]], 1)
def fit(X, yy):
    w = np.zeros(X.shape[1])
    for _ in range(100):
        p = sig(X @ w); H = (X * (p * (1 - p))[:, None]).T @ X + 1e-3 * np.eye(len(w)); d = np.linalg.solve(H, X.T @ (yy - p) - 1e-3 * w); w += d
        if np.abs(d).max() < 1e-10: break
    return w
def cv(X):
    L = 0.0
    for f in range(11):
        w = fit(X[fo != f], y[fo != f]); p = np.clip(sig(X[fo == f] @ w), 1e-9, 1 - 1e-9); L += np.sum(np.where(y[fo == f] == 1, np.log(p), np.log(1 - p)))
    return L
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; out = {}
for T in ("1.25", "2.5"):
    fl = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz")
    for ty in ("inward", "outward"):
        d1, d2 = [], []
        for r in (r for r in runs if r["type"] == ty):
            W = np.array(r["W"]).reshape(-1); P = {k: float(sig(np.maximum(0, fl[k] @ W + r["b_r"]) + r["b"]).mean()) for k in fl.files}
            D = np.array([P[f"{'moving' if t[0] == 'Moving stripes' else 'static'}_{t[1]}"] - P[f"none_{t[1]}"] for t in tr]); D = D / (D.std() + 1e-12)
            M0, M1, M2 = design(D); L0, L1, L2 = cv(M0), cv(M1), cv(M2); d1.append(L1 - L0); d2.append(L2 - L1)
        out[(T, ty)] = (np.median(d1), np.median(d2), L0); print(f"T {T} {ty:7s} n {len(d1):2d}: M1 - M0 {np.median(d1):+.2f}; M2 - M1 (median) {np.median(d2):+.2f}, range [{min(d2):+.2f}, {max(d2):+.2f}]; M0 held-out LL {L0:.2f}")
P1 = all(out[(T, "inward")][1] <= 2 for T in ("1.25", "2.5")); P2 = 0.5 <= out[("1.25", "inward")][0] <= 2.5
print(f"P1 (inward M2 - M1 at most 2 at both T) {P1} | P2 (M1 - M0 between 0.5 and 2.5) {P2}")
print(f"VERDICT: {'SUPPORTED' if any(out[(T, ty)][1] > 2 for T in ('1.25', '2.5') for ty in ('inward',)) else 'NOT SUPPORTED'} (needs the inward unit's response difference to add more than 2 held-out log-likelihood units over M1 at T 1.25 or 2.5)")
