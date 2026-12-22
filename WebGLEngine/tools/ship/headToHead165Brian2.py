# WebGLEngine/tools/ship/headToHead165Brian2.py -- Round H165's Brian2 side (brain/HEAD_TO_HEAD.md). Builds a NeuronGroup and Synapses
# from Shiu et al.'s model.py (philshiu/drosophila_brain_model @ 91bdd1e, MIT, Philip Shiu and Nico Spiller; imported from a clone
# outside the tree, never vendored) -- its equations, threshold, refractory and params exactly; reset 'v = v_rst; g = 0 * mV' as model.py's
# minus its stray 'w = 0' -- on the test net headToHead165Cmd.mjs dumps, and feeds the same Poisson kicks as a SpikeGeneratorGroup
# acting in the synapses slot (where PoissonInput acts). Prints one JSON object: spikes [[step, neuron]], driven, modelSha, equations.
#   python -I headToHead165Brian2.py <model.py> <testnet.json> <out.json>
import sys, json, hashlib, importlib.util
import numpy as np
from brian2 import NeuronGroup, Synapses, SpikeGeneratorGroup, SpikeMonitor, Network, defaultclock, prefs, ms, mV
model_path, net_path, out_path = sys.argv[1], sys.argv[2], sys.argv[3]
spec = importlib.util.spec_from_file_location("shiu_model", model_path); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
P = dict(M.default_params); d = json.load(open(net_path)); n, D = d["n"], d["D"]
prefs.codegen.target = "numpy"; defaultclock.dt = 0.1 * ms
neu = NeuronGroup(n, model=P["eqs"], method="linear", threshold=P["eq_th"], reset="v = v_rst; g = 0 * mV", refractory="rfc", namespace=P)
neu.v = P["v_0"]; neu.g = 0 * mV; neu.rfc = P["t_rfc"]; neu.rfc[np.arange(D)] = 0 * ms
syn = Synapses(neu, neu, "w : volt", on_pre="g += w", delay=P["t_dly"]); syn.connect(i=np.array(d["pre"]), j=np.array(d["post"]))
syn.w = np.array(d["cnt"]) * P["w_syn"]
k = np.array(d["kicks"]).reshape(-1, 2)
gen = SpikeGeneratorGroup(D, k[:, 1], k[:, 0] * 0.1 * ms)
kick = Synapses(gen, neu, on_pre="v_post += %r * mV" % float(P["w_syn"] / mV * P["f_poi"])); kick.connect(j="i")
mon = SpikeMonitor(neu)
Network(neu, syn, gen, kick, mon).run(d["steps"] * 0.1 * ms)
sp = sorted([int(round(float(t / (0.1 * ms)))), int(i)] for t, i in zip(mon.t, mon.i))
sha = hashlib.sha256(open(model_path, "rb").read()).hexdigest()
json.dump({"spikes": sp, "driven": D, "modelSha": sha, "equations": P["eqs"]}, open(out_path, "w"))
print("[h165-brian2] %d spikes" % len(sp))
