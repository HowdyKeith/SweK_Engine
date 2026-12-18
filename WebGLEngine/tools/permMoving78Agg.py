#!/usr/bin/env python3 -I
# WebGLEngine/tools/permMoving78Agg.py -- aggregates Round 78 of brain/STEALTH_ROUNDS_WIP.md (where in contrast the moving-below-static gap sits), written BEFORE it was run.
#   python3 -I tools/permMoving78Agg.py : same data, cells and shuffles as Round 77 (code copied). Statistics: S_high = mean over contrasts 0.6, 0.8, 1 of (static rate - moving rate); S_low = the same over 0.2 and 0.4; D = S_high - S_low (interaction). 20000 shuffles within (crab, contrast) cells, seed 1, one-sided p (fraction of shuffles with the statistic at least the observed). Note: D under label shuffling within cells has mean 0 by symmetry, so its p value tests whether the gap is larger at high than at low contrast.
import csv, numpy as np
rows = [r for r in csv.DictReader(open("vendor/santon2025/Treadmill_data.csv")) if r["stimulus"] != "Grey"]; assert len(rows) == 497
y = np.array([int(r["response"]) for r in rows], float); mv = np.array([r["stimulus"] == "Moving stripes" for r in rows]); c = np.array([float(r["contrast"]) for r in rows]); crab = np.array([int(r["crab_ID"]) for r in rows])
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; ci = np.array([CS.index(v) for v in c])
cells = {}
for i, k in enumerate(zip(crab, ci)): cells.setdefault(k, []).append(i)
cells = [np.array(v) for v in cells.values() if len(v) > 1 and 0 < mv[v].sum() < len(v)]
def S(lab):
    per = np.array([y[(~lab) & (ci == k)].mean() - y[lab & (ci == k)].mean() for k in range(5)]); hi, lo = per[2:].mean(), per[:2].mean(); return np.array([hi, lo, hi - lo])
obs = S(mv); rg = np.random.default_rng(1); cnt = np.zeros(3); N = 20000
for _ in range(N):
    lab = mv.copy()
    for v in cells: lab[v] = rg.permutation(lab[v])
    cnt += S(lab) >= obs
p = cnt / N; print(f"observed: S_high {obs[0]:+.4f}, S_low {obs[1]:+.4f}, D {obs[2]:+.4f}")
print(f"one-sided permutation p: S_high {p[0]:.4f}, S_low {p[1]:.4f}, D {p[2]:.4f}")
print(f"P1 (S_high p < 0.01) {p[0] < 0.01} | P2 (S_low p > 0.5) {p[1] > 0.5} | P3 (D p < 0.05) {p[2] < 0.05}")
print(f"VERDICT: {'SUPPORTED' if p[0] < 0.05 and p[2] < 0.05 else 'NOT SUPPORTED'} (needs S_high p below 0.05 and D p below 0.05)")
