#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouSantonAgg71.py -- aggregates Round 71 of brain/STEALTH_ROUNDS_WIP.md (the Round 69 trained M = 1 filters on the Santon stimuli with the 10 s expansion compressed to 1.25, 2.5 and 5 s), written BEFORE the flows were computed or read.
#   python3 -I tools/zhouSantonAgg71.py -> for T in 1.25, 2.5, 5 (flows brain/zhouLrfRuns/santon_flows_T{T}.npz) and for each of the 20 trained solutions, two native features of the unit's response to each of the 15 stimuli: MEAN = the mean over the time steps of sigmoid(relu(b_r + <X, W>) + b) (the Round 70 feature), MAX = the maximum over the time steps of the same; the Round 70 readout (logistic on the feature, fitted on the 257 grey trials only) and the same A (model - plain null) and B (model - two-constant null) on the 497 striped trials, medians by solution type.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; TS = ["1.25", "2.5", "5.0"]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); ll = lambda p, y: np.log(np.clip(p if y else 1 - p, 1e-9, 1))
trials = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; trials = [(f[0], float(f[3]), int(f[6])) for f in trials]
assert len(trials) == 754
grey = [t for t in trials if t[0] == "Grey"]; striped = [t for t in trials if t[0] != "Grey"]; assert len(grey) == 257 and len(striped) == 497
runs = json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"]; KEY = {"Grey": "none", "Static stripes": "static", "Moving stripes": "moving"}
def fit(xs, ys):
    a = b = 0.0
    for _ in range(100):
        p = sig(a + b * xs); w = p * (1 - p) + 1e-12; ga, gb = np.sum(ys - p) - 1e-6 * a, np.sum((ys - p) * xs) - 1e-6 * b
        H = np.array([[w.sum() + 1e-6, (w * xs).sum()], [(w * xs).sum(), (w * xs * xs).sum() + 1e-6]]); da, db = np.linalg.solve(H, [ga, gb]); a += da; b += db
        if abs(da) + abs(db) < 1e-10: break
    return a, b
rate = {s: np.mean([t[2] for t in striped if t[0] == s]) for s in ("Static stripes", "Moving stripes")}; LL2 = sum(ll(rate[t[0]], t[2]) for t in striped)
summary = {}
for T in TS:
    fl = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); print(f"\n===== expansion compressed to {T} s ({fl['none_1.0'].shape[0]} time steps) =====")
    for feat in ("mean", "max"):
        rows = []
        for r in runs:
            W = np.array(r["W"]).reshape(-1); br, b = r["b_r"], r["b"]; P = {}
            for k in fl.files:
                v = sig(np.maximum(0, fl[k] @ W + br) + b); P[k] = float(v.mean() if feat == "mean" else v.max())
            xs = np.array([P[f"none_{t[1]}"] for t in grey]); ys = np.array([t[2] for t in grey], float); a, bb = fit(xs, ys)
            pm = lambda s, c: float(sig(a + bb * P[f"{KEY[s]}_{c}"])); pn = lambda c: float(sig(a + bb * P[f"none_{c}"]))
            L1 = sum(ll(pm(t[0], t[1]), t[2]) for t in striped); L0 = sum(ll(pn(t[1]), t[2]) for t in striped)
            rows.append({"type": r["type"], "A": L1 - L0, "B": L1 - LL2, "mv02": pm("Moving stripes", 0.2), "slope": bb, "grey": [P[f"none_{c}"] for c in CS], "static": [P[f"static_{c}"] for c in CS], "moving": [P[f"moving_{c}"] for c in CS]})
        for ty in ("outward", "inward", "zero"):
            o = [x for x in rows if x["type"] == ty]
            if not o: continue
            m = lambda key: np.median([x[key] for x in o], axis=0)
            summary[(T, feat, ty)] = {"A": float(np.median([x["A"] for x in o])), "B": float(np.median([x["B"] for x in o])), "mv02": float(np.median([x["mv02"] for x in o])), "grey": m("grey"), "static": m("static"), "moving": m("moving"), "slope": float(np.median([x["slope"] for x in o]))}
            s = summary[(T, feat, ty)]
            print(f"[{feat}] {ty:8s} n {len(o):2d} median A {s['A']:+8.2f} B {s['B']:+8.2f} moving@0.2 {s['mv02']:.3f} slope {s['slope']:+.1f}\n      native grey {np.round(s['grey'], 3)} static {np.round(s['static'], 3)} moving {np.round(s['moving'], 3)}")
def baseline(ty):  # the unit's native probability with no input: sigmoid(relu(b_r) + b), median over the runs of the type
    return float(np.median([sig(max(0, r["b_r"]) + r["b"]) for r in runs if r["type"] == ty]))
bo = baseline("outward")
P1 = summary[("2.5", "mean", "outward")]["grey"][1:].min() > bo + 0.01
P2 = all(np.all(np.diff(summary[(T, "mean", "outward")]["grey"]) > 0) for T in ("1.25",))
P3 = summary[("2.5", "mean", "outward")]["moving"][4] <= summary[("2.5", "mean", "outward")]["grey"][4]
ok = [(T, f, ty) for (T, f, ty), s in summary.items() if ty in ("outward", "inward") and s["A"] > 10 and s["B"] > 0]
print(f"\nP1 (outward unit above its silent baseline {bo:.3f} for the plain ellipse at contrasts 0.4 to 1, T = 2.5 s) {P1} | P2 (outward plain-ellipse native response rises monotonically with contrast at T = 1.25 s) {P2} | P3 (outward response to moving stripes at contrast 1 no higher than to the plain ellipse, T = 2.5 s) {P3}")
okm = [x for x in ok if x[1] == 'mean']
print(f"VERDICT: {'SUPPORTED' if okm else 'NOT SUPPORTED'} (needs, at some T and feature, a type with median A above 10 and median B above 0 in the MEAN feature: {[x for x in ok if x[1] == 'mean']}; MAX-feature passes reported separately: {[x for x in ok if x[1] == 'max']})")
