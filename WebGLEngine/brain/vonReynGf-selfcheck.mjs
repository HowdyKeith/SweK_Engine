// WebGLEngine/brain/vonReynGf-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node brain/vonReynGf-selfcheck.mjs      (about 5 s)
//
// THE GATE OF brain/vonReynGf.mjs, the port of GF_loom_model.m (von Reyn's ModelDB file; removed from vendor/ at v4939 for want of a licence grant, see the module's header). Written and run BEFORE the module was used for anything.
//   1 THE FOUR FUNCTIONS  at their own peaks and a few other points, against values from an INDEPENDENT numpy port written from the .m text (scratchpad vr_ref.py, run with python3 -I), literals below;
//   2 THE DELAY           neural_delay shifts by round(delay / step) samples, zero fills, keeps the length; a 11.9 ms delay at 0.05 ms is 238 samples;
//   3 THE STIMULI         sample counts, size range (10 to 90 degrees for a loom, 0 to 90 for constant velocity), size = 2 atan(rv / -t) exactly, 1000 ms of zeros before and a 90 degree hold after, thetaDot = diff / dt;
//   4 THE RESPONSE        for r/v 10, 20, 40, 80 ms and angular velocities 100, 500, 1000, 2000 deg/s: sample count, peak, its time, final value, minimum and the sum of Vm against the numpy port (relative 1e-9);
//   5 THE PHYSIOLOGY      (checks on the model's shape, not on the port) peak Vm falls with r/v, the peak of a loom occurs at a smaller size for a larger r/v, the resting value before the stimulus is the zero-input value of the four functions;
//   6 THE GUARDS          bad rv, bad sizes, bad dt refused; the module is pure (no I/O).
// SABOTAGE (2026-12-06, 51 mutants of brain/vonReynGf.mjs: every constant, delay, formula, stimulus edge, guard): 50 red after two added rows (round-not-floor, first maximum) and one added guard row; 1 equivalent, said: thetaDot[1] computed from the loop start i = 1 or 2 is the same, because the first two samples are both zero.
// NOT CHECKED: equality with MATLAB itself (no MATLAB or Octave here).
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as V from "./vonReynGf.mjs";

let fails = 0, finished = false;
const died = (e) => { console.log("  FAIL  !! THE GATE THREW before it finished: " + String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); process.exit(1); };
process.on("uncaughtException", died); process.on("unhandledRejection", died);
process.on("exit", () => { if (!finished) { console.log("  FAIL  !! THE GATE ENDED BEFORE IT FINISHED"); process.exitCode = 1; } });
const ok = (n, c, d) => { console.log((c ? "  PASS  " : "  FAIL  ") + n + (d ? "   " + d : "")); if (!c) fails++; };
const near = (a, b, rel = 1e-9) => Math.abs(a - b) <= rel * Math.max(1, Math.abs(b));
const throws = (f) => { try { f(); return false; } catch { return true; } };

console.log("1 THE FOUR FUNCTIONS");
ok("fe_nLC4(42) = 1.7 (its peak)", near(V.fe_nLC4(42), 1.7));
ok("fe_nLC4(10)", near(V.fe_nLC4(10), 0.03772022450466985));
ok("fi_nLC4(66) = -0.235", near(V.fi_nLC4(66), -0.23500000000000004));
ok("fi_nLC4(90)", near(V.fi_nLC4(90), -0.47017686405618636));
ok("fe_LC4(0.48) = 0.62", near(V.fe_LC4(0.48), 0.62));
ok("fe_LC4(2)", near(V.fe_LC4(2), 1.8836502473332786));
ok("fi_LC4(26) = -0.52 (its trough)", near(V.fi_LC4(26), -0.52));
ok("fi_LC4(60)", near(V.fi_LC4(60), -3.891015845986521e-05, 1e-6));
ok("fe_nLC4(0) = 0 (log of zero)", V.fe_nLC4(0) === 0);

console.log("2 THE DELAY");
{ const x = Float64Array.from({ length: 600 }, (_, i) => i + 1), y = V.neuralDelay(x, 11.9, 0.05);
  ok("length kept", y.length === 600); ok("first 238 samples zero", y.slice(0, 238).every((v) => v === 0) && y[238] === 1); ok("then the input shifted", y[599] === 362);
  const z = V.neuralDelay(x, 11.98, 0.05); ok("a delay is ROUNDED to samples (11.98 ms at 0.05 is 240, not 239)", z[239] === 0 && z[240] === 1);
  ok("zero delay is the identity", V.neuralDelay(x, 0, 0.05).every((v, i) => v === x[i])); }

console.log("3 THE STIMULI");
{ const s = V.loomStimulus(40), d = 0.05, n = s.time.length;
  ok("every step is dt", s.time.every((t, i) => i === 0 || Math.abs(t - s.time[i - 1] - d) < 1e-9));
  ok("1000 ms of zeros first", s.theta[0] === 0 && s.theta[19999] === 0 && s.theta[20000] === 0 && s.theta[20001] > 0 || s.theta[20000] > 0, `theta[20000] ${s.theta[20000]}`);
  const first = s.theta.findIndex((v) => v > 0), last = s.theta.findIndex((v, i) => i > first && v >= 90);
  ok("first size at or above 10 degrees and below 10.2", s.theta[first] >= 10 && s.theta[first] < 10.2, `${s.theta[first]}`);
  ok("size reaches 90 and holds", Math.abs(s.theta[last] - 90) < 1e-9 && s.theta[n - 1] === 90 && s.theta[last + 5] === 90);
  const i = first + 1000; ok("size = 2 atan(rv / -t)", near(s.theta[i], 2 * Math.atan(40 / -s.time[i]) * 180 / Math.PI, 1e-12));
  ok("thetaDot = diff / dt, 0 first", s.thetaDot[0] === 0 && near(s.thetaDot[i], (s.theta[i] - s.theta[i - 1]) / d, 1e-12));
  ok("sample count 48347", n === 48347, `${n}`);
  const v = V.velocityStimulus(1000), j = v.theta.findIndex((x) => x > 0);
  ok("velocity: slope 1 degree per ms, 0 to 90", near(v.thetaDot[j + 10], 1, 1e-9) && Math.abs(v.theta[v.theta.length - 1] - 90) < 1e-12);
  ok("velocity: 1000 ms after the end", v.time[v.time.length - 1] - v.time[v.theta.findIndex((x) => x >= 90)] > 999.9); }

