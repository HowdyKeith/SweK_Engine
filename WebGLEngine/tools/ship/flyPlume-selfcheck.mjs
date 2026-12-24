// WebGLEngine/tools/ship/flyPlume-selfcheck.mjs -- UNNUMBERED. The PURE gate of A Day in the Life, stage 11a (brain/FLY_DAY_DEMO_WIP.md section 19): brain/fixedMath.mjs (the constants' words, the
// kernels and log against Math's, sin and cos in degrees, the streams), brain/flyPlume.mjs (the constants, MATLAB's arithmetic, the 15 Hz values, the plume's lookups, one trial line by line, the
// conditions, success and the classes, the rows and the run file's shape), the Octave fixture brain/flyPlume-octave-ref.json, the runner tools/flyPlumeRun.mjs (argsOf, seedsOf, loadPlume, runAll, and
// its try-out end to end), the reader tools/flyDayStage11aAgg.mjs (scripted files: every row's bounds, every verdict, the Brier lines; and the runner's try-out file) and tools/plumeToRaw.py (small test
// files: the order of the values, and every refusal; its section is skipped, and says so, where python3 has no h5py).
// EVERY TRIAL RUN HERE IS A TRY-OUT (seeds 870000001 + k) OR RUNS ON DRAWS THE GATE GIVES. Sections 1 to 4 run no trial, and if any of their checks fails the gate stops before section 5: a change that
// moved the try-outs onto registered seeds stops there unrun. No registered seed's stream is drawn; the scripted run files carry registered seeds as data only.
// SABOTAGE LOG: tools/flyPlumeSweep.mjs applies its mutants one at a time and runs this gate; every mutant must turn it red.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createHash } from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as F from "../../brain/fixedMath.mjs";
import * as P from "../../brain/flyPlume.mjs";
import * as RUN from "../flyPlumeRun.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", "..");
let n = 0, fails = 0, finished = false, skipped = 0;
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("unhandledRejection", (e) => { console.log(`  FAIL  the gate ended in an unhandled rejection   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const sec = (s) => console.log(`\n${s}`);
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn, re) => { try { fn(); return false; } catch (e) { return re ? re.test(String(e.message)) : true; } };
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const read = (rel) => fs.readFileSync(path.join(ENG, rel), "utf8");
const TMP = fs.mkdtempSync(path.join(os.tmpdir(), "flyPlume-gate-"));
const finish = () => {
    finished = true; fs.rmSync(TMP, { recursive: true, force: true });
    console.log(`\n${n - fails}/${n} checks pass${skipped ? ` (${skipped} skipped: see above)` : ""}`); if (fails) console.log(`${fails} FAILED`); process.exit(fails ? 1 : 0);
};
const PL = P.PLUME;
// the distance in ulps between two doubles of one sign (0 for equal values, +0 and -0 included; Infinity across signs or for a NaN)
const F64 = new Float64Array(1), U32 = new Uint32Array(F64.buffer);
const ulps = (a, b) => {
    if (a === b) return 0;
    if (!(Number.isFinite(a) && Number.isFinite(b))) return Infinity;
    F64[0] = a; const ha = U32[1], la = U32[0]; F64[0] = b; const hb = U32[1], lb = U32[0];
    if ((ha >>> 31) !== (hb >>> 31)) return Infinity;
    return Math.abs((ha - hb) * 4294967296 + (la - lb));
};
// the gate's own argument generator (mulberry32), apart from the module's streams
const gen = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const node = (args, opts = {}) => spawnSync(process.execPath, args, { cwd: ENG, encoding: "utf8", timeout: 300000, ...opts });

sec("1. the constants (19.2 to 19.4) and the note's section 19");
{
    ok("the registration: section 19 of the note, committed at 81f543b47; amended in 19.8, committed at 1a0db362a", PL.note === "brain/FLY_DAY_DEMO_WIP.md" && PL.section === 19
        && PL.registeredAt === "81f543b47" && PL.amendedIn === "19.8" && PL.amendedAt === "1a0db362a");
    ok("the code: nagellab's repository at 46795a6, navigation_model_vec.m lines 177 to 255, MIT", eq(PL.code, { repo: "github.com/nagellab/AlvarezSalvado_ElementaryTransformations", head: "46795a6",
        file: "Code/navigation_model_vec.m", lines: "177-255", licence: "MIT, (c) 2018 Katherine I Nagel" }));
    ok("the paper's figures: 66% of 500 within 2 cm, 17% failed, 17% missed; 37 of 66 flies", eq(PL.paper, { cite: "Alvarez-Salvado et al. 2018, eLife 7:e37815 (PMC6103744)", success: 0.66, n: 500,
        failed: 0.17, missed: 0.17, flies: [37, 66] }));
    const { deposit, ...codeFile } = PL.file;
    ok("the code's file: 10302017_10cms_bounded.hdf5, /dataset_1, Dryad g27mq71, h5py's shape (3600, 216, 406)", eq(codeFile, { name: "10302017_10cms_bounded.hdf5", dataset: "/dataset_1", dryad: "doi:10.5061/dryad.g27mq71",
        h5pyShape: [3600, 216, 406] }));
    ok("the deposit's file (19.8): its name, size and sha256, /dataset2, h5py's shape (3600, 406, 216)", eq(deposit, { name: "10302017_10cms_bounded_2.h5", bytes: 2525646200,
        sha256: "a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7", dataset: "/dataset2", h5pyShape: [3600, 406, 216] }));
    ok("the frame: 406 rows by 216 columns, 3600 frames, the midline at column 108, 0.74 mm a pixel, looped every 3600 samples; 15 Hz, tscale 15/50",
        eq(PL.frame, { rows: 406, cols: 216, frames: 3600, midCol: 108, pxMm: 0.74, loop: 3600 }) && PL.hz === 15 && PL.tscale === 15 / 50);
    ok("the trials: 2000 registered from seed 770000001; the try-outs from 870000001, clear of the registered", PL.trials === 2000 && PL.seed0 === 770000001 && PL.tryoutSeed0 === 870000001
        && PL.tryoutSeed0 > PL.seed0 + PL.trials - 1);
    ok("each trial 3600 samples, scored at sample 2700; success within 2 cm; MISSED below y = -30 cm", PL.samples === 3600 && PL.scoreAt === 2700 && PL.successCm === 2 && PL.missedBelowCm === -30);
    ok("the conditions FULL, NO-ODOUR, WIND-OFF, ON×0, OFF×0, in that order, and their labels", eq(PL.conditions, ["FULL", "NO-ODOUR", "WIND-OFF", "ONx0", "OFFx0"])
        && eq(PL.labels, { FULL: "FULL", "NO-ODOUR": "NO-ODOUR", "WIND-OFF": "WIND-OFF", ONx0: "ON×0", OFFx0: "OFF×0" }));
    ok("the rows' bounds: PORT 59 to 73 points, NO-ODOUR at most 1, WIND-OFF and ON×0 at most 5, OFF×0 at least 3 below FULL; at 2000 trials, 19.3's counts",
        eq(PL.bounds, { port: [59, 73], noOdour: 1, windOff: 5, onX0: 5, offX0: 3 }) && eq(PL.countsAt2000, { port: [1180, 1460], noOdour: 20, windOff: 100, onX0: 100, offX0: 60 })
        && eq(P.boundsFor(2000), PL.countsAt2000) && eq(P.boundsFor(200), { port: [118, 146], noOdour: 2, windOff: 10, onX0: 10, offX0: 6 }));
    ok("the AXES boxes: columns 106 to 110; rows 1 to 5, 134 to 138 and 337 to 341", eq(PL.axes, { cols: [106, 110], source: [1, 5], cm10: [134, 138], cm25: [337, 341] }));
    ok("reported: 10 FULL trials whole, 8 bins of 1 cm, the curve every 150 samples", PL.whole === 10 && PL.bins === 8 && PL.binCm === 1 && PL.curveEvery === 150);
    ok("the rows AXES, PORT, NO-ODOUR, WIND-OFF, ON×0, OFF×0, and 19.4's forecasts", eq(PL.rows, ["AXES", "PORT", "NO-ODOUR", "WIND-OFF", "ON×0", "OFF×0"])
        && eq(PL.forecasts, { AXES: 0.92, PORT: 0.65, "NO-ODOUR": 0.97, "WIND-OFF": 0.88, "ON×0": 0.93, "OFF×0": 0.70, SUPPORTED: 0.33 }));
    ok("the fitted values at 50 Hz", eq(P.MODEL_50HZ, { beta: 0.01, tau_Aon: 490, tau_Aoff: 504, tau_ON: 36, tau_OFF1: 31, tau_OFF2: 242, scaleON: 1, scaleOFF: 1, turnbase: 0.12, tsigma: 20, vbase: 6,
        tmodON: 0.03, tmodOFF: 0.75, vmodON: 0.45, vmodOFF: 0.8, kup: 5, kdown: 0.5 }));
    const NOTE = read("brain/FLY_DAY_DEMO_WIP.md"), i19 = NOTE.indexOf("## 19. STAGE 11a REGISTRATION"), S19 = i19 >= 0 ? NOTE.slice(i19, NOTE.indexOf("### 19.6", i19)) : "";
    const f4 = S19.slice(S19.indexOf("### 19.4"), S19.indexOf("### 19.5")), table = Object.fromEntries([...f4.matchAll(/^\| ([A-Z×0-9-]+) \| (\d+)% \|/gm)].map((m) => [m[1], Number(m[2]) / 100]));
    ok("the note's 19.4 table is PLUME's forecasts", eq(table, PL.forecasts), JSON.stringify(table));
    const r3 = S19.slice(S19.indexOf("### 19.3"), S19.indexOf("### 19.4"));
    ok("the note's 19.3: the six rows and their rules", [
        "(columns 106 to 110): at the source (rows 1 to 5), 10 cm downwind (rows 134 to 138) and 25 cm downwind (rows 337 to 341) | source > 10 cm > 25 cm; or nothing is weighed |",
        "| **PORT** | FULL's success by sample 2700 | Within 7 points of the paper's 66%: 1180 to 1460 of 2000 |",
        "| **NO-ODOUR** | NO-ODOUR's success by sample 2700 | At most 1% (20 of 2000) |",
        "| **WIND-OFF** | WIND-OFF's success by sample 2700 | At most 5% (100 of 2000) |",
        "| **ON×0** | ON×0's success by sample 2700 | At most 5% (100 of 2000) |",
        "| **OFF×0** | OFF×0's success by sample 2700, against FULL's | Lower by at least 3 points (60 trials) |"].every((r) => r3.includes(r)) && r3.includes("| **AXES** (integrity) |"));
    ok("the note's 19.2: the seeds, the length, the score at 2700, the classes, the try-outs", [
        "**2000 registered trials**, seeds 770000001 + k (k = 0 to 1999). Every condition below runs the same seeds.",
        "each runs 3600 samples (4 min, the plume once through), from the plume's first frame",
        "a position at samples 1 to 2700 within 2 cm of the source, √(x² + y²) ≤ 2.",
        "**2700 samples (3 min) is my choice,**",
        "SUCCESS; MISSED (no success, and at sample 2700 the fly is downwind of the frame, y < −30 cm); FAILED (the rest).",
        "**The try-outs:** seeds 870000001 + k, on synthetic plumes and on the measured one. No registered seed is run before the registered run."].every((r) => S19.includes(r)));
    const i198 = NOTE.indexOf("### 19.8 AMENDMENT"), S198 = i198 >= 0 ? NOTE.slice(i198, NOTE.indexOf("\n## ", i198)) : "";
    ok("the note's 19.8: the deposit's file, its size and sha256, the dataset and its shape, the value's place, the registered run's refusal; the rows and the forecasts stand", [
        "`10302017_10cms_bounded_2.h5`, 2,525,646,200 bytes, sha256 `a45d85c0f43f1d7f4a75e27b873b2d3b0438044b6f31d68724e94009db19cea7`. The registered run refuses any other.",
        "**The dataset** is `/dataset2`, which h5py shows as (3600, 406, 216), in place of `/dataset_1` at (3600, 216, 406).",
        "**The value at row y, column x, frame t** (1-based) is h5py's [t − 1, y − 1, x − 1], in place of 19.2's [t − 1, x − 1, y − 1].",
        "The converter still accepts the code's file, for the gate's tests; the registered run does not.",
        "**19.4's forecasts.** They stand and are scored as written"].every((r) => S198.includes(r)));
}

sec("2. fixed arithmetic: the constants' words, the kernels and log against Math's (10^6 arguments each, within 2 ulps), sin and cos in degrees");
{
    const words = [...F.KERNEL_WORDS, ...F.LOG_WORDS], wrong = words.filter(([, v, hi, lo]) => { const [h, l] = F.wordsOf(v); return (h >>> 0) !== (hi >>> 0) || l !== lo; });
    ok("the 22 constants are their words (k_sin.c, k_cos.c, e_log.c)", words.length === 22 && wrong.length === 0, wrong.map((w) => w[0]).join(" "));
    const code = (rel) => read(rel).replace(/\/\*[\s\S]*?\*\//g, "").replace(/\/\/.*$/gm, ""), src = code("brain/fixedMath.mjs") + code("brain/flyPlume.mjs");
    const banned = ["Math.sin(", "Math.cos(", "Math.tan(", "Math.log(", "Math.exp(", "Math.pow(", "Math.round(", "Math.random(", "Math.atan2(", "Math.hypot(", "Math.sign(", "**"].filter((b) => src.includes(b));
    ok("fixedMath.mjs and flyPlume.mjs (their code, comments aside) call no Math.sin, cos, tan, log, exp, pow, round, random, atan2, hypot or sign, and use no **", banned.length === 0 && src.length > 10000,
        banned.join(" "));
    const r = gen(0x2545F491);
    let ms = 0, mc = 0;
    for (let i = 0; i < 1e6; i++) { const x = (2 * r() - 1) * Math.PI / 4; ms = Math.max(ms, ulps(F.kernelSin(x), Math.sin(x))); mc = Math.max(mc, ulps(F.kernelCos(x), Math.cos(x))); }
    ok("kernelSin and kernelCos within 2 ulps of Math.sin and Math.cos on 10^6 arguments in [-pi/4, pi/4]", ms <= 2 && mc <= 2, `max ${ms} and ${mc} ulps`);
    let ml = 0;
    for (let i = 0; i < 5e5; i++) { const x = 2 * (1 - r()); ml = Math.max(ml, ulps(F.logFixed(x), Math.log(x))); }
    for (let i = 0; i < 5e5; i++) { const x = Math.exp((2 * r() - 1) * 700); ml = Math.max(ml, ulps(F.logFixed(x), Math.log(x))); }
    ok("logFixed within 2 ulps of Math.log on 10^6 arguments: 5 x 10^5 in (0, 2], 5 x 10^5 from e^-700 to e^700", ml <= 2, `max ${ml} ulps`);
    ok("logFixed's edges: log 1 = 0, log +-0 = -inf, log -1 = NaN, log inf = inf, log NaN = NaN; the smallest subnormal and normal, and 1 +- 2^-20, within 2 ulps",
        Object.is(F.logFixed(1), 0) && F.logFixed(0) === -Infinity && F.logFixed(-0) === -Infinity && Number.isNaN(F.logFixed(-1)) && F.logFixed(Infinity) === Infinity && Number.isNaN(F.logFixed(NaN))
        && [5e-324, 2.2250738585072014e-308, 1 + 2 ** -20, 1 - 2 ** -20, 1 + 2 ** -40, 0.9999999999999999].every((x) => ulps(F.logFixed(x), Math.log(x)) <= 2));
    const d = (deg) => F.sincosDeg(deg), at90 = [[0, [0, 1]], [90, [1, 0]], [180, [0, -1]], [270, [-1, 0]], [360, [0, 1]], [-90, [-1, 0]], [450, [1, 0]], [-720, [0, 1]]];
    ok("sin and cos in degrees: exact at the multiples of 90", at90.every(([deg, sc]) => d(deg)[0] === sc[0] && d(deg)[1] === sc[1]));
    let ds = 0, dc = 0;
    for (let i = 0; i < 1e6; i++) { const deg = r() * 360, [s, c] = d(deg); ds = Math.max(ds, Math.abs(s - Math.sin(deg * Math.PI / 180))); dc = Math.max(dc, Math.abs(c - Math.cos(deg * Math.PI / 180))); }
    ok("sin and cos of 10^6 angles in [0, 360): within 4 ulps of 2 pi (3.6e-15) of Math's of the angle in radians", ds <= 3.6e-15 && dc <= 3.6e-15, `max ${ds.toExponential(2)} and ${dc.toExponential(2)}`);
    let far = 0, farN = 0;
    for (let i = 0; i < 1e5; i++) { const d0 = r() * 360, k = Math.floor(r() * 2e4) - 1e4, deg = d0 + 360 * k; if (deg - 360 * k !== d0) continue; farN++; const a = d(deg), b = d(d0); if (!(Object.is(a[0], b[0]) && Object.is(a[1], b[1]))) far++; }
    ok("an angle 360 k away (|k| up to 10^4) gives the same bits", far === 0 && farN > 9e4, `${far} of ${farN} differ`);
    ok("a NaN or infinite angle gives NaN; sinDeg and cosDeg are sincosDeg's parts; sincosDegInto writes into its array and returns it",
        [NaN, Infinity, -Infinity].every((v) => d(v).every(Number.isNaN)) && F.sinDeg(37.5) === d(37.5)[0] && F.cosDeg(37.5) === d(37.5)[1]
        && (() => { const o = new Float64Array(2), back = F.sincosDegInto(200, o); return back === o && o[0] === d(200)[0] && o[1] === d(200)[1]; })());
}

sec("3. the streams: xoshiro128** seeded by splitmix32, 53-bit uniforms, polar normals (the golden values are an independent Python transcription's)");
{
    const G = {
        "next32/0": [1789933344, 44971166, 2521387044, 3848737593, 1138324114, 749234105, 1899511038, 1995189375],
        "next32/1": [393288148, 2174103013, 3814759091, 2092745082, 1865176206, 2179171167, 3207394750, 2858353069],
        "next32/870000001": [1446913494, 4104087757, 3206151918, 2248701327, 3977939942, 1386997066, 2519580194, 952733666],
        "next32/4294967295": [4104197751, 1825856343, 1152209388, 2427537429, 3685145430, 609215610, 4161674276, 1502890106],
        u: [0.33688580211667263, 0.7464904153612746, 0.9261863181213693, 0.5866354794936298, 0.9079942073376923, 0.95780321402616],
        z: [-0.5272308972658833, 0.9302344921636044, -0.9949256236989041, -0.4971475151173685, 0.08691441328352932, 1.1380468860985633],
        splitmix: [2207354330, 2832245261, 4036785084, 1199013939],
    };
    const take = (f, k) => Array.from({ length: k }, () => f());
    ok("splitmix32 from 870000001: its first 4 words", eq(take(F.splitmix32(870000001), 4), G.splitmix));
    ok("next32's first 8 words for seeds 0, 1, 870000001 and 2^32 - 1", [0, 1, 870000001, 4294967295].every((s) => eq(take(F.streamOf(s).next32, 8), G[`next32/${s}`])));
    ok("u's first 6 from 870000001, exactly", eq(take(F.streamOf(870000001).u, 6), G.u));
    const z6 = take(F.streamOf(870000002).z, 6);
    ok("z's first 6 from 870000002, within 2e-15 of Python's (math.log)", z6.every((v, i) => Math.abs(v - G.z[i]) <= 2e-15), JSON.stringify(z6));
    const a = F.streamOf(870000003), b = F.streamOf(870000003), mix = (s) => Array.from({ length: 10000 }, (_, i) => (i % 3 === 0 ? s.u() : i % 3 === 1 ? s.z() : s.next32()));
    ok("the same seed gives the same 10^4 draws (u, z and next32 interleaved)", eq(mix(a), mix(b)));
    ok("100 neighbouring seeds give 100 different first words", new Set(range(870000001, 870000100).map((s) => F.streamOf(s).next32())).size === 100);
    const su = F.streamOf(870000004);
    let m = 0, v = 0, bad53 = 0;
    for (let i = 0; i < 1e6; i++) { const x = su.u(); if (!(x >= 0 && x < 1) || !Number.isInteger(x * 9007199254740992)) bad53++; m += x; v += (x - 0.5) ** 2; }
    m /= 1e6; v /= 1e6;
    ok("10^6 uniforms: each in [0, 1) and a multiple of 2^-53; mean 0.5 and variance 1/12", bad53 === 0 && Math.abs(m - 0.5) < 0.002 && Math.abs(v - 1 / 12) < 0.001, `mean ${m.toFixed(5)}, var ${v.toFixed(5)}`);
    const sz = F.streamOf(870000005);
    let zm = 0, z2 = 0, z4 = 0, zbad = 0;
    for (let i = 0; i < 1e6; i++) { const x = sz.z(); if (!Number.isFinite(x)) zbad++; zm += x; z2 += x * x; z4 += x ** 4; }
    zm /= 1e6; z2 /= 1e6; z4 /= 1e6;
    ok("10^6 normals: finite; mean 0, variance 1, kurtosis 3", zbad === 0 && Math.abs(zm) < 0.005 && Math.abs(z2 - 1) < 0.007 && Math.abs(z4 / (z2 * z2) - 3) < 0.03,
        `mean ${zm.toFixed(5)}, var ${z2.toFixed(5)}, kurtosis ${(z4 / (z2 * z2)).toFixed(4)}`);
    ok("streamOf refuses -1, 2^32, 1.5, NaN and '1'; xoshiro128ss refuses an all-zero state", [-1, 2 ** 32, 1.5, NaN, "1"].every((s) => throws(() => F.streamOf(s), /seed is a whole number/))
        && throws(() => F.xoshiro128ss(0, 0, 0, 0), /all 0/));
    const rec = F.recordingStream(870000006), plain = F.streamOf(870000006), got = [rec.u(), rec.z(), rec.u(), rec.z(), rec.z()], want = [plain.u(), plain.z(), plain.u(), plain.z(), plain.z()];
    const rp = F.replayStream(rec.kept), back = [rp.u(), rp.z(), rp.u(), rp.z(), rp.u()];
    ok("recordingStream keeps every value in order, as streamOf gives them; replayStream gives them back, counts them, and throws past the end",
        eq(got, want) && eq(rec.kept, got) && eq(back, got) && rp.used() === 5 && throws(() => rp.z(), /ran out/));
}

sec("4. MATLAB's arithmetic (Octave 8.4.0's answers), the 15 Hz values, the conditions, the plume's lookups and statistics, the try-out guards");
{
    const rIn = [2.5, -2.5, 0.49999999999999994, -0.5, 1.5, -1.5, 0, -0.4, 1e15 + 0.5, -1e15 - 0.5], rOct = [3, -3, 0, -1, 2, -2, 0, -0, 1000000000000001, -1000000000000001];
    ok("roundM is Octave's round, halves away from zero (and round(-0.4) is -0, as Octave's)", rIn.every((x, i) => Object.is(P.roundM(x), rOct[i])), rIn.map(P.roundM).join(" "));
    const mIn = [-1, 718.5, 359, 0, -359, -0.25, 1e6 + 0.5, 358.5, -1e-20], mOct = [358, 0.5, 0, 0, 0, 358.75, 185.5, 358.5, 359];
    ok("modM(., 359) is Octave's mod, even where it gives 359 (mod(-1e-20, 359))", mIn.every((x, i) => P.modM(x, 359) === mOct[i]), mIn.map((x) => P.modM(x, 359)).join(" "));
    ok("maxM0 is max(0, v) with a NaN read as 0 (Octave's max(0, -0) is -0, the port's +0: the model only adds and divides it, which cannot tell them apart)",
        [NaN, -1, -0, 0, 2, Infinity, -Infinity].map(P.maxM0).every((x, i) => x === [0, 0, 0, 0, 2, Infinity, 0][i]) && Object.is(P.maxM0(NaN), 0));
    const p = P.paramsOf("FULL"), oct = { tau_Aon: 147, tau_Aoff: 151.2, tau_ON: 10.799999999999999, tau_OFF1: 9.299999999999999, tau_OFF2: 72.6, kup: 16.666666666666668, kdown: 1.6666666666666667,
        turnbase: 0.4, tmodON: 0.1, tmodOFF: 2.5 };
    ok("the 15 Hz values are Octave's doubles from the code's lines 83 to 95; the others are the 50 Hz values", Object.entries(oct).every(([k, val]) => p[k] === val)
        && ["beta", "scaleON", "scaleOFF", "tsigma", "vbase", "vmodON", "vmodOFF"].every((k) => p[k] === P.MODEL_50HZ[k]) && p.noOdour === false && Object.isFrozen(p));
    const diff = (c) => Object.keys(p).filter((k) => P.paramsOf(c)[k] !== p[k]).sort();
    ok("each condition changes only its switch: NO-ODOUR the odour, WIND-OFF kup and kdown (to 0), ON×0 scaleON, OFF×0 scaleOFF (to 0)", eq(diff("NO-ODOUR"), ["noOdour"]) && P.paramsOf("NO-ODOUR").noOdour === true
        && eq(diff("WIND-OFF"), ["kdown", "kup"]) && P.paramsOf("WIND-OFF").kup === 0 && P.paramsOf("WIND-OFF").kdown === 0 && eq(diff("ONx0"), ["scaleON"]) && P.paramsOf("ONx0").scaleON === 0
        && eq(diff("OFFx0"), ["scaleOFF"]) && P.paramsOf("OFFx0").scaleOFF === 0 && eq(diff("FULL"), []));
    ok("paramsOf refuses 'ON×0', 'full' and nothing else named", ["ON×0", "full", "OFF", ""].every((c) => throws(() => P.paramsOf(c), /a condition is one of/)));
    let dWorst = 0;
    for (let h = 1; h <= 360; h++) dWorst = Math.max(dWorst, Math.abs(P.dOf(h) + Math.sin(2 * Math.PI * h / 360)));
    ok("D(H) = -sin(2 pi H / 360) for H = 1 to 360, within 2e-15; D(90) = -1 and D(270) = 1 exactly", dWorst <= 2e-15 && P.dOf(90) === -1 && P.dOf(270) === 1, `max ${dWorst.toExponential(2)}`);
    const T = 3, X = 4, Y = 5, enc = new Float64Array(T * X * Y);
    for (let t = 1; t <= T; t++) for (let x = 1; x <= X; x++) for (let y = 1; y <= Y; y++) enc[((t - 1) * X + (x - 1)) * Y + (y - 1)] = t * 10000 + x * 100 + y;
    const ap = P.arrayPlume(enc, { rows: Y, cols: X, frames: T });
    let apBad = 0;
    for (let t = 1; t <= T; t++) for (let x = 1; x <= X; x++) for (let y = 1; y <= Y; y++) if (ap.at(y, x, t) !== t * 10000 + x * 100 + y) apBad++;
    ok("arrayPlume reads h5py's [t][x][y] order: at(y, x, t) is the value at [t - 1][x - 1][y - 1]", apBad === 0 && ap.frames === 3 && ap.cols === 4 && ap.rows === 5);
    ok("arrayPlume refuses a wrong length and a plain array", throws(() => P.arrayPlume(new Float64Array(59), { rows: Y, cols: X, frames: T }), /60|values for/) && throws(() => P.arrayPlume([1, 2, 3]), /Float32Array or a Float64Array/));
    const one = { kind: "hand", rows: 406, cols: 216, frames: 3600, at: () => 1 }, inF = (x, y) => P.odourAt(one, x, y, 1) === 1;
    ok("odourAt: inside the frame from x = -7.95 to 8.02 cm and from y = 0.03 to -29.99 cm; 0 at x = -7.96 and 8.03, y = 0.04 and -30.03",
        inF(-7.95, -10) && inF(8.02, -10) && inF(0, 0.03) && inF(0, -29.99) && !inF(-7.96, -10) && !inF(8.03, -10) && !inF(0, 0.04) && !inF(0, -30.03) && inF(0, -10));
    const odd = { kind: "hand", rows: 406, cols: 216, frames: 3600, at: (y, x, t) => (t === 1 ? NaN : t === 2 ? -0.3 : t === 3 ? 0.25 : t === 3600 ? 0.75 : 0) };
    ok("odourAt: a NaN reads 0, a negative value 0; the plume loops (sample 3601 reads frame 1, 3603 frame 3, 7200 frame 3600)", P.odourAt(odd, 0, -10, 1) === 0 && P.odourAt(odd, 0, -10, 2) === 0
        && P.odourAt(odd, 0, -10, 3) === 0.25 && P.odourAt(odd, 0, -10, 3603) === 0.25 && P.odourAt(odd, 0, -10, 3600) === 0.75 && P.odourAt(odd, 0, -10, 7200) === 0.75 && Object.is(P.odourAt(odd, 0, -10, 3601), 0));
    ok("odourAt refuses a frame the plume does not have (sample 901 of a 900-frame plume, inside the frame; outside it reads 0 without looking)",
        throws(() => P.odourAt(P.synthPlume(900), 0, -10, 901), /needs frame 901/) && P.odourAt(P.synthPlume(900), 20, -10, 901) === 0);
    const sx = P.synthAt, nanShare = (() => { let k = 0, all = 0; for (let x = 1; x <= 216; x++) for (let y = 1; y <= 406; y++) { all++; if (Number.isNaN(sx(y, x, 17))) k++; } return k / all; })();
    ok("synthAt: the hash's values, 0 outside the cone |x - 108| < 20 + y/10, NaN at about 1 pixel in 97", sx(1, 108, 1) === ((7919 + 108 * 104729 + 1299709) % 65521) / 65521 - 0.1
        && sx(10, 140, 5) === 0 && Math.abs(nanShare - 1 / 97) < 0.002 && P.synthPlume(900).frames === 900 && P.synthPlume(900).at === sx, `NaN share ${nanShare.toFixed(5)}`);
    const big = new Float64Array(2 * 216 * 406), put = (t, x, y, val) => { big[((t - 1) * 216 + (x - 1)) * 406 + (y - 1)] = val; };
    for (let t = 1; t <= 2; t++) for (let x = 106; x <= 110; x++) { for (let y = 1; y <= 5; y++) put(t, x, y, 3); for (let y = 134; y <= 138; y++) put(t, x, y, 2); for (let y = 337; y <= 341; y++) put(t, x, y, 1); }
    put(1, 108, 3, NaN); put(2, 1, 1, NaN); put(2, 2, 2, -0.5); put(1, 3, 3, -Infinity); put(1, 4, 4, Infinity); put(2, 5, 5, -2);
    const st = P.plumeStats(P.arrayPlume(big, { frames: 2 }));
    ok("plumeStats: the values, those below 0, the NaNs and the infinities; each AXES box the mean of its 50 values as sampled (a NaN as 0)", st.values === 2 * 216 * 406 && st.negative === 3 && st.nan === 2
        && st.infinite === 2 && st.axes.source === 147 / 50 && st.axes.cm10 === 2 && st.axes.cm25 === 1, JSON.stringify(st));
    ok("the try-outs' seeds: seedsOf(870000001, 3) is 870000001 to 870000003; seedsOf refuses a fraction, no seeds, and seeds past 2^32 - 1", eq(RUN.seedsOf(870000001, 3), [870000001, 870000002, 870000003])
        && throws(() => RUN.seedsOf(1.5, 2)) && throws(() => RUN.seedsOf(5, 0)) && throws(() => RUN.seedsOf(4294967295, 2)) && eq(RUN.seedsOf(4294967295, 1), [4294967295]));
    const AR = (a) => { try { return RUN.argsOf(a); } catch (e) { return { error: e.message }; } };
    ok("argsOf: --tryout runs from 870000001 (200 trials of 3600 by default); --registered from 770000001, 2000 trials of 3600, with --plume and --out only",
        eq(AR(["--synth", "--tryout", "--out", "f"]), { registered: false, synth: true, dir: undefined, out: "f", seed0: 870000001, trials: 200, samples: 3600 })
        && eq(AR(["--plume", "d", "--tryout", "--trials", "7", "--samples", "2700", "--out", "f"]), { registered: false, synth: false, dir: "d", out: "f", seed0: 870000001, trials: 7, samples: 2700 })
        && eq(AR(["--plume", "d", "--registered", "--out", "f"]), { registered: true, synth: false, dir: "d", out: "f", seed0: 770000001, trials: 2000, samples: 3600 }));
    const refused = [[], ["--out", "f"], ["--registered", "--tryout", "--plume", "d", "--out", "f"], ["--registered", "--synth", "--out", "f"], ["--registered", "--plume", "d", "--out", "f", "--trials", "5"],
        ["--registered", "--plume", "d", "--out", "f", "--samples", "900"], ["--tryout", "--out", "f"], ["--tryout", "--synth", "--plume", "d", "--out", "f"], ["--tryout", "--synth"], ["--tryout", "--synth", "--out"],
        ["--tryout", "--synth", "--out", "--trials", "3"], ["--tryout", "--synth", "--out", "f", "--trials", "0"], ["--tryout", "--synth", "--out", "f", "--samples", "1.5"], ["--tryout", "--synth", "--out", "f", "--x"]]
        .filter((a) => !AR(a).error);
    ok("argsOf refuses: neither or both of --registered and --tryout, no --out, the registered run on --synth or with --trials or --samples, neither or both of --plume and --synth, a flag for a value, 0 trials, 1.5 samples, an unknown flag",
        refused.length === 0, refused.map((a) => a.join(" ")).join(" | "));
    const runAllSrc = RUN.runAll.toString(), mainSrc = read("tools/flyPlumeRun.mjs");
    ok("runAll runs only the seeds it is given; main gives it seedsOf(argsOf's seed0, trials)", runAllSrc.includes("P.runTrial(seeds[k],") && !runAllSrc.includes("seed0") && !/PLUME\.(seed0|tryoutSeed0)/.test(runAllSrc)
        && mainSrc.includes("const { registered, synth, dir, out, seed0, trials, samples } = argsOf(process.argv.slice(2));") && mainSrc.includes("runAll(plume, { seeds: seedsOf(seed0, trials), samples, log })"));
    const FX = JSON.parse(read("brain/flyPlume-octave-ref.json"));
    ok("the Octave fixture's trials are the try-outs' (870000001 to 870000020), 900 samples on the synthetic plume", eq(FX.seeds, range(870000001, 870000020)) && FX.samples === 900 && FX.plume === "synthAt");
}
if (fails) { console.log("\n  the gate stops here: a check before any trial failed, so no trial is run"); finish(); }

sec("5. one trial, line by line: the port against the gate's own statement of lines 177 to 255 (arrays from 1, Math's sin and cos), on hand-made plumes and draws");
// the gate's statement of the code's loop, in its array form; odor(i) is looked up as lines 183 to 191 do. Returns the arrays, from 1.
function refLoop(plume, cond, draws, T) {
    const p = P.paramsOf(cond), round = (v) => Math.sign(v) * Math.round(Math.abs(v)), mod = (a, m) => a - Math.floor(a / m) * m;   // MATLAB's round and mod, as MATLAB defines them
    const D = [NaN]; for (let h = 1; h <= 360; h++) D[h] = -Math.sin(2 * Math.PI * h / 360);
    let k = 0; const rand = () => draws[k++];
    const x = [NaN], y = [NaN], heading = [NaN], odor = [NaN], Aon = [NaN, 0], Aoff = [NaN, 0], C = [NaN], Coff = [NaN, 0], R = [NaN, 0], Rh = [NaN, 0], Rd = [NaN, 0], ON = [NaN, 0], odorON = [NaN, 0],
        odorOFF = [NaN, 0], turn = [NaN], v = [NaN];
    x[1] = (rand() * 16) - 8; y[1] = rand() * 5 - 30; heading[1] = 360 * rand();
    for (let i = 1; i <= T; i++) {
        const tind = mod(i - 1, 3600) + 1, xind = round(10 * x[i] / 0.74) + 108, yind = -round(10 * y[i] / 0.74) + 1;
        if (p.noOdour || xind < 1 || xind > 216 || yind < 1 || yind > 406) odor[i] = 0;
        else { const val = plume.at(yind, xind, tind); odor[i] = val > 0 ? val : 0; }   // MATLAB's max(0, NaN) is 0
        Aon[i + 1] = Aon[i] + (odor[i] - Aon[i]) / p.tau_Aon;
        Aoff[i + 1] = Aoff[i] + (odor[i] - Aoff[i]) / p.tau_Aoff;
        C[i] = odor[i] / (odor[i] + p.beta + Aon[i]);
        ON[i + 1] = ON[i] + (C[i] - ON[i]) / p.tau_ON;
        odorON[i + 1] = p.scaleON * ON[i + 1];
        Coff[i + 1] = odor[i] / (odor[i] + Aoff[i] + p.beta);
        R[i + 1] = R[i] + (Coff[i] - R[i]) / p.tau_OFF1;
        Rh[i + 1] = Rh[i] + (Coff[i] - Rh[i]) / p.tau_OFF2;
        Rd[i + 1] = Rh[i] - R[i] > 0 ? Rh[i] - R[i] : 0;
        odorOFF[i + 1] = p.scaleOFF * Rd[i + 1];
        const pturn = p.turnbase - p.tmodON * odorON[i] + p.tmodOFF * odorOFF[i];
        turn[i] = rand() < pturn ? 1 : 0;
        const N = turn[i] * p.tsigma * (round(rand()) * 2 - 1) * rand() ** 2;
        const H = round(mod(heading[i], 359)) + 1, downwind = p.kdown * D[H], upwind = -p.kup * (D[H] * odorON[i]);
        heading[i + 1] = heading[i] + N + downwind + upwind;
        v[i] = Math.max(0, p.vbase * (1 + p.vmodON * odorON[i] - p.vmodOFF * odorOFF[i]));
        const th = (heading[i] - 90) / 360 * 2 * Math.PI, rho = v[i] / 150;
        x[i + 1] = x[i] + rho * Math.cos(th); y[i + 1] = y[i] + rho * Math.sin(th);
    }
    return { x, y, heading, odor, odorON, odorOFF, turn, used: k };
}
const handDraws = (start, T) => {
    const U1 = [0.05, 0.95, 0.3, 0.7, 0.45, 0.2, 0.99, 0.6, 0.38, 0.41, 0.01, 0.8], U2 = [0.2, 0.8, 0.5, 0.49, 0.51, 0, 0.99, 0.3, 0.7], Z = [0.5, -1.2, 2, -0.3, 0.9, 1.7, -2.4, 0.1, 0, -0.8, 1.1];
    const out = [...start];
    for (let i = 0; i < T; i++) out.push(U1[i % 12], U2[i % 9], Z[i % 11]);
    return out;
};
const compare = (tr, ref, T) => {
    let w = { x: 0, y: 0, heading: 0, odour: 0, on: 0, off: 0 }, turns = 0;
    for (let k = 0; k < T; k++) {
        w.x = Math.max(w.x, Math.abs(tr.x[k] - ref.x[k + 1])); w.y = Math.max(w.y, Math.abs(tr.y[k] - ref.y[k + 1])); w.heading = Math.max(w.heading, Math.abs(tr.heading[k] - ref.heading[k + 1]));
        w.odour = Math.max(w.odour, Math.abs(tr.odour[k] - ref.odor[k + 1])); w.on = Math.max(w.on, Math.abs(tr.on[k] - ref.odorON[k + 1])); w.off = Math.max(w.off, Math.abs(tr.off[k] - ref.odorOFF[k + 1]));
        if (tr.turn[k] !== ref.turn[k + 1]) turns++;
    }
    return { w, turns, ok: turns === 0 && w.x <= 1e-11 && w.y <= 1e-11 && w.heading <= 1e-11 && w.odour <= 1e-12 && w.on <= 1e-12 && w.off <= 1e-12 };
};
const hand = (at, frames = 3600) => Object.freeze({ kind: "hand", rows: 406, cols: 216, frames, at });
{
    const plumes = {
        constant: hand(() => 0.5),
        pulse: hand((y, x, t) => (t >= 6 && t <= 40 ? 0.8 : 0)),
        edges: hand((y, x, t) => (x < 104 ? -0.2 : x > 112 ? NaN : 0.6 + 0.01 * (t % 7))),
        synthetic: P.synthPlume(3600),
    };
    const T = 120, starts = { constant: [0.5, 0.5, 0.25], pulse: [0.5, 0.5, 0.25], edges: [0.5, 0.5, 0.25], synthetic: [0.5, 0.9, 0.5] };
    for (const [name, plume] of Object.entries(plumes)) for (const cond of PL.conditions) {
        const draws = handDraws(starts[name], T), rp = F.replayStream(draws), r = P.runTrial(PL.tryoutSeed0, { plume, cond, samples: T, draws: rp, trace: true }), ref = refLoop(plume, cond, draws, T), c = compare(r.trace, ref, T);
        ok(`the ${name} plume, ${PL.labels[cond]}: ${T} samples as the code's loop gives them (turns equal; x, y and heading within 1e-11; odour, ON and OFF within 1e-12); every sample drew three times`,
            c.ok && rp.used() === 3 + 3 * T && ref.used === rp.used(), `${c.turns} turns differ; ${Object.entries(c.w).map(([k, v]) => `${k} ${v.toExponential(1)}`).join(", ")}`);
    }
    const draws = handDraws([0.5, 0.5, 0.25], 3), r = P.runTrial(PL.tryoutSeed0, { plume: plumes.constant, samples: 3, draws: F.replayStream(draws), trace: true }), t = r.trace;
    const tauOn = 36 * 0.3, Aon2 = 0.5 / (490 * 0.3), C1 = 0.5 / (0.5 + 0.01 + 0), C2 = 0.5 / (0.5 + 0.01 + Aon2), ON2 = C1 / tauOn, ON3 = ON2 + (C2 - ON2) / tauOn;
    ok("by hand, the constant plume's first samples: the start (0, -27.5) heading 90; the first step 0.04 cm along +x; a turn of -5 degrees with the downwind drive of D(91)",
        r.x0 === 0 && r.y0 === -27.5 && r.h0 === 90 && t.x[0] === 0 && t.y[0] === -27.5 && t.heading[0] === 90 && t.x[1] === 0.04 && t.y[1] === -27.5 && t.turn[0] === 1
        && Math.abs(t.heading[1] - (90 - 5 + (0.5 / 0.3) * -Math.sin(91 * Math.PI / 180))) < 1e-13);
    ok("by hand, ON: 0 at sample 1; C(1)/tau_ON at sample 2; then from C(2), which uses Aon(2) = 0.5/147, not Aon(3)", t.on[0] === 0 && Math.abs(t.on[1] - ON2) < 1e-17 && Math.abs(t.on[2] - ON3) < 1e-17,
        `${t.on[1]} ${t.on[2]}`);
    ok("by hand, OFF: 0 at samples 1 to 3 (R and Rh are fed Coff(1) = 0 first, and R then rises faster than Rh)", t.off[0] === 0 && t.off[1] === 0 && t.off[2] === 0);
    const pr = P.runTrial(PL.tryoutSeed0, { plume: plumes.pulse, samples: 80, draws: F.replayStream(handDraws([0.5, 0.5, 0.25], 80)), trace: true }).trace;
    const od = Array.from(pr.odour), lastOn = od.length - [...od].reverse().findIndex((v) => v > 0), firstOff = Array.from(pr.off).findIndex((v) => v > 0) + 1;
    ok("the pulse (odour from frame 6): ON is 0 at sample 6 and above 0 from 7; OFF stays 0 while the odour lasts and its next 2 samples, then rises within 20",
        od[4] === 0 && od[5] > 0 && lastOn >= 30 && pr.on[5] === 0 && pr.on[6] > 0 && Array.from(pr.off).slice(0, lastOn + 2).every((v) => v === 0) && firstOff > lastOn + 2 && firstOff <= lastOn + 20,
        `the odour's last sample ${lastOn}, OFF first above 0 at ${firstOff}`);
}

