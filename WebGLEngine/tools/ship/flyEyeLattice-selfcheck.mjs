// WebGLEngine/tools/ship/flyEyeLattice-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyEyeLattice-selfcheck.mjs
//
// THE GATE OF tools/ship/flyEyeLattice.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 11, committed at 124c7c0d8 before the command existed; the forecasts F1 to F9 are there).
//   1  THE OPTIONS       readOptions: the defaults, every option read, every refusal by name, the edges of each range, the spec, variantIds
//   2  THE EXPERIMENT    runExperiment on a SHORT flight (300 cm/s, 17 frames: structure, not science): its shape, RECEDE = the model run on the reversed frames, the paper's square beside it, a subset of variants,
//                        the series kept only when asked, a flight of the wrong length refused, an injected map used
//   3  THE FORECASTS     forecastRows at every boundary on hand-made results (F1 to F8, n/a, the real-map rows), formatReport, resultJson (a real map: scalars only)
//   4  ZHAO'S MAP        loadRealEye: a map outside the repository is taken, a map or an --out inside it is refused (through a symlink too), another commit, no columns, an unreadable file
//   5  THE COMMAND       through the command itself: the key source at 300 cm/s; --eyemap with a SYNTHETIC map (aggregates only: no `series`, none of the map's numbers in anything written or printed); the refusals; and
//                        through a STUB of the browser harness (uniform grey cubes, no browser): --source engine and both, the batches of 40 and what each is handed, each exit-3 path writing nothing
//   6  THE REAL RUN      the registered experiment (30 cm/s, 157 frames, both variants, both sources when the browser is here), PRINTED as forecasts F1 to F6 and F9, never asserted
//
// WHAT IS ASSERTED AND WHAT IS PRINTED. Asserted: structure, the arithmetic of the readings and the forecasts, that RECEDE is the reversed LOOM, that a real map writes aggregates only, the exit codes. PRINTED, never asserted,
// with a freshly computed HELD or MISSED on every run: F1 to F6 on the registered experiment, and F9. F7 and F8 need Zhao's map, which is outside the repository: they are graded by one run of the command with --eyemap, in a scratch
// directory outside it, and only their verdicts are reported.
//
// DISCIPLINE: the `----` lines carry the numbers. Until this gate was committed I read its PASS and FAIL rows only (`| grep -v '  ----  '`).
//
// ADDED AFTER THE READ (register 11.2): section 2 also gates crispFrames, blurFrames and squareAtContrast, and section 6 prints the controls (the paper's square at the ball's contrasts, the crisp ball, the crisp ball blurred) beside the forecasts.
//
// SABOTAGE LOG (2026-12-13; 162 mutants, then Z15-Z18 for the final insideOf of tools/ship/flyEyeLattice.mjs, one at a time in a scratch copy of the tree, two workers, each gate run stopped at its first red row, the module restored and its md5 checked after every one):
//   readOptions O1-O37 (--out not needed, the name pattern or length widened, a source or variant dropped, every range's bounds moved or made exclusive, whole-number and even-pano checks off, every default changed, the defaults not frozen,
//     both variants as one or in the other order, NaN accepted, each option read as its default, the spec taking a flag, STIMULI without the pass), loadRealEye Z1-Z14 (the map inside the repository allowed, the --out check off, both through
//     links off, the commit unchecked or inverted, two columns enough, one good column enough, a dir of two numbers, the eye's z flipped, the parent directory taken as inside, the root taken as outside, an unreadable map let through,
//     a missing columns list), loadUnits and keyValues U1 K1-K3, runExperiment X1-X15 (the frame counts unchecked, RECEDE not reversed or reversing the loom in place, the baseline at the registered speed or never read, the series never kept
//     or keyed the other way, every flight read with the loom's angles, handed-in maps ignored, the speed not given to the flights, the pass fed the loom's values, a unit dropped, only the first variant, the default speed, the loom read as
//     the recede), the controls C1-C20, forecastRows T1-T24 (each forecast on the wrong reading, every and some swapped, the comparison reversed, the real run graded as generic, verdicts inverted, a spike counted at 0), formatReport R1-R7,
//     resultJson J1-J11 (a real map writing the series, the strip keeping it, each field dropped), the engine path N1-N12 (batches of 20, the flights swapped or split the wrong way, the panorama as high as wide, the size not passed,
//     the batch's slice overlapping, device errors or a render that did not run let through, the cube not unpacked, the eye moved, the ground on, the first cube for every scene), the command L1-L18.
//   FIRST SWEEP: 130 red, 32 green, 0 crash. The 32: Z4 (an --out through a link), Z7-Z10 and Z14 (the map's columns: two enough, one good enough, a dir of two numbers, z flipped, no columns list), Z11 (the parent directory), U1 (the left
//     units), K1-K3 (the panorama's shape and samples), X5, X8, X9, X12, X14, X15 (readings, angles, maps, units and the default speed: on the 300 cm/s flights the model never responds, so a reading made wrongly was the same silent
//     reading made rightly), C6, C9, C10, C13, C15 (the blur's width, its second axis, its edge, its default and its reach), T21 (F6 with an engine run holding only one of the key's variants), J2 and J7 (the strip keeping the series,
//     the name), N3, N4 and N12 (the engine's flights split, the panorama's height, one cube for every scene: uniform grey cubes cannot say which scene's cube went where), L3, L15 (no trailing newline), L17, O22 (the defaults not frozen).
//     Each got a row in the sections marked ADDED AFTER THE FIRST SWEEP: the disc flight at 100 cm/s (the model responds: 20 spikes in the key's loom mosaic, 40 in the smooth, the recede 0) read by hand; a graded stub whose cube is a
//     texture moving with the ball's distance; the kernel's own standard deviation (2.217 against 2.227 pixels); an --out through a symlink; a map in the PARENT of the root. X12 survived once more: dropping the first of 57 units
//     changes nothing a flight shows (nor do the first ten), so it needed a row with the LAST 19 units, whose N_act peaks at 2 and at 1 with one fewer. Two of my first rows were wrong: the last frame of the 300 cm/s loom has the
//     eye INSIDE the ball (the row indexed it), and a zero-width blur divided by zero (the gate found it; the module now returns copies).
//   SECOND SWEEP (106 rows): 160 red, 2 green, 0 crash, the module's md5 unchanged. The two green are EQUIVALENT in what the command does, said plainly: L17 replaces geo.pass by a copy of itself (geo.loom.map((q, i) => geo.pass[i])), and
//     L3 keeps the series in memory for a real map, which the json's writer strips either way (J1 and J2 are the guards that bind, and are red). X6, X7 and X10 go red through the uncaught-exception row, not a named one: the gate's own
//     section-2 setup reads Xs.series and the 157-frame flights, which they break.
//   THE WIN32 PROBE (winPathLintCmd --probe --changed, after the sweeps): this gate was RED ONLY UNDER THE WIN32 SPELLING, 7 rows of section 4. The shim spells every path.relative with backslashes while path.sep stays "/", and the
//     module's insideOf read only ".." + path.sep, so a map OUTSIDE the repository looked inside it. On the rig path.sep is a backslash and the old code was right there; the shim is a candidate, not a verdict (its own header says so),
//     but the cost of reading either separator is nothing, so insideOf now does (and is exported, with path.relative as a parameter, so a row hands it both spellings: the INSIDEOF row). One corner given up, said in the module: on posix a file
//     INSIDE the repository whose name starts with "..\" reads as outside. Re-run: 107 rows, 0 red plain and 0 red under the shim; all 18 loadRealEye mutants (Z1-Z18, six of them new for the new code) red against the final module.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as L from "./flyEyeLattice.mjs";
import { parseArgs } from "./cliArgs.mjs";
import { webgpuSkipReason } from "./webgpuHarness.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import * as C from "../../brain/flyLatticeCalibration.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyEyeLattice.mjs");
// An exception outside any row (a section's setup, a call that throws) must not end the gate with a stack trace and no row named: it is a red row of its own.
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START;
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyEyeLattice-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyEyeLattice-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const rd = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const sameArr = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]);
const deepEq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// ============================================================================================================================================
sec("1. THE OPTIONS");
{
    const R = (o) => L.readOptions(o);
    const d = R({ "--out": "x" });
    ok("the defaults: the name lat, the answer key, both variants, 30 cm/s, size 64, panorama 512, no eye map", holds(() => d.ok && d.opts.out === "x" && d.opts.name === "lat" && d.opts.source === "key" && d.opts.variant === "both" && d.opts.speed === 30 && d.opts.size === 64 && d.opts.pano === 512 && d.opts.eyemap === null), JSON.stringify(d.opts || d));
    const all = R({ "--out": "o", "--name": "a.b-c_1", "--source": "engine", "--variant": "smooth", "--speed": "100", "--size": "32", "--pano": "256", "--eyemap": "/m.json" });
    ok("every option is read (a number arrives as a number)", holds(() => all.ok && all.opts.out === "o" && all.opts.name === "a.b-c_1" && all.opts.source === "engine" && all.opts.variant === "smooth" && all.opts.speed === 100 && all.opts.size === 32 && all.opts.pano === 256 && all.opts.eyemap === "/m.json"), JSON.stringify(all.opts || all));
    const bad = [[{}, /--out is needed/], [{ "--name": "a b" }, /--name a b/], [{ "--name": "x".repeat(61) }, /--name x{61} -- /], [{ "--source": "foo" }, /--source foo -- key, engine or both/], [{ "--variant": "foo" }, /--variant foo -- mosaic, smooth or both/],
        [{ "--speed": "2.9" }, /--speed 2.9 -- a number from 3 to 300/], [{ "--speed": "301" }, /--speed 301 -- a number from 3 to 300/], [{ "--speed": "x" }, /--speed x /],
        [{ "--size": "15" }, /--size 15 -- a whole number from 16 to 256/], [{ "--size": "257" }, /--size 257 /], [{ "--size": "64.5" }, /--size 64.5/],
        [{ "--pano": "127" }, /--pano 127 -- a whole number from 128 to 1024/], [{ "--pano": "1025" }, /--pano 1025 /], [{ "--pano": "129" }, /--pano 129 -- an even number/], [{ "--pano": "300.5" }, /--pano 300.5/]];
    for (const [o, re] of bad) { const r = R(Object.keys(o).length === 0 || o["--out"] ? o : { "--out": "x", ...o }); ok(`${JSON.stringify(o).slice(0, 60)} is refused by name`, holds(() => !r.ok && re.test(r.message)), (r.message || "accepted").slice(0, 100)); }
    const edge = [[{ "--speed": "3" }, "speed 3"], [{ "--speed": "300" }, "speed 300"], [{ "--size": "16" }, "size 16"], [{ "--size": "256" }, "size 256"], [{ "--pano": "128" }, "pano 128"], [{ "--pano": "1024" }, "pano 1024"], [{ "--name": "x".repeat(60) }, "a name of 60"], [{ "--source": "both" }, "source both"], [{ "--variant": "mosaic" }, "variant mosaic"]];
    for (const [o, what] of edge) { const r = R({ "--out": "x", ...o }); ok(`the edge of the range is accepted: ${what}`, holds(() => r.ok), r.message || ""); }
    ok("the spec names exactly these eight options, takes no flag, and a typo is refused with the nearest named", holds(() => { const k = Object.keys(L.LATTICE_SPEC.values).sort().join(" "), p = parseArgs(["--varient", "both"], L.LATTICE_SPEC); return k === "--eyemap --name --out --pano --size --source --speed --variant" && L.LATTICE_SPEC.flags.length === 0 && /did you mean --variant/.test(p.errors.join("|")); }));
    ok("variantIds: both is mosaic then smooth; the others are themselves", holds(() => sameArr(L.variantIds("both"), ["mosaic", "smooth"]) && sameArr(L.variantIds("mosaic"), ["mosaic"]) && sameArr(L.variantIds("smooth"), ["smooth"]) && sameArr(L.STIMULI, ["loom", "recede", "pass"])));
    // ADDED AFTER THE FIRST SWEEP (O22 survived: nothing asked whether the defaults are frozen)
    ok("the defaults, the stimuli and the option spec are frozen (a caller cannot change what the command defaults to)", holds(() => Object.isFrozen(L.LATTICE_DEFAULTS) && Object.isFrozen(L.STIMULI) && Object.isFrozen(L.LATTICE_SPEC)));
}

