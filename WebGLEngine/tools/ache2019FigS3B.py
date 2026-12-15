#!/usr/bin/env python3
# WebGLEngine/tools/ache2019FigS3B.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; brain/lplc2Population-selfcheck.mjs pins the file it writes)
#
# THE FLY'S GIANT FIBER PEAK DEPOLARISATION ON DISCS THAT POP ON, TAKEN OFF ACHE ET AL. 2019's FIGURE S3B (Part 122 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written).
# Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, "Neural Basis for Looming Size and Velocity Encoding in the Drosophila Giant Fiber Escape Pathway",
# Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, CC BY 4.0; Supplemental Information (mmc1.pdf), Figure S3, panel B.
#
# Part 122 asks for Part 57's method: the axes' tick marks fitted, each point read, the reading's residual reported. The supplement differs from Figure 4B in two ways, so the method is
# carried over as follows (fixed before any value was taken off the figure; the figure itself had been looked at, and is described in the record):
#   the drawing   Figure S3 is ONE raster image on PDF page 4 (2640 x 1535 RGBA), not vector shapes; so pixels stand in for Part 57's PDF points. The image is taken out of the PDF
#                 with pypdf, unchanged; nothing is resampled.
#   the panel     panel B's y axis: the only long (>= 400 px) vertical dark-grey bar in the image's middle third; its x axis: the long horizontal dark-grey bar just below it,
#                 starting within 100 px to its right.
#   the ticks     the short dark-grey bars on each axis, each tick's centre the alpha-weighted mean of its pixels. The y ticks, top to bottom, are 6, 5, ..., 0 mV (labels beside
#                 6, 4, 2, 0 only; the tool CHECKS that). The x axis is logarithmic: 15 ticks at 5, 6, 7, 8, 9, 10, 20, 30, ..., 100 degrees, the two decade ticks (10, 100) longer
#                 than the rest, labels under 5, 10, 20, 30, 60 and 90 only; the tool CHECKS the count, the two long ticks and which ticks carry a label. Fits: least squares of
#                 mV on the y tick centres, of log10(degrees) on the x tick centres.
#   the points    S3B has NO markers: each series is a thick line (about 10 px) joining its means at the six disc sizes, over a translucent band. So "each marker's centre" is
#                 each line's VERTEX. For each series and each segment between two neighbouring sizes, the columns of the segment's middle 60 % (20 % kept off each end, off the
#                 joins) are read: the series' opaque pixels in the column must form exactly one run; its top (bottom) edge counts only where the 3 pixels beyond it are all
#                 translucent (alpha < 128: background or band), i.e. no other line lies against it. A straight line is fitted by least squares to each edge's points (at least 10).
#                 The segment's centreline is the mean of its two edge lines; where only one edge is clean (one line drawn over the other), it is that edge less half the line's
#                 vertical thickness, the series' perpendicular thickness (the median over its segments with both edges) times sqrt(1 + slope^2). A vertex is the mean of its two
#                 segments' centrelines at the size's x (the end sizes 5 and 90 have one segment); the two segments' difference there is reported.
#   e_read        the largest of: the y fit's largest residual, an edge fit's largest residual, and a vertex's difference between its two segments, all in mV.
#   series        control: LC11 x Kir (black line, (0, 0, 0)); LPLC2 silenced: LPLC2 x Kir (blue line, about (0, 113, 188)). LC4 x Kir (orange) is not read: Part 122 does not use it.
# Anything ambiguous stops the tool with a message: nothing is guessed. Prints what it wrote; the values are Part 122's fly numbers, committed before any model run.
#
#   python3 -I tools/ache2019FigS3B.py --pdf <the supplement, mmc1.pdf> --out brain/ache2019FigS3B.json
import argparse, hashlib, json, math, sys
import numpy as np
import pypdf