sec("6. the port against the Octave fixture (tools/plumeOctaveRef.m, fed the port's draws): 20 try-out trials of 900 samples");
{
    const FX = JSON.parse(read("brain/flyPlume-octave-ref.json")), plume = P.synthPlume(FX.samples), T = FX.samples;
    ok("the fixture: Octave 8.4.0, its own check clean (every turn equal, x and y within 1e-9 cm), its x, y and turns for each trial", FX.octave === "8.4.0" && FX.check.turnsDiffer === 0
        && FX.check.maxDx <= 1e-9 && FX.check.maxDy <= 1e-9 && FX.x.length === 20 && FX.y.length === 20 && FX.turn.length === 20 && FX.x.every((a) => a.length === T) && FX.turn.every((s) => s.length === T));
    const flat = new Float64Array(2 + 20 * (3 + 3 * T));
    flat[0] = 20; flat[1] = T;
    let turns = 0, dx = 0, dy = 0, drawsOk = true;
    FX.seeds.forEach((seed, k) => {
        const rec = F.recordingStream(seed), r = P.runTrial(seed, { plume, samples: T, draws: rec, trace: true });
        if (rec.kept.length !== 3 + 3 * T) drawsOk = false; else flat.set(rec.kept, 2 + k * (3 + 3 * T));
        for (let i = 0; i < T; i++) { if (String(r.trace.turn[i]) !== FX.turn[k][i]) turns++; dx = Math.max(dx, Math.abs(r.trace.x[i] - FX.x[k][i])); dy = Math.max(dy, Math.abs(r.trace.y[i] - FX.y[k][i])); }
    });
    const sha = createHash("sha256").update(Buffer.from(flat.buffer)).digest("hex");
    ok("the draws are the fixture's (their sha256): the same streams fed Octave", drawsOk && sha === FX.drawsSha256, sha.slice(0, 16));
    ok("every one of the 18000 turns is Octave's", turns === 0, `${turns} differ`);
    ok("x and y within 1e-9 cm of Octave's at every sample", dx <= 1e-9 && dy <= 1e-9, `max ${dx.toExponential(2)} and ${dy.toExponential(2)} cm`);
}

