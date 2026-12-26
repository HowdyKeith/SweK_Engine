// WebGLEngine/tools/flyPlumeSweep.mjs -- the sabotage sweep of A Day in the Life, stage 11a (brain/FLY_DAY_DEMO_WIP.md section 19, as 19.8 amends it): MUTANTS against the pure gate tools/ship/flyPlume-selfcheck.mjs.
// Each mutant is one exact text replacement; the file is restored after each. Every mutant must apply once and turn the gate red.
//   node tools/flyPlumeSweep.mjs [--dry (only check that every mutant applies once)] [--only 17,18 (those mutants)] [--part i/k (every k-th mutant from the i-th, 1-based: k copies of the engine can sweep
//   at once, each its own)]
// THE GATE RUNS FIRST UNMUTATED: a gate that is red on its own would make every mutant red, so then no mutant is counted and the sweep fails.
// No mutant here makes the gate run a registered seed. The gate runs only try-out seeds (870000001 + k) and draws it gives, and it stops before any trial when a check of its sections 1 to 4 fails; the
// mutants that move the try-outs (tryoutSeed0 onto 770000001, argsOf's try-out seed onto the registered one, seedsOf's step) are caught there.
// Not in the list, because the gate's inputs cannot tell them from the code (equivalent mutants): the NaN line of sincosDegInto (a NaN angle gives NaN through the kernels anyway); s <= 1 in the polar
// method, u <= pturn for the turn, and the success rule's <= 2 against < 2 (an exact tie has no chance in the try-outs and hand-made walks); maxM0 with >= (it differs only at -0, which the model cannot
// tell from +0); max(0, v) on the speed (1 + 0.45 ON - 0.8 OFF stays above 0, as OFF <= 1); the rounding of boundsFor's floor and ceil at 200 and 2000 trials (whole numbers there); kernelCos's
// u = 1 + hz (its compensated sum u + ((1 - u) - hz) gives 1 - hz from either, to an ulp: the first sweep's M2, green); a constant's shorter decimal that is the same double (the first sweep's M13,
// green: Lg3 = 2.857142874366239e-01; now a decimal 2 ulps away). The Octave transcription
// (tools/plumeOctaveRef.m and .mjs) is not mutated: the gate reads its committed output and does not run Octave.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
const budgetIsOwn = "no per-gate budget: this is a hand-run sabotage sweep, and its limit is a ceiling so that a mutant that hangs its gate cannot hang the sweep; how long a run took is not read, so gateBudget.MEASURED has nothing to say about it.";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."), GATE = path.join(ENG, "tools", "ship", "flyPlume-selfcheck.mjs");
const FM = "brain/fixedMath.mjs", PL = "brain/flyPlume.mjs", RN = "tools/flyPlumeRun.mjs", AG = "tools/flyDayStage11aAgg.mjs", PY = "tools/plumeToRaw.py";
export const MUTANTS = [
    // fixedMath: the kernels, sin and cos in degrees, log
    [FM, "return x + v * (S1 + z * r);", "return x + v * (S1 - z * r);"],
    [FM, "hz = 0.5 * z, u = 1 - hz;", "hz = 0.25 * z, u = 1 - hz;"],
    [FM, "S3 = -1.98412698298579493134e-04,", "S3 = -1.98412698298579e-04,"],
    [FM, "C2 = -1.38888888888741095749e-03,", "C2 = -1.38888888888741e-03,"],
    [FM, "const RAD = Math.PI / 180;", "const RAD = 3.14159 / 180;"],
    [FM, "case 1: out[0] = c; out[1] = -s; break;", "case 1: out[0] = c; out[1] = s; break;"],
    [FM, "default: out[0] = -c; out[1] = s;", "default: out[0] = c; out[1] = s;"],
    [FM, "q = Math.floor(a / 90 + 0.5)", "q = Math.floor(a / 90)"],
    [FM, "const a = deg - 360 * Math.floor(deg / 360),", "const a = deg - 360 * Math.round(deg / 360),"],
    [FM, "if (k === 0) return f - s * (f - R);", "if (k === 0) return f - s * (f + R);"],
    [FM, "return dk * ln2_hi - ((s * (f - R) - dk * ln2_lo) - f);", "return dk * ln2_hi - ((s * (f - R) + dk * ln2_lo) - f);"],
    [FM, "if (((hx & 0x7fffffff) | lx) === 0) return -Infinity;", "if (((hx & 0x7fffffff) | lx) === 0) return 0;"],
    [FM, "Lg3 = 2.857142874366239149e-01,", "Lg3 = 2.85714287436624e-01,"],
    // fixedMath: the streams
    [FM, "a = (a + 0x9e3779b9) | 0;", "a = (a + 0x9e3779b8) | 0;"],
    [FM, "t = Math.imul(t, 0x21f0aaad); t ^= t >>> 15;", "t = Math.imul(t, 0x21f0aaad); t ^= t >>> 16;"],
    [FM, "d = (d << 11) | (d >>> 21);", "d = (d << 11) | (d >>> 20);"],
    [FM, "r = Math.imul((m << 7) | (m >>> 25), 9)", "r = Math.imul((m << 7) | (m >>> 25), 7)"],
    [FM, "c ^= a; d ^= b; b ^= c; a ^= d; c ^= t;", "c ^= a; d ^= b; b ^= c; a ^= d; c ^= b;"],
    [FM, "const a = next32() >>> 5, b = next32() >>> 6;", "const a = next32() >>> 6, b = next32() >>> 5;"],
    [FM, "return (a * 67108864 + b) / 9007199254740992;", "return (a * 67108864 + b) / 9007199254740991;"],
    [FM, "if (s > 0 && s < 1) return p * Math.sqrt(-2 * logFixed(s) / s);", "if (s > 0 && s < 1) return q * Math.sqrt(-2 * logFixed(s) / s);"],
    [FM, "seed < 0 || seed > 0xffffffff", "seed < 0 || seed > 0xfffffffff"],
    [FM, "z: () => { const v = s.z(); kept.push(v); return v; }", "z: () => { const v = s.z(); return v; }"],
    [FM, "if (i >= values.length) throw", "if (i > values.length) throw"],
    // flyPlume: 19.2 to 19.4's constants
    [PL, 'registeredAt: "81f543b47"', 'registeredAt: "81f543b48"'],
    [PL, "trials: 2000, seed0: 770000001, tryoutSeed0: 870000001,", "trials: 2000, seed0: 770000002, tryoutSeed0: 870000001,"],
    [PL, "trials: 2000, seed0: 770000001, tryoutSeed0: 870000001,", "trials: 2000, seed0: 770000001, tryoutSeed0: 770000001,"],
    [PL, "samples: 3600, scoreAt: 2700, successCm: 2, missedBelowCm: -30,", "samples: 3600, scoreAt: 2699, successCm: 2, missedBelowCm: -30,"],
    [PL, "samples: 3600, scoreAt: 2700, successCm: 2, missedBelowCm: -30,", "samples: 3600, scoreAt: 2700, successCm: 2.5, missedBelowCm: -30,"],
    [PL, "samples: 3600, scoreAt: 2700, successCm: 2, missedBelowCm: -30,", "samples: 3600, scoreAt: 2700, successCm: 2, missedBelowCm: -25,"],
    [PL, 'conditions: Object.freeze(["FULL", "NO-ODOUR", "WIND-OFF", "ONx0", "OFFx0"]),', 'conditions: Object.freeze(["FULL", "NO-ODOUR", "WIND-OFF", "OFFx0", "ONx0"]),'],
    [PL, "bounds: Object.freeze({ port: Object.freeze([59, 73]),", "bounds: Object.freeze({ port: Object.freeze([59, 74]),"],
    [PL, "noOdour: 1, windOff: 5, onX0: 5, offX0: 3 }),", "noOdour: 2, windOff: 5, onX0: 5, offX0: 3 }),"],
    [PL, "noOdour: 1, windOff: 5, onX0: 5, offX0: 3 }),", "noOdour: 1, windOff: 5, onX0: 5, offX0: 2 }),"],
    [PL, "cm10: Object.freeze([134, 138]),", "cm10: Object.freeze([135, 139]),"],
    [PL, '"OFF×0": 0.70, SUPPORTED: 0.33 }),', '"OFF×0": 0.70, SUPPORTED: 0.34 }),'],
    [PL, "tau_OFF1: 31, tau_OFF2: 242,", "tau_OFF1: 31, tau_OFF2: 240,"],
    [PL, "kup: 5, kdown: 0.5,", "kup: 5, kdown: 0.6,"],
    // flyPlume: the conversion and the switches
    [PL, "kup: m.kup / ts, kdown: m.kdown / ts,", "kup: m.kup * ts, kdown: m.kdown / ts,"],
    [PL, "tau_Aoff: m.tau_Aoff * ts,", "tau_Aoff: m.tau_Aon * ts,"],
    [PL, 'else if (cond === "WIND-OFF") { p.kup = 0; p.kdown = 0; }', 'else if (cond === "WIND-OFF") { p.kup = 0; }'],
    [PL, 'else if (cond === "OFFx0") p.scaleOFF = 0;', 'else if (cond === "OFFx0") p.scaleON = 0;'],
    // flyPlume: MATLAB's arithmetic
    [PL, "r = a - f >= 0.5 ? f + 1 : f;", "r = a - f > 0.5 ? f + 1 : f;"],
    [PL, "return v < 0 ? -r : r;", "return r;"],
    [PL, "export const modM = (a, m) => a - Math.floor(a / m) * m;", "export const modM = (a, m) => a % m;"],
    [PL, "export const maxM0 = (v) => (v > 0 ? v : 0);", "export const maxM0 = (v) => Math.max(0, v);"],
    // flyPlume: the plume
    [PL, "at: (y, x, t) => data[((t - 1) * cols + (x - 1)) * rows + (y - 1)]", "at: (y, x, t) => data[((t - 1) * rows + (y - 1)) * cols + (x - 1)]"],
    [PL, "if (h % 97 === 7) return NaN;", "if (h % 97 === 8) return NaN;"],
    [PL, "const t = modM(i - 1, PLUME.frame.loop) + 1,", "const t = modM(i, PLUME.frame.loop) + 1,"],
    [PL, "PLUME.frame.loop) + 1, xi = roundM(10 * x / PLUME.frame.pxMm) + PLUME.frame.midCol,", "PLUME.frame.loop) + 1, xi = roundM(10 * x / PLUME.frame.pxMm) + PLUME.frame.midCol + 1,"],
    [PL, "PLUME.frame.midCol, yi = -roundM(10 * y / PLUME.frame.pxMm) + 1;\n    if (!(xi >= 1 && xi <= PLUME.frame.cols && yi >= 1 && yi <= PLUME.frame.rows)) return 0;",
        "PLUME.frame.midCol, yi = -roundM(10 * y / PLUME.frame.pxMm);\n    if (!(xi >= 1 && xi <= PLUME.frame.cols && yi >= 1 && yi <= PLUME.frame.rows)) return 0;"],
    [PL, "yi <= PLUME.frame.rows)) return 0;", "yi < PLUME.frame.rows)) return 0;"],
    [PL, "return maxM0(plume.at(yi, xi, t));", "return plume.at(yi, xi, t);"],
    // flyPlume: one trial
    [PL, "for (let h = 1; h <= 360; h++) D[h] = -F.sinDeg(h);", "for (let h = 1; h <= 360; h++) D[h] = F.sinDeg(h);"],
    [PL, "const H = roundM(modM(heading, 359)) + 1,", "const H = roundM(modM(heading, 360)) + 1,"],
    [PL, "const H = roundM(modM(heading, 359)) + 1,", "const H = roundM(modM(heading, 359)),"],
    [PL, "let x = (rng.u() * 16) - 8, y = rng.u() * 5 - 30, heading = 360 * rng.u();", "let y = rng.u() * 5 - 30, x = (rng.u() * 16) - 8, heading = 360 * rng.u();"],
    [PL, "let x = (rng.u() * 16) - 8, y = rng.u() * 5 - 30, heading = 360 * rng.u();", "let x = (rng.u() * 10) - 5, y = rng.u() * 5 - 30, heading = 360 * rng.u();"],
    [PL, "<= PLUME.successCm) found = i;", "<= PLUME.successCm) found = i + 1;"],
    [PL, "if (i === PLUME.scoreAt) at = [x, y];", "if (i === PLUME.scoreAt + 1) at = [x, y];"],
    [PL, "if (i === samples) last = [x, y];", "if (i === samples - 1) last = [x, y];"],
    [PL, "const odor = p.noOdour ? 0 : odourAt(plume, x, y, i);", "const odor = odourAt(plume, x, y, i);"],
    [PL, "const AonN = Aon + (odor - Aon) / p.tau_Aon,", "const AonN = Aon + (odor - Aon) / p.tau_Aoff,"],
    [PL, "const C = odor / (odor + p.beta + Aon),", "const C = odor / (odor + p.beta + AonN),"],
    [PL, "odorONn = p.scaleON * ONn;", "odorONn = p.scaleON * ON;"],
    [PL, "const CoffN = odor / (odor + Aoff + p.beta),", "const CoffN = odor / (odor + AoffN + p.beta),"],
    [PL, "Rn = R + (Coff - R) / p.tau_OFF1,", "Rn = R + (CoffN - R) / p.tau_OFF1,"],
    [PL, "Rhn = Rh + (Coff - Rh) / p.tau_OFF2,", "Rhn = Rh + (Coff - Rh) / p.tau_OFF1,"],
    [PL, "odorOFFn = p.scaleOFF * maxM0(Rh - R);", "odorOFFn = p.scaleOFF * maxM0(Rhn - Rn);"],
    [PL, "odorOFFn = p.scaleOFF * maxM0(Rh - R);", "odorOFFn = p.scaleOFF * maxM0(R - Rh);"],
    [PL, "const pturn = p.turnbase - p.tmodON * odorON + p.tmodOFF * odorOFF;", "const pturn = p.turnbase + p.tmodON * odorON + p.tmodOFF * odorOFF;"],
    [PL, "const pturn = p.turnbase - p.tmodON * odorON + p.tmodOFF * odorOFF;", "const pturn = p.turnbase - p.tmodON * odorONn + p.tmodOFF * odorOFF;"],
    [PL, "const turn = rng.u() < pturn ? 1 : 0, sign = roundM(rng.u()) * 2 - 1, z = rng.z();", "const turn = rng.u() < pturn ? 1 : 0, z = rng.z(), sign = roundM(rng.u()) * 2 - 1;"],
    [PL, "sign = roundM(rng.u()) * 2 - 1, z = rng.z();", "sign = 1 - roundM(rng.u()) * 2, z = rng.z();"],
    [PL, "const N = turn * p.tsigma * sign * (z * z);", "const N = turn * p.tsigma * sign * z;"],
    [PL, "downwind = p.kdown * D[H],", "downwind = -p.kdown * D[H],"],
    [PL, "upwind = -p.kup * (D[H] * odorON);", "upwind = -p.kup * (D[H] * odorONn);"],
    [PL, "- p.vmodOFF * odorOFF));", "- p.vmodOFF * odorON));"],
    [PL, "F.sincosDegInto(heading - 90, sc);", "F.sincosDegInto(headingN - 90, sc);"],
    [PL, "const rho = v / 150, dx = rho * sc[1], dy = rho * sc[0];", "const rho = v / 500, dx = rho * sc[1], dy = rho * sc[0];"],
    [PL, "const rho = v / 150, dx = rho * sc[1], dy = rho * sc[0];", "const rho = v / 150, dx = rho * sc[0], dy = rho * sc[1];"],
    // flyPlume: the scores, the rows, the shape
    [PL, 'return at[1] < PLUME.missedBelowCm ? "MISSED" : "FAILED";', 'return at[1] <= PLUME.missedBelowCm ? "MISSED" : "FAILED";'],
    [PL, "t.found >= 1 && t.found <= n;", "t.found >= 1 && t.found < n;"],
    [PL, "if (i > PLUME.scoreAt) return;", "if (i > PLUME.samples) return;"],
    [PL, "const b = Math.floor(Math.abs(x) / PLUME.binCm);", "const b = Math.floor(x / PLUME.binCm);"],
    [PL, "if (v < 0) { negative++; if (v === -Infinity) infinite++; }", "if (v < 0) { negative++; }"],
    [PL, "s += maxM0(plume.at(y, x, t)); n++;", "s += plume.at(y, x, t); n++;"],
    [PL, "AXES: ax.source > ax.cm10 && ax.cm10 > ax.cm25,", "AXES: ax.source >= ax.cm10 && ax.cm10 > ax.cm25,"],
    [PL, "PORT: 100 * c.FULL >= B.port[0] * n && 100 * c.FULL <= B.port[1] * n,", "PORT: 100 * c.FULL >= B.port[0] * n && 100 * c.FULL < B.port[1] * n,"],
    [PL, '"OFF×0": 100 * (c.FULL - c.OFFx0) >= B.offX0 * n,', '"OFF×0": 100 * (c.FULL - c.OFFx0) > B.offX0 * n,'],
    [PL, '"WIND-OFF": 100 * c["WIND-OFF"] <= B.windOff * n,', '"WIND-OFF": 100 * c["WIND-OFF"] < B.windOff * n,'],
    [PL, "for (const k of PLUME.conditions) c[k] = countBy(run.conditions[k].trials);", "for (const k of PLUME.conditions) c[k] = countBy(run.conditions[k].trials, PLUME.samples);"],
    [PL, "return PLUME.rows.slice(1).every((k) => rows[k])", "return PLUME.rows.slice(2).every((k) => rows[k])"],
    [PL, 'if (!rows.AXES) return "NOTHING WEIGHED";', ""],
    [PL, "noOdour: Math.floor(B.noOdour * n / 100),", "noOdour: Math.floor(B.noOdour * n / 100) + 1,"],
    [PL, "if (x.seed !== seed0 + i || x.cond !== k ||", "if (x.cond !== k ||"],
    [PL, ' || (x.cls === "SUCCESS") !== successBy(x)) bad.push', ") bad.push"],
    [PL, "run.whole.length !== Math.min(PLUME.whole, trials)", "run.whole.length > Math.min(PLUME.whole, trials)"],
    // the runner
    [RN, "header.shape.some((v, i) => v !== S[i])", "header.shape.some((v, i) => v !== S[i] && i < 2)"],
    [RN, "if (header.testShape && S === P.PLUME.file.h5pyShape)", "if (header.testShape && S !== P.PLUME.file.h5pyShape)"],
    [RN, "if (sha !== header.rawSha256)", 'if (sha === "x")'],
    [RN, "if (fstatSync(fd).size !== n * width || header.rawBytes !== n * width)", "if (header.rawBytes !== n * width)"],
    [RN, "width === 4 ? new Float32Array(ab) : new Float64Array(ab)", "new Float64Array(ab)"],
    [RN, "return Array.from({ length: trials }, (_, k) => seed0 + k);", "return Array.from({ length: trials }, (_, k) => seed0 + 2 * k);"],
    [RN, "const seed0 = registered ? P.PLUME.seed0 : P.PLUME.tryoutSeed0,", "const seed0 = P.PLUME.seed0,"],
    [RN, '(synth || !dir || arg("--trials") !== undefined || arg("--samples") !== undefined)', '(synth || !dir || arg("--samples") !== undefined)'],
    [RN, "if (synth === !!dir)", "if (synth && !!dir)"],
    [RN, 'const keep = cond === "FULL" && k < whole,', 'const keep = cond === "FULL" && k <= whole,'],
    [RN, 'onSample: cond === "FULL" ? bins.add : null', "onSample: bins.add"],
    [RN, "Number(v.toPrecision(9))", "Number(v.toPrecision(8))"],
    [RN, "if (existsSync(resolve(out))) throw", "if (false) throw"],
    [RN, 'kind: registered ? "registered" : "tryout",', 'kind: "registered",'],
    // the reader
    [AG, '${registered ? "REGISTERED RUN" : "TRY-OUT (not the registered run)"}', '${registered ? "TRY-OUT (not the registered run)" : "REGISTERED RUN"}'],
    [AG, '${registered ? "" : " (a try-out: not the registered verdict)"}', ""],
    [AG, 'keys = rows.AXES ? [...P.PLUME.rows, "SUPPORTED"] : ["AXES"];', 'keys = [...P.PLUME.rows, "SUPPORTED"];'],
    [AG, '${bad.slice(0, 8).join("; ")}`); process.exit(1); }', '${bad.slice(0, 8).join("; ")}`); process.exit(0); }'],
    [AG, "c36 = P.countBy(t, run.samples),", "c36 = P.countBy(t, P.PLUME.scoreAt),"],
    [AG, "x.found / P.PLUME.hz", "x.found / 50"],
    [AG, "pct(P.countBy(full, s))", "pct(P.countBy(full, s - 1))"],
    [AG, '(fc[k] - (out[k] ? 1 : 0)) ** 2', '(fc[k] - (out[k] ? 0 : 1)) ** 2'],
    // the plume's reader
    [PY, "SHAPE, FRAMES_AT_ONCE = (3600, 216, 406), 100", "SHAPE, FRAMES_AT_ONCE = (3600, 406, 216), 100"],
    [PY, "        if infinite:\n", "        if infinite > 1:\n"],
    [PY, 'if ds.dtype.kind != "f" or ds.dtype.itemsize not in (4, 8):', "if ds.dtype.itemsize not in (2, 4, 8):"],
    [PY, "if os.path.exists(out) and os.listdir(out):", "if False:"],
    [PY, 'le = np.dtype("<f4" if width == 4 else "<f8")', 'le = np.dtype("<f8")'],
    [PY, "                if swap:\n", "                if not swap:\n"],
    [PY, '**({} if shape == SHAPE else {"testShape": True}),', "**({}),"],
    [PY, "            os.remove(raw_path)\n", "            pass\n"],
    [PY, "if tuple(ds.shape) != stored:", "if len(ds.shape) != len(stored):"],
    // the deposit's layout (19.8): the converter's two datasets, the swap, the joins of 100 frames, the header's words
    [PY, '{"/dataset_1": False, "/dataset2": True}', '{"/dataset_1": False, "/dataset2": False}'],
    [PY, '{"/dataset_1": False, "/dataset2": True}', '{"/dataset_1": True, "/dataset2": True}'],
    [PY, '{"/dataset_1": False, "/dataset2": True}', '{"/dataset_1": False, "/dataset_2": True}'],
    [PY, "        if len(found) == 0:\n", "        if len(found) < 0:\n"],
    [PY, "        if len(found) > 1:\n", "        if len(found) > 2:\n"],
    [PY, "stored = (shape[0], shape[2], shape[1]) if swap else shape", "stored = shape"],
    [PY, "                    block = block.transpose(0, 2, 1)\n", "                    block = block.reshape(block.shape[0], block.shape[2], block.shape[1])\n"],
    [PY, "                    block = block.transpose(0, 2, 1)\n", "                    block = block[:, ::-1, :].transpose(0, 2, 1)\n"],
    [PY, "                    block = block.transpose(0, 2, 1)\n", "                    block = block[:, :, ::-1].transpose(0, 2, 1)\n"],
    [PY, "block = ds[t0:t0 + FRAMES_AT_ONCE]\n", "block = ds[t0:t0 + FRAMES_AT_ONCE - 1]\n"],
    [PY, "block = ds[t0:t0 + FRAMES_AT_ONCE]\n", "block = ds[t0:t0 + FRAMES_AT_ONCE] if t0 == 0 else ds[t0 - 1:t0 - 1 + FRAMES_AT_ONCE]\n"],
    [PY, '"storedShape": list(stored), "swapped": swap,', '"storedShape": list(shape), "swapped": swap,'],
    [PY, '"storedShape": list(stored), "swapped": swap,', '"storedShape": list(stored), "swapped": False,'],
    // the deposit's file, and the registered run's refusal of any other
    [PL, 'amendedIn: "19.8", amendedAt: "1a0db362a"', 'amendedIn: "19.8", amendedAt: "81f543b47"'],
    [PL, "bytes: 2525646200,", "bytes: 2525646208,"],
    [PL, 'sha256: "a45d85c0', 'sha256: "a45d85c1'],
    [PL, 'dataset: "/dataset2",', 'dataset: "/dataset_2",'],
    [PL, "h5pyShape: Object.freeze([3600, 406, 216])", "h5pyShape: Object.freeze([3600, 216, 406])"],
    [RN, "if (header.sourceSha256 !== d.sha256 || header.sourceBytes !== d.bytes)", "if (header.sourceBytes !== d.bytes)"],
    [RN, "if (header.sourceSha256 !== d.sha256 || header.sourceBytes !== d.bytes)", "if (header.sourceSha256 !== d.sha256)"],
    [RN, "if (header.dataset !== d.dataset || header.swapped !== true ||", "if (header.swapped !== true ||"],
    [RN, "header.swapped !== true ||", "header.swapped === false ||"],
    [RN, "header.swapped !== true ||", ""],
    [RN, "!Array.isArray(s) || s.length !== 3 ||", "!Array.isArray(s) ||"],
    [RN, "s.some((v, i) => v !== d.h5pyShape[i]))\n        throw", "false)\n        throw"],
    [RN, "    if (registered) depositOnly(header);\n", ""],
    [RN, "    if (registered) depositOnly(header);\n", "    depositOnly(header);\n"],
    [RN, "loadPlume(resolve(dir), { registered })", "loadPlume(resolve(dir))"],
    [AG, '${h.storedShape.join(" x ")}', '${h.shape.join(" x ")}'],
    [AG, "${h.swapped ? `, each frame's", "${!h.swapped ? `, each frame's"],
];