// ============================================================================================================================================
sec("2. THE EXPERIMENT (a short flight: structure, not science)");
const eye = F.makeEye(), units = L.loadUnits("R");
const SKY = V.lumaOf(...V.FIELD.sky.map((x) => x / 255));
const SPEED = 300, geo = { loom: B.stimulus("loom", { speed: SPEED }), pass: B.stimulus("pass", { speed: SPEED }) };
const vals = { loom: L.keyValues(eye, geo.loom, { pano: 128 }), pass: L.keyValues(eye, geo.pass, { pano: 128 }) };
const mapsM = B.makeFrameMap(eye, "mosaic"), mapsS = B.makeFrameMap(eye, "smooth");
const X = L.runExperiment({ eye, units, values: vals, variants: ["mosaic", "smooth"], speed: SPEED, keepSeries: true, maps: { mosaic: mapsM, smooth: mapsS } });
{
    ok("the right-side units are the model's own lattice units (57 of them, read from the male-cns file)", holds(() => units.length === 57 && units.every((u) => Number.isFinite(u.x) && Number.isFinite(u.y))));
    ok("keyValues: one array of 757 cell values per frame, 17 frames a flight at 300 cm/s, each value a luminance between the shaded ball's (0.084, its ambient quarter) and the sky's (0.6845)", holds(() => vals.loom.length === 17 && vals.pass.length === 17 && vals.loom.every((v) => v.length === 757 && Math.min(...v) >= 0.08 && Math.max(...v) <= SKY + 1e-9)));
    ok("the result's shape: both variants, each with loom, recede and pass readings (spikes, first time and frame and angle, N_act's peak and frame, frames), and the baseline", holds(() => deepEq(Object.keys(X.variants), ["mosaic", "smooth"]) && ["mosaic", "smooth"].every((k) => deepEq(Object.keys(X.variants[k]), ["loom", "recede", "pass"]) && ["loom", "recede", "pass"].every((s) => deepEq(Object.keys(X.variants[k][s]), ["spikes", "firstT", "firstFrame", "firstTheta", "nActMax", "nActMaxFrame", "frames"]) && X.variants[k][s].frames === 17)) && X.baseline.frames > 0));
    const rev = (kind, map) => { const fr = [...vals.loom].reverse().map((v) => B.eyeFrame(map, v)), run = M.runLattice(fr, units); return B.readRun(run, B.stimulus("recede", { speed: SPEED }).map((r) => r.theta)); };
    ok("RECEDE is the model run on the LOOM's frames in reverse order (the reading equals one made here by hand, both variants)", holds(() => deepEq(X.variants.mosaic.recede, rev("mosaic", mapsM)) && deepEq(X.variants.smooth.recede, rev("smooth", mapsS))));
    const dir = (kind, map, stim) => { const fr = vals[stim].map((v) => B.eyeFrame(map, v)), run = M.runLattice(fr, units); return B.readRun(run, geo[stim].map((r) => r.theta)); };
    ok("LOOM and PASS are the model run on their own frames (equal to a reading made here by hand, both variants)", holds(() => ["loom", "pass"].every((s) => deepEq(X.variants.mosaic[s], dir("mosaic", mapsM, s)) && deepEq(X.variants.smooth[s], dir("smooth", mapsS, s)))));
    const sq = M.loomingSquare({ rv: 1.5 / SPEED });
    ok("the baseline is the paper's square at the same r/v (1.5 cm over 300 cm/s = 5 ms) through the same units: the reading equals one made here by hand, and the frames' count is the square's", holds(() => deepEq(X.baseline, B.readRun(M.runLattice(sq.frames, units), sq.theta)) && X.baseline.frames === sq.frames.length));
    const geo150 = { loom: B.stimulus("loom", { speed: 150 }), pass: B.stimulus("pass", { speed: 150 }) }, vals150 = { loom: L.keyValues(eye, geo150.loom, { pano: 128 }), pass: L.keyValues(eye, geo150.pass, { pano: 128 }) };
    const X2 = L.runExperiment({ eye, units, values: vals150, variants: ["smooth"], speed: 150 });
    ok("a subset of variants runs only those (smooth alone has no mosaic), the series are not kept unless asked, and the speed sets the baseline's r/v (150 cm/s is 10 ms: a different square)", holds(() => deepEq(Object.keys(X2.variants), ["smooth"]) && deepEq(Object.keys(X2.series), []) && X2.baseline.frames === M.loomingSquare({ rv: 0.01 }).frames.length && X2.baseline.frames !== X.baseline.frames));
    // The series row needs a flight the model RESPONDS to (the short key flights are too brief to say whether it does): a crisp dark disc in the EYE'S OWN space, on the loom's and the pass's geometry, made here from the cells' directions.
    const disc = (rows) => rows.map((r) => { const c = F.dirOf(r.az, r.el), out = new Float64Array(eye.n); for (let k = 0; k < eye.n; k++) out[k] = F.angleDeg([eye.dirs[3 * k], eye.dirs[3 * k + 1], eye.dirs[3 * k + 2]], c) <= r.theta / 2 ? 0.1 : 0.684; return out; });
    const geo100 = { loom: B.stimulus("loom", { speed: 100 }), pass: B.stimulus("pass", { speed: 100 }) }, synth = { loom: disc(geo100.loom), pass: disc(geo100.pass) };
    const Xs = L.runExperiment({ eye, units, values: synth, variants: ["mosaic", "smooth"], speed: 100, keepSeries: true, maps: { mosaic: mapsM, smooth: mapsS } });
    const handN = (kind, map, stim) => { const v = stim === "recede" ? [...synth.loom].reverse() : synth[stim]; return Array.from(M.runLattice(v.map((x) => B.eyeFrame(map, x)), units).nAct); };
    ok("the series, when asked for, are N_act frame by frame for each variant and flight (six, one per frame), each equal to a run made here by hand on that flight's frames; on a crisp disc growing in the eye's own space the model is active in the loom, so the loom's series is not the recede's and not all zeros", holds(() => deepEq(Object.keys(Xs.series).sort(), ["mosaic-loom", "mosaic-pass", "mosaic-recede", "smooth-loom", "smooth-pass", "smooth-recede"]) && Object.values(Xs.series).every((q) => q.length === geo100.loom.length) && ["mosaic", "smooth"].every((k) => ["loom", "recede", "pass"].every((st) => deepEq(Array.from(Xs.series[`${k}-${st}`]), handN(k, k === "mosaic" ? mapsM : mapsS, st)))) && Xs.series["smooth-loom"].some((q) => q > 0) && !deepEq(Xs.series["smooth-loom"], Xs.series["smooth-recede"])), `loom peak ${Math.max(...Xs.series["smooth-loom"])}, mosaic ${Math.max(...Xs.series["mosaic-loom"])}`);
    // ADDED AFTER THE READ (register 11.2): the controls that say what made F5 miss. crispFrames: the answer key's luminance along each pixel's own direction (no eye); squareAtContrast: the paper's square at another contrast.
    const cf = L.crispFrames([geo.loom[0], geo.loom[8], geo.loom[14]]), sPx = (2 * Math.tan(59 * Math.PI / 180)) / 200;
    const darkRun = (f) => { let a = 0; for (let x = 0; x < 200; x++) if (f.data[75 * 200 + x] < SKY - 1e-6) a++; return a; };
    ok("crispFrames: one 200 x 150 frame per row; the sky (0.6845) at the corners, the ball (0.084 to 0.336) in the middle, and the ball's width across the middle rows is the planar projection of its cone, 2 tan(asin(r / d)) / (2 tan 59 / 200) pixels, to 2 pixels (frames 0, 8 and 14: the last frame of the 300 speed flight, 16, has the eye INSIDE the ball and is not a picture of anything)", holds(() => cf.length === 3 && cf.every((f) => f.w === 200 && f.h === 150 && f.data instanceof Float32Array && Math.abs(f.data[0] - SKY) < 1e-6 && Math.abs(f.data[29999] - SKY) < 1e-6) && cf[2].data[75 * 200 + 99] >= 0.08 && cf[2].data[75 * 200 + 99] <= 0.34 && [[0, geo.loom[0]], [1, geo.loom[8]], [2, geo.loom[14]]].every(([k, r]) => Math.abs(darkRun(cf[k]) - (2 * Math.tan(Math.asin(1.5 / r.dist))) / sPx) <= 2)), `${darkRun(cf[0])} ${darkRun(cf[1])} ${darkRun(cf[2])} px`);
    ok("crispFrames is a fresh flight each call: frame k of two calls are equal and the frames differ along the flight (a growing ball)", holds(() => sameArr(L.crispFrames([geo.loom[8]])[0].data, cf[1].data) && !sameArr(cf[0].data, cf[2].data) && darkRun(cf[0]) < darkRun(cf[1]) && darkRun(cf[1]) < darkRun(cf[2])));
    const sc300 = L.squareAtContrast({ rv: 0.005, fg: 0.2, bg: SKY }), sq0 = M.loomingSquare({ rv: 0.005 });
    ok("squareAtContrast: the paper's square's frames with 0 mapped to fg and 0.5 to bg exactly (the minimum 0.2 and the background the sky's), the same frames' count and angles, grey values in between mapped linearly", holds(() => sc300.frames.length === sq0.frames.length && deepEq(sc300.theta, sq0.theta) && Math.min(...sc300.frames[sc300.frames.length - 1].data) === Math.fround(0.2) && Math.abs(sc300.frames[0].data[0] - SKY) < 1e-6 && sq0.frames.every((f, i) => f.data.every((v, k) => Math.abs(sc300.frames[i].data[k] - (0.2 + (v / 0.5) * (SKY - 0.2))) < 1e-6))));
    // blurFrames: the crisp frames through a Gaussian of the eye's acceptance width (the control that separates the eye's BLUR from its CELLS)
    const bl = (v) => { const d = new Float32Array(30000).fill(0); d[75 * 200 + 100] = v; return d; }, flat = { w: 200, h: 150, data: new Float32Array(30000).fill(0.37) }, imp = L.blurFrames([{ w: 200, h: 150, data: bl(1) }])[0], flatOut = L.blurFrames([flat])[0];
    const rowI = (x) => imp.data[75 * 200 + x], pxDeg = Math.atan((2 * Math.tan(59 * Math.PI / 180)) / 200) * 180 / Math.PI;
    let halfW = 0; for (let x = 100; x < 140; x++) if (rowI(x) >= rowI(100) / 2) halfW = x - 100;
    ok("blurFrames: a flat field stays flat (to 1e-6, the clamped edges included), a single bright pixel keeps its SUM (1, to 1e-4) and spreads to a half-height width of 5 degrees: its half-maximum falls within one pixel of 2.5 degrees from its centre", holds(() => flatOut.data.every((v) => Math.abs(v - 0.37) < 1e-6) && Math.abs(imp.data.reduce((a, b) => a + b, 0) - 1) < 1e-4 && Math.abs(Math.atan(Math.tan(0) + (halfW + 0.5) * (2 * Math.tan(59 * Math.PI / 180) / 200)) * 180 / Math.PI - 2.5) < pxDeg), `half-height ${halfW} px`);
    ok("blurFrames is symmetric (left and right of the impulse equal to 1e-6), makes a fresh array per frame and never alters its input; a width of 0 degrees changes nothing", holds(() => { const a = bl(1), b = a.slice(); const o = L.blurFrames([{ w: 200, h: 150, data: a }], 5)[0]; return a.every((v, i) => v === b[i]) && Math.abs(o.data[75 * 200 + 96] - o.data[75 * 200 + 104]) < 1e-6 && Math.abs(o.data[74 * 200 + 100] - o.data[76 * 200 + 100]) < 1e-6 && o.data !== a; }) && L.blurFrames([{ w: 200, h: 150, data: bl(1) }], 0)[0].data.every((v, i) => Math.abs(v - bl(1)[i]) < 1e-6));
    let e1 = false, e2 = false;
    try { L.runExperiment({ eye, units, values: { loom: vals.loom.slice(1), pass: vals.pass }, variants: ["mosaic"], speed: SPEED }); } catch (e) { e1 = /16 loom and 17 pass frames, the flights have 17 and 17/.test(e.message); }
    try { L.runExperiment({ eye, units, values: { loom: vals.loom, pass: vals.pass.slice(2) }, variants: ["mosaic"], speed: SPEED }); } catch (e) { e2 = /17 loom and 15 pass frames/.test(e.message); }
    ok("values for a flight of the wrong length are refused by name, with both counts (loom and pass)", e1 && e2);
    const far = F.latticeFromDirections([F.dirOf(60, 0), F.dirOf(63, 0), F.dirOf(60, 3)]), farM = B.makeFrameMap(far, "mosaic"), Xf = L.runExperiment({ eye, units, values: vals, variants: ["mosaic"], speed: SPEED, maps: { mosaic: farM } });
    ok("a map handed in is the one used: the reading equals one made here by hand with the three-cell map's frames, and that map is not the generic eye's", holds(() => !sameArr(farM.idx, mapsM.idx) && deepEq(Xf.variants.mosaic.loom, (() => { const fr = vals.loom.map((v) => B.eyeFrame(farM, v)); return B.readRun(M.runLattice(fr, units), geo.loom.map((r) => r.theta)); })())));
    const X3 = L.runExperiment({ eye, units, values: vals, variants: ["mosaic"], speed: SPEED });
    ok("with no maps handed in they are made from the eye (the same reading as with the generic eye's maps handed in)", holds(() => deepEq(X3.variants.mosaic, X.variants.mosaic)));
    // ADDED AFTER THE FIRST SWEEP (X5, X8, X9, X12, X14, X15, K1 to K3, U1, C6, C9, C10, C13, C15 survived: the 300 cm/s flights are too short for the model to respond, so a reading made wrongly was the same silent reading made rightly)
    const P0g = V.makePose(), hand = (map, stim, vv, geoX) => B.readRun(M.runLattice((stim === "recede" ? [...vv.loom].reverse() : vv[stim]).map((x) => B.eyeFrame(map, x)), units), geoX[stim].map((q) => q.theta));
    const geoR = { ...geo100, recede: B.stimulus("recede", { speed: 100 }) }, sq100 = M.loomingSquare({ rv: 1.5 / 100 });
    const handAll = ["mosaic", "smooth"].every((kind) => ["loom", "recede", "pass"].every((st) => deepEq(Xs.variants[kind][st], hand(kind === "mosaic" ? mapsM : mapsS, st, synth, geoR)))) && deepEq(Xs.baseline, B.readRun(M.runLattice(sq100.frames, units), sq100.theta));
    ok("on a flight the model RESPONDS to (the crisp disc, 100 cm/s) every reading of runExperiment equals one made here by hand, both variants and all three flights, and the paper's square's too; the loom fires, the recede is silent, and the baseline fires (so a reading made on the wrong frames, the wrong angles or the wrong units could not be the same)", holds(() => handAll && Xs.variants.mosaic.loom.spikes > 0 && Xs.variants.smooth.loom.spikes > 0 && Xs.variants.mosaic.recede.spikes === 0 && Xs.variants.smooth.recede.spikes === 0 && Xs.baseline.spikes > 0 && Xs.baseline.firstTheta !== null), `loom ${Xs.variants.mosaic.loom.spikes} / ${Xs.variants.smooth.loom.spikes} spikes, recede ${Xs.variants.mosaic.recede.spikes}, baseline ${Xs.baseline.spikes} spikes, first at ${Xs.baseline.firstTheta}`);
    const Xp = L.runExperiment({ eye, units, values: { loom: synth.loom, pass: synth.loom }, variants: ["smooth"], speed: 100 });
    ok("each flight is read with ITS OWN angles: the loom's disc handed in as the pass fires, and its first spike's angle is the pass's constant 30 degrees, not the loom's growing one", holds(() => Xp.variants.smooth.pass.spikes > 0 && Math.abs(Xp.variants.smooth.pass.firstTheta - 30) < 1e-9 && Xp.variants.smooth.loom.firstTheta !== Xp.variants.smooth.pass.firstTheta), `pass first at ${Xp.variants.smooth.pass.firstTheta}, loom first at ${Xp.variants.smooth.loom.firstTheta}`);
    const Xmap = L.runExperiment({ eye, units, values: synth, variants: ["mosaic"], speed: 100, maps: { mosaic: mapsS } });
    ok("a map handed in is the one used, on a flight that responds: the smooth map handed in under the name mosaic gives the smooth's own reading by hand, and not the mosaic map's", holds(() => deepEq(Xmap.variants.mosaic.loom, hand(mapsS, "loom", synth, geoR)) && deepEq(Xmap.variants.mosaic.pass, hand(mapsS, "pass", synth, geoR)) && !deepEq(Xmap.variants.mosaic.loom, hand(mapsM, "loom", synth, geoR))));
    // X12 (one unit dropped) survived the first re-sweep too: dropping unit 0 of 57 changes nothing the disc flight shows (the first 10 units can all go). With the LAST 19 units the reading does depend on every unit: N_act peaks at 2, and at 1 with one fewer.
    const u19 = units.slice(38), Xu = L.runExperiment({ eye, units: u19, values: synth, variants: ["smooth"], speed: 100 }), handU = (uu) => B.readRun(M.runLattice(synth.loom.map((x) => B.eyeFrame(mapsS, x)), uu), geoR.loom.map((q) => q.theta));
    ok("the units handed in are ALL the units the model gets: with 19 units (the last 19 of the 57) the reading equals one made by hand with those 19, its N_act peaks at 2, and with one fewer unit the same flight peaks at 1 (so a dropped unit would show)", holds(() => deepEq(Xu.variants.smooth.loom, handU(u19)) && Xu.variants.smooth.loom.nActMax === 2 && handU(u19.slice(1)).nActMax === 1), `peak ${Xu.variants.smooth.loom.nActMax}, with one fewer ${handU(u19.slice(1)).nActMax}`);
    let eDef = ""; try { L.runExperiment({ eye, units, values: vals, variants: ["mosaic"] }); } catch (e) { eDef = e.message; }
    ok("with no speed given the flights are the registered 30 cm/s ones (157 frames): 17 frames of values are refused naming 157 and 157", /17 loom and 17 pass frames, the flights have 157 and 157/.test(eDef), eDef.slice(0, 100));
    const kvDirect = V.keyEyeView(B.sceneOf(P0g, geo.loom[3]), P0g, eye, { width: 128, height: 64, ss: 2 }).values, kvNo = V.keyEyeView(B.sceneOf(P0g, geo.loom[3]), P0g, eye, { width: 128, height: 128, ss: 2 }).values, kvSs1 = V.keyEyeView(B.sceneOf(P0g, geo.loom[3]), P0g, eye, { width: 128, height: 64, ss: 1 }).values, kvHalf = V.keyEyeView(B.sceneOf(P0g, geo.loom[3]), P0g, eye, { width: 64, height: 64, ss: 2 }).values;
    ok("keyValues is the answer key's eye view of the scene at a panorama of `pano` x `pano / 2` with 2 x 2 samples (equal, value for value, to the direct call), and not the same at another height, width or sample count (so the three are told apart)", holds(() => sameArr(vals.loom[3], kvDirect) && !sameArr(kvDirect, kvNo) && !sameArr(kvDirect, kvSs1) && !sameArr(kvDirect, kvHalf)));
    ok("loadUnits() with no side is the right side's 57 units, the same as loadUnits(\"R\") (and not the left side's)", holds(() => L.loadUnits().length === 57 && deepEq(L.loadUnits(), L.loadUnits("R")) && !deepEq(L.loadUnits("L"), L.loadUnits("R"))));
    // blurFrames, harder: the kernel's own width, its isotropy, its reach, its edge and its default
    const colI = (k) => imp.data[(75 + k) * 200 + 100];
    let m0 = 0, m2 = 0; for (let k = -12; k <= 12; k++) { const v = imp.data[75 * 200 + 100 + k]; m0 += v; m2 += k * k * v; }
    const sigPx = 5 / 2.354820045 / pxDeg;
    ok("blurFrames: the kernel's own width is the eye's: the standard deviation of one row of the impulse response is 5 / 2.3548 degrees over the centre's pixel pitch (2.23 pixels) to 0.03 pixel", holds(() => Math.abs(Math.sqrt(m2 / m0) - sigPx) < 0.03), `${Math.sqrt(m2 / m0).toFixed(3)} against ${sigPx.toFixed(3)} pixels`);
    ok("blurFrames is isotropic (a column of the impulse response is the row of it, to 1e-7), reaches 3 sigma (7 pixels) and not beyond (the 8th is exactly 0), and its default width is 5 degrees", holds(() => [1, 2, 3, 4, 5, 6, 7].every((k) => Math.abs(colI(k) - rowI(100 + k)) < 1e-7 && rowI(100 + k) > 0) && rowI(108) === 0 && colI(8) === 0 && sameArr(L.blurFrames([{ w: 200, h: 150, data: bl(1) }])[0].data, imp.data)));
    const edgeF = new Float32Array(30000); edgeF[75 * 200 + 199] = 1; const edgeO = L.blurFrames([{ w: 200, h: 150, data: edgeF }])[0];
    ok("blurFrames clamps at the edge, it does not wrap: a bright pixel on the right edge puts nothing on the left edge (column 0 is exactly 0) and leaves the right edge's own pixel bright", holds(() => edgeO.data[75 * 200] === 0 && edgeO.data[75 * 200 + 199] > 0.1));
}

