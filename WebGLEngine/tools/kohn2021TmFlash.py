#!/usr/bin/env python3
# WebGLEngine/tools/kohn2021TmFlash.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads figures this tree does not carry; brain/t5Patched-selfcheck.mjs pins the file it wrote)
#
# T5'S FOUR INPUT CELLS FROM THEIR OWN VOLTAGE (brain/FLY_RETINOTOPY_RF_WIP.md Part 199, registered before Figure 3.2A was read).
# J. R. Kohn, thesis, Columbia University 2021, 10.7916/d8-ajp7-w789: Figure 3.2A (page 40 of the file; full-field dark flashes of 20, 40, 80 and 160 ms) and Figure 2.4B (page 34; 10 s), the saline lines. The figures are not carried here; only fitted numbers are written.
# The pictures are `pdfimages -j -f 40 -l 40` and `-f 34 -l 34`. A line's pixels are told by their colour. A reading is a column's stretch of the line less half a stroke at each end; the miss is the gap between it and the model's stretch over that column.
# The model is Arenz et al.'s chain with a ceiling: u = the dark signal, high-passed (T) then low-passed (L), times the field's answer to a full field; V = g u / (1 + u/K) above 0, g u below.
#
#   python3 -I tools/kohn2021TmFlash.py --flash <page 40's picture> --long <page 34's> --arenz brain/arenz2017T5.json --out brain/kohn2021TmFlash.json     (--trace <file.png> draws the readings over the first figure)
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image
from scipy.optimize import minimize

ap = argparse.ArgumentParser(); [ap.add_argument(x, required=True) for x in ("--flash", "--long", "--arenz", "--out")]; ap.add_argument("--trace"); a = ap.parse_args()
stop = lambda why: sys.exit(f"[kohn2021TmFlash] STOPPED: {why}"); raw = {k: open(getattr(a, k), "rb").read() for k in ("flash", "long")}; pic = {k: np.asarray(Image.open(getattr(a, k)).convert("RGB")).astype(int) for k in raw}
if pic["flash"].shape != (1245, 1957, 3) or pic["long"].shape != (1567, 1905, 3): stop(f"the figures are {pic['flash'].shape} and {pic['long'].shape}")
runs = lambda on: np.split(on, np.where(np.diff(on) > 1)[0] + 1)


def ticks(im, box, axis, count):
    """The centres of the dark tick marks in a thin box, along an axis."""
    on = np.where((im[box[1]:box[3], box[0]:box[2]].sum(axis=2) < 300).all(axis=1 - axis))[0]; r = runs(on)
    if len(r) != count or any(not 1 <= len(q) <= 5 for q in r): stop(f"tick marks {[len(q) for q in r]} in {box}")
    return [float(np.mean(q)) + box[0 if axis == 1 else 1] for q in r]


def stretches(im, colour, near, x0, x1, top, bottom):
    """{ column: (highest, lowest) pixel of the line }, and half a stroke: half the middle column's height."""
    out = {}
    for x in range(x0, x1 + 1):
        on = np.where(np.abs(im[top:bottom, x] - np.array(colour)).sum(axis=1) < near)[0]
        if len(on): out[x] = (int(on[0]) + top, int(on[-1]) + top)
    return out, float(np.median([q - p + 1 for p, q in out.values()])) / 2


CELLS = {"Tm1": ((20, 20, 110), (130, 319), [20, 10, 0, -10], (140, 1078, 530, 1084), (140, 834, 149, 1070), 20), "Tm2": ((178, 34, 34), (430, 617), [20, 10, 0, -10], (1060, 1069, 1445, 1075), (1056, 820, 1065, 1060), 25),
         "Tm4": ((139, 0, 139), (690, 879), [20, 10, 0, -10], (140, 1437, 530, 1443), (140, 1185, 149, 1425), 25), "Tm9": ((139, 69, 19), (980, 1169), [15, 10, 5, 0, -5], (1060, 1437, 1445, 1443), (1058, 1185, 1067, 1425), 10)}
FLASHES, SPAN, LONG, DT, WITHIN = (20, 40, 80, 160), 2.0, 6.0, 0.002, 0.1
drawn = np.asarray(Image.open(a.flash).convert("RGB")).copy(); arenz = json.load(open(a.arenz))["filters"]["control"]


