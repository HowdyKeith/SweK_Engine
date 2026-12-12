#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabMode95Agg.py -- aggregates Round 95 of brain/STEALTH_ROUNDS_WIP.md (a direction-blind crab model), written BEFORE the runs.
#   python3 -I tools/crabMode95Agg.py : runs brain/crabMode95Runs/G1|G2/{vertical|any}_{none|static|down|up|right|left}_wc{c}.json (brain/crabMode95.mjs, g 30, h 1, kappa 300, q 100, theta 0.03 at G1 and 0.1 at G2 (Round 81's constants), five contrasts). R = (74 - alarm)/74 (0 if none). References with the default drift mode (down): the committed brain/crabCV56Runs/G1|G2 (none, static, moving) and brain/crabDir89Runs (up, G1 theta 0.03 only).
# Readout: logistic on R of the plain ellipse fitted on the 257 grey trials. PRIMARY readout = the committed default-mode plain ellipse's (Round 81), applied to the variant's R (so the comparison isolates the stripe response); SECONDARY = the variant's own plain R, only if it varies by more than 0.05 across contrasts.
# gap = p_static - p_moving, high = mean over contrasts 0.6, 0.8, 1; the animals' high gap +0.174 (Round 78), Round 81 band 0.087 to 0.261.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c)
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]; assert len(grey) == 257
KS = ("none", "static", "down", "up", "right", "left"); hi = lambda v: float(np.mean(v[2:])); lo = lambda v: float(np.mean(v[:2]))
res = {}
for geo, th in (("G1", "0.03"), ("G2", "0.1")):
    ref = [json.load(open(f"brain/crabCV56Runs/{geo}/CVu_g30_h1_k300_q100_t{th}_wc{c_(c)}.json")) for c in CS]
    Rref = {"none": [Rv(j["none"]) for j in ref], "static": [Rv(j["static"]) for j in ref], "down": [Rv(j["moving"]) for j in ref]}
    a0, b0 = fit(np.array([Rref["none"][CS.index(c)] for c, _ in grey]), np.array([y for _, y in grey], float))
    print(f"{geo} default mode (down): R " + "; ".join(f"{k} {np.round(v, 3)}" for k, v in Rref.items()) + f"; primary readout a {a0:+.2f} b {b0:+.2f}")
    for mode in ("vertical", "any"):
        R = {k: [Rv(json.load(open(f"brain/crabMode95Runs/{geo}/{mode}_{k}_wc{c_(c)}.json"))["alarm"]) for c in CS] for k in KS}
        print(f"{geo} {mode}: R " + "; ".join(f"{k} {np.round(v, 3)}" for k, v in R.items()))
        for name, ab in (("primary", (a0, b0)), ("own", None)):
            a, b = ab if ab else (0, 0)
            if name == "own":
                if np.ptp(R["none"]) <= 0.05: print(f"  own-plain readout: not fitted (plain R varies by {np.ptp(R['none']):.3f} <= 0.05)"); continue
                a, b = fit(np.array([R["none"][CS.index(c)] for c, _ in grey]), np.array([y for _, y in grey], float))
            P = {k: np.array([sig(a + b * v) for v in R[k]]) for k in KS}
            gp = {k: P["static"] - P[k] for k in ("down", "up", "right", "left")}
            print(f"  {name} readout: " + "; ".join(f"gap static-{k} high {hi(g):+.3f} low {lo(g):+.3f}" for k, g in gp.items()))
            res[(geo, mode, name)] = {k: hi(g) for k, g in gp.items()}
band = lambda v: 0.087 <= v <= 0.261
p1 = all(band(res[(g_, m, "primary")]["down"]) for g_ in ("G1", "G2") for m in ("vertical", "any"))
p2 = all(abs(res[(g_, "vertical", "primary")]["up"] - res[(g_, "vertical", "primary")]["down"]) <= 0.03 for g_ in ("G1", "G2"))
p3 = all(abs(res[(g_, "any", "primary")]["right"] - res[(g_, "any", "primary")]["down"]) <= 0.05 for g_ in ("G1", "G2"))
print(f"P1 (primary readout: high gap static-down in 0.087..0.261 for vertical and any at G1 and G2) {p1} | P2 (vertical: up and down gaps within 0.03 at both geometries) {p2} | P3 (any: sideways-right and down gaps within 0.05 at both geometries) {p3}")
print(f"VERDICT: {'SUPPORTED' if p1 and p2 else 'NOT SUPPORTED'} (needs P1 and P2: the direction-blind variants keep the high-contrast gap AND treat up like down)")
