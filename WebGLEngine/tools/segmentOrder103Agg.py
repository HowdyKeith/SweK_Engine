#!/usr/bin/env python3 -I
# WebGLEngine/tools/segmentOrder103Agg.py -- Round 103 of brain/STEALTH_ROUNDS_WIP.md (does the response decline across the presentation order in a second, independent crab dataset?), written BEFORE it was run.
#   python3 -I tools/segmentOrder103Agg.py : vendor/drerup2025 Data_Experiment1.csv and Data_Experiment2.csv, VISIBLE-disc treatments only (treatment code ending in V or V<digit>; the invisible-disc treatments are the false-positive controls). pos = (Segment - 1) / 7. Logistic y ~ treatment dummies (one per treatment code within an experiment) + pos (ridge 1e-3), per experiment and pooled over the two (treatment dummies per experiment); one-sided within-crab permutation p (5000 draws, seed 103: the segment numbers of a crab's visible trials permuted among those trials) for a NEGATIVE pos coefficient.
import csv, numpy as np
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
def load(f, tag):
    r = [x for x in csv.DictReader(open(f"vendor/drerup2025/{f}")) if "V" in x["Treatment"]]
    return [(tag + x["Treatment"], x["CrabID"], (int(x["Segment"]) - 1) / 7, int(x["Response"])) for x in r]
E1 = load("Data_Experiment1.csv", "e1"); E2 = load("Data_Experiment2.csv", "e2")
def glm(X, y):
    w = np.zeros(X.shape[1])
    for _ in range(100):
        p = sig(X @ w); H = (X * (p * (1 - p))[:, None]).T @ X + 1e-3 * np.eye(len(w)); d = np.linalg.solve(H, X.T @ (y - p) - 1e-3 * w); w += d
        if np.abs(d).max() < 1e-10: break
    return w
def run(T, name):
    tr = sorted(set(t[0] for t in T)); X = lambda pos: np.array([[1.0 * (t[0] == k) for k in tr] + [pp] for t, pp in zip(T, pos)]); y = np.array([t[3] for t in T], float); pos = np.array([t[2] for t in T])
    b = glm(X(pos), y)[-1]; rg = np.random.default_rng(103); crabs = sorted(set(t[1] for t in T)); idx = [np.array([i for i, t in enumerate(T) if t[1] == u]) for u in crabs]; cnt = 0; N = 5000
    for _ in range(N):
        q = pos.copy()
        for g in idx: q[g] = rg.permutation(pos[g])
        cnt += glm(X(q), y)[-1] <= b
    p = (cnt + 1) / (N + 1); first = np.mean([t[3] for t in T if t[2] < 0.5]); second = np.mean([t[3] for t in T if t[2] >= 0.5])
    print(f"{name}: visible trials {len(T)}, crabs {len(crabs)}, response rate segments 1-4 {first:.3f}, 5-8 {second:.3f}; pos coefficient {b:+.3f}; one-sided permutation p {p:.4f}"); return b, p
r1 = run(E1, "Experiment 1"); r2 = run(E2, "Experiment 2"); r3 = run(E1 + E2, "Pooled")
p1 = r1[0] < 0 and r1[1] < 0.05; p2 = r2[0] < 0 and r2[1] < 0.05
print(f"P1 (Experiment 1: negative coefficient, p < 0.05) {p1} | P2 (Experiment 2: negative coefficient, p < 0.05) {p2} | pooled coefficient {r3[0]:+.3f} p {r3[1]:.4f}")
print(f"VERDICT: {'SUPPORTED' if p1 and p2 else 'NOT SUPPORTED'} (needs both experiments to show a decline of the response with the presentation order)")
