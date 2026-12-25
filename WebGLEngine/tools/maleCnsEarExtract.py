#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsEarExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyEar-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 21 (committed at a6d049ed7, before this file existed).
#
# THE EAR'S CIRCUIT OUT OF THE MALE-CNS RELEASE TABLES, WITH NO TOKEN (fly day stage 12a, 21.2). After tools/maleCnsFlatExtract.py (left as it is), with three changes:
#   * it also takes cell types by PREFIX (--prefixes JO-,pC1_ takes every type that begins with one of them, as the annotations spell it);
#   * it keeps each body's rootSide as well as its somaSide, and its statusLabel. A Johnston's organ (JO) body has no soma in the brain: 21.2 takes its side from its rootSide;
#   * the transmitter table is required: each body's PREDICTED transmitter (`nt`, the release's consensus_nt) and its cell type's confidence (`ntConfidence`), as maleCnsFlatExtract writes them.
#
#   python3 -I tools/maleCnsEarExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --prefixes JO-,pC1_ --types CB1078,DNp01 --name "..." --out <file>.json
#
# Needs pyarrow. It reads the weights a record batch at a time (the release's file is 25 million rows) and keeps only the rows whose two ends are both in the set.
# The neurons come out sorted by the selector that took them (the prefixes first, in the order given, then the types, in the order given), then by type, then by bodyId; the edges sorted by (from, to).
# It STOPS (exit 2), writing nothing, when no selector is given, when a selector takes no cell, or when a body is in the annotations twice.
# It prints how many cells each selector took, and how many edges and rows: no weight.
# WHAT IT DOES NOT DO: download anything (the three tables are fetched by hand and checked by sha256: tools/flyEarFetch.mjs), choose the cells (the caller's), or judge the licence (PROVENANCE.md).
import argparse, datetime, hashlib, json, os, sys

SERVER = "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/"

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def stop(msg):
    print(f"[maleCnsEarExtract] STOP: {msg}")
    sys.exit(2)

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    ap.add_argument("--types", default=""); ap.add_argument("--prefixes", default=""); ap.add_argument("--name", default="")
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    prefixes = [p for p in a.prefixes.split(",") if p]; types = [t for t in a.types.split(",") if t]
    if not prefixes and not types: stop("give --prefixes and/or --types")
    sel = [("prefix", p) for p in prefixes] + [("type", t) for t in types]

    def which(t):
        if not isinstance(t, str): return None
        for k, (kind, v) in enumerate(sel):
            if (kind == "prefix" and t.startswith(v)) or (kind == "type" and t == v): return k
        return None

    ann = pf.read_table(a.annotations, columns=["bodyId", "type", "instance", "somaSide", "rootSide", "statusLabel"]).to_pydict()
    rows = []
    for b, t, i, s, r, l in zip(ann["bodyId"], ann["type"], ann["instance"], ann["somaSide"], ann["rootSide"], ann["statusLabel"]):
        k = which(t)
        if k is not None: rows.append((k, t, b, i, s, r, l))
    rows.sort(key=lambda x: (x[0], x[1], x[2]))
    took = [sum(1 for x in rows if x[0] == k) for k in range(len(sel))]
    empty = [v for (_, v), n in zip(sel, took) if n == 0]
    if empty: stop(f"no cell in the annotations for {', '.join(empty)}")
    ids = [x[2] for x in rows]
    if len(set(ids)) != len(ids): stop("a body is in the annotations twice")
    idset = pa.array(ids, type=pa.int64())

    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt", "celltype_predicted_nt_confidence"])
    nt = nt.filter(pc.is_in(nt.column("body"), value_set=idset)).to_pydict()
    nts = {b: (c, None if q is None else round(q, 3)) for b, c, q in zip(nt["body"], nt["consensus_nt"], nt["celltype_predicted_nt_confidence"])}

    reader = ipc.open_file(pa.memory_map(a.weights)); edges = []; seen = 0
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        m = pc.and_(pc.is_in(bt.column("body_pre"), value_set=idset), pc.is_in(bt.column("body_post"), value_set=idset))
        f = bt.filter(m)
        for pre, post, w in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist()): edges.append([pre, post, w])
    edges.sort()

    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", "name": a.name, "prefixes": prefixes, "types": types,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},
        "neuronCount": len(ids), "edgeCount": len(edges),
        "neurons": [{"bodyId": b, "type": t, "instance": i, "somaSide": s, "rootSide": r, "statusLabel": l, "nt": nts.get(b, (None, None))[0], "ntConfidence": nts.get(b, (None, None))[1]}
                    for _, t, b, i, s, r, l in rows],
        "edges": edges,
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsEarExtract] {a.out}: {len(ids)} neurons ({', '.join(f'{v} {n}' for (_, v), n in zip(sel, took))}), {len(edges)} edges among them, of {seen} rows read")

main()
