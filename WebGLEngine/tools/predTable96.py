#!/usr/bin/env python3 -I
# WebGLEngine/tools/predTable96.py -- writes brain/PREDICTION_TABLE_NEW_EXPERIMENT_V2.md: the consolidated prediction table of the model families for a new treadmill experiment (stripes static, moving down, up, sideways right and left), from COMMITTED runs and flows only (no new simulation). Not a registered test: it has no verdict; it joins the tables of Rounds 90, 94 and 95.
#   python3 -I tools/predTable96.py
# Crab: polarity "on", h 1, kappa 300, g 30, q 100, theta 0.03 at G1 and G2 (the setting of Rounds 90 and 94; Round 95's variants used theta 0.1 at G2 and are therefore shown at G1 only). Zhou: inward unit median over 14 solutions, T 1.25 and 2.5 s. Readout: logistic on R (crab) or on the unit's mean output (Zhou) of the PLAIN ellipse, fitted on the 257 grey trials.
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); Rv = lambda a: 0.0 if a is None else (74 - a) / 74; c_ = lambda c: "1" if c == 1.0 else str(c)
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; grey = [(float(f[3]), int(f[6])) for f in rows if f[0] == "Grey"]; assert len(grey) == 257
yg = np.array([y for _, y in grey], float); gi = [CS.index(c) for c, _ in grey]
KS = ("plain", "static", "down", "up", "right", "left"); hi = lambda v: float(np.mean(v[2:]))
def nper(p1, p2):
    if abs(p1 - p2) < 1e-6: return float("inf")
    pb = (p1 + p2) / 2; return (1.96 * np.sqrt(2 * pb * (1 - pb)) + 0.8416 * np.sqrt(p1 * (1 - p1) + p2 * (1 - p2))) ** 2 / (p1 - p2) ** 2
M = {}; M_R1 = None
for geo in ("G1", "G2"):
    nm = lambda c: f"CVu_g30_h1_k300_q100_t0.03_wc{c_(c)}"; j = {c: json.load(open(f"brain/crabCV56Runs/{geo}/{nm(c)}.json")) for c in CS}
    R = {"plain": [Rv(j[c]["none"]) for c in CS], "static": [Rv(j[c]["static"]) for c in CS], "down": [Rv(j[c]["moving"]) for c in CS], "up": [Rv(json.load(open(f"brain/crabDir89Runs/{geo}/{nm(c)}_up.json"))["moving"]) for c in CS]}
    for k in ("mr", "ml"): R[{"mr": "right", "ml": "left"}[k]] = [Rv(json.load(open(f"brain/crabAxis94Runs/{geo}/S_g30_{k}_wc{c_(c)}.json"))["alarm"]) for c in CS]
    if geo == "G1": M_R1 = R
    a, b = fit(np.array(R["plain"])[gi], yg); M[f"Crab (default, down-only terms) {geo}"] = {k: np.array([sig(a + b * v) for v in R[k]]) for k in KS}
    if geo == "G1":
        for mode in ("vertical", "any"):
            Q = {k: [Rv(json.load(open(f"brain/crabMode95Runs/G1/{mode}_{k}_wc{c_(c)}.json"))["alarm"]) for c in CS] for k in ("none", "static", "down", "up", "right", "left")}; Q["plain"] = Q.pop("none")
            M[f"Crab variant '{mode}' (direction-blind terms) G1"] = {k: np.array([sig(a + b * v) for v in Q[k]]) for k in KS}   # the default-mode plain readout, as Round 95's primary
for T in ("1.25", "2.5"):
    dn = np.load(f"brain/zhouLrfRuns/santon_flows_T{T}.npz"); up = np.load(f"brain/zhouLrfRuns/santon_flows_up_T{T}.npz"); xr = np.load(f"brain/zhouLrfRuns/santon_flows_x_T{T}.npz"); xl = np.load(f"brain/zhouLrfRuns/santon_flows_xleft_T{T}.npz"); acc = {k: [] for k in KS}
    for r in [r for r in json.load(open("brain/zhouLrfRuns/train_M1.json"))["results"] if r["type"] == "inward"]:
        W = np.array(r["W"]).reshape(-1); f = lambda X: float(sig(np.maximum(0, X @ W + r["b_r"]) + r["b"]).mean())
        F = {"plain": [f(dn[f"none_{c}"]) for c in CS], "static": [f(dn[f"static_{c}"]) for c in CS], "down": [f(dn[f"moving_{c}"]) for c in CS], "up": [f(up[f"moving_{c}"]) for c in CS], "right": [f(xr[f"moving_{c}"]) for c in CS], "left": [f(xl[f"moving_{c}"]) for c in CS]}
        a, b = fit(np.array(F["plain"])[gi], yg)
        for k in acc: acc[k].append([sig(a + b * v) for v in F[k]])
    M[f"Zhou inward unit T {T} s"] = {k: np.median(v, axis=0) for k, v in acc.items()}
