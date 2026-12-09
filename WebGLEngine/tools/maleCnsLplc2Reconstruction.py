#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsLplc2Reconstruction.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (its output is read by brain/lplc2Population.mjs read127, gated in
# brain/lplc2Population-selfcheck.mjs section 45 on fixtures)
#
# IS THE LEFT'S DIFFERENCE THE RECONSTRUCTION? (Part 127 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written; round 5, fly-left-reconstruction-check):
#   - every LPLC2 cell of the committed sub-field files (the right's 91, the left's 94): post, pre, upstream, size, status, statusLabel, somaSide, and from roiInfo the
#     post of LOP(R), LOP(L), LO(R) and LO(L) (the read takes the cell's own side's);
#   - the control: every T4a to T4d and T5a to T5d cell, with its LOP(R) and LOP(L) post (the read gives a cell the side where it has more);
#   - the dataset's own post and pre totals for LOP(R), LOP(L), LO(R) and LO(L).
# A cell missing from the server, a cell without its own side's LOP entry, or a T4/T5 type with no cell STOPS the fetch: nothing is written.
#
#   python3 tools/maleCnsLplc2Reconstruction.py --out vendor/male-cns/lplc2-reconstruction.json
#
# READ-ONLY. NO TOKEN IS READ, TYPED OR WRITTEN HERE: the session's network proxy supplies the credential for neuprint.janelia.org. Prints only what it wrote and how many rows.
import argparse, datetime, json, os, time
import requests

SERVER, DATASET = "https://neuprint.janelia.org", "male-cns:v1.0"
HERE = os.path.dirname(os.path.realpath(__file__)); ENG = os.path.dirname(HERE)
TYPES = ["T4a", "T4b", "T4c", "T4d", "T5a", "T5b", "T5c", "T5d"]
ROIS = ["LOP(R)", "LOP(L)", "LO(R)", "LO(L)"]

def cypher(q, retries=4):
    for i in range(retries):
        try:
            r = requests.post(SERVER + "/api/custom/custom", json={"cypher": q, "dataset": DATASET}, timeout=600)
            if r.status_code in (401, 403): raise SystemExit("HTTP %d: no access: stop" % r.status_code)
            if r.status_code >= 500 or r.status_code == 429: time.sleep(10 * (i + 1)); continue
            r.raise_for_status(); d = r.json(); return [dict(zip(d["columns"], row)) for row in d["data"]]
        except requests.exceptions.RequestException:
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))
    raise RuntimeError("no answer")

def bodies(name):
    return sorted(c["bodyId"] for c in json.load(open(os.path.join(ENG, "vendor", "male-cns", name)))["cells"])

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); a = ap.parse_args()
    lplc2 = {}
    for side, name in (("R", "lplc2-lop-subfields.json"), ("L", "lplc2-lop-subfields-left.json")):
        ids = bodies(name)
        rows = cypher("MATCH (n:Neuron) WHERE n.bodyId IN [%s] WITH n, apoc.convert.fromJsonMap(n.roiInfo) AS ri "
                      "RETURN n.bodyId AS bodyId, n.type AS type, n.somaSide AS somaSide, n.post AS post, n.pre AS pre, n.upstream AS upstream, n.size AS size, "
                      "n.status AS status, n.statusLabel AS statusLabel, ri['LOP(R)'].post AS lopR, ri['LOP(L)'].post AS lopL, ri['LO(R)'].post AS loR, ri['LO(L)'].post AS loL"
                      % ", ".join(str(b) for b in ids))
        got = {r["bodyId"]: r for r in rows}
        missing = [b for b in ids if b not in got]
        if missing: raise SystemExit("STOPPED: %d %s cell(s) not on the server (%s): nothing written" % (len(missing), side, missing[:5]))
        own = "lopR" if side == "R" else "lopL"
        bare = [b for b in ids if got[b][own] is None]
        if bare: raise SystemExit("STOPPED: %d %s cell(s) without their own side's LOP entry (%s): nothing written" % (len(bare), side, bare[:5]))
        lplc2[side] = [got[b] for b in ids]
    control = []
    for t in TYPES:
        rows = cypher("MATCH (n:Neuron) WHERE n.type = '%s' WITH n, apoc.convert.fromJsonMap(n.roiInfo) AS ri "
                      "RETURN n.bodyId AS bodyId, coalesce(ri['LOP(R)'].post, 0) AS lopR, coalesce(ri['LOP(L)'].post, 0) AS lopL ORDER BY n.bodyId" % t)
        if not rows: raise SystemExit("STOPPED: no %s cell on the server: nothing written" % t)
        control += [[r["bodyId"], TYPES.index(t), r["lopR"], r["lopL"]] for r in rows]
    meta = cypher("MATCH (m:Meta) RETURN m.roiInfo AS r")
    if len(meta) != 1: raise SystemExit("STOPPED: %d Meta nodes, not one: nothing written" % len(meta))
    ri = meta[0]["r"] or {}
    if isinstance(ri, str): ri = json.loads(ri)
    if not all(k in ri for k in ROIS): raise SystemExit("STOPPED: the dataset's ROI totals lack one of %s: nothing written" % ROIS)
    rois = {k: {"post": ri[k].get("post"), "pre": ri[k].get("pre")} for k in ROIS}
    doc = {"schema": 1, "dataset": DATASET, "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
           "license": "CC-BY-4.0 as declared by the Neuprint server for this dataset (not independently re-confirmed)", "citation": "Janelia FlyEM male-cns connectome, via Neuprint (neuprint.janelia.org)",
           "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 127",
           "rule": "lplc2: the cells of the committed sub-field files, each with the server's post, pre, upstream, size, status, statusLabel, somaSide and roiInfo post of LOP(R), LOP(L), LO(R), LO(L) (null where absent); "
                   "control: every cell of the types listed, [bodyId, type index, LOP(R) post, LOP(L) post] (0 where absent); rois: the dataset's Meta roiInfo post and pre",
           "lplc2": lplc2, "control": {"types": TYPES, "cells": control}, "rois": rois}
    with open(a.out, "w") as f: json.dump(doc, f, separators=(",", ":")); f.write("\n")
    print("wrote", a.out, "| LPLC2 cells R %d, L %d | control cells %d | ROI totals %d" % (len(lplc2["R"]), len(lplc2["L"]), len(control), len(rois)))

if __name__ == "__main__": main()
