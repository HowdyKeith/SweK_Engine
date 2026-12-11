#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabRand91Settings.py -- writes brain/crabRand91Settings.json: 24 crab-model settings drawn WITHOUT looking at any animal data, for Round 91 (a grid not built from the animals). Seed 91. g: log-uniform on [10, 300]; q: 0 with probability 0.2, else log-uniform on [30, 1000]; theta: log-uniform on [0.01, 1]; h = 1 and kappa = 300 fixed (the values used throughout Rounds 55 to 87), polarity "on". Values rounded to 3 significant digits.
import json, numpy as np
rg = np.random.default_rng(91); S = []
for i in range(24):
    g = 10 ** rg.uniform(1, np.log10(300)); q = 0.0 if rg.random() < 0.2 else 10 ** rg.uniform(np.log10(30), 3); th = 10 ** rg.uniform(-2, 0)
    S.append({"i": i, "g": float(f"{g:.3g}"), "q": float(f"{q:.3g}"), "theta": float(f"{th:.3g}")})
json.dump(S, open("brain/crabRand91Settings.json", "w"), indent=1); print(*[f"{s['i']}: g {s['g']} q {s['q']} theta {s['theta']}" for s in S], sep="\n")