L = ["# Predictions of the model families for a new treadmill experiment: stripes static, moving down, up, sideways (version 2, Round 96)", "",
"Produced by `python3 -I tools/predTable96.py` from committed runs and flows (no new simulation); it joins the tables of Rounds 90, 94 and 95 and supersedes `PREDICTION_TABLE_NEW_EXPERIMENT.md` (Round 90, down and up only). **These are model outputs, tuned on the 754 Santon et al. 2025 trials; the data file contains no up-moving and no sideways-moving stripe trial, so every up, right and left number below is a prediction no animal has tested.** Neither model is claimed to be right. Probabilities use a readout fitted on the 257 grey trials (plain ellipse). The 'stripes down' column is the animals' condition. Contrast columns 0.2 0.4 0.6 0.8 1.0; 'hi' is the mean over 0.6, 0.8, 1.", ""]
for name, P in M.items():
    L += [f"## {name}", "", "| condition | 0.2 | 0.4 | 0.6 | 0.8 | 1.0 | hi |", "|---|---|---|---|---|---|---|"] + [f"| {k} | " + " | ".join(f"{v:.3f}" for v in P[k]) + f" | {hi(P[k]):.3f} |" for k in KS] + [""]
L += ["## Contrasts a new experiment would test (hi = mean probability at contrasts 0.6 to 1; n = trials per arm for 80 percent power, two independent proportions, two-sided 0.05, clustering by crab IGNORED so a floor; inf = no predicted difference)", "",
"| model | down - static | up - down | right - down | right - left | n (up vs down) | n (right vs down) | n (right vs left) |", "|---|---|---|---|---|---|---|---|"]
fm = lambda n: "inf" if n == float("inf") else f"{n:.0f}"
for name, P in M.items():
    h = {k: hi(P[k]) for k in KS}; L.append(f"| {name} | {h['down'] - h['static']:+.3f} | {h['up'] - h['down']:+.3f} | {h['right'] - h['down']:+.3f} | {h['right'] - h['left']:+.3f} | {fm(nper(h['down'], h['up']))} | {fm(nper(h['down'], h['right']))} | {fm(nper(h['right'], h['left']))} |")
# Round 98/99 decomposition at G1 (theta 0.03 as in the table; G2's ablation runs used theta 0.1, so G2 is not decomposed): the default crab model's up and down with the drift and motion terms switched off (g 0, q 0; driftMode is irrelevant then) from brain/crabAbl98Runs 'none'
Rn = {k: [Rv(json.load(open(f"brain/crabAbl98Runs/G1/none_{k}_wc{c_(c)}.json"))["alarm"])  for c in CS] for k in ("down", "up")}
a, b = fit(np.array(M_R1["plain"])[gi], yg); Pn = {k: np.array([sig(a + b * v) for v in Rn[k]]) for k in Rn}; P0 = M["Crab (default, down-only terms) G1"]
dec = {"default down": hi(P0["down"]), "default up": hi(P0["up"]), "terms-off down": hi(Pn["down"]), "terms-off up": hi(Pn["up"])}
L += ["", "## Decomposition of the default crab model's up - down at G1 (Rounds 98 and 99; terms off = g 0, q 0, h 1, same theta)", "", "| quantity (hi probability) | value |", "|---|---|"] + [f"| {k} | {v:.3f} |" for k, v in dec.items()]
L += [f"| default up - default down | {dec['default up'] - dec['default down']:+.3f} |", f"| = base asymmetry (terms-off up - terms-off down) | {dec['terms-off up'] - dec['terms-off down']:+.3f} |", f"| + effect of the terms on down-moving bands (terms-off down - default down) | {dec['terms-off down'] - dec['default down']:+.3f} |", f"| default up - terms-off up (the terms do not act on up-moving bands) | {dec['default up'] - dec['terms-off up']:+.3f} |", ""]
L += ["", "## Reading (inferences from the numbers above, labelled)", "",
"- *Inference.* Up versus down is the cleanest discriminator: the default crab model predicts a clearly higher response for up-moving bands, the Zhou unit predicts none (see the 'up - down' column).",
"- *Inference.* The direction-blind crab variants (Round 95) predict the OPPOSITE sign to the default crab model for up versus down at G1 (up LOWER than down by 0.18 in probability, against +0.27 for the default): up-moving bands mask even more than down-moving ones in them. So up versus down separates three outcomes: default crab (up clearly higher), direction-blind crab (up clearly lower), Zhou unit (no difference). Each needs about 50 to 110 trials per arm for the crab outcomes and thousands for the Zhou null (floor, clustering ignored).",
"- *Inference (Round 98).* The crab model's base network (drift and motion terms off) already predicts a LOWER response to up-moving than to down-moving bands; the default crab model's large up-minus-down difference is therefore produced entirely by the drift and motion terms lowering the response to DOWN-moving bands, and the base asymmetry subtracts from it (see the decomposition). The Round 90 numbers were full-model simulations, so they already include the base asymmetry and are not changed; what changes is their interpretation: an animal result of up above down would support the down-only terms, not the base network.",
"- *Inference.* Sideways bars separate the families less than up-moving bands (Round 94); I would not spend trials on them first.",
"- *Not blind and not independent:* the crab constants were chosen using these animals (Rounds 56 to 58, 87); the Zhou readout is fitted on the same grey trials. A model-free reading of a new experiment is the within-crab comparison up versus down; this table only says which models would be embarrassed by which result.",
"", "**NOT CHECKED:** clustering by crab (a design effect would raise every n; Round 93 used the within-crab structure only for the held-out gain, not for this), other speeds, widths, bar counts and oblique stripes, G3 and the exponential, trial order effects, Zhou unit with M greater than 1, any animal.", ""]
open("brain/PREDICTION_TABLE_NEW_EXPERIMENT_V2.md", "w").write("\n".join(L)); print("\n".join(L[-14:-8]))
