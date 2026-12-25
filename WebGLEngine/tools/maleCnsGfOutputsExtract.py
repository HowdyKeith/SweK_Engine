#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsGfOutputsExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyGfJump-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 29 (committed at 4000c34c7, before this file existed).
#
# EVERY OUTPUT ROW OF THE TWO GIANT FIBERS, AND EVERY OUTPUT ROW OF THE CELLS THEY REACH WHOSE TYPE MATCHES --via, OUT OF THE MALE-CNS RELEASE TABLES (fly day stage 16, 29.2). The Giant Fibers are
# the two bodies whose type is --gf (DNp01), found as tools/maleCnsGfInputs.py finds them. An OUTPUT is a body with a row FROM one of them in the weights. For each target it writes:
#   its annotation (type, instance, somaSide, rootSide, statusLabel), or all five none when the annotations do not hold it;
#   the weights table's type_post (typePost), which stands in where the annotation has no type;
#   its PREDICTED transmitter (`nt`, the release's consensus_nt), none where the transmitter table has no row or no consensus;
#   its own input in the table: inSynapses, the sum of the weights of every row onto it, and inRows, how many rows those are.
# The VIA cells are the targets whose type matches --via by 29.2's rule (upper-cased, spaces and underscores dropped: the name is the key, or starts with the key and then a digit or a single letter).
# For them it writes every row OUT of them, and each of those targets' annotation and transmitter (no own input: 29.2's two-step divides by the via cell's input, not its target's).
#
#   python3 -I tools/maleCnsGfOutputsExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --gf DNp01 --via PSI --name "..." --out <file>.json
#
# Needs pyarrow. It reads the weights three times, a record batch at a time (the release's file is 25 million rows): the rows out of the Giant Fibers, then every row onto a target (for its own input),
# then the rows out of the via cells. The Giant Fibers, the targets and the via cells come out sorted by bodyId, and the rows sorted by (pre, post).
# It STOPS (exit 2), writing nothing, when --gf or --via is empty; when the annotations do not hold exactly two bodies of that type; when no row is out of them; when a Giant Fiber, a target or a via
# cell's target is in the annotations twice; when any of them is in the transmitter table twice; or when a target's rows give two type_post.
# It prints how many Giant Fibers, rows, targets (and how many the annotations do not hold), via cells and rows out of them, and how many rows were read: no weight.
# WHAT IT DOES NOT DO: download anything (the three tables are fetched by hand and checked by sha256: tools/flyGfJumpFetch.mjs), or judge the licence (PROVENANCE.md).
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
    print(f"[maleCnsGfOutputsExtract] STOP: {msg}")
    sys.exit(2)

def norm(name):
    """29.2's normal form of a type name: upper case, spaces and underscores dropped."""
    return "".join(c for c in str(name).upper() if c not in " _") if name is not None else ""

def matches(name, key):
    """29.2's match: the normal form is the key, or the key and then a digit, or the key and then one letter that no letter follows."""
    n, k = norm(name), norm(key)
    if not k or not n.startswith(k): return False
    rest = n[len(k):]
    return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    ap.add_argument("--gf", default=""); ap.add_argument("--via", default=""); ap.add_argument("--name", default="")
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    if not a.gf: stop("give --gf")
    if not a.via: stop("give --via")

    ann = pf.read_table(a.annotations, columns=["bodyId"] + list(FIELDS)).to_pydict()
    count, rows = {}, {}
    for b, *v in zip(ann["bodyId"], *(ann[k] for k in FIELDS)):
        count[b] = count.get(b, 0) + 1; rows[b] = tuple(v)
    gfs = sorted({b for b, t in zip(ann["bodyId"], ann["type"]) if t == a.gf})
    if len(gfs) != 2: stop(f"the annotations hold {len(gfs)} bodies of type {a.gf}, not two")
    if any(count[b] > 1 for b in gfs): stop("a Giant Fiber is in the annotations twice")
    gfset = pa.array(gfs, type=pa.int64())

    reader = ipc.open_file(pa.memory_map(a.weights)); outOf = []; seen = 0; tpost = {}
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=gfset))
        for pre, post, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_post").to_pylist()):
            if post in tpost and tpost[post] != t: stop("a target's rows give two type_post")
            tpost[post] = t; outOf.append([pre, post, w])
    if not outOf: stop(f"no row is out of the bodies of type {a.gf}")
    outOf.sort()
    ids = sorted(tpost)
    if any(count.get(b, 0) > 1 for b in ids): stop("a target is in the annotations twice")
    idset = pa.array(ids, type=pa.int64())

    def typeOf(b): return (rows[b][0] if b in rows else None) or tpost.get(b)
    via = sorted(b for b in ids if matches(typeOf(b), a.via))
    viaset = pa.array(via, type=pa.int64())

    insyn, inrows = {b: 0 for b in ids}, {b: 0 for b in ids}
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k)
        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=idset))
        for post, w in zip(f.column("body_post").to_pylist(), f.column("weight").to_pylist()):
            insyn[post] += w; inrows[post] += 1

    viaRows, vpost = [], {}
    if via:
        for k in range(reader.num_record_batches):
            bt = reader.get_batch(k)
            f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=viaset))
            for pre, post, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_post").to_pylist()):
                if post in vpost and vpost[post] != t: stop("a via cell's target's rows give two type_post")
                vpost[post] = t; viaRows.append([pre, post, w])
        viaRows.sort()
    vids = sorted(vpost)
    if any(count.get(b, 0) > 1 for b in vids): stop("a via cell's target is in the annotations twice")

    want = pa.array(sorted(set(ids) | set(gfs) | set(vids)), type=pa.int64())
    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"])
    nt = nt.filter(pc.is_in(nt.column("body"), value_set=want)).to_pydict()
    nts = {}
    for b, c in zip(nt["body"], nt["consensus_nt"]):
        if b in nts: stop("a Giant Fiber, a target or a via cell's target is in the transmitter table twice")
        nts[b] = c

    def annotation(b): return dict(zip(FIELDS, rows[b])) if b in rows else dict.fromkeys(FIELDS)
    unannotated = sum(1 for b in ids if b not in rows)
    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", "name": a.name, "gfType": a.gf, "viaKey": a.via,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},
        "gfCount": len(gfs), "rowCount": len(outOf), "targetCount": len(ids), "unannotated": unannotated, "viaCount": len(via), "viaRowCount": len(viaRows), "viaTargetCount": len(vids),
        "gfs": [{"bodyId": b, **annotation(b), "nt": nts.get(b)} for b in gfs],
        "rows": outOf,
        "targets": [{"bodyId": b, **annotation(b), "typePost": tpost[b], "nt": nts.get(b), "inSynapses": insyn[b], "inRows": inrows[b]} for b in ids],
        "via": via,
        "viaRows": viaRows,
        "viaTargets": [{"bodyId": b, **annotation(b), "typePost": vpost[b], "nt": nts.get(b)} for b in vids],
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsGfOutputsExtract] {a.out}: {len(gfs)} Giant Fibers ({a.gf}), {len(outOf)} rows out of them onto {len(ids)} targets ({unannotated} not in the annotations);"
          f" {len(via)} via cells ({a.via}) with {len(viaRows)} rows onto {len(vids)} targets, of {seen} rows read three times")

main()
