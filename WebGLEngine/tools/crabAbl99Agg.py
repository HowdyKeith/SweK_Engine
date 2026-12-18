#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabAbl99Agg.py -- aggregates the run part of Round 99 of brain/STEALTH_ROUNDS_WIP.md, written BEFORE the runs.
#   python3 -I tools/crabAbl99Agg.py : runs brain/crabAbl99Runs/G1|G2/h0_{down|up}_wc{c}.json made by brain/crabMode95.mjs with driftMode "vertical", g 0, h 0, kappa 300, q 0, theta 0.03 (G1) / 0.1 (G2): no drift term, no texture term. dR = mean over contrasts 0.6, 0.8, 1 of R(up) - R(down); compares with Round 98's 'none' (h 1): G1 -0.0240, G2 -0.0152 (recomputed from brain/crabAbl98Runs).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c); hi = lambda v: float(np.mean(v[2:]))
dR = {}
for geo in ("G1", "G2"):
    for cond, d in (("none", "crabAbl98Runs"), ("h0", "crabAbl99Runs")):
        R = {k: [Rv(json.load(open(f"brain/{d}/{geo}/{cond}_{k}_wc{c_(c)}.json"))["alarm"]) for c in CS] for k in ("down", "up")}
        dR[(geo, cond)] = hi(np.array(R["up"])) - hi(np.array(R["down"])); print(f"{geo} {cond:4s}: R down {np.round(R['down'], 3)} up {np.round(R['up'], 3)}; dR {dR[(geo, cond)]:+.4f}")
p2 = all(abs(dR[(g, "h0")]) <= 0.01 for g in ("G1", "G2"))
print(f"P2 (h 0, g 0, q 0: |dR| <= 0.01 at both geometries, the texture term carries the asymmetry) {p2}")
