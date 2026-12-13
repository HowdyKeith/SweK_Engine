#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabHeld102Agg.py -- Round 102 (the shared-position variant of Round 101: the position coefficient d is fitted on ALL training trials, grey and striped, as the coefficient of pos in a logistic model with five contrast dummies and a moving-stripes indicator; the model's readout (a, b) is then fitted on the training GREY trials with d * pos as a fixed offset; M0 and M1 as in Round 101); written BEFORE it was run. Round 101: the Round 87 held-out scoring (copied) with a within-crab position term (row rank / (n - 1), as Round 100) added to the readout, M0 and M1; written BEFORE it was run. Aggregates Round 87 of brain/STEALTH_ROUNDS_WIP.md (held-out-by-crab selection of the crab setting by LIKELIHOOD, scored on the held-out crabs' log-likelihood and on the pooled high-contrast gap), written BEFORE it was run. Reads committed runs only.
#   python3 -I tools/crabHeld87Agg.py : at G1 and G2 separately, 30 settings: Round 56's 24 (g 30 or 100, q 0/100/1000, theta 0.03/0.1/0.3/1; h 1, kappa 300) plus Round 86's 6 at g 0 (q 0/100/1000, theta 0.03/0.3). Folds: crabs sorted by ID, fold = rank mod 11. Per fold: the readout of each setting is fitted on the TRAINING crabs' grey trials (Round 81's readout); the setting with the highest log-likelihood on the TRAINING crabs' striped trials (p = sigmoid(a + b R_stim,c)) is chosen; then, on the held-out crabs' striped trials: (a) the model's log-likelihood; (b) M0 and M1 of Round 64 fitted on the training striped trials and scored on the held-out ones; (c) the chosen setting's predicted per-contrast gap. Pooled over folds: the model's held-out LL minus M0 and M1; the pooled predicted high gap (mean over 0.6, 0.8, 1 of the fold-averaged predicted gaps, each fold weighted by its number of held-out striped trials) against the observed high gap of all 497 striped trials; 95% interval of the difference from 2000 resamples of the 55 crabs (seed 1) of the OBSERVED gap only (the selection and readout are held fixed per fold).
import json, numpy as np
CS = [0.2, 0.4, 0.6, 0.8, 1.0]; sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60))); ll = lambda p, y: np.log(np.clip(p if y else 1 - p, 1e-9, 1))
exec("def fit" + open("tools/crabProb81Agg.py").read().split("def fit")[1].split("n_pos = n_band = 0")[0])
rows = [l.split(",") for l in open("vendor/santon2025/Treadmill_data.csv").read().strip().split("\n")[1:]]; T = [(f[0], float(f[3]), int(f[6]), int(f[4])) for f in rows]
_cnt = {}; [_cnt.__setitem__(t[3], _cnt.get(t[3], 0) + 1) for t in T]; _i = {}; T2 = []
for t in T: k = _i.get(t[3], 0); _i[t[3]] = k + 1; T2.append(t + (k / max(1, _cnt[t[3]] - 1),))
T = T2
crabs = sorted(set(t[3] for t in T)); fold = {u: i % 11 for i, u in enumerate(crabs)}; ST = {"Static stripes": "static", "Moving stripes": "moving"}
def load(d, g, q, t):
    R = {s: {} for s in ("none", "static", "moving")}
    for c in CS:
        j = json.load(open(f"brain/{d}/CVu_g{g}_h1_k300_q{q}_t{t}_wc{'1' if c == 1.0 else c}.json"))
        for s in R: R[s][c] = 0.0 if j[s] is None else (74 - j[s]) / 74
    return R
def glm(Xr, y):  # logistic fit with ridge 1e-3 (Round 74's), for M0 and M1
    w = np.zeros(Xr.shape[1])
    for _ in range(100):
        p = sig(Xr @ w); H = (Xr * (p * (1 - p))[:, None]).T @ Xr + 1e-3 * np.eye(len(w)); d = np.linalg.solve(H, Xr.T @ (y - p) - 1e-3 * w); w += d
        if np.abs(d).max() < 1e-10: break
    return w
def glmo(X, y, off):  # logistic with a fixed offset, ridge 1e-3
    w = np.zeros(X.shape[1])
    for _ in range(100):
        p = sig(X @ w + off); H = (X * (p * (1 - p))[:, None]).T @ X + 1e-3 * np.eye(len(w)); d = np.linalg.solve(H, X.T @ (y - p) - 1e-3 * w); w += d
        if np.abs(d).max() < 1e-10: break
    return w
