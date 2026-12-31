#!/usr/bin/env python3
# WebGLEngine/tools/gruntman2019T5Flash.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads recordings this tree does not carry; brain/lplc2Flash-selfcheck.mjs pins the file it wrote)
#
# HOW A T5 CELL ANSWERS A FLASHED BAR: ITS PEAK, ITS AREA AND ITS AREA OVER ALL PLACES, BESIDE THE SAME BAR PASSING (brain/FLY_RETINOTOPY_RF_WIP.md Part 191, registered before any of these was read).
# Gruntman, Romani and Reiser 2019, eLife 8:e50706; "Figure 4 data and code", FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, modelFiles/data_cell_<n>_all.mat. They stay outside this repository; only ratios are written.
# Of an answer only what lies above a tenth of the preferred moving bar's peak counts, from the bar's appearance to 300 ms after it is gone. Direction 1 is the preferred one. Needs numpy and scipy; anything ambiguous stops it.
#
#   python3 -I tools/gruntman2019T5Flash.py --cells <the folder of the 17 files> --out brain/gruntman2019T5Flash.json
import argparse, glob, hashlib, json, os, re, statistics, sys
import numpy as np, scipy.io

ap = argparse.ArgumentParser(); ap.add_argument("--cells", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
WIDTH, TIMES, POWERS, PIXEL, AFTER, FLOOR, PLACES = 4, (160, 40), (1, 2, 3), 2.25, 300, 0.1, 10
name = lambda f: int(re.search(r"data_cell_(\d+)_all", f).group(1))
files = sorted(glob.glob(os.path.join(a.cells, "data_cell_*_all.mat")), key=name)
if len(files) != 17: sys.exit(f"[gruntman2019T5Flash] STOPPED: 17 cells expected, {len(files)} found")


def area(t, v, until, floor, power):
    use = (t >= 0) & (t <= until); return float(np.sum(np.where(v[use] > floor, v[use], 0.0) ** power) * float(np.median(np.diff(t))) / 1000)


rows, sums = {ms: [] for ms in TIMES}, {}
for f in files:
    n = name(f); sums[str(n)] = hashlib.sha256(open(f, "rb").read()).hexdigest(); m = scipy.io.loadmat(f, squeeze_me=True, struct_as_record=False); p, d = m["p"], m["d"]
    get = lambda o, k: np.atleast_1d(getattr(o, k)); times = {c: [np.asarray(x, float).ravel() for x, y in zip(p.t, get(p, "protocol")) if y == c] for c in (0, 3)}
    cut = lambda v, lo, hi: [v[int(i) - 1:int(j)] for i, j in zip(np.atleast_1d(lo), np.atleast_1d(hi))]
    sb, mb = cut(d.vm_all_sb, d.ind_ref1_sb, d.ind_ref2_sb), cut(d.vm_all_mb, d.ind_ref1_mb, d.ind_ref2_mb)
    if any(len(x) != len(y) or any(len(i) != len(j) for i, j in zip(x, y)) for x, y in ((sb, times[0]), (mb, times[3]))): sys.exit(f"[gruntman2019T5Flash] STOPPED: cell {n}'s times and responses do not line up")
    for ms in TIMES:
        fl = sorted((float(x), t, v) for x, w, q, t, v in zip(get(p, "location_sb"), get(p, "width_sb"), get(p, "duration_sb"), times[0], sb) if w == WIDTH and q == ms)
        mv = [(t, v) for w, q, r, t, v in zip(get(p, "width_mb"), get(p, "duration_mb"), get(p, "direction_mb"), times[3], mb) if w == WIDTH and q == ms and r == 1]
        if len(mv) > 1: sys.exit(f"[gruntman2019T5Flash] STOPPED: cell {n} has {len(mv)} moving bars at {ms} ms")
        if not fl or not mv: continue
        (mt, mv0), steps = mv[0], len(get(p, "pos_mb")); top = float(np.max(mv0)); floor = FLOOR * top; best = max(fl, key=lambda x: float(np.max(x[2])))
        if top <= 0: sys.exit(f"[gruntman2019T5Flash] STOPPED: cell {n}: no answer to the moving bar at {ms} ms")
        # how much of the windows the recording covers (1: all): said, not hidden
        seen = min(1.0, float(mt[-1]) / (steps * ms + AFTER)); xs = [x for x, _, _ in fl]; dense = len(xs) >= PLACES and all(abs(q - r - 1) < 1e-9 for r, q in zip(xs, xs[1:]))
        whole = {k: area(mt, mv0, steps * ms + AFTER, floor, k) for k in POWERS}
        rows[ms].append({"cell": n, "peak": round(float(np.max(best[2])) / top, 4), "area": round(area(best[1], best[2], ms + AFTER, floor, 1) / whole[1], 4), "places": len(xs), "covered": round(seen, 3),
                         "pool": {str(k): round(sum(area(t, v, ms + AFTER, floor, k) for _, t, v in fl) * PIXEL / whole[k], 3) for k in POWERS} if dense else None})
out = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 191", "source": "Gruntman, Romani and Reiser 2019, eLife 8:e50706; recordings FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, not carried here",
       "what": "a dark bar of 9 degrees: a T5 cell's answer to it flashed over its answer to it stepping in the preferred direction; membrane voltage above a tenth of the moving bar's peak",
       "units": {"peak": "ratio", "area": "ratio, at the place of the largest peak", "pool": "degrees, over all places, by the power put on the answer first"}, "times": {str(ms): r for ms, r in rows.items()}, "sha256": sums}
with open(a.out, "w", newline="\n") as fh: json.dump(out, fh, indent=1); fh.write("\n")
print("[gruntman2019T5Flash] wrote", {ms: [len(r), sum(x["pool"] is not None for x in r)] for ms, r in rows.items()}, "cells, and cells with a pool; no value printed")
