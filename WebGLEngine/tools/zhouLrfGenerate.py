#!/usr/bin/env python3
# WebGLEngine/tools/zhouLrfGenerate.py -- generates a REDUCED training and testing set of motion-flow fields for the loom-detection models of Zhou, Li, Kim, Lafferty and Clark 2022 (eLife 11:e72067), by RUNNING (not copying) the numpy stimulus code of their repository ClarkLabCode/LoomDetectionANN (AGPL-3.0; cloned outside this repo at the path given by --repo). Round 69 of brain/STEALTH_ROUNDS_WIP.md.
#   PYTHONPATH=tools/zhouShim venv/bin/python tools/zhouLrfGenerate.py --repo /home/user/clarklabcode/loomdetectionann --out DIR --M 1 --n-hit 20 --n-miss 10 --n-retreat 10 --n-rot 40 --m-hit 6 --m-miss 3 --m-retreat 3 --m-rot 12 --nns 10 --cores 4 --seed 1
# The repository's own settings are kept (R 1, dt 0.01 s, zero-field dynamics, receptive field half-width 30 deg, K 12, L 4, sample dt 0.03 s, delay 0.03 s, speeds 2R to 10R per s, start distance 5R, rotation scenes of 100 balls, 50 steps, 200 deg/s); only the NUMBER of lists is reduced (a list holds --nns trajectories).
# The repository was written for python 3.7; run with PYTHONPATH=tools/zhouShim so that tools/zhouShim/sitecustomize.py (np.int and np.float aliases, np.save retrying ragged lists as object arrays) is loaded in every process, the joblib workers included. Nothing else is patched.
import argparse, os, sys, time, numpy as np
ap = argparse.ArgumentParser()
for k, d in (("repo", None), ("out", None)): ap.add_argument("--" + k, required=True)
for k, d in (("M", 1), ("n-hit", 20), ("n-miss", 10), ("n-retreat", 10), ("n-rot", 40), ("m-hit", 6), ("m-miss", 3), ("m-retreat", 3), ("m-rot", 12), ("nns", 10), ("cores", 4), ("seed", 1)): ap.add_argument("--" + k, type=int, default=d)
a = ap.parse_args()
sys.path.insert(0, os.path.join(a.repo, "stimulus_core"))
import dynamics_3d as dn3d, samples_generation_multi_units as sg
np.random.seed(a.seed)
M, R, dt = a.M, 1, 0.01
set_number = 1000 + M
savepath = os.path.join(a.out, "")
base = f"{savepath}set_{set_number}/"
for part in ("training", "testing"):
    for k in ("hit", "miss", "retreat", "rotation"):
        for sub in ("intensities_samples_cg", "UV_flow_samples"): os.makedirs(f"{base}{part}/{k}/{sub}", exist_ok=True)
for k in ("hit", "miss", "retreat"):
    for sub in ("trajectories", "distances/sample"): os.makedirs(f"{base}other_info/{k}/{sub}", exist_ok=True)
os.makedirs(f"{base}other_info/rotation/trajectories", exist_ok=True)
t0 = time.time()
sg.generate_samples_par_exp(M, R, dt, dn3d.dynamics_fun_zero_field, np.zeros(M), 0.0, 0.0, np.deg2rad(30), 12, 4, 0.03, 0.03, 5.0 * R, 5.01 * R, 2.0 * R, 10.0 * R, 100, 50, 5 * R, 15 * R, 200.0,
                            a.n_hit, a.n_miss, a.n_retreat, a.n_rot, a.m_hit, a.m_miss, a.m_retreat, a.m_rot, a.nns, set_number, savepath, a.cores)
print("seconds", round(time.time() - t0, 1))
