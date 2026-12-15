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
# Clustering by crab (Santon striped trials, responses with the contrast means removed; one-way ANOVA estimator of the intraclass correlation) for the design-effect rows
yy = np.array([int(r[6]) for r in rows if r[0] != "Grey"], float); cc = np.array([float(r[3]) for r in rows if r[0] != "Grey"]); cr_ = np.array([int(r[4]) for r in rows if r[0] != "Grey"]); res_ = yy.copy()
for v in set(cc): res_[cc == v] -= yy[cc == v].mean()
ids = np.unique(cr_); nn = np.array([(cr_ == u).sum() for u in ids]); NN = nn.sum(); kk = len(ids); gm = res_.mean()
ssb = sum(nn[i] * (res_[cr_ == u].mean() - gm) ** 2 for i, u in enumerate(ids)); ssw = sum(((res_[cr_ == u] - res_[cr_ == u].mean()) ** 2).sum() for u in ids); n0 = (NN - (nn ** 2).sum() / NN) / (kk - 1)
icc = ((ssb / (kk - 1)) - (ssw / (NN - kk))) / ((ssb / (kk - 1)) + (n0 - 1) * (ssw / (NN - kk))); mk = 6; de = 1 + (mk - 1) * icc   # 6 trials per arm per crab: 3 contrasts x 2 repeats
mde = lambda n_arm, p=0.7: (1.96 + 0.8416) * np.sqrt(2 * p * (1 - p) / (n_arm / de))
L = ["# Predictions of the model families for a new treadmill experiment: stripes static, moving down, up, sideways (version 3, 2026-12-13: with reading guide, design, crabs needed and status)", "",
"Produced by `python3 -I tools/predTable96.py` from committed runs and flows (no new simulation); it joins the tables of Rounds 90, 94 and 95 and supersedes `PREDICTION_TABLE_NEW_EXPERIMENT.md` (Round 90, down and up only). **These are model outputs, tuned on the 754 Santon et al. 2025 trials; the data file contains no up-moving and no sideways-moving stripe trial, so every up, right and left number below is a prediction no animal has tested.** Neither model is claimed to be right. Probabilities use a readout fitted on the 257 grey trials (plain ellipse). The 'stripes down' column is the animals' condition. Contrast columns 0.2 0.4 0.6 0.8 1.0; 'hi' is the mean over 0.6, 0.8, 1.", ""]
L += ["## How to read an outcome of an up versus down comparison (high contrasts 0.6 to 1; probability of response, up minus down)", "",
"| observed up - down | reads as | models |", "|---|---|---|",
"| at least +0.15 | up-moving stripes are much easier to detect than down-moving ones: the response to downward motion is specifically suppressed | the default crab network (predicts +0.27 to +0.31) |",
"| between -0.05 and +0.05 | no direction dependence of the stripe effect | the Zhou unit (predicts -0.02 to +0.01); any model with no direction-specific mechanism |",
"| at most -0.10 | up-moving stripes suppress at least as much as down-moving ones (a motion-blind masking) | the direction-blind crab variants (predict -0.18 at G1) |",
"| anything else | none of the three clearly | all three need revision or the experiment is underpowered |", "",
"A replication control belongs in the same session: static versus down-moving stripes at contrasts 0.6 to 1 should reproduce the Santon et al. gap (+0.174 in this data, Rounds 77 and 78; the crab network predicts +0.12 to +0.18, the Zhou unit about -0.04 in the same sign convention, i.e. no gap). If it is not reproduced, an up versus down result cannot be read.", "",
"## Suggested design (a suggestion from the analyses of Rounds 77 to 102, not a power analysis of a particular protocol)", "",
"- Same apparatus and scoring as Santon et al. 2025 (tethered crabs on a treadmill, expanding ellipse, response scored within the 10 s expansion, blind to stimulus). Conditions: grey ellipse, static stripes, stripes moving down (4 Hz), stripes moving up (4 Hz); sideways bars optional (the models separate less on them).",
"- Contrasts 0.6, 0.8 and 1 only: the moving-below-static gap is a high-contrast effect (+0.174 at 0.6 to 1, -0.047 at 0.2 to 0.4 in the Santon data; Round 78, a post hoc split). Each crab sees every condition at each contrast, twice (6 trials per condition per crab), in a random order that is RECORDED.",
"- Record the trial position: in the Santon file the response falls with the within-crab row position (coefficient -1.56, permutation p 0.0002, Round 100; the file order is not documented as presentation order), and a position term changes the held-out ranking of the models (Rounds 101 and 102); the Drerup et al. data (documented order) show a decline in one of two experiments (Round 103). Keep at least 30 s between presentations as in the original, and consider a cap on the number of trials per crab.",
f"- Clustering by crab: the intraclass correlation of the striped responses in the Santon data (contrast means removed, ANOVA estimator) is {icc:.3f}; with 6 trials per condition per crab the design effect is {de:.2f}. A crab-clustered analysis (logistic mixed model with a crab intercept, as in the original paper) is the intended one; a paired within-crab comparison is more efficient than the between-arm numbers below.", ""]
L += ["## Crabs needed (floor; design effect included, 6 trials per condition per crab)", "", "| comparison | model that predicts it | trials per arm | crabs |", "|---|---|---|---|"]
for name, nm_ in (("Crab (default, down-only terms) G1", "up vs down"), ("Crab (default, down-only terms) G2", "up vs down"), ("Crab variant 'vertical' (direction-blind terms) G1", "up vs down")):
    h = {k: hi(M[name][k]) for k in KS}; n_ = nper(h["down"], h["up"]); L.append(f"| up vs down, {name} | predicts {h['up'] - h['down']:+.3f} | {n_:.0f} | {int(np.ceil(n_ * de / mk))} |")
L += [f"| minimum detectable difference with 55 crabs (330 trials per condition) at 0.7 response probability, 80 percent power, design effect {de:.2f} | none | 330 | 55 → {mde(330):.3f} |", f"| the same with 100 crabs (600 per condition) | none | 600 | 100 → {mde(600):.3f} |", "",
"So 55 crabs could distinguish the default crab network (+0.27 to +0.31) from a null and from the direction-blind variants (-0.18), but could not separate the Zhou unit's about 0.02 from zero: its prediction is a null, and a null only excludes effects larger than the minimum detectable difference above.", ""]
L += ["## Where the models stand on the existing Santon data (what the new experiment would add to)", "",
"- High-contrast moving-below-static gap in the data: +0.174 (Round 78, within-crab permutation p 0.0017 for contrasts 0.6 to 1; not blind). The crab network predicts +0.14 to +0.18 at G1 and +0.12 at G2 (Rounds 81, 87, 102); the Zhou unit predicts about -0.04 (no gap, Rounds 73 and 74).",
"- Held-out scoring by crab (11 folds, Rounds 87, 88, 91, 92, 101, 102): the parameter-free crab network sits within a few log-likelihood units of one free moving shift, depending on the treatment of trial position (+3.6 and +2.8 without position, -2.7 and -1.3 with a position coefficient fitted on grey trials, +1.0 and +2.3 with a shared one); the bootstrap intervals of the gain (without position) include 0, with half-widths of about 10 once the selection is redone per resample (Round 92). Round 93: 413 to 1464 crabs would be needed to establish that gain.",
"- Hence: neither model is established by the existing data. The up-moving condition is where the models differ in sign and size; the Santon-only evidence cannot separate them.", ""]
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
