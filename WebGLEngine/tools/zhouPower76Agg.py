#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouPower76Agg.py -- aggregates Round 76 of brain/STEALTH_ROUNDS_WIP.md (power of the Round 64/74 held-out test to detect a moving-stripe shift), written BEFORE it was run.
#   python3 -I tools/zhouPower76Agg.py : the 497 striped trials with their real design (contrasts, static or moving, crab folds; code copied from tools/zhouOffsets74Agg.py). Per-contrast probabilities p_c = the M0 fit on the real data (shared by static and moving). Simulated responses y ~ Bernoulli(sigmoid(logit p_c + delta * moving)), delta in 0, 0.25, 0.5, 0.75, 1, 1.5, 2 (logit units; negative delta = suppression is the animals' direction, so the simulation uses -delta), 400 simulations each (seed 1), no crab random effect. For each, the held-out gain M1 - M0 as in Round 74; power = fraction of simulations with gain > 2.
import numpy as np
src = open("tools/zhouOffsets74Agg.py").read().split("runs = json.load")[0]; exec(src)
y_real = y.copy(); wr = fit(design(np.zeros(len(y)))[0], y_real); p_c = sig(design(np.zeros(len(y)))[0] @ wr); rg = np.random.default_rng(1)
M0, M1, _ = design(np.zeros(len(y))); w1 = fit(M1, y_real); print(f"real data: M1 moving shift (full-data fit) {w1[5]:+.3f} logit units; held-out gain M1 - M0 {cv(M1) - cv(M0):+.2f}")
logit = np.log(p_c / (1 - p_c)); pw = {}
for d in (0, 0.25, 0.5, 0.75, 1.0, 1.5, 2.0):
    g = []
    for _ in range(400):
        y[:] = (rg.random(len(y)) < sig(logit - d * mv)).astype(float); g.append(cv(M1) - cv(M0))
    g = np.array(g); pw[d] = float((g > 2).mean()); print(f"true moving shift -{d:4.2f}: median gain {np.median(g):+.2f}, 5-95 percent [{np.percentile(g, 5):+.2f}, {np.percentile(g, 95):+.2f}], power (gain > 2) {pw[d]:.2f}")
y[:] = y_real; dmin = next((d for d in pw if d > 0 and pw[d] >= 0.8), None)
print(f"P1 (power at delta 0 below 0.1) {pw[0] < 0.1} | P2 (smallest delta with power at least 0.8 lies in 0.75 to 1.25) {dmin is not None and 0.75 <= dmin <= 1.25} (dmin {dmin})")
print(f"VERDICT: {'SUPPORTED' if dmin is not None and dmin <= 0.5 else 'NOT SUPPORTED'} (needs power at least 0.8 for a moving shift of 0.5 logit units or less)")
