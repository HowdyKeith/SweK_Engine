#!/usr/bin/env python3
# WebGLEngine/tools/gruntman2019T5Passing.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads recordings this tree does not carry; brain/t5Voltage-selfcheck.mjs pins the file it wrote)
#
# HOW A T5 CELL'S LARGEST VOLTAGE CHANGES WITH A BAR'S WIDTH, SPEED AND DIRECTION, AND WHEN IT ONLY FLASHES (brain/FLY_RETINOTOPY_RF_WIP.md Part 193, registered before any of these was read).
# Gruntman, Romani and Reiser 2019, eLife 8:e50706; "Figure 4 data and code", FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, modelFiles/data_cell_<n>_all.mat. They stay outside this repository; only ratios are written:
# each condition's largest mean response over the same cell's largest to the 9 degree bar passing in the preferred direction (direction 1) at 160 ms a step. Needs numpy and scipy; anything ambiguous stops it.
#
#   python3 -I tools/gruntman2019T5Passing.py --cells <the folder of the 17 files> --out brain/gruntman2019T5Passing.json
import argparse, glob, hashlib, json, os, re, sys
import numpy as np, scipy.io

ap = argparse.ArgumentParser(); ap.add_argument("--cells", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
WIDTHS, name = (1, 2, 4), lambda f: int(re.search(r"data_cell_(\d+)_all", f).group(1))
files = sorted(glob.glob(os.path.join(a.cells, "data_cell_*_all.mat")), key=name)
if len(files) != 17: sys.exit(f"[gruntman2019T5Passing] STOPPED: 17 cells expected, {len(files)} found")
rows, sums = [], {}
for f in files:
    n = name(f); sums[str(n)] = hashlib.sha256(open(f, "rb").read()).hexdigest(); m = scipy.io.loadmat(f, squeeze_me=True, struct_as_record=False); p, d = m["p"], m["d"]; get = lambda k: np.atleast_1d(getattr(p, k))
    tops = lambda v, lo, hi: [float(np.max(v[int(i) - 1:int(j)])) for i, j in zip(np.atleast_1d(lo), np.atleast_1d(hi))]
    sb, mb = tops(d.vm_all_sb, d.ind_ref1_sb, d.ind_ref2_sb), tops(d.vm_all_mb, d.ind_ref1_mb, d.ind_ref2_mb)
    if len(sb) != len(get("width_sb")) or len(mb) != len(get("width_mb")) or not set(get("direction_mb").tolist()) <= {0, 1}: sys.exit(f"[gruntman2019T5Passing] STOPPED: cell {n}'s stimuli and responses do not line up")
    got = {}
    for v, w, ms, r in zip(mb, get("width_mb"), get("duration_mb"), get("direction_mb")):
        if w in WIDTHS and ms in (40, 80, 160): got.setdefault(f"{'PD' if r == 1 else 'ND'} {w} {ms}", []).append(v)
    if any(len(v) > 1 for v in got.values()): sys.exit(f"[gruntman2019T5Passing] STOPPED: cell {n} has a passing bar twice")
    for v, w, ms in zip(sb, get("width_sb"), get("duration_sb")):
        if w in WIDTHS and ms in (40, 160): k = f"FLASH {w} {ms}"; got[k] = [max(got.get(k, [-1e9])[0], v)]
    if "PD 4 160" not in got: continue
    ref = got["PD 4 160"][0]
    if ref <= 0: sys.exit(f"[gruntman2019T5Passing] STOPPED: cell {n} does not answer the reference")
    rows.append({"cell": n, "over": {k: round(got[k][0] / ref, 4) for k in sorted(got)}})
out = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 193", "source": "Gruntman, Romani and Reiser 2019, eLife 8:e50706; recordings FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, not carried here",
       "what": "a T5 cell's largest voltage to a dark bar over its largest to a bar 9 degrees wide passing in the preferred direction at 160 ms a step; PD preferred, ND null, FLASH at its best place; then the width in pixels of 2.25 degrees and the ms on a step",
       "cells": rows, "sha256": sums}
with open(a.out, "w", newline="\n") as fh: json.dump(out, fh, indent=1); fh.write("\n")
print("[gruntman2019T5Passing] wrote", len(rows), "cells; no value printed")
