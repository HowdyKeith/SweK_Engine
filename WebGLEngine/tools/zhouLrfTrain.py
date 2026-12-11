#!/usr/bin/env python3 -I
# WebGLEngine/tools/zhouLrfTrain.py -- trains the LRF loom-detection model of Zhou, Li, Kim, Lafferty and Clark 2022 (eLife 11:e72067) in numpy on a (reduced) set made by tools/zhouLrfGenerate.py. Round 69 of brain/STEALTH_ROUNDS_WIP.md. This is MY re-implementation of the model written from the paper's Methods and the training settings of the authors' repository (ClarkLabCode/LoomDetectionANN, read, not copied); the repository's own TensorFlow 1 trainer was not run.
#   python3 -I tools/zhouLrfTrain.py --data DIR/M1/ --M 1 --seeds 1-20 --epochs 2000 --out OUT.json [--batch 80] [--seed-data 7]
# Model (their use_ln = True, no flip beyond the mirror, relu, a = 1): unit response r_m = relu(b_r + sum over the four motion fields d of <F_d, rot90(W, k_d)>), k = [0, 2, 1, 3] for right, left, up, down; logit = sum over the M units of r_m + b; probability sigmoid(logit).
#   W is 12 x 12 with mirror symmetry about the horizontal axis (rows 0-5 free, rows 6-11 their reverse: 72 free values). Training: one randomly chosen frame per training trajectory with the trajectory's label (hit 1, miss, retreat and rotation 0), cross entropy plus 0.5e-4 * sum(W^2), Adam (lr 1e-3, beta 0.9 and 0.999), initial raw weights truncated normal sd 0.1 (|x| < 2 sd), b_r normal sd 0.01, b = -1.
#   Testing: whole trajectories, probability of hit = mean over time steps of sigmoid(logit); cross entropy of that probability, ROC AUC (rank statistic) and PR AUC (average precision).
#   Solution type (registered here): outward if the centroid column of the positive part of W is more than 0.3 columns right of the centre (5.5), inward if more than 0.3 left, zero if max |W| < 0.02, otherwise other.
import sys, json, glob, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("--data", required=True); ap.add_argument("--M", type=int, required=True); ap.add_argument("--seeds", default="1-20"); ap.add_argument("--epochs", type=int, default=2000)
ap.add_argument("--batch", type=int, default=80); ap.add_argument("--seed-data", type=int, default=7); ap.add_argument("--out", required=True)
a = ap.parse_args(); K, ROT = 12, [0, 2, 1, 3]
s0, s1 = (int(x) for x in a.seeds.split("-")); base = f"{a.data}set_{1000 + a.M}/"
def eff(F):  # (..., M, 144, 4) -> (..., M, 144): sum_d rot90(F_d, -k_d) so that response = <X, W>
    sh = F.shape[:-2]; G = F.reshape(*sh, K, K, 4); out = np.zeros(sh + (K, K), np.float64)
    for d in range(4): out += np.rot90(G[..., d], -ROT[d], axes=(-2, -1))
    return out.reshape(*sh, K * K)
def load(part, kind):
    trajs = []
    for f in sorted(glob.glob(f"{base}{part}/{kind}/UV_flow_samples/*.npy")):
        arr = np.load(f, allow_pickle=True)
        for t in arr:
            if kind == "rotation": trajs.append(eff(np.asarray(t, np.float64)))
            else: trajs.append(eff(np.asarray([np.stack([np.asarray(u, np.float64) if np.ndim(u) == 2 else np.zeros((K * K, 4)) for u in step]) for step in t], np.float64)))  # a unit without a flow field at a step is zeros, as in the repository's loader
    return trajs
rng_d = np.random.default_rng(a.seed_data); Xtr, ytr, test = [], [], []
for kind, lab in (("hit", 1), ("miss", 0), ("retreat", 0), ("rotation", 0)):
    for t in load("training", kind): Xtr.append(t[rng_d.integers(len(t))]); ytr.append(lab)
    for t in load("testing", kind): test.append((t, lab, kind))
