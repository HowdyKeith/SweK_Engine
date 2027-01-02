#!/usr/bin/env python3
# WebGLEngine/tools/klapoetke2017FigED3.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads an image this tree does not carry; the gate of the round that uses it pins the file it writes)
#
# LPLC2'S ANSWER TO A DISC GROWING AT DIFFERENT SPEEDS, TAKEN OFF KLAPOETKE ET AL. 2017's EXTENDED DATA FIGURE 3 (brain/FLY_RETINOTOPY_RF_WIP.md, Part 171): panel E, the mean response against the disc's diameter at
# 2.5, 5 and 10 degrees/s of edge speed; panel D, the mean peak at six speeds. E's lines are told by their colour and lie over each other (blue on green on purple): a stretch of 1.5 degrees or more with no colour of its
# own beside a sample is a sample marked hidden, and is interpolated. D's line runs from mean to mean: each straight piece is fitted away from its ends, and a mean is where its pieces end (their mean where two do).
#
#   python3 -I tools/klapoetke2017FigED3.py --image <41586_2017_Article_BFnature24626_Fig8_ESM.jpg> --out brain/klapoetke2017FigED3.json
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image

def stop(m): sys.exit("[klapoetke2017FigED3] STOPPED: " + m)
def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out
def ticks(dark, need, what, off):
    c = [off + (a + b) / 2 for a, b in runs(dark)]
    if len(c) != need: stop(f"{what}: {len(c)} ticks, {need} expected: {c}")
    return c
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--image", required=True); ap.add_argument("--out", required=True); ap.add_argument("--show", action="store_true"); a = ap.parse_args()
    raw = open(a.image, "rb").read(); sha = hashlib.sha256(raw).hexdigest(); A = np.asarray(Image.open(a.image).convert("RGB"), float)
    if sha != "12290b45adad122cf311b42205b7d439d37dbb1275707ad0dd497c8aed1a4238": stop(f"not the publisher's full-size copy ({sha})")
    dark = A.max(axis=2) < 110
    # panel E's axes: y ticks 100, 75, 50, 25, 0 left of the axis; x ticks 0 to 90 by 10 under it
    ey = ticks(dark[500:705, 1539:1543].all(axis=1), 5, "E's y axis", 500); ex = ticks(dark[718:721, 1538:2099].all(axis=0), 10, "E's x axis", 1538)
    ky, kx = np.polyfit(ey, [100, 75, 50, 25, 0], 1), np.polyfit(ex, np.arange(10) * 10, 1)
    if max(abs(np.polyval(ky, ey) - [100, 75, 50, 25, 0])) > 0.6 or max(abs(np.polyval(kx, ex) - np.arange(10) * 10)) > 0.3: stop(f"E's ticks are not evenly spaced: {ey} {ex}")
    legend = {"2.5": (467, 1545, 1595), "5": (467, 1765, 1815), "10": (467, 1968, 2016)}; ink = {k: np.median(A[y - 1:y + 2, x0:x1].reshape(-1, 3), axis=0) for k, (y, x0, x1) in legend.items()}
    diam = np.arange(10, 91, 5); curves = []; box = A[500:712, :]
    for k, c in ink.items():
        near = np.abs(box - c).max(axis=2) < 40; xs, ys = [], []
        for x in range(int(round(ex[0])) + 25, 2093):
            r = [q for q in runs(near[:, x]) if q[1] - q[0] >= 2]
            if len(r) == 1 and r[0][1] - r[0][0] <= 16: xs.append(np.polyval(kx, x)); ys.append(np.polyval(ky, 500 + (r[0][0] + r[0][1]) / 2))
        xs, ys = np.array(xs), np.array(ys); pct, hidden = [], []
        for d in diam:
            w = np.abs(xs - d) <= 0.75
            hidden.append(bool(w.sum() < 3)); pct.append(float(np.mean(ys[w])) if w.sum() >= 3 else float(np.interp(d, xs, ys)))
        curves.append({"edgeSpeed": float(k), "pct": [round(p, 1) for p in pct], "hidden": [int(d) for d, h in zip(diam, hidden) if h], "peakPct": round(float(ys.max()), 1), "peakDeg": round(float(xs[ys.argmax()]), 1), "columns": len(xs)})
    # panel D: y ticks as E's; x is a log axis with ends at 1 and 1000
    dy = ticks(dark[500:700, 1090:1094].all(axis=1), 5, "D's y axis", 500); big = [c for c in [(p + q) / 2 for p, q in runs(dark[720:724, 1090:1376].all(axis=0))]]
    if len(big) != 4: stop(f"D's x axis: {len(big)} long ticks: {big}")
    gy, gx = np.polyfit(dy, [100, 75, 50, 25, 0], 1), np.polyfit([b + 1090 for b in big], [0, 1, 2, 3], 1); speeds = [2.5, 5, 10, 50, 100, 200]; vx = [(np.log10(v) - gx[1]) / gx[0] for v in speeds]
    blue = np.abs(A - ink["2.5"]).max(axis=2) < 40; pieces = []
    for p, q in zip(vx, vx[1:]):
        px, py = [], []
        for x in range(int(np.ceil(p + 7)), int(np.floor(q - 7)) + 1):
            r = [z for z in runs(blue[500:692, x]) if z[1] - z[0] >= 3]
            if len(r) == 1: px.append(x); py.append(500 + (r[0][0] + r[0][1]) / 2)
        if len(px) < 6: stop(f"D's line between {p:.0f} and {q:.0f}: {len(px)} columns")
        f = np.polyfit(px, py, 1); off = float(np.max(np.abs(np.polyval(f, px) - py)))
        if off > 2.5: stop(f"D's line between {p:.0f} and {q:.0f} is not straight ({off:.1f} px)")
        pieces.append(f)
    peaks = []
    for i, x in enumerate(vx):
        e = [float(np.polyval(gy, np.polyval(f, x))) for f in ([pieces[i - 1]] if i else []) + ([pieces[i]] if i < len(pieces) else [])]
        if max(e) - min(e) > 5: stop(f"D's pieces do not meet at {speeds[i]}: {e}")
        peaks.append(round(sum(e) / len(e), 1))
    res = {"source": "Klapoetke et al. 2017, Nature 551:237-241, doi 10.1038/nature24626, Extended Data Figure 3, panels D and E", "image": "41586_2017_Article_BFnature24626_Fig8_ESM.jpg", "sha256": sha, "tool": "tools/klapoetke2017FigED3.py",
           "what": "LPLC2 axons, calcium imaging, mean response in per cent dF/F to a dark disc growing at a constant edge speed (degrees/s); E: against the disc's diameter; D: the mean peak at six speeds", "diameters": [int(d) for d in diam], "curves": curves,
           "peaks": [{"edgeSpeed": v, "pct": p} for v, p in zip(speeds, peaks)], "read": {"pctPerPixel": round(abs(float(ky[0])), 3), "degPerPixel": round(float(kx[0]), 3)}}
    open(a.out, "w").write(json.dumps(res, indent=1) + "\n")
    for c in curves: print(c)
    print(peaks, res["read"])
main()
