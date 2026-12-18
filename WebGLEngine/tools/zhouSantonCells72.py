#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonCells72.py -- POST HOC, unregistered: Round 72's moving-below-static count on the readout-mapped predicted probability (not the native response), inward solutions, readout fitted on all grey trials.
import json, numpy as np
exec(open("tools/zhouSantonAgg72.py").read().split("summary = {}")[0].split("trials = ")[0].split("import json, numpy as np")[1])
trials = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; trials = [(f[0], float(f[3]), int(f[6])) for f in trials]
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; grey = [t for t in trials if t[0] == "Grey"]
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
obs = {s: [np.mean([t[2] for t in trials if t[0] == s and t[1] == c]) for c in CS] for s in ("Static stripes", "Moving stripes")}; print("observed static", np.round(obs["Static stripes"], 3), "moving", np.round(obs["Moving stripes"], 3), "(moving < static at", sum(m < s for m, s in zip(obs["Moving stripes"], obs["Static stripes"])), "of 5)")
for T in TS:
    fl = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); S, M = [], []
    for r in runs:
        if r["type"] != "inward": continue
        W = np.array(r["W"]).reshape(-1); P = {k: float(sig(np.maximum(0, fl[k] @ W + r["b_r"]) + r["b"]).mean()) for k in fl.files}
        a, b = fit(np.array([P[f"none_{t[1]}"] for t in grey]), np.array([t[2] for t in grey], float)); S.append([sig(a + b * P[f"static_{c}"]) for c in CS]); M.append([sig(a + b * P[f"moving_{c}"]) for c in CS])
    s, m = np.median(S, 0), np.median(M, 0); print(f"T {T}: predicted static {np.round(s, 3)} moving {np.round(m, 3)} -> moving < static at {int((m < s).sum())} of 5")
