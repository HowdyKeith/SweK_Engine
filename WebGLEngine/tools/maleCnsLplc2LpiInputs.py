#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsLplc2LpiInputs.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (its output is pinned by brain/lplc2Population-selfcheck.mjs)
#
# THE LPI CELLS PRESYNAPTIC TO THE RIGHT LPLC2 CELLS, AND WHERE THEY TAKE THEIR INPUT (Part 67 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written):
#   partners  for each of the 91 right LPLC2 cells of vendor/male-cns/giant-fiber-visual-retinotopy.json, every presynaptic cell whose type starts with "LPi", with its synapse count (ConnectsTo weight)
#   sites     for each such LPi cell, every POSTsynaptic site in the right lobula plate counted by layer ROI and column ROI (Part 65's rule: one LOP_R_layer_* and one LOP_R_col_* flag);
#             sites in the right lobula plate without a column are counted, not placed
#
#   python3 tools/maleCnsLplc2LpiInputs.py --out vendor/male-cns/lplc2-lpi-inputs.json
#   python3 tools/maleCnsLplc2LpiInputs.py --side L --out vendor/male-cns/lplc2-lpi-inputs-left.json   (Part 93: the left LPLC2 cells and the left lobula plate; the rule unchanged)
#
# READ-ONLY. NO TOKEN IS READ, TYPED OR WRITTEN HERE: the session's network proxy supplies the credential for neuprint.janelia.org. Prints only what it wrote and the counts.
import argparse, datetime, json, os, re, time
import requests

SERVER, DATASET = "https://neuprint.janelia.org", "male-cns:v1.0"
def rois(side):
    return re.compile(r"^LOP_%s_layer_(\d)$" % side), re.compile(r"^LOP_%s_col_(\d+)_(\d+)$" % side)
HERE = os.path.dirname(os.path.realpath(__file__)); ENG = os.path.dirname(HERE)

def cypher(q, retries=4):
    for i in range(retries):
        try:
            r = requests.post(SERVER + "/api/custom/custom", json={"cypher": q, "dataset": DATASET}, timeout=300)
            if r.status_code in (401, 403): raise SystemExit("HTTP %d: no access: stop" % r.status_code)
            if r.status_code >= 500 or r.status_code == 429: time.sleep(10 * (i + 1)); continue
            r.raise_for_status(); d = r.json(); return [dict(zip(d["columns"], row)) for row in d["data"]]
        except requests.exceptions.RequestException:
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))
    raise RuntimeError("no answer")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); ap.add_argument("--side", choices=["R", "L"], default="R"); a = ap.parse_args()
    LAY, COL = rois(a.side)
    retino = json.load(open(os.path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json")))
    lplc2 = sorted(c["bodyId"] for c in retino["cells"] if c["type"] == "LPLC2" and c["side"] == a.side)
    rows = cypher("MATCH (a:Neuron)-[c:ConnectsTo]->(b:Neuron) WHERE b.bodyId IN %s AND a.type STARTS WITH 'LPi' RETURN b.bodyId AS lplc2, a.bodyId AS lpi, a.type AS type, c.weight AS w" % json.dumps(lplc2))
    partners = sorted([[int(r["lplc2"]), int(r["lpi"]), r["type"], int(r["w"])] for r in rows])
    lpis = sorted({(p[1], p[2]) for p in partners})
    cells, tally = [], {"sites": 0, "placed": 0, "noColumn": 0, "noLayer": 0, "multi": 0}
    for b, t in lpis:
        res = cypher("MATCH (n:Neuron {bodyId: %d})-[:Contains]->(:SynapseSet)-[:Contains]->(s:Synapse) WHERE s.type = 'post' AND s.`LOP(%s)` = true "
                     "WITH [k IN keys(s) WHERE k STARTS WITH 'LOP_%s_layer_' OR k STARTS WITH 'LOP_%s_col_'] AS ks RETURN ks, count(*) AS n" % (b, a.side, a.side, a.side))
        counts = {}
        for r in res:
            lays = [int(m.group(1)) for k in r["ks"] for m in [LAY.match(k)] if m]
            cols = [(int(m.group(1)), int(m.group(2))) for k in r["ks"] for m in [COL.match(k)] if m]
            n = int(r["n"]); tally["sites"] += n
            if not cols: tally["noColumn"] += n; continue
            if not lays: tally["noLayer"] += n; continue
            if len(lays) > 1 or len(cols) > 1: tally["multi"] += n; continue
            key = (lays[0], cols[0][0], cols[0][1]); counts[key] = counts.get(key, 0) + n; tally["placed"] += n
        cells.append({"bodyId": b, "type": t, "counts": [[l, x, y, n] for (l, x, y), n in sorted(counts.items())]})
        print("lpi", b, t, "placed", sum(counts.values()), flush=True)
    doc = {"schema": 1, "dataset": DATASET, "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
           "license": "CC-BY-4.0 as declared by the Neuprint server for this dataset (not independently re-confirmed)", "citation": "Janelia FlyEM male-cns connectome, via Neuprint (neuprint.janelia.org)",
           "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 67" if a.side == "R" else "brain/FLY_RETINOTOPY_RF_WIP.md Part 93 (Part 67's rule, the left side)",
           "units": "partners [LPLC2 bodyId, LPi bodyId, LPi type, synapses]; lpi[].counts [layer, column x, column y, sites] in the %s lobula plate's own column ROI indices; NOT degrees" % ("right" if a.side == "R" else "left"),
           "rule": "post sites with s.`LOP(%s)` = true; placed iff exactly one LOP_%s_layer_* and exactly one LOP_%s_col_* flag" % (a.side, a.side, a.side), "lplc2": lplc2, "partners": partners, "tally": tally, "lpi": cells}
    with open(a.out, "w") as f: json.dump(doc, f, separators=(",", ":")); f.write("\n")
    print("wrote", a.out, "| partners", len(partners), "| LPi cells", len(cells), "|", json.dumps(tally))

if __name__ == "__main__": main()
