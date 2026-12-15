#!/usr/bin/env python3 -I
# WebGLEngine/tools/sideways94Agg.py -- aggregates Round 94 of brain/STEALTH_ROUNDS_WIP.md (stripes moving SIDEWAYS: do the two model families still differ?), written BEFORE the runs.
#   python3 -I tools/sideways94Agg.py : (a) crab model, polarity "on", h 1, kappa 300, q 100, theta 0.03, g in {0, 30}, G1 and G2, five contrasts: new runs brain/crabAxis94Runs/G1|G2/S_g{g}_{static|mr|ml}_wc{c}.json (made by brain/crabAxis94.mjs: vertical bars, static / moving right at +4 Hz / moving left at -4 Hz; field "alarm"), R = (74 - alarm)/74 (0 if no alarm), compared with the committed plain, static-bands, down-moving and up-moving values (Rounds 56, 86, 89). (b) Zhou inward unit (median of 14), MEAN feature, T = 1.25 and 2.5 s: new flows brain/zhouLrfRuns/santon_flows_x_T{T}.npz (keys static_c, moving_c = bars moving right) and santon_flows_xleft_T{T}.npz (moving_c = left), made by tools/zhouSantonFlows.py --axis x [--up]; the Round 71 readout fitted on the grey trials. Probabilities by the Round 81 readout for the crab model.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c)
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]; assert len(grey) == 257
crab = {}; Pc = {}
for geo in ("G1", "G2"):
    for g in (0, 30):
        d0 = "crabDrift86Runs" if g == 0 else "crabCV56Runs"; nm = lambda c: f"CVu_g{g}_h1_k300_q100_t0.03_wc{c_(c)}"
        R = {"plain": [Rv(json.load(open(f"brain/{d0}/{geo}/{nm(c)}.json"))["none"]) for c in CS], "staticY": [Rv(json.load(open(f"brain/{d0}/{geo}/{nm(c)}.json"))["static"]) for c in CS], "down": [Rv(json.load(open(f"brain/{d0}/{geo}/{nm(c)}.json"))["moving"]) for c in CS], "up": [Rv(json.load(open(f"brain/crabDir89Runs/{geo}/{nm(c)}_up.json"))["moving"]) for c in CS]}
        for k in ("static", "mr", "ml"): R[k] = [Rv(json.load(open(f"brain/crabAxis94Runs/{geo}/S_g{g}_{k}_wc{c_(c)}.json"))["alarm"]) for c in CS]
        crab[(geo, g)] = R
        a, b = fit(np.array([R["plain"][CS.index(c)] for c, _ in grey]), np.array([y for _, y in grey], float)); Pc[(geo, g)] = {k: np.array([sig(a + b * v) for v in R[k]]) for k in R}
        print(f"crab {geo} g {g:2d}: R " + "; ".join(f"{k} {np.round(R[k], 3)}" for k in ("plain", "staticY", "down", "up", "static", "mr", "ml")))
Pz = {}
for T in ("1.25", "2.5"):
    dn = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); up = np.load(f"brain/zhouLrfRuns/santon_flows_up_T{T}.npz"); xr = np.load(f"brain/zhouLrfRuns/santon_flows_x_T{T}.npz"); xl = np.load(f"brain/zhouLrfRuns/santon_flows_xleft_T{T}.npz"); acc = {k: [] for k in ("plain", "staticY", "down", "up", "static", "mr", "ml")}
    for r in [r for r in json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"] if r["type"] == "inward"]:
        W = np.array(r["W"]).reshape(-1); f = lambda X: float(sig(np.maximum(0, X @ W + r["b_r"]) + r["b"]).mean())
        F = {"plain": [f(dn[f"none_{c}"]) for c in CS], "staticY": [f(dn[f"static_{c}"]) for c in CS], "down": [f(dn[f"moving_{c}"]) for c in CS], "up": [f(up[f"moving_{c}"]) for c in CS], "static": [f(xr[f"static_{c}"]) for c in CS], "mr": [f(xr[f"moving_{c}"]) for c in CS], "ml": [f(xl[f"moving_{c}"]) for c in CS]}
        a, b = fit(np.array(F["plain"])[[CS.index(c) for c, _ in grey]], np.array([y for _, y in grey], float))
        for k in acc: acc[k].append([sig(a + b * v) for v in F[k]])
    Pz[T] = {k: np.median(v, axis=0) for k, v in acc.items()}; print(f"Zhou inward T {T}: probability " + "; ".join(f"{k} {np.round(Pz[T][k], 3)}" for k in Pz[T]))
hi = lambda v: float(np.mean(v[2:]))
p1 = all(abs(np.mean(np.array(crab[(g_, 0)]["mr"]) - np.array(crab[(g_, 30)]["mr"]))) <= 0.005 and abs(np.mean(np.array(crab[(g_, 0)]["ml"]) - np.array(crab[(g_, 30)]["ml"]))) <= 0.005 for g_ in ("G1", "G2"))
p2 = all(abs(hi(crab[(g_, 30)]["mr"]) - hi(crab[(g_, 30)]["up"])) <= 0.05 for g_ in ("G1", "G2"))
p3 = all(abs(np.mean(np.array(crab[(g_, g)]["mr"]) - np.array(crab[(g_, g)]["ml"]))) <= 0.02 for g_ in ("G1", "G2") for g in (0, 30))
p4 = abs(hi(Pz["1.25"]["mr"]) - hi(Pz["1.25"]["ml"])) >= 0.02
sep = {g_: hi((Pc[(g_, 30)]["mr"] + Pc[(g_, 30)]["ml"]) / 2) - hi((Pz["1.25"]["mr"] + Pz["1.25"]["ml"]) / 2) for g_ in ("G1", "G2")}
print(f"crab minus Zhou (T 1.25), sideways moving, mean probability over contrasts 0.6, 0.8, 1: G1 {sep['G1']:+.3f}, G2 {sep['G2']:+.3f}; Zhou right - left {hi(Pz['1.25']['mr']) - hi(Pz['1.25']['ml']):+.3f}")
P5 = all(abs(v) >= 0.10 for v in sep.values())
print(f"P1 (crab sideways R equal across g 0 and 30, within 0.005) {p1} | P2 (crab sideways-moving within 0.05 of its up-moving R at high contrast, g 30) {p2} | P3 (crab left and right within 0.02) {p3} | P4 (Zhou |right - left| at least 0.02, T 1.25) {p4} | P5 (crab and Zhou differ by at least 0.10 in probability at high contrast, both geometries) {P5}")
print(f"VERDICT: {'SUPPORTED' if p1 and p3 and P5 else 'NOT SUPPORTED'} (needs P1, P3 and P5: the crab model's sideways prediction ignores the drift gain and the direction, and it differs from the Zhou unit's by at least 0.10)")
