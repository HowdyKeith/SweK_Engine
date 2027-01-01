#!/usr/bin/env python3
# WebGLEngine/tools/gruntman2019T5Standing.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads recordings this tree does not carry; brain/t5Standing-selfcheck.mjs pins the file it wrote)
#
# HOW A T5 CELL ANSWERS A STANDING GRATING, A MOVING ONE AND A STANDING BAR OF 18 DEGREES (brain/FLY_RETINOTOPY_RF_WIP.md Part 203, registered before any of these was read).
# Gruntman, Romani and Reiser 2019, eLife 8:e50706; FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, modelFiles/data_cell_<n>_all.mat. They stay outside this repository; only ratios and the stimuli's places are written.
# The moving grating's direction is the paper's own script's: the sign of the step in phase times the sign of the first standing phase's last place. Anything ambiguous stops it.
#
#   python3 -I tools/gruntman2019T5Standing.py --cells <the folder of the 17 files> --out brain/gruntman2019T5Standing.json
import argparse, glob, json, os, re, sys
import numpy as np, scipy.io

ap = argparse.ArgumentParser(); ap.add_argument("--cells", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
LAST, STEPS = 20, 8; stop = lambda why: sys.exit(f"[gruntman2019T5Standing] STOPPED: {why}"); vec = lambda o, k: np.atleast_1d(getattr(o, k)); ints = lambda x: [int(q) for q in np.atleast_1d(x)]
files = {int(re.search(r"data_cell_(\d+)_all", f).group(1)): f for f in glob.glob(os.path.join(a.cells, "data_cell_*_all.mat"))}
if len(files) != 17: stop(f"17 cells expected, {len(files)} found")
rows = []
for n in sorted(files):
    m = scipy.io.loadmat(files[n], squeeze_me=True, struct_as_record=False); p, d = m["p"], m["d"]
    def of(kind, code):
        t = [np.asarray(x, float).ravel() for x, y in zip(p.t, vec(p, "protocol")) if y == code]; v = [getattr(d, "vm_all_" + kind)[int(i) - 1:int(j)] for i, j in zip(vec(d, "ind_ref1_" + kind), vec(d, "ind_ref2_" + kind))]
        if len(t) != len(v) or any(len(x) != len(y) for x, y in zip(t, v)): stop(f"cell {n}: {kind}'s times and responses do not line up")
        return list(zip(t, v))
    peak = lambda q: float(np.max(q[1]))
    def hold(q, ms):
        on = (q[0] > ms - LAST) & (q[0] <= ms)
        if peak(q) <= 0 or on.sum() < 3: stop(f"cell {n}: no peak, or too few samples")
        return float(np.mean(q[1][on])) / peak(q)
    mb = of("mb", 3); ref = [peak(q) for q, w, ms, r in zip(mb, vec(p, "width_mb"), vec(p, "duration_mb"), vec(p, "direction_mb")) if (w, ms, r) == (4, 160, 1)]
    if len(ref) != 1: continue
    ref = ref[0]; over, extra = {}, {}
    if ref <= 0: stop(f"cell {n} does not answer the reference")
    if hasattr(p, "stimdur_sg") and np.size(p.stimdur_sg):
        sg, mg, dur = of("sg", 2), of("mg", 1), vec(p, "stimdur_mg"); phases = [ints(x) for x in p.PosD_mg]; first = [ints(x) for x in p.posD_sg]
        if len(sg) != 16 or len(phases) != STEPS or len(mg) != len(p.phase_mg) or sorted(map(tuple, first[:8])) != sorted(map(tuple, phases)): stop(f"cell {n}'s gratings are not the eight phases")
        flip = 1 if first[0][-1] > 0 else -1; extra["phases"] = phases; extra["up"] = flip
        for ms in (40, 160):
            mine = [q for q, x in zip(sg, vec(p, "stimdur_sg")) if x == ms]
            if len(mine) != STEPS: stop(f"cell {n}: {len(mine)} standing gratings of {ms} ms")
            q = max(mine, key=peak); over[f"STAND {ms}"] = peak(q) / ref
            if ms == 160: over["STAND HOLD 160"] = hold(q, ms)
            for name, way in (("PD", 1), ("ND", -1)):
                got = []
                for (t, v), x, ph in zip(mg, dur, np.asarray(p.phase_mg, int)):
                    if x != ms or (ph[2] - ph[1]) * flip != way: continue
                    on = (t > STEPS * ms) & (t <= 2 * STEPS * ms)
                    if on.sum() < 50: stop(f"cell {n}: the second cycle is not in the trace")
                    got.append((int(ph[0]), float(np.max(v[on]))))
                if len(got) != 2: stop(f"cell {n}: {len(got)} gratings {name} {ms}")
                over[f"RUN {name} {ms}"] = (got[0][1] + got[1][1]) / 2 / ref; extra["starts"] = sorted(g[0] for g in got)
        over["RIM"] = over["STAND 160"] / over["RUN PD 160"]; over["RIM HELD"] = over["RIM"] * over["STAND HOLD 160"]
    N = np.size(p.fb_pos_mm); e = lambda k: np.broadcast_to(np.atleast_1d(getattr(p, k + "_mm")).astype(float), (N,)); mm = of("mm", 4)
    if len(mm) != N: stop(f"cell {n}'s two-bar responses do not line up")
    f, s, w, td, du = [e(k) for k in ("fb_pos", "sb_pos", "width", "timeDiff", "duration")]; sb = of("sb", 0)
    for ms in (40, 160):
        alone = {}
        for q, x, l, y in zip(sb, vec(p, "width_sb"), vec(p, "location_sb"), vec(p, "duration_sb")):
            if x == 4 and y == ms: alone[int(l)] = peak(q)
        same = [i for i in range(N) if w[i] == 4 and td[i] == 0 and du[i] == ms]; alone.update({int(f[i]): peak(mm[i]) for i in same if f[i] == s[i]}); pairs = []
        for i in same:
            if abs(f[i] - s[i]) != 4: continue
            h = [int(min(f[i], s[i])), int(max(f[i], s[i]))]
            if any(x not in alone for x in h): stop(f"cell {n}: a pair's half was not shown alone")
            pairs.append((max(alone[x] for x in h), h, mm[i]))
        if pairs:
            b = max(pairs, key=lambda x: x[0])
            if b[0] <= 0: stop(f"cell {n}: no half answers")
            over[f"WIDE {ms}"] = peak(b[2]) / b[0]; extra[f"pairs {ms}"] = [x[1] for x in pairs]; extra[f"best {ms}"] = b[1]
            if ms == 160: over["WIDE HOLD 160"] = hold(b[2], ms)
    if over: rows.append({"cell": n, "over": {k: round(v, 4) for k, v in over.items()}, **extra})
out = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 203", "source": "Gruntman, Romani and Reiser 2019, eLife 8:e50706; recordings FigShare 10.25378/janelia.11328086.v1, CC BY-NC 4.0, not carried here",
       "what": "a T5 cell's largest voltage to a standing grating at its best phase (STAND), to a moving one in its second cycle (RUN), both over its largest to the 9 degree bar passing at 160 ms a step; RIM = STAND 160 over RUN PD 160, RIM HELD that times what is left in the last 20 ms; WIDE a standing 18 degree bar over the better of its halves. Places in pixels of 2.25 degrees, positive the preferred way; up: 1 when the phases run that way", "cells": rows}
with open(a.out, "w", newline="\n") as fh: json.dump(out, fh, indent=1); fh.write("\n")
print("[gruntman2019T5Standing] wrote", {k: sum(k in r["over"] for r in rows) for k in ("RIM", "WIDE 160", "WIDE 40")}, "cells; no value printed")
