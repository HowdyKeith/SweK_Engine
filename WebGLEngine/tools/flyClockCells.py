#!/usr/bin/env python3
# WebGLEngine/tools/flyClockCells.py -- STAGE 20: the names, sides and transmitters of the male's clock cells. Registered first: brain/FLY_DAY_DEMO_WIP.md section 46.
#   python3 -I tools/flyClockCells.py --annotations <body-annotations-...feather> --neurotransmitters <body-neurotransmitters-...feather> --out vendor/male-cns/clock-circuit.json
# Reads the release's two tables of cells, never its table of synapses. Prints how many cells it wrote, and nothing about the day.
# Gate: tools/ship/flyClock-selfcheck.mjs.
import argparse, collections, hashlib, json, sys
TYPES = ["s-LNv", "l-LNv", "5thsLNv_LNd6", "LNd_b", "LNd_c", "DN1a", "DN1pA", "DN1pB", "LPN_a", "LPN_b"]

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    a = ap.parse_args()
    import pyarrow.feather as pf
    sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
    rows = pf.read_table(a.annotations, columns=["bodyId", "type", "somaSide", "superclass"]).to_pylist()
    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"]).to_pydict()
    nt = dict(zip(nt["body"], nt["consensus_nt"]))
    if len({r["bodyId"] for r in rows}) != len(rows): sys.exit("a body is in the annotations twice")
    cells = [[r["bodyId"], r["type"], r["somaSide"], nt.get(r["bodyId"])] for r in sorted(rows, key=lambda r: r["bodyId"]) if r["type"] in TYPES]
    by = collections.Counter(c[1] for c in cells)
    out = {"what": "the male's clock cells, by the release's own names (fly day stage 20, section 46)", "dataset": "male-cns:v1.0", "license": "CC BY 4.0",
           "sources": {"annotations": sha(a.annotations), "neurotransmitters": sha(a.neurotransmitters)},
           "columns": {"cells": ["bodyId", "type", "somaSide", "consensus_nt"]}, "counts": dict(sorted(by.items())), "cells": cells}
    with open(a.out, "w", encoding="utf8", newline="\n") as f: f.write(json.dumps(out, separators=(",", ":")).replace("],[", "],\n[") + "\n")
    print(f"{len(cells)} clock cells in {len(by)} types")

main()
