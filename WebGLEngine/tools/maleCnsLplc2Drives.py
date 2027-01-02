#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsLplc2Drives.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (its output is read by brain/lplc2Drives.mjs, whose gate pins it)
#
# WHAT FEEDS LPLC2, AND WHAT FEEDS THOSE (Part 207 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written), from male-cns:v1.0's public flat tables (CC-BY-4.0), which stay outside the repository.
#   python3 -I tools/maleCnsLplc2Drives.py --weights W.feather --annotations A.feather --transmitters N.feather --out vendor/male-cns/lplc2-drives.json
# Needs pyarrow and numpy. Prints only the checks and what it wrote.
import argparse, collections, hashlib, json, os, sys
import numpy as np
import pyarrow.feather as feather
import pyarrow.compute as pc

SHA = {"weights": "5c536423a62a688e59e7b441f9c04d6272c9a1f017e35814cf561f8c275d9e9e", "annotations": "2177e246113e4cfbf1e7772ec37c6da1955ff22e8063d0b1f833101f99a9a3b2", "transmitters": "95c9289220663abeb3409f3ad9e5a7f8a53f8093f5139d15502cd08da8879621"}
TARGET, CELLS, LINE, SUPER, KNOWN, NEAR = "LPLC2", 185, 0.0025, "ol_intrinsic", ("PVLP011", "TmY5a", "Tm37", "LPi43", "Tm5c"), 0.02
NONE = "(untyped)"

def sha(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 22), b""): h.update(b)
    return h.hexdigest()

def main():
    ap = argparse.ArgumentParser()
    for k in (*SHA, "out"): ap.add_argument("--" + k, required=True)
    a = vars(ap.parse_args())
    if os.path.exists(a["out"]): sys.exit("REFUSED: %s exists -- the table is read once" % a["out"])
    for k, want in SHA.items():
        if sha(a[k]) != want: sys.exit("REFUSED: %s is not the registered file" % k)
    ann = feather.read_table(a["annotations"], columns=["bodyId", "type", "superclass"]).to_pydict()
    kind = {b: (t or NONE, s or "(none)") for b, t, s in zip(ann["bodyId"], ann["type"], ann["superclass"])}
    nt = feather.read_table(a["transmitters"], columns=["body", "consensus_nt"]).to_pydict(); sign = {b: n or "unknown" for b, n in zip(nt["body"], nt["consensus_nt"])}
    w = feather.read_table(a["weights"], columns=["body_pre", "body_post", "weight"], memory_map=True)
    def onto(bodies):
        t = w.filter(pc.is_in(w["body_post"], value_set=__import__("pyarrow").array(sorted(bodies), w["body_post"].type))); return [t[c].to_numpy() for c in ("body_pre", "body_post", "weight")]
    target = {b for b, (t, _) in kind.items() if t == TARGET}
    if len(target) != CELLS: sys.exit("STOPPED: %d cells of %s" % (len(target), TARGET))
    pre, _, n = onto(target); inputs, total = collections.Counter(), int(n.sum())
    for b, k in zip(pre.tolist(), n.tolist()): t, s = kind.get(b, (NONE, "(none)")); inputs[(t, sign.get(b, "unknown"), s)] += k
    of = lambda t: sum(k for (x, _, _), k in inputs.items() if x == t)
    was = json.load(open(os.path.join(os.path.dirname(os.path.dirname(os.path.realpath(__file__))), "vendor", "male-cns", "lc-inhibition.json")))["inputs"][TARGET]["inhib"]; old = collections.Counter()
    for r in was: old[r[1]] += r[4]
    for t in KNOWN:
        if not old[t] or abs(of(t) / old[t] - 1) > NEAR: sys.exit("STOPPED: %s gives %d synapses, FOLLOW-UP 3 had %d" % (t, of(t), old[t]))
    lobe = collections.Counter()
    for (t, _, s), k in inputs.items():
        if s == SUPER and t != NONE: lobe[t] += k
    types = [t for t, k in lobe.most_common() if k >= LINE * total]; where = collections.defaultdict(set)
    for b, (t, _) in kind.items():
        if t in types: where[t].add(b)
    belongs = {b: t for t, bs in where.items() for b in bs}; pre, post, n = onto(belongs.keys()); drives = {t: collections.Counter() for t in types}
    for x, y, k in zip(pre.tolist(), post.tolist(), n.tolist()): drives[belongs[y]][kind.get(x, (NONE, ""))[0]] += k
    out = {"schema": 1, "dataset": "male-cns:v1.0 (public flat tables, minconf 0.5, significant only), CC-BY-4.0, Janelia FlyEM", "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 207", "sha256": SHA, "target": TARGET, "cells": len(target), "synapses": total,
           "inputs": sorted(([t, s, c, k] for (t, s, c), k in inputs.items()), key=lambda r: (-r[3], r[0], r[1], r[2])),
           "drives": {t: {"cells": len(where[t]), "synapses": sum(d.values()), "from": [[x, k] for x, k in sorted(d.items(), key=lambda r: (-r[1], r[0]))]} for t, d in drives.items()}}
    with open(a["out"], "w") as f: f.write(json.dumps(out, separators=(",", ":")).replace('"drives"', '\n"drives"').replace('"from":', '\n"from":') + "\n")
    print("the three files and the five known counts hold; %d types' inputs; wrote %s, %d bytes" % (len(types), a["out"], os.path.getsize(a["out"])))

main()