sec("7. the conditions' switches, the success rule and the classes");
{
    const plume = P.synthPlume(900), seeds = range(PL.tryoutSeed0, PL.tryoutSeed0 + 39), by = {};
    for (const cond of PL.conditions) by[cond] = seeds.map((s) => P.runTrial(s, { plume, cond, samples: 900, trace: true }));
    const all = (cond, f) => by[cond].every((r) => Array.from(r.trace[f]).every((v) => v === 0));
    ok("NO-ODOUR: every odour sample, ON and OFF 0; and it never looks at the plume", all("NO-ODOUR", "odour") && all("NO-ODOUR", "on") && all("NO-ODOUR", "off")
        && !throws(() => P.runTrial(PL.tryoutSeed0, { plume: hand(() => { throw new Error("looked"); }), cond: "NO-ODOUR", samples: 50 })));
    ok("WIND-OFF: the heading changes only on a turn", by["WIND-OFF"].every((r) => { const t = r.trace; for (let k = 0; k + 1 < 900; k++) if (!t.turn[k] && t.heading[k + 1] !== t.heading[k]) return false; return true; }));
    ok("ON×0: ON is 0 throughout; OFF×0: OFF is 0 throughout", all("ONx0", "on") && all("OFFx0", "off"));
    ok("FULL: ON and OFF both above 0 somewhere in the synthetic plume", by.FULL.some((r) => r.trace.on.some((v) => v > 0)) && by.FULL.some((r) => r.trace.off.some((v) => v > 0)));
    ok("the conditions share their seeds: the same start, and the same first turn (pturn is turnbase at sample 1 in each)", seeds.every((s, k) => PL.conditions.every((c) => by[c][k].x0 === by.FULL[k].x0
        && by[c][k].y0 === by.FULL[k].y0 && by[c][k].h0 === by.FULL[k].h0 && by[c][k].trace.turn[0] === by.FULL[k].trace.turn[0])));
    const fullA = by.FULL[0], again = P.runTrial(seeds[0], { plume, samples: 900, trace: true });
    ok("a trial is its seed's: run twice, the same bits", Array.from(fullA.trace.x).every((v, i) => Object.is(v, again.trace.x[i])) && Array.from(fullA.trace.y).every((v, i) => Object.is(v, again.trace.y[i])));
    // walks on a plume of 0 under WIND-OFF: hand-made draws (no turn: u1 0.9; a turn: u1 0.1, sign +, z 3, a 180-degree turn)
    const zero = hand(() => 0), walk = (h0u, turnAt = 0) => {
        const d = [0.5, 0.5, h0u];
        for (let i = 1; i <= 3600; i++) d.push(i === turnAt ? 0.1 : 0.9, i === turnAt ? 0.7 : 0.5, i === turnAt ? 3 : 0);
        return P.runTrial(PL.tryoutSeed0, { plume: zero, cond: "WIND-OFF", samples: 3600, draws: F.replayStream(d), trace: true });
    };
    const firstIn = (r) => { const t = r.trace; for (let k = 0; k < 3600; k++) if (Math.sqrt(t.x[k] * t.x[k] + t.y[k] * t.y[k]) <= 2) return k + 1; return 0; };
    const up = walk(0.5), back1 = walk(0, 1030), back2 = walk(0, 1031), down = walk(0), side = walk(0.25);
    ok("the success rule: found is the first sample whose position is within 2 cm (a walk straight upwind from y = -27.5: sample 639, at 1.98 cm)",
        up.found === 639 && firstIn(up) === 639 && Math.abs(Math.hypot(up.trace.x[638], up.trace.y[638]) - 1.98) < 1e-9 && Math.hypot(up.trace.x[637], up.trace.y[637]) > 2 && up.cls === "SUCCESS");
    ok("scored at 2700: a walk that turns back at sample 1030 arrives at 2699 (SUCCESS); one that turns at 1031 arrives at 2701 (FAILED at 2700, a success by 3600)",
        back1.found === 2699 && back1.cls === "SUCCESS" && P.successBy(back1) && back2.found === 2701 && back2.cls === "FAILED" && !P.successBy(back2) && P.successBy(back2, 3600)
        && Math.abs(back2.at[1] - -2.02) < 1e-9, `${back1.found} ${back2.found}`);
    ok("the classes: a walk downwind is MISSED (y -135.46 at 2700); a walk across is FAILED; at and last are the positions at samples 2700 and 3600",
        down.cls === "MISSED" && Math.abs(down.at[1] - -135.46) < 1e-9 && side.cls === "FAILED" && side.at[0] === side.trace.x[2699] && side.at[1] === side.trace.y[2699] && side.last[0] === side.trace.x[3599]
        && side.last[1] === side.trace.y[3599]);
    ok("successBy and classOf at their edges: found 0 never, 2700 by 2700, 2701 by 3600 only; y = -30 is FAILED, below it MISSED", !P.successBy({ found: 0 }) && P.successBy({ found: 1 })
        && P.successBy({ found: 2700 }) && !P.successBy({ found: 2701 }) && P.successBy({ found: 2701 }, 3600) && !P.successBy({ found: 3601 }, 3600) && P.classOf(2700, [0, -100]) === "SUCCESS"
        && P.classOf(0, [0, -30]) === "FAILED" && P.classOf(0, [0, -30.000000001]) === "MISSED" && P.classOf(2701, [0, -31]) === "MISSED" && P.classOf(0, [5, 10]) === "FAILED");
    const short = P.runTrial(PL.tryoutSeed0, { plume, samples: 100 });
    ok("a trial shorter than 2700 samples has no class and no position at 2700; runTrial refuses no plume and 0 or 1.5 samples", short.cls === null && short.at === null && short.last !== null
        && throws(() => P.runTrial(1, {}), /plume/) && throws(() => P.runTrial(1, { plume, samples: 0 }), /samples/) && throws(() => P.runTrial(1, { plume, samples: 1.5 }), /samples/));
    const b = P.midlineBins();
    b.add(1, 0.5, -10, 0.4, 0.1); b.add(2, -0.25, -10, 0.2, 0.3); b.add(3, -1.5, -10, 1, 0); b.add(4, 7.99, -10, 0.5, 0.5); b.add(5, 8.01, -10, 9, 9); b.add(6, 0.5, 1, 9, 9); b.add(2701, 0.5, -10, 9, 9);
    const br = b.result();
    ok("FULL's bins: |x| in 1-cm bins from the midline, inside the frame, samples 1 to 2700 only (|x| from 8 cm, outside the frame, and after 2700 are left out)", br.cm === 1 && br.count.length === 8
        && eq(br.count, [2, 1, 0, 0, 0, 0, 0, 1]) && Math.abs(br.on[0] - 0.3) < 1e-15 && Math.abs(br.off[0] - 0.2) < 1e-15 && br.on[1] === 1 && br.on[2] === null && br.on[7] === 0.5 && br.off[7] === 0.5);
}

