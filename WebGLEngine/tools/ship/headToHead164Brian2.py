# WebGLEngine/tools/ship/headToHead164Brian2.py -- Round H164 (brain/HEAD_TO_HEAD.md). Usage:
#   python -I headToHead164Brian2.py <model.py> <Completeness_783.csv> <Connectivity_783.parquet> <ids JSON> <seeds JSON> <rate Hz>
# Runs Shiu et al.'s model.py (MIT, philshiu/drosophila_brain_model @ 91bdd1e) unmodified on given inputs; prints JSON per trial.
import sys, json, time, importlib.util
import pandas as pd
import brian2
spec = importlib.util.spec_from_file_location("shiu_model", sys.argv[1]); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
comp, con, exc_ids, seeds, rate = sys.argv[2], sys.argv[3], json.loads(sys.argv[4]), json.loads(sys.argv[5]), float(sys.argv[6])
mn9 = {"left": 720575940618238523, "right": 720575940660219265}
df = pd.read_csv(comp, index_col=0); fly2i = {int(f): i for i, f in enumerate(df.index)}
exc = [fly2i[int(x)] for x in exc_ids if int(x) in fly2i]
params = dict(M.default_params); params["r_poi"] = rate * brian2.Hz
for s in seeds:
    brian2.seed(s); t0 = time.time()
    trn = M.run_trial(exc, [], [], comp, con, params)
    tot = sum(len(v) for v in trn.values())
    print(json.dumps({"seed": s, "found": len(exc), "total": tot, "left": len(trn.get(fly2i[mn9["left"]], [])), "right": len(trn.get(fly2i[mn9["right"]], [])), "sec": round(time.time() - t0, 1)}), flush=True)
