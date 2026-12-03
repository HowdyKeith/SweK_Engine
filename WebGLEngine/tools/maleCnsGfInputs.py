#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsGfInputs.py -- UNNUMBERED (the version is chosen at ship time)
#
# THE GIANT FIBER'S INPUTS, SIGNED AND TYPED, FROM THE MALE-CNS RELEASE TABLES, WITH NO TOKEN: FOLLOW-UP 1 of brain/FLY_VISUAL_INPUTS_WIP.md (registered before
# any value was read; the readings below are that registration's rules, computed here and not judged by hand).
#
#   python3 tools/maleCnsGfInputs.py --annotations <body-annotations-male-cns-v1.0-minconf-0.5.feather> --neurotransmitters <body-neurotransmitters-male-cns-v1.0.feather>
#                                     --weights <connectome-weights-male-cns-v1.0-minconf-0.5-significant-only.feather> --out vendor/male-cns/giant-fiber-input-signs.json
#
# Needs pyarrow. Downloads nothing (the tables' URLs and sha256 are in the note and in vendor/male-cns/PROVENANCE.md). Reads the weights a record batch at a time and keeps
# only the rows onto a Giant Fiber (type DNp01). Prints only what it wrote and how many rows, never a reading: the data file is committed before it is read.
# The same tables give the same bytes out (no clock in the file: the date is the tables' download date, passed with --date).
import argparse, hashlib, json, sys
from collections import defaultdict

ACH, GABA, GLU = "acetylcholine", "gaba", "glutamate"
LC_TYPES = ("LC4", "LPLC2")
NEUPRINT = {"synapses": 36781, "cells": 1271, "LC4": {"synapses": 6362, "cells": 126}, "LPLC2": {"synapses": 4862, "cells": 185}}   # this note's 2026-11-15 Neuprint reading
TRACED = ("Traced", "Roughly traced")   # the registration: a statusLabel containing "Traced" -- Traced or Roughly traced

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""): h.update(chunk)
    return h.hexdigest()

