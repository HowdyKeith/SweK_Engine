#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonCells71.py -- POST HOC (not registered) look at the one Round 71 pass: the inward solutions at T = 1.25 s, MEAN feature. Per (stimulus, contrast) cell: the observed response rate and the median over the 14 inward runs of the grey-fitted readout's predicted rate; the observed grey rates too.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
trials = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; trials = [(f[0], float(f[3]), int(f[6])) for f in trials]
grey = [t for t in trials if t[0] == "Grey"]; runs = [r for r in json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"] if r["type"] == "inward"]; fl = np.load("brain/zhouLrfRuns/santon_flows_T1.25.npz")
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
KEY = {"Grey": "none", "Static stripes": "static", "Moving stripes": "moving"}; pred = {(s, c): [] for s in KEY for c in CS}
for r in runs:
    W = np.array(r["W"]).reshape(-1); P = {k: float(sig(np.maximum(0, fl[k] @ W + r["b_r"]) + r["b"]).mean()) for k in fl.files}
    a, b = fit(np.array([P[f"none_{t[1]}"] for t in grey]), np.array([t[2] for t in grey], float))
    for s in KEY:
        for c in CS: pred[(s, c)].append(sig(a + b * P[f"{KEY[s]}_{c}"]))
print("cell                      n   observed   predicted (median of 14 inward runs)")
for s in KEY:
    for c in CS:
        y = [t[2] for t in trials if t[0] == s and t[1] == c]; print(f"{s:15s} c {c:<4}  {len(y):3d}   {np.mean(y):.3f}      {np.median(pred[(s, c)]):.3f}")
