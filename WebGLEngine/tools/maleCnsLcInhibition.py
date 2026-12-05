#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsLcInhibition.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (as FOLLOW-UP 1 and 2's tools)
#
# THE INHIBITION ONTO LPLC2 AND LC4 THEMSELVES (FOLLOW-UP 3 of brain/FLY_VISUAL_INPUTS_WIP.md, registered before this was written): where a size-tuned V_i1 could live.
#   python3 -I tools/maleCnsLcInhibition.py --out vendor/male-cns/lc-inhibition.json     reads male-cns:v1.0 ONCE and writes the file; prints only what it wrote and the counts
#   python3 -I tools/maleCnsLcInhibition.py --read vendor/male-cns/lc-inhibition.json    the registered report and readings, from the file alone
#
# READ-ONLY. NO TOKEN IS READ, TYPED OR WRITTEN HERE: the session's network proxy supplies the credential for neuprint.janelia.org.
import argparse, datetime, json, os, re, statistics, sys, time
import urllib.request, urllib.error

SERVER, DATASET = "https://neuprint.janelia.org", "male-cns:v1.0"
TARGETS = ("LPLC2", "LC4")
INHIB = ("gaba", "glutamate")
SHARE_LINE, BREADTH_LINE, CONTACT_MIN = 0.02, 0.25, 3

def cypher(q, retries=4):
    for i in range(retries):
        try:
            req = urllib.request.Request(SERVER + "/api/custom/custom", data=json.dumps({"cypher": q, "dataset": DATASET}).encode(), headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=600) as r:
                d = json.loads(r.read()); return [dict(zip(d["columns"], row)) for row in d["data"]]
        except urllib.error.HTTPError as e:
            if e.code in (401, 403): raise SystemExit("HTTP %d: no access: stop" % e.code)
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))
        except urllib.error.URLError:
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))

def side_of(soma, inst):
    if soma in ("R", "L"): return soma
    m = re.search(r"_([RL])$", inst or ""); return m.group(1) if m else None

def roi_split(roi_info, w):
    try: info = json.loads(roi_info) if isinstance(roi_info, str) else (roi_info or {})
    except ValueError: info = {}
    lo = sum(v.get("post", 0) for k, v in info.items() if re.match(r"^LO\([RL]\)$", k))
    lop = sum(v.get("post", 0) for k, v in info.items() if re.match(r"^LOP\([RL]\)$", k))
    return lo, lop, max(0, w - lo - lop)

def fetch():
    out = {"dataset": DATASET, "when": datetime.datetime.now(datetime.timezone.utc).isoformat(), "registered": "brain/FLY_VISUAL_INPUTS_WIP.md FOLLOW-UP 3", "targets": {}, "inputs": {}, "drivers": {}}
    for T in TARGETS:
        cells = cypher("MATCH (n:Neuron) WHERE n.type = '%s' RETURN n.bodyId AS id, n.somaSide AS soma, n.instance AS inst" % T)
        out["targets"][T] = [{"id": c["id"], "side": side_of(c["soma"], c["inst"])} for c in cells]
        ids = [c["id"] for c in cells]
        rows = cypher("MATCH (a:Neuron)-[c:ConnectsTo]->(b:Neuron) WHERE b.bodyId IN %s RETURN a.bodyId AS pre, a.type AS type, a.consensusNt AS nt, a.superclass AS sc, a.somaSide AS soma, a.instance AS inst, b.bodyId AS post, c.weight AS w, c.roiInfo AS roi" % json.dumps(ids))
        out["inputs"][T] = [{"pre": r["pre"], "type": r["type"] or "(untyped)", "nt": r["nt"] or "unknown", "sc": r["sc"] or "(none)", "post": r["post"], "w": r["w"], "roi": roi_split(r["roi"], r["w"])} for r in rows]
    # what drives each inhibitory input type (every one with SHARE_LINE of a target's input, and the three largest of each target, so Q3 has its cells whatever Q2 reads)
    want = set()
    for T in TARGETS:
        tot = sum(r["w"] for r in out["inputs"][T]); by = {}
        for r in out["inputs"][T]:
            if r["nt"] in INHIB: by[r["type"]] = by.get(r["type"], 0) + r["w"]
        ranked = sorted(by.items(), key=lambda kv: -kv[1])
        want.update(t for t, w in ranked if w >= SHARE_LINE * tot); want.update(t for t, _ in ranked[:3])
    want.discard("(untyped)")
    for t in sorted(want):
        rows = cypher("MATCH (a:Neuron)-[c:ConnectsTo]->(b:Neuron) WHERE b.type = %s RETURN a.type AS type, a.superclass AS sc, sum(c.weight) AS w" % json.dumps(t))
        out["drivers"][t] = [{"type": r["type"] or "(untyped)", "sc": r["sc"] or "(none)", "w": r["w"]} for r in rows]
    return out

