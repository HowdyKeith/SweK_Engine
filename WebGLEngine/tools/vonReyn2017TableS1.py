#!/usr/bin/env python3
# WebGLEngine/tools/vonReyn2017TableS1.py -- UNNUMBERED (the version is chosen at ship time), NOT GATED (it reads a PDF this tree does not carry; brain/lplc2Population-selfcheck.mjs pins the file it writes)
#
# VON REYN ET AL. 2017's TABLE S1, "Parameters for linear models", READ FROM THE SUPPLEMENT'S TEXT LAYER (Part 104 of brain/FLY_RETINOTOPY_RF_WIP.md, registered before this was written).
# von Reyn, Nern, Williamson, Breads, Wu, Namiki and Card 2017, "Feature integration drives probabilistic behavior in the Drosophila escape response", Neuron 94:1190-1204,
# doi 10.1016/j.neuron.2017.05.036, Supplemental Information (Figures S1 to S8 and Table S1; copyright 2017 Elsevier Inc.; read from Keith's copy, given by path from outside this repository).
#   the page     the ONE page whose text holds "Table S1. Parameters for linear models"
#   the rows     a line holding a name (C1 to C21, delta1 to delta4) and one number, the delays with "ms"; the lines between rows name each group (joined when a name wraps)
# Each of the 25 names must be found exactly once on that page, the C's without a unit and the delays in ms; anything else stops the tool with a message: nothing is guessed. It commits only
# the table's numbers, its group names and the supplement's sha256.
#
#   python3 -I tools/vonReyn2017TableS1.py --pdf <the supplement's PDF> --out brain/vonReyn2017TableS1.json
import argparse, hashlib, json, re, sys
import pdfplumber

NAMES = [f"C{i}" for i in range(1, 22)] + [f"delta{i}" for i in range(1, 5)]
ROW = re.compile(r"^\s*(C\d{1,2}|delta\d|\u03b4\d)\s+(-?\d+(?:\.\d+)?)\s*(ms)?\s*$")
CAPTION = "Table S1. Parameters for linear models"

def stop(msg): sys.exit("[vonReyn2017TableS1] STOPPED: " + msg)

def main():
    ap = argparse.ArgumentParser(); ap.add_argument("--pdf", required=True); ap.add_argument("--out", required=True); a = ap.parse_args()
    with open(a.pdf, "rb") as f: sha = hashlib.sha256(f.read()).hexdigest()
    pages = []
    with pdfplumber.open(a.pdf) as pdf:
        for i, p in enumerate(pdf.pages):
            t = (p.extract_text() or "").replace("\u2212", "-")
            if CAPTION in t: pages.append((i + 1, t))
    if len(pages) != 1: stop(f"{len(pages)} pages hold the caption; one expected")
    page, text = pages[0]
    caption = next(l.strip() for l in text.splitlines() if CAPTION in l)
    found, groups, header = {}, {}, []
    for line in text.splitlines():
        m = ROW.match(line)
        if not m:
            s = line.strip()
            if s and not s.isdigit() and CAPTION not in s: header.append(s)
            continue
        name, val, unit = m.group(1).replace("\u03b4", "delta"), float(m.group(2)), m.group(3)
        if name not in NAMES: stop(f"an unexpected name {name}")
        if name in found: stop(f"{name} found twice")
        if name.startswith("delta") != (unit == "ms"): stop(f"{name}: the unit is {unit!r}")
        found[name] = val
        if header: groups[" ".join(header)] = []; header = []
        if not groups: stop(f"{name} comes before any group name")
        groups[list(groups)[-1]].append(name)
    missing = [n for n in NAMES if n not in found]
    if missing: stop("missing: " + ", ".join(missing))
    doc = {"schema": 1, "registered": "brain/FLY_RETINOTOPY_RF_WIP.md Part 104",
           "citation": "von Reyn, Nern, Williamson, Breads, Wu, Namiki and Card 2017, Neuron 94:1190-1204, doi 10.1016/j.neuron.2017.05.036, Supplemental Information, Table S1",
           "licence": "copyright 2017 Elsevier Inc.; read from Keith's copy outside this repository; only the table's numbers are kept here",
           "supplementSha256": sha, "page": page, "caption": caption,
           "equation7": "Vm = C11 + C12 / (1 + exp(-C14 (dtheta/dt(t - delta2) - C13))) (STAR Methods, as rendered); the table does not state dtheta/dt's unit",
           "constants": {n: found[n] for n in NAMES if n.startswith("C")},
           "delaysMs": {n: found[n] for n in NAMES if n.startswith("delta")},
           "groups": groups}
    with open(a.out, "w") as f: json.dump(doc, f, indent=1); f.write("\n")
    print(f"[vonReyn2017TableS1] wrote {a.out} | page {page}; 21 constants and 4 delays in {len(groups)} groups")

if __name__ == "__main__": main()
