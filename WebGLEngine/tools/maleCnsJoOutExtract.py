#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsJoOutExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyJoOut-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 23 (committed at 61ff0b841, before this file existed).
#
# EVERY OUTPUT SYNAPSE OF THE JOHNSTON'S ORGAN CELLS, ONTO ANY BODY, OUT OF THE MALE-CNS RELEASE TABLES (fly day stage 12a', 23.2). After tools/maleCnsEarExtract.py (left as it is), with one change:
# the edges are taken by their SOURCE alone. A row of the weights table is kept when its presynaptic body is one of the cells (every body whose type begins with --prefix), whatever its target, and
# each target is written with its annotation (type, instance, somaSide, rootSide), or with all four none when the annotations do not hold it.
#
#   python3 -I tools/maleCnsJoOutExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --prefix JO- --name "..." --out <file>.json
#
# Needs pyarrow. It reads the weights a record batch at a time (the release's file is 25 million rows) and keeps only the rows whose source is a cell.
# The cells come out sorted by type, then bodyId, each with its rootSide, somaSide, statusLabel and PREDICTED transmitter (`nt`, the release's consensus_nt) and its cell type's confidence, as
# tools/maleCnsEarExtract.py writes them; the edges sorted by (from, to); the targets sorted by bodyId.
# It STOPS (exit 2), writing nothing, when the prefix is empty, when it takes no cell, or when a cell or a target is in the annotations twice.
# It prints how many cells, edges, targets (and how many of them the annotations do not hold) and rows: no weight.
# WHAT IT DOES NOT DO: download anything (the three tables are fetched by hand and checked by sha256: tools/flyJoOutFetch.mjs), or judge the licence (PROVENANCE.md).
import argparse, datetime, hashlib, json, os, sys

SERVER = "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/"

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def stop(msg):
    print(f"[maleCnsJoOutExtract] STOP: {msg}")
    sys.exit(2)

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    ap.add_argument("--prefix", default=""); ap.add_argument("--name", default="")
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    if not a.prefix: stop("give --prefix")

    ann = pf.read_table(a.annotations, columns=["bodyId", "type", "instance", "somaSide", "rootSide", "statusLabel"]).to_pydict()
    count, rows, cells = {}, {}, []
    for b, t, i, s, r, l in zip(ann["bodyId"], ann["type"], ann["instance"], ann["somaSide"], ann["rootSide"], ann["statusLabel"]):
        count[b] = count.get(b, 0) + 1; rows[b] = (t, i, s, r)
        if isinstance(t, str) and t.startswith(a.prefix): cells.append((t, b, i, s, r, l))
    if not cells: stop(f"no cell in the annotations for {a.prefix}")
    cells.sort(key=lambda x: (x[0], x[1]))
    ids = [x[1] for x in cells]
    if any(count[b] > 1 for b in ids): stop("a cell is in the annotations twice")
    idset = pa.array(ids, type=pa.int64())

    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt", "celltype_predicted_nt_confidence"])
    nt = nt.filter(pc.is_in(nt.column("body"), value_set=idset)).to_pydict()
    nts = {b: (c, None if q is None else round(q, 3)) for b, c, q in zip(nt["body"], nt["consensus_nt"], nt["celltype_predicted_nt_confidence"])}

    reader = ipc.open_file(pa.memory_map(a.weights)); edges = []; seen = 0
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=idset))
        for pre, post, w in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist()): edges.append([pre, post, w])
    edges.sort()

    posts = sorted(set(e[1] for e in edges))
    if any(count.get(b, 0) > 1 for b in posts): stop("a target is in the annotations twice")
    targets = [{"bodyId": b, "type": rows[b][0], "instance": rows[b][1], "somaSide": rows[b][2], "rootSide": rows[b][3]} if b in rows
               else {"bodyId": b, "type": None, "instance": None, "somaSide": None, "rootSide": None} for b in posts]
    unannotated = sum(1 for b in posts if b not in rows)

    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", "name": a.name, "prefix": a.prefix,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},
        "cellCount": len(ids), "edgeCount": len(edges), "targetCount": len(targets), "unannotated": unannotated,
        "cells": [{"bodyId": b, "type": t, "instance": i, "somaSide": s, "rootSide": r, "statusLabel": l, "nt": nts.get(b, (None, None))[0], "ntConfidence": nts.get(b, (None, None))[1]}
                  for t, b, i, s, r, l in cells],
        "edges": edges,
        "targets": targets,
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsJoOutExtract] {a.out}: {len(ids)} cells ({a.prefix}), {len(edges)} edges out of them onto {len(targets)} targets ({unannotated} not in the annotations), of {seen} rows read")

main()
