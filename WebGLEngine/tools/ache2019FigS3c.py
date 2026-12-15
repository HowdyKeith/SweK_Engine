#!/usr/bin/env python3
# WebGLEngine/tools/ache2019FigS3c.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; the file it writes is pinned
# by the gate the Part 138 run adds)
#
# LINE B: written on branch claude/epic-cori-2hm1my; its "Part N of brain/FLY_RETINOTOPY_RF_WIP.md" is line B's Part N, now in brain/FLY_PVLP011_LINE_B_WIP.md (see there).
#
# THE FLY'S TONIC HYPERPOLARISATION TO A HELD DISC, WITH LPLC2 SILENCED, TAKEN OFF ACHE ET AL. 2019's FIGURE S3C (Part 138 of brain/FLY_RETINOTOPY_RF_WIP.md, registered
# before this was written: "the axes' ticks fitted and the labels checked against them, as S3B's tool; at each size's column the black error bar's two ends read: mean =
# their midpoint, SEM = half their distance; the black polyline's vertex reported against the midpoint as a check; the blue exponential fit not read").
# Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Information
# (mmc1.pdf), Figure S3C; CC BY 4.0.
#
# The picture is S3B's (tools/ache2019FigS3bLineB.py): page 4's one RGB image composited over white through its soft mask. Panel C, as found:
#   the y axis   the long dark-grey vertical bar in the image's right third; its eight inward ticks are, top to bottom, 0.1, 0, -0.1, ..., -0.6 mV, labels beside 0, -0.2,
#                -0.4 and -0.6 only -- CHECKED
#   the x axis   the long dark-grey bar under it (MATLAB's offset axes: it starts right of the y axis); fifteen upward ticks, the log axis's 5..10, 20..100, the decades 10
#                and 100 taller -- CHECKED; labels under 5, 10, 20, 30, 60, 90 only -- CHECKED
#   the fits     least squares, as S3B's
#   the bars     pure black (0, 0, 0). In the size's own pixel column (the fit's column, rounded) the run of ink (any pixel not near-white) holding the bar is found; its
#                ENDS are its first and last PURE BLACK rows (the blue fit crosses some bars and is ink but never an end -- if the run ends in blue the tool stops, since
#                the end would then be hidden). The bar is checked to be black in the columns either side too (a bar, not a line passing through).
#   the vertex   MATLAB draws the series' marker at the polyline's vertex, so the vertex is read as the marker's centre: the rows where the black is at least 4 px wider
#                than the bar, their mid-row. Reported as a check (vertexMinusMidMv), with how many marker rows the blue fit left visible. Not used for the mean.
#   e_read       per point: the y fit's residual plus one pixel's worth of mV at each end (the anti-aliased end row)
# Anything ambiguous stops the tool with a message: nothing is guessed. Prints what it wrote; the values are Part 138's fly numbers, committed before any model run.
#
#   python3 -I tools/ache2019FigS3c.py --pdf <the supplement, mmc1.pdf> --out brain/ache2019FigS3C.json
import argparse, hashlib, json, math, sys
import pdfplumber
from PIL import Image