def design(tr, m): return np.array([[1.0 * (t[1] == c) for c in CS] + ([1.0 * (t[0] == "Moving stripes")] if m else []) + [t[4]] for t in tr])
def obs_gap(tr):
    g = []
    for c in (0.6, 0.8, 1.0):
        s = [t[2] for t in tr if t[0] == "Static stripes" and t[1] == c]; m = [t[2] for t in tr if t[0] == "Moving stripes" and t[1] == c]; g.append(np.mean(s) - np.mean(m))
    return np.mean(g)
rg = np.random.default_rng(1); idx = rg.integers(0, 55, size=(2000, 55)); out = {}
for geo in ("G1", "G2"):
    S = [load(f"crabCV56Runs/{geo}", g, q, t) for g in (30, 100) for q in (0, 100, 1000) for t in ("0.03", "0.1", "0.3", "1")] + [load(f"crabDrift86Runs/{geo}", 0, q, t) for q in (0, 100, 1000) for t in ("0.03", "0.3")]; assert len(S) == 30
    LLm = LL0 = LL1 = 0.0; pg = np.zeros(5); wsum = 0; chosen = []
    for f in range(11):
        tr = [t for t in T if fold[t[3]] != f]; te = [t for t in T if fold[t[3]] == f and t[0] != "Grey"]; gr = [t for t in tr if t[0] == "Grey"]; trs = [t for t in tr if t[0] != "Grey"]
        Xa = np.array([[1.0 * (t[1] == c) for c in CS] + [1.0 * (t[0] == "Moving stripes"), t[4]] for t in tr]); dsh = glm(Xa, np.array([t[2] for t in tr], float))[-1]
        best = None
        for k, R in enumerate(S):
            a, b = glmo(np.array([[1.0, R["none"][t[1]]] for t in gr]), np.array([t[2] for t in gr], float), dsh * np.array([t[4] for t in gr]));  dpos = dsh; L = sum(ll(sig(a + b * R[ST[t[0]]][t[1]] + dpos * t[4]), t[2]) for t in trs)
            if best is None or L > best[0]: best = (L, k, a, b, dpos)
        _, k, a, b, dpos = best; R = S[k]; chosen.append(k); LLm += sum(ll(sig(a + b * R[ST[t[0]]][t[1]] + dpos * t[4]), t[2]) for t in te)
        ytr = np.array([t[2] for t in trs], float); w0 = glm(design(trs, 0), ytr); w1 = glm(design(trs, 1), ytr)
        LL0 += sum(ll(sig(design([t], 0)[0] @ w0), t[2]) for t in te); LL1 += sum(ll(sig(design([t], 1)[0] @ w1), t[2]) for t in te)
        pg += len(te) * np.array([sig(a + b * R["static"][c] + dpos * 0.5) - sig(a + b * R["moving"][c] + dpos * 0.5) for c in CS]); wsum += len(te)
    pg /= wsum; pred_hi = pg[2:].mean(); st_ = [t for t in T if t[0] != "Grey"]; ob = obs_gap(st_)
    d = []
    for b_ in range(2000):
        cr = [crabs[i] for i in idx[b_]]; d.append(pred_hi - obs_gap([t for u in cr for t in st_ if t[3] == u]))
    lo, hi = np.percentile(d, [2.5, 97.5]); out[geo] = (LLm - LL0, LLm - LL1, lo <= 0 <= hi)
    print(f"{geo}: chosen settings per fold (index 0-23 Round 56 grid, 24-29 g 0): {chosen}\n   held-out striped LL: model {LLm:.2f}, M0 {LL0:.2f}, M1 {LL1:.2f} (model - M0 {LLm - LL0:+.2f}, model - M1 {LLm - LL1:+.2f}); pooled predicted high gap {pred_hi:+.3f} against observed {ob:+.3f}; difference 95% interval [{lo:+.3f}, {hi:+.3f}] (crabs resampled for the observed gap only)")
R87 = {'G1': -2.70, 'G2': -1.34}
Pa = all(v[1] > 0 for v in out.values()); Pb = all(out[g][1] > R87[g] for g in out)
print(f"Round 101 (position coefficient from grey only): model - M1 G1 {R87['G1']:+.2f}, G2 {R87['G2']:+.2f}")
print(f"P1 (held-out LL of the chosen model above M1 (with position) at both) {Pa} | P2 (model - M1 higher than Round 101's at both) {Pb}")
print(f"VERDICT: {'SUPPORTED' if Pa and Pb else 'NOT SUPPORTED'} (needs both P1 and P2: the shared position coefficient restores the model's advantage over M1)")
