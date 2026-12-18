#!/usr/bin/env python3 -I
# WebGLEngine/tools/crabInteraction80Agg.py -- aggregates Round 80 of brain/STEALTH_ROUNDS_WIP.md (is a contrast-by-moving interaction needed, held out, and does the crab network's R supply it?), written BEFORE it was run.
#   python3 -I tools/crabInteraction80Agg.py : the striped trials with the Round 74 folds (crabs sorted by ID, fold = rank mod 11), Newton fit with ridge 1e-3 (code copied from tools/zhouOffsets74Agg.py). Models: M0 one offset per contrast; M1 + one moving shift; M1b + two moving shifts, one for contrasts 0.6, 0.8, 1 and one for 0.2, 0.4 (a split chosen after seeing the data: optimistic); M2 = M1 + b*R (the Round 64 model); M2b = M1b + b*R. Held-out summed log-likelihood. R = brain/crabCells80.json (four cases).
import json, numpy as np
src = open("tools/zhouOffsets74Agg.py").read().split("runs = json.load")[0]; exec(src)
cases = json.load(open("brain/crabCells80.json")); hi = (ci >= 2).astype(float)
def X(kind, R=None):
    M0, M1, _ = design(np.zeros(len(y))); cols = [M0]
    if kind in ("M1", "M2"): cols.append(mv[:, None])
    if kind in ("M1b", "M2b"): cols += [(mv * hi)[:, None], (mv * (1 - hi))[:, None]]
    if kind in ("M2", "M2b"): cols.append(np.array([R["Moving stripes" if m else "Static stripes"][str([0.2, 0.4, 0.6, 0.8, 1.0][k]).replace(".0", "")] for m, k in zip(mv, ci)])[:, None])
    return np.concatenate(cols, 1)
L0, L1, L1b = cv(X("M0")), cv(X("M1")), cv(X("M1b")); print(f"M0 {L0:.2f}; M1 - M0 {L1 - L0:+.2f}; M1b - M1 {L1b - L1:+.2f}")
for k in cases:
    R = k["R"]; L2, L2b = cv(X("M2", R)), cv(X("M2b", R)); print(f"{k['geo']}: M2 - M1 {L2 - L1:+.2f}; M2 - M1b {L2 - L1b:+.2f}; M2b - M1b {L2b - L1b:+.2f}")
P1 = L1b - L1 > 2; print(f"P1 (M1b - M1 above 2) {P1}")
print(f"VERDICT: {'SUPPORTED' if P1 else 'NOT SUPPORTED'} (needs the free high/low moving interaction to beat one moving shift by more than 2 held-out units; the network comparisons are reported, not part of the rule)")
