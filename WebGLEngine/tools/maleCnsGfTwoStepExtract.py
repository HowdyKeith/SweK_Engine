#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsGfTwoStepExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfTwoStep-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 24 (committed at 2414fcdbf, before this file existed).
#
# EVERY INPUT ROW OF THE TWO GIANT FIBERS, AND EACH INPUT'S OWN INPUT, OUT OF THE MALE-CNS RELEASE TABLES (fly day stage 12a'', 24.2). The Giant Fibers are the two bodies whose type is --gf (DNp01),
# found as tools/maleCnsGfInputs.py (FOLLOW-UP 1) finds them. An input is a body with a row onto one of them in the weights table. For each input it writes:
#   its annotation (type, instance, somaSide, rootSide, statusLabel), or all five none when the annotations do not hold it;
#   the weights table's type_pre (typePre), which tools/maleCnsGfInputs.py falls back on where the annotation has no type;
#   its PREDICTED transmitter (`nt`, the release's consensus_nt), none where the transmitter table has no row or no consensus;
#   its own input in the table: inSynapses, the sum of the weights of every row onto it, and inRows, how many rows those are.
#
#   python3 -I tools/maleCnsGfTwoStepExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --gf DNp01 --name "..." --out <file>.json
#
# Needs pyarrow. It reads the weights twice, a record batch at a time (the release's file is 25 million rows): first the rows onto the Giant Fibers, then every row onto an input.
# The Giant Fibers and the inputs come out sorted by bodyId, and the rows sorted by (pre, post).
# It STOPS (exit 2), writing nothing, when --gf is empty; when the annotations do not hold exactly two bodies of that type; when no row is onto them; when a Giant Fiber or an input is in the annotations
# twice; when an input or a Giant Fiber is in the transmitter table twice; or when an input's rows give two type_pre.
# It prints how many Giant Fibers, rows, inputs (and how many of them the annotations do not hold) and rows read: no weight.
# WHAT IT DOES NOT DO: download anything (the three tables are fetched by hand and checked by sha256: tools/flyGfTwoStepFetch.mjs), or judge the licence (PROVENANCE.md).
import argparse, datetime, hashlib, json, os, sys

SERVER = "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/"
FIELDS = ("type", "instance", "somaSide", "rootSide", "statusLabel")

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def stop(msg):
    print(f"[maleCnsGfTwoStepExtract] STOP: {msg}")
    sys.exit(2)

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    ap.add_argument("--gf", default=""); ap.add_argument("--name", default="")
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    if not a.gf: stop("give --gf")

    ann = pf.read_table(a.annotations, columns=["bodyId"] + list(FIELDS)).to_pydict()
    count, rows = {}, {}
    for b, *v in zip(ann["bodyId"], *(ann[k] for k in FIELDS)):
        count[b] = count.get(b, 0) + 1; rows[b] = tuple(v)
    gfs = sorted({b for b, t in zip(ann["bodyId"], ann["type"]) if t == a.gf})
    if len(gfs) != 2: stop(f"the annotations hold {len(gfs)} bodies of type {a.gf}, not two")
    if any(count[b] > 1 for b in gfs): stop("a Giant Fiber is in the annotations twice")
    gfset = pa.array(gfs, type=pa.int64())

    reader = ipc.open_file(pa.memory_map(a.weights)); onto = []; seen = 0; tpre = {}
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=gfset))
        for pre, post, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_pre").to_pylist()):
            if pre in tpre and tpre[pre] != t: stop("an input's rows give two type_pre")
            tpre[pre] = t; onto.append([pre, post, w])
    if not onto: stop(f"no row is onto the bodies of type {a.gf}")
    onto.sort()
    ids = sorted(tpre)
    if any(count.get(b, 0) > 1 for b in ids): stop("an input is in the annotations twice")
    idset = pa.array(ids, type=pa.int64())

    want = pa.array(sorted(set(ids) | set(gfs)), type=pa.int64())
    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"])
    nt = nt.filter(pc.is_in(nt.column("body"), value_set=want)).to_pydict()
    nts = {}
    for b, c in zip(nt["body"], nt["consensus_nt"]):
        if b in nts: stop("an input or a Giant Fiber is in the transmitter table twice")
        nts[b] = c

    insyn, inrows = {b: 0 for b in ids}, {b: 0 for b in ids}
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k)
        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=idset))
        for post, w in zip(f.column("body_post").to_pylist(), f.column("weight").to_pylist()):
            insyn[post] += w; inrows[post] += 1

    def annotation(b): return dict(zip(FIELDS, rows[b])) if b in rows else dict.fromkeys(FIELDS)
    unannotated = sum(1 for b in ids if b not in rows)
    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", "name": a.name, "gfType": a.gf,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},
        "gfCount": len(gfs), "rowCount": len(onto), "inputCount": len(ids), "unannotated": unannotated,
        "gfs": [{"bodyId": b, **annotation(b), "nt": nts.get(b)} for b in gfs],
        "rows": onto,
        "inputs": [{"bodyId": b, **annotation(b), "typePre": tpre[b], "nt": nts.get(b), "inSynapses": insyn[b], "inRows": inrows[b]} for b in ids],
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsGfTwoStepExtract] {a.out}: {len(gfs)} Giant Fibers ({a.gf}), {len(onto)} rows onto them from {len(ids)} inputs ({unannotated} not in the annotations), each input's own input summed,"
          f" of {seen} rows read twice")

main()
