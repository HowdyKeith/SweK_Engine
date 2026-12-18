#!/usr/bin/env python3
# WebGLEngine/tools/ache2019FigS3bLineB.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; the file it writes is pinned
# by the gate the Part 122 run adds)
#
# LINE B: written on branch claude/epic-cori-2hm1my; its "Part N of brain/FLY_RETINOTOPY_RF_WIP.md" is line B's Part N, now in brain/FLY_PVLP011_LINE_B_WIP.md (see there).
#
# THE FLY'S GIANT FIBER PEAK DEPOLARISATION TO DISCS THAT POP ON, TAKEN OFF ACHE ET AL. 2019's FIGURE S3B (Part 122 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this
# was written: "read off the figure by Part 57's method (the axes' tick marks fitted, each marker's centre read, the reading's residual reported)").
# Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Information
# (mmc1.pdf), Figure S3B; CC BY 4.0.
#
# *** PART 57's TOOL READ A VECTOR DRAWING; THIS FIGURE IS A RASTER. *** The supplement draws page 4's figure as ONE RGB image (2640 x 1535, ICC-based) with a soft mask
# (DeviceGray). The RGB alone is not the figure -- the black series and the grey band are carried by the mask, and the RGB decoded without it shows them as white. So the
# picture read here is the RGB composited over white through the mask (PIL's Image.composite, integer arithmetic), which reproduces what a PDF viewer draws, with no renderer
# in the loop. Part 57's method is kept in every other respect:
#   the panel    the one long dark-grey (38..39) vertical bar in the middle third of the image's width: panel B's y axis
#   the y axis   the seven short bars to its right (MATLAB's inward ticks), top to bottom 6, 5, 4, 3, 2, 1, 0 mV; labels drawn beside 6, 4, 2 and 0 only -- CHECKED, and the
#                tool stops if a label is beside a tick that should carry none or missing beside one that should
#   the x axis   the long dark-grey horizontal bar under the panel; its fifteen upward ticks are the log axis's 5, 6, 7, 8, 9, 10, 20, ..., 90, 100 (the two tall ones the
#                decades 10 and 100 -- CHECKED); labels under 5, 10, 20, 30, 60 and 90 only -- CHECKED
#   the fits     y: least squares of mV on pixel row over the seven ticks; x: least squares of log10(size) on pixel column over the fifteen
#   the series   LC11 x Kir (the control: "intact GF input circuitry", the caption) pure black (0, 0, 0); LPLC2 x Kir pure blue (0, 113, 188); LC4 x Kir pure orange
#                (247, 147, 30). The figure has NO MARKERS: each series is a polyline whose vertices sit at the disc sizes of S3A. So each straight piece between two
#                adjacent sizes is fitted (row centre of the series' own pixels, column by column, over the piece's middle 70 percent, columns where the line is
#                visibly covered by another series dropped), and the vertex is read where the fits meet the size's tick column: the mean of the two adjoining
#                pieces' values, their disagreement reported.
#   e_read       per point: the largest of the y fit's residual (mV), the adjoining pieces' fit residuals (mV) and half the two pieces' disagreement at the vertex
# Anything ambiguous stops the tool with a message: nothing is guessed. Prints what it wrote; the values are Part 122's fly numbers, committed before any model run.
#
#   python3 -I tools/ache2019FigS3bLineB.py --pdf <the supplement, mmc1.pdf> --out brain/ache2019FigS3BLineB.json
import argparse, hashlib, json, math, sys
import pdfplumber
from PIL import Image

SIZES = [5, 10, 20, 30, 60, 90]
X_TICKS = [5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100]
X_LABELLED = {0, 5, 6, 7, 10, 13}                     # tick indices carrying a label: 5, 10, 20, 30, 60, 90
Y_TICKS = [6, 5, 4, 3, 2, 1, 0]                       # top to bottom
Y_LABELLED = {0, 2, 4, 6}                             # tick indices carrying a label: 6, 4, 2, 0
SERIES = {"control_LC11xKir": (0, 0, 0), "lplc2Silenced_LPLC2xKir": (0, 113, 188), "lc4Silenced_LC4xKir": (247, 147, 30)}

