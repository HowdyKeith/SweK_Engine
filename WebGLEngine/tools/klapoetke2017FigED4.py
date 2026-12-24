#!/usr/bin/env python3
# WebGLEngine/tools/klapoetke2017FigED4.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads an image this tree does not carry; the gate of the round that uses it pins the file it writes)
#
# LPLC2'S OWN RESPONSE TO A DARK DISC THAT HAS JUST APPEARED, TAKEN OFF KLAPOETKE ET AL. 2017's EXTENDED DATA FIGURE 4, PANELS b, g AND h (brain/FLY_RETINOTOPY_RF_WIP.md, Part 140).
# Klapoetke, Nern, Peek, Rogers, Breads, Rubin, Reiser and Card 2017, "Ultra-selective looming detection from radial motion opponency", Nature 551:237-241, doi 10.1038/nature24626 (author
# manuscript PMC7457385). Legend: "Calcium transients during pre-expansion static disk display (circle) and during-expansion responses plotted as a function of disk diameter (population mean
# +- 95 % CI)"; "each neuron's response is normalized to its dark looming response (i, 5 to 60 degrees expansion)"; 10 neurons, 7 flies, discs centred on the cell's receptive field, dark
# (0 %) on a 50 % background, held 2 s before the expansion; edge speed 10 degrees/s; GCaMP6s in single axons.
# The image: the publisher's own full-size copy (2100 x 1918 JPEG; its sha256 goes in the file). The author manuscript's copy is the same figure at half the size.
#
# HOW IT IS READ (fixed before any model code; the figure had been looked at):
#   panel h's axes   the vertical black bar with five ticks on its left (100, 75, 50, 25, 0 %) and the horizontal one below it with nine ticks (0 to 80 degrees by 10); each tick's centre is
#                    the darkness-weighted mean of its pixels; straight-line fits, their largest residual reported.
#   static discs     the four black rings: connected black pixels round 5, 20, 40 and 60 degrees; the centre is the middle of the ring's outer extent, up-down and left-right, at half
#                    darkness; the left-right centre must be within 0.6 degrees of the size it stands for (the tool stops otherwise). A ring hides its own error bar, so the 95 % CI is
#                    known only to be shorter than the ring's outer radius (reported).
#   expanding discs  the dark blue line's height at the end of each expansion (the mean over its last 0.7 degrees); the 60 to 80 degree line cannot be told from its band, so its band's middle
#                    over the last 2 degrees is read instead and the file says so.
#   panel g          the black mean trace of the first three expansions: per column, the centre of the darkest run; the decay is a straight-line fit to log(height) from 80 % down to 20 % of
#                    the trace's peak; time from the 5 s bar, height from the 50 % bar. The bump at the 20 degree disc's appearance: its largest height before the expansion starts.
#   panel b          for each stimulus that is not an expanding disc or ring: the highest and the lowest of the ten cells' peaks. The rings overlap, so only the ends can be read: the topmost and
#                    the lowest black edge, each less one ring's outer radius (taken from the bright disc's highest cell, which stands alone).
# Anything ambiguous stops the tool: nothing is guessed.
#
#   python3 -I tools/klapoetke2017FigED4.py --image <41586_2017_Article_BFnature24626_Fig9_ESM.jpg> --out brain/klapoetke2017FigED4.json
import argparse, hashlib, json, sys
import numpy as np
from PIL import Image

SIZES, Y_TICKS, X_TICKS = [5, 20, 40, 60], [100, 75, 50, 25, 0], list(range(0, 90, 10))
def stop(m): sys.exit("[klapoetke2017FigED4] STOPPED: " + m)
def runs(mask):
    out, s = [], None
    for i, v in enumerate(list(mask) + [False]):
        if v and s is None: s = i
        if not v and s is not None: out.append((s, i - 1)); s = None
    return out
def fit(px, val):
    a, b = np.polyfit(np.asarray(px, float), np.asarray(val, float), 1); return float(a), float(b), float(np.max(np.abs(a * np.asarray(px, float) + b - np.asarray(val, float))))