SIZES = [5, 10, 20, 30, 60, 90]
X_TICKS = [5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
X_LABELLED = {0, 5, 6, 7, 10, 13}
Y_TICKS = [0.1, 0, -0.1, -0.2, -0.3, -0.4, -0.5, -0.6]
Y_LABELLED = {1, 3, 5, 7}
BLACK, BLUE = (0, 0, 0), (0, 114, 189)

def stop(msg): sys.exit("[ache2019FigS3c] STOPPED: " + msg)
def dark(c): return 30 <= c[0] <= 70 and max(c) - min(c) <= 6
def ink(c): return min(c) < 200
def bluish(c): return c[2] > 150 and c[0] < 60
def runs(flags, start=0):
    out, s = [], None
    for i, f in enumerate(flags):
        if f and s is None: s = i
        if not f and s is not None: out.append((start + s, start + i - 1)); s = None
    if s is not None: out.append((start + s, start + len(flags) - 1))
    return out
def lsq(xs, ys):
    n = len(xs); mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs); a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    b = my - a * mx
    return a, b, max(abs(a * x + b - y) for x, y in zip(xs, ys))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    page = pdfplumber.open(a.pdf).pages[3]
    caption = " ".join((page.extract_text() or "").split())
    if "Figure S3" not in caption or "tonic hyperpolarization during the static disk presentation" not in caption or "LPLC2 x Kir" not in caption:
        stop("PDF page 4 does not carry Figure S3's caption with panel C's 'tonic hyperpolarization during the static disk presentation' in LPLC2 x Kir flies")
    if len(page.images) != 1: stop(f"{len(page.images)} images on page 4 (one expected)")
    st = page.images[0]["stream"]; W, H = int(st.attrs["Width"]), int(st.attrs["Height"])
    if "SMask" not in st.attrs: stop("the image carries no soft mask")
    rgb = Image.frombytes("RGB", (W, H), st.get_data()); alpha = Image.frombytes("L", (W, H), st.attrs["SMask"].resolve().get_data())
    im = Image.composite(rgb, Image.new("RGB", (W, H), (255, 255, 255)), alpha); px = im.load()

    bars = []
    for x in range(2 * W // 3, W):
        for r in runs([dark(px[x, y]) for y in range(H // 2)]):
            if r[1] - r[0] > 300: bars.append((x, r))
    xs = sorted({b[0] for b in bars})
    if not xs or xs[-1] - xs[0] > 8 or len({b[1] for b in bars}) != 1: stop(f"panel C's y axis: {len(xs)} columns of long dark bars in the right third, not one bar")
    yax_l, yax_r, (ytop, ybot) = xs[0], xs[-1], bars[0][1]
    yt = runs([sum(dark(px[x, y]) for x in range(yax_r + 1, yax_r + 7)) >= 5 for y in range(ytop - 2, ybot + 3)], ytop - 2)
    if len(yt) != len(Y_TICKS): stop(f"{len(yt)} y ticks right of the axis ({len(Y_TICKS)} expected)")
    yc = [(r[0] + r[1]) / 2 for r in yt]
    ylab = [i for i, c in enumerate(yc) if sum(dark(px[x, y]) for x in range(max(0, yax_l - 90), yax_l - 8) for y in range(int(c) - 6, int(c) + 7)) > 20]
    if set(ylab) != Y_LABELLED: stop(f"y labels beside ticks {ylab} ({sorted(Y_LABELLED)} expected)")
    xrow = None
    for y in range(ybot, min(H, ybot + 80)):
        rr = [r for r in runs([dark(px[x, y]) for x in range(yax_r, W)], yax_r) if r[1] - r[0] > 400 and r[0] - yax_r < 80]
        if rr: xrow, (xl, xr) = y, rr[0]; break
    if xrow is None: stop("no x axis bar under the y axis")
    xt = runs([sum(dark(px[x, y]) for y in range(xrow - 6, xrow - 1)) >= 4 for x in range(xl - 2, min(W, xr + 3))], xl - 2)
    if len(xt) != 15: stop(f"{len(xt)} x ticks on the axis (15 expected: 5..10, 20..100)")
    xc = [(r[0] + r[1]) / 2 for r in xt]
    tall = [i for i, c in enumerate(xc) if sum(dark(px[min(W - 1, int(c)), y]) for y in range(xrow - 9, xrow - 7)) >= 2]
    if tall != [5, 14]: stop(f"tall x ticks at {tall} (the decades, indices 5 and 14, expected)")
    inkcols = runs([any(dark(px[x, y]) for y in range(xrow + 15, min(H, xrow + 54))) for x in range(xl - 40, W)], xl - 40)   # the tick labels only: this panel's "Disk size" title starts 54 px under the axis (measured), closer than S3B's
    groups = []
    for r in inkcols:
        if groups and r[0] - groups[-1][1] < 14: groups[-1] = (groups[-1][0], r[1])
        else: groups.append(r)
    # NOT S3B's 6 px: this panel's labels are drawn 3 to 15 px LEFT of their ticks (measured 2026-12-11 on the first run, which stopped here: the ticks' log spacing
    # is exact, 147 px a decade and 10-20 : 20-30 = 1.71 = log 2 / log 1.5, so the labels, not the ticks, are off). Each group must be within 20 px of its nearest tick
    # and nearer it than any other tick by 2 px or more -- unambiguous -- and the largest offset is written out.
    offs = []
    for g in groups:
        d = sorted(abs(c - (g[0] + g[1]) / 2) for c in xc)
        if d[0] > 20 or d[1] - d[0] < 2: stop(f"x label group {g}: nearest tick {d[0]:.1f} px, next {d[1]:.1f} px -- not unambiguous")
        offs.append(d[0])
    xlab = sorted({min(range(len(xc)), key=lambda i: abs(xc[i] - (g[0] + g[1]) / 2)) for g in groups})
    if set(xlab) != X_LABELLED: stop(f"x labels under ticks {xlab} ({sorted(X_LABELLED)} expected)")
    ya, yb, yres = lsq(yc, Y_TICKS)
    xa, xb, xres = lsq(xc, [math.log10(v) for v in X_TICKS])
    col = {s: (math.log10(s) - xb) / xa for s in SIZES}
    for s in SIZES:
        if abs(col[s] - xc[X_TICKS.index(s)]) > 1.5: stop(f"size {s}: the fit puts it {col[s] - xc[X_TICKS.index(s)]:.2f} px off its own tick")

    pts = []
    for s in SIZES:
        c = round(col[s]); y0, y1 = ytop - 60, xrow - 2
        best = None
        for r in runs([ink(px[c, y]) for y in range(y0, y1)], y0):
            blk = [y for y in range(r[0], r[1] + 1) if px[c, y] == BLACK]
            if blk and (best is None or len(blk) > len(best[1])): best = (r, blk)
        if best is None: stop(f"size {s}: no black in its column {c}")
        (r, blk) = best; top, bot = blk[0], blk[-1]
        if bluish(px[c, r[0]]) or bluish(px[c, r[1]]):
            # the run may end in blue only if the black ends inside it with white-or-blue beyond and no black past the blue: check the rows beyond the blue
            for end, step in ((r[0], -1), (r[1], +1)):
                if bluish(px[c, end]) and any(px[c, end + step * k] == BLACK for k in range(1, 30)): stop(f"size {s}: black continues past the blue at row {end}; the bar's end is hidden")
        side = [sum(px[x, y] == BLACK for y in range(top, bot + 1)) for x in (c - 1, c + 1)]
        if min(side) < 0.6 * (bot - top + 1) * (sum(px[c, y] == BLACK for y in range(top, bot + 1)) / (bot - top + 1)): stop(f"size {s}: the black in column {c} is not a bar (sides {side})")
        width = lambda y: len([x for x in range(c - 15, c + 16) if px[x, y] == BLACK and all(px[xx, y] == BLACK for xx in range(min(x, c), max(x, c) + 1))])
        ws = sorted(width(y) for y in range(top, bot + 1) if px[c, y] == BLACK)   # rows where the blue fit covers the column are not the bar's width (fixed after the first full run read 0 px at 60 and 90; mean and SEM unaffected)
        barw = ws[len(ws) // 4]
        mrows = [y for y in range(top, bot + 1) if width(y) >= barw + 4]
        mv = lambda y: ya * y + yb
        hi, lo = mv(top - 0.5), mv(bot + 0.5)
        mean, sem = (hi + lo) / 2, (hi - lo) / 2
        vtx = (mrows[0] + mrows[-1]) / 2 if mrows else None
        pts.append({"sizeDeg": s, "meanMv": round(mean, 4), "semMv": round(sem, 4), "barEndsMv": [round(hi, 4), round(lo, 4)], "eReadMv": round(yres + abs(ya), 4),
                    "column": c, "barWidthPx": barw, "markerRowsVisible": len(mrows), "vertexMinusMidMv": None if vtx is None else round(mv(vtx) - mean, 4)})
    doc = {
        "schema": 1,
        "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 138",
        "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Figure S3C (mmc1.pdf page 4); CC BY 4.0",
        "pdfSha256": sha, "page": 4,
        "picture": f"the page's one {W} x {H} RGB image composited over white through its DeviceGray soft mask",
        "quantity": "Giant Fiber mean potential (mV) during a held dark disc at each angular size, LPLC2 x Kir, N = 5; mean and SEM read from the error bar's ends",
        "frame": {"yMvPerPx": round(ya, 7), "yFitMaxResidualMv": round(yres, 6), "xLog10PerPx": round(xa, 8), "xFitMaxResidualLog10": round(xres, 6),
                  "yAxisPx": [yax_l, yax_r, ytop, ybot], "xAxisRow": xrow, "xLabelLargestOffsetPx": round(max(offs), 1), "sizeColumnsPx": {str(s): round(col[s], 2) for s in SIZES}},
        "points": pts,
    }
    json.dump(doc, open(a.out, "w"), indent=1); open(a.out, "a").write("\n")
    print(f"[ache2019FigS3c] wrote {a.out}  (pdf sha256 {sha[:16]}..., y fit residual {yres:.5f} mV, x fit residual {xres:.5f} log10, {abs(ya):.5f} mV/px)")
    for p in pts: print(f"  {p['sizeDeg']:>2} deg: mean {p['meanMv']:+.4f} mV, SEM {p['semMv']:.4f}, vertex-mid {p['vertexMinusMidMv']}, marker rows {p['markerRowsVisible']}, bar {p['barWidthPx']} px")

if __name__ == "__main__":
    main()
