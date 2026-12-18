#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabDir89Agg.py -- aggregates Round 89 of brain/STEALTH_ROUNDS_WIP.md (is the crab model's moving-stripe effect direction-specific, and does the drift gain make it so?), written BEFORE the runs.
#   python3 -I tools/crabDir89Agg.py : new runs brain/crabDir89Runs/G1|G2/CVu_g{g}_h1_k300_q{q}_t0.03_wc{c}_up.json (stripes moving UP at 4 Hz, made by brain/crabDir89.mjs with stripeHz -4) against the committed DOWN-moving values of the same settings (g 0: brain/crabDrift86Runs; g 30: brain/crabCV56Runs). R = (74 - alarm size)/74, 0 if no alarm. diff = R_up - R_down, mean over contrasts 0.6, 0.8, 1 (and over 0.2, 0.4).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; c_ = lambda c: "1" if c == 1.0 else str(c)
Rv = lambda a: 0.0 if a is None else (74 - a) / 74
res = {}
for geo in ("G1", "G2"):
    for q in (100, 1000):
        for g in (0, 30):
            d = "crabDrift86Runs" if g == 0 else "crabCV56Runs"
            dn = [Rv(json.load(open(f"brain/{d}/{geo}/CVu_g{g}_h1_k300_q{q}_t0.03_wc{c_(c)}.json"))["moving"]) for c in CS]
            up = [Rv(json.load(open(f"brain/crabDir89Runs/{geo}/CVu_g{g}_h1_k300_q{q}_t0.03_wc{c_(c)}_up.json"))["moving"]) for c in CS]
            df = np.array(up) - np.array(dn); res[(geo, q, g)] = (df[2:].mean(), df[:2].mean()); print(f"{geo} q {q:4d} g {g:2d}: R down {np.round(dn, 3)} up {np.round(up, 3)} | up - down high {df[2:].mean():+.3f} low {df[:2].mean():+.3f}")
a = all(res[(gm, q, 30)][0] >= 0.03 for gm in ("G1", "G2") for q in (100, 1000)); b = all(abs(res[(gm, q, 0)][0]) <= 0.02 for gm in ("G1", "G2") for q in (100, 1000))
print(f"P1 (g 30: up - down at least +0.03 at high contrast in all four geometry-q combinations) {a} | P2 (g 0: |up - down| at most 0.02 in all four) {b}")
print(f"VERDICT: {'SUPPORTED' if a and b else 'NOT SUPPORTED'} (needs P1 and P2: the drift gain, and only it, makes the crab model's moving-stripe effect direction-specific)")
