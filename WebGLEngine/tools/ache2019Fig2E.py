#!/usr/bin/env python3
# WebGLEngine/tools/ache2019Fig2E.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; brain/lplc2Population-selfcheck.mjs pins the file it writes)
#
# THE FLY'S GIANT FIBER LOOMING PEAKS, CONTROL AND LPLC2-SILENCED, TAKEN OFF ACHE ET AL. 2019's FIGURE 2E BY ITS OWN VECTOR DRAWING (Part 138 of brain/FLY_RETINOTOPY_RF_WIP.md, registered
# before this was written; Part 57's method). Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, "Neural Basis for Looming Size and Velocity Encoding in the Drosophila
# Giant Fiber Escape Pathway", Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, CC BY 4.0. The publisher's PDF draws Figure 2 (article page 1076, PDF page 5) as vector paths: no raster
# image, and here the tick labels ARE text. The legend: "(E) Peak (non-transient) depolarization during looming with different r/v values (p < 0.005 for each comparison) ... mean +- SEM ... Colors
# are as in (D)"; panel D's key reads "LC11 x Kir, N=6" in black and "LPLC2 x Kir, N=5" in blue. So:
#   the panel     from the panel letters E and F (black text, the figure's second row) down to the next row of panel letters
#   the key       panel D's "LC11" (black) and "LPLC2" (blue) words, each found once in E's row left of E, with the two colours this tool reads the series by; it stops if either differs
#   the axes      the panel's longest vertical and horizontal dark-grey (0.149) strokes; the y ticks are the short strokes leaving the y axis (seven, 6 to 0 mV top to bottom, even spacing), the x
#                 ticks the short strokes on the x axis (eight: 10, 20, ..., 80 ms on a log scale), labelled under the 1st, 2nd, 4th and 8th
#   the labels    the text 6, 4, 2 and 0 beside y ticks 1, 3, 5 and 7 (from the top) and 10, 20, 40 and 80 under x ticks 1, 2, 4 and 8; checked, it stops if they differ
#   the series    one stroked polyline per colour (no markers are drawn); its four vertices, one over each labelled x tick, are the means; their heights through the least-squares y fit are the peaks
#   cross-check   each series' SEM bar at each r/v (a vertical stroke of its colour on the tick, with two caps): its centre against the vertex, and its half length as the SEM, both reported
#   e_read        the larger of the y fit's largest residual and the largest |bar centre - vertex|, in mV
# Anything ambiguous stops the tool with a message: nothing is guessed. Prints what it wrote; the values are the fly's numbers of Part 138, committed before any of its model code.
#
#   python3 -I tools/ache2019Fig2E.py --pdf <the publisher's PDF> --out brain/ache2019Fig2E.json
import argparse, hashlib, json, math, sys
import pdfplumber

DARK, BLACK, BLUE = (0.149, 0.149, 0.149), (0.0, 0.0, 0.0), (0.161, 0.671, 0.886)
Y_VALUES = [6, 5, 4, 3, 2, 1, 0]                     # mV, the seven y ticks top to bottom
Y_LABELLED = {0: "6", 2: "4", 4: "2", 6: "0"}         # tick index (from the top, 0-based) -> its label
X_LABELLED = {0: "10", 1: "20", 3: "40", 7: "80"}     # tick index (from the left, 0-based) -> its label
RVS = [10, 20, 40, 80]

