#!/usr/bin/env python3
# WebGLEngine/tools/zhouSantonFlows.py -- Round 70 of brain/STEALTH_ROUNDS_WIP.md: renders the Santon et al. 2025 treadmill stimuli (an ellipse expanding exponentially for 10 s, plain / static stripes / stripes moving DOWN at 4 Hz, Weber contrast 0.2 to 1) into the frame of ONE loom-detection unit and computes its optical-flow fields with the Hassenstein-Reichardt code of ClarkLabCode/LoomDetectionANN (run, not copied). Written BEFORE any run.
#   (Round 71 adds --T SECONDS, the duration of the 10-to-53-degree exponential expansion, default 10; the stripes keep their 4 Hz.)
#   PYTHONPATH=tools/zhouShim venv/bin/python tools/zhouSantonFlows.py --repo /home/user/clarklabcode/loomdetectionann --out brain/zhouLrfRuns/santon_flows.npz [--gate]
# Geometry of the unit's frame (the repository's own): 64 x 64 pixels, azimuthal-equidistant map of a 60 degree receptive field (theta = distance/23.5 pixels x 30 degrees; x = vertical axis, up positive, y = horizontal, z = viewing axis), built with the repository's get_angle_matrix and get_coord_matrix. Each pixel is the mean of 3 x 3 sub-pixels (anti-aliasing).
# Stimulus (the series' stealthMotion.ellipseStimulus, in angles): vertical diameter dV(t) = 10 * (53/10)^(t/10) degrees, horizontal diameter dH = dV * 74/53, centred on the axis; background luminance 1; dark ellipse 1 - wc; stripes: 3 cycles over the ellipse height, dark (1 - wc) for 1/6 of a cycle and light (1 + wc) otherwise; moving stripes shift DOWN by 4 cycles/s. (Twice the series' 0.5 luminance scale, so that a Weber contrast of 1 is a luminance step of 1, the size of the object step in the training frames.)
# Time: frames every 0.03 s (the repository's sample step) from t = 0.03 to 10 s; the repository's filter constants (dt 0.01, delay 0.03 s, spatial Gaussian L/2 = 2 pixels truncated at 4 sd).
# Output: for each of the 15 stimuli (stripes in none/static/moving x wc in 0.2 0.4 0.6 0.8 1), the effective input X[step, 144] (sum over the four flow fields of the field rotated by -k, k = [0, 2, 1, 3], so that a filter's response is <X, W>), float32.
# --gate: only checks the renderer against the repository's own ball renderer (a bright disc, 15 degree angular radius, same frame) and prints the fraction of pixels differing by more than 0.5.
import sys, os, argparse, numpy as np
ap = argparse.ArgumentParser(); ap.add_argument("--repo", required=True); ap.add_argument("--out", default=None); ap.add_argument("--gate", action="store_true"); ap.add_argument("--T", type=float, default=10.0); ap.add_argument("--up", action="store_true"); ap.add_argument("--axis", default="y", choices=["y", "x"]); a = ap.parse_args()  # Round 94: --axis x makes the stripes vertical bars (3 cycles over the ellipse's width) that shift RIGHT (larger column) at 4 Hz, LEFT with --up; with --axis x only the static and moving stimuli are rendered (the plain ellipse is the same). # Round 73: --up makes the moving stripes shift UP, and renders only the moving stimuli
sys.path.insert(0, os.path.join(a.repo, "stimulus_core"))
import optical_signal as opsg, flow_field as flfd
K, L, PAD, SS = 12, 4, 8, 3
N = K * L + 2 * PAD  # 64
theta_r = np.deg2rad(30)
def angle_maps(sub):  # coordinate maps at sub-pixel resolution (sub x finer), same formulas as the repository's generator
    n = N * sub; c = (np.arange(n) + 0.5) / sub - 0.5 - (N - 1) / 2.  # pixel-centre coordinates in pixels, origin at the frame centre
    coords_y, coords_x = np.meshgrid(c, -c); dm = np.sqrt(coords_y ** 2 + coords_x ** 2)
    theta, phi = opsg.get_angle_matrix(theta_r, coords_x, coords_y, dm, K, L)
    return opsg.get_coord_matrix(phi, theta, D=1.)