def stop(msg): sys.exit("[ache2019FigS3b] STOPPED: " + msg)
def dark(c): return 30 <= c[0] <= 70 and max(c) - min(c) <= 6          # the axes' and labels' grey, not the black series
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
    caption = page.extract_text() or ""
    if "Figure S3" not in caption or "LC11 x Kir" not in caption: stop("PDF page 4 does not carry Figure S3's caption naming LC11 x Kir as the intact circuit")
    if len(page.images) != 1: stop(f"{len(page.images)} images on page 4 (one expected)")
    st = page.images[0]["stream"]; W, H = int(st.attrs["Width"]), int(st.attrs["Height"])
    if "SMask" not in st.attrs: stop("the image carries no soft mask; the compositing this tool relies on does not apply")
    sm = st.attrs["SMask"].resolve()
    rgb = Image.frombytes("RGB", (W, H), st.get_data()); alpha = Image.frombytes("L", (W, H), sm.get_data())
    im = Image.composite(rgb, Image.new("RGB", (W, H), (255, 255, 255)), alpha); px = im.load()

    # panel B's y axis: long dark vertical bars in the top half, the one in the middle third
    bars = []
    for x in range(W):
        for r in runs([dark(px[x, y]) for y in range(H // 2)]):
            if r[1] - r[0] > 400: bars.append((x, r))
    mid = [b for b in bars if W / 3 < b[0] < 2 * W / 3]
    xs = sorted({b[0] for b in mid})
    if not xs or xs[-1] - xs[0] > 8 or len({b[1] for b in mid}) != 1: stop(f"panel B's y axis: {len(xs)} columns of long dark bars in the middle third, not one bar")
    yax_l, yax_r, (ytop, ybot) = xs[0], xs[-1], mid[0][1]
    # y ticks: inward (right of the axis)
    yt = runs([sum(dark(px[x, y]) for x in range(yax_r + 1, yax_r + 7)) >= 5 for y in range(ytop - 2, ybot + 3)], ytop - 2)
    if len(yt) != 7: stop(f"{len(yt)} y ticks right of the axis (7 expected)")
    yc = [(r[0] + r[1]) / 2 for r in yt]
    ylab = [i for i, c in enumerate(yc) if sum(dark(px[x, y]) for x in range(yax_l - 70, yax_l - 8) for y in range(int(c) - 6, int(c) + 7)) > 20]
    if set(ylab) != Y_LABELLED: stop(f"y labels beside ticks {ylab} ({sorted(Y_LABELLED)} expected)")
    # x axis: the long dark horizontal bar below the y axis's foot
    xrow = None
    for y in range(ybot, min(H, ybot + 80)):
        rr = [r for r in runs([dark(px[x, y]) for x in range(yax_r, W)], yax_r) if r[1] - r[0] > 500 and r[0] - yax_r < 80]   # panel B's: starting just right of its y axis
        if rr: xrow, (xl, xr) = y, rr[0]; break
    if xrow is None: stop("no x axis bar under the y axis")
    xt = runs([sum(dark(px[x, y]) for y in range(xrow - 6, xrow - 1)) >= 4 for x in range(xl - 2, xr + 3)], xl - 2)
    if len(xt) != 15: stop(f"{len(xt)} x ticks on the axis (15 expected: 5..10, 20..100)")
    xc = [(r[0] + r[1]) / 2 for r in xt]
    tall = [i for i, c in enumerate(xc) if sum(dark(px[int(c), y]) for y in range(xrow - 9, xrow - 7)) >= 2]   # the decades rise 9 px above the bar, the others 6
    if tall != [5, 14]: stop(f"tall x ticks at {tall} (the decades, indices 5 and 14, expected)")
    # the labels as glyph groups: columns under the axis holding label ink, joined across gaps under 14 px (a two-digit label's own gap), each group's centre
    # matched to its nearest tick (a two-digit label overhangs the neighbouring log ticks, so a per-tick window cannot tell whose ink it sees)
    inkcols = runs([any(dark(px[x, y]) for y in range(xrow + 15, xrow + 70)) for x in range(xl - 40, min(W, xr + 60))], xl - 40)
    groups = []
    for r in inkcols:
        if groups and r[0] - groups[-1][1] < 14: groups[-1] = (groups[-1][0], r[1])
        else: groups.append(r)
    xlab = sorted({min(range(len(xc)), key=lambda i: abs(xc[i] - (g[0] + g[1]) / 2)) for g in groups})
    far = [g for g in groups if min(abs(c - (g[0] + g[1]) / 2) for c in xc) > 6]
    if far: stop(f"x label groups centred more than 6 px from every tick: {far}")
    if set(xlab) != X_LABELLED: stop(f"x labels under ticks {xlab} ({sorted(X_LABELLED)} expected)")
    ya, yb, yres = lsq(yc, Y_TICKS)                                    # mV = ya * row + yb
    xa, xb, xres = lsq(xc, [math.log10(v) for v in X_TICKS])          # log10(size) = xa * col + xb
    col = {s: (math.log10(s) - xb) / xa for s in SIZES}
    for s in SIZES:
        if abs(col[s] - xc[X_TICKS.index(s)]) > 1.5: stop(f"size {s}: the fit puts it {col[s] - xc[X_TICKS.index(s)]:.2f} px off its own tick")

    others = {k: v for k, v in SERIES.items()}
    # THE LEGEND, MASKED: its text is drawn in the series' own colours, so a column through it holds the line AND glyphs. Legend rows are rows where a series
    # colour breaks into 8 or more separate runs across the panel (a line of text does; this polyline crosses a row at most four times); the mask is those rows' box, 3 px wider.
    lrows, lx = [], []
    for y in range(ytop - 40, xrow):
        for v in SERIES.values():
            rr = runs([px[x, y] == v for x in range(yax_r + 1, xr)], yax_r + 1)
            if len(rr) >= 8: lrows.append(y); lx += [rr[0][0], rr[-1][1]]
    if not lrows: stop("no legend found in the panel (three lines of text in the series' colours expected)")
    legend = (min(lx) - 3, min(lrows) - 3, max(lx) + 3, max(lrows) + 3)
    inleg = lambda x, y: legend[0] <= x <= legend[2] and legend[1] <= y <= legend[3]
    out = {}
    for name, rgbv in SERIES.items():
        pieces = []
        for s0, s1 in zip(SIZES, SIZES[1:]):
            c0, c1 = col[s0], col[s1]; lo, hi = int(c0 + 0.15 * (c1 - c0)), int(c1 - 0.15 * (c1 - c0))
            cols, cents, lens, dropped = [], [], [], 0
            for x in range(lo, hi + 1):
                rr = runs([px[x, y] == rgbv and not inleg(x, y) for y in range(ytop - 40, xrow)], ytop - 40)
                if len(rr) != 1: dropped += 1; continue
                r = rr[0]
                near = [px[x, y] for y in list(range(r[0] - 4, r[0])) + list(range(r[1] + 1, r[1] + 5))]
                if any(c == v for c in near for k, v in others.items() if k != name): dropped += 1; continue
                cols.append(x); cents.append((r[0] + r[1]) / 2); lens.append(r[1] - r[0] + 1)
            if lens:
                med = sorted(lens)[len(lens) // 2]
                keep = [i for i, l in enumerate(lens) if l >= 0.8 * med]; dropped += len(lens) - len(keep)
                cols = [cols[i] for i in keep]; cents = [cents[i] for i in keep]
            if len(cols) < 10:
                pieces.append({"from": s0, "to": s1, "covered": True, "lo": lo, "hi": hi, "c0": c0, "c1": c1}); continue
            a_, b_, r_ = lsq(cols, cents)
            w = [l * math.cos(math.atan(a_)) for l in [lens[i] for i in keep]] if lens else []
            pieces.append({"from": s0, "to": s1, "columns": len(cols), "dropped": dropped, "rowAt": {s0: a_ * c0 + b_, s1: a_ * c1 + b_}, "residualMv": abs(ya) * r_,
                           "widthPx": sorted(w)[len(w) // 2]})
        # A PIECE ANOTHER SERIES COVERS (added 2026-12-10 after the first run stopped on the control's 5-10 piece, where the blue line lies over the black and only
        # the black's far edge shows). The edge the cover does not touch is the line's own edge; its centre is that edge offset by half the line's width, the
        # width measured PERPENDICULAR on this series' clean pieces and turned vertical by the covered piece's own slope. The width's spread across the clean
        # pieces enters the residual. A piece is read this way only if its visible edge holds on at least 70 percent of its middle columns.
        clean = [p for p in pieces if not p.get("covered")]
        for p in [p for p in pieces if p.get("covered")]:
            if len(clean) < 2: stop(f"{name}: {len(clean)} clean pieces, too few to measure the line's width for the covered piece {p['from']}-{p['to']}")
            ws = [q["widthPx"] for q in clean]; wmed = sorted(ws)[len(ws) // 2]; wspread = (max(ws) - min(ws)) / 2
            edges, cover_above, cover_below = [], 0, 0
            for x in range(p["lo"], p["hi"] + 1):
                rr = runs([px[x, y] == rgbv and not inleg(x, y) for y in range(ytop - 40, xrow)], ytop - 40)
                if len(rr) != 1: continue
                r = rr[0]
                up = any(px[x, y] == v for y in range(r[0] - 5, r[0]) for k, v in others.items() if k != name)   # 5 rows: the cover's anti-aliased edge sits between
                dn = any(px[x, y] == v for y in range(r[1] + 1, r[1] + 6) for k, v in others.items() if k != name)
                if up and not dn: edges.append((x, r[1] + 0.5, +1)); cover_above += 1        # the bottom edge is the line's own
                elif dn and not up: edges.append((x, r[0] - 0.5, -1)); cover_below += 1      # the top edge is
            n_mid = p["hi"] - p["lo"] + 1
            if len(edges) < 0.7 * n_mid or (cover_above and cover_below): stop(f"{name}, the piece {p['from']}-{p['to']}: covered, and its far edge holds on {len(edges)} of {n_mid} columns (on one side only needed)")
            sign = edges[0][2]
            a_, b_, r_ = lsq([e[0] for e in edges], [e[1] for e in edges])
            half = wmed / (2 * math.cos(math.atan(a_)))
            cen = lambda c: a_ * c + b_ - sign * half
            p.update({"columns": len(edges), "dropped": n_mid - len(edges), "edgeRead": "bottom" if sign > 0 else "top", "widthPx": wmed,
                      "rowAt": {p["from"]: cen(p["c0"]), p["to"]: cen(p["c1"])}, "residualMv": abs(ya) * (r_ + wspread / (2 * math.cos(math.atan(a_))))})
            for k in ("covered", "lo", "hi", "c0", "c1"): p.pop(k)
        pts = []
        for s in SIZES:
            adj = [p for p in pieces if s in (p["from"], p["to"])]
            rows = [p["rowAt"][s] for p in adj]
            mv = [ya * r + yb for r in rows]
            v = sum(mv) / len(mv); half = (max(mv) - min(mv)) / 2
            e = max([yres, half] + [p["residualMv"] for p in adj])
            pts.append({"sizeDeg": s, "mV": round(v, 4), "eReadMv": round(e, 4), "piecesDisagreeMv": round(2 * half, 4), "fromPieces": len(adj),
                        "edgeRead": any("edgeRead" in p for p in adj)})
        out[name] = {"rgb": list(rgbv), "points": pts, "pieces": [{k: (round(v, 4) if isinstance(v, float) else v) for k, v in p.items() if k != "rowAt"} for p in pieces]}

    share = [{"sizeDeg": s, "mV": round(c["mV"] - l["mV"], 4), "eReadMv": round(c["eReadMv"] + l["eReadMv"], 4)}
             for s, c, l in zip(SIZES, out["control_LC11xKir"]["points"], out["lplc2Silenced_LPLC2xKir"]["points"])]
    doc = {
        "schema": 1,
        "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 122",
        "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Figure S3B (mmc1.pdf page 4); CC BY 4.0",
        "pdfSha256": sha, "page": 4,
        "picture": f"the page's one {W} x {H} RGB image composited over white through its DeviceGray soft mask (the RGB alone omits the black series)",
        "quantity": "Giant Fiber peak depolarisation (mV) to a dark disc appearing at once at each angular size, population mean of each genotype",
        "legendMaskPx": list(legend),
        "frame": {"yMvPerPx": round(ya, 6), "yFitMaxResidualMv": round(yres, 6), "xLog10PerPx": round(xa, 8), "xFitMaxResidualLog10": round(xres, 6),
                  "yAxisPx": [yax_l, yax_r, ytop, ybot], "xAxisRow": xrow, "sizeColumnsPx": {str(s): round(col[s], 2) for s in SIZES}},
        "series": out,
        "lplc2Share": {"definition": "control (LC11 x Kir) less LPLC2 silenced (LPLC2 x Kir) at each size, as Part 122 registered; eRead the sum of the two",
                       "points": share},
    }
    json.dump(doc, open(a.out, "w"), indent=1); open(a.out, "a").write("\n")
    print(f"[ache2019FigS3b] wrote {a.out}  (pdf sha256 {sha[:16]}..., y fit residual {yres:.4f} mV, x fit residual {xres:.5f} log10)")
    for name in SERIES:
        print("  " + name.ljust(26) + "  ".join(f"{p['sizeDeg']}:{p['mV']:.3f}+-{p['eReadMv']:.3f}" for p in out[name]["points"]))
    print("  lplc2Share".ljust(28) + "  ".join(f"{p['sizeDeg']}:{p['mV']:.3f}" for p in share))

if __name__ == "__main__":
    main()