def readings(name):
    colour, (top, base), marks, xb, yb, upper = CELLS[name]; im, out = pic["flash"], []; ys = ticks(im, (521, top, 522, base + 3), 0, len(marks)); slope, zero = np.polyfit(ys, marks, 1)
    if max(abs(slope * y + zero - m) for y, m in zip(ys, marks)) > 0.15: stop(f"{name}: its marks are not even")
    x0, x1 = ticks(im, (515, base + 1, 650, base + 3), 1, 2); per = SPAN / (x1 - x0); lines, half = stretches(im, colour, 60, 526, 1025, top - 5, base - 2); starts = [q for q in runs(np.array(sorted(lines))) if len(q) > 5]
    groups = []; cols = sorted(lines); edges = [i for i in range(1, len(cols)) if cols[i] - cols[i - 1] > 12]; parts = np.split(np.array(cols), edges)
    if len(parts) != 4: stop(f"{name}: {len(parts)} lines, not 4")
    lead = parts[0][0] - x0
    for ms, q in zip(FLASHES, parts):
        if len(q) < 95: stop(f"{name} {ms} ms: {len(q)} columns"); 
        begin = q[0] - lead; rows = []
        for x in q:
            hi, lo = lines[x]; t = (x - begin) * per; p, r = hi + half - 0.5, lo - half + 0.5; p, r = (p, r) if p <= r else ((p + r) / 2,) * 2; rows.append((t, slope * r + zero, slope * p + zero)); drawn[int(round(p)):int(round(r)) + 1, x] = (0, 255, 0)
        groups.append((ms / 1000, per, np.array([w for w in rows if per <= w[0] <= SPAN])))
    im = pic["long"]; (x0, x10), (yu, y0) = ticks(im, xb, 1, 2), ticks(im, yb, 0, 2); per = 10 / (x10 - x0); lines, half = stretches(im, colour, 48, int(x0) + 1, int(x0 + LONG / per), int(yu) - 40, int(y0) + 60); mv = lambda y: upper * (y0 - y) / (y0 - yu); rows = []
    for x, (hi, lo) in lines.items(): p, r = hi + half - 0.5, lo - half + 0.5; p, r = (p, r) if p <= r else ((p + r) / 2,) * 2; rows.append(((x - x0) * per, mv(r), mv(p)))
    groups.append((10.0, per, np.array([w for w in rows if w[0] >= per]))); return groups


full = {n: 1 - arenz[n]["sur"] * (arenz[n]["wide"] / arenz[n]["cen"]) ** 2 for n in CELLS}
def step(t, T, L): return np.where(t > 0, T / (T - L) * (np.exp(-np.maximum(t, 0) / T) - np.exp(-np.maximum(t, 0) / L)), 0.0)
def volt(name, p, ms, t): T, L, K, g = p; u = full[name] * (step(t, T, L) - step(t - ms, T, L)); return g * np.where(u > 0, u / (1 + np.maximum(u, 0) / K), u)


def misses(name, p, groups):
    out = []
    for ms, per, r in groups:
        t = r[:, 0][:, None] + per * np.linspace(-0.5, 0.5, 9)[None, :]; v = volt(name, p, ms, t); gap = np.maximum(0, np.maximum(v.min(axis=1) - r[:, 2], r[:, 1] - v.max(axis=1))); out.append(float(np.sqrt(np.mean(gap ** 2))))
    return out


def fit(name, groups, ceiling):
    best = None
    def cost(q):
        T, L, K, g = np.exp(q[0]), np.exp(q[1]), np.exp(q[2]) if ceiling else 1e9, np.exp(q[-1])
        if not (0.02 < T < 100 and 0.001 < L < 3 and abs(T / L - 1) > 1e-3 and K > 1e-4): return 1e3
        return float(np.sqrt(np.mean(np.square(misses(name, (T, L, K, g), groups)))))
    for T in (0.3, 1, 3):
        for L in (0.01, 0.05, 0.2):
            for K in ((0.03, 0.3) if ceiling else (1,)):
                q = np.log([T, L, K, 20 * (1 + 0.5 / K)] if ceiling else [T, L, 30])
                for _ in range(2): r = minimize(cost, q, method="Nelder-Mead", options={"maxiter": 1200, "xatol": 1e-5, "fatol": 1e-7}); q = r.x
                if best is None or r.fun < best[0]: best = (r.fun, q)
    e = np.exp(best[1]); return best[0], (float(e[0]), float(e[1]), float(e[2]) if ceiling else 1e9, float(e[-1]))


out = {}
for name in CELLS:
    groups = readings(name); peak = float(max(groups[3][2][:, 2])); (m, p), (ml, pl) = fit(name, groups, True), fit(name, groups, False); fine = np.arange(0, 2, 0.001)
    out[name] = {"T": round(p[0], 5), "L": round(p[1], 5), "K": round(p[2], 6), "g": round(p[3], 3), "miss": round(m, 3), "misses": [round(x, 3) for x in misses(name, p, groups)], "peak160": round(peak, 2), "peaks": [round(float(max(g[2][:, 2])), 2) for g in groups], "modelPeaks": [round(float(volt(name, p, ms / 1000, fine).max()), 3) for ms in (*FLASHES, 10000)],
                 "readings": [len(g[2]) for g in groups], "fits": bool(m <= WITHIN * peak), "linear": {"T": round(pl[0], 5), "L": round(pl[1], 5), "g": round(pl[3], 3), "miss": round(ml, 3)}, "full": round(full[name], 5)}
if a.trace: Image.fromarray(drawn).save(a.trace)
json.dump({"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 199", "source": "J. R. Kohn, thesis, Columbia University 2021, 10.7916/d8-ajp7-w789, Figures 3.2A and 2.4B (also Kohn et al. 2021, Curr Biol 31:5249); the figures are not carried here",
           "what": "membrane voltage of T5's input cells under full-field dark flashes in saline: T, L (s), K and g (mV) of Arenz's chain with a ceiling; misses in mV by trace, 20, 40, 80, 160 ms and 10 s; linear: the same without the ceiling", "within": WITHIN, "cells": out,
           "sha256": {k: hashlib.sha256(v).hexdigest() for k, v in raw.items()}}, open(a.out, "w", newline="\n"), indent=1)
open(a.out, "a", newline="\n").write("\n"); print("[kohn2021TmFlash] wrote", {k: x["readings"] for k, x in out.items()}, "readings; no value printed")
