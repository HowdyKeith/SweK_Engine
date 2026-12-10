#!/usr/bin/env python3 -I
# WebGLEngine/tools/permMoving77Agg.py -- aggregates Round 77 of brain/STEALTH_ROUNDS_WIP.md (a model-free within-crab permutation test of "moving stripes lower the response relative to static stripes"), written BEFORE it was run.
#   python3 -I tools/permMoving77Agg.py : striped trials only (497). Statistic S = mean over the 5 contrasts of (static response rate - moving response rate). Null: within each (crab, contrast) cell the static/moving labels are exchangeable; 20000 label shuffles within cells (seed 1). One-sided p = fraction of shuffles with S at least the observed S. Also: S at contrast 0.2 alone, and a per-crab version (statistic = mean over crabs of the crab's static rate minus moving rate, equal weight per crab) with the same shuffles.
import csv, numpy as np
rows = [r for r in csv.DictReader(open("vendor/santon2025/Treadmill_data.csv")) if r["stimulus"] != "Grey"]; assert len(rows) == 497
y = np.array([int(r["response"]) for r in rows], float); mv = np.array([r["stimulus"] == "Moving stripes" for r in rows]); c = np.array([float(r["contrast"]) for r in rows]); crab = np.array([int(r["crab_ID"]) for r in rows])
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; ci = np.array([CS.index(v) for v in c])
cells = {}
for i, k in enumerate(zip(crab, ci)): cells.setdefault(k, []).append(i)
cells = [np.array(v) for v in cells.values() if len(v) > 1 and 0 < mv[v].sum() < len(v)]
def S(lab):
    per = [y[(~lab) & (ci == k)].mean() - y[lab & (ci == k)].mean() for k in range(5)]
    cr = [y[(~lab) & (crab == u)].mean() - y[lab & (crab == u)].mean() for u in np.unique(crab) if (~lab & (crab == u)).any() and (lab & (crab == u)).any()]
    return np.mean(per), per[0], np.mean(cr)
obs = S(mv); rg = np.random.default_rng(1); cnt = np.zeros(3); N = 20000
for _ in range(N):
    lab = mv.copy()
    for v in cells: lab[v] = rg.permutation(lab[v])
    cnt += np.array(S(lab)) >= np.array(obs)
p = cnt / N; print(f"cells permuted {len(cells)} of {len(set(zip(crab, ci)))}; observed: pooled S (static - moving, mean over contrasts) {obs[0]:+.4f}, contrast 0.2 {obs[1]:+.4f}, per-crab mean {obs[2]:+.4f}")
print(f"one-sided permutation p: pooled {p[0]:.4f}, contrast 0.2 {p[1]:.4f}, per-crab {p[2]:.4f}")
print(f"P1 (pooled p < 0.05) {p[0] < 0.05} | P2 (contrast 0.2 alone p > 0.05) {p[1] > 0.05}")
print(f"VERDICT: {'SUPPORTED' if p[0] < 0.05 else 'NOT SUPPORTED'} (needs pooled one-sided p below 0.05)")
