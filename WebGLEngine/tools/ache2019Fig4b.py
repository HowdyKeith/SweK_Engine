#!/usr/bin/env python3
# WebGLEngine/tools/ache2019Fig4b.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; brain/lplc2Population-selfcheck.mjs pins the file it writes)
#
# THE FLY'S GIANT FIBER PEAK TIMES, TAKEN OFF ACHE ET AL. 2019's FIGURE 4B BY ITS OWN VECTOR DRAWING (Part 57 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written).
# Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, "Neural Basis for Looming Size and Velocity Encoding in the Drosophila Giant Fiber Escape Pathway",
# Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, CC BY 4.0. The publisher's PDF draws Figure 4 (article page 1079, PDF page 8) as filled vector shapes: no raster image,
# and its tick labels are glyph outlines, not text. So:
#   the panel     from the panel letters B and C (text) and the text column's left edge
#   the axes      the panel's longest horizontal and vertical dark-grey (0.15) bars; their ticks are the short bars on them
#   the labels    glyph shapes (dark grey) beside each tick: the y ticks, top to bottom, carry 50, 0, -50, -100, -150, -200 (the four lowest with a minus bar to their left), the x ticks
#                 10, 20, ..., 80 with labels drawn under the 1st, 2nd, 4th and 8th (10, 20, 40, 80). Those label values were read from the figure as rendered; the tool CHECKS the minus bars
#                 and which ticks carry a label, and stops if either differs.
#   the controls  the BLACK (0, 0, 0) filled circles (curves of 20 or more points, about square, 2 to 3.5 pt across) inside the axes; there must be exactly four, one over each of the x ticks
#                 10, 20, 40 and 80. Their centres, through the least-squares y fit, are the peak times (ms from contact, as the figure's legend defines them).
#   cross-check   the black polyline's vertex nearest each circle, reported beside it.
#   e_read        the larger of 1 ms and the y fit's largest residual (ms), as Part 57 registered.
# Anything ambiguous stops the tool with a message: nothing is guessed. Prints what it wrote; the values are the input of Part 57's coupling, committed before it is computed.
#
#   python3 -I tools/ache2019Fig4b.py --pdf <the publisher's PDF> --out brain/ache2019Fig4b.json
import argparse, hashlib, json, sys
import pdfplumber

DARK, BLACK = (0.15, 0.15, 0.15), (0.0, 0.0, 0.0)
Y_LABELS = [50, 0, -50, -100, -150, -200]          # top to bottom
X_LABELLED = {1: 10, 2: 20, 4: 40, 8: 80}           # tick number (from the left, 1-based) -> its label
RVS = [10, 20, 40, 80]

