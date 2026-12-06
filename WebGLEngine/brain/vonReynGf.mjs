// WebGLEngine/brain/vonReynGf.mjs -- a port of GF_loom_model.m (von Reyn et al. 2017, Neuron 94:1190; the MATLAB file is by Catherine von Reyn, ModelDB, 06/2017).
// PROVENANCE: the .m file was supplied by Keith (upload, 2026-12-06) and was vendored beside this port until v4939, when it was REMOVED from the tree because it carries no licence
// grant (the licence register requires one for third-party bytes, and a release would redistribute it). It remains in git history before v4939. The parameters below are the paper's fitted values as the file states them.
// The Giant Fiber's membrane potential as a LINEAR sum of two delayed, fitted components of the stimulus' angular size theta (deg) and angular velocity thetaDot (deg per ms, as in the MATLAB, whose time step is in ms):
//   non-LC4 = fe_nLC4(theta delayed 11.9 ms) + sf * fi_nLC4(theta delayed 37.5 ms);   LC4 = fe_LC4(thetaDot delayed 10.8 ms) + fi_LC4(theta delayed 24.8 ms);   Vm = non-LC4 + LC4.
// Pure: no I/O. The MATLAB runs at 20 kHz (0.05 ms) with 1000 ms before and 1000 ms after the expansion; those are the defaults here.
// Input is ONLY angular size and velocity: it has no pixels and no motion detection, so a striped stimulus cannot be given to it (it sees the same theta).
// NOT CHECKED: that this port equals MATLAB's output sample by sample (no MATLAB or Octave here; the gate compares with an independent numpy port written from the .m text).
"use strict";
export const PARAMS = { eDelayNon: 11.9, iDelayNon: 37.5, eDelayLc4: 10.8, iDelayLc4: 24.8, Ce_nLC4: [1.7, 42, 0.52], Ci_nLC4: [-0.53, 0.59, 66, -11], sf: 2.27, Ce_LC4: [-0.68, 2.6, 2.8, 0.48], Ci_LC4: [-0.52, 26, 7.8] };
export const fe_nLC4 = (x, C = PARAMS.Ce_nLC4) => C[0] * Math.exp(-((Math.log(x) - Math.log(C[1])) ** 2) / (2 * C[2] ** 2));
export const fi_nLC4 = (x, C = PARAMS.Ci_nLC4) => C[0] + C[1] / (1 + Math.exp(-(x - C[2]) / C[3]));
export const fe_LC4 = (x, C = PARAMS.Ce_LC4) => C[0] + C[1] / (1 + Math.exp(-C[2] * (x - C[3])));
export const fi_LC4 = (x, C = PARAMS.Ci_LC4) => C[0] * Math.exp(-((x - C[1]) ** 2) / (2 * C[2] ** 2));
// MATLAB's neural_delay: shift right by round(delay / msStep) samples, zero filled, same length.
export function neuralDelay(x, delay, msStep) { const n = Math.round(delay / msStep), out = new Float64Array(x.length); for (let i = n; i < x.length; i++) out[i] = x[i - n]; return out; }
const colonDown = (stop, start, dt) => { const n = Math.floor((stop - start) / dt + 1e-9) + 1, out = new Float64Array(n); for (let k = 0; k < n; k++) out[n - 1 - k] = stop - k * dt; return out; }; // fliplr(stop:-dt:start)
function assemble(expT, expSize, stopDeg, dt, pad) {
    const nPre = Math.floor(pad / dt + 1e-9) + 1, nPost = Math.floor(pad / dt + 1e-9) + 1, N = nPre + expT.length + nPost, time = new Float64Array(N), theta = new Float64Array(N);
    for (let i = 0; i < nPre; i++) time[i] = expT[0] - dt - pad + i * dt;
    for (let i = 0; i < expT.length; i++) { time[nPre + i] = expT[i]; theta[nPre + i] = expSize[i]; }
    for (let i = 0; i < nPost; i++) { time[nPre + expT.length + i] = expT[expT.length - 1] + dt + i * dt; theta[nPre + expT.length + i] = stopDeg; }
    const thetaDot = new Float64Array(N); for (let i = 1; i < N; i++) thetaDot[i] = (theta[i] - theta[i - 1]) / dt;
    return { time, theta, thetaDot, dt };
}
// A looming (r/v) stimulus: rv in ms, sizes in degrees; size = 2 atan(rv / -t), t from -rv / tan(start/2) to -rv / tan(stop/2) (ms before collision).
export function loomStimulus(rv, { startDeg = 10, stopDeg = 90, dt = 0.05, pad = 1000 } = {}) {
    if (!(rv > 0) || !(startDeg > 0) || !(stopDeg > startDeg) || !(stopDeg < 180) || !(dt > 0)) throw new Error("vonReynGf.loomStimulus: rv > 0, 0 < start < stop < 180, dt > 0");
    const d2r = Math.PI / 180, t0 = -rv / Math.tan(startDeg * d2r / 2), t1 = -rv / Math.tan(stopDeg * d2r / 2), T = colonDown(t1, t0, dt), S = new Float64Array(T.length);
    for (let i = 0; i < T.length; i++) S[i] = 2 * Math.atan(rv / -T[i]) / d2r;
    return assemble(T, S, stopDeg, dt, pad);
}
// A constant angular velocity stimulus: angVel in deg per SECOND (the MATLAB divides by 1000 to deg per ms), size = angVel * t from startDeg to stopDeg.
export function velocityStimulus(angVel, { startDeg = 0, stopDeg = 90, dt = 0.05, pad = 1000 } = {}) {
    if (!(angVel > 0) || !(stopDeg > startDeg) || !(dt > 0)) throw new Error("vonReynGf.velocityStimulus: angVel > 0, start < stop, dt > 0");
    const v = angVel / 1000, T = colonDown(stopDeg / v, startDeg / v, dt), S = T.map((t) => v * t);
    return assemble(T, S, stopDeg, dt, pad);
}
// The membrane potential of a stimulus {time, theta, thetaDot, dt}: the two components and their sum.
export function respond(stim, P = PARAMS) {
    const { theta, thetaDot, dt } = stim, N = theta.length, de = neuralDelay(theta, P.eDelayNon, dt), di = neuralDelay(theta, P.iDelayNon, dt), dv = neuralDelay(thetaDot, P.eDelayLc4, dt), dl = neuralDelay(theta, P.iDelayLc4, dt);
    const nonLC4 = new Float64Array(N), lc4 = new Float64Array(N), vm = new Float64Array(N);
    for (let i = 0; i < N; i++) { nonLC4[i] = fe_nLC4(de[i], P.Ce_nLC4) + fi_nLC4(di[i], P.Ci_nLC4) * P.sf; lc4[i] = fe_LC4(dv[i], P.Ce_LC4) + fi_LC4(dl[i], P.Ci_LC4); vm[i] = nonLC4[i] + lc4[i]; }
    return { time: stim.time, nonLC4, lc4, vm };
}
export function peak(r) { let k = 0; for (let i = 1; i < r.vm.length; i++) if (r.vm[i] > r.vm[k]) k = i; return { vm: r.vm[k], time: r.time[k], index: k }; }