// a scripted run file, registered-shaped unless told: each condition's successes at sample 300, `late` more at 3000, the rest MISSED (every third) or FAILED
function mkRun({ n = PL.trials, seed0 = PL.seed0, samples = PL.samples, kind = "registered", counts = {}, late = {}, axes = { source: 0.3, cm10: 0.2, cm25: 0.1 } } = {}) {
    const conditions = {};
    for (const cond of PL.conditions) {
        const c = counts[cond] ?? 0, l = late[cond] ?? 0;
        conditions[cond] = { ms: 1, trials: Array.from({ length: n }, (_, k) => {
            const found = k < c ? 300 : k < c + l ? 3000 : 0, at = k < c ? [0, 0] : k % 3 === 0 ? [0, -31] : [0, -20];
            return { seed: seed0 + k, cond, x0: 0, y0: -27, h0: 90, found, at, last: at, cls: P.classOf(found, at) };
        }) };
    }
    return { stage: "11a", kind, note: "scripted", seeds: { seed0, trials: n }, samples, scoreAt: PL.scoreAt,
        plume: { kind: "measured", header: { source: "scripted.hdf5", sourceBytes: 1, sourceSha256: "s", dataset: "/dataset_1", storedShape: [3600, 216, 406], swapped: false, shape: [3600, 216, 406],
            storedDtype: "float32", rawSha256: "r" },
            stats: { values: 315705600, negative: 1, nan: 2, infinite: 0, axes } },
        conditions, bins: { cm: 1, count: [1, 1, 1, 1, 1, 1, 1, 1], on: [0.5, 0.4, 0.3, 0.2, 0.1, 0, 0, 0], off: [0, 0.1, 0.2, 0.2, 0.1, 0, 0, 0] },
        whole: Array.from({ length: Math.min(PL.whole, n) }, (_, k) => ({ seed: seed0 + k })), loadMs: 1000, runMs: 20000, node: "v22", commit: "0123456789abcdef", dirty: false };
}
const HOLD = { FULL: 1300, "NO-ODOUR": 0, "WIND-OFF": 10, ONx0: 5, OFFx0: 1200 };

