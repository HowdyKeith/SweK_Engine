#!/usr/bin/env python3
# WebGLEngine/tools/flyEyemapRead.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a GPL-3 repository this tree does not carry)
#
# ZHAO ET AL. 2025'S EYE MAP, READ FOR THE LATTICE CALIBRATION (Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written).
# Reads three files of a clone of github.com/reiserlab/eyemap_T4 (GPL-3) and writes, OUTSIDE this repository, one JSON the calibration reads:
#   data/eyemap.RData   eyemap [Mi1 index, lens index] and ucl_rot_sm (778 unit viewing directions, the same row order)
#   data/med_ixy.RData  med_ixy [Mi1 index, hex x, hex y]
#   data/Mi1_ind.RData  Mi1_ind_DRA (the Mi1 marked DRA)
#
#   python3 -I tools/flyEyemapRead.py --clone <path to the eyemap_T4 clone> --out <a path OUTSIDE this repository>
#
# KEITH'S LICENCE DECISION (2026-11-30): derived per-cell angles may be committed, credited to Zhao et al. 2025; NONE of the repository's own files or values are.
# So this REFUSES an --out inside this repository, and refuses a clone at any commit but the one Part 46 names. Needs rdata
# (python3 -m pip install --ignore-installed packaging rdata). Prints only what it wrote and the counts.
import argparse, json, os, subprocess, sys
import numpy as np, rdata

COMMIT = "99d2a43123db636cedb55af9ff31a59657e7d17e"   # Part 46: commit 99d2a43, 2025-07-09
HERE = os.path.dirname(os.path.realpath(__file__)); ENG = os.path.dirname(HERE)

def repo_root():
    try: return os.path.realpath(subprocess.check_output(["git", "-C", ENG, "rev-parse", "--show-toplevel"], text=True).strip())
    except Exception: return os.path.realpath(os.path.dirname(ENG))

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--clone", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    root, out = repo_root(), os.path.realpath(os.path.abspath(a.out))
    if out == root or out.startswith(root + os.sep): sys.exit("[flyEyemapRead] REFUSED: --out %s is inside this repository (%s); Zhao's values are never committed (Part 46)" % (a.out, root))
    head = subprocess.check_output(["git", "-C", a.clone, "rev-parse", "HEAD"], text=True).strip()
    if head != COMMIT: sys.exit("[flyEyemapRead] REFUSED: the clone is at %s, Part 46 names %s" % (head, COMMIT))
    e = rdata.read_rda(os.path.join(a.clone, "data", "eyemap.RData"))
    m = np.asarray(rdata.read_rda(os.path.join(a.clone, "data", "med_ixy.RData"))["med_ixy"], float)
    d = rdata.read_rda(os.path.join(a.clone, "data", "Mi1_ind.RData"))
    eyemap, ucl, dra = np.asarray(e["eyemap"], float), np.asarray(e["ucl_rot_sm"], float), [int(x) for x in np.asarray(d["Mi1_ind_DRA"])]
    if eyemap.shape[0] != ucl.shape[0] or ucl.shape[1] != 3: sys.exit("[flyEyemapRead] REFUSED: eyemap %s and ucl_rot_sm %s are not row-aligned" % (eyemap.shape, ucl.shape))
    norms = np.linalg.norm(ucl, axis=1)
    if np.max(np.abs(norms - 1)) > 1e-6: sys.exit("[flyEyemapRead] REFUSED: ucl_rot_sm rows are not unit vectors (max |norm - 1| %.3g)" % np.max(np.abs(norms - 1)))
    hexOf = {int(r[0]): (int(r[1]), int(r[2])) for r in m}
    if len(hexOf) != m.shape[0]: sys.exit("[flyEyemapRead] REFUSED: med_ixy repeats an Mi1 index")
    draSet, cols, seen = set(dra), [], set()
    for row, u in zip(eyemap, ucl):
        mi = int(row[0])
        if mi not in hexOf: sys.exit("[flyEyemapRead] REFUSED: eyemap's Mi1 %d has no hex in med_ixy" % mi)
        h = hexOf[mi]
        if h in seen: sys.exit("[flyEyemapRead] REFUSED: two eyemap rows share the hex %s" % (h,))
        seen.add(h); cols.append({"mi1": mi, "hex": list(h), "dir": [float(x) for x in u], "dra": mi in draSet})
    inMap = {c["mi1"] for c in cols}
    doc = {"schema": 1, "source": "github.com/reiserlab/eyemap_T4", "commit": COMMIT, "licence": "GPL-3 -- NOT to be committed (Part 46; Keith 2026-11-30)",
           "citation": "Zhao et al. 2025, Eye structure shapes neuron function in Drosophila motion vision", "files": ["data/eyemap.RData", "data/med_ixy.RData", "data/Mi1_ind.RData"],
           "frame": "ucl_rot_sm as stored: +z up (normal to the eye's equator), +x front, +y LEFT (proc_uCT.R); not converted",
           "hexNeighbours": [[1, 0], [1, 1], [0, 1], [-1, 0], [-1, -1], [0, -1]], "columns": cols,
           "draMi1": len(dra), "draMi1NotInMap": len([x for x in dra if x not in inMap])}
    with open(out, "w") as f: json.dump(doc, f); f.write("\n")
    print("[flyEyemapRead] wrote", out, "| columns", len(cols), "| DRA Mi1", len(dra), "of which in the map", len(dra) - doc["draMi1NotInMap"])

if __name__ == "__main__": main()
