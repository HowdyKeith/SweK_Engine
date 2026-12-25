#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsWindExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyWindAnt-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 30 (committed at dcfc7fdcb, before this file existed).
#
# WHERE THE WIND CELLS OF THE EAR SEND, AND WHAT REACHES THE CELL THAT STEERS WALKING, OUT OF THE MALE-CNS RELEASE TABLES (fly day stage 17a, 30.2). Three groups of cells, found by 30.2's match rule
# on the annotations' type (upper-cased, spaces, hyphens and underscores dropped; the name is the key, or the key and digits, or the key and one letter):
#   --wind JO-C,JO-E     the Johnston's organ cells 30.1 remembers as the wind ones. If the release names none, the file says so and the read's NAMED row misses: THIS IS NOT A STOP.
#   --hear JO-A,JO-B     the hearing ones, for 30.3's SPLIT row (the same body may match both: that is SPLIT's question, not an error).
#   --target DNa02       the turning descending neuron, matched EXACTLY (the normal form of the type is the key), the steering cell stage 4a already drives.
#   --reported PFL3,...  30.2's reported-only groups: counted and measured, never a row.
# For every cell the wind or hearing cells reach (a MIDDLE cell) it writes the annotation, the weights table's type_post, the predicted transmitter, its own input (inSynapses, inRows), how many
# synapses each group gives it from each side of the body, and its own rows onto the target and reported cells. The target and reported cells get their annotation, transmitter and own input, and the
# twenty largest input types of each target cell. The read (tools/flyDayStage17Agg.mjs) computes 30.2's D1 and D2 from this; the extract computes no measure and prints no weight.
#
#   python3 -I tools/maleCnsWindExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --wind JO-C,JO-E --hear JO-A,JO-B --target DNa02 --reported PFL3,hDeltaC,hDeltaK,WPN --name "..." --out <file>.json
#
# Needs pyarrow. It reads the weights TWICE, a record batch at a time (the release's file is 25 million rows): the rows out of the wind and hearing cells, then every row onto a middle, target or
# reported cell. Cells come out sorted by bodyId. It also writes every annotated type whose name starts with JO, with its cell count a side, so that a missed NAMED row says what the release does name.
# It STOPS (exit 2), writing nothing, when --wind, --hear or --target is empty; when the annotations hold no body at all; when a wind, hearing, middle, target or reported cell is in the annotations
# twice, or in the transmitter table twice; when a middle cell's rows give two type_post; when a row out of a group has a weight below 1; or when the weights table holds no row.
# It prints how many cells each group has, how many rows and middles, and how many rows were read: no weight, no measure.
# WHAT IT DOES NOT DO: download anything (the three tables are fetched by hand and checked by sha256: tools/flyWindAntFetch.mjs), or judge the licence (PROVENANCE.md).
import argparse, datetime, hashlib, json, os, sys

SERVER = "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/"
FIELDS = ("type", "instance", "somaSide", "rootSide", "statusLabel")
TOP = 20

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def stop(msg):
    print(f"[maleCnsWindExtract] STOP: {msg}")
    sys.exit(2)

def norm(name):
    """30.2's normal form of a type name: upper case, spaces, hyphens and underscores dropped."""
    return "".join(c for c in str(name).upper() if c not in " -_") if name is not None else ""

def matches(name, key):
    """30.2's match: the normal form is the key, or the key and then digits, or the key and then one letter that no letter follows."""
    n, k = norm(name), norm(key)
    if not k or not n.startswith(k): return False
    rest = n[len(k):]
    return rest == "" or rest.isdigit() or (len(rest) == 1 and rest.isalpha())

