# WebGLEngine/tools/flyDayCourtFacts.py -- UNNUMBERED. Facts for FLY_DAY_DEMO_WIP.md 25.1 (stage 13a's registration), from the three committed files it names (12a's circuit, read by 12a and run
# by 12b; 12a'' s two-step file, read once in 24.8; 12a' s JO outputs, read once in 23.8). It runs no model.
#   1. which of 12a's cells the two Giant Fibers (DNp01) reach through the circuit's own edges, and whether any of the song relay's cells is among them;
#   2. circuit (b)'s counts by 25.2's rule: the GFs' inputs that take input from a JO cell and are not in 12a's circuit, the JO cells' edges onto them, and their rows onto a GF.
# Run: python3 -I tools/flyDayCourtFacts.py vendor/male-cns/ear-circuit.json vendor/male-cns/gf-two-step.json vendor/male-cns/jo-outputs.json
import json, sys, collections
c, two, jo = (json.load(open(p)) for p in sys.argv[1:4])
cells = {n["bodyId"]: n for n in c["neurons"]}
out = collections.defaultdict(list)
for a, b, w in c["edges"]:
    out[a].append((b, w))
gfs = sorted(b for b, n in cells.items() if n["type"] == "DNp01")
relay = {"CB1078", "CB1542", "SAD051_a", "SAD051_b"}
print("1. 12a's circuit: cells", len(cells), "edges", len(c["edges"]), "GFs", gfs)
for g in gfs:
    tg, ts = collections.Counter(cells[b]["type"] for b, w in out[g]), collections.Counter()
    for b, w in out[g]: ts[cells[b]["type"]] += w
    print("   GF", g, "out-edges in the circuit", len(out[g]), "synapses", sum(w for b, w in out[g]), "onto types (edges, synapses)", {t: (tg[t], ts[t]) for t in sorted(tg)})
seen, todo = set(gfs), list(gfs)
while todo:
    a = todo.pop()
    for b, w in out[a]:
        if b not in seen:
            seen.add(b); todo.append(b)
reach = seen - set(gfs)
rt = collections.Counter(cells[b]["type"] for b in reach)
print("   cells the GFs reach, any number of steps:", len(reach), "; relay cells among them:", sum(1 for b in reach if cells[b]["type"] in relay),
      "; types:", len(rt), "; JO cells:", sum(1 for b in reach if cells[b]["type"].startswith("JO-")))
inA = set(cells)
joCells = {x["bodyId"] for x in jo["cells"]}
gfSet = {g["bodyId"] for g in two["gfs"]}
joTargets = {b for a, b, w in jo["edges"]}
inputs = {x["bodyId"]: x for x in two["inputs"]}
withJo = [b for b in inputs if b in joTargets]
added = sorted(b for b in withJo if b not in inA)
A = set(added)
e1 = [e for e in jo["edges"] if e[1] in A]
e2 = [r for r in two["rows"] if r[0] in A]
types = collections.Counter(inputs[b]["type"] for b in added)
rec = {"CB1078", "CB1542", "SAD051_a", "SAD051_b", "DNp01", "AMMC-A1", "AVLP761m", "AVLP762m", "AVLP763m", "DNa02"}
print("2. JO cells in jo-outputs.json", len(joCells), "; of them in 12a's circuit", len(joCells & inA))
print("   the GFs' inputs", len(inputs), "; with input from a JO cell", len(withJo), "; of those not in 12a's circuit (added)", len(added))
print("   added cells of a JO type", sum(v for t, v in types.items() if str(t).startswith("JO-")), "; of a recorded group's type", sum(v for t, v in types.items() if t in rec or str(t).startswith("pC1_")),
      "; GFs", len(A & gfSet), "; types", len(types))
print("   the JO cells' edges onto added cells", len(e1), "synapses", sum(e[2] for e in e1), "; from JO cells not in 12a's circuit", len({e[0] for e in e1} - inA))
print("   the added cells' rows onto a GF", len(e2), "synapses", sum(r[2] for r in e2), "; onto bodies not GFs", sum(1 for r in e2 if r[1] not in gfSet))
print("   the added cells' transmitters", dict(sorted(collections.Counter(str(inputs[b]["nt"]) for b in added).items())))
print("   circuit (b): cells", len(cells) + len(added), "edges", len(c["edges"]) + len(e1) + len(e2))
print("   SAD109's cells among the added (body, transmitter):", [(b, inputs[b]["nt"]) for b in added if inputs[b]["type"] == "SAD109"])
