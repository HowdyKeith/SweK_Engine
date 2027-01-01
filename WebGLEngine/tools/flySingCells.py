#!/usr/bin/env python3
# WebGLEngine/tools/flySingCells.py -- STAGE 18: the names and sides of the male's song cells, his wing motor neurons and his paired commands. Registered first: brain/FLY_DAY_DEMO_WIP.md section 44 (79a8a7a76f).
#   python3 -I tools/flySingCells.py --annotations <body-annotations-...feather> --neurotransmitters <body-neurotransmitters-...feather> --out vendor/male-cns/song-circuit.json
# Reads the release's two tables of cells, never its table of synapses. A command is a `descending_neuron` type with exactly one body on each side (somaSide). Prints how many cells it wrote, and nothing about song.
# Gate: tools/ship/flySing-selfcheck.mjs.
import argparse, collections, hashlib, json, sys
SONG = {"pIP10": "command", "pMP2": "pulser", "dPR1": "dpr1", "hg1 MN": "sine", "ps1 MN": "pulse"}

def main():
    ap = argparse.ArgumentParser()
    for k in ("--annotations", "--neurotransmitters", "--out"): ap.add_argument(k, required=True)
    a = ap.parse_args()
    import pyarrow.feather as pf
    sha = lambda p: hashlib.sha256(open(p, "rb").read()).hexdigest()
    rows = pf.read_table(a.annotations, columns=["bodyId", "type", "somaSide", "superclass", "subclass"]).to_pylist()
    nt = pf.read_table(a.neurotransmitters, columns=["body", "consensus_nt"]).to_pydict()
    nt = dict(zip(nt["body"], nt["consensus_nt"]))
    if len({r["bodyId"] for r in rows}) != len(rows): sys.exit("a body is in the annotations twice")
    song, wing, pairs = [], [], collections.defaultdict(list)
    for r in sorted(rows, key=lambda r: r["bodyId"]):
        t = r["type"]
        if not r["superclass"]: continue
        if isinstance(t, str):
            is_ = SONG.get(t) or ("tn1a" if t.startswith("TN1a_") else None)
            if is_: song.append([r["bodyId"], is_, t, r["somaSide"], nt.get(r["bodyId"])])
            if r["superclass"] == "descending_neuron": pairs[t].append([r["bodyId"], r["somaSide"], nt.get(r["bodyId"])])
        if r["superclass"] == "vnc_motor" and r["subclass"] == "wm": wing.append([r["bodyId"], t, r["somaSide"]])
    commands = [[t, l[0][0], l[1][0], l[0][2], l[1][2]] for t, l in sorted((t, sorted(l, key=lambda x: str(x[1]))) for t, l in pairs.items()) if [x[1] for x in l] == ["L", "R"]]
    out = {"what": "the male's song cells, wing motor neurons and paired commands, by the release's own names (fly day stage 18, section 44)", "dataset": "male-cns:v1.0", "license": "CC BY 4.0",
           "sources": {"annotations": sha(a.annotations), "neurotransmitters": sha(a.neurotransmitters)},
           "columns": {"song": ["bodyId", "is", "type", "somaSide", "consensus_nt"], "wing": ["bodyId", "type", "somaSide"], "commands": ["type", "left", "right", "left's consensus_nt", "right's consensus_nt"]},
           "song": song, "wing": wing, "commands": commands}
    with open(a.out, "w", encoding="utf8", newline="\n") as f: f.write(json.dumps(out, separators=(",", ":")).replace("],[", "],\n[") + "\n")
    print(f"{len(song)} song cells, {len(wing)} wing motor neurons, {len(commands)} paired commands")

main()