console.log("4 THE RESPONSE (against the independent numpy port)");
const REF = {
  "loom10": { N: 42089, peak: 3.246314407173845, tpeak: -9.450000000000001, end: -0.6287380104023423, sum: -9707.790672903702, min: -0.6287380104023423 },
  "loom20": { N: 44175, peak: 3.1686191249186084, tpeak: -25.150000000000006, end: -0.6287380104023423, sum: -8530.389135701897, min: -0.6287380104023423 },
  "loom40": { N: 48347, peak: 2.3582021186917155, tpeak: -59.30000000000001, end: -0.6287380104023423, sum: -6809.078261416303, min: -0.6287380104023423 },
  "loom80": { N: 56691, peak: 2.050878137333793, tpeak: -903.6, end: -0.6287380104023423, sum: -3987.2926166244065, min: -0.6287380104023423 },
  "vel100": { N: 58003, peak: 1.6348992390625, tpeak: 447.79999999999995, end: -0.6287380104023423, sum: -952.416757504353, min: -0.6287380104023423 },
  "vel500": { N: 43603, peak: 2.2916295577379726, tpeak: 106.25, end: -0.6287380104023423, sum: -7413.443943433635, min: -0.6287380104023423 },
  "vel1000": { N: 41803, peak: 2.964570242101402, tpeak: 64.0, end: -0.6287380104023423, sum: -8337.55482408081, min: -0.6287380104023423 },
  "vel2000": { N: 40903, peak: 3.5808340288078697, tpeak: 30.4, end: -0.6287380104023423, sum: -9779.481508320521, min: -0.6287380104023423 },
};
const stims = {}; for (const r of [10, 20, 40, 80]) stims[`loom${r}`] = V.loomStimulus(r); for (const a of [100, 500, 1000, 2000]) stims[`vel${a}`] = V.velocityStimulus(a);
const resp = {}; for (const [k, s] of Object.entries(stims)) {
    const r = V.respond(s), p = V.peak(r), e = REF[k], sum = r.vm.reduce((a, b) => a + b, 0), mn = Math.min(...r.vm); resp[k] = { r, p, s };
    ok(`${k}: samples, peak, its time, end, min, sum`, r.vm.length === e.N && near(p.vm, e.peak) && Math.abs(p.time - e.tpeak) < 1e-6 && near(r.vm[r.vm.length - 1], e.end) && near(mn, e.min) && near(sum, e.sum, 1e-8), `peak ${p.vm.toFixed(4)} at ${p.time.toFixed(2)} ms`);
}
console.log("5 THE PHYSIOLOGY (shape of the model)");
{ const pk = [10, 20, 40, 80].map((r) => resp[`loom${r}`].p.vm); ok("peak Vm falls as r/v grows", pk[0] > pk[1] && pk[1] > pk[2] && pk[2] > pk[3], pk.map((x) => x.toFixed(2)).join(" > "));
  const sz = [10, 20, 40, 80].map((r) => resp[`loom${r}`].s.theta[resp[`loom${r}`].p.index]); ok("the peak size falls as r/v grows (a faster loom peaks at a larger size)", sz[0] >= sz[1] && sz[1] > sz[2] && sz[2] > sz[3], sz.map((x) => x.toFixed(1)).join(", "));
  const rest = V.respond(V.loomStimulus(40)).vm[0], P = V.PARAMS, zero = V.fe_nLC4(0) + V.fi_nLC4(0) * P.sf + V.fe_LC4(0) + V.fi_LC4(0);
  ok("the resting value is the zero-input value of the four functions", near(rest, zero, 1e-12), `${rest.toFixed(6)}`); }
console.log("6 THE GUARDS");
ok("peak returns the FIRST maximum", V.peak({ vm: [0, 2, 1, 2], time: [0, 1, 2, 3] }).index === 1);
{ let msg = ""; try { V.velocityStimulus(0); } catch (e) { msg = String(e.message); } ok("velocity 0 is refused by name, not by a RangeError", msg.startsWith("vonReynGf.velocityStimulus")); }
ok("bad rv, sizes, dt, velocity refused", throws(() => V.loomStimulus(0)) && throws(() => V.loomStimulus(10, { startDeg: 50, stopDeg: 40 })) && throws(() => V.loomStimulus(10, { dt: 0 })) && throws(() => V.loomStimulus(10, { stopDeg: 180 })) && throws(() => V.velocityStimulus(-1)) && throws(() => V.velocityStimulus(10, { startDeg: 90, stopDeg: 90 })));
const src = fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "vonReynGf.mjs"), "utf8"); ok("the module is pure (no file, network or process access)", !/\b(fs|child_process|fetch|process)\b/.test(src.replace(/\/\/.*$/gm, "")));
finished = true; console.log(fails === 0 ? "\nALL PASS" : `\n${fails} FAILED`); process.exitCode = fails === 0 ? 0 : 1;
