#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabAbl98Agg.py -- aggregates Round 98 of brain/STEALTH_ROUNDS_WIP.md (ablation: which term makes the direction-blind crab variant respond less to up- than to down-moving bands), written BEFORE the runs.
#   python3 -I tools/crabAbl98Agg.py : runs brain/crabAbl98Runs/G1|G2/{gonly|qonly|none}_{down|up}_wc{c}.json made by brain/crabMode95.mjs with driftMode "vertical", h 1, kappa 300, theta 0.03 (G1) / 0.1 (G2), g and q per condition: gonly = g 30, q 0; qonly = g 0, q 100; none = g 0, q 0. Full (g 30, q 100) comes from brain/crabMode95Runs (Round 95) up and down. R = (74 - alarm)/74, 0 if no alarm. dR = mean over contrasts 0.6, 0.8, 1 of R(up) - R(down).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c); hi = lambda v: float(np.mean(v[2:]))
dR = {}
for geo in ("G1", "G2"):
    for cond in ("full", "gonly", "qonly", "none"):
        d = "crabMode95Runs" if cond == "full" else "crabAbl98Runs"; pre = "vertical_" if cond == "full" else cond + "_"
        R = {k: [Rv(json.load(open(f"brain/{d}/{geo}/{pre}{k}_wc{c_(c)}.json"))["alarm"]) for c in CS] for k in ("down", "up")}
        dR[(geo, cond)] = hi(np.array(R["up"])) - hi(np.array(R["down"]))
        print(f"{geo} {cond:5s}: R down {np.round(R['down'], 3)} up {np.round(R['up'], 3)}; dR (up - down, contrasts 0.6 to 1) {dR[(geo, cond)]:+.4f}")
p1 = abs(dR[("G1", "none")]) <= 0.01; p2 = min(dR[("G1", "gonly")], dR[("G1", "qonly")]) <= -0.02; p3 = abs(dR[("G2", "none")]) <= 0.01
print(f"P1 (G1, neither term: |dR| <= 0.01, the asymmetry is not in the base network) {p1} | P2 (G1, g only or q only: dR <= -0.02, one drift term makes up lower) {p2} | P3 (G2, neither: |dR| <= 0.01) {p3}")
print(f"VERDICT: {'SUPPORTED' if p1 and p2 else 'NOT SUPPORTED'} (needs P1 and P2 at G1: the asymmetry is carried by the drift terms and not by the base network)")
