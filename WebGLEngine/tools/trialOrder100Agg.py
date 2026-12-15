#!/usr/bin/env python3 -I
# WebGLEngine/tools/trialOrder100Agg.py -- Round 100 of brain/STEALTH_ROUNDS_WIP.md (does the trial order within a crab explain the moving-below-static gap?), written BEFORE it was run.
#   python3 -I tools/trialOrder100Agg.py : uses the row order of vendor/santon2025/Treadmill_data.csv within each crab as the presentation order (NOT documented as such in PROVENANCE.md: if it is not, the test says nothing about habituation). pos = (rank within the crab's trials) / (n_crab - 1) in [0, 1]. Striped trials only (497; 'Static stripes' vs 'Moving stripes').
# (a) mean pos of moving and static trials; (b) logistic fit y ~ 5 contrast dummies + moving (ridge 1e-3) and the same plus pos: the moving coefficient and the pos coefficient; (c) within-crab permutation (positions permuted among each crab's striped trials, 5000 draws, seed 100) of the pos coefficient: one-sided p for a NEGATIVE coefficient (later = fewer responses).
import csv, numpy as np
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
rows = list(csv.DictReader(open("vendor/santon2025/Treadmill_data.csv"))); assert len(rows) == 754
crab = np.array([int(r["crab_ID"]) for r in rows]); pos = np.zeros(754)
for u in np.unique(crab):
    ix = np.where(crab == u)[0]; pos[ix] = np.arange(len(ix)) / max(1, len(ix) - 1)
S = np.array([r["stimulus"] != "Grey" for r in rows]); assert S.sum() == 497
y = np.array([int(r["response"]) for r in rows], float)[S]; mv = np.array([r["stimulus"] == "Moving stripes" for r in rows])[S].astype(float); c = np.array([float(r["contrast"]) for r in rows])[S]; cr = crab[S]; ps = pos[S]
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; D = np.array([[1.0 * (v == k) for k in CS] for v in c])
def glm(X):
    v = np.zeros(X.shape[1])
    for _ in range(80):
        p = sig(X @ v); H = (X * (p * (1 - p))[:, None]).T @ X + 1e-3 * np.eye(len(v)); d = np.linalg.solve(H, X.T @ (y - p) - 1e-3 * v); v += d
        if np.abs(d).max() < 1e-9: break
    return v
X0 = np.column_stack([D, mv]); X1 = np.column_stack([D, mv, ps]); v0 = glm(X0); v1 = glm(X1)
print(f"mean pos: moving {ps[mv == 1].mean():.3f}, static {ps[mv == 0].mean():.3f}, difference {ps[mv == 1].mean() - ps[mv == 0].mean():+.3f}")
print(f"logistic moving coefficient: without pos {v0[5]:+.3f}, with pos {v1[5]:+.3f} (change {100 * (v1[5] - v0[5]) / abs(v0[5]):+.1f} percent); pos coefficient {v1[6]:+.3f}")
rg = np.random.default_rng(100); N = 5000; cnt = 0; groups = [np.where(cr == u)[0] for u in np.unique(cr)]
for _ in range(N):
    q = ps.copy()
    for g in groups: q[g] = rg.permutation(q[g])
    X = np.column_stack([D, mv, q]); y_ = y; v = glm(X); cnt += v[6] <= v1[6]
p = (cnt + 1) / (N + 1); print(f"within-crab permutation, one-sided p (pos coefficient this negative or more): {p:.4f}")
p1 = ps[mv == 1].mean() - ps[mv == 0].mean() >= 0.05; p2 = p < 0.05; p3 = abs(v1[5]) <= 0.5 * abs(v0[5])
print(f"P1 (moving trials later than static by at least 0.05) {p1} | P2 (later trials respond less, p < 0.05) {p2} | P3 (the moving coefficient shrinks by at least 50 percent when pos is added) {p3}")
print(f"VERDICT: {'SUPPORTED' if p1 and p2 and p3 else 'NOT SUPPORTED'} (needs all three: trial order explains at least half of the moving-below-static effect)")