sec("8. the rows, the verdict and the run file's shape (scripted files: no trial is run)");
{
    const rowsAt = (counts, axes) => P.rowsOf(mkRun({ counts: { ...HOLD, ...counts }, axes })).rows;
    const edges = [["PORT", { FULL: 1179, OFFx0: 1100 }, false], ["PORT", { FULL: 1180, OFFx0: 1100 }, true], ["PORT", { FULL: 1460, OFFx0: 1100 }, true], ["PORT", { FULL: 1461, OFFx0: 1100 }, false],
        ["NO-ODOUR", { "NO-ODOUR": 20 }, true], ["NO-ODOUR", { "NO-ODOUR": 21 }, false], ["WIND-OFF", { "WIND-OFF": 100 }, true], ["WIND-OFF", { "WIND-OFF": 101 }, false],
        ["ON×0", { ONx0: 100 }, true], ["ON×0", { ONx0: 101 }, false], ["OFF×0", { OFFx0: 1240 }, true], ["OFF×0", { OFFx0: 1241 }, false]];
    const wrongEdges = edges.filter(([row, c, want]) => rowsAt(c)[row] !== want);
    ok("each row at its bounds of 2000: PORT 1180 and 1460 hold, 1179 and 1461 miss; NO-ODOUR 20/21; WIND-OFF and ON×0 100/101; OFF×0 FULL - 60 holds, FULL - 59 misses",
        wrongEdges.length === 0, wrongEdges.map(([r, c]) => `${r} ${JSON.stringify(c)}`).join("; "));
    const ax = [[{ source: 0.3, cm10: 0.2, cm25: 0.1 }, true], [{ source: 0.3, cm10: 0.3, cm25: 0.1 }, false], [{ source: 0.2, cm10: 0.3, cm25: 0.1 }, false], [{ source: 0.3, cm10: 0.2, cm25: 0.2 }, false],
        [{ source: 0.3, cm10: 0.1, cm25: 0.2 }, false]];
    ok("AXES: source > 10 cm > 25 cm, strictly", ax.every(([a, want]) => rowsAt({}, a).AXES === want));
    const r0 = P.rowsOf(mkRun({ counts: HOLD }));
    ok("rowsOf counts the successes by 2700 only (the late ones at 3000 are not counted), and gives the bounds for its n", P.rowsOf(mkRun({ counts: HOLD, late: { "NO-ODOUR": 500 } })).rows["NO-ODOUR"] === true
        && r0.n === 2000 && eq(r0.counts, HOLD) && eq(r0.bounds, PL.countsAt2000));
    const allTrue = Object.fromEntries(PL.rows.map((k) => [k, true]));
    ok("the verdict: SUPPORTED when all six hold; NOT SUPPORTED when any of the five misses; NOTHING WEIGHED when AXES misses, whatever the rest", P.verdictOf(allTrue) === "SUPPORTED"
        && PL.rows.slice(1).every((k) => P.verdictOf({ ...allTrue, [k]: false }) === "NOT SUPPORTED") && P.verdictOf({ ...allTrue, AXES: false }) === "NOTHING WEIGHED"
        && P.verdictOf(Object.fromEntries(PL.rows.map((k) => [k, k === "AXES"]))) === "NOT SUPPORTED");
    const good = mkRun({ counts: HOLD }), broken = (f) => { const r = JSON.parse(JSON.stringify(good)); f(r); return P.runShapeOk(r); };
    const faults = [["another stage", (r) => { r.stage = "11b"; }], ["another length", (r) => { r.samples = 2700; }], ["another seed0", (r) => { r.seeds.seed0 = 870000001; }],
        ["1999 trials", (r) => { r.seeds.trials = 1999; }], ["a trial missing", (r) => { r.conditions["WIND-OFF"].trials.pop(); }],
        ["two trials swapped", (r) => { const t = r.conditions.FULL.trials; [t[3], t[4]] = [t[4], t[3]]; }], ["a trial of another condition", (r) => { r.conditions.ONx0.trials[7].cond = "FULL"; }],
        ["a class that is not its found's", (r) => { r.conditions.FULL.trials[0].cls = "FAILED"; }], ["found past the samples", (r) => { r.conditions.FULL.trials[9].found = 3601; }],
        ["a NaN start", (r) => { r.conditions.OFFx0.trials[5].x0 = null; }], ["no plume stats", (r) => { delete r.plume.stats; }], ["7 bins", (r) => { r.bins.on.pop(); }], ["9 whole trials", (r) => { r.whole.pop(); }],
        ["a condition missing", (r) => { delete r.conditions["NO-ODOUR"]; }]];
    const unseen = faults.filter(([, f]) => broken(f).length === 0);
    ok("runShapeOk: a whole file passes; each of 14 faults is found", P.runShapeOk(good).length === 0 && unseen.length === 0, unseen.map(([k]) => k).join(", "));
    ok("runShapeOk takes a try-out's trials, seed0 and length", P.runShapeOk(mkRun({ n: 12, seed0: 870000001, samples: 2700, kind: "tryout", counts: { FULL: 6 } }), { trials: 12, seed0: 870000001, samples: 2700 }).length === 0
        && P.runShapeOk(mkRun({ n: 12, seed0: 870000001, samples: 2700, kind: "tryout" })).length > 0);
}