def nt(x): return (x or "").strip().lower() or "unknown"
def share(a, b): return round(a / b, 4) if b else None
def agree(flat, ref): return "AGREES" if abs(flat - ref) <= 0.02 * ref else f"DIFFERS (flat {flat} against Neuprint {ref})"

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--neurotransmitters", "--weights", "--out"): ap.add_argument(k, required=True)
    ap.add_argument("--date", default="2026-11-30")
    a = ap.parse_args()
    import pyarrow.compute as pc, pyarrow.feather as pf, pyarrow.ipc as ipc

    ann = pf.read_table(a.annotations, columns=["bodyId", "type", "instance", "somaSide", "statusLabel", "superclass"]).to_pydict()
    A = {b: {"type": t, "instance": i, "side": s, "statusLabel": None if l is None else str(l), "superclass": c}
         for b, t, i, s, l, c in zip(ann["bodyId"], ann["type"], ann["instance"], ann["somaSide"], ann["statusLabel"], ann["superclass"])}
    gfs = sorted(b for b, v in A.items() if v["type"] == "DNp01")
    if len(gfs) != 2: sys.exit(f"expected two DNp01 bodies, found {len(gfs)}")
    gfset = set(gfs)

    rows = []   # (pre, post, weight, type_pre) onto a Giant Fiber
    r = ipc.open_file(a.weights)
    for i in range(r.num_record_batches):
        b = r.get_batch(i); f = b.filter(pc.is_in(b.column("body_post"), value_set=__import__("pyarrow").array(gfs)))
        rows += list(zip(f.column("body_pre").to_pylist(), f.column("body_post").to_pylist(), f.column("weight").to_pylist(), f.column("type_pre").to_pylist()))
    pres = {p for p, _, _, _ in rows}

    ntt = pf.read_table(a.neurotransmitters, columns=["body", "cell_type", "predicted_nt", "predicted_nt_confidence", "celltype_predicted_nt", "celltype_predicted_nt_confidence", "consensus_nt", "ground_truth"])
    want = pres | gfset
    sub = ntt.filter(pc.is_in(ntt.column("body"), value_set=__import__("pyarrow").array(sorted(want)))).to_pydict()
    N = {b: {"predicted_nt": nt(p), "predicted_nt_confidence": pc_ if pc_ is None else round(pc_, 4), "celltype_predicted_nt": nt(cp), "celltype_predicted_nt_confidence": cc if cc is None else round(cc, 4), "consensus_nt": nt(cn)}
         for b, p, pc_, cp, cc, cn in zip(sub["body"], sub["predicted_nt"], sub["predicted_nt_confidence"], sub["celltype_predicted_nt"], sub["celltype_predicted_nt_confidence"], sub["consensus_nt"])}
    full = ntt.select(["cell_type", "ground_truth"]).to_pydict()
    gt = defaultdict(set)
    for t, g in zip(full["cell_type"], full["ground_truth"]):
        if t in LC_TYPES + ("DNp01",) and g is not None and str(g).strip(): gt[t].add(nt(g))
    blank = {"predicted_nt": "unknown", "predicted_nt_confidence": None, "celltype_predicted_nt": "unknown", "celltype_predicted_nt_confidence": None, "consensus_nt": "unknown"}

    # per input cell
    cell = defaultdict(lambda: {g: 0 for g in gfs})
    for p, q, w, t in rows: cell[p][q] += w
    def typeof(p, t): return A.get(p, {}).get("type") or t or "(untyped)"
    tpre = {}
    for p, _, _, t in rows: tpre[p] = typeof(p, t)
    total = sum(w for _, _, w, _ in rows)

    # Q1 and Q2 over the LC inputs
    lc = []
    for p in sorted(cell):
        if tpre[p] not in LC_TYPES: continue
        n = N.get(p, blank); an = A.get(p, {})
        lc.append({"bodyId": p, "type": tpre[p], "side": an.get("side"), "statusLabel": an.get("statusLabel"), "synapses": {str(g): cell[p][g] for g in gfs}, "total": sum(cell[p].values()), **n})
    by = {t: [c for c in lc if c["type"] == t] for t in LC_TYPES}
    lcsyn = sum(c["total"] for c in lc)
    typeconf = {t: sorted({(c["celltype_predicted_nt"], c["celltype_predicted_nt_confidence"]) for c in by[t]}, key=lambda x: (x[0], -1 if x[1] is None else x[1])) for t in LC_TYPES}
    a_ = all(c["consensus_nt"] == ACH for c in lc)
    b_ = all(len(typeconf[t]) > 0 and all(n_ == ACH and cf is not None and cf >= 0.8 for n_, cf in typeconf[t]) for t in LC_TYPES)
    c_share = share(sum(c["total"] for c in lc if c["predicted_nt"] == ACH and c["predicted_nt_confidence"] is not None and c["predicted_nt_confidence"] >= 0.5), lcsyn)
    c_ = c_share is not None and c_share >= 0.90
    gt_bad = [t for t in LC_TYPES if any(g != ACH for g in gt.get(t, ()))]
    d_ = not gt_bad
    low_conf = [t for t in LC_TYPES if any(cf is None or cf < 0.5 for _, cf in typeconf[t])]
    nonach_share = {t: share(sum(c["total"] for c in by[t] if c["consensus_nt"] != ACH), sum(c["total"] for c in by[t])) for t in LC_TYPES}
    if gt_bad or low_conf or any(s is not None and s >= 0.05 for s in nonach_share.values()): q1 = "THE SIGN IS IN DOUBT"
    elif a_ and b_ and c_ and d_: q1 = "THE CHOLINERGIC SIGN HOLDS"
    else: q1 = "THE CHOLINERGIC SIGN HOLDS WEAKLY (failed: " + ", ".join(k for k, v in (("a", a_), ("b", b_), ("c", c_)) if not v) + ")"

    def labels(cs, key="total"):
        d = defaultdict(int)
        for c in cs: d[str(c["statusLabel"])] += c[key]
        return dict(sorted(d.items()))
    traced_share = share(sum(c["total"] for c in lc if c["statusLabel"] in TRACED), lcsyn)
    exact_share = share(sum(c["total"] for c in lc if c["statusLabel"] == "Traced"), lcsyn)
    q2 = "THE LOOMING INPUT IS FROM TRACED CELLS" if traced_share is not None and traced_share >= 0.95 else f"{round(100 * (1 - (traced_share or 0)), 1)} % OF THE LOOMING INPUT IS FROM CELLS NOT TRACED"
    allcells = [{"total": sum(cell[p].values()), "statusLabel": A.get(p, {}).get("statusLabel")} for p in cell]

    # Q3: every input type
    T = defaultdict(lambda: {"synapses": {str(g): 0 for g in gfs}, "cells": set(), "superclass": defaultdict(int), "consensus": defaultdict(int), "typeconf": set()})
    for p in cell:
        t = tpre[p]; n = N.get(p, blank); w = sum(cell[p].values())
        for g in gfs: T[t]["synapses"][str(g)] += cell[p][g]
        T[t]["cells"].add(p); T[t]["superclass"][A.get(p, {}).get("superclass") or "unknown"] += w; T[t]["consensus"][n["consensus_nt"]] += w
        T[t]["typeconf"].add((n["celltype_predicted_nt"], n["celltype_predicted_nt_confidence"]))
    types = []
    for t, v in T.items():
        s = sum(v["synapses"].values())
        types.append({"type": t, "synapses": s, "perGiantFiber": v["synapses"], "cells": len(v["cells"]), "superclass": max(v["superclass"].items(), key=lambda x: (x[1], x[0]))[0],
                      "consensusNt": max(v["consensus"].items(), key=lambda x: (x[1], x[0]))[0], "consensusNtShares": {k: share(x, s) for k, x in sorted(v["consensus"].items())},
                      "celltypePredicted": sorted([list(x) for x in v["typeconf"]], key=lambda x: (x[0], -1 if x[1] is None else x[1])), "visual": t in LC_TYPES or v["superclass"].get("visual_projection", 0) > 0})
    types.sort(key=lambda x: (-x["synapses"], x["type"]))
    bynt = defaultdict(int)
    for p in cell: bynt[N.get(p, blank)["consensus_nt"]] += sum(cell[p].values())

    # Q4
    q4 = {"synapses": agree(total, NEUPRINT["synapses"]), "cells": agree(len(cell), NEUPRINT["cells"])}
    for t in LC_TYPES: q4[t] = {"synapses": agree(sum(c["total"] for c in by[t]), NEUPRINT[t]["synapses"]), "cells": agree(len(by[t]), NEUPRINT[t]["cells"])}

    out = {
        "schema": 1, "registered": "brain/FLY_VISUAL_INPUTS_WIP.md FOLLOW-UP 1", "dataset": "male-cns:v1.0", "source": "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/",
        "downloaded": a.date, "tables": {k: {"file": p.split("/")[-1], "sha256": sha256(p)} for k, p in (("annotations", a.annotations), ("neurotransmitters", a.neurotransmitters), ("weights", a.weights))},
        "license": "CC-BY-4.0 as declared for male-cns v1.0 (see vendor/male-cns/PROVENANCE.md)",
        "giantFibers": [{"bodyId": g, **{k: A[g][k] for k in ("instance", "side", "statusLabel")}, **N.get(g, blank)} for g in gfs],
        "readings": {"Q1": q1, "Q2": q2, "Q4": q4},
        "Q1": {"a_everyLcConsensusAch": a_, "b_typesAchAtLeast08": b_, "c_shareOwnAchConf05": c_share, "c_atLeast090": c_, "d_noGroundTruthAgainst": d_,
               "typePrediction": {t: [list(x) for x in typeconf[t]] for t in LC_TYPES}, "groundTruth": {t: sorted(gt.get(t, ())) for t in LC_TYPES + ("DNp01",)},
               "nonAchConsensusShare": nonach_share, "lowTypeConfidence": low_conf},
        "Q2": {"tracedShare": traced_share, "exactlyTracedShare": exact_share, "lcByStatusLabel": labels(lc), "allInputsByStatusLabel": labels(allcells)},
        "Q3": {"totalSynapses": total, "inputCells": len(cell), "byConsensusNt": dict(sorted(bynt.items())), "shares": {k: share(bynt.get(k, 0), total) for k in (ACH, GABA, GLU)},
               "top15": [x["type"] for x in types[:15]], "types": types},
        "lcCells": lc,
    }
    with open(a.out, "w") as f: f.write(json.dumps(out, indent=1, sort_keys=False) + "\n")
    print(f"[maleCnsGfInputs] wrote {a.out}: {len(rows)} edge rows onto the two Giant Fibers, {len(cell)} input cells, {len(types)} input types, {len(lc)} LC cells -- commit it before reading it")

if __name__ == "__main__": main()
