#!/usr/bin/env python3
# WebGLEngine/tools/ache2019FigS4aStim.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; the file it writes is pinned
# by the gate the Part 132 run adds)
#
# LINE B: written on branch claude/epic-cori-2hm1my; its "Part N of brain/FLY_RETINOTOPY_RF_WIP.md" is line B's Part N, now in brain/FLY_PVLP011_LINE_B_WIP.md (see there).
#
# THE STIMULUS OF ACHE ET AL. 2019's FIGURE S4A, AND WHAT PART 132's RULE KEEPS OF THE FLY (Part 132 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written).
# Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Information
# (mmc1.pdf), Figures S3D and S4A; CC BY 4.0.
#
# WHAT PART 132 FIXED: "The velocities are the ones both panels label. Only velocities present in both panels are used." and "If ... the two panels share fewer than three
# velocities, no fly number is kept, reading 2 is not made". Seen on the figure (by eye, before this tool was written): S4A labels its columns 100, 500, 1000 and 2000 deg/s;
# S3D labels NO velocity (its stimulus ramps are unlabelled shades of blue). So the panels share NONE, and this tool keeps NO fly number: no trace's peak is read.
#
# What it does measure is the stimulus, which the model needs and which is not a fly number:
#   the levels   column 1's stimulus trace is flat at two rows, under and over the theta axis' labels 0 and 90; the flat runs' centre rows are theta 0 and 90
#   the ramp     the trace's centre row, column by column, over the middle 70 percent of the stretch between the two flats, fitted by least squares; its intersections
#                with the two levels are the ramp's start and end columns
#   the time     column 1's 200 ms bar (the dark horizontal run under it, labelled "200 ms"); its length in pixels, end to end
#   the rate     90 deg over the ramp's duration; the label is 100 deg/s. If the rate is within 15 percent of 100, the label is the full angle's rate (Part 132's factor
#                1); within 15 percent of 200, the edge's (factor 2); else the tool stops. Columns 2 to 4 carry unlabelled bars of other lengths, so only column 1 is timed.
#   the sizes    every column's stimulus starts at the theta-0 row and ends at the theta-90 row (checked per column): the run is 0 to 90 degrees
# Anything ambiguous stops the tool with a message: nothing is guessed.
#
#   python3 -I tools/ache2019FigS4aStim.py --pdf <the supplement, mmc1.pdf> --out brain/ache2019FigS3dS4a.json
import argparse, hashlib, json, sys
import pdfplumber
from PIL import Image

def stop(msg): sys.exit("[ache2019FigS4aStim] STOPPED: " + msg)
def ink(c): return sum(c) < 200
def runs(flags, start=0, minlen=1):
    out, s = [], None
    for i, v in enumerate(list(flags) + [False]):
        if v and s is None: s = i
        if not v and s is not None:
            if i - s >= minlen: out.append((start + s, start + i - 1))
            s = None
    return out
