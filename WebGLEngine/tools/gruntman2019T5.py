#!/usr/bin/env python3
# WebGLEngine/tools/gruntman2019T5.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads recordings this tree does not carry; brain/lplc2FlashOnset-selfcheck.mjs pins the file it wrote)
#
# HOW LARGE THE FLY'S T5 RESPONSE TO A FLASH IS BESIDE ITS RESPONSE TO MOTION (brain/FLY_LPLC2_ONSET_2026-12-22.md, registered before this was written and before any value was read).
# Gruntman, Romani and Reiser 2019, "The computation of directional selectivity in the Drosophila OFF motion pathway", eLife 8:e50706, doi 10.7554/eLife.50706. The recordings: "Figure 4 data and code",
# FigShare, doi 10.25378/janelia.11328086.v1, CC BY-NC 4.0, the archive's modelFiles/data_cell_<n>_all.mat (17 cells: each stimulus's mean response, mV from the baseline). They stay outside this repository;
# what is written here is one ratio a cell and their median.
#
# For each cell: the peak response to a dark bar flashed at one place, at the place where that peak is largest, over the peak response to the same bar stepping in the preferred direction, the same time on
# each step. A peak is the largest value of the mean response, as the authors' own organizingClusterData.m takes it (maxData). Direction 1 is the preferred one (their plotting script asserts 0 = null, 1 = preferred).
# Protocol codes: 0 single bar, 3 moving bar. Widths are in display pixels of 2.25 degrees. Needs numpy and scipy. Anything missing or ambiguous stops the tool; a cell without a condition is left out of it and counted.
#
#   python3 -I tools/gruntman2019T5.py --cells <the folder of the 17 files> --out brain/gruntman2019T5.json
import argparse, glob, hashlib, json, os, re, statistics, sys
import numpy as np, scipy.io

ap = argparse.ArgumentParser(); ap.add_argument("--cells", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
files = sorted(glob.glob(os.path.join(a.cells, "data_cell_*_all.mat")), key=lambda f: int(re.search(r"data_cell_(\d+)_all", f).group(1)))
if len(files) != 17: sys.exit(f"[gruntman2019T5] STOPPED: 17 cells expected, {len(files)} found")
CONDITIONS = [(4, 160), (2, 160), (1, 160), (4, 40), (2, 40), (1, 40)]   # (width in pixels, ms on a step); the first is the registered one, the rest reported


def peaks(v, lo, hi): return [float(np.max(v[int(i) - 1:int(j)])) for i, j in zip(np.atleast_1d(lo), np.atleast_1d(hi))]


rows, sums = {c: [] for c in CONDITIONS}, {}
for f in files:
    n = int(re.search(r"data_cell_(\d+)_all", f).group(1)); sums[n] = hashlib.sha256(open(f, "rb").read()).hexdigest()
    m = scipy.io.loadmat(f, squeeze_me=True, struct_as_record=False); p, d = m["p"], m["d"]
    sb, mb = peaks(d.vm_all_sb, d.ind_ref1_sb, d.ind_ref2_sb), peaks(d.vm_all_mb, d.ind_ref1_mb, d.ind_ref2_mb)
    ws, ds, wm, dm, dr = (np.atleast_1d(getattr(p, k)) for k in ("width_sb", "duration_sb", "width_mb", "duration_mb", "direction_mb"))
    if len(sb) != len(ws) or len(mb) != len(wm) or not set(dr.tolist()) <= {0, 1}: sys.exit(f"[gruntman2019T5] STOPPED: cell {n}'s stimuli and responses do not line up")
    for w, ms in CONDITIONS:
        fl = [v for v, x, y in zip(sb, ws, ds) if x == w and y == ms]; mv = [v for v, x, y, z in zip(mb, wm, dm, dr) if x == w and y == ms and z == 1]
        if len(mv) > 1: sys.exit(f"[gruntman2019T5] STOPPED: cell {n} has {len(mv)} preferred-direction bars of width {w} at {ms} ms")
        if not fl or not mv: continue
        if mv[0] <= 0 or max(fl) <= 0: sys.exit(f"[gruntman2019T5] STOPPED: cell {n}, width {w}, {ms} ms: a peak is not above 0")
        rows[(w, ms)].append({"cell": n, "ratio": round(max(fl) / mv[0], 4)})
out = {"schema": 1, "registered": "brain/FLY_LPLC2_ONSET_2026-12-22.md", "source": "Gruntman, Romani and Reiser 2019, eLife 8:e50706; recordings FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, not carried here",
       "what": "a T5 cell's peak response to a dark bar flashed at its best place over its peak response to the same bar stepping in its preferred direction",
       "conditions": [{"widthDeg": w * 2.25, "stepMs": ms, "cells": len(r), "rho": round(statistics.median(x["ratio"] for x in r), 4) if r else None, "perCell": r} for (w, ms), r in rows.items()],
       "sha256": {str(k): v for k, v in sums.items()}}
with open(a.out, "w", newline="\n") as fh: json.dump(out, fh, indent=1); fh.write("\n")
for c in out["conditions"]: print(f"[gruntman2019T5] {c['widthDeg']} degrees, {c['stepMs']} ms: {c['cells']} cells, rho {c['rho']}")
