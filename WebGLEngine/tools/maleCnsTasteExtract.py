#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsTasteExtract.py -- UNNUMBERED (the version is chosen at ship time). Gate: tools/ship/flyTaste-selfcheck.mjs (on made-up tables that pyarrow writes, never the release's).
# Registered first: brain/FLY_DAY_DEMO_WIP.md section 31 (committed at 364441271, before this file existed).
#
# THE MALE'S TASTE CELLS, HIS BRAIN'S GRAPH AND THE WORTH OF ONE OF HIS SYNAPSES (fly day stage 19a, 31.2), out of the male-CNS release's three tables and the three FlyWire files the earlier rounds ran on.
# IT HOLDS NO RULE OF ITS OWN: --rules is brain/flyTaste.mjs's TASTE.rules as JSON (the names of the list, the groups, the superclasses, the scale's floor), and the file repeats them.
#
#   the names    a body IS T when its type or its flywireType, upper-cased and with spaces, hyphens and underscores dropped, is exactly T and the other column names no other type of the list. Two types: a CLASH.
#   the graph    every body with a superclass, sorted by bodyId; every weight between two of them, negative where the source's consensus_nt is one that inhibits. His BRAIN is the part whose superclass does not
#                start with vnc_, and every number below is of that part. The whole graph goes to --graph in the form brain/flyTaste.mjs's graphOf reads. It is too big for the tree, so its sha256 is in the file.
#   the groups   the taste types; MN9, only the bodies of the motor superclass; the relay, by its name, or if no body has it the central type with the most exciting synapses onto MN9 (`relayBy` says which).
#   the sums     for each taste type onto the relay and onto MN9, the sum over every cell x of w(type -> x) * w(x -> end) / in(x), each w signed by its source. Hers are worked out by the same function.
#   the scale    for each type name that is hers in central cells only, on both sides, with a mean of at least 100 input synapses, and his on both sides too: his mean input synapses a cell over hers. k is
#                the median. Under 500 such types there is no k. Every type's ratio is in the file, so the read can work the median out again.
#
#   python3 -I tools/maleCnsTasteExtract.py --annotations <body-annotations-...feather> --weights <connectome-weights-...feather> --neurotransmitters <body-neurotransmitters-...feather>
#       --her-connectivity Connectivity_783.parquet --her-completeness Completeness_783.csv --her-annotations Supplemental_file1_neuron_annotations.tsv --rules '{...}' --name "..." --out <file>.json --graph <file>.bin
#
# Needs numpy and pyarrow. It STOPS (exit 2), writing no JSON, when the rules lack a key; when the annotations hold no body; when a body is in the annotations twice, or a classed one in the transmitter table twice;
# when the weights table holds no row; when a row between two classed bodies has a weight below 1; when one of her neurons is in either of her lists twice; or when one of her connections is out of range.
# It prints how big the tables are and nothing about taste: no cell count, no scale, no sum.
# WHAT IT DOES NOT DO: download anything, or judge a licence (vendor/male-cns/PROVENANCE.md, brain/FLYSIM_REVIEW.md). Of her files it writes type names and computed numbers only, never a neuron or a connection.
import argparse, csv, datetime, hashlib, json, os, struct, sys

SERVER = "https://storage.googleapis.com/flyem-male-cns/v1.0/connectome-data/flat-connectome/"
FIELDS = ("type", "flywireType", "instance", "somaSide", "rootSide", "superclass", "class", "subclass", "receptorType", "statusLabel")
RULES = ("list", "same", "taste", "sugar", "bitter", "mn9", "relay", "mn9Superclass", "relaySuperclass", "relayHers", "cord", "inhibits", "scaleHers", "minInput", "minTypes", "top")
MAGIC = b"SWEKTST1"

def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()

def stop(msg):
    print(f"[maleCnsTasteExtract] STOP: {msg}")
    sys.exit(2)

