#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabHeld85Agg.py -- aggregates Round 85 of brain/STEALTH_ROUNDS_WIP.md (a held-out-by-crab test of choosing a crab setting by the moving-below-static gap), written BEFORE it was run.
#   python3 -I tools/crabHeld85Agg.py : for G1 and G2 separately, the 24 committed settings of Round 56 (as Round 84). Folds: crabs sorted by ID, fold = rank mod 11. For each held-out fold f: (1) on the other 10 folds' crabs the readout is fitted on their grey trials; (2) their observed per-contrast gap vector (static rate - moving rate, 5 values, over the training striped trials) is computed; (3) the setting whose predicted gap vector (readout from step 1) has the smallest squared distance to that observed vector is chosen; (4) on the held-out crabs' striped trials the observed per-contrast gap vector is computed (a contrast is skipped for the fold if it lacks static or moving trials) and the squared error of the chosen setting's prediction, of B0 (gap 0 at every contrast) and of B1 (the training crabs' pooled gap, the same at every contrast) is summed over contrasts and folds.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; T = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in rows]
crabs = sorted(set(t[3] for t in T)); fold = {u: i % 11 for i, u in enumerate(crabs)}; ci = lambda c: CS.index(c)
def gaps(tr):  # per-contrast static - moving rate; NaN where a cell is empty
    g = []
    for c in CS:
        s = [t[2] for t in tr if t[0] == "Static stripes" and t[1] == c]; m = [t[2] for t in tr if t[0] == "Moving stripes" and t[1] == c]; g.append(np.mean(s) - np.mean(m) if s and m else np.nan)
    return np.array(g)
def cells(geo):
    out = []
    for g in (30, 100):
        for q in (0, 100, 1000):
            for t in ("0.03", "0.1", "0.3", "1"):
                R = {s: {} for s in ("none", "static", "moving")}
                for c in CS:
                    j = json.load(open(f"brain/crabCV56Runs/{geo}/CVu_g{g}_h1_k300_q{q}_t{t}_wc{'1' if c == 1.0 else c}.json"))
                    for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
                out.append(R)
    return out
res = {}
for geo in ("G1", "G2"):
    C = cells(geo); sse = {"model": 0.0, "B0": 0.0, "B1": 0.0}; chosen = []
    for f in range(11):
        tr = [t for t in T if fold[t[3]] != f]; te = [t for t in T if fold[t[3]] == f and t[0] != "Grey"]; gr = [t for t in tr if t[0] == "Grey"]
        a_b = {}; obs_tr = gaps([t for t in tr if t[0] != "Grey"]); best = None
        for k, R in enumerate(C):
            a, b = fit(np.array([R["none"][t[1]] for t in gr]), np.array([t[2] for t in gr], float)); pred = np.array([sig(a + b * R["static"][c]) - sig(a + b * R["moving"][c]) for c in CS]); d = np.nansum((pred - obs_tr) ** 2)
            if best is None or d < best[0]: best = (d, k, pred)
        chosen.append(best[1]); obs_te = gaps(te); ok = ~np.isnan(obs_te); pool = np.nanmean(obs_tr)
        sse["model"] += np.sum((best[2][ok] - obs_te[ok]) ** 2); sse["B0"] += np.sum(obs_te[ok] ** 2); sse["B1"] += np.sum((pool - obs_te[ok]) ** 2)
    res[geo] = sse; print(f"{geo}: held-out squared error summed over folds and contrasts: model {sse['model']:.3f}, B0 (no gap) {sse['B0']:.3f}, B1 (pooled gap, same at every contrast) {sse['B1']:.3f}; settings chosen (index, 24 total): {chosen}")
P1 = all(res[g]["model"] < res[g]["B0"] for g in res); P2 = all(res[g]["model"] < res[g]["B1"] for g in res)
print(f"P1 (model beats no gap at both) {P1} | P2 (model beats the pooled gap at both) {P2}")
print(f"VERDICT: {'SUPPORTED' if P1 and P2 else 'NOT SUPPORTED'} (needs the chosen setting's held-out squared error below both baselines at G1 and G2)")