let tryFile = null;
sec("9. the runner: loadPlume on small files, runAll, and its try-out end to end (--synth --tryout, 12 trials of 2700 samples)");
{
    const writeDir = (name, { shape = [3, 4, 5], dtype = "float64", testShape = true, values = null, rawBytes = null, sha = null } = {}) => {
        const [T, X, Y] = shape, A = dtype === "float32" ? Float32Array : Float64Array, data = values || new A(T * X * Y);
        if (!values) for (let t = 1; t <= T; t++) for (let x = 1; x <= X; x++) for (let y = 1; y <= Y; y++) data[((t - 1) * X + (x - 1)) * Y + (y - 1)] = t * 10000 + x * 100 + y + 0.25;
        const dir = path.join(TMP, name), buf = Buffer.from(data.buffer, data.byteOffset, data.byteLength);
        fs.mkdirSync(dir); fs.writeFileSync(path.join(dir, "plume.raw"), buf);
        fs.writeFileSync(path.join(dir, "header.json"), JSON.stringify({ shape, ...(testShape ? { testShape: true } : {}), dtype, raw: "plume.raw", rawBytes: rawBytes ?? buf.length,
            rawSha256: sha ?? createHash("sha256").update(buf).digest("hex") }));
        return dir;
    };
    const check = (L, A) => { let bad = 0; for (let t = 1; t <= 3; t++) for (let x = 1; x <= 4; x++) for (let y = 1; y <= 5; y++) if (L.plume.at(y, x, t) !== A(t * 10000 + x * 100 + y + 0.25)) bad++; return bad; };
    const L64 = RUN.loadPlume(writeDir("d64"), { shape: [3, 4, 5] }), L32 = RUN.loadPlume(writeDir("d32", { dtype: "float32" }), { shape: [3, 4, 5] });
    ok("loadPlume reads a raw file in h5py's order, float64 or float32 as stored, and checks its sha256", check(L64, (v) => v) === 0 && check(L32, Math.fround) === 0 && L32.plume.data instanceof Float32Array
        && L64.plume.data instanceof Float64Array && L64.header.dtype === "float64");
    const refusals = [
        ["the code's extents (a test file, by default)", () => RUN.loadPlume(writeDir("r1")), /shape is 3,4,5, not 3600,216,406/],
        ["another shape than asked", () => RUN.loadPlume(writeDir("r2"), { shape: [3, 4, 6] }), /shape/],
        ["an int16 header", () => RUN.loadPlume(writeDir("r3", { dtype: "int16" }), { shape: [3, 4, 5] }), /dtype is int16/],
        ["a test file's header at the code's extents", () => RUN.loadPlume(writeDir("r4", { shape: [3600, 216, 406], values: new Float64Array(1) })), /test file/],
        ["the header's size not the shape's", () => RUN.loadPlume(writeDir("r5", { rawBytes: 8 }), { shape: [3, 4, 5] }), /size/],
        ["a raw file not the header's size", () => RUN.loadPlume(writeDir("r6", { values: new Float64Array(59), rawBytes: 480 }), { shape: [3, 4, 5] }), /size/],
        ["another sha256", () => RUN.loadPlume(writeDir("r7", { sha: "0".repeat(64) }), { shape: [3, 4, 5] }), /sha256/]];
    const taken = refusals.filter(([, f, re]) => !throws(f, re));
    ok("loadPlume refuses: a test file at the default, another shape, an int16 header, a test header at the code's extents, a header or raw file of the wrong size, another sha256", taken.length === 0,
        taken.map(([k]) => k).join(", "));
    const D = PL.file.deposit, dep = { source: "a.h5", sourceBytes: D.bytes, sourceSha256: D.sha256, dataset: D.dataset, storedShape: [...D.h5pyShape], swapped: true };
    const notDep = [["another sha256", { sourceSha256: "0".repeat(64) }, /reads the deposit's file only/], ["another size", { sourceBytes: D.bytes - 8 }, /reads the deposit's file only/],
        ["the code's dataset", { dataset: "/dataset_1" }, /not read as 19\.8 reads it/], ["frames not swapped", { swapped: false }, /not read as 19\.8 reads it/], ["no word on the swap", { swapped: undefined }, /not read as 19\.8/],
        ["columns before rows", { storedShape: [3600, 216, 406] }, /not read as 19\.8/], ["two of the three extents", { storedShape: [3600, 406] }, /not read as 19\.8/], ["no stored shape", { storedShape: undefined }, /not read as 19\.8/]]
        .filter(([, f, re]) => !throws(() => RUN.depositOnly({ ...dep, ...f }), re));
    ok("the registered run's header: the deposit's file by size and sha256, its /dataset2 stored (3600, 406, 216) and swapped, is taken; another sha256 or size, the code's dataset, no swap, other extents are refused",
        !throws(() => RUN.depositOnly(dep), /./) && notDep.length === 0, notDep.map(([k]) => k).join(", "));
    ok("loadPlume({ registered: true }) refuses a small file that it otherwise reads: not the deposit's", throws(() => RUN.loadPlume(writeDir("rr"), { shape: [3, 4, 5], registered: true }), /reads the deposit's file only/)
        && RUN.loadPlume(path.join(TMP, "rr"), { shape: [3, 4, 5] }).plume.at(1, 1, 1) === 10101.25);
    const plume = P.synthPlume(900), seeds = RUN.seedsOf(PL.tryoutSeed0, 12), body = RUN.runAll(plume, { seeds, samples: 900 });
    ok("runAll: every condition on the seeds given, in order; FULL's first 10 whole (x, y, odour, ON, OFF at 9 digits, and the turns); the bins", PL.conditions.every((c) => body.conditions[c].trials.length === 12
        && body.conditions[c].trials.every((t, k) => t.seed === seeds[k] && t.cond === c && !("trace" in t))) && body.whole.length === 10 && body.whole.every((w, k) => w.seed === seeds[k] && w.x.length === 900
        && w.turn.length === 900 && /^[01]+$/.test(w.turn)) && body.bins.on.length === 8);
    const fb = P.midlineBins();
    for (const s of seeds) P.runTrial(s, { plume, samples: 900, onSample: fb.add });
    ok("runAll's bins are FULL's alone", eq(body.bins, fb.result()) && body.bins.count.some((c) => c > 0));
    const t3 = P.runTrial(seeds[3], { plume, cond: "OFFx0", samples: 900 }), w2 = P.runTrial(seeds[2], { plume, samples: 900, trace: true });
    ok("runAll's trials are runTrial's: a summary, and a whole trial to 9 digits", eq(body.conditions.OFFx0.trials[3], { seed: t3.seed, cond: t3.cond, x0: t3.x0, y0: t3.y0, h0: t3.h0, found: t3.found, at: t3.at, last: t3.last, cls: t3.cls })
        && body.whole[2].x.every((v, i) => v === Number(w2.trace.x[i].toPrecision(9))) && body.whole[2].turn === Array.from(w2.trace.turn).join(""));
    tryFile = path.join(TMP, "try.json");
    const cli = node(["tools/flyPlumeRun.mjs", "--synth", "--tryout", "--trials", "12", "--samples", "2700", "--out", tryFile]);
    const run = cli.status === 0 && fs.existsSync(tryFile) ? JSON.parse(fs.readFileSync(tryFile, "utf8")) : null;
    ok("the try-out ran: exit 0, its log on stderr, nothing on stdout; a stage-11a try-out file from 870000001, 12 trials of 2700 samples, on the synthetic plume", !!run && cli.stdout === ""
        && /FULL: 12 trials in \d+ ms/.test(cli.stderr) && run.stage === "11a" && run.kind === "tryout" && eq(run.seeds, { seed0: 870000001, trials: 12 }) && run.samples === 2700 && run.plume.kind === "synth"
        && run.plume.header === null && run.plume.stats.values === null, run ? "" : (cli.stderr || "").slice(-200));
    ok("its file is whole for its trials, seed0 and length; its trials are runTrial's", !!run && P.runShapeOk(run, { trials: 12, seed0: 870000001, samples: 2700 }).length === 0
        && [0, 5, 11].every((k) => { const r = P.runTrial(870000001 + k, { plume: P.synthPlume(2700), samples: 2700 }), s = run.conditions.FULL.trials[k]; return s.found === r.found && eq(s.at, r.at) && s.cls === r.cls; })
        && typeof run.runMs === "number" && typeof run.dirty === "boolean" && run.node === process.version);
    const again = node(["tools/flyPlumeRun.mjs", "--synth", "--tryout", "--trials", "2", "--samples", "2700", "--out", tryFile]), reg = node(["tools/flyPlumeRun.mjs", "--synth", "--registered", "--out", path.join(TMP, "reg.json")]);
    ok("the runner refuses to overwrite a run file, and refuses the registered run on the synthetic plume (writing nothing)", again.status !== 0 && /exists/.test(again.stderr) && reg.status !== 0
        && /registered run takes --plume/.test(reg.stderr) && !fs.existsSync(path.join(TMP, "reg.json")));
    // a header at the code's extents and of another file, with no raw file beside it: nothing can be run on it, whatever the runner does
    const other = path.join(TMP, "other"); fs.mkdirSync(other);
    fs.writeFileSync(path.join(other, "header.json"), JSON.stringify({ ...dep, sourceSha256: "0".repeat(64), shape: [3600, 216, 406], dtype: "float64", raw: "plume.raw", rawBytes: 3600 * 216 * 406 * 8, rawSha256: "0" }));
    const regOther = node(["tools/flyPlumeRun.mjs", "--plume", other, "--registered", "--out", path.join(TMP, "reg2.json")]), tryOther = node(["tools/flyPlumeRun.mjs", "--plume", other, "--tryout", "--out", path.join(TMP, "try2.json")]);
    ok("the runner's registered run refuses another file at the code's extents before it opens the raw file; a try-out only finds no raw file there; neither writes", regOther.status !== 0
        && /the registered run reads the deposit's file only, 10302017_10cms_bounded_2\.h5 \(19\.8\), not a\.h5/.test(regOther.stderr) && tryOther.status !== 0 && /ENOENT/.test(tryOther.stderr) && !/deposit's file only/.test(tryOther.stderr)
        && !fs.existsSync(path.join(TMP, "reg2.json")) && !fs.existsSync(path.join(TMP, "try2.json")));
}

sec("10. the reader (tools/flyDayStage11aAgg.mjs) on scripted files and on the runner's try-out");
{
    const readOf = (run, name) => { const f = path.join(TMP, `${name}.json`); fs.writeFileSync(f, JSON.stringify(run)); const r = node(["tools/flyDayStage11aAgg.mjs", f]); return { status: r.status, out: r.stdout || "", err: r.stderr || "" }; };
    const A = readOf(mkRun({ counts: HOLD, late: { FULL: 40 } }), "all");
    ok("all six hold: every row line says HOLDS, the verdict is SUPPORTED, Brier 0.0983 over 7", A.status === 0 && A.out.startsWith("STAGE 11a REGISTERED RUN:") && (A.out.match(/: HOLDS/g) || []).length === 6
        && A.out.includes("  PORT              FULL 1300 of 2000 by 2700, in 1180..1460: HOLDS  (by 3600: 1340, inside the band)") && A.out.includes("\nVERDICT: SUPPORTED\n")
        && A.out.includes("BRIER over 7: 0.0983 (sum 0.6880;"), A.out.split("\n").filter((l) => /VERDICT|BRIER/.test(l)).join(" | "));
    ok("the reported lines: FULL's successes, classes and latency (20.0 s); the curve every 10 s; the bins; the whole trials; the plume's header and boxes",
        A.out.includes("  FULL      1300 of 2000 (65.0%) by 2700; 1340 (67.0%) by 3600; SUCCESS 65.0%, FAILED 23.4%, MISSED 11.7%; latency 20.0 s")
        && A.out.includes("FULL's success by time: 10s 0.0%, 20s 65.0%,") && A.out.includes("200s 67.0%") && A.out.includes("0-1 cm: ON 0.5000 OFF 0.0000 (n 1)")
        && A.out.includes("FULL's whole trials: 770000001 SUCCESS at 300,") && A.out.includes("PLUME (measured): scripted.hdf5, 1 bytes, sha256 s; /dataset_1 stored 3600 x 216 x 406 float32; raw sha256 r\n")
        && A.out.includes("source (rows 1-5) 0.3000; 10 cm (rows 134-138) 0.2000; 25 cm (rows 337-341) 0.1000"));
    const dRun = mkRun({ counts: HOLD }); Object.assign(dRun.plume.header, { dataset: "/dataset2", storedShape: [3600, 406, 216], swapped: true, storedDtype: "float64" });
    const DR = readOf(dRun, "deposit");
    ok("the deposit's layout is said: its stored shape, and that each frame was swapped", DR.status === 0
        && DR.out.includes("PLUME (measured): scripted.hdf5, 1 bytes, sha256 s; /dataset2 stored 3600 x 406 x 216 float64, each frame's rows and columns swapped to the code's 3600 x 216 x 406; raw sha256 r\n"));
    const B = readOf(mkRun({ counts: { ...HOLD, FULL: 1179, OFFx0: 1000 } }), "port");
    ok("PORT at 1179: it MISSES, the verdict is NOT SUPPORTED, Brier 0.0926", B.status === 0 && B.out.includes("FULL 1179 of 2000 by 2700, in 1180..1460: MISSES") && B.out.includes("\nVERDICT: NOT SUPPORTED\n")
        && B.out.includes("BRIER over 7: 0.0926"));
    const misses = [["NO-ODOUR", { "NO-ODOUR": 21 }, "NO-ODOUR          21 <= 20: MISSES"], ["WIND-OFF", { "WIND-OFF": 101 }, "WIND-OFF          101 <= 100: MISSES"],
        ["ON×0", { ONx0: 101 }, "ON×0              101 <= 100: MISSES"], ["OFF×0", { OFFx0: 1241 }, "OFF×0             FULL 1300 - OFF×0 1241 = 59 >= 60: MISSES"]].filter(([k, c, line]) => {
        const R = readOf(mkRun({ counts: { ...HOLD, ...c } }), `m${k.replace("×", "x")}`); return !(R.status === 0 && R.out.includes(line) && R.out.includes("\nVERDICT: NOT SUPPORTED\n"));
    });
    ok("each other row's miss is printed, and the verdict is NOT SUPPORTED", misses.length === 0, misses.map(([k]) => k).join(", "));
    const C = readOf(mkRun({ counts: HOLD, axes: { source: 0.2, cm10: 0.2, cm25: 0.1 } }), "axes");
    ok("AXES missing: NOTHING WEIGHED, and only AXES's forecast is scored (Brier 0.8464)", C.status === 0 && C.out.includes("source 0.2000 > 10 cm 0.2000 > 25 cm 0.1000: MISSES") && C.out.includes("\nVERDICT: NOTHING WEIGHED\n")
        && C.out.includes("BRIER over 1 (AXES missed: nothing else is weighed): 0.8464"));
    const bad = mkRun({ counts: HOLD }); bad.conditions.FULL.trials.pop();
    const D = readOf(bad, "bad"), E = readOf({ stage: "11a", kind: "tryout" }, "bare");
    ok("a file that is not whole: SHAPE, no row, exit 1; a bare file the same", D.status === 1 && D.out.startsWith("SHAPE: the run file is not whole") && !D.out.includes("VERDICT") && E.status === 1 && E.out.startsWith("SHAPE:"));
    const T = tryFile ? node(["tools/flyDayStage11aAgg.mjs", tryFile]) : { status: null, stdout: "" };
    ok("the runner's try-out read as a try-out: labelled so in its first line and its verdict", T.status === 0 && T.stdout.startsWith("STAGE 11a TRY-OUT (not the registered run):") && /\nVERDICT: [A-Z ]+ \(a try-out: not the registered verdict\)\n/.test(T.stdout)
        && T.stdout.includes("PLUME (synth)") && T.stdout.includes("PORT              FULL "), (T.stdout || "").split("\n").find((l) => l.startsWith("VERDICT")));
}

sec("11. tools/plumeToRaw.py (python3 -I) on small test files: the values' order, the header, every refusal");
{
    const py = spawnSync("python3", ["-I", "-c", "import h5py, numpy"], { encoding: "utf8" });
    if (py.status !== 0) { skipped++; console.log("  SKIP  python3 has no h5py or numpy here: tools/plumeToRaw.py is not checked by this run"); }
    else {
        const mk = path.join(TMP, "mk.py");
        fs.writeFileSync(mk, [
            "import json, sys, numpy as np, h5py",
            "out, spec = sys.argv[1], json.loads(sys.argv[2])",
            "T, X, Y = spec['shape']",
            "t = np.arange(1, T + 1)[:, None, None]; x = np.arange(1, X + 1)[None, :, None]; y = np.arange(1, Y + 1)[None, None, :]",
            "v = (t * 10000 + x * 100 + y + 0.25).astype(spec.get('dtype', 'float64'))",
            "for (a, b, c), val in spec.get('set', []): v[a, b, c] = {'nan': np.nan, 'inf': np.inf, '-inf': -np.inf}.get(val, val)",
            "if spec.get('rowsFirst'): v = v.transpose(0, 2, 1)",
            "with h5py.File(out, 'w') as f:",
            "    f.create_dataset(spec.get('name', 'dataset_1'), data=v)",
            "    if 'also' in spec: f.create_dataset(spec['also'], data=v)",
            "    f.create_dataset('other', data=np.arange(3))",
            ""].join("\n"));
        const make = (name, spec) => { const f = path.join(TMP, `${name}.hdf5`), r = spawnSync("python3", ["-I", mk, f, JSON.stringify(spec)], { encoding: "utf8" }); if (r.status !== 0) throw new Error(`mk.py: ${r.stderr}`); return f; };
        const conv = (args) => spawnSync("python3", ["-I", path.join(ENG, "tools", "plumeToRaw.py"), ...args], { encoding: "utf8", timeout: 120000 });
        const f64 = make("t64", { shape: [3, 4, 5], set: [[[1, 2, 3], "nan"]] }), o64 = path.join(TMP, "o64"), c64 = conv(["--shape", "3,4,5", f64, o64]);
        const h = c64.status === 0 ? JSON.parse(fs.readFileSync(path.join(o64, "header.json"), "utf8")) : null, raw = h ? fs.readFileSync(path.join(o64, "plume.raw")) : null;
        ok("a float64 test file converts: exit 0; the header gives the shape (a test shape), the dtype, the sizes and both sha256s", !!h && eq(h.shape, [3, 4, 5]) && h.testShape === true && h.dtype === "float64"
            && h.storedDtype === "float64" && h.dataset === "/dataset_1" && eq(h.storedShape, [3, 4, 5]) && h.swapped === false && h.rawBytes === 480 && raw.length === 480 && h.rawSha256 === createHash("sha256").update(raw).digest("hex")
            && h.sourceSha256 === createHash("sha256").update(fs.readFileSync(f64)).digest("hex") && h.sourceBytes === fs.statSync(f64).size && h.source === "t64.hdf5", h ? "" : (c64.stdout + c64.stderr).slice(-300));
        ok("it prints the datasets' names, shapes and types, and the header: no value", !!h && c64.stdout.includes("  /dataset_1: dataset (3, 4, 5) float64") && c64.stdout.includes("  /other: dataset (3,) int64")
            && !/10203\.25|20304\.25/.test(c64.stdout));
        let order = -1;
        if (h) { const L = RUN.loadPlume(o64, { shape: [3, 4, 5] }); order = 0; for (let t = 1; t <= 3; t++) for (let x = 1; x <= 4; x++) for (let y = 1; y <= 5; y++) { const v = L.plume.at(y, x, t), w = t * 10000 + x * 100 + y + 0.25; if (t === 2 && x === 3 && y === 4 ? !Number.isNaN(v) : v !== w) order++; } }
        ok("loadPlume reads its output in the code's order: at(y, x, t) is the file's [t - 1, x - 1, y - 1] (the NaN where it was put)", order === 0, `${order} values out of place`);
        const f32 = make("t32", { shape: [3, 4, 5], dtype: "float32" }), o32 = path.join(TMP, "o32"), c32 = conv(["--shape", "3,4,5", f32, o32]);
        const L32 = c32.status === 0 ? RUN.loadPlume(o32, { shape: [3, 4, 5] }) : null;
        ok("a float32 test file is kept as float32", !!L32 && L32.header.dtype === "float32" && L32.header.rawBytes === 240 && L32.plume.data instanceof Float32Array && L32.plume.at(5, 4, 3) === Math.fround(30405.25));
        // the deposit's layout (19.8): /dataset2, rows before columns; 205 frames cross the converter's two joins of 100
        const d64 = make("d2", { shape: [3, 4, 5], name: "dataset2", rowsFirst: true, set: [[[1, 2, 3], "nan"]] }), od = path.join(TMP, "od"), cd = conv(["--shape", "3,4,5", d64, od]);
        const hd = cd.status === 0 ? JSON.parse(fs.readFileSync(path.join(od, "header.json"), "utf8")) : null, rawD = hd ? fs.readFileSync(path.join(od, "plume.raw")) : null;
        ok("the deposit's layout converts: /dataset2, stored (3, 5, 4), each frame swapped; the raw file is the code's layout's, byte for byte", !!hd && !!raw && hd.dataset === "/dataset2" && eq(hd.storedShape, [3, 5, 4])
            && hd.swapped === true && eq(hd.shape, [3, 4, 5]) && hd.testShape === true && hd.dtype === "float64" && rawD.equals(raw) && cd.stdout.includes("  /dataset2: dataset (3, 5, 4) float64")
            && !/10203\.25|20304\.25/.test(cd.stdout), hd ? "" : (cd.stdout + cd.stderr).slice(-300));
        const long = make("long", { shape: [205, 2, 3], name: "dataset2", rowsFirst: true, dtype: "float32" }), ol = path.join(TMP, "ol"), cl = conv(["--shape", "205,2,3", long, ol]);
        let off = -1;
        if (cl.status === 0) { const L = RUN.loadPlume(ol, { shape: [205, 2, 3] }); off = 0; for (let t = 1; t <= 205; t++) for (let x = 1; x <= 2; x++) for (let y = 1; y <= 3; y++) if (L.plume.at(y, x, t) !== Math.fround(t * 10000 + x * 100 + y + 0.25)) off++; }
        ok("205 frames of it, float32: at(y, x, t) is the file's [t - 1, y - 1, x - 1], in every frame", off === 0, off < 0 ? (cl.stdout + cl.stderr).slice(-300) : `${off} values out of place`);
        const stops = [
            ["the deposit's extents, by default", () => conv([d64, path.join(TMP, "s8")]), /STOP: \/dataset2 is \(3, 5, 4\), not \(3600, 406, 216\)/, "s8"],
            ["/dataset2 with its columns first", () => conv(["--shape", "3,4,5", make("cf", { shape: [3, 4, 5], name: "dataset2" }), path.join(TMP, "s9")]), /STOP: \/dataset2 is \(3, 4, 5\), not \(3, 5, 4\)/, "s9"],
            ["/dataset_1 with its rows first", () => conv(["--shape", "3,4,5", make("rf", { shape: [3, 4, 5], rowsFirst: true }), path.join(TMP, "s10")]), /STOP: \/dataset_1 is \(3, 5, 4\), not \(3, 4, 5\)/, "s10"],
            ["both datasets", () => conv(["--shape", "3,4,5", make("both", { shape: [3, 4, 5], also: "dataset2" }), path.join(TMP, "s11")]), /STOP: both \/dataset_1 and \/dataset2/, "s11"],
            ["an infinite value in /dataset2", () => conv(["--shape", "3,4,5", make("dinf", { shape: [3, 4, 5], name: "dataset2", rowsFirst: true, set: [[[0, 3, 4], "inf"]] }), path.join(TMP, "s12")]), /STOP: \/dataset2 holds 1 infinite values/, "s12"],
            ["the code's extents, by default", () => conv([f64, path.join(TMP, "s1")]), /STOP: \/dataset_1 is \(3, 4, 5\), not \(3600, 216, 406\)/, "s1"],
            ["another shape than asked", () => conv(["--shape", "3,4,6", f64, path.join(TMP, "s2")]), /STOP: \/dataset_1 is \(3, 4, 5\), not \(3, 4, 6\)/, "s2"],
            ["an int16 dataset", () => conv(["--shape", "3,4,5", make("ti", { shape: [3, 4, 5], dtype: "int16" }), path.join(TMP, "s3")]), /STOP: \/dataset_1 is int16/, "s3"],
            ["an infinite value", () => conv(["--shape", "3,4,5", make("tinf", { shape: [3, 4, 5], set: [[[2, 0, 1], "-inf"]] }), path.join(TMP, "s4")]), /STOP: \/dataset_1 holds 1 infinite values/, "s4"],
            ["neither dataset", () => conv(["--shape", "3,4,5", make("tname", { shape: [3, 4, 5], name: "dataset_2" }), path.join(TMP, "s5")]), /STOP: no dataset \/dataset_1 or \/dataset2/, "s5"],
            ["a directory not empty", () => conv(["--shape", "3,4,5", f64, o64]), /STOP: .* is not empty/, null],
            ["a bad --shape", () => conv(["--shape", "3,x,5", f64, path.join(TMP, "s7")]), /STOP: --shape takes T,X,Y/, "s7"],
            ["no arguments", () => conv([]), /STOP: usage/, null]];
        const missed = stops.filter(([, f, re, dir]) => { const r = f(); return !(r.status === 2 && re.test(r.stdout) && (dir === null || !fs.existsSync(path.join(TMP, dir, "plume.raw")))); });
        ok("it stops (exit 2, writing no raw file) on: either layout's extents missing, either dataset in the other's layout, both datasets or neither, another shape than asked, an int16 dataset, an infinite value in either, a directory not empty, a bad --shape, no arguments",
            missed.length === 0, missed.map(([k]) => k).join(", "));
    }
}

finish();
