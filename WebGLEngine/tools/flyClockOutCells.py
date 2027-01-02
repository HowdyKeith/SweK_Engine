# WebGLEngine/tools/flyClockOutCells.py -- STAGE 20c (brain/FLY_DAY_DEMO_WIP.md section 48): the clock's read-out cells, from the male-CNS annotation table alone.
# Takes the cells of three read-outs by the table's own fields, with no paper and no hand-made list: DN every cell whose superclass is descending_neuron, EXR every cell whose type begins ExR, PC1 every cell whose type begins pC1.
# Writes vendor/male-cns/readout-cells.json with the same provenance shape as clock-circuit.json, so the gate can check the source hashes match the ones the taste circuit was built from.
#
# Run: python3 -I tools/flyClockOutCells.py --annotations <body-annotations.feather> --out vendor/male-cns/readout-cells.json
import argparse, hashlib, json, sys
import pyarrow.feather as pf

GROUPS = (("DN", "superclass", "descending_neuron"), ("EXR", "type", "ExR"), ("PC1", "type", "pC1"))

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--annotations", required=True)
    ap.add_argument("--out", required=True)
    a = ap.parse_args()
    rows = pf.read_table(a.annotations, columns=["bodyId", "type", "somaSide", "superclass"]).to_pylist()
    out, seen = {}, set()
    for name, field, want in GROUPS:
        l = []
        for r in rows:
            v = r[field]
            if v is None:
                continue
            hit = (v == want) if field == "superclass" else str(v).startswith(want)
            if not hit:
                continue
            if r["bodyId"] in seen:                       # a cell belongs to one read-out only, the first that claims it
                continue
            seen.add(r["bodyId"])
            l.append({"bodyId": int(r["bodyId"]), "type": str(r["type"]) if r["type"] is not None else None, "side": r["somaSide"], "superclass": r["superclass"]})
        l.sort(key=lambda x: x["bodyId"])
        out[name] = l
        print(f"{name}: {len(l)} cells", file=sys.stderr)
    doc = {"note": "brain/FLY_DAY_DEMO_WIP.md section 48 (stage 20c): the clock's read-out cells, by the male-CNS annotation table's own superclass and type fields. No paper names these cells here.",
           "rules": [{"group": n, "field": f, "match": ("equals" if f == "superclass" else "starts with"), "value": w} for n, f, w in GROUPS],
           "sources": {"annotations": sha256(a.annotations)},   # the same shape and the same file as vendor/male-cns/clock-circuit.json, so the gate can check they agree
           "counts": {n: len(l) for n, l in out.items()}, "cells": out}
    with open(a.out, "w", encoding="utf8") as f:
        json.dump(doc, f, indent=1, sort_keys=False)
        f.write("\n")
    print(f"wrote {a.out}", file=sys.stderr)

main()