const dry = process.argv.includes("--dry"), oi = process.argv.indexOf("--only"), only = oi >= 0 ? new Set(String(process.argv[oi + 1]).split(",")) : null;
const pi = process.argv.indexOf("--part"), part = pi >= 0 ? String(process.argv[pi + 1]).split("/").map(Number) : null;
if (part && !(part.length === 2 && part.every(Number.isInteger) && part[0] >= 1 && part[0] <= part[1])) { console.error("usage: --part i/k, 1 <= i <= k"); process.exit(2); }
const runGate = () => spawnSync(process.execPath, [GATE], { cwd: ENG, encoding: "utf8", timeout: 900000 });
const lastLine = (r) => ((r.stdout || "").trim().split("\n").filter((l) => /checks pass|FAIL/.test(l)).slice(-1)[0] || "").trim().slice(0, 160);
let green = 0, missing = 0, ran = 0, stalled = 0;
if (!dry) {
    const g0 = runGate();
    if (g0.status !== 0) { console.log(`  THE GATE IS RED UNMUTATED (${g0.status === null ? g0.signal || "no status" : "exit " + g0.status}): no mutant is counted   ${lastLine(g0)}`); process.exit(1); }
    if (/SKIP/.test(g0.stdout || "")) { console.log("  THE GATE SKIPPED A SECTION UNMUTATED (no h5py?): the plume reader's mutants would not be seen, so no mutant is counted"); process.exit(1); }
    console.log(`  the gate unmutated: green   ${lastLine(g0)}`);
}
MUTANTS.forEach(([rel, from, to], i) => {
    const id = `${i + 1}`;
    if (only && !only.has(id)) return;
    if (part && i % part[1] !== part[0] - 1) return;
    ran++;
    const f = path.join(ENG, rel), orig = fs.readFileSync(f, "utf8"), count = orig.split(from).length - 1;
    if (count !== 1) { missing++; console.log(`  M${id}  DOES NOT APPLY (${count} matches)  ${rel}: ${from.slice(0, 70)}`); return; }
    if (dry) return;
    fs.writeFileSync(f, orig.replace(from, () => to));
    try {
        // a gate that timed out or was killed is neither red nor green: it is counted apart and fails the sweep
        const r = runGate(), stall = r.status === null, red = !stall && r.status !== 0;
        if (stall) stalled++; else if (!red) green++;
        console.log(`  M${id}  ${stall ? `STALLED (${r.signal || (r.error && r.error.code) || "no status"})` : red ? "red  " : "GREEN"}  ${rel}: ${from.slice(0, 60).replace(/\n/g, " ")}   ${((r.stdout || "").split("\n").find((l) => l.startsWith("  FAIL")) || "").trim().slice(0, 150)}`);
    } finally { fs.writeFileSync(f, orig); }
});
console.log(dry ? `\n${ran - missing}/${ran} mutants apply once; ${missing} do not (dry: the gate was not run)`
    : `\n${ran - green - missing - stalled}/${ran} mutants red; ${green} green, ${missing} do not apply, ${stalled} stalled (timed out or killed)${only ? ` (only ${[...only].join(", ")})` : ""}${part ? ` (part ${part.join("/")})` : ""}`);
process.exit(green || missing || stalled ? 1 : 0);