// ============================================================================================================================================
sec("3. THE FORECASTS (hand-made results)");
const rd0 = (o = {}) => ({ spikes: 0, firstT: null, firstFrame: null, firstTheta: null, nActMax: 0, nActMaxFrame: 0, frames: 157, ...o });
const fire = (theta, spikes = 5) => rd0({ spikes, firstT: 1, firstFrame: 100, firstTheta: theta, nActMax: 3 });
const vr = (loom = rd0(), recede = rd0(), pass = rd0()) => ({ loom, recede, pass });
const mkRes = ({ mosaic, smooth, baseline = fire(60) } = {}) => ({ variants: { ...(mosaic ? { mosaic } : {}), ...(smooth ? { smooth } : {}) }, baseline, series: {} });
const row = (r, id) => L.forecastRows(r).find((x) => x.id === id);
const G = (key, engine = null, eyeKind = "generic") => ({ eyeKind, speed: 30, units: 57, key, engine });
{
    ok("F1 holds when the mosaic LOOM has one spike, misses with none (and is n/a with the mosaic not run); F2 is the same for the smooth", holds(() => row(G(mkRes({ mosaic: vr(fire(70, 1)) })), "F1").held === true && row(G(mkRes({ mosaic: vr(rd0()) })), "F1").held === false && row(G(mkRes({ smooth: vr(rd0()) })), "F1").held === null && row(G(mkRes({ smooth: vr(fire(70, 1)) })), "F2").held === true && row(G(mkRes({ smooth: vr(rd0()) })), "F2").held === false && row(G(mkRes({ mosaic: vr(fire(70)) })), "F2").held === null));
    ok("F3 holds when RECEDE is silent in every variant run, misses when ANY has a spike (one in the smooth alone; one in the mosaic alone); F4 is the same for PASS", holds(() => row(G(mkRes({ mosaic: vr(), smooth: vr() })), "F3").held === true && row(G(mkRes({ mosaic: vr(), smooth: vr(rd0(), fire(50, 1)) })), "F3").held === false && row(G(mkRes({ mosaic: vr(rd0(), fire(50, 1)), smooth: vr() })), "F3").held === false && row(G(mkRes({ mosaic: vr(), smooth: vr() })), "F4").held === true && row(G(mkRes({ mosaic: vr(), smooth: vr(rd0(), rd0(), fire(50, 1)) })), "F4").held === false && row(G(mkRes({ mosaic: vr(rd0(), rd0(), fire(50, 1)), smooth: vr() })), "F4").held === false && row(G(mkRes({ mosaic: vr(rd0(), fire(50, 1)), smooth: vr() })), "F4").held === true));
    ok("F5 holds when every LOOM that fires has a first spike's angle LARGER than the paper's square's (60: 60.1 holds, 60 misses, one variant above and one below misses), is n/a when none fires and when the square did not fire", holds(() => row(G(mkRes({ mosaic: vr(fire(60.1)), smooth: vr(fire(75)) })), "F5").held === true && row(G(mkRes({ mosaic: vr(fire(60)) })), "F5").held === false && row(G(mkRes({ mosaic: vr(fire(61)), smooth: vr(fire(59)) })), "F5").held === false && row(G(mkRes({ mosaic: vr(rd0()), smooth: vr(fire(61)) })), "F5").held === true && row(G(mkRes({ mosaic: vr(), smooth: vr() })), "F5").held === null && row(G(mkRes({ mosaic: vr(fire(70)), baseline: rd0() })), "F5").held === null));
    const eng = (loomM, loomS) => mkRes({ mosaic: vr(loomM), smooth: vr(loomS) });
    ok("F6 holds when the engine's render gives the same verdict (fires or silent) as the answer key for every variant and flight (different spike COUNTS are the same verdict), misses naming the variant and flight that differ, and is n/a without --source both", holds(() => { const key = eng(fire(60), rd0()); return row(G(key, eng(fire(80, 2), rd0())), "F6").held === true && row(G(key, eng(fire(60), fire(70))), "F6").held === false && /smooth loom/.test(row(G(key, eng(fire(60), fire(70))), "F6").text) && /mosaic loom/.test(row(G(key, eng(rd0(), rd0())), "F6").text) && row(G(key), "F6").held === null && /needs --source both/.test(row(G(key), "F6").text); }));
    ok("F6 also catches a difference in RECEDE or PASS (a spike in the engine's PASS alone), and reads only the variants the engine run has", holds(() => { const key = mkRes({ mosaic: vr(), smooth: vr() }), e = mkRes({ mosaic: vr(rd0(), rd0(), fire(50, 1)), smooth: vr() }); return row(G(key, e), "F6").held === false && /mosaic pass/.test(row(G(key, e), "F6").text) && row(G(mkRes({ mosaic: vr() }), mkRes({ mosaic: vr() })), "F6").held === true; }));
    const realR = (m) => G(mkRes({ mosaic: m }), null, "real");
    ok("a real-map run grades F7 (the mosaic LOOM spikes) and F8 (RECEDE and PASS both silent in the mosaic: either one spiking misses) and no other; a generic run grades F1 to F6 and not F7 or F8", holds(() => row(realR(vr(fire(60))), "F7").held === true && row(realR(vr()), "F7").held === false && row(realR(vr()), "F8").held === true && row(realR(vr(rd0(), fire(50, 1))), "F8").held === false && row(realR(vr(rd0(), rd0(), fire(50, 1))), "F8").held === false && ["F1", "F2", "F3", "F4", "F5", "F6"].every((id) => row(realR(vr()), id).held === null) && row(G(mkRes({ mosaic: vr(), smooth: vr() })), "F7").held === null && row(G(mkRes({ mosaic: vr(), smooth: vr() })), "F8").held === null && row(realR(vr()), "F7").text.startsWith("real map") && L.forecastRows(realR(vr())).length === 8));
    ok("a real-map run with the mosaic not run: F7 and F8 are n/a", holds(() => row(G(mkRes({ smooth: vr(fire(60)) }), null, "real"), "F7").held === null && row(G(mkRes({ smooth: vr(fire(60)) }), null, "real"), "F8").held === null));
    ok("verdictOf: HELD, MISSED, n/a", L.verdictOf({ held: true }) === "HELD" && L.verdictOf({ held: false }) === "MISSED" && L.verdictOf({ held: null }) === "n/a");
    const full = G(mkRes({ mosaic: vr(fire(70, 3), rd0(), rd0()), smooth: vr(fire(72, 9), rd0(), rd0()), baseline: fire(58.7, 50) }), mkRes({ mosaic: vr(fire(71), rd0(), rd0()), smooth: vr(fire(73), rd0(), rd0()) }));
    const T = L.formatReport(full).join("\n"), Lr = L.formatReport(full);
    ok("formatReport: the eye, the speed's r/v (30 cm/s is 50 ms), the units, the sources; the baseline's spikes and angle; a line per variant and flight for each source; then the forecasts, each with a verdict", holds(() => /the generic eye; ball r\/v 50 ms \(30 cm\/s\); 57 right-side LPLC2 units; source answer key and engine render/.test(Lr[0]) && /the paper's square at the same r\/v, through the same units: 50 spikes, first at 58.7 degrees, N_act peak 3/.test(Lr[1]) && Lr.filter((l) => / key (mosaic|smooth) (loom|recede|pass):/.test(l)).length === 6 && Lr.filter((l) => / engine (mosaic|smooth) (loom|recede|pass):/.test(l)).length === 6 && Lr.filter((l) => /forecast F\d: (HELD|MISSED|n\/a) -- /.test(l)).length === 8));
    ok("formatReport: a line says its flight's own numbers (key mosaic loom: 3 spikes, ball 70.0 degrees; key smooth loom: 9 spikes, 72.0; the engine's: 71.0 and 73.0), and a flight without a spike says none", holds(() => /key mosaic loom: 3 spikes, first at 1\.00 s \(ball 70\.0 degrees\), N_act peak 3 at frame 0 of 157/.test(T) && /key smooth loom: 9 spikes, first at 1\.00 s \(ball 72\.0 degrees\)/.test(T) && /engine mosaic loom: 5 spikes, first at 1\.00 s \(ball 71\.0 degrees\)/.test(T) && /engine smooth loom: 5 spikes, first at 1\.00 s \(ball 73\.0 degrees\)/.test(T) && /key mosaic recede: 0 spikes, first at none \(ball none degrees\)/.test(T)));
    ok("formatReport: a real-map run says aggregates only and names no cell, and a run with the key alone says so in its source", holds(() => /a map handed in from outside the repository \(aggregates only below\)/.test(L.formatReport(G(mkRes({ mosaic: vr() }), null, "real"))[0]) && /source answer key$/.test(L.formatReport(G(mkRes({ mosaic: vr() })))[0])));
    const jg = L.resultJson(full, { name: "t", source: "both" }), jr = L.resultJson(G(mkRes({ mosaic: vr(fire(60)) }), null, "real"), { name: "t", source: "key" });
    ok("resultJson: a generic run carries the series (key and engine); a REAL-MAP run carries no `series` key at all and says aggregates only; both carry the forecasts' verdicts and the readings", holds(() => ("series" in jg) && jg.eye === "generic" && jg.source === "both" && jg.forecasts.length === 8 && jg.forecasts.every((f) => /^(HELD|MISSED|n\/a)$/.test(f.verdict)) && jg.key.variants.mosaic.loom.spikes === 3 && jg.engine.variants.smooth.loom.firstTheta === 73 && !("series" in jr) && jr.eye === "real map (aggregates only)" && jr.engine === null && jr.forecasts.length === 8));
    // ADDED AFTER THE FIRST SWEEP (J2, J7, T21 survived)
    ok("resultJson: a real-map run has the word `series` NOWHERE in its json (not in the key's or the engine's readings either), the name and the speed and the unit count are the run's", holds(() => !JSON.stringify(jr).includes("series") && jg.name === "t" && jr.name === "t" && jg.speed === 30 && jg.units === 57 && JSON.stringify(jg.key).includes("series") === false));
    ok("F6 with the engine's run having only ONE of the key's two variants reads the one it has (no throw): held when they agree on it, missed when they differ on it", holds(() => { const key = mkRes({ mosaic: vr(fire(60), rd0(), rd0()), smooth: vr(fire(60), rd0(), rd0()) }); return row(G(key, mkRes({ mosaic: vr(fire(61), rd0(), rd0()) })), "F6").held === true && row(G(key, mkRes({ mosaic: vr(rd0(), rd0(), rd0()) })), "F6").held === false; }));
}

// ============================================================================================================================================
sec("4. ZHAO'S MAP STAYS OUTSIDE (loadRealEye, with a SYNTHETIC map)");
const root = path.join(tmp, "repo"), outside = path.join(tmp, "outside"); fs.mkdirSync(path.join(root, "sub"), { recursive: true }); fs.mkdirSync(outside, { recursive: true });
const synth = (commit = C.CAL.eyemapCommit, extra = {}) => JSON.stringify({ schema: 1, commit, columns: Array.from({ length: 60 }, (_, k) => ({ mi1: k, dir: F.dirOf(40 + (k % 10) * 4.1, -20 + Math.floor(k / 10) * 7.3) })), ...extra });
const mapOut = path.join(outside, "map.json"), mapIn = path.join(root, "sub", "map.json");
fs.writeFileSync(mapOut, synth()); fs.writeFileSync(mapIn, synth());
{
    const good = L.loadRealEye({ eyemapPath: mapOut, outDir: path.join(outside, "res"), root });
    ok("a map outside the repository with the commit Part 46 names is taken: an eye of its 60 columns, not the generic one, its axis the mean direction", holds(() => good.ok && good.eye.n === 60 && good.eye.generic === false && good.eye.dirs.length === 180 && F.azelOf(Array.from(good.eye.axis)).az > 30 && F.azelOf(Array.from(good.eye.axis)).az < 80));
    const inMap = L.loadRealEye({ eyemapPath: mapIn, outDir: path.join(outside, "res"), root }), inOut = L.loadRealEye({ eyemapPath: mapOut, outDir: path.join(root, "res"), root }), inOutDeep = L.loadRealEye({ eyemapPath: mapOut, outDir: path.join(root, "a", "b", "c"), root }), rootItself = L.loadRealEye({ eyemapPath: mapOut, outDir: root, root });
    ok("a map INSIDE the repository is refused by name, and nothing is read from it", holds(() => !inMap.ok && /--eyemap .* is inside this repository; Zhao's values are kept outside it \(Part 46\)/.test(inMap.message)));
    ok("an --out inside the repository is refused when a map is given (a folder that does not exist yet, one several folders deep, and the root itself)", holds(() => [inOut, inOutDeep, rootItself].every((r) => !r.ok && /--out .* is inside this repository and --eyemap was given/.test(r.message))));
    let linked = null; try { fs.symlinkSync(mapIn, path.join(outside, "link.json")); linked = L.loadRealEye({ eyemapPath: path.join(outside, "link.json"), outDir: path.join(outside, "res"), root }); } catch { linked = "skipped"; }
    ok("a map reached through a SYMLINK that points into the repository is refused too (the real path is asked, not the spelling)", linked === "skipped" || (!linked.ok && /is inside this repository/.test(linked.message)), linked === "skipped" ? "SKIP: no symlinks here" : "");
    fs.writeFileSync(path.join(outside, "other.json"), synth("0000000000000000000000000000000000000000")); fs.writeFileSync(path.join(outside, "nocols.json"), JSON.stringify({ commit: C.CAL.eyemapCommit, columns: [] })); fs.writeFileSync(path.join(outside, "nodir.json"), JSON.stringify({ commit: C.CAL.eyemapCommit, columns: [{ mi1: 1 }, { mi1: 2 }, { mi1: 3 }] })); fs.writeFileSync(path.join(outside, "junk.json"), "not json");
    const r = (f) => L.loadRealEye({ eyemapPath: path.join(outside, f), outDir: path.join(outside, "res"), root });
    ok("a map from another commit is refused naming both commits; a map with no columns, columns without a dir, an unreadable file, a missing file: refused, each by name", holds(() => /the map is from commit 0000000000000000000000000000000000000000, Part 46 names 99d2a43/.test(r("other.json").message) && /no columns with a dir/.test(r("nocols.json").message) && /no columns with a dir/.test(r("nodir.json").message) && /could not be read/.test(r("junk.json").message) && /could not be read/.test(r("missing.json").message) && ["other.json", "nocols.json", "nodir.json", "junk.json", "missing.json"].every((f) => !r(f).ok)));
    ok("the repository root the command asks is the git top level (this repository's, one level above WebGLEngine)", holds(() => fs.realpathSync(L.repoRoot()) === fs.realpathSync(path.dirname(ENG)) || fs.existsSync(path.join(L.repoRoot(), "WebGLEngine"))));
    // ADDED AFTER THE WIN32 PROBE (winPathLint --probe read this gate red under the win32 spelling, 7 rows: path.relative answered with backslashes while path.sep stayed "/"): insideOf reads either separator
    const rel = (v) => () => v;
    ok("insideOf reads either separator: a relative path of ../x or ..\\x is OUTSIDE, x/y or x\\y is INSIDE, the root itself (empty) is inside, `..` alone is outside, `..foo\\x` (a name that merely starts with two dots) is inside, an absolute answer (another drive) is outside", holds(() => [["../x", false], ["..\\x", false], ["..", false], ["x/y", true], ["x\\y", true], ["", true], ["..foo\\x", true], ["..foo/x", true], ["../../a\\b", false]].every(([v, want]) => L.insideOf("/r", "/p", rel(v)) === want) && L.insideOf("/r", "/p", rel("/abs/x")) === false));
    // ADDED AFTER THE FIRST SWEEP (Z4, Z7 to Z11, Z14 survived)
    const synthCols = JSON.parse(synth()).columns, mk = (cols) => { const f = path.join(outside, "x" + Math.random().toString(36).slice(2) + ".json"); fs.writeFileSync(f, JSON.stringify({ commit: C.CAL.eyemapCommit, columns: cols })); return f; };
    const rx = (f) => L.loadRealEye({ eyemapPath: f, outDir: path.join(outside, "res"), root });
    ok("a map's columns are checked all of them: two columns are too few (three are enough), ONE column without a dir among good ones refuses the map, a dir of two numbers or of four refuses it, and a map with no `columns` at all is refused by name (not a crash)", holds(() => !rx(mk(synthCols.slice(0, 2))).ok && rx(mk(synthCols.slice(0, 3))).ok && !rx(mk([...synthCols.slice(0, 5), { mi1: 9 }])).ok && !rx(mk([...synthCols.slice(0, 5), { mi1: 9, dir: [1, 0] }])).ok && !rx(mk([...synthCols.slice(0, 5), { mi1: 9, dir: [1, 0, 0, 0] }])).ok && (() => { const f = path.join(outside, "nokey.json"); fs.writeFileSync(f, JSON.stringify({ commit: C.CAL.eyemapCommit })); const q = rx(f); return !q.ok && /no columns with a dir/.test(q.message); })()));
    const ref60 = F.latticeFromDirections(synthCols.map((c) => c.dir));
    ok("the eye is built from the map's columns as given: its cell directions are, value for value, those latticeFromDirections makes of the same 60 directions (nothing flipped, nothing reordered)", holds(() => good.ok && sameArr(good.eye.dirs, ref60.dirs) && sameArr(good.eye.axis, ref60.axis)));
    const parentMap = path.join(tmp, "parentmap.json"); fs.writeFileSync(parentMap, synth());
    ok("a map or an --out in the PARENT of the repository's root is outside it (accepted): the walk up one level is not `inside`", holds(() => L.loadRealEye({ eyemapPath: parentMap, outDir: path.join(outside, "res"), root }).ok && L.loadRealEye({ eyemapPath: mapOut, outDir: tmp, root }).ok && L.loadRealEye({ eyemapPath: mapOut, outDir: path.join(tmp, "elsewhere"), root }).ok));
    let linkedOut = null; try { fs.symlinkSync(root, path.join(outside, "rootlink")); linkedOut = L.loadRealEye({ eyemapPath: mapOut, outDir: path.join(outside, "rootlink", "newdir"), root }); } catch { linkedOut = "skipped"; }
    ok("an --out reached through a SYMLINK that points into the repository is refused too, though the folder under it does not exist yet (the real path of its nearest existing parent is asked)", linkedOut === "skipped" || (!linkedOut.ok && /--out .* is inside this repository and --eyemap was given/.test(linkedOut.message)), linkedOut === "skipped" ? "SKIP: no symlinks here" : "");
}

// ============================================================================================================================================
sec("5. THE COMMAND");
const hk = path.join(tmp, "hook"); fs.mkdirSync(hk, { recursive: true });
{
    // ADDED AFTER THE FIRST SWEEP (N3, N4, N12 survived: uniform grey cubes cannot say which scene's cube went where): a graded stub, whose cube for a scene is a moving texture that depends on the ball's distance (a grating whose phase runs with it), the same code in the stub and here.
    function gradedFaces(s, dd) { return Array.from({ length: 6 }, (_, k) => { const f = new Float32Array(s * s * 3); for (let j = 0; j < s; j++) for (let i = 0; i < s; i++) { const v = 0.5 + 0.35 * Math.sin(0.7 * (i + 2 * j + 3 * k) + 0.8 * dd); for (let c = 0; c < 3; c++) f[(j * s + i) * 3 + c] = v; } return f; }); }
    const stubHarness = path.join(hk, "harness-stub.mjs"), hooks = path.join(hk, "hooks.mjs"), reg = path.join(hk, "register.mjs");
    const u = (p) => JSON.stringify(pathToFileURL(p).href);
    fs.writeFileSync(stubHarness, `import fs from "node:fs";
import * as V from ${u(path.join(ENG, "brain", "flyEngineView.mjs"))};
const mode = process.env.LAT_STUB || "ok";
const gradedFaces = ${gradedFaces.toString()};
export function webgpuSkipReason() { return mode === "nopath" ? "stub: this machine has no render path" : null; }
export async function runInEngineOrigin(o) {
    if (process.env.LAT_MARK) fs.appendFileSync(process.env.LAT_MARK, JSON.stringify({ scenes: o.args.scenes.length, eye: o.args.eye, size: o.args.size, ground: o.args.scenes.map((s) => s.ground).every((g) => g === false), balls: o.args.scenes.every((s) => s.balls.length === 1), first: o.args.scenes[0].balls[0].c, timeoutMs: o.timeoutMs }) + "\\n");
    if (mode === "norun") return { ok: false, reason: "stub: the page did not run", result: { errs: [], cubes: [] } };
    if (mode === "errs") return { ok: true, result: { errs: ["stub: a device error"], cubes: [] } };
    const s = o.args.size, faces = Array.from({ length: 6 }, () => new Float32Array(s * s * 3).fill(0.5));
    if (mode === "graded") return { ok: true, result: { errs: [], cubes: o.args.scenes.map((sc) => V.packCube({ size: s, faces: gradedFaces(s, Math.hypot(...sc.balls[0].c.map((x, m) => x - o.args.eye[m]))) })) } };
    return { ok: true, result: { errs: [], cubes: o.args.scenes.map(() => V.packCube({ size: s, faces })) } };
}
`);
    fs.writeFileSync(hooks, `export async function resolve(spec, ctx, next) {
    if (/(^|\\/)webgpuHarness\\.mjs$/.test(spec)) return { url: ${u(stubHarness)}, shortCircuit: true };
    return next(spec, ctx);
}\n`);
    fs.writeFileSync(reg, `import { register } from "node:module"; register(${u(hooks)});\n`);
    const run = (args, env = {}) => { const r = spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 400000, env: { ...process.env, ...env } }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
    const hrun = (args, env = {}) => { const r = spawnSync(process.execPath, ["--import", pathToFileURL(reg).href, CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 400000, env: { ...process.env, ...env } }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
    const ls = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);

    const dry = run([]);
    ok("with no options it says what it would do, runs nothing and exits 0", dry.status === 0 && /would put the engine's looming ball/.test(dry.stdout) && /Nothing was run/.test(dry.stdout), `exit ${dry.status}`);
    const o1 = path.join(tmp, "r1"), noOut = run(["--speed", "50"]), badS = run(["--out", o1, "--source", "third"]), typo = run(["--out", o1, "--varient", "both"]), badSp = run(["--out", o1, "--speed", "2"]);
    ok("--out missing is refused by name (exit 2)", noOut.status === 2 && /--out is needed/.test(noOut.stderr), noOut.stderr.trim().slice(0, 100));
    ok("a bad --source, a bad --speed, a misspelt option: each refused by name (exit 2), and nothing is written", badS.status === 2 && /--source third/.test(badS.stderr) && badSp.status === 2 && /--speed 2 -- a number from 3 to 300/.test(badSp.stderr) && typo.status === 2 && /did you mean --variant/.test(typo.stderr) && !fs.existsSync(o1));

    // ---- the key source, through the command itself
    const k1 = path.join(tmp, "k1"), kr = run(["--out", k1, "--name", "k", "--speed", "300", "--pano", "128"]);
    ok("the key source at 300 cm/s exits 0, writes k-lattice.json, and says so (no render path is needed, so none is asked)", kr.status === 0 && deepEq(ls(k1), ["k-lattice.json"]) && /wrote k-lattice.json into/.test(kr.stdout), kr.status === 0 ? "" : kr.stderr.trim().slice(0, 200));
    const KJ = fs.existsSync(path.join(k1, "k-lattice.json")) ? rd(path.join(k1, "k-lattice.json")) : null;
    ok("its json: the generic eye, the speed, 57 units, both variants with the three flights, the baseline, eight forecasts with verdicts, the series, no engine", holds(() => KJ.eye === "generic" && KJ.speed === 300 && KJ.units === 57 && KJ.source === "key" && deepEq(Object.keys(KJ.key.variants), ["mosaic", "smooth"]) && KJ.key.baseline.frames > 0 && KJ.forecasts.length === 8 && KJ.engine === null && Object.keys(KJ.series.key).length === 6));
    ok("what it prints is the report formatReport makes from the numbers in its own json: every verdict printed is the forecast's in the json, F6 is n/a (no engine), F7 and F8 are n/a (no real map)", holds(() => KJ.forecasts.every((f) => new RegExp(`forecast ${f.id}: ${f.verdict.replace("/", "\\/")} -- `).test(kr.stdout)) && /forecast F6: n\/a -- not graded: needs --source both/.test(kr.stdout) && /forecast F7: n\/a/.test(kr.stdout) && /forecast F8: n\/a/.test(kr.stdout)));
    const kv = path.join(tmp, "kv"), kvr = run(["--out", kv, "--name", "v", "--speed", "300", "--pano", "128", "--variant", "smooth"]);
    ok("--variant smooth runs the smooth alone: one variant in the json and in the report, F1 n/a (no mosaic), F2 graded", holds(() => kvr.status === 0 && deepEq(Object.keys(rd(path.join(kv, "v-lattice.json")).key.variants), ["smooth"]) && /forecast F1: n\/a/.test(kvr.stdout) && /forecast F2: (HELD|MISSED)/.test(kvr.stdout) && !/key mosaic/.test(kvr.stdout)));
    // the command's numbers are the module's: the same flight made here, through the same functions
    ok("the command's readings are the experiment's: the json's key readings equal runExperiment's on the same values (300 cm/s, panorama 128, the generic eye)", holds(() => deepEq(KJ.key.variants, JSON.parse(JSON.stringify(X.variants))) && deepEq(KJ.key.baseline, JSON.parse(JSON.stringify(X.baseline)))));

    // ---- the real map, a synthetic one, through the command: aggregates only
    const rm = path.join(tmp, "rm"), rr = run(["--out", rm, "--name", "r", "--speed", "300", "--pano", "128", "--eyemap", mapOut]);
    const RJ = fs.existsSync(path.join(rm, "r-lattice.json")) ? fs.readFileSync(path.join(rm, "r-lattice.json"), "utf8") : "";
    ok("--eyemap with a map outside the repository exits 0 and writes ONE file, r-lattice.json, saying aggregates only", rr.status === 0 && deepEq(ls(rm), ["r-lattice.json"]) && /real map \(aggregates only\)/.test(RJ), rr.status === 0 ? "" : rr.stderr.trim().slice(0, 200));
    const mapCols = JSON.parse(synth()).columns, nums = mapCols.slice(0, 30).flatMap((c) => c.dir.map((x) => String(x).slice(0, 9)));
    ok("and it holds AGGREGATES ONLY: no `series`, and none of the map's direction numbers (30 columns, nine digits each) in the json, the report or anything written", holds(() => !("series" in JSON.parse(RJ)) && nums.every((q) => !RJ.includes(q) && !rr.stdout.includes(q) && !rr.stderr.includes(q)) && /forecast F7: (HELD|MISSED)/.test(rr.stdout) && /forecast F8: (HELD|MISSED)/.test(rr.stdout) && /forecast F1: n\/a/.test(rr.stdout)));
    const rin = run(["--out", path.join(tmp, "rin"), "--eyemap", path.join(ENG, "vendor", "male-cns", "giant-fiber-visual-retinotopy.json")]);
    ok("--eyemap pointing INTO this repository is refused (exit 2), by name, nothing written", rin.status === 2 && /is inside this repository; Zhao's values are kept outside it/.test(rin.stderr) && !fs.existsSync(path.join(tmp, "rin")), rin.stderr.trim().slice(0, 120));
    const probe = path.join(ENG, "flyEyeLattice-gate-probe-" + process.pid), rout = run(["--out", probe, "--eyemap", mapOut]);
    ok("--out pointing into this repository with a map is refused (exit 2), by name, and the folder is not made", rout.status === 2 && /is inside this repository and --eyemap was given/.test(rout.stderr) && !fs.existsSync(probe), rout.stderr.trim().slice(0, 120));
    fs.rmSync(probe, { recursive: true, force: true });
    const rwc = run(["--out", path.join(tmp, "rwc"), "--eyemap", path.join(outside, "other.json")]);
    ok("a map from another commit is refused by the command too (exit 2), nothing written", rwc.status === 2 && /the map is from commit 0000/.test(rwc.stderr) && !fs.existsSync(path.join(tmp, "rwc")));

    // ---- the engine source, through a stub of the browser harness (uniform grey cubes: plumbing, not science)
    const markE = path.join(tmp, "markE"), er = hrun(["--out", path.join(tmp, "e1"), "--name", "e", "--source", "both", "--speed", "100", "--size", "32", "--pano", "128", "--variant", "mosaic"], { LAT_MARK: markE });
    const calls = fs.existsSync(markE) ? fs.readFileSync(markE, "utf8").trim().split("\n").map((l) => JSON.parse(l)) : [];
    const L100 = B.stimulus("loom", { speed: 100 }).length, P0 = V.makePose();
    ok("--source both through the stub exits 0 and writes e-lattice.json; the render is asked for EVERY scene of both flights (the loom's and the pass's), in batches of 40, each asked with the size and the one fixed eye", holds(() => er.status === 0 && deepEq(ls(path.join(tmp, "e1")), ["e-lattice.json"]) && calls.length === Math.ceil((2 * L100) / 40) && calls.reduce((a, c) => a + c.scenes, 0) === 2 * L100 && calls.every((c) => c.size === 32 && deepEq(c.eye, Array.from(P0.eye)) && c.timeoutMs >= 60000)), `${L100} frames a flight; calls ${calls.map((c) => c.scenes).join(",")}`);
    ok("every scene it hands the render has the ground OFF and ONE ball, and the first is the loom's first frame's (the ball 49 cm out on the eye's axis direction)", holds(() => calls.length > 0 && calls.every((c) => c.ground && c.balls) && deepEq(calls[0].first, B.sceneOf(P0, B.stimulus("loom", { speed: 100 })[0]).balls[0].c)));
    const EJ = fs.existsSync(path.join(tmp, "e1", "e-lattice.json")) ? rd(path.join(tmp, "e1", "e-lattice.json")) : null;
    ok("its json has the key's AND the engine's readings, the forecasts including F6 graded (HELD or MISSED: the stub's cubes are uniform grey, so only that it is graded is asserted), and the engine's series", holds(() => EJ.source === "both" && EJ.engine && EJ.engine.variants.mosaic.loom.frames === L100 && EJ.forecasts.find((f) => f.id === "F6").verdict !== "n/a" && Object.keys(EJ.series.engine).length === 3));
    ok("the engine's uniform grey cubes give a still scene: no spike in any flight (a render that shows nothing moving is silent) and N_act 0 throughout, against the key's moving ball", holds(() => ["loom", "recede", "pass"].every((s) => EJ.engine.variants.mosaic[s].spikes === 0 && EJ.engine.variants.mosaic[s].nActMax === 0)));
    const eo = hrun(["--out", path.join(tmp, "e2"), "--name", "e", "--source", "engine", "--speed", "300", "--size", "16", "--pano", "128", "--variant", "smooth"], { LAT_MARK: path.join(tmp, "markE2") });
    ok("--source engine alone: exit 0, the json's key reading is still made (the answer key is always run: F6 needs it) and the engine's is there, F6 graded", holds(() => { const j = rd(path.join(tmp, "e2", "e-lattice.json")); return eo.status === 0 && j.source === "engine" && j.key && j.engine && j.forecasts.find((f) => f.id === "F6").verdict !== "n/a"; }));
    // ADDED AFTER THE FIRST SWEEP: the engine's values, scene for scene, through a graded stub
    const gr = hrun(["--out", path.join(tmp, "g1"), "--name", "g", "--source", "engine", "--speed", "100", "--size", "16", "--pano", "128", "--variant", "mosaic"], { LAT_STUB: "graded", LAT_MARK: path.join(tmp, "markG") });
    const GJ = fs.existsSync(path.join(tmp, "g1", "g-lattice.json")) ? rd(path.join(tmp, "g1", "g-lattice.json")) : null;
    const rowsG = [...B.stimulus("loom", { speed: 100 }), ...B.stimulus("pass", { speed: 100 })], PG = V.makePose(), nLg = B.stimulus("loom", { speed: 100 }).length;
    const valsG = rowsG.map((row2) => { const sc = B.sceneOf(PG, row2), dd = Math.hypot(...sc.balls[0].c.map((x, m) => x - PG.eye[m])); return F.eyeView(V.panoramaFromCube(V.unpackCube(V.packCube({ size: 16, faces: gradedFaces(16, dd) })), PG, { width: 128, height: 64, ss: 2 }), eye); });
    const expG = L.runExperiment({ eye, units, values: { loom: valsG.slice(0, nLg), pass: valsG.slice(nLg) }, variants: ["mosaic"], speed: 100, keepSeries: true });
    const peakG = Math.max(...Object.values(expG.series).map((a) => Math.max(...Array.from(a))));
    ok("the engine's values are, scene for scene, what a render of THAT scene gives: through a stub whose cube is a texture moving with the ball's distance, the command's engine readings AND its engine N_act series equal ones made here by hand from the same cubes (the loom's frames first, then the pass's, the panorama 128 x 64, the model responding: N_act peaks above 0)", holds(() => gr.status === 0 && peakG > 0 && deepEq(GJ.engine.variants.mosaic, JSON.parse(JSON.stringify(expG.variants.mosaic))) && deepEq(GJ.series.engine, JSON.parse(JSON.stringify(expG.series)))), `exit ${gr.status}, hand N_act peak ${peakG}`);
    ok("its json file ends in a newline (a text file), and it is one JSON document", holds(() => { const t = fs.readFileSync(path.join(k1, "k-lattice.json"), "utf8"); return t.endsWith("}\n") && t.indexOf("\n") === t.length - 1; }));
    const np = hrun(["--out", path.join(tmp, "np"), "--source", "engine", "--speed", "300"], { LAT_STUB: "nopath", LAT_MARK: path.join(tmp, "markNp") }), npk = hrun(["--out", path.join(tmp, "npk"), "--source", "key", "--speed", "300", "--pano", "128"], { LAT_STUB: "nopath", LAT_MARK: path.join(tmp, "markNpk") });
    ok("a machine with no render path: --source engine is exit 3 with the reason, writes nothing and never asks for a render; --source key does not care (exit 0)", np.status === 3 && /no render path on this machine: stub: this machine has no render path/.test(np.stderr) && !fs.existsSync(path.join(tmp, "np")) && !fs.existsSync(path.join(tmp, "markNp")) && npk.status === 0, `${np.status} ${np.stderr.trim().slice(0, 100)}`);
    const nr = hrun(["--out", path.join(tmp, "nr"), "--source", "both", "--speed", "300", "--pano", "128"], { LAT_STUB: "norun" }), ee = hrun(["--out", path.join(tmp, "ee"), "--source", "both", "--speed", "300", "--pano", "128"], { LAT_STUB: "errs" });
    ok("a render that did not run: exit 3, the reason said, nothing written; a render whose device reported errors: exit 3, the error said, nothing written", nr.status === 3 && /the engine's render did not run: stub: the page did not run/.test(nr.stderr) && !fs.existsSync(path.join(tmp, "nr")) && ee.status === 3 && /the device reported errors: stub: a device error/.test(ee.stderr) && !fs.existsSync(path.join(tmp, "ee")), `${nr.status} ${ee.status}`);
    const src = fs.readFileSync(CMD, "utf8").replace(/\/\/.*$/gm, "");
    ok("the command's source has no bare console.log of an eye, a direction or a column (the report is built from aggregates by formatReport)", !/console\.log\([^)]*(\.dirs|\.dir\b|\.columns|\.plane|\.idx)/.test(src));
}

// ============================================================================================================================================
sec("6. THE REAL RUN (the registered experiment: 30 cm/s, 157 frames, the generic eye, both variants)");
{
    const skip = webgpuSkipReason(), both = !skip;
    if (skip) ok("the engine's render path is available here (without it the real run is the answer key's alone: F6 is not graded)", true, "SKIP: " + skip);
    try {
        const out = path.join(tmp, "real"), t0 = performance.now(), r = spawnSync(process.execPath, [CMD, "--out", out, "--name", "q", "--source", both ? "both" : "key"], { cwd: ENG, encoding: "utf8", timeout: 580000 });
        const sec2 = (performance.now() - t0) / 1000;
        ok(`the registered experiment (${both ? "answer key and the engine's render" : "answer key"}, size 64, panorama 512) exits 0, writes q-lattice.json, in ${sec2.toFixed(0)} s`, r.status === 0 && fs.existsSync(path.join(out, "q-lattice.json")), r.status === 0 ? "" : String(r.stderr).trim().slice(0, 200));
        const J = fs.existsSync(path.join(out, "q-lattice.json")) ? rd(path.join(out, "q-lattice.json")) : null;
        if (J) {
            ok("its json: 157 frames in every flight and variant, both variants, the baseline, the units 57; the engine's readings when the render ran", holds(() => J.speed === 30 && J.units === 57 && ["mosaic", "smooth"].every((k) => ["loom", "recede", "pass"].every((s) => J.key.variants[k][s].frames === 157 && (!both || J.engine.variants[k][s].frames === 157))) && J.key.baseline.frames > 50));
            ok("the flights are the registered ones: the ball's angle in the LOOM runs 3.5 to 80.64 degrees (read from the json's first spike angle being inside that range when there is one)", holds(() => ["mosaic", "smooth"].every((k) => { const x = J.key.variants[k].loom; return x.firstTheta === null || (x.firstTheta >= 3.5 && x.firstTheta <= 80.65); })));
            for (const l of String(r.stdout).split("\n")) if (/^\[flyEyeLattice\]/.test(l)) say(l.replace(/^\[flyEyeLattice\] /, ""));
            // ADDED AFTER THE READ (register 11.2), printed and not asserted: the same ball and the paper's square through the model WITHOUT the eye, to say whether the eye or the ball's own luminance makes the Giant Fiber fire earlier
            const lat = (frames, theta) => { const rr = M.runLattice(frames, units); const x = B.readRun(rr, theta); return `${x.spikes} spikes, first at ${x.firstTheta === null ? "none" : x.firstTheta.toFixed(1)} degrees, N_act peak ${x.nActMax}`; };
            const g30 = B.stimulus("loom"), th30 = g30.map((q) => q.theta);
            say(`added after the read: the paper's square (dark 0 on 0.5), ${lat(M.loomingSquare({ rv: 0.05 }).frames, M.loomingSquare({ rv: 0.05 }).theta)}`);
            const sqa = L.squareAtContrast({ rv: 0.05, fg: 0.2, bg: SKY }), sqb = L.squareAtContrast({ rv: 0.05, fg: 0.084, bg: SKY });
            say(`added after the read: the paper's square at the ball's contrast (0.2 on the sky's ${SKY.toFixed(3)}), ${lat(sqa.frames, sqa.theta)}`);
            say(`added after the read: the paper's square at the ball's darkest (0.084 on the sky's), ${lat(sqb.frames, sqb.theta)}`);
            const crisp = L.crispFrames(g30);
            say(`added after the read: the same ball, CRISP (the answer key along every pixel, no eye), ${lat(crisp, th30)}`);
            say(`added after the read: the same crisp ball BLURRED by the eye's own 5 degree width (the blur without the cells), ${lat(L.blurFrames(crisp, 5), th30)}`);
        }
    } catch (e) { ok("the real-run section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
}

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
say(`forecast F9: ${secs <= 90 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 90 s (the section 7 line is the last the gate prints before its verdict)`);
ok("F9 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);

// ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- each row exercises the symbol it names.
if (webgpuSkipReason()) ok("engineValues needs the engine's render (no browser with WebGPU here: not run, said so)", true, "SKIP: " + webgpuSkipReason());
else { try {
    const ev = await L.engineValues(eye, { loom: [geo.loom[0]], pass: [] }, { size: 32, pano: 64 }), key = L.keyValues(eye, [geo.loom[0]], { pano: 64 })[0];
    const vals = Array.from(ev.loom[0]), want = Array.from(key);   // both are the eye's values as a typed array (F.eyeView); a typed array's own .values is a method, so it is read directly
    const meanGap = vals.reduce((s, v, i) => s + Math.abs(v - want[i]), 0) / Math.max(1, vals.length);
    ok("engineValues: one loom row through the ENGINE'S render gives one row of the eye's values (as many as the analytic key's, every one finite) and no pass rows, and on average they sit within 0.05 of the key (a coarse wiring check, size 32)", ev.loom.length === 1 && ev.pass.length === 0 && vals.length === want.length && vals.length > 0 && vals.every(Number.isFinite) && meanGap < 0.05, `mean |engine - key| ${meanGap.toExponential(2)} over ${vals.length} cells`);
  } catch (e) { ok("the engineValues row ran", false, String(e && e.message).slice(0, 200)); } }

secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