Xtr, ytr = np.stack(Xtr), np.array(ytr, float); N = len(ytr)
print(f"M {a.M}: {N} training snapshots ({int(ytr.sum())} hit) and {len(test)} test trajectories ({sum(1 for t in test if t[1])} hit)")
sig = lambda z: 1 / (1 + np.exp(-np.clip(z, -60, 60)))
def build(raw): return np.concatenate([raw.reshape(6, K), raw.reshape(6, K)[::-1]], axis=0)
def roc_auc(s, y):
    o = np.argsort(s, kind="mergesort"); r = np.empty(len(s)); ss = s[o]; i = 0
    while i < len(s):
        j = i
        while j + 1 < len(s) and ss[j + 1] == ss[i]: j += 1
        r[o[i:j + 1]] = (i + j) / 2 + 1; i = j + 1
    n1 = y.sum(); n0 = len(y) - n1; return float((r[y == 1].sum() - n1 * (n1 + 1) / 2) / (n1 * n0))
def pr_auc(s, y):
    o = np.argsort(-s, kind="mergesort"); yy = y[o]; tp = np.cumsum(yy); prec = tp / np.arange(1, len(yy) + 1); return float((prec * yy).sum() / yy.sum())
def evaluate(raw, br, b):
    W = build(raw).reshape(-1); P, Y = [], []
    for t, lab, kind in test:
        r = np.maximum(0, t @ W + br).sum(axis=-1); P.append(float(np.mean(sig(r + b)))); Y.append(lab)
    P, Y = np.array(P), np.array(Y); pc = np.clip(P, 1e-7, 1 - 1e-7)
    return {"loss": float(-np.mean(Y * np.log(pc) + (1 - Y) * np.log(1 - pc))), "roc_auc": roc_auc(P, Y), "pr_auc": pr_auc(P, Y)}
def classify(W):
    pos = np.maximum(W, 0)
    if np.abs(W).max() < 0.02: return "zero"
    if pos.sum() == 0: return "other"
    cx = float((pos.sum(axis=0) * np.arange(K)).sum() / pos.sum()) - 5.5
    return "outward" if cx > 0.3 else "inward" if cx < -0.3 else "other"
results = []
for seed in range(s0, s1 + 1):
    rg = np.random.default_rng(seed); raw = np.clip(rg.normal(0, 0.1, 72), -0.2, 0.2); br = rg.normal(0, 0.01); b = -1.0
    P = [raw, np.array([br]), np.array([b])]; m = [np.zeros_like(p) for p in P]; v = [np.zeros_like(p) for p in P]; step = 0
    for ep in range(a.epochs):
        idx = rg.permutation(N)
        for i in range(0, N, a.batch):
            bi = idx[i:i + a.batch]; X, y = Xtr[bi], ytr[bi]; raw, br_, b_ = P[0], P[1][0], P[2][0]; W = build(raw).reshape(-1)
            pre = X @ W + br_; r = np.maximum(0, pre); p = sig(r.sum(axis=-1) + b_); c = (p - y) / len(bi)
            gate = (pre > 0).astype(float); gW = np.einsum("n,nmk->k", c, gate[..., None] * X) + 1e-4 * W; gbr = float((c[:, None] * gate).sum()); gb = float(c.sum())
            g = gW.reshape(K, K); graw = (g[:6] + g[6:][::-1]).reshape(-1); step += 1
            for q, gq in enumerate((graw, np.array([gbr]), np.array([gb]))):
                m[q] = 0.9 * m[q] + 0.1 * gq; v[q] = 0.999 * v[q] + 0.001 * gq * gq
                P[q] = P[q] - 1e-3 * (m[q] / (1 - 0.9 ** step)) / (np.sqrt(v[q] / (1 - 0.999 ** step)) + 1e-8)
    raw, br, b = P[0], float(P[1][0]), float(P[2][0]); W = build(raw); ev = evaluate(raw, br, b)
    results.append({"seed": seed, "type": classify(W), "b_r": br, "b": b, **ev, "W": W.tolist()}); print(f"seed {seed}: {results[-1]['type']:8s} loss {ev['loss']:.3f} roc {ev['roc_auc']:.3f} pr {ev['pr_auc']:.3f} b_r {br:+.3f} b {b:+.3f}", flush=True)
json.dump({"M": a.M, "epochs": a.epochs, "train_snapshots": N, "test_trajectories": len(test), "results": results}, open(a.out, "w"))