def norm(name):
    """31.2's normal form of a name: upper case, spaces, hyphens and underscores dropped; "" for what is not a string."""
    return "".join(c for c in name.upper() if c not in " -_") if isinstance(name, str) else ""

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--weights", "--neurotransmitters", "--her-connectivity", "--her-completeness", "--her-annotations", "--rules", "--out", "--graph"): ap.add_argument(k, required=True)
    ap.add_argument("--name", default="")
    a = ap.parse_args()
    import numpy as np, pyarrow as pa, pyarrow.feather as pf, pyarrow.ipc as ipc, pyarrow.parquet as pq
    R = json.loads(a.rules)
    lacks = [k for k in RULES if k not in R]
    if lacks: stop("the rules lack " + ", ".join(lacks))
    LIST, SAME, TASTE = set(R["list"]), R["same"], R["taste"]

    def listed(name):
        t = norm(name)
        return SAME.get(t, t) if t in LIST else None

    # ---- his bodies
    ann = pf.read_table(a.annotations, columns=["bodyId"] + list(FIELDS)).to_pydict()
    if not ann["bodyId"]: stop("the annotations hold no body")
    rows = {}
    for b, *v in zip(ann["bodyId"], *(ann[k] for k in FIELDS)):
        if b in rows: stop("a body is in the annotations twice")
        rows[b] = dict(zip(FIELDS, v))
    ids = np.array(sorted(b for b, r in rows.items() if r["superclass"]), dtype=np.int64); n = len(ids)
    if n == 0: stop("no body has a superclass")
    at = {int(b): i for i, b in enumerate(ids)}
    brain = np.array([not rows[int(b)]["superclass"].startswith(R["cord"]) for b in ids], dtype=bool)

    named, clashes, left_out = {}, [], []                                          # named[i] = the list's type the body at i is
    for b in sorted(rows):
        r = rows[b]; x, y = listed(r["type"]), listed(r["flywireType"])
        if x and y and x != y: clashes.append({"bodyId": b, "type": r["type"], "flywireType": r["flywireType"], "superclass": r["superclass"]}); continue
        t = x or y
        if not t: continue
        why = "not a body of his brain" if b not in at or not brain[at[b]] else "not a motor neuron" if t == R["mn9"] and r["superclass"] != R["mn9Superclass"] else None
        if why: left_out.append({"bodyId": b, "is": t, "type": r["type"], "flywireType": r["flywireType"], "superclass": r["superclass"], "why": why})
        else: named[at[b]] = t

    def side_of(i):                                                                # 12a's rule: a taste cell's rootSide, any other cell's somaSide
        s = rows[int(ids[i])]["rootSide" if named.get(i) in TASTE else "somaSide"]
        return s if s in ("L", "R") else "none"

    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"]).to_pydict()
    nts = {}
    for b, c in zip(nt["body"], nt["consensus_nt"]):
        if b not in at: continue
        if b in nts: stop("a body is in the transmitter table twice")
        nts[b] = c
    sign = np.array([-1 if nts.get(int(b)) in R["inhibits"] else 1 for b in ids], dtype=np.int64)

    # ---- his graph
    def index(v):
        k = np.searchsorted(ids, v); k[k == n] = 0
        return np.where(ids[k] == v, k, -1)
    parts = []; seen = 0
    reader = ipc.open_file(pa.memory_map(a.weights))
    for k in range(reader.num_record_batches):
        bt = reader.get_batch(k); seen += bt.num_rows
        p, q = (index(bt.column(c).to_numpy(zero_copy_only=False).astype(np.int64)) for c in ("body_pre", "body_post"))
        keep = (p >= 0) & (q >= 0); w = bt.column("weight").fill_null(0).to_numpy(zero_copy_only=False)[keep].astype(np.int64)
        if (w < 1).any(): stop("a row between two classed bodies has a weight below 1")
        parts.append((p[keep], q[keep], w))
    if seen == 0: stop("the weights table holds no row")
    pre, post, w = (np.concatenate([x[j] for x in parts]) for j in range(3)); parts = None
    order = np.argsort(pre * n + post, kind="stable"); pre, post, w = pre[order], post[order], w[order]
    E = len(pre); s = w * sign[pre]
    with open(a.graph, "wb") as f:
        f.write(MAGIC); f.write(struct.pack("<II", n, E)); f.write(ids.astype("<f8").tobytes())
        f.write(np.concatenate([[0], np.cumsum(np.bincount(pre, minlength=n))]).astype("<u4").tobytes())
        f.write(post.astype("<u4").tobytes()); f.write(s.astype("<i4").tobytes()); f.write(brain.astype("u1").tobytes())
    inside = brain[pre] & brain[post]
    his = {"n": n, "pre": pre[inside], "post": post[inside], "w": w[inside], "s": s[inside]}

    # ---- her brain
    her_ids = []
    with open(a.her_completeness, encoding="utf8", newline="") as f:
        lines = csv.reader(f); next(lines, None)
        her_ids = [r[0] for r in lines if r]
    her_at = {r: i for i, r in enumerate(her_ids)}; hn = len(her_ids)
    if len(her_at) != hn: stop("one of her neurons is in the completeness list twice")
    con = pq.read_table(a.her_connectivity, columns=["Presynaptic_Index", "Postsynaptic_Index", "Excitatory x Connectivity"])
    hp, hq, hs = (con.column(k).to_numpy().astype(np.int64) for k in range(3))
    if min(hp.min(), hq.min()) < 0 or max(hp.max(), hq.max()) >= hn: stop("one of her connections is out of range")
    hers = {"n": hn, "pre": hp, "post": hq, "w": np.abs(hs), "s": hs}
    her_rows = {}
    with open(a.her_annotations, encoding="utf8", newline="") as f:
        for r in csv.DictReader(f, delimiter="\t", quoting=csv.QUOTE_NONE):
            i = her_at.get(r["root_id"])
            if i is None: continue
            if i in her_rows: stop("one of her neurons is in the annotations twice")
            her_rows[i] = {"name": r["cell_type"] or r["hemibrain_type"], "side": {"left": "L", "right": "R"}.get(r["side"], "none"), "superclass": r["super_class"], "class": r["cell_class"], "subclass": r["cell_sub_class"], "nt": r["top_nt"]}

    for g in (his, hers):
        g["in"] = np.bincount(g["post"], weights=g["w"], minlength=g["n"]); g["out"] = np.bincount(g["pre"], weights=g["w"], minlength=g["n"])

    def summed(g, sel, by, val):                                                   # the synapses of the selected edges, summed by one of their two cells
        return np.bincount(g[by][sel], weights=g[val][sel], minlength=g["n"])
    def among(g, cells, end):
        m = np.zeros(g["n"], dtype=bool); m[cells] = True
        return m[g[end]]
    def onto_by_type(g, cells, name, central):                                     # the central types that excite `cells`, the strongest first: [type, synapses, cells of it that do]
        sel = among(g, cells, "post") & (g["s"] > 0); syn = summed(g, sel, "pre", "w"); by = {}
        for i in np.nonzero(syn)[0]:
            i = int(i); t = name(i)
            if t and central(i): c = by.setdefault(t, [0, 0]); c[0] += int(syn[i]); c[1] += 1
        return sorted(([t, *c] for t, c in by.items()), key=lambda x: (-x[1], x[0]))
    def measures(g, groups, ends):                                                 # 31.2's signed two-step sums, and the pieces they are made of
        got = {t: (summed(g, m, "post", "w"), summed(g, m, "post", "s")) for t in TASTE for m in [among(g, groups[t], "pre")]}
        give = {G: (summed(g, m, "pre", "w"), summed(g, m, "pre", "s")) for G, cells in ends.items() for m in [among(g, cells, "post")]}
        out = {}
        for t in TASTE:
            out[t] = {}
            for G in ends:
                x = np.nonzero((got[t][0] > 0) & (give[G][0] > 0))[0]; term = got[t][1][x] * give[G][1][x] / g["in"][x]
                out[t][G] = {"d2": float(term.sum()), "e": float(term[term > 0].sum()), "i": float(term[term < 0].sum()), "via": int(len(x))}
        return out, got, give

    # ---- the ends
    of = lambda t: [i for i in sorted(named) if named[i] == t]
    his_name = lambda i: rows[int(ids[i])]["type"]
    groups = {t: of(t) for t in TASTE}; mn9 = of(R["mn9"]); relay = of(R["relay"])
    ranked = onto_by_type(his, mn9, his_name, lambda i: rows[int(ids[i])]["superclass"] == R["relaySuperclass"])
    relay_by = "name" if relay else "wiring" if ranked else "nothing"
    if relay_by == "wiring":
        relay = [i for i in range(n) if his_name(i) == ranked[0][0] and rows[int(ids[i])]["superclass"] == R["relaySuperclass"] and i not in named]
        for i in relay: named[i] = R["relay"]
    his_m, got, give = measures(his, groups, {"RELAY": relay, "MN9": mn9})

    her_listed = {}
    for i, r in sorted(her_rows.items()):
        t = listed(r["name"])
        if t: her_listed.setdefault(t, []).append(i)
    her_groups = {t: her_listed.get(t, []) for t in TASTE}; her_mn9, her_relay = her_listed.get(R["mn9"], []), her_listed.get(R["relay"], [])
    her_ranked = onto_by_type(hers, her_mn9, lambda i: her_rows.get(i, {}).get("name"), lambda i: her_rows[i]["superclass"] == R["relayHers"])
    her_m, her_got, _ = measures(hers, her_groups, {"RELAY": her_relay, "MN9": her_mn9})

    # ---- the scale
    his_by, her_by = {}, {}
    for i in np.nonzero(brain)[0]:
        i = int(i); r = rows[int(ids[i])]
        for t in {r["type"], r["flywireType"]}:
            if t: his_by.setdefault(t, []).append(i)
    for i, r in sorted(her_rows.items()):
        if r["name"]: her_by.setdefault(r["name"], []).append(i)
    mean = lambda g, cells: float(np.mean(g["in"][cells]))
    def split(g, cells, side):
        L, Rt = ([i for i in cells if side(i) == s] for s in ("L", "R"))
        return (mean(g, L), mean(g, Rt)) if L and Rt else None
    def middle(v):
        return {"k": float(np.median(v)), "types": len(v), "quartiles": [float(x) for x in np.percentile(v, [25, 75])]} if v else {"k": None, "types": 0, "quartiles": None}
    ratio, wide, near, his_rl, her_rl, commas = [], [], [], [], [], 0
    touched = lambda pair, cells: any(pair[t][0][i] > 0 for t in R["sugar"] + R["bitter"] for i in cells)
    for t in sorted(her_by):
        cells = her_by[t]; hl = split(hers, cells, lambda i: her_rows[i]["side"])
        if not hl or mean(hers, cells) < R["minInput"] or norm(t) == R["relay"]: continue
        central = all(her_rows[i]["superclass"] == R["scaleHers"] for i in cells)
        if "," in t: commas += central; continue
        if central and hl[0] > 0: her_rl.append(hl[1] / hl[0])
        mine = his_by.get(t, []); ml = split(his, mine, side_of)
        if not ml: continue
        r = mean(his, mine) / mean(hers, cells); wide.append(r)
        if not central: continue
        ratio.append([t, r])
        if ml[0] > 0: his_rl.append(ml[1] / ml[0])
        if touched(got, mine) or touched(her_got, cells): near.append(r)
    scale = middle([r for _, r in ratio])
    if len(ratio) < R["minTypes"]: scale = {"k": None, "types": len(ratio), "quartiles": None}
    scale.update({"herTypes": sum(1 for t in her_by if "," not in t and norm(t) != R["relay"] and all(her_rows[i]["superclass"] == R["scaleHers"] for i in her_by[t])
                                  and split(hers, her_by[t], lambda i: her_rows[i]["side"]) and mean(hers, her_by[t]) >= R["minInput"]), "herJoined": commas, "ratios": ratio,
                  "reported": {"allClasses": middle(wide), "besideTaste": middle(near), "hisRightOverLeft": middle(his_rl), "herRightOverLeft": middle(her_rl)}})

    # ---- what the release calls its taste cells, whatever this list calls them (so that a missed NAMED row says what is there)
    seen_names = {}
    for b in sorted(rows):
        r = rows[b]; x, y = norm(r["type"]), norm(r["flywireType"])
        label = any(isinstance(r[k], str) and ("gust" in r[k].lower() or "taste" in r[k].lower()) for k in ("class", "subclass"))
        if label or any(z[:2] == "LB" and z[2:3].isdigit() or any(t in z for t in LIST) for z in (x, y)):
            c = seen_names.setdefault(tuple(r[k] for k in ("type", "flywireType", "superclass", "class", "subclass", "receptorType")), {"L": 0, "R": 0, "none": 0})
            c[r["rootSide"] if r["rootSide"] in ("L", "R") else "none"] += 1

    def cell(i):
        b = int(ids[i]); return {"bodyId": b, "is": named[i], **rows[b], "nt": nts.get(b), "in": int(his["in"][i]), "out": int(his["out"][i])}
    def middle_cell(i):
        b = int(ids[i]); r = rows[b]
        return {"bodyId": b, "type": r["type"], "flywireType": r["flywireType"], "superclass": r["superclass"], "somaSide": r["somaSide"], "nt": nts.get(b), "in": int(his["in"][i]),
                "from": [[t, int(got[t][0][i]), int(got[t][1][i])] for t in TASTE if got[t][0][i] > 0], "onto": {G: int(give[G][0][i]) for G in ("RELAY", "MN9")}}
    def tally(xs):
        c = {}
        for x in xs: c[x or "none"] = c.get(x or "none", 0) + 1
        return dict(sorted(c.items()))
    def share(g, relay_cells, ends):
        got_all = float(g["in"][ends].sum())
        return float(summed(g, among(g, relay_cells, "pre"), "post", "w")[ends].sum()) / got_all if got_all > 0 else None
    middles = np.nonzero(sum(got[t][0] for t in TASTE) * (give["RELAY"][0] + give["MN9"][0]) > 0)[0]
    out = {
        "dataset": "male-cns:v1.0", "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).isoformat(),
        "license": "CC-BY-4.0 (as vendor/male-cns/PROVENANCE.md records for this dataset from the Neuprint server; the release bucket's README states none; not re-confirmed)",
        "citation": "Janelia FlyEM male-cns connectome v1.0, flat-connectome release files (gs://flyem-male-cns). Hers, type names and computed numbers only: Shiu et al. 2024; FlyWire v783: Dorkenwald et al. 2024,"
                    " Schlegel et al. 2024, Matsliah et al. 2024, Berg et al. 2026, Tastekin et al. 2026",
        "name": a.name, "rules": R,
        "sources": {"annotations": {"file": os.path.basename(a.annotations), "sha256": sha256(a.annotations), "rows": len(rows)},
                    "weights": {"file": os.path.basename(a.weights), "sha256": sha256(a.weights), "rows": seen},
                    "neurotransmitters": {"file": os.path.basename(a.neurotransmitters), "sha256": sha256(a.neurotransmitters)},
                    "herConnectivity": {"file": os.path.basename(a.her_connectivity), "sha256": sha256(a.her_connectivity), "rows": len(hp)},
                    "herCompleteness": {"file": os.path.basename(a.her_completeness), "sha256": sha256(a.her_completeness), "rows": hn},
                    "herAnnotations": {"file": os.path.basename(a.her_annotations), "sha256": sha256(a.her_annotations)}},
        "graph": {"sha256": sha256(a.graph), "bytes": os.path.getsize(a.graph), "bodies": n, "edges": E, "synapses": int(w.sum()),
                  "brain": {"bodies": int(brain.sum()), "edges": len(his["pre"]), "synapses": int(his["w"].sum())}, "noTransmitter": int(sum(1 for b in ids if nts.get(int(b)) is None))},
        "relayBy": relay_by, "relayType": R["relay"] if relay_by == "name" else ranked[0][0] if ranked else None,
        "cells": [cell(i) for i in sorted(named)], "clashes": clashes, "leftOut": left_out,
        "middles": [middle_cell(int(i)) for i in middles],
        "measures": his_m, "ontoMn9": ranked[:R["top"]], "relayShare": share(his, relay, mn9),
        "scale": scale,
        "names": [dict(zip(("type", "flywireType", "superclass", "class", "subclass", "receptorType"), k), **c) for k, c in sorted(seen_names.items(), key=lambda x: [str(v) for v in x[0]])],
        "hers": {"neurons": hn, "edges": len(hp), "synapses": int(hers["w"].sum()), "measures": her_m, "ontoMn9": her_ranked[:R["top"]], "relayShare": share(hers, her_relay, her_mn9),
                 "ends": {R["mn9"]: tally(her_rows[i]["side"] for i in her_mn9), R["relay"]: tally(her_rows[i]["side"] for i in her_relay)},
                 "types": {t: {"sides": {s: sum(1 for i in v if her_rows[i]["side"] == s) for s in ("L", "R", "none")}, "blank": int(sum(1 for i in v if hers["out"][i] == 0)),
                               "out": float(hers["out"][v].mean()) if v else None, "nt": tally(her_rows[i]["nt"] for i in v), "class": tally(her_rows[i]["class"] for i in v), "subclass": tally(her_rows[i]["subclass"] for i in v)}
                           for t, v in her_groups.items()}},
    }
    with open(a.out, "w") as f:
        json.dump(out, f, separators=(",", ":")); f.write("\n")
    print(f"[maleCnsTasteExtract] {a.out}: {len(rows)} bodies, {n} with a superclass, {int(brain.sum())} of the brain; {seen} weight rows read, {E} between two classed bodies, {len(his['pre'])} in the brain;"
          f" hers: {hn} neurons, {len(hp)} connections")

main()