def compact(J):
    """The file's form: every inhibitory row whole (Q2 needs which cell reaches which), every other row summed by (type, transmitter, superclass) -- Q1 needs only their totals. A pure transform of what was fetched."""
    out = {k: v for k, v in J.items() if k != "inputs"}; out["inputs"] = {}
    for T in TARGETS:
        inh, other = [], {}
        for r in J["inputs"][T]:
            if r["nt"] in INHIB: inh.append([r["pre"], r["type"], r["nt"], r["post"], r["w"]] + list(r["roi"]))
            else: k = (r["type"], r["nt"], r["sc"]); other[k] = other.get(k, 0) + r["w"]
        out["inputs"][T] = {"inhib": inh, "other": [[t, n, c, w] for (t, n, c), w in sorted(other.items())]}
    out["form"] = "compact: inhib rows [pre, type, nt, post, w, lobula, lobula plate, elsewhere]; other [type, nt, superclass, w] summed"
    return out

def rows_of(J, T):
    I = J["inputs"][T]
    inh = [{"pre": r[0], "type": r[1], "nt": r[2], "post": r[3], "w": r[4], "roi": r[5:8]} for r in I["inhib"]]
    return inh, inh + [{"type": r[0], "nt": r[1], "sc": r[2], "w": r[3]} for r in I["other"]]