SIZES = [5, 10, 20, 30, 60, 90]
X_TICKS = [5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
X_LABELLED = [5, 10, 20, 30, 60, 90]
Y_TICKS = [6, 5, 4, 3, 2, 1, 0]                     # top to bottom
Y_LABELLED = [6, 4, 2, 0]
MARGIN, MIN_PTS, CLEAR = 0.2, 10, 3

def stop(msg): sys.exit("[ache2019FigS3B] STOPPED: " + msg)
def lsq(xs, ys):
    xs, ys = np.asarray(xs, float), np.asarray(ys, float)
    a, b = np.polyfit(xs, ys, 1); return float(a), float(b), float(np.max(np.abs(a * xs + b - ys)))
def groups(idx, gap=1):
    out = []
    for i in idx:
        if out and i - out[-1][-1] <= gap: out[-1].append(i)
        else: out.append([i])
    return out

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    rd = pypdf.PdfReader(a.pdf)
    if len(rd.pages) < 4: stop("the PDF has fewer than 4 pages")
    ims = list(rd.pages[3].images)
    if len(ims) != 1: stop(f"{len(ims)} images on PDF page 4 (one, Figure S3, expected)")
    img = ims[0].image
    if img.mode != "RGBA" or img.size != (2640, 1535): stop(f"the image is {img.mode} {img.size} (RGBA 2640 x 1535 expected)")
    im = np.asarray(img).astype(int); R, G, B, A = im[..., 0], im[..., 1], im[..., 2], im[..., 3]; H, W = A.shape
    grey = (A > 0) & (np.abs(R - 39) <= 6) & (np.abs(G - 39) <= 6) & (np.abs(B - 39) <= 6)
    dark = grey & (A >= 128)

    # the axes
    vcols = [x for x in range(W // 3, 2 * W // 3) if any(len(g) >= 400 for g in groups(list(np.nonzero(dark[:, x])[0])))]
    vg = groups(vcols)
    if len(vg) != 1: stop(f"{len(vg)} long vertical dark bars in the middle third (one, panel B's y axis, expected)")
    yx0, yx1 = vg[0][0], vg[0][-1]
    yrun = max(groups(list(np.nonzero(dark[:, yx0])[0])), key=len); ytop, ybot = yrun[0], yrun[-1]
    hrows = []
    for y in range(ybot + 1, ybot + 51):
        for g in groups(list(np.nonzero(dark[y])[0])):
            if len(g) >= 400 and yx1 < g[0] <= yx1 + 100: hrows.append((y, g[0], g[-1]))
    hg = groups([r[0] for r in hrows])
    if len(hg) != 1: stop(f"{len(hg)} long horizontal dark bars just below panel B's y axis (one expected)")
    xy0, xy1 = hg[0][0], hg[0][-1]; xx0 = min(r[1] for r in hrows); xx1 = max(r[2] for r in hrows)

    # the y ticks and their labels
    band = grey[:, yx1 + 2: yx1 + 21]                                       # one column off the axis: its anti-aliased edge runs its whole length
    yg = groups([y for y in range(ytop - 5, ybot + 6) if (band[y] & (A[y, yx1 + 2: yx1 + 21] >= 128)).any()])
    if len(yg) != len(Y_TICKS): stop(f"{len(yg)} y ticks ({len(Y_TICKS)} expected)")
    yc = []
    for g in yg:
        w = A[g[0]: g[-1] + 1, yx1 + 2: yx1 + 21] * band[g[0]: g[-1] + 1]
        yc.append(float((w.sum(axis=1) * np.arange(g[0], g[-1] + 1)).sum() / w.sum()))
    lab = groups([y for y in range(ytop - 30, ybot + 30) if dark[y, yx0 - 45: yx0 - 3].any()])
    ylab = [Y_TICKS[i] for i, c in enumerate(yc) if any(g[0] <= c <= g[-1] for g in lab)]
    if ylab != Y_LABELLED: stop(f"y labels beside ticks {ylab} ({Y_LABELLED} expected)")
    ya, yb, yres = lsq(yc, Y_TICKS)

    # the x ticks and their labels
    xband = grey[xy0 - 15: xy0 - 1, :]                                      # one row off the axis, as the y ticks
    xg = groups([x for x in range(xx0 - 3, xx1 + 4) if (xband[:, x] & (A[xy0 - 15: xy0 - 1, x] >= 128)).any()], gap=2)
    if len(xg) != len(X_TICKS): stop(f"{len(xg)} x ticks ({len(X_TICKS)} expected)")
    xc, xlen = [], []
    for g in xg:
        w = A[xy0 - 15: xy0 - 1, g[0]: g[-1] + 1] * xband[:, g[0]: g[-1] + 1]
        xc.append(float((w.sum(axis=0) * np.arange(g[0], g[-1] + 1)).sum() / w.sum()))
        xlen.append(int(xband[:, g[0]: g[-1] + 1].any(axis=1).sum()))
    longest = sorted(range(len(xlen)), key=lambda i: -xlen[i])[:2]
    if sorted(X_TICKS[i] for i in longest) != [10, 100] or min(xlen[i] for i in longest) <= max(xlen[i] for i in range(len(xlen)) if i not in longest) + 2:
        stop(f"the long x ticks are at {sorted(X_TICKS[i] for i in longest)} with lengths {xlen} (10 and 100, clearly longer, expected)")
    labs = groups([x for x in range(xx0 - 30, xx1 + 30) if dark[xy1 + 5: xy1 + 50, x].any()], gap=15)
    xlab = []
    for g in labs:
        mid = (g[0] + g[-1]) / 2; near = [i for i, c in enumerate(xc) if abs(c - mid) <= 8]
        if len(near) != 1: stop(f"an x label at {g[0]}..{g[-1]} has {len(near)} ticks within 8 px of its centre (one expected)")
        xlab.append(X_TICKS[near[0]])
    if xlab != X_LABELLED: stop(f"x labels under ticks {xlab} ({X_LABELLED} expected)")
    xa, xb, xres = lsq(xc, [math.log10(v) for v in X_TICKS])
    xpix = lambda deg: (math.log10(deg) - xb) / xa
    mv = lambda py: ya * py + yb

    # the legend: rows above its bottom are not searched in the columns it spans
    lt = (A >= 128) & (np.abs(R - 41) <= 25) & (np.abs(G - 171) <= 25) & (np.abs(B - 226) <= 25)
    ly, lx = np.nonzero(lt[ytop - 30: ybot, yx1: xx1 + 1])
    if len(ly) < 50: stop("the LPLC2 x Kir legend text (light blue) not found in panel B")
    leg = (int(lx.min()) + yx1 - 10, int(lx.max()) + yx1 + 10, int(ly.max()) + ytop - 30 + 6)

    cls = {"control": (A >= 128) & (R <= 30) & (G <= 30) & (B <= 30),
           "lplc2Silenced": (A >= 128) & (R <= 40) & (np.abs(G - 113) <= 30) & (np.abs(B - 188) <= 35)}
    clear = A < 128
    def segment(name, i):
        x0, x1 = xpix(SIZES[i]), xpix(SIZES[i + 1]); w = x1 - x0
        top, bot, runs = [], [], 0
        for x in range(int(math.ceil(x0 + MARGIN * w)), int(math.floor(x1 - MARGIN * w)) + 1):
            r0 = leg[2] if leg[0] <= x <= leg[1] else ytop - 20
            rg = [g for g in groups(list(np.nonzero(cls[name][r0: xy0, x])[0] + r0)) if len(g) >= 3]
            if len(rg) != 1: continue
            runs += 1; t, b = rg[0][0], rg[0][-1]
            if clear[t - CLEAR: t, x].all(): top.append((x, t - 0.5))
            if clear[b + 1: b + 1 + CLEAR, x].all(): bot.append((x, b + 0.5))
        fit = lambda pts: lsq([p[0] for p in pts], [p[1] for p in pts]) if len(pts) >= MIN_PTS else None
        return {"x0": x0, "x1": x1, "columns": runs, "top": fit(top), "bot": fit(bot), "nTop": len(top), "nBot": len(bot)}
    out = {}
    for name in cls:
        segs = [segment(name, i) for i in range(len(SIZES) - 1)]
        both = [s for s in segs if s["top"] and s["bot"]]
        if not both: stop(f"{name}: no segment with both edges clean (the line's thickness cannot be measured)")
        for s in both:
            m = (s["top"][0] + s["bot"][0]) / 2; xm = (s["x0"] + s["x1"]) / 2
            s["thick"] = ((s["bot"][0] * xm + s["bot"][1]) - (s["top"][0] * xm + s["top"][1])) / math.sqrt(1 + m * m)
        T = float(np.median([s["thick"] for s in both]))
        for s in segs:
            if s["top"] and s["bot"]: s["centre"] = ((s["top"][0] + s["bot"][0]) / 2, (s["top"][1] + s["bot"][1]) / 2); s["from"] = "both edges"
            elif s["bot"]: m = s["bot"][0]; s["centre"] = (m, s["bot"][1] - T / 2 * math.sqrt(1 + m * m)); s["from"] = "bottom edge"
            elif s["top"]: m = s["top"][0]; s["centre"] = (m, s["top"][1] + T / 2 * math.sqrt(1 + m * m)); s["from"] = "top edge"
            else: stop(f"{name}: the segment {SIZES[segs.index(s)]}-{SIZES[segs.index(s) + 1]} degrees has no clean edge with {MIN_PTS} points")
        pts = []
        for i, deg in enumerate(SIZES):
            xp = xpix(deg); at = [s["centre"][0] * xp + s["centre"][1] for s in (segs[i - 1] if i > 0 else None, segs[i] if i < len(segs) else None) if s]
            pts.append({"deg": deg, "mV": round(mv(sum(at) / len(at)), 4), "pixel": [round(xp, 2), round(sum(at) / len(at), 2)],
                        "segmentsDifferMv": round(abs(ya) * abs(at[0] - at[1]), 4) if len(at) == 2 else None})
        out[name] = {"thicknessPx": round(T, 3), "points": pts,
                     "segments": [{"from": f"{SIZES[i]}-{SIZES[i + 1]}", "columns": int(s["columns"]), "topPts": int(s["nTop"]), "bottomPts": int(s["nBot"]), "centreFrom": s["from"],
                                   "topFitMaxResidualMv": round(abs(ya) * s["top"][2], 4) if s["top"] else None,
                                   "bottomFitMaxResidualMv": round(abs(ya) * s["bot"][2], 4) if s["bot"] else None,
                                   "thicknessPx": round(s["thick"], 3) if "thick" in s else None} for i, s in enumerate(segs)]}
    worst = [yres] + [r for n in out.values() for s in n["segments"] for r in (s["topFitMaxResidualMv"], s["bottomFitMaxResidualMv"]) if r is not None] \
          + [p["segmentsDifferMv"] for n in out.values() for p in n["points"] if p["segmentsDifferMv"] is not None]
    eread = max(worst)
    rows = [{"deg": d, "controlMv": out["control"]["points"][i]["mV"], "lplc2SilencedMv": out["lplc2Silenced"]["points"][i]["mV"],
             "lplc2ShareMv": round(out["control"]["points"][i]["mV"] - out["lplc2Silenced"]["points"][i]["mV"], 4)} for i, d in enumerate(SIZES)]
    doc = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 122",
           "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Information Figure S3B; CC BY 4.0",
           "pdfSha256": sha, "page": 4, "image": {"name": ims[0].name, "size": list(img.size)},
           "series": {"control": "LC11 x Kir, N=6 (black): GF peak depolarisation, mV, to a disc popping on at each size, population mean",
                      "lplc2Silenced": "LPLC2 x Kir, N=5 (blue): the same", "lplc2Share": "control less LPLC2 silenced (Part 122's definition; derived, not read)"},
           "frame": {"y_mV_per_px": round(ya, 7), "y_fit_max_residual_mV": round(yres, 6), "x_log10deg_per_px": round(xa, 8), "x_fit_max_residual_log10": round(xres, 6),
                     "yAxisPx": [int(v) for v in (yx0, yx1, ytop, ybot)], "xAxisPx": [int(v) for v in (xx0, xx1, xy0, xy1)], "yTicksPx": [round(c, 3) for c in yc], "xTicksPx": [round(c, 3) for c in xc],
                     "legendBoxPx": [int(v) for v in leg], "middleFraction": 1 - 2 * MARGIN, "minEdgePoints": MIN_PTS, "clearPx": CLEAR},
           "eRead": round(eread, 4), "points": rows, "lines": out}
    with open(a.out, "w") as f: json.dump(doc, f, indent=1); f.write("\n")
    print("[ache2019FigS3B] wrote", a.out, "| 6 sizes x 2 series, e_read", round(eread, 4), "mV")

if __name__ == "__main__": main()