def lsq(xs, ys):
    n = len(xs); mx = sum(xs) / n; my = sum(ys) / n
    b = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sum((x - mx) ** 2 for x in xs); a = my - b * mx
    return a, b, max(abs(a + b * x - y) for x, y in zip(xs, ys))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    pages = pdfplumber.open(a.pdf).pages
    if "Figure S3" not in (pages[3].extract_text() or "") or "edge velocities" not in (pages[3].extract_text() or ""): stop("page 4 does not carry Figure S3's caption with panel D")
    page = pages[4]; cap = page.extract_text() or ""
    if "Figure S4" not in cap or "constant edge velocity" not in cap or "LC11 x" not in cap: stop("PDF page 5 does not carry Figure S4's caption (constant edge velocity, LC11 x Kir controls)")
    if len(page.images) != 1: stop(f"{len(page.images)} images on page 5 (one expected)")
    st = page.images[0]["stream"]; W, H = int(st.attrs["Width"]), int(st.attrs["Height"])
    if "SMask" not in st.attrs: stop("the image carries no soft mask")
    sm = st.attrs["SMask"].resolve()
    im = Image.composite(Image.frombytes("RGB", (W, H), st.get_data()), Image.new("RGB", (W, H), (255, 255, 255)), Image.frombytes("L", (W, H), sm.get_data())); px = im.load()

    # the stimulus row: horizontal ink runs of 60 px or more between rows 1150 and 1420 (panel A's bottom row; panel B starts lower)
    rows = {}
    for y in range(1150, 1420):
        r = runs([ink(px[x, y]) for x in range(W)], 0, 60)
        if r: rows[y] = r
    # column 1 is left of x 950: its top flat (theta 90), bottom flat (theta 0) and the bar below them
    c1 = {y: [r for r in rs if r[1] < 950] for y, rs in rows.items()}; c1 = {y: rs for y, rs in c1.items() if rs}
    bands = runs([y in c1 for y in range(1150, 1420)], 1150)
    if len(bands) != 3: stop(f"column 1's stimulus row: {len(bands)} bands of long ink runs (3 expected: the 90 flat, the 0 flat, the 200 ms bar)")
    (t0, t1), (b0, b1), (s0, s1) = bands
    y90, y0 = (t0 + t1) / 2, (b0 + b1) / 2
    top_l = min(r[0] for y in range(t0, t1 + 1) for r in c1[y]); bot_r = max(r[1] for y in range(b0, b1 + 1) for r in c1[y])
    bar = [r for y in range(s0, s1 + 1) for r in c1[y]]
    if len({r for r in bar}) > 3: stop("column 1's 200 ms bar is not one run")
    bar_px = max(r[1] for r in bar) - min(r[0] for r in bar) + 1
    # the ramp between the bottom flat's right end and the top flat's left end: centre row of ink column by column, the middle 70 percent
    x_lo, x_hi = bot_r, top_l; span = x_hi - x_lo
    if span < 200: stop(f"column 1's ramp spans {span} px (too short to fit)")
    xs, ys = [], []
    for x in range(int(x_lo + 0.15 * span), int(x_hi - 0.15 * span)):
        ink_rows = [y for y in range(int(y90) - 5, int(y0) + 6) if ink(px[x, y])]
        r = runs([ink(px[x, y]) for y in range(int(y90) - 5, int(y0) + 6)], int(y90) - 5)
        if len(r) != 1: continue   # the "100 deg/s" label crosses some columns: those are dropped
        xs.append(x); ys.append((r[0][0] + r[0][1]) / 2)
    if len(xs) < 0.5 * 0.7 * span: stop(f"only {len(xs)} clean ramp columns")
    ia, ib, res = lsq(xs, ys)
    xs0, xs90 = (y0 - ia) / ib, (y90 - ia) / ib
    dur_ms = (xs90 - xs0) / bar_px * 200; rate = 90 / (dur_ms / 1000)
    if abs(rate - 100) <= 15: factor = 1
    elif abs(rate - 200) <= 30: factor = 2
    else: stop(f"column 1's measured rate {rate:.1f} deg/s is near neither 100 (the label, full angle) nor 200 (the label as an edge's rate)")
    # every column starts at the 0 row and ends at the 90 row
    cols = [(0, 950), (950, 1530), (1530, 2120), (2120, W)]
    short = {y: runs([ink(px[x, y]) for x in range(W)], 0, 20) for y in list(range(t0, t1 + 1)) + list(range(b0, b1 + 1))}   # columns 3 and 4 hold 0 for under 60 px
    for i, (l, r) in enumerate(cols):
        has0 = any(any(l <= q[0] and q[1] < r for q in short[y]) for y in range(b0, b1 + 1))
        has90 = any(any(l <= q[0] and q[1] < r for q in short[y]) for y in range(t0, t1 + 1))
        if not (has0 and has90): stop(f"column {i + 1}'s stimulus does not run from the theta-0 row to the theta-90 row")
    out = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 132",
           "citation": "Ache, Polsky, Alghailani, Parekh, Breads, Peek, Bock, von Reyn and Card 2019, Current Biology 29:1073-1081.e4, doi 10.1016/j.cub.2019.01.079, Supplemental Information (mmc1.pdf), Figures S3D and S4A; CC BY 4.0",
           "pdfSha256": sha,
           "velocities": {"S4A": [100, 500, 1000, 2000], "S3D": [], "shared": [], "how": "S4A's column labels, read by eye from the figure (a raster: no text layer); S3D carries no velocity label"},
           "flyNumbersKept": False,
           "why": "Part 132: 'Only velocities present in both panels are used' and 'If ... the two panels share fewer than three velocities, no fly number is kept, reading 2 is not made'. S3D labels none, so none is shared; no trace's peak is read.",
           "stimulus": {"thetaStartDeg": 0, "thetaEndDeg": 90, "factor": factor,
                        "factorMeaning": "theta(t) = theta_start + factor * v * t; factor 1: the label is the full angle's rate",
                        "column1": {"labelDegPerS": 100, "measuredDegPerS": round(rate, 2), "rampMs": round(dur_ms, 1), "barPx": bar_px, "barMs": 200, "rampStartCol": round(xs0, 2), "rampEndCol": round(xs90, 2),
                                    "row0": y0, "row90": y90, "fitColumns": len(xs), "fitMaxResidualPx": round(res, 3)},
                        "sizes": "every column's stimulus trace runs from the theta-0 row to the theta-90 row (checked); the holds before and after are not timed (columns 2-4 carry unlabelled bars)"}}
    open(a.out, "w").write(json.dumps(out, indent=1) + "\n")
    print(f"[ache2019FigS4aStim] wrote {a.out}: S4A labels 100/500/1000/2000 deg/s, S3D none -> shared none -> NO fly number kept (Part 132's rule)")
    print(f"[ache2019FigS4aStim] column 1: ramp {dur_ms:.1f} ms over 90 deg against the 200 ms bar ({bar_px} px) -> {rate:.1f} deg/s against the label 100 -> factor {factor}; fit over {len(xs)} columns, max residual {res:.2f} px")

if __name__ == "__main__": main()
