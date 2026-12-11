#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabN93Agg.py -- aggregates Round 93 (crabs needed to establish the held-out gain; the Round 92 pipeline copied, same resamples; seed 92), reusing Round 92's text; aggregates Round 93 of brain/STEALTH_ROUNDS_WIP.md (a bootstrap over crabs that REDOES the selection and the readout inside every resample), written BEFORE it was run. Reads committed runs only.
#   python3 -I tools/crabBoot92Agg.py : per resample the 55 crabs are drawn with replacement (1000 resamples, seed 92); a drawn crab keeps its original fold (rank mod 11), and counts as that many copies (trial weights = the number of draws). For each fold: the readout of every setting is fitted (weighted Newton, ridge 1e-6) on the weighted training grey trials; the setting with the highest weighted training striped log-likelihood is chosen; M1 (offsets per contrast + one moving shift, ridge 1e-3) is fitted on the weighted training striped trials; the weighted held-out log-likelihoods of the chosen model and of M1 are summed over folds. Reported: the point value on the original sample (weights 1; equals Round 91 / Round 88), the percentile interval of model - M1 over resamples, for two grids: Round 91's random 24 settings (the rule) and Round 87's 30 settings (reported).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); c_ = lambda c: "1" if c == 1.0 else str(c)
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; T = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in rows]
crabs = sorted(set(t[3] for t in T)); fold = np.array([crabs.index(t[3]) % 11 for t in T]); cr = np.array([crabs.index(t[3]) for t in T]); y = np.array([t[2] for t in T], float)
grey = np.array([t[0] == "Grey" for t in T]); mvT = np.array([t[0] == "Moving stripes" for t in T]); cidx = np.array([CS.index(t[1]) for t in T])
def wfit(x, yy, w):
    a = b = 0.0
    for _ in range(60):
        p = sig(a + b * x); ww = w * (p * (1 - p)) + 1e-12; ga, gb = np.sum(w * (yy - p)) - 1e-6 * a, np.sum(w * (yy - p) * x) - 1e-6 * b
        H = np.array([[ww.sum() + 1e-6, (ww * x).sum()], [(ww * x).sum(), (ww * x * x).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-9: break
    return a, b
def wglm(X, yy, w):
    v = np.zeros(X.shape[1])
    for _ in range(60):
        p = sig(X @ v); H = (X * (w * p * (1 - p))[:, None]).T @ X + 1e-3 * np.eye(len(v)); d = np.linalg.solve(H, X.T @ (w * (yy - p)) - 1e-3 * v); v += d
        if np.abs(d).max() < 1e-9: break
    return v
D1 = np.array([[1.0 * (cidx[i] == k) for k in range(5)] + [1.0 * mvT[i]] for i in range(len(T))])
def RR(R): return np.array([R["none" if t[0] == "Grey" else ("static" if t[0] == "Static stripes" else "moving")][t[1]] for t in T])
def loadS(d, name):
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/{name}_wc{c_(c)}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    return RR(R), np.array([R["none"][t[1]] for t in T])  # R of the trial's own stimulus; R of the plain ellipse at the trial's contrast
def grids(geo):
    r91 = [loadS(f"crabRand91Runs/{geo}", f"R{i}") for i in range(24)]
    r87 = [loadS(f"crabCV56Runs/{geo}", f"CVu_g{g}_h1_k300_q{q}_t{t}") for g in (30, 100) for q in (0, 100, 1000) for t in ("0.03", "0.1", "0.3", "1")] + [loadS(f"crabDrift86Runs/{geo}", f"CVu_g0_h1_k300_q{q}_t{t}") for q in (0, 100, 1000) for t in ("0.03", "0.3")]
    return {"Round 91 grid (24 random settings)": r91, "Round 87 grid (30 settings)": r87}
def pipeline(S, w):
    tot = 0.0; ns = ~grey
    for f in range(11):
        tr, te = fold != f, fold == f; best = None
        for Rs, Rn in S:
            m = grey & tr; a, b = wfit(Rn[m], y[m], w[m]); p = np.clip(sig(a + b * Rs), 1e-9, 1 - 1e-9); L = np.sum((w * np.where(y == 1, np.log(p), np.log(1 - p)))[ns & tr])
            if best is None or L > best[0]: best = (L, p)
        p = best[1]; m = ns & tr; v = wglm(D1[m], y[m], w[m]); p1 = np.clip(sig(D1 @ v), 1e-9, 1 - 1e-9); sel = ns & te
        tot += np.sum((w * np.where(y == 1, np.log(p), np.log(1 - p)))[sel]) - np.sum((w * np.where(y == 1, np.log(p1), np.log(1 - p1)))[sel])
    return tot
rg = np.random.default_rng(92); B = 1000; idx = rg.integers(0, 55, size=(B, 55)); W = [np.bincount(idx[b], minlength=55)[cr].astype(float) for b in range(B)]; out = {}
for geo in ("G1", "G2"):
    for name, S in grids(geo).items():
        mu = pipeline(S, np.ones(len(T))); bs = np.array([pipeline(S, W[b]) for b in range(B)]); sd = bs.std(ddof=1)
        need = 55 * (2.8016 * sd / mu) ** 2 if mu > 0 else float("inf"); out[(geo, name)] = need
        print(f"{geo} {name}: point gain {mu:+.2f}, bootstrap sd {sd:.2f}; crabs for 80% power to see a positive gain (point estimate taken as the truth, one-sided 2.5%, gain linear and sd with the square root of the number of crabs): {need:.0f}", flush=True)
ok = sum(v <= 300 for v in out.values()); P1 = ok >= 3; P2 = all(150 <= v <= 700 for v in out.values()); P3 = min(out.values()) >= 100
print(f"P1 (at most 300 crabs in at least 3 of 4 cases) {P1} ({ok}) | P2 (all four between 150 and 700) {P2} | P3 (the smallest at least 100) {P3}")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs P1: an experiment of at most 300 crabs would be enough, at the point estimate, in at least 3 of the 4 cases)")