def keys(s):
    return [k for k in (p.strip() for p in s.split(",")) if k]

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    for k in ("--wind", "--hear", "--target", "--reported", "--name"): ap.add_argument(k, default="")
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    wind_keys, hear_keys, rep_keys = keys(a.wind), keys(a.hear), keys(a.reported)
    if not wind_keys: stop("give --wind")
    if not hear_keys: stop("give --hear")
    if not a.target.strip(): stop("give --target")

    ann = pf.read_table(a.annotations, columns=["bodyId"] + list(FIELDS)).to_pydict()
    if not ann["bodyId"]: stop("the annotations hold no body")
    count, rows = {}, {}
    for b, *v in zip(ann["bodyId"], *(ann[k] for k in FIELDS)):
        count[b] = count.get(b, 0) + 1; rows[b] = tuple(v)

    def side(b):                                                                   # 29's rule: the soma's side, else the root's, else none
        t = rows.get(b)
        return (t and ((isinstance(t[2], str) and t[2]) or (isinstance(t[3], str) and t[3]))) or "none"

    jo_types = {}                                                                  # every annotated type whose normal form starts with JO, so a missed NAMED row says what the release does name
    for b, t in zip(ann["bodyId"], ann["type"]):
        if isinstance(t, str) and norm(t).startswith("JO"):
            s = jo_types.setdefault(t, {})
            s[side(b)] = s.get(side(b), 0) + 1

    def group(ks, exact=False):
        hit = (lambda t: any(norm(t) == norm(k) for k in ks)) if exact else (lambda t: any(matches(t, k) for k in ks))
        return sorted({b for b, t in zip(ann["bodyId"], ann["type"]) if hit(t)})

    wind, hear = group(wind_keys), group(hear_keys)
    target = group([a.target.strip()], exact=True)
    reported = {k: group([k]) for k in rep_keys}
    for name, ids in (("a wind cell", wind), ("a hearing cell", hear), ("a target cell", target), *((f"a {k} cell", v) for k, v in reported.items())):
        if any(count.get(b, 0) > 1 for b in ids): stop(f"{name} is in the annotations twice")
    sources = sorted(set(wind) | set(hear))
    srcset = pa.array(sources, type=pa.int64())

    windset, hearset = set(wind), set(hear)
    seen = 0; tpost = {}; fromG = {}; pairs = {"wind": 0, "hear": 0}                # fromG[post][group][side] = synapses; pairs counts the (sender, target) pairs of each group
    reader = ipc.open_file(pa.memory_map(a.weights))
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        if not sources: continue
        f = bt.filter(pc.is_in(bt.column("body_pre"), value_set=srcset))
        for pre, post, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_post").to_pylist()):
            if w is None or w < 1: stop("a row out of a group has a weight below 1")
            if post in tpost and tpost[post] != t: stop("a middle cell's rows give two type_post")
            tpost[post] = t
            at = fromG.setdefault(post, {"wind": {}, "hear": {}})
            for g, ids in (("wind", windset), ("hear", hearset)):
                if pre in ids:
                    at[g][side(pre)] = at[g].get(side(pre), 0) + w; pairs[g] += 1
    if seen == 0: stop("the weights table holds no row")

    middles = sorted(tpost)
    if any(count.get(b, 0) > 1 for b in middles): stop("a middle cell is in the annotations twice")
    ends = sorted(set(target) | {b for ids in reported.values() for b in ids})     # the cells the read measures onto
    watch = sorted(set(middles) | set(ends))
    watchset = pa.array(watch, type=pa.int64())

    insyn, inrows = {b: 0 for b in watch}, {b: 0 for b in watch}
    onto = {}                                                                      # onto[pre][post] = synapses, pre a middle cell, post an end
    endtypes = {}                                                                  # endtypes[post][type of pre] = synapses, for the ends' largest input types
    endset = set(ends); midset = set(middles)
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k)
        f = bt.filter(pc.is_in(bt.column("body_post"), value_set=watchset))
        for pre, post, w in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist()):
            insyn[post] += w; inrows[post] += 1
            if post in endset:
                if pre in midset:
                    at = onto.setdefault(pre, {}); at[post] = at.get(post, 0) + w
                t = (rows[pre][0] if pre in rows else None) or "(untyped)"
                et = endtypes.setdefault(post, {}); et[t] = et.get(t, 0) + w

    want = pa.array(sorted(set(watch) | set(wind) | set(hear)), type=pa.int64())     # the named cells' own transmitters too, not only the cells they reach
    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"])
    nt = nt.filter(pc.is_in(nt.column("body"), value_set=want)).to_pydict()
    nts = {}
    for b, c in zip(nt["body"], nt["consensus_nt"]):
        if b in nts: stop("a cell is in the transmitter table twice")
        nts[b] = c

    def annotation(b): return dict(zip(FIELDS, rows[b])) if b in rows else dict.fromkeys(FIELDS)
    def cell(b): return {"bodyId": b, **annotation(b), "nt": nts.get(b), "side": side(b)}
    def endcell(b): return {**cell(b), "inSynapses": insyn.get(b, 0), "inRows": inrows.get(b, 0),
                            "topInputTypes": [[t, w] for t, w in sorted(endtypes.get(b, {}).items(), key=lambda kv: (-kv[1], kv[0]))][:TOP]}
    def middle(b):
        at = fromG.get(b, {"wind": {}, "hear": {}})
        return {"bodyId": b, **annotation(b), "typePost": tpost[b], "nt": nts.get(b), "side": side(b), "inSynapses": insyn[b], "inRows": inrows[b],
                "fromWind": {s: at["wind"][s] for s in sorted(at["wind"])},
                "fromHear": {s: at["hear"][s] for s in sorted(at["hear"])},
                "onto": sorted([p, w] for p, w in onto.get(b, {}).items())}
    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns)", "name": a.name,
        "windKeys": wind_keys, "hearKeys": hear_keys, "targetKey": a.target.strip(), "reportedKeys": rep_keys,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)}},
        "counts": {"wind": len(wind), "hear": len(hear), "both": len(set(wind) & set(hear)), "target": len(target), "middles": len(middles),
                   "windPairs": pairs["wind"], "hearPairs": pairs["hear"], "rowsRead": seen},
        "joTypes": [{"type": t, "cells": sum(s.values()), "sides": s} for t, s in sorted(jo_types.items())],
        "wind": [cell(b) for b in wind],
        "hear": [cell(b) for b in hear],
        "targets": [endcell(b) for b in target],
        "reported": [{"key": k, "cells": [endcell(b) for b in reported[k]]} for k in rep_keys],
        "middles": [middle(b) for b in middles],
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsWindExtract] {a.out}: {len(wind)} wind cells ({','.join(wind_keys)}), {len(hear)} hearing ({','.join(hear_keys)}), {len(set(wind) & set(hear))} in both;"
          f" {len(middles)} cells reached; {len(target)} target cells ({a.target.strip()}), {sum(len(v) for v in reported.values())} reported;"
          f" {len(jo_types)} JO types in the annotations, of {seen} rows read twice")

main()
