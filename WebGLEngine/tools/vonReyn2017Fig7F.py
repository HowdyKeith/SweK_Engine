#!/usr/bin/env python3
# WebGLEngine/tools/vonReyn2017Fig7F.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; brain/lplc2Population-selfcheck.mjs pins the file it writes)
#
# LC4'S CONTRIBUTION TO THE GIANT FIBER AS A SIGMOID OF ANGULAR VELOCITY, READ OFF VON REYN ET AL. 2017's FIGURE 7F BY ITS OWN VECTOR DRAWING (Part 96 of brain/FLY_RETINOTOPY_RF_WIP.md,
# registered before this was written). von Reyn, Nern, Williamson, Breads, Wu, Namiki and Card 2017, "Feature integration drives probabilistic behavior in the Drosophila escape response",
# Neuron 94:1190-1204, doi 10.1016/j.neuron.2017.05.036 (copyright 2017 Elsevier Inc.; not open access; read from Keith's copy, given by path from outside this repository). Its equation 7
# (STAR Methods): Vm = C11 + C12 / (1 + e^(C14 (dtheta/dt(t - d2) - C13))); the constants are in its Table S1, in the supplement, which was not supplied. Figure 7F (article page 1198, PDF page 10)
# draws the fitted sigmoid as a black line over the LC4 component's traces, as filled vector shapes. So:
#   the panel    the axis pairs (a long dark horizontal bar and a long dark vertical bar meeting at a corner); panel F is the ONE pair with four x ticks a decade apart and five y ticks
#   the axes     x logarithmic: the ticks, left to right, are 10, 100, 1,000 and 10,000 degrees/s; y: the ticks, top to bottom, are 3, 2, 1, 0 and -1 mV. The tool CHECKS a minus bar beside the
#                lowest y tick only, and a label shape under each x tick, and stops if either differs. Those values were read from the figure as rendered.
#   the curve    the black (0.07 grey) filled shapes of at least 20 points inside the axes, and the black rectangle of the curve's flat top; its centre line is the middle of their extent in
#                each 0.5 pt column. The coloured traces (the data) are left out.
#   the fit      equation 7 in LINEAR angular velocity, by least squares over the centre line's points (C11 and C12 exact for each C13 and C14 on a grid, the grid refined three times).
# Anything ambiguous stops the tool with a message: nothing is guessed. It commits only numbers read off the figure: the four constants, the fit's residuals, the axes' calibration and 21 check points.
#
#   python3 -I tools/vonReyn2017Fig7F.py --pdf <the publisher's PDF> --out brain/vonReyn2017Fig7F.json
import argparse, hashlib, json, math, sys
import pdfplumber

DARK = 0.07
X_DECADES = [1, 2, 3, 4]               # log10 of the x ticks, left to right
Y_VALUES = [3, 2, 1, 0, -1]            # the y ticks, top to bottom

def stop(msg): sys.exit("[vonReyn2017Fig7F] STOPPED: " + msg)
def grey(o, key="non_stroking_color"):
    c = o.get(key)
    if c is None: return None
    if isinstance(c, (int, float)): return round(float(c), 2)
    c = tuple(round(v, 2) for v in c)
    return c[0] if len(c) == 3 and c[0] == c[1] == c[2] else (c[0] if len(c) == 1 else None)
def lsq(xs, ys):
    n = len(xs); mx, my = sum(xs) / n, sum(ys) / n
    sxx = sum((x - mx) ** 2 for x in xs); a = sum((x - mx) * (y - my) for x, y in zip(xs, ys)) / sxx
    return a, my - a * mx

def sig(v, c13, c14):
    z = c14 * (v - c13)
    return 0.0 if z > 700 else 1.0 / (1.0 + math.exp(z))
def fit_given(pts, c13, c14):   # C11, C12 by linear least squares; returns (sse, c11, c12)
    s = [sig(v, c13, c14) for v, _ in pts]; ys = [y for _, y in pts]
    a, b = lsq(s, ys) if max(s) - min(s) > 1e-9 else (0.0, sum(ys) / len(ys))
    sse = sum((b + a * si - y) ** 2 for si, y in zip(s, ys))
    return sse, b, a