def stop(msg): sys.exit("[ache2019Fig4b] STOPPED: " + msg)
def colour(o): return tuple(round(c, 2) for c in (o.get("non_stroking_color") or ()))
def lsq(xs, ys):
    n = len(xs); mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs); a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    return a, my - a * mx

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    pdf = pdfplumber.open(a.pdf); p = pdf.pages[7]
    words = p.extract_words()
    Bw = [w for w in words if w["text"] == "B" and w["top"] < 150]; Cw = [w for w in words if w["text"] == "C" and w["top"] < 260]
    if len(Bw) != 1 or len(Cw) != 1: stop("panel letters B and C not found once each on PDF page 8")
    col = min(w["x0"] for w in words if w["x0"] > Bw[0]["x0"] + 100 and Bw[0]["top"] - 5 < w["top"] < Cw[0]["top"])
    box = (Bw[0]["x0"], Bw[0]["top"], col - 1, Cw[0]["top"])
    inb = lambda o: o["x0"] >= box[0] - 1 and o["x1"] <= box[2] + 1 and o["top"] >= box[1] - 1 and o["bottom"] <= box[3] + 1
    rects = [o for o in p.rects if inb(o)]; curves = [o for o in p.curves if inb(o)]
    dark = [r for r in rects if colour(r) == DARK]
    hz = [r for r in dark if r["x1"] - r["x0"] > 50 and r["bottom"] - r["top"] < 1]; vt = [r for r in dark if r["bottom"] - r["top"] > 50 and r["x1"] - r["x0"] < 1]
    if len(hz) != 1 or len(vt) != 1: stop(f"the axes: {len(hz)} horizontal and {len(vt)} vertical long bars (one each expected)")
    X, Y = hz[0], vt[0]
    xt = sorted([r for r in dark if r is not X and abs(r["bottom"] - X["bottom"]) < 0.2 and r["x1"] - r["x0"] < 1 and 1 < r["bottom"] - r["top"] < 3], key=lambda r: r["x0"])
    yt = sorted([r for r in dark if r is not Y and abs(r["x0"] - Y["x0"]) < 0.2 and r["bottom"] - r["top"] < 1 and 1 < r["x1"] - r["x0"] < 3], key=lambda r: r["top"])
    if len(xt) != 8 or len(yt) != 6: stop(f"{len(xt)} x ticks and {len(yt)} y ticks (8 and 6 expected)")
    xc = [(r["x0"] + r["x1"]) / 2 for r in xt]; yc = [(r["top"] + r["bottom"]) / 2 for r in yt]
    # the y labels: a minus bar (a short dark bar left of the axis) on the four lowest ticks only, and a glyph shape beside every tick
    minus = [r for r in dark if r["x1"] < Y["x0"] - 5 and 1.2 < r["x1"] - r["x0"] < 2 and r["bottom"] - r["top"] < 0.8]
    withMinus = [i for i, c in enumerate(yc) if any(abs((m["top"] + m["bottom"]) / 2 - c) < 1.0 for m in minus)]
    if withMinus != [2, 3, 4, 5]: stop(f"minus bars beside y ticks {withMinus} (the four lowest, 2 to 5, expected for 50, 0, -50, -100, -150, -200)")
    glyphs = [c for c in curves if colour(c) == DARK]
    ylab = [i for i, c in enumerate(yc) if any(g["x1"] < Y["x0"] - 1 and g["x0"] > Y["x0"] - 22 and abs((g["top"] + g["bottom"]) / 2 - c) < 2.5 for g in glyphs)]
    if ylab != list(range(6)): stop(f"y tick labels found beside ticks {ylab} (all six expected)")
    xlab = [i + 1 for i, c in enumerate(xc) if any(g["top"] > X["bottom"] + 0.5 and g["top"] < X["bottom"] + 8 and abs((g["x0"] + g["x1"]) / 2 - c) < 4.5 for g in glyphs)]
    if xlab != sorted(X_LABELLED): stop(f"x tick labels under ticks {xlab} (1, 2, 4 and 8 expected for 10, 20, 40, 80)")
    ya, yb = lsq(yc, Y_LABELS); xa, xb = lsq(xc, [10 * (i + 1) for i in range(8)])
    yres = max(abs(ya * c + yb - v) for c, v in zip(yc, Y_LABELS)); xres = max(abs(xa * c + xb - 10 * (i + 1)) for i, c in enumerate(xc))
    inside = lambda o: o["x0"] > Y["x1"] - 2 and o["x1"] < X["x1"] + 3 and o["bottom"] < X["top"] + 1 and o["top"] > Y["top"] - 3
    marks = [c for c in curves if colour(c) == BLACK and len(c.get("pts") or []) >= 20 and 2 <= c["x1"] - c["x0"] <= 3.5 and abs((c["x1"] - c["x0"]) - (c["bottom"] - c["top"])) < 0.3 and inside(c)]
    if len(marks) != 4: stop(f"{len(marks)} black circles inside the axes (4 expected)")
    rows, line = [], [c for c in curves if colour(c) == BLACK and c["x1"] - c["x0"] > 50 and inside(c)]
    if len(line) != 1: stop(f"{len(line)} black polylines inside the axes (1 expected)")
    for rv in RVS:
        tick = xc[[k for k, v in X_LABELLED.items() if v == rv][0] - 1]
        m = [c for c in marks if abs((c["x0"] + c["x1"]) / 2 - tick) < 1.5]
        if len(m) != 1: stop(f"r/v {rv} ms: {len(m)} black circles over its tick")
        cx, cy = (m[0]["x0"] + m[0]["x1"]) / 2, (m[0]["top"] + m[0]["bottom"]) / 2
        vtx = min(((x, y) for x, y in line[0]["pts"]), key=lambda q: (q[0] - cx) ** 2 + (q[1] - cy) ** 2)   # pdfplumber 0.11's pts are (x, top), as its boxes are (checked against a circle's box)
        rows.append({"rv": rv / 1000, "tPeakMs": round(ya * cy + yb, 3), "rvRead": round(xa * cx + xb, 3), "polylineVertexMs": round(ya * vtx[1] + yb, 3), "circle": [round(cx, 3), round(cy, 3)]})
    eread = max(1.0, yres)
    doc = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 57",
           "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Figure 4B (LC11 x Kir controls, black); CC BY 4.0",
           "pdfSha256": sha, "page": 8, "series": "LC11 x Kir control (black): time of peak GF looming response, ms relative to the virtual contact (180 degrees), population-averaged",
           "frame": {"y_ms_per_pt": round(ya, 6), "y_fit_max_residual_ms": round(yres, 6), "x_ms_per_pt": round(xa, 6), "x_fit_max_residual_ms": round(xres, 6), "panel_box_pt": [round(v, 2) for v in box]},
           "eRead": round(eread, 6), "points": rows}
    with open(a.out, "w") as f: json.dump(doc, f, indent=1); f.write("\n")
    print("[ache2019Fig4b] wrote", a.out, "| 4 points, e_read", round(eread, 3), "ms")

if __name__ == "__main__": main()
