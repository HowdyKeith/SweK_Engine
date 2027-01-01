#!/usr/bin/env python3
# WebGLEngine/tools/gruntman2019T5Hold.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads recordings this tree does not carry; brain/t5LetsGo-selfcheck.mjs pins the file it wrote)
#
# HOW MUCH OF ITS PEAK A T5 CELL STILL HAS WHEN A FLASHED BAR GOES (brain/FLY_RETINOTOPY_RF_WIP.md Part 197, registered before any of these was read).
# Gruntman, Romani and Reiser 2019, eLife 8:e50706; FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, modelFiles/data_cell_<n>_all.mat. They stay outside this repository; only ratios are written.
# HOLD: at the place of the largest peak, the voltage meaned over the last 20 ms the bar is on, over that peak. The 9 degree bar for 160 ms in Part 193's cells, and the widest bar shown for 320 ms in the one cell that has it.
#
#   python3 -I tools/gruntman2019T5Hold.py --cells <the folder of the 17 files> --passing brain/gruntman2019T5Passing.json --out brain/gruntman2019T5Hold.json
import argparse, glob, json, os, re, sys
import numpy as np, scipy.io

ap = argparse.ArgumentParser(); ap.add_argument("--cells", required=True); ap.add_argument("--passing", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
LAST, PIXEL = 20, 2.25; mine = [c["cell"] for c in json.load(open(a.passing))["cells"]]; stop = lambda why: sys.exit(f"[gruntman2019T5Hold] STOPPED: {why}")
files = {int(re.search(r"data_cell_(\d+)_all", f).group(1)): f for f in glob.glob(os.path.join(a.cells, "data_cell_*_all.mat"))}
if len(files) != 17: stop(f"17 cells expected, {len(files)} found")
rows = {"160": [], "320": []}
for n in sorted(files):
    m = scipy.io.loadmat(files[n], squeeze_me=True, struct_as_record=False); p, d = m["p"], m["d"]; get = lambda o, k: np.atleast_1d(getattr(o, k))
    times = [np.asarray(x, float).ravel() for x, y in zip(p.t, get(p, "protocol")) if y == 0]; volts = [d.vm_all_sb[int(i) - 1:int(j)] for i, j in zip(np.atleast_1d(d.ind_ref1_sb), np.atleast_1d(d.ind_ref2_sb))]
    if len(times) != len(volts) or any(len(x) != len(y) for x, y in zip(times, volts)): stop(f"cell {n}'s times and responses do not line up")
    all_ = list(zip(get(p, "width_sb").astype(float), get(p, "duration_sb").astype(float), times, volts))
    for ms in (160, 320):
        mineof = [x for x in all_ if x[1] == ms];
        if not mineof or (ms == 160 and n not in mine): continue
        w = 4.0 if ms == 160 else max(x[0] for x in mineof); fl = [(t, v) for q, _, t, v in mineof if q == w]
        if not fl: continue
        t, v = max(fl, key=lambda x: float(np.max(x[1]))); peak = float(np.max(v)); on = (t > ms - LAST) & (t <= ms)
        if peak <= 0 or on.sum() < 3: stop(f"cell {n} at {ms} ms: no peak, or too few samples")
        rows[str(ms)].append({"cell": n, "width": w * PIXEL, "places": len(fl), "hold": round(float(np.mean(v[on])) / peak, 4), "peakAt": round(float(t[v.argmax()]), 1)})
json.dump({"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 197", "source": "Gruntman, Romani and Reiser 2019, eLife 8:e50706; recordings FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, not carried here",
           "what": "a flashed dark bar: a T5 cell's voltage meaned over the last 20 ms the bar is on, over its peak, at the place of the largest peak; peakAt in ms from the bar's appearance", "times": rows}, open(a.out, "w", newline="\n"), indent=1)
open(a.out, "a", newline="\n").write("\n"); print("[gruntman2019T5Hold] wrote", {k: [len(r), sorted({x["width"] for x in r})] for k, r in rows.items()}, "cells and widths; no value printed")
