#!/usr/bin/env python3
# WebGLEngine/tools/arenz2017Fig3.py -- reads Arenz et al. 2017 (Current Biology 27:929), Figure 3G: T5's answer to dark edges at seven speeds, control and with CDM, off a render of the page. Table S2 is typed in, as read off its page.
#   pdftoppm -r 300 -f 75 -l 75 -png Ammer_Georg.pdf page      (the paper is reprinted whole in G. Ammer's thesis, edoc.ub.uni-muenchen.de/22356; neither file is kept in this repository)
#   python3 -I tools/arenz2017Fig3.py --image page-075.png --out brain/arenz2017T5.json
import argparse, hashlib, json
from PIL import Image
a = argparse.ArgumentParser(); a.add_argument("--image", required=True); a.add_argument("--out", required=True); a = a.parse_args()
im = Image.open(a.image).convert("RGB"); assert im.size == (2481, 3509), im.size
px = im.load(); black = lambda p: max(p) < 70; pink = lambda p: p[0] > 200 and 60 < p[1] < 120 and 130 < p[2] < 190
# the y axis is the long black column left of the panel; its ticks run left of it at 0.0 to 1.0
def run(x, y0, y1): return sum(black(px[x, y]) for y in range(y0, y1))
axis = max(range(1370, 1410), key=lambda x: run(x, 1950, 2430)); left = axis - 9
rows = [y for y in range(1950, 2440) if black(px[left, y])]; groups = []
for y in rows:
    if groups and y - groups[-1][-1] <= 2: groups[-1].append(y)
    else: groups.append([y])
ticks = [sum(g) / len(g) for g in groups]; assert len(ticks) == 6, ticks
top, bottom = ticks[0], ticks[-1]; assert all(abs(t - (top + (bottom - top) * i / 5)) < 1.5 for i, t in enumerate(ticks)), ticks
# the x axis is the long black row below; its long ticks are the seven speeds
base = max(range(2430, 2460), key=lambda y: sum(black(px[x, y]) for x in range(axis, 1920)))
cols = [x for x in range(axis + 8, 1925) if all(black(px[x, base + d]) for d in range(4, 13))]; g = []
for x in cols:
    if g and x - g[-1][-1] <= 2: g[-1].append(x)
    else: g.append([x])
xs = [sum(q) / len(q) for q in g]; assert len(xs) == 7, xs
def value(x, want):
    ys = []
    for y in range(int(top) - 20, int(bottom) + 8):   # the curve is the topmost run: the legend is printed below it
        if any(want(px[round(x) + d, y]) for d in (-1, 0, 1)): ys.append(y)
        elif ys and y - ys[-1] > 3: break
    assert ys and ys[-1] - ys[0] < 30, (x, ys)
    return round((bottom - sum(ys) / len(ys)) / (bottom - top), 3)
out = {"source": "Arenz, Drews, Richter, Ammer and Borst 2017, Current Biology 27:929-944, Figure 3G and Table S2, as reprinted in G. Ammer's thesis (LMU Munich, edoc 22356)", "image_sha256": hashlib.sha256(open(a.image, "rb").read()).hexdigest(), "tool": "tools/arenz2017Fig3.py",
    "edges": {"what": "T5 axon terminals, dark edges of full contrast in the preferred direction: the largest dF/F of GCaMP6m, each terminal in parts of its own largest answer, then the mean", "speeds": [3, 6, 12, 30, 60, 120, 300], "control": [value(x, black) for x in xs], "cdm": [value(x, pink) for x in xs]},
    "gratings": {"what": "the text: the best temporal frequency of T4 and T5 for a square-wave grating of 24 degrees", "control": 1, "cdm": 2.5},
    "filters": {"what": "Table S2: first-order time constants in seconds (hp null: a pure low-pass), the GCaMP6f low-pass of 0.35 s taken out ('raw': left in); the field a centre less a surround, half-widths in degrees, `sur` the surround's amplitude over the centre's",
        "control": {"Tm1": {"hp": 0.296, "lp": 0.044, "sur": 0.040, "cen": 8.12, "wide": 27.14, "r2": 0.895}, "Tm2": {"hp": 0.153, "lp": 0.014, "sur": 0.035, "cen": 7.93, "wide": 30.52, "r2": 0.893}, "Tm4": {"hp": 0.249, "lp": 0.024, "sur": 0.054, "cen": 11.45, "wide": 34.62, "r2": 0.807}, "Tm9": {"hp": None, "lp": 0.017, "sur": 0.046, "cen": 6.92, "wide": 23.78, "r2": 0.273}},
        "raw": {"Tm1": {"hp": 0.632, "lp": 0.271, "sur": 0.040, "cen": 8.12, "wide": 27.14, "r2": 0.978}, "Tm2": {"hp": 0.962, "lp": 0.113, "sur": 0.035, "cen": 7.93, "wide": 30.52, "r2": 0.979}, "Tm4": {"hp": 0.788, "lp": 0.186, "sur": 0.054, "cen": 11.45, "wide": 34.62, "r2": 0.972}, "Tm9": {"hp": None, "lp": 0.462, "sur": 0.046, "cen": 6.92, "wide": 23.78, "r2": 0.985}},
        "cdm": {"Tm1": {"hp": 0.032, "lp": 0.032, "sur": 0.029, "cen": 7.34, "wide": 20.46, "r2": 0.974}, "Tm2": {"hp": 0.018, "lp": 0.018, "sur": 0.026, "cen": 7.23, "wide": 23.01, "r2": 0.990}, "Tm4": {"hp": 0.086, "lp": 0.015, "sur": 0.005, "cen": 10.10, "wide": 72.03, "r2": 0.880}, "Tm9": {"hp": None, "lp": 0.008, "sur": 0.071, "cen": 6.53, "wide": 21.74, "r2": 0.226}}}}
json.dump(out, open(a.out, "w"), indent=1); print(out["edges"])