CM = angle_maps(SS)  # (64*SS, 64*SS, 3): x (vertical up), y (horizontal), z
EL = np.arctan2(CM[..., 0], CM[..., 2]); AZ = np.arctan2(CM[..., 1], CM[..., 2])
def down_pool(f): return f.reshape(N, SS, N, SS).mean(axis=(1, 3))
def ellipse_frame(t, stripes, wc, T=10.0, startV=10.0, finalV=53.0, finalH=74.0, cycles=3, dark_frac=1 / 6, hz=4.0):
    dV = startV * (finalV / startV) ** (min(max(t / T, 0), 1)); dH = dV * finalH / finalV; aV, aH = np.deg2rad(dV / 2), np.deg2rad(dH / 2)
    inside = (AZ / aH) ** 2 + (EL / aV) ** 2 < 1; dark, light = 1 - wc, 1 + wc
    if stripes == "none": lum = np.where(inside, dark, 1.0)
    else:
        s = ((AZ / aH) if a.axis == "x" else (-EL / aV)) / 2 + 0.5; phase = (-1 if a.up else 1) * hz * t if stripes == "moving" else 0.0; u = (s * cycles - phase) % 1.0   # larger s is lower in the frame, the pattern is a function of (s - phase/cycles): it moves DOWN
        lum = np.where(inside, np.where(u < dark_frac, dark, light), 1.0)
    return down_pool(lum)
if a.gate:
    c1 = np.arange(N) - (N - 1) / 2.; cy1, cx1 = np.meshgrid(c1, -c1); dm1 = np.sqrt(cy1 ** 2 + cx1 ** 2)
    th1, ph1 = opsg.get_angle_matrix(theta_r, cx1, cy1, dm1, K, L); cm1 = opsg.get_coord_matrix(ph1, th1, D=1.)   # exactly the repository generator's maps
    cf, cf_raw, hit = opsg.get_one_intensity(1, np.array([[0.0, 0.0, 4.0]]), np.array([1.0]), theta_r, th1, cm1, K, L, PAD, np.zeros(1), 0.0)
    ang = np.rad2deg(opsg.get_angular_size(0.0, 0.0, 4.0, 1.0)); mine = down_pool(np.where(np.arccos(np.clip(CM[..., 2], -1, 1)) <= np.deg2rad(ang), 1.0, 0.0))
    print(f"repository ball at distance 4, radius 1: angular radius {ang:.3f} degrees; pixels differing by more than 0.5 between my disc and the repository frame: {np.mean(np.abs(mine - cf_raw[0]) > 0.5) * 100:.2f} % (disc pixels {cf_raw[0].sum():.0f}); mean absolute difference {np.mean(np.abs(mine - cf_raw[0])):.4f}")
    for (bx, by) in ((1.5, 0.0), (0.0, 1.5)):   # orientation: a ball up (x) and a ball to the side (y) must land where my angular coordinates put them
        cf2, cf2_raw, _ = opsg.get_one_intensity(1, np.array([[bx, by, 4.0]]), np.array([1.0]), theta_r, th1, cm1, K, L, PAD, np.zeros(1), 0.0)
        cdir = np.array([bx, by, 4.0]) / np.linalg.norm([bx, by, 4.0]); ang2 = np.rad2deg(opsg.get_angular_size(bx, by, 4.0, 1.0)); m2 = down_pool(np.where(np.arccos(np.clip(CM @ cdir, -1, 1)) <= np.deg2rad(ang2), 1.0, 0.0))
        rows, cols = np.nonzero(cf2_raw[0] > 0.5); print(f"ball at (x {bx}, y {by}): repository disc centre row {rows.mean():.1f}, column {cols.mean():.1f}; pixels differing by more than 0.5 from mine {np.mean(np.abs(m2 - cf2_raw[0]) > 0.5) * 100:.2f} %")
    sys.exit(0)
SAMPLE_DT, DT, DELAY, ROT = 0.03, 0.01, 0.03, [0, 2, 1, 3]
corners = opsg.get_leftup_corners(K, L, PAD); sf = flfd.get_space_filter(L / 2, 4)
def eff(UV):
    F = np.asarray(UV[0], np.float64).reshape(K, K, 4); out = np.zeros((K, K))
    for d in range(4): out += np.rot90(F[..., d], -ROT[d])
    return out.reshape(-1)
out = {}
for stripes in (("moving",) if a.up else (("static", "moving") if a.axis == "x" else ("none", "static", "moving"))):
    for wc in (0.2, 0.4, 0.6, 0.8, 1.0):
        filt = np.zeros((1, K * K, 4)); seq = []
        for n in range(1, int(round(a.T / SAMPLE_DT)) + 1):
            f = ellipse_frame(n * SAMPLE_DT, stripes, wc, T=a.T)
            filt, cur = flfd.get_filtered_and_current(filt, f[None], corners, sf, K, L, PAD, DT, DELAY)   # the repository's order: update the filtered signal, then the flow from (updated filtered, current)
            UV = flfd.get_flow_fields(filt, cur, corners, K, L, PAD)
            seq.append(np.zeros(K * K) if np.ndim(UV[0]) == 1 else eff(UV))   # a frame with no flow anywhere is stored as zeros (the repository marks it with a single -1)
        out[f"{stripes}_{wc}"] = np.stack(seq).astype(np.float32); print(stripes, wc, out[f"{stripes}_{wc}"].shape, flush=True)
np.savez_compressed(a.out, **out)
