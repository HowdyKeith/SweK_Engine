#!/usr/bin/env python3 -I
# WebGLEngine/tools/causticMove104Agg.py -- aggregates Round 104 of brain/STEALTH_ROUNDS_WIP.md (the crab network on a synthetic Drerup et al. 2025 stimulus: does a moving background lower its response to an expanding disc as it lowers the crabs'?), written BEFORE the runs.
#   python3 -I tools/causticMove104Agg.py : brain/causticMove104Runs/{G1,G2}_{slow,fast}.json (brain/causticMove104.mjs), 20 seeds per cell. Per geometry and speed: fraction of runs with an alarm in the expansion (any frame from the disc's first), mean D = pkE - pkP (visible and invisible disc, static and moving background), and the animals' rates from vendor/drerup2025/Data_Experiment1.csv (SSV, SMV, MMV, and the invisible discs).
import json, csv, numpy as np
cells = {}
for geo in ("G1", "G2"):
    for sp in ("slow", "fast"):
        for c in json.load(open(f"brain/causticMove104Runs/{geo}_{sp}.json"))["cells"]: cells[(geo, sp, c["bg"], c["disc"])] = c["res"]
D = lambda k: float(np.mean([r["pkE"] - r["pkP"] for r in cells[k]])); A = lambda k: float(np.mean([r["first"] is not None for r in cells[k]]))
rows = list(csv.DictReader(open("vendor/drerup2025/Data_Experiment1.csv")))
rate = lambda t: float(np.mean([int(r["Response"]) for r in rows if r["Treatment"] == t]))
print("animals (Experiment 1, 56 crabs per treatment): " + ", ".join(f"{t} {rate(t):.3f}" for t in ("SSV", "SMV", "MMV", "MSV", "SSI", "SMI", "MMI", "MSI")))
ok1 = ok2 = True
for geo in ("G1", "G2"):
    for sp in ("slow", "fast"):
        d = {(b, v): D((geo, sp, b, v)) for b in ("static", "moving") for v in ("V", "I")}; a = {(b, v): A((geo, sp, b, v)) for b in ("static", "moving") for v in ("V", "I")}
        print(f"{geo} {sp}: D visible static {d[('static','V')]:.4f} moving {d[('moving','V')]:.4f} (ratio {d[('moving','V')] / d[('static','V')] if d[('static','V')] else float('nan'):.3f}); invisible static {d[('static','I')]:.4f} moving {d[('moving','I')]:.4f}; alarm fraction visible static {a[('static','V')]:.2f} moving {a[('moving','V')]:.2f}, invisible static {a[('static','I')]:.2f} moving {a[('moving','I')]:.2f}; alarms before the disc: {sum(r['pre'] for k in cells if k[:2] == (geo, sp) for r in cells[k])}")
        ok1 &= d[("static", "V")] > 0 and d[("moving", "V")] <= 0.85 * d[("static", "V")]; ok2 &= d[("static", "V")] > 2 * max(d[("static", "I")], 1e-12)
print(f"P1 (visible disc: D moving <= 0.85 x D static at all four geometry-speed combinations) {ok1} | P2 (D visible static > 2 x D invisible static at all four) {ok2}")
print(f"VERDICT: {'SUPPORTED' if ok1 and ok2 else 'NOT SUPPORTED'} (needs P1 and P2: the crab network's disc response is lowered by a moving background and is driven by the disc, as the animals' is)")
