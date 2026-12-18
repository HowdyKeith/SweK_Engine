#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabRand91Agg.py -- aggregates Round 91 (the Round 88 selection, scoring and bootstrap, copied, over a grid of 24 settings drawn without the animals: brain/crabRand91Settings.json; runs brain/crabRand91Runs/G1|G2/R{i}_wc{c}.json made by brain/crabThr55.mjs); aggregates Round 91 of brain/STEALTH_ROUNDS_WIP.md (held-out-by-crab selection of the crab setting by LIKELIHOOD, scored on the held-out crabs' log-likelihood and on the pooled high-contrast gap), written BEFORE it was run. Reads committed runs only.
#   python3 -I tools/crabHeld87Agg.py : at G1 and G2 separately, 30 settings: Round 56's 24 (g 30 or 100, q 0/100/1000, theta 0.03/0.1/0.3/1; h 1, kappa 300) plus Round 86's 6 at g 0 (q 0/100/1000, theta 0.03/0.3). Folds: crabs sorted by ID, fold = rank mod 11. Per fold: the readout of each setting is fitted on the TRAINING crabs' grey trials (Round 81's readout); the setting with the highest log-likelihood on the TRAINING crabs' striped trials (p = sigmoid(a + b R_stim,c)) is chosen; then, on the held-out crabs' striped trials: (a) the model's log-likelihood; (b) M0 and M1 of Round 64 fitted on the training striped trials and scored on the held-out ones; (c) the chosen setting's predicted per-contrast gap. Pooled over folds: the model's held-out LL minus M0 and M1; the pooled predicted high gap (mean over 0.6, 0.8, 1 of the fold-averaged predicted gaps, each fold weighted by its number of held-out striped trials) against the observed high gap of all 497 striped trials; 95% interval of the difference from 2000 resamples of the 55 crabs (seed 1) of the OBSERVED gap only (the selection and readout are held fixed per fold).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); ll = lambda p, y: np.log(np.clip(p if y else 1 - p, 1e-9, 1))
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; T = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in rows]
crabs = sorted(set(t[3] for t in T)); fold = {u: i % 11 for i, u in enumerate(crabs)}; ST = {"Static stripes": "static", "Moving stripes": "moving"}
def load(d, g, q, t):
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/CVu_g{g}_h1_k300_q{q}_t{t}_wc{'1' if c == 1.0 else c}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    return R
def loadR(geo, i):
    R = {s_: {} for s_ in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/crabRand91Runs/{geo}/R{i}_wc{'1' if c == 1.0 else c}.json"))
        for s_ in R: R[s_][c] = 0.0 if j[s_] is None else (74 - j[s_]) / 74
    return R
def glm(Xr, y):  # logistic fit with ridge 1e-3 (Round 74's), for M0 and M1
    w = np.zeros(Xr.shape[1])
    for _ in range(100):
        p = sig(Xr @ w); H = (Xr * (p * (1 - p))[:, None]).T @ Xr + 1e-3 * np.eye(len(w)); d = np.linalg.solve(H, Xr.T @ (y - p) - 1e-3 * w); w += d
        if np.abs(d).max() < 1e-10: break
    return w
def design(tr, m): return np.array([[1.0 * (t[1] == c) for c in CS] + ([1.0 * (t[0] == "Moving stripes")] if m else []) for t in tr])
def obs_gap(tr):
    g = []
    for c in (0.6, 0.8, 1.0):
        s = [t[2] for t in tr if t[0] == "Static stripes" and t[1] == c]; m = [t[2] for t in tr if t[0] == "Moving stripes" and t[1] == c]; g.append(np.mean(s) - np.mean(m))
    return np.mean(g)

rg = np.random.default_rng(1); idx = rg.integers(0, 55, size=(10000, 55)); res = {}
for geo in ("G1", "G2"):
    S = [loadR(geo, i) for i in range(24)]
    rec = []  # (crab, stimulus, contrast, LL model - LL M1, LL model - LL M0)
    for f in range(11):
        tr = [t for t in T if fold[t[3]] != f]; te = [t for t in T if fold[t[3]] == f and t[0] != "Grey"]; gr = [t for t in tr if t[0] == "Grey"]; trs = [t for t in tr if t[0] != "Grey"]; best = None
        for k, R in enumerate(S):
            a, b = fit(np.array([R["none"][t[1]] for t in gr]), np.array([t[2] for t in gr], float)); L = sum(ll(sig(a + b * R[ST[t[0]]][t[1]]), t[2]) for t in trs)
            if best is None or L > best[0]: best = (L, k, a, b)
        _, k, a, b = best; R = S[k]; ytr = np.array([t[2] for t in trs], float); w0 = glm(design(trs, 0), ytr); w1 = glm(design(trs, 1), ytr)
        for t in te: lm = ll(sig(a + b * R[ST[t[0]]][t[1]]), t[2]); l0 = ll(sig(design([t], 0)[0] @ w0), t[2]); l1 = ll(sig(design([t], 1)[0] @ w1), t[2]); rec.append((t[3], t[0], t[1], lm - l1, lm - l0))
    res[geo] = rec
    def percrab(sel, col):
        d = np.zeros(55)
        for r in rec:
            if sel(r): d[crabs.index(r[0])] += r[col]
        return d
    def boot(d): s_ = d[idx].sum(axis=1); return d.sum(), np.percentile(s_, 2.5), np.percentile(s_, 97.5)
    groups = {"all": lambda r: True, "static": lambda r: r[1] == "Static stripes", "moving": lambda r: r[1] == "Moving stripes", "low contrast (0.2, 0.4)": lambda r: r[2] <= 0.4, "high contrast (0.6 to 1)": lambda r: r[2] >= 0.6}
    print(f"{geo}: model - M1 (held out), total and 95% interval over crab resamples")
    for name, sel in groups.items():
        t_, lo, hi = boot(percrab(sel, 3)); res[(geo, name)] = (t_, lo, hi); print(f"   {name:26s} {t_:+7.2f} [{lo:+7.2f}, {hi:+7.2f}]")
    t_, lo, hi = boot(percrab(lambda r: True, 4)); print(f"   (model - M0, all)          {t_:+7.2f} [{lo:+7.2f}, {hi:+7.2f}]")
P1 = all(res[(g, "all")][1] > 0 for g in ("G1", "G2")); P2 = all(res[(g, "all")][0] > 0 for g in ("G1", "G2")); P3 = all(res[(g, "moving")][0] > 0.5 * res[(g, "all")][0] for g in ("G1", "G2"))
print(f"P1 (lower end of the interval of model - M1 above 0 at both) {P1} | P2 (point estimate of model - M1 above 0 at both) {P2} | P3 (the moving trials hold more than half of the gain at both) {P3}")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs P1: with a grid drawn without the animals, the lower end of the 95 percent interval of model - M1 above 0 at G1 and G2)")
