#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsEyeLattice.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (its output file is pinned by brain/flyLatticeCalibration-selfcheck.mjs)
#
# THE MALE-CNS SIDE OF THE LATTICE CALIBRATION (Part 46 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written): for each side, the medulla
# column lattice (each Mi1 cell's assignedOlHex1/2) and the DRA landmark (for each R7d and R8d cell, the medulla column ROI ME_<side>_col_x_y with the most
# synapses, pre plus post; its side from the ROI's name; a cell with none is dropped and listed).
#
#   python3 tools/maleCnsEyeLattice.py --out vendor/male-cns/eye-lattice-landmarks.json
#
# The hex indices are written AS THE SERVER GIVES THEM: the (a, b) -> (a, -b) convention change of Part 46 is the calibration's, not this file's.
# READ-ONLY. NO TOKEN IS READ, TYPED OR WRITTEN HERE: the session's network proxy supplies the credential for neuprint.janelia.org (on your own machine, give
# the Neuprint client its token the way it expects: this script has no option for one on purpose). Prints only what it wrote and the counts, never a reading.
import argparse, datetime, json, re, time
import requests

SERVER, DATASET = "https://neuprint.janelia.org", "male-cns:v1.0"
DRA_TYPES = ("R7d", "R8d")
MECOL = re.compile(r"^ME_([RL])_col_(\d+)_(\d+)$")

def cypher(q, retries=4):
    for i in range(retries):
        try:
            r = requests.post(SERVER + "/api/custom/custom", json={"cypher": q, "dataset": DATASET}, timeout=300)
            if r.status_code in (401, 403): raise SystemExit("HTTP %d: no access: stop" % r.status_code)
            if r.status_code >= 500 or r.status_code == 429: time.sleep(10 * (i + 1)); continue
            r.raise_for_status(); d = r.json(); return [dict(zip(d["columns"], row)) for row in d["data"]]
        except requests.exceptions.RequestException:
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))
    raise RuntimeError("no answer")

def top_column(info):
    """The ME column ROI with the most synapses (pre + post); ties to the ROI name's lexical order. None if the cell has no ME column ROI."""
    best = None
    for k in sorted(info):
        m = MECOL.match(k)
        if not m: continue
        v = info[k]; s = int(v.get("pre", 0)) + int(v.get("post", 0))
        if best is None or s > best[0]: best = (s, m.group(1), int(m.group(2)), int(m.group(3)))
    return best

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); a = ap.parse_args()
    mi1 = cypher("MATCH (n:Neuron) WHERE n.type = 'Mi1' RETURN n.bodyId AS bodyId, n.somaSide AS side, n.assignedOlHex1 AS h1, n.assignedOlHex2 AS h2")
    lattice, counts = {}, {}
    for side in ("R", "L"):
        cells = [r for r in mi1 if r["side"] == side]
        withHex = [r for r in cells if r["h1"] is not None and r["h2"] is not None]
        cols = sorted({(int(r["h1"]), int(r["h2"])) for r in withHex})
        lattice[side] = [list(c) for c in cols]
        counts[side] = {"cells": len(cells), "withHex": len(withHex), "columns": len(cols)}
    other = sorted({str(r["side"]) for r in mi1} - {"R", "L"})
    dra = cypher("MATCH (n:Neuron) WHERE n.type IN %s RETURN n.bodyId AS bodyId, n.type AS type, n.roiInfo AS roiInfo" % json.dumps(list(DRA_TYPES)))
    draCells, dropped = [], []
    for r in sorted(dra, key=lambda r: r["bodyId"]):
        info = json.loads(r["roiInfo"]) if isinstance(r["roiInfo"], str) else (r["roiInfo"] or {})
        t = top_column(info)
        if t is None: dropped.append({"bodyId": r["bodyId"], "type": r["type"]}); continue
        draCells.append({"bodyId": r["bodyId"], "type": r["type"], "side": t[1], "col": [t[2], t[3]], "synapses": t[0]})
    draCols = {s: [list(c) for c in sorted({tuple(c["col"]) for c in draCells if c["side"] == s})] for s in ("R", "L")}
    doc = {"schema": 1, "dataset": DATASET, "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
           "license": "CC-BY-4.0 as declared by the Neuprint server for this dataset (not independently re-confirmed)", "citation": "Janelia FlyEM male-cns connectome, via Neuprint (neuprint.janelia.org)",
           "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 46",
           "units": "male-cns's own medulla hex indices [assignedOlHex1, assignedOlHex2] as the server gives them (the ME_<side>_col_x_y ROI names use the same); NOT converted to Zhao's convention",
           "mi1Columns": lattice, "mi1Counts": counts, "mi1OtherSides": other,
           "draTypes": list(DRA_TYPES), "draColumns": draCols, "draCells": draCells, "draDropped": dropped}
    with open(a.out, "w") as f: json.dump(doc, f, separators=(",", ":")); f.write("\n")
    print("wrote", a.out, "| Mi1", json.dumps(counts), "| DRA cells", len(draCells), "dropped", len(dropped), "| DRA columns R", len(draCols["R"]), "L", len(draCols["L"]))

if __name__ == "__main__": main()