def fit_sigmoid(pts):
    best = None
    c13s = [10 ** (1 + 3 * i / 120) for i in range(121)]; c14s = [-10 ** (-4 + 3 * j / 120) for j in range(121)]
    for c13 in c13s:
        for c14 in c14s:
            r = fit_given(pts, c13, c14)
            if best is None or r[0] < best[0]: best = (r[0], c13, c14, r[1], r[2])
    for step in (0.02, 0.004, 0.0008):
        _, c13b, c14b, _, _ = best
        for i in range(-25, 26):
            for j in range(-25, 26):
                c13 = c13b * 10 ** (i * step); c14 = c14b * 10 ** (j * step); r = fit_given(pts, c13, c14)
                if r[0] < best[0]: best = (r[0], c13, c14, r[1], r[2])
    return best

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    raw = open(a.pdf, "rb").read(); sha = hashlib.sha256(raw).hexdigest()
    pdf = pdfplumber.open(a.pdf); p = pdf.pages[9]
    words = " ".join(w["text"] for w in p.extract_words(x_tolerance=1))
    if "Figure 7. Size and Velocity Tuning" not in words.replace("  ", " ") and "Size and Velocity Tuning of the" not in words: stop("PDF page 10 is not Figure 7's page")
    dark = [r for r in p.rects if grey(r) == DARK]
    hz = [r for r in dark if r["x1"] - r["x0"] > 80 and r["bottom"] - r["top"] < 1.2]; vt = [r for r in dark if r["bottom"] - r["top"] > 80 and r["x1"] - r["x0"] < 1.2]
    pairs = []
    for H in hz:
        for V in vt:
            if abs(V["x0"] - H["x0"]) < 1.0 and abs(V["bottom"] - H["bottom"]) < 1.5:
                xt = sorted([r for r in dark if r is not H and H["x0"] - 1 <= r["x0"] <= H["x1"] + 1 and r["x1"] - r["x0"] < 1 and 1.5 < r["bottom"] - r["top"] < 3.5 and abs(r["bottom"] - H["top"]) < 0.6], key=lambda r: r["x0"])
                yt = sorted([r for r in dark if r is not V and abs(r["x0"] - V["x1"]) < 0.8 and r["bottom"] - r["top"] < 1 and 1.5 < r["x1"] - r["x0"] < 3.5 and V["top"] - 1 <= r["top"] <= V["bottom"] + 1], key=lambda r: r["top"])
                pairs.append((H, V, xt, yt))
    cand = [q for q in pairs if len(q[2]) == 4 and len(q[3]) == 4]   # the y ticks above the corner (3, 2, 1, 0); -1 sits at the corner itself
    if len(cand) != 1: stop(f"{len(cand)} axis pairs with four x ticks and four y ticks above the corner (one expected: panel F); pairs seen {[(len(q[2]), len(q[3])) for q in pairs]}")
    H, V, xt, yt = cand[0]
    xc = [(r["x0"] + r["x1"]) / 2 for r in xt]; gaps = [xc[i + 1] - xc[i] for i in range(3)]
    if max(gaps) - min(gaps) > 0.3: stop(f"the x ticks are not evenly spaced (gaps {gaps}): not a log axis of decades")
    ycs = [(r["top"] + r["bottom"]) / 2 for r in yt] + [(H["top"] + H["bottom"]) / 2]   # the corner is -1
    ygaps = [ycs[i + 1] - ycs[i] for i in range(4)]
    if max(ygaps) - min(ygaps) > 0.3: stop(f"the y ticks are not evenly spaced (gaps {ygaps})")
    minus = [r for r in p.rects if grey(r) in (DARK, 0.11) and r["x1"] < V["x0"] - 3 and r["x0"] > V["x0"] - 16 and 1.2 < r["x1"] - r["x0"] < 3 and r["bottom"] - r["top"] < 0.9]
    withMinus = [i for i, c in enumerate(ycs) if any(abs((m["top"] + m["bottom"]) / 2 - c) < 1.2 for m in minus)]
    if withMinus != [4]: stop(f"minus bars beside y ticks {withMinus} (the lowest only, -1, expected)")
    shapes = [o for o in p.curves + p.rects if grey(o) in (DARK, 0.11) and o["top"] > H["bottom"] + 0.5 and o["top"] < H["bottom"] + 14]
    xlab = [i for i, c in enumerate(xc) if any(abs((s["x0"] + s["x1"]) / 2 - c) < 7 for s in shapes)]
    if xlab != [0, 1, 2, 3]: stop(f"x tick labels under ticks {xlab} (all four expected)")
    xa, xb = lsq(xc, X_DECADES); ya, yb = lsq(ycs, Y_VALUES)
    xres = max(abs(xa * c + xb - v) for c, v in zip(xc, X_DECADES)); yres = max(abs(ya * c + yb - v) for c, v in zip(ycs, Y_VALUES))
    inside = lambda o: o["x0"] > V["x1"] + 0.3 and o["x1"] < H["x1"] + 0.5 and o["top"] > ycs[0] - 1 and o["bottom"] < H["top"] - 0.2
    pieces = [c for c in p.curves if grey(c) == DARK and len(c.get("pts") or []) >= 20 and inside(c)]
    tops = [r for r in dark if inside(r) and r["x1"] - r["x0"] > 5 and r["bottom"] - r["top"] < 1.5]
    if not pieces: stop("no black curve shapes inside panel F's axes")
    if len(tops) != 1: stop(f"{len(tops)} black rectangles inside the axes (one expected: the curve's flat top)")
    cols = {}
    for c in pieces:
        for x, y in c["pts"]:
            k = round(x * 2) / 2; lo, hi = cols.get(k, (y, y)); cols[k] = (min(lo, y), max(hi, y))
    T = tops[0]; k = math.ceil(T["x0"] * 2) / 2
    while k <= T["x1"]:
        lo, hi = cols.get(k, (T["top"], T["bottom"])); cols[k] = (min(lo, T["top"]), max(hi, T["bottom"])); k += 0.5
    centre = sorted((x, (lo + hi) / 2) for x, (lo, hi) in cols.items())
    pts = [(10 ** (xa * x + xb), ya * y + yb) for x, y in centre]
    sse, c13, c14, c11, c12 = fit_sigmoid(pts)
    res = [abs(c11 + c12 * sig(v, c13, c14) - y) for v, y in pts]
    plateau = ya * ((T["top"] + T["bottom"]) / 2) + yb
    step = max(1, len(pts) // 20); check = [{"dthetaDegPerS": round(v, 2), "mV": round(y, 4)} for v, y in pts[::step]][:21]
    v10, v90 = c13 + math.log(9) / c14, c13 - math.log(9) / c14
    doc = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 96",
           "citation": "von Reyn, Nern, Williamson, Breads, Wu, Namiki and Card 2017, Neuron 94:1190-1204, doi 10.1016/j.neuron.2017.05.036, Figure 7F (the LC4 component's sigmoid fit, black) and equation 7 (STAR Methods)",
           "licence": "copyright 2017 Elsevier Inc.; not open access; read from Keith's copy outside this repository; only numbers read off the figure are kept here",
           "pdfSha256": sha, "page": 10, "equation": "Vm = C11 + C12 / (1 + exp(C14 (dtheta/dt - C13))), dtheta/dt in degrees/s, Vm in mV (linear in dtheta/dt, as written)",
           "frame": {"x_log10_per_pt": round(xa, 6), "x_fit_max_residual_decades": round(xres, 6), "y_mV_per_pt": round(ya, 6), "y_fit_max_residual_mV": round(yres, 6), "axes_corner_pt": [round(V["x0"], 2), round(H["top"], 2)]},
           "curve": {"pieces": len(pieces), "points": len(pts), "plateauMV": round(plateau, 4)},
           "fit": {"C11": c11, "C12": c12, "C13": c13, "C14": c14, "maxResidualMV": max(res), "rmsResidualMV": math.sqrt(sse / len(pts)), "riseFrom10To90": [v10, v90]},
           "check": check}
    with open(a.out, "w") as f: json.dump(doc, f, indent=1); f.write("\n")
    print(f"[vonReyn2017Fig7F] wrote {a.out} | {len(pts)} centre points from {len(pieces)} shapes and the flat top; the fit's largest residual {max(res):.3f} mV")

if __name__ == "__main__": main()
