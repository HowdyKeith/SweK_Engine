#!/usr/bin/env python3
# WebGLEngine/tools/klapoetke2017FigED4g.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads an image this tree does not carry; the gate of the round that uses it pins the file it writes)
#
# LPLC2'S WHOLE ANSWERS TO FOUR PARTIAL GROWTHS, TAKEN OFF KLAPOETKE ET AL. 2017's EXTENDED DATA FIGURE 4, PANEL g (brain/FLY_RETINOTOPY_RF_WIP.md, Part 155). The figure, its copy and its units are
# tools/klapoetke2017FigED4.py's; that tool read each trace's peak and decay, this one reads the traces.
#
# HOW IT IS READ (fixed before any model code; the figure had been looked at):
#   scale     that tool's: the 50 % bar and the 5 s bar left of the traces.
#   traces    the four black mean traces: per column the darkness-weighted centre of the longest run darker than 0.62, that tool's rule. The zero is the median of the columns before the grey bar.
#   time      the grey bar behind each trace marks the motion. Its left and right edges are where the grey crosses half its depth, read above the traces and interpolated between pixels; t = 0 is
#             the left edge. Its width must be the motion's length (diameter 20 degrees/s) to within 0.25 s (two pixels) or the tool stops.
#   samples   every 0.25 s from 0 to 6 s, interpolated between columns.
#
#   python3 -I tools/klapoetke2017FigED4g.py --image <41586_2017_Article_BFnature24626_Fig9_ESM.jpg> --out brain/klapoetke2017FigED4g.json
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image

NAMES, LENGTHS, STEP, UPTO = ["5 to 20", "20 to 40", "40 to 60", "60 to 80"], [0.75, 1.0, 1.0, 1.0], 0.25, 6.0
def stop(m): sys.exit("[klapoetke2017FigED4g] STOPPED: " + m)
def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--image", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.image, "rb").read(); sha = hashlib.sha256(raw).hexdigest(); im = Image.open(a.image).convert("RGB")
    if sha != "d8e513ec3e524420157233205d67099f592792fada06bb208ddc9b4bd7d3abf9": stop(f"not the publisher's full-size copy ({sha})")
    A = np.asarray(im, float); D = 1 - A.max(axis=2) / 255; black = D > 0.62; y0, y1 = 840, 990
    bars = black[y0:y1, 60:140]; v = max(max([e - s + 1 for s, e in runs(bars[:, j])] or [0]) for j in range(bars.shape[1])); h = max(max([e - s + 1 for s, e in runs(bars[i, :])] or [0]) for i in range(bars.shape[0]))
    if not (30 <= v <= 45 and 30 <= h <= 45): stop(f"the scale bars read {v} x {h} px")
    pct, sec = (v - 1.0) / 50, (h - 1.0) / 5
    spans = [(140 + s, 140 + e + 1) for s, e in runs(black[y0 + 20:y1, 140:680].any(axis=0)) if e - s + 1 >= 90]
    if len(spans) != 4: stop(f"{len(spans)} black traces, 4 expected: {spans}")
    grey = D[848:866, :].mean(axis=0); times = np.arange(0, UPTO + STEP / 2, STEP); out = []
    for name, length, (xa, xb) in zip(NAMES, LENGTHS, spans):
        inside = [r for r in runs(grey[xa:xb] > 0.5 * grey[xa:xb].max()) if r[1] - r[0] >= 4]
        if len(inside) != 1: stop(f"{name}: {len(inside)} grey bars")
        half = 0.5 * float(np.median(grey[xa + inside[0][0] + 2:xa + inside[0][1] - 1])); i, j = xa + inside[0][0], xa + inside[0][1]
        left = i - (grey[i] - half) / (grey[i] - grey[i - 1]); right = j + (grey[j] - half) / (grey[j] - grey[j + 1])
        # a pixel's centre is its index, so the ink of pixels i..j runs from left to right as interpolated
        width = (right - left) / sec
        if abs(width - length) > 0.25: stop(f"{name}: the grey bar is {width:.2f} s, the motion {length} s")
        ys = np.full(xb - xa, np.nan)
        for x in range(xa, xb):
            col = D[y0 + 20:y1, x]; rr = runs(col > 0.62)
            if not rr: continue
            r = max(rr, key=lambda q: q[1] - q[0]); w = col[r[0]:r[1] + 1]; ys[x - xa] = y0 + 20 + float(np.sum(np.arange(r[0], r[1] + 1) * w) / np.sum(w))
        t = (np.arange(xa, xb) - left) / sec; ok = np.isfinite(ys); base = float(np.median(ys[ok & (t < -0.2)])); height = (base - ys) / pct
        if t[-1] < UPTO: stop(f"{name}: the trace ends {t[-1]:.2f} s after the motion starts")
        if (~ok).sum() > 3: stop(f"{name}: {(~ok).sum()} columns with no black")
        k = int(np.nanargmax(height))
        out.append({"growth": name, "pct": [round(float(q), 2) for q in np.interp(times, t[ok], height[ok])], "peakPct": round(float(height[k]), 2), "peakS": round(float(t[k]), 2), "barS": round(width, 2),
                    "beforeSdPct": round(float(np.std(height[ok & (t < -0.2)])), 2)})
    res = {"source": "Klapoetke et al. 2017, Nature 551:237-241, doi 10.1038/nature24626, Extended Data Figure 4, panel g (the mean traces)", "image": "41586_2017_Article_BFnature24626_Fig9_ESM.jpg", "sha256": sha, "tool": "tools/klapoetke2017FigED4g.py",
           "what": "LPLC2 single axons, GCaMP6s, mean of 10 cells; per cent of the same cell's response to a dark disc growing from 5 to 60 degrees; t = 0 when the disc starts to grow", "tS": [round(float(q), 2) for q in times], "growths": out,
           "read": {"pctPerPixel": round(1 / pct, 3), "secondsPerPixel": round(1 / sec, 3)}}
    open(a.out, "w").write(json.dumps(res, indent=1) + "\n")
    for g in out: print(g["growth"], "peak", g["peakPct"], "at", g["peakS"], "bar", g["barS"], "sd before", g["beforeSdPct"], "|", g["pct"])
main()
