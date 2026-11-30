#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsGfInhibition.py -- UNNUMBERED (the version is chosen at ship time)
#
# WHERE COULD THE GIANT FIBER MODEL'S TWO INHIBITORY TERMS COME FROM: FOLLOW-UP 2 of brain/FLY_VISUAL_INPUTS_WIP.md (registered before any input of the inhibitory cells was read).
# The readings are the registration's rules, computed here and not judged by hand.
#
#   python3 tools/maleCnsGfInhibition.py --annotations <body-annotations-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#                                         --weights <connectome-weights-...-significant-only.feather> --out vendor/male-cns/giant-fiber-inhibition.json
#
# Needs pyarrow. Downloads nothing (the tables are FOLLOW-UP 1's, same sha256). Prints only what it wrote: the file is committed before it is read. Same tables, same bytes.
import argparse, hashlib, json, sys
from collections import defaultdict

GABA, GLU, LC4, LPLC2 = "gaba", "glutamate", "LC4", "LPLC2"
MIN_ONTO_GF, SHARE = 200, 0.10   # the registration: types with at least 200 synapses onto the two Giant Fibers; a source share of at least 10 %

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""): h.update(chunk)
    return h.hexdigest()
def nt(x): return (x or "").strip().lower() or "unknown"
def r4(x): return None if x is None else round(x, 4)
def share(a, b): return r4(a / b) if b else None

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--neurotransmitters", "--weights", "--out"): ap.add_argument(k, required=True)
    a = ap.parse_args()
    import pyarrow as pa, pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc
    ann = pf.read_table(a.annotations, columns=["bodyId", "type", "superclass", "somaSide"]).to_pydict()
    A = {b: (t, c, s) for b, t, c, s in zip(ann["bodyId"], ann["type"], ann["superclass"], ann["somaSide"])}
    gfs = sorted(b for b, v in A.items() if v[0] == "DNp01")
    if len(gfs) != 2: sys.exit(f"expected two DNp01 bodies, found {len(gfs)}")
    gfset = set(gfs)
    r = ipc.open_file(a.weights)

    # pass 1: the Giant Fibers' inputs
    onto = defaultdict(lambda: {g: 0 for g in gfs}); tpre = {}
    for i in range(r.num_record_batches):
        b = r.get_batch(i); f = b.filter(pc.is_in(b.column("body_post"), value_set=pa.array(gfs)))
        for p, q, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_pre").to_pylist()):
            onto[p][q] += w; tpre[p] = (A.get(p, (None,))[0]) or t or "(untyped)"
    ntt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"])
    sub = ntt.filter(pc.is_in(ntt.column("body"), value_set=pa.array(sorted(onto)))).to_pydict()
    cons = {b: nt(c) for b, c in zip(sub["body"], sub["consensus_nt"])}
    groups = {GABA: sorted(p for p in onto if cons.get(p, "unknown") == GABA), GLU: sorted(p for p in onto if cons.get(p, "unknown") == GLU)}
    watch = set(groups[GABA]) | set(groups[GLU])

    # pass 2: what the inhibitors receive
    inp = defaultdict(lambda: defaultdict(int)); itype = {}
    for i in range(r.num_record_batches):
        b = r.get_batch(i); f = b.filter(pc.is_in(b.column("body_post"), value_set=pa.array(sorted(watch))))
        for p, q, w, t in zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_pre").to_pylist()):
            inp[q][p] += w; itype[p] = (A.get(p, (None,))[0]) or t or "(untyped)"
    sc = lambda p: (A.get(p, (None, None))[1]) or "unknown"
    def src(p): return "GIANT_FIBER" if p in gfset else itype[p]

    def analyse(cells):
        # per type of inhibitor
        T = defaultdict(lambda: {"cells": [], "ontoGf": 0})
        for c in cells: T[tpre[c]]["cells"].append(c); T[tpre[c]]["ontoGf"] += sum(onto[c].values())
        types = []
        for t, v in T.items():
            tot = defaultdict(int)
            for c in v["cells"]:
                for p, w in inp[c].items(): tot[p] += w
            n = sum(tot.values()); bytype = defaultdict(int); bysc = defaultdict(int)
            for p, w in tot.items(): bytype[src(p)] += w; bysc[sc(p)] += w
            vis_other = defaultdict(int)
            for p, w in tot.items():
                if sc(p) == "visual_projection" and src(p) != LC4: vis_other[src(p)] += w
            types.append({"type": t, "cells": len(v["cells"]), "ontoGiantFibers": v["ontoGf"], "inputSynapses": n,
                          "shareLC4": share(bytype.get(LC4, 0), n), "shareLPLC2": share(bytype.get(LPLC2, 0), n),
                          "shareVisualOtherThanLC4": share(sum(vis_other.values()), n), "mainVisualSources": [[k, w] for k, w in sorted(vis_other.items(), key=lambda x: (-x[1], x[0]))[:3]],
                          "shareFromGiantFibers": share(bytype.get("GIANT_FIBER", 0), n), "shareSensory": share(bysc.get("cb_sensory", 0), n),
                          "bySuperclass": {k: share(w, n) for k, w in sorted(bysc.items(), key=lambda x: (-x[1], x[0]))[:8]},
                          "topSources": [[k, w] for k, w in sorted(bytype.items(), key=lambda x: (-x[1], x[0]))[:8]]})
        types.sort(key=lambda x: (-x["ontoGiantFibers"], x["type"]))
        # weighted over cells by their synapses onto the Giant Fibers
        W = sum(sum(onto[c].values()) for c in cells); agg = defaultdict(float); aggtype = defaultdict(float)
        for c in cells:
            n = sum(inp[c].values()); wgf = sum(onto[c].values())
            if not n or not W: continue
            for p, w in inp[c].items():
                f = (w / n) * (wgf / W)
                agg["sc:" + sc(p)] += f; aggtype[src(p)] += f
                if src(p) == LC4: agg["LC4"] += f
                if src(p) == LPLC2: agg["LPLC2"] += f
                if sc(p) == "visual_projection": agg["visual"] += f
                if sc(p) == "cb_sensory": agg["sensory"] += f
                if p in gfset: agg["giantFibers"] += f
        weighted = {"visual": r4(agg["visual"]), "LC4": r4(agg["LC4"]), "LPLC2": r4(agg["LPLC2"]), "sensory": r4(agg["sensory"]), "giantFibers": r4(agg["giantFibers"]),
                    "bySuperclass": {k[3:]: r4(v) for k, v in sorted(agg.items(), key=lambda x: (-x[1], x[0])) if k.startswith("sc:")},
                    "top10": [[k, r4(v)] for k, v in sorted(aggtype.items(), key=lambda x: (-x[1], x[0]))[:10]],
                    "cellsWithNoInput": sum(1 for c in cells if not inp[c])}
        return types, weighted

    out = {"schema": 1, "registered": "brain/FLY_VISUAL_INPUTS_WIP.md FOLLOW-UP 2", "dataset": "male-cns:v1.0",
           "tables": {k: {"file": p.split("/")[-1], "sha256": sha256(p)} for k, p in (("annotations", a.annotations), ("neurotransmitters", a.neurotransmitters), ("weights", a.weights))},
           "rules": {"minSynapsesOntoGiantFibers": MIN_ONTO_GF, "shareAtLeast": SHARE}}
    for key, g in ((GABA, "gaba"), (GLU, "glutamate")):
        types, weighted = analyse(groups[key])
        out[g] = {"cells": len(groups[key]), "synapsesOntoGiantFibers": sum(sum(onto[c].values()) for c in groups[key]), "weighted": weighted, "types": types}
    big = [t for t in out["gaba"]["types"] if t["ontoGiantFibers"] >= MIN_ONTO_GF]
    q1 = [t["type"] for t in big if (t["shareLC4"] or 0) >= SHARE]
    q2 = [t for t in big if (t["shareVisualOtherThanLC4"] or 0) >= SHARE]
    out["readings"] = {
        "Q1": ("AN LC4-DRIVEN INHIBITOR IS IN THE DATA: " + ", ".join(q1)) if q1 else "NO LC4-DRIVEN INHIBITOR AMONG THE GIANT FIBER'S INPUTS",
        "Q2": ("A VISUALLY DRIVEN INHIBITOR IS IN THE DATA: " + "; ".join(f"{t['type']} ({', '.join(k for k, _ in t['mainVisualSources'])})" for t in q2)) if q2 else "NO VISUALLY DRIVEN INHIBITOR AMONG THE GIANT FIBER'S INPUTS",
        "typesWeighed": [t["type"] for t in big]}
    # Q4: the two-step index
    q4 = {}
    for L in (LC4, LPLC2):
        direct = sum(sum(onto[p].values()) for p in onto if tpre[p] == L)
        two = 0.0
        for c in groups[GABA]:
            n = sum(inp[c].values())
            if n: two += sum(w for p, w in inp[c].items() if src(p) == L) * sum(onto[c].values()) / n
        q4[L] = {"direct": direct, "throughInhibitors": round(two, 2), "ratio": share(two, direct)}
    out["Q4"] = q4
    with open(a.out, "w") as f: f.write(json.dumps(out, indent=1) + "\n")
    print(f"[maleCnsGfInhibition] wrote {a.out}: {len(groups[GABA])} GABAergic and {len(groups[GLU])} glutamatergic input cells and their inputs -- commit it before reading it")

if __name__ == "__main__": main()
