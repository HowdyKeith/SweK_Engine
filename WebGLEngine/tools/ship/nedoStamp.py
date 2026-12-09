# tools/ship/nedoStamp.py -- H99/H100. Stamps a converted manifest (tools/ship/nedoConvert.py) with the step it was trained to.
#
#   python -I tools/ship/nedoStamp.py <checkpoint.pt> <weights_NNNNNN.pt> <manifest.json> <source text>
#
# Reads NeDO's training checkpoint (the full payload, so weights_only=False: run it only on a checkpoint this box's own
# training wrote) and the inference weights saved beside it, and writes into the manifest: trainedStep (the checkpoint's
# step), checkpointMatchesWeights (every network tensor equal, in the same order), trainedWith (steps, seed, batch, pool)
# and the source text. H99's manifest was stamped by these same lines run by hand; H100's command runs this file.
import json, sys
import torch

ck = torch.load(sys.argv[1], map_location="cpu", weights_only=False)
w = torch.load(sys.argv[2], map_location="cpu", weights_only=True)
same = list(ck["network"]) == list(w["network"]) and all(torch.equal(ck["network"][k], w["network"][k]) for k in w["network"])
p = sys.argv[3]
m = json.load(open(p))
m["source"] = sys.argv[4]
m["trainedStep"] = ck["step"]
m["checkpointMatchesWeights"] = same
m["trainedWith"] = {"steps": ck["config"]["train"]["steps"], "seed": ck["config"]["seed"], "batch": ck["config"]["train"]["batch_size"], "pool": ck["config"]["train"]["pool_size"]}
json.dump(m, open(p, "w"), indent=1)
print(m["trainedStep"], same, m["parameters"], m["binSha256"])
