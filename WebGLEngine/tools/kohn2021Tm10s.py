#!/usr/bin/env python3
# WebGLEngine/tools/kohn2021Tm10s.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a figure this tree does not carry; brain/t5LetsGo-selfcheck.mjs pins the file it wrote)
#
# HOW FAST THE FOUR INPUT CELLS OF T5 LET GO OF A DARK FLASH OF 10 s (brain/FLY_RETINOTOPY_RF_WIP.md Part 197, registered before it was read).
# J. R. Kohn, thesis, Columbia University 2021, 10.7916/d8-ajp7-w789, Figure 2.4B (page 34 of the file): the dark lines (saline) of the OFF panels. The figure is not carried here; only the fitted numbers are written.
# The picture is `pdfimages -j -f 34 -l 34`'s. A line's pixels are told by their colour; a column's reading is their mean height. A(exp(-t/T) - exp(-t/L)) is fitted from 0.1 to 6 s by least squares: T and L over grids refined four times, A outright.
#
#   python3 -I tools/kohn2021Tm10s.py --image <im-000.jpg> --out brain/kohn2021Tm10s.json      (--trace <file.png> draws the readings over the figure, to look at)
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image

ap = argparse.ArgumentParser(); ap.add_argument("--image", required=True); ap.add_argument("--out", required=True); ap.add_argument("--trace"); a = ap.parse_args()
raw = open(a.image, "rb").read(); im = np.asarray(Image.open(a.image).convert("RGB")).astype(int)
if im.shape != (1567, 1905, 3): sys.exit(f"[kohn2021Tm10s] STOPPED: the figure is {im.shape}")

# each OFF panel: where its x ticks (0 and 10 s) and its y ticks (the upper one, then 0) are, what the upper one reads in mV, the line's colour
PANELS = {"Tm1": ((140, 1078, 530, 1084), (140, 834, 149, 1070), 20, (20, 20, 110)), "Tm2": ((1060, 1069, 1445, 1075), (1056, 820, 1065, 1060), 25, (178, 34, 34)),
          "Tm4": ((140, 1437, 530, 1443), (140, 1185, 149, 1425), 25, (139, 0, 139)), "Tm9": ((1060, 1437, 1445, 1443), (1058, 1185, 1067, 1425), 10, (139, 69, 19))}
FROM, TO, NEAR = 0.1, 6.0, 48


def ticks(box, axis):
    on = np.where((im[box[1]:box[3], box[0]:box[2]].sum(axis=2) < 200).sum(axis=1 - axis) >= 4)[0]; runs = np.split(on, np.where(np.diff(on) > 1)[0] + 1)
    if len(runs) != 2 or any(not 1 <= len(r) <= 6 for r in runs): sys.exit(f"[kohn2021Tm10s] STOPPED: tick marks {[len(r) for r in runs]} in {box}")
    return [float(np.mean(r)) + box[0 if axis == 1 else 1] for r in runs]


def fit(t, v):
    best = None; Ts, Ls = np.geomspace(0.2, 20, 60), np.geomspace(0.005, 1, 60)
    for _ in range(5):
        for T in Ts:
            for L in Ls:
                if L >= T: continue
                f = np.exp(-t / T) - np.exp(-t / L); A = float(f @ v / (f @ f)); e = float(np.sqrt(np.mean((A * f - v) ** 2)))
                if best is None or e < best[0]: best = (e, T, L, A)
        sT, sL = Ts[1] / Ts[0], Ls[1] / Ls[0]; Ts, Ls = best[1] * np.geomspace(1 / sT, sT, 21), best[2] * np.geomspace(1 / sL, sL, 21)
    return best


out, drawn = {}, np.asarray(Image.open(a.image).convert("RGB")).copy()
for name, (xb, yb, upper, colour) in PANELS.items():
    (x0, x10), (yu, y0) = ticks(xb, 1), ticks(yb, 0); t, v = [], []
    for x in range(int(np.ceil(x0)) + 1, int(x10)):
        col = im[int(yu) - 40:int(y0) + 60, x]; near = np.where(np.abs(col - np.array(colour)).sum(axis=1) < NEAR)[0]
        if len(near) == 0: continue
        y = float(np.mean(near)) + int(yu) - 40; t.append(10 * (x - x0) / (x10 - x0)); v.append(upper * (y0 - y) / (y0 - yu)); drawn[int(round(y)), x] = (0, 255, 0)
    t, v = np.array(t), np.array(v); use = (t >= FROM) & (t <= TO); columns = int(np.sum((np.arange(int(np.ceil(x0)) + 1, int(x10)) - x0) * 10 / (x10 - x0) <= TO))
    if use.sum() < 0.6 * columns: sys.exit(f"[kohn2021Tm10s] STOPPED: {name}: its line is found in {use.sum()} of {columns} columns")
    e, T, L, A = fit(t[use], v[use]); peak = float(v.max()); at = lambda s: float(np.mean(v[np.abs(t - s) < 0.1])) if np.any(np.abs(t - s) < 0.1) else None
    out[name] = {"T": round(T, 4), "L": round(L, 4), "A": round(A, 3), "rms": round(e, 3), "peak": round(peak, 2), "peakAt": round(float(t[v.argmax()]), 2), "after2s": None if at(2) is None else round(at(2) / peak, 3), "readings": int(use.sum()), "columns": columns}
if a.trace: Image.fromarray(drawn).save(a.trace)
json.dump({"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 197", "source": "J. R. Kohn, thesis, Columbia University 2021, 10.7916/d8-ajp7-w789, Figure 2.4B (also Kohn et al. 2021, Curr Biol 31:5249, Figure S2); the figure is not carried here",
           "what": "membrane voltage of T5's input cells during a 10 s full-field dark flash in saline, fitted with A(exp(-t/T) - exp(-t/L)) mV; seconds", "from": FROM, "to": TO, "cells": out, "sha256": hashlib.sha256(raw).hexdigest()}, open(a.out, "w", newline="\n"), indent=1)
open(a.out, "a", newline="\n").write("\n"); print("[kohn2021Tm10s] wrote", {k: [x["readings"], x["columns"]] for k, x in out.items()}, "readings of columns; no value printed")