def stop(msg): sys.exit("[ache2019Fig2E] STOPPED: " + msg)
def rnd(c): return tuple(round(x, 3) for x in (c or ()))
def lsq(xs, ys):
    n = len(xs); mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs); a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    return a, my - a * mx

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    pdf = pdfplumber.open(a.pdf); p = pdf.pages[4]
    words = p.extract_words(extra_attrs=["non_stroking_color"])
    black = [w for w in words if rnd(w["non_stroking_color"]) == BLACK]
    Ew = [w for w in black if w["text"] == "E" and w["x0"] > 200 and w["top"] < 230]
    if len(Ew) != 1: stop(f"panel letter E (black, right of 200 pt, above 230 pt) found {len(Ew)} times on PDF page 5 (once expected)")
    E = Ew[0]
    Fw = [w for w in black if w["text"] == "F" and abs(w["top"] - E["top"]) < 1 and w["x0"] > E["x0"] + 100]
    if len(Fw) != 1: stop(f"panel letter F in E's row found {len(Fw)} times (once expected)")
    below = [w["top"] for w in black if len(w["text"]) == 1 and w["text"] in "ABCDEFGHIJK" and w["top"] > E["top"] + 100]
    if not below: stop("no row of panel letters below E")
    box = (E["x0"], E["top"], Fw[0]["x0"] - 1, min(below))
    # the key, in panel D (E's row, left of E)
    key = lambda t: [w for w in words if w["text"] == t and w["x0"] < E["x0"] and E["top"] - 1 < w["top"] < E["top"] + 40]
    k11, k2 = key("LC11"), key("LPLC2")
    if len(k11) != 1 or len(k2) != 1: stop(f"panel D's key: LC11 found {len(k11)} times, LPLC2 {len(k2)} (once each expected)")
    if rnd(k11[0]["non_stroking_color"]) != BLACK or rnd(k2[0]["non_stroking_color"]) != BLUE: stop(f"panel D's key colours: LC11 {rnd(k11[0]['non_stroking_color'])}, LPLC2 {rnd(k2[0]['non_stroking_color'])} (black and blue expected)")
    inb = lambda o: o["x0"] >= box[0] - 1 and o["x1"] <= box[2] + 1 and o["top"] >= box[1] - 1 and o["bottom"] <= box[3] + 1
    lines = [o for o in p.lines if inb(o)]; curves = [o for o in p.curves if inb(o)]; bw = [w for w in words if inb(w)]
    if [o for o in p.images if inb(o)]: stop("a raster image inside panel E (vector paths expected)")
    dark = [o for o in lines if rnd(o.get("stroking_color")) == DARK]
    vt = [o for o in dark if o["bottom"] - o["top"] > 50 and o["x1"] - o["x0"] < 0.01]; hz = [o for o in dark if o["x1"] - o["x0"] > 50 and o["bottom"] - o["top"] < 0.01]
    if len(vt) != 1 or len(hz) != 1: stop(f"the axes: {len(vt)} vertical and {len(hz)} horizontal long strokes (one each expected)")
    Y, X = vt[0], hz[0]
    yt = sorted([o for o in dark if o is not Y and o["bottom"] - o["top"] < 0.01 and abs(o["x0"] - Y["x0"]) < 0.05 and 0.5 < o["x1"] - o["x0"] < 3], key=lambda o: o["top"])
    xt = sorted([o for o in dark if o is not X and o["x1"] - o["x0"] < 0.01 and abs(o["bottom"] - X["top"]) < 0.05 and 0.5 < o["bottom"] - o["top"] < 3], key=lambda o: o["x0"])
    if len(yt) != 7 or len(xt) != 8: stop(f"{len(yt)} y ticks and {len(xt)} x ticks (7 and 8 expected)")
    yc = [o["top"] for o in yt]; xc = [o["x0"] for o in xt]
    gaps = [yc[i + 1] - yc[i] for i in range(6)]
    if max(gaps) - min(gaps) > 0.05: stop(f"the y ticks are not evenly spaced (gaps {min(gaps):.3f} to {max(gaps):.3f} pt)")
    # the labels: text beside (y) and under (x) the labelled ticks, and none beside the others
    ylab = {}
    for w in bw:
        if w["x1"] < Y["x0"] and w["x0"] > Y["x0"] - 15 and w["text"].isdigit():
            c = (w["top"] + w["bottom"]) / 2; i = min(range(7), key=lambda j: abs(yc[j] - c))
            if abs(yc[i] - c) > 2.5: stop(f"y label {w['text']} is {abs(yc[i] - c):.2f} pt from its nearest tick")
            if i in ylab: stop(f"two y labels beside tick {i}")
            ylab[i] = w["text"]
    if ylab != Y_LABELLED: stop(f"y labels {ylab} ({Y_LABELLED} expected)")
    xlab = {}
    for w in bw:
        if w["top"] > X["top"] and w["top"] < X["top"] + 8 and w["text"].isdigit():
            c = (w["x0"] + w["x1"]) / 2; i = min(range(8), key=lambda j: abs(xc[j] - c))
            if abs(xc[i] - c) > 2.5: stop(f"x label {w['text']} is {abs(xc[i] - c):.2f} pt from its nearest tick")
            if i in xlab: stop(f"two x labels under tick {i}")
            xlab[i] = w["text"]
    if xlab != X_LABELLED: stop(f"x labels {xlab} ({X_LABELLED} expected)")
    # the x axis is a log scale: the eight ticks at ln(10..80) on one line
    ax, bx = lsq([math.log(10 * (i + 1)) for i in range(8)], xc)
    xres = max(abs(ax * math.log(10 * (i + 1)) + bx - xc[i]) for i in range(8))
    if xres > 0.05: stop(f"the x ticks are not a log scale of 10..80 ms (largest residual {xres:.3f} pt)")
    ay, by = lsq(yc, Y_VALUES)
    yres = max(abs(ay * yc[i] + by - Y_VALUES[i]) for i in range(7))
    mv = lambda y: ay * y + by
    tick = {rv: xc[i] for i, rv in zip([0, 1, 3, 7], RVS)}
    series, cross = {}, []
    for name, col in (("control", BLACK), ("lplc2Silenced", BLUE)):
        cs = [o for o in curves if rnd(o.get("stroking_color")) == col and not o.get("fill")]
        if len(cs) != 1: stop(f"{name}: {len(cs)} stroked polylines of its colour (one expected)")
        pts = cs[0]["pts"]
        if len(pts) != 4: stop(f"{name}: its polyline has {len(pts)} vertices (four expected)")
        if min(y for _, y in pts) < cs[0]["top"] - 0.01 or max(y for _, y in pts) > cs[0]["bottom"] + 0.01: stop(f"{name}: the polyline's vertices are not in its box's frame")
        vals = []
        for (x, y), rv in zip(pts, RVS):
            if abs(x - tick[rv]) > 0.05: stop(f"{name}: the vertex for r/v {rv} ms is {abs(x - tick[rv]):.3f} pt off its tick")
            bars = [o for o in lines if rnd(o.get("stroking_color")) == col and o["x1"] - o["x0"] < 0.01 and abs(o["x0"] - x) < 0.05]
            caps = [o for o in lines if rnd(o.get("stroking_color")) == col and o["bottom"] - o["top"] < 0.01 and o["x0"] < x < o["x1"]]
            if len(bars) != 1 or len(caps) != 2: stop(f"{name}, r/v {rv} ms: {len(bars)} SEM bars and {len(caps)} caps (one and two expected)")
            b = bars[0]
            if abs(min(c["top"] for c in caps) - b["top"]) > 0.05 or abs(max(c["top"] for c in caps) - b["bottom"]) > 0.05: stop(f"{name}, r/v {rv} ms: the caps are not at the bar's ends")
            centre = (mv(b["top"]) + mv(b["bottom"])) / 2; sem = abs(mv(b["top"]) - mv(b["bottom"])) / 2
            vals.append({"rv": rv / 1000, "mv": round(mv(y), 4), "semMv": round(sem, 4)}); cross.append(abs(centre - mv(y)))
        series[name] = vals
    eRead = max(yres, max(cross))
    points = [{"rv": c["rv"], "controlMv": c["mv"], "lplc2SilencedMv": s["mv"], "controlSemMv": c["semMv"], "lplc2SilencedSemMv": s["semMv"]} for c, s in zip(series["control"], series["lplc2Silenced"])]
    out = {
        "schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 138",
        "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Figure 2E; CC BY 4.0",
        "pdfSha256": sha, "page": 5,
        "series": {"control": "LC11 x Kir (black), N=6: peak (non-transient) depolarization during looming, mean", "lplc2Silenced": "LPLC2 x Kir (blue), N=5: the same"},
        "frame": {"yTicksPt": [round(v, 3) for v in yc], "mvPerPt": round(ay, 6), "mvAtZeroPt": round(by, 4), "yFitResidualMv": round(yres, 6), "xTicksPt": [round(v, 3) for v in xc], "xLogResidualPt": round(xres, 4)},
        "eRead": round(eRead, 6), "barCentreOffMv": round(max(cross), 6), "points": points,
    }
    json.dump(out, open(a.out, "w"), indent=1); open(a.out, "a").write("\n")
    print(f"[ache2019Fig2E] wrote {a.out}: sha256 {sha[:12]}..., e_read {eRead:.6f} mV (y fit {yres:.6f} mV, bar centres off by at most {max(cross):.6f} mV, x log residual {xres:.4f} pt)")
    for q in points: print(f"  r/v {q['rv'] * 1000:.0f} ms: control {q['controlMv']:.3f} (SEM {q['controlSemMv']:.3f}), LPLC2 silenced {q['lplc2SilencedMv']:.3f} (SEM {q['lplc2SilencedSemMv']:.3f}), share {q['controlMv'] - q['lplc2SilencedMv']:.3f} mV")

if __name__ == "__main__":
    main()