def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--image", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.image, "rb").read(); im = Image.open(a.image).convert("RGB")
    if im.size != (2100, 1918): stop(f"the image is {im.size}, 2100 x 1918 expected")
    A = np.asarray(im, float); D = 1 - A.max(axis=2) / 255                                    # darkness by the brightest channel: 1 black, blue and grey well below
    black = D > 0.62
    # ---- panel h's axes: the longest black column and row of the figure's lower left
    y0, y1, x0, x1 = 1090, 1420, 60, 680
    sub = black[y0:y1, x0:x1]; colrun = [max([e - s + 1 for s, e in runs(sub[:, j])] or [0]) for j in range(sub.shape[1])]; ax = x0 + int(np.argmax(colrun))
    top, bot = max(runs(black[y0:y1, ax]), key=lambda r: r[1] - r[0]); top += y0; bot += y0
    rowrun = [max([e - s + 1 for s, e in runs(sub[i, :])] or [0]) for i in range(sub.shape[0])]; ay = y0 + int(np.argmax(rowrun))
    left, right = max(runs(black[ay, x0:x1]), key=lambda r: r[1] - r[0]); left += x0; right += x0
    if max(colrun) < 130 or max(rowrun) < 450: stop(f"axes not found ({max(colrun)}, {max(rowrun)})")
    # ticks: left of the y axis, below the x axis, a few pixels off the bar
    def ticks(prof, off, want, what):
        r = [g for g in runs(prof > 0.4)]
        c = [off + float(np.sum(np.arange(s, e + 1) * prof[s:e + 1]) / np.sum(prof[s:e + 1])) for s, e in r]
        if len(c) != want: stop(f"{len(c)} {what} ticks, {want} expected: {c}")
        return c
    ty = ticks(D[top - 6:ay + 1 - 6, ax - 6:ax - 3].mean(axis=1), top - 6, 5, "y"); tx = ticks(D[ay + 5:ay + 8, left - 6:right + 7].mean(axis=0), left - 6, 9, "x")
    ky, by, ry = fit(ty, Y_TICKS); kx, bx, rx = fit(tx, X_TICKS); pct = lambda y: ky * y + by; deg = lambda x: kx * x + bx
    # ---- the four rings
    static, ring = [], []
    for s in SIZES:
        cx, cy = (s - bx) / kx, (5 - by) / ky; w = 17; X0, Y0 = int(round(cx)) - w, int(round(cy)) - w; box = D[Y0:Y0 + 2 * w + 1, X0:X0 + 2 * w + 1].copy()
        rows, cols = box.max(axis=1), box.max(axis=0)                                          # the ring's outer extent: the darkest pixel met in each row and each column
        rr = max(runs(rows >= 0.5), key=lambda r: r[1] - r[0]); cc = max(runs(cols >= 0.5), key=lambda r: r[1] - r[0])
        if rr[0] == 0 or rr[1] == 2 * w or cc[0] == 0 or cc[1] == 2 * w: stop(f"the ring at {s} degrees touches its box")
        yt, yb = Y0 + rr[0] - (rows[rr[0]] - 0.5) / (rows[rr[0]] - rows[rr[0] - 1]), Y0 + rr[1] + (rows[rr[1]] - 0.5) / (rows[rr[1]] - rows[rr[1] + 1])
        xl, xr = X0 + cc[0] - (cols[cc[0]] - 0.5) / (cols[cc[0]] - cols[cc[0] - 1]), X0 + cc[1] + (cols[cc[1]] - 0.5) / (cols[cc[1]] - cols[cc[1] + 1])
        at = deg((xl + xr) / 2)
        if abs(at - s) > 0.6: stop(f"the ring at {s} degrees is centred on {at:.2f}")
        static.append(round(pct((yt + yb) / 2), 3)); ring.append({"at": round(at, 3), "radiusPct": round(abs(ky) * (yb - yt) / 2, 3), "tallLessWidePx": round((yb - yt) - (xr - xl), 3)})
    # ---- the dark blue line at each expansion's end
    R, G, B = A[..., 0], A[..., 1], A[..., 2]; blue = (R < 70) & (B > 120) & (B - R > 80); band = B - R > 40; ends, how = [], []
    for s in [20, 40, 60, 80]:
        hs = []
        for x in range(int(np.ceil((s - 0.7 - bx) / kx)), int(np.floor((s - bx) / kx)) + 1):
            c = np.nonzero(blue[top - 5:ay - 4, x])[0]
            if len(c): hs.append(pct(top - 5 + float(c.mean())))
        if len(hs) < 2:                                                                       # the last expansion's line lies inside its own thin band: the band's middle, and the file says so
            for x in range(int(np.ceil((s - 2 - bx) / kx)), int(np.floor((s - bx) / kx)) + 1):
                c = np.nonzero(band[top - 5:ay - 4, x])[0]
                if len(c): hs.append(pct(top - 5 + (float(c[0]) + float(c[-1])) / 2))
            how.append("band")
        else: how.append("line")
        if len(hs) < 2: stop(f"no blue at {s} degrees")
        ends.append(round(float(np.mean(hs)), 2))
    # ---- panel g: scale bars, then the black mean trace of the first three expansions
    gy0, gy1 = 840, 990; bars = black[gy0:gy1, 60:140]; v = max(((max([e - s + 1 for s, e in runs(bars[:, j])] or [0]), j) for j in range(bars.shape[1]))); h = max(((max([e - s + 1 for s, e in runs(bars[i, :])] or [0]), i) for i in range(bars.shape[0])))
    pxPct, pxSec = (v[0] - 1.0) / 50, (h[0] - 1.0) / 5
    if not (30 <= v[0] <= 45 and 30 <= h[0] <= 45): stop(f"panel g's scale bars read {v[0]} x {h[0]} px")
    traces, spans = [], [(140 + s, 140 + e + 1) for s, e in runs(black[gy0 + 20:gy1, 140:540].any(axis=0)) if e - s + 1 >= 90]
    if len(spans) != 3: stop(f"{len(spans)} black traces in panel g, 3 expected: {spans}")
    for name, (xa, xb) in zip(["5 to 20", "20 to 40", "40 to 60"], spans):
        ys = []
        for x in range(xa, xb):
            col = D[gy0 + 20:gy1, x]; m = col.max()
            if m < 0.62: ys.append(np.nan); continue
            r = max(runs(col > 0.62), key=lambda r: r[1] - r[0]); w = col[r[0]:r[1] + 1]; ys.append(gy0 + 20 + float(np.sum(np.arange(r[0], r[1] + 1) * w) / np.sum(w)))
        ys = np.array(ys); base = float(np.nanmedian(ys[:12])); hgt = (base - ys) / pxPct; k = int(np.nanargmax(hgt)); pk = float(hgt[k]); t = (np.arange(len(hgt)) - k) / pxSec
        sel = np.zeros(len(hgt), bool); j = k
        while j < len(hgt) and not (hgt[j] < 0.2 * pk): sel[j] = np.isfinite(hgt[j]) and hgt[j] <= 0.8 * pk; j += 1
        if sel.sum() < 6: stop(f"trace {name}: {int(sel.sum())} points between 80 and 20 % of its peak")
        s, c, res = fit(t[sel], np.log(hgt[sel])); traces.append({"expansion": name, "peakPct": round(pk, 2), "tauS": round(-1 / s, 3), "points": int(sel.sum()), "largestLogResidual": round(res, 3)})
        if name == "20 to 40":
            start = int(np.nonzero(hgt > 0.3 * pk)[0][0]); lag = int(round(2.35 * pxSec)); pre = hgt[max(0, start - lag):start - 2]; bump = {"largestPct": round(float(np.nanmax(pre)), 2), "medianPct": round(float(np.nanmedian(pre)), 2)}
    # ---- panel B: the highest and the lowest of the ten cells for each stimulus that is not an expanding dark disc
    bx0, by0, by1 = 1325, 105, 460; bsub = black[by0:by1, bx0:1375]; bax = bx0 + int(np.argmax([max([e - s + 1 for s, e in runs(bsub[:, j])] or [0]) for j in range(bsub.shape[1])]))
    bt = ticks(D[by0:440, bax - 7:bax - 4].mean(axis=1), by0, 5, "panel B y"); kb, bb, rb = fit(bt, Y_TICKS)
    def blob(xa, xb, ya, yb):                                                                  # top and bottom edge of the black in a window, at half darkness
        prof = D[ya:yb, xa:xb].max(axis=1); r = runs(prof >= 0.5)
        if not r or r[0][0] == 0 or r[-1][1] == yb - ya - 1: stop(f"panel B: a window at x {xa}..{xb} is empty or cut")
        t, b = r[0][0], r[-1][1]; return ya + t - (prof[t] - 0.5) / (prof[t] - prof[t - 1]), ya + b + (prof[b] - 0.5) / (prof[b] - prof[b + 1])
    t, b = blob(1480, 1510, int((40 - bb) / kb), int((29 - bb) / kb)); rad = (b - t) / 2           # the bright disc's highest cell stands alone: its ring gives the outer radius
    if not 4 < rad < 9: stop(f"panel B: a ring of radius {rad:.2f} px")
    cells = {}
    for name, xa, xb in [("b contracting dark disc", 1415, 1462), ("d contracting bright disc", 1525, 1572), ("e darkening disc", 1580, 1626), ("g contracting dark ring", 1686, 1740), ("i contracting bright ring", 1803, 1843)]:
        t, b = blob(xa, xb, int((15 - bb) / kb), int((-8 - bb) / kb)); cells[name] = {"highestPct": round(kb * (t + rad) + bb, 2), "lowestPct": round(kb * (b - rad) + bb, 2)}
    out = {"source": "Klapoetke et al. 2017, Nature 551:237-241, doi 10.1038/nature24626, Extended Data Figure 4, panels b, g and h", "image": "41586_2017_Article_BFnature24626_Fig9_ESM.jpg", "sha256": hashlib.sha256(raw).hexdigest(), "tool": "tools/klapoetke2017FigED4.py",
           "what": "LPLC2 single axons, GCaMP6s, dark discs centred on the cell's receptive field; per cent of the same cell's response to a dark disc growing from 5 to 60 degrees (edge 10 degrees/s)",
           "sizesDeg": SIZES, "staticPct": static, "rings": ring, "expansionEndPct": {"5 to 20": ends[0], "20 to 40": ends[1], "40 to 60": ends[2], "60 to 80": ends[3]}, "expansionEndReadFrom": how, "decay": traces, "bumpAt20": bump, "peakOfTenCells": cells,
           "eRead": {"yTicksPct": round(ry, 3), "panelBTicksPct": round(rb, 3), "panelBPctPerPixel": round(abs(kb), 3), "xTicksDeg": round(rx, 3), "pctPerPixel": round(abs(ky), 3), "gPctPerPixel": round(1 / pxPct, 2), "gSecondsPerPixel": round(1 / pxSec, 3)}}
    open(a.out, "w").write(json.dumps(out, indent=1) + "\n"); print(json.dumps(out, indent=1))
main()
