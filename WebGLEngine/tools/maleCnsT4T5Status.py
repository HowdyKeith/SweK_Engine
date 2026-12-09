#!/usr/bin/env python3
# WebGLEngine/tools/maleCnsT4T5Status.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (its output is read by brain/lplc2Population.mjs read129, gated in
# brain/lplc2Population-selfcheck.mjs section 46 on fixtures)
#
# IS "PRELIM" LPLC2'S ALONE? (Part 129 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written; fly-left-control-status-check):
#   for every T4/T5 control cell of vendor/male-cns/lplc2-reconstruction.json (its bodyIds read from that file), the server's status and statusLabel.
# A cell missing from the server STOPS the fetch: nothing is written.
#
#   python3 tools/maleCnsT4T5Status.py --out vendor/male-cns/t4t5-status.json
#
# READ-ONLY. NO TOKEN IS READ, TYPED OR WRITTEN HERE: the session's network proxy supplies the credential for neuprint.janelia.org. Prints only what it wrote and how many rows.
import argparse, datetime, json, os, time
import requests

SERVER, DATASET = "https://neuprint.janelia.org", "male-cns:v1.0"
HERE = os.path.dirname(os.path.realpath(__file__)); ENG = os.path.dirname(HERE)
BATCH = 2000

def cypher(q, retries=4):
    for i in range(retries):
        try:
            r = requests.post(SERVER + "/api/custom/custom", json={"cypher": q, "dataset": DATASET}, timeout=600)
            if r.status_code in (401, 403): raise SystemExit("HTTP %d: no access: stop" % r.status_code)
            if r.status_code >= 500 or r.status_code == 429: time.sleep(10 * (i + 1)); continue
            r.raise_for_status(); d = r.json(); return [dict(zip(d["columns"], row)) for row in d["data"]]
        except requests.exceptions.RequestException:
            if i == retries - 1: raise
            time.sleep(10 * (i + 1))
    raise RuntimeError("no answer")

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--out", required=True); a = ap.parse_args()
    rec = json.load(open(os.path.join(ENG, "vendor", "male-cns", "lplc2-reconstruction.json")))
    ids = sorted(c[0] for c in rec["control"]["cells"])
    if len(set(ids)) != len(ids): raise SystemExit("STOPPED: the control's bodyIds repeat: nothing written")
    got = {}
    for k in range(0, len(ids), BATCH):
        part = ids[k:k + BATCH]
        for r in cypher("MATCH (n:Neuron) WHERE n.bodyId IN [%s] RETURN n.bodyId AS bodyId, n.status AS status, n.statusLabel AS statusLabel" % ", ".join(str(b) for b in part)):
            got[r["bodyId"]] = r
    missing = [b for b in ids if b not in got]
    if missing: raise SystemExit("STOPPED: %d control cell(s) not on the server (%s): nothing written" % (len(missing), missing[:5]))
    statuses = sorted({got[b]["status"] for b in ids}, key=lambda x: (x is None, x or "")); labels = sorted({got[b]["statusLabel"] for b in ids}, key=lambda x: (x is None, x or ""))
    cells = [[b, statuses.index(got[b]["status"]), labels.index(got[b]["statusLabel"])] for b in ids]
    doc = {"schema": 1, "dataset": DATASET, "server": SERVER, "fetchedAt": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d"),
           "license": "CC-BY-4.0 as declared by the Neuprint server for this dataset (not independently re-confirmed)", "citation": "Janelia FlyEM male-cns connectome, via Neuprint (neuprint.janelia.org)",
           "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 129",
           "rule": "every control cell of lplc2-reconstruction.json, sorted by bodyId: [bodyId, index into statuses, index into labels] (null kept as a vocabulary entry)",
           "statuses": statuses, "labels": labels, "cells": cells}
    with open(a.out, "w") as f: json.dump(doc, f, separators=(",", ":")); f.write("\n")
    print("wrote", a.out, "| cells %d | statuses %d | labels %d" % (len(cells), len(statuses), len(labels)))

if __name__ == "__main__": main()