def report(J):
    lines = []
    for T in TARGETS:
        inh_rows, rows = rows_of(J, T); cells = J["targets"][T]; tot = sum(r["w"] for r in rows)
        side_n = {s: sum(1 for c in cells if c["side"] == s) for s in ("R", "L")}; side_of_target = {c["id"]: c["side"] for c in cells}
        nt = {}
        for r in rows: nt[r["nt"]] = nt.get(r["nt"], 0) + r["w"]
        lines.append("%s: %d cells (R %d, L %d), %d input synapses; by transmitter: %s" % (T, len(cells), side_n["R"], side_n["L"], tot, ", ".join("%s %.1f %%" % (k, 100 * v / tot) for k, v in sorted(nt.items(), key=lambda kv: -kv[1]))))
        by = {}
        for r in inh_rows: by.setdefault(r["type"], {"w": 0, "nt": r["nt"]})["w"] += r["w"]
        ranked = sorted(by.items(), key=lambda kv: -kv[1]["w"])
        lines.append("  Q1 the ten largest inhibitory input types: " + "; ".join("%s (%s) %.2f %%" % (t, v["nt"], 100 * v["w"] / tot) for t, v in ranked[:10]))
        named, below = [], []
        for t, v in ranked:
            if v["w"] < SHARE_LINE * tot or t == "(untyped)": continue
            per = {}
            for r in inh_rows:
                if r["type"] == t and r["w"] >= CONTACT_MIN: per.setdefault(r["pre"], set()).add(r["post"])
            pres = {r["pre"] for r in inh_rows if r["type"] == t}; br = []
            for p in pres:
                posts = per.get(p, set()); sides = [side_of_target[q] for q in posts]
                s = max(set(sides), key=sides.count) if sides else None
                n = side_n.get(s, 0) if s else 0
                br.append(sum(1 for q in posts if side_of_target[q] == s) / n if n else 0.0)
            med = statistics.median(br) if br else 0.0
            roi = [sum(r["roi"][k] for r in inh_rows if r["type"] == t) for k in range(3)]
            entry = {"type": t, "nt": v["nt"], "share": v["w"] / tot, "cells": len(pres), "median": med, "max": max(br) if br else 0.0, "lo": roi[0] / v["w"], "lop": roi[1] / v["w"], "else": roi[2] / v["w"]}
            (named if med >= BREADTH_LINE else below).append(entry)
        fmt = lambda e: "%s (%s, %.1f %% of the input, %d cells, median breadth %.0f %%, widest cell %.0f %%; lands in the lobula %.0f %%, lobula plate %.0f %%, elsewhere %.0f %%)" % (e["type"], e["nt"], 100 * e["share"], e["cells"], 100 * e["median"], 100 * e["max"], 100 * e["lo"], 100 * e["lop"], 100 * e["else"])
        if named: lines.append("  Q2 READING: A WIDE-FIELD INHIBITOR OF %s IS IN THE DATA: %s" % (T, "; ".join(fmt(e) for e in named)))
        else: lines.append("  Q2 READING: NO WIDE-FIELD INHIBITOR OF %s AT THE LINE" % T)
        for e in sorted(below, key=lambda e: -e["median"]): lines.append("    below the line: " + fmt(e))
        q3 = [e["type"] for e in named] or [t for t, _ in ranked if t != "(untyped)"][:3]
        for t in q3:
            d = J["drivers"].get(t)
            if not d: lines.append("  Q3 %s: not fetched" % t); continue
            dt = sum(x["w"] for x in d); sc, ty = {}, {}
            for x in d: sc[x["sc"]] = sc.get(x["sc"], 0) + x["w"]; ty[x["type"]] = ty.get(x["type"], 0) + x["w"]
            lines.append("  Q3 what drives %s (%d input synapses): by superclass %s; the ten largest types %s; from LPLC2 %.1f %%, from LC4 %.1f %%" % (t, dt,
                ", ".join("%s %.0f %%" % (k, 100 * v / dt) for k, v in sorted(sc.items(), key=lambda kv: -kv[1])[:6]),
                ", ".join("%s %.1f %%" % (k, 100 * v / dt) for k, v in sorted(ty.items(), key=lambda kv: -kv[1])[:10]), 100 * ty.get("LPLC2", 0) / dt, 100 * ty.get("LC4", 0) / dt))
    return lines

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out"); ap.add_argument("--read"); ap.add_argument("--compact-in-place"); a = ap.parse_args()
    if a.compact_in_place:   # 2026-12-05: the first fetch wrote every row whole (17 MB); this rewrites that file in the compact form, reading nothing new and printing only the sizes
        J = json.load(open(a.compact_in_place)); assert "form" not in J
        with open(a.compact_in_place, "w") as f: json.dump(compact(J), f, separators=(",", ":")); f.write("\n")
        print("compacted %s to %d bytes" % (a.compact_in_place, os.path.getsize(a.compact_in_place))); return
    if a.read:
        for l in report(json.load(open(a.read))): print(l)
        return
    if not a.out: raise SystemExit("--out or --read")
    if os.path.exists(a.out): raise SystemExit("%s is already there -- FOLLOW-UP 3 reads the data once" % a.out)
    J = compact(fetch())
    with open(a.out, "w") as f: json.dump(J, f, separators=(",", ":")); f.write("\n")
    print("wrote %s: %s target cells, %s input rows, %d driver types" % (a.out, "/".join(str(len(J["targets"][T])) for T in TARGETS), "/".join("%d+%d" % (len(J["inputs"][T]["inhib"]), len(J["inputs"][T]["other"])) for T in TARGETS), len(J["drivers"])))

if __name__ == "__main__": main()
