// WebGLEngine/tools/ship/flyEngineGpu-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyEngineGpu-selfcheck.mjs
//
// THE GATE OF tools/ship/flyEngineGpu.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 10, committed at acf78fe5b before the command existed; the forecasts F1 to F8 are there).
//   1  THE OPTIONS        readOptions: the defaults, every option read, every refusal by name, the edges of each range, the ball guard (and its one-frame exemption), the spec, kernelIds
//   2  THE FLIGHT         flightViews: frame 0 is the start, t, the eyes on one line to the ball, the heading kept, the ball at fly azimuth 60 / elevation 10 and the distance asked, p1's pose, one frame
//   3  THE COMPARISON     worstCells, kernelSpec, runGpuFlight's refusals (before any handle is made), forecastRows at every boundary (and n/a), formatReport
//   4  THE LOOP           runGpuFlight against a FAKE handle (a scripted clock; the real CPU twin): build once and upload once per kernel, then per frame writeInput of THAT frame's luminance, dispatch, readback;
//                         the comparison follows the frame (a stale output is seen), the clock, the handle destroyed when a dispatch throws
//   5  THE DEVICE         (when this machine has one) a counting wrapper on the device: the pipeline and the shader are made once however many frames, no buffer per frame; each frame's GPU numbers follow THAT frame's
//                         cube (the gather is linear in the luminance: a cube scaled by s gives s x the numbers); the resident answer on a mid-flight frame equals the single-shot runner's, bit for bit
//   6  THE COMMAND        through a STUB of the browser harness (synthetic noise cubes, no browser): the files, the json, the pictures regenerated from the json and their fills read back, --kernel, --diff-scale, each
//                         exit-3 path (a missing render path, a missing device, a render that never finished, device errors, a flight whose frames do not share a uniform) writing nothing; then, when the browser is here, the real
//                         flight (the registered configuration) and F5, the CPU pictures against flyEngineRender's
//   7  THE GATE'S COST    F8
//
// WHAT IS ASSERTED AND WHAT IS PRINTED. Asserted: structure, the comparison's arithmetic, that a frame's numbers follow its cube, that no output on any device is further than 3 percent of full scale from the CPU's
// (the bench's bound), that the command exits as it says. PRINTED, never asserted, with a freshly computed HELD or MISSED on every run: the forecasts F1 to F4, F6 and F7 on the real flight and the noise cube, F5 and F8.
//
// *** DISCIPLINE, AND ONE DISCLOSURE. *** The `----` lines carry every forecast's number. During development I read this gate's PASS and FAIL rows only (`| grep -v '  ----  '`) and read the numbers once, from the committed
// gate's own run. One thing slipped: a smoke run of the COMMAND (p1, 2 frames, size 64: not the registered configuration) was grepped for the word `error`, which matched the F7 line, so I saw that one line before this gate was
// committed: the first kernel's max error by frame read 0.836 then 0.772, so frame 0 was the hardest of two, which is the opposite of what F7 forecasts. It is a different configuration from the registered one (4 frames, size 128)
// and F7 is graded on the registered one below; I say it so the read of record is read as one that had seen a hint.
//
// SABOTAGE LOG: 272 mutants of flyEngineGpu.mjs (options O, kernelIds K, registered Z, flightViews V, worstCells W, kernelSpec S, runGpuFlight G, forecastRows F, formatReport R, writeFlight P, the command C), each a one-spot
// edit with its anchor dry-checked, each run through this whole gate in a scratch copy, stopped at the FIRST red row (so mutants caught are counted, not rows), the module restored and its md5 checked after each part.
//   FIRST SWEEP (this gate at 142 rows): 254 red by name, 17 green, 1 crash. THE 17: O3 (a name of 61 characters), O15 and O23 (--ball-dist 1 and --approach 1 were refused by the BALL GUARD, whose message names the same
//   option and number: the rows now ask for the range's own message, and two new rows use ONE frame to take the guard out of the way), V3 and V4 (p0's heading is the default heading: a p1 row asks), S10 (the tables
//   luminance input was checked by binding, not by data), G3 (the check in runGpuFlight is repeated by kernelSpec: the row asks for runGpuFlight's prefix), G16 (the worst-cell list was never read against a stale
//   device), F26 and F42 (F6 had one kernel and no fast frame: median against the fastest, tables against the first kernel's frames), R1, R7, R11 and R13 (formatReport's cell count, which worst cell, which time, each
//   frame's t), P32 (the json's CPU time per frame), C23 (the order of the render-path and device checks: with neither, which is named). G7 is EQUIVALENT: frame i's uniform against frame i-1's instead of frame 0's
//   refuses the same flights, equality being transitive. THE CRASH, G13 (no dispatch): the loop section threw outside any row and the gate ended with exit 1 and no name; section 4 is now guarded like 5 and 6, and the
//   fake refuses a readback with no dispatch before it. 13 rows were added (142 to 155).
//   SECOND SWEEP (155 rows, all 272 again, because the new rows changed shared fixtures): 271 red by name, G7 the one green. The module's md5 (97967ba9...) is unchanged in all three scratch copies and the repo.
//   A first attempt with three parallel workers thrashed (SwiftShader and Chromium already use all four cores) and was killed and restored; the run was redone with two workers, about 35 minutes each time.
//   STAGE 2h SWEEP (register 18; this gate at 177 rows; whole gate, every red counted): 15 mutants of the two-pass wiring, all red by name, none green. X1 the dispatch mode serial (1 red), X2 the luminance
//   always frame 0's (4), X3 `all` without twopass (6, one of them the real-flight section ending in a TypeError on the missing kernel), X4 H1 reading the tables frames (4), X5 H1 without its max bound (1), X6 H2
//   slack 2 (1), X7 H5 ignoring the spare words (1), X8 H4 at 1e-2 (1), X9 H6 graded on hardware (1), X10 R1/R2/R4 graded on software (1), X11 R5 at 14 (1), X12 R3 at 0.6 (1), X13 the uniform check skipped for
//   twopass (1: the turning-flight row), X14 R1 at 3 (1), X15 R2 at 17 (1). The module was restored by the runner and is unchanged from the commit before the sweep.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import * as E from "./flyEngineGpu.mjs";
import { noiseCube, benchAxes, openDevice } from "./flyGatherBench.mjs";
import { parseArgs } from "./cliArgs.mjs";
import { webgpuSkipReason } from "./webgpuHarness.mjs";
// runWgslComputeNative is used for a real purpose (section 5: the single-shot runner's answer against the resident handle's), and its presence is also what makes realGpuRun --native list this gate on the rig.
import { exitCleanly, LIVENESS_SENTINEL, runWgslComputeNative } from "./headlessGpu.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as T from "../../brain/flyGatherTwoPass.mjs";
import * as F from "../../brain/flyEyeView.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyEngineGpu.mjs"), RENDER = path.join(HERE, "flyEngineRender.mjs");
let n = 0, fails = 0, tLast = T_START;
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyEngineGpu-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyEngineGpu-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const rd = (p) => JSON.parse(fs.readFileSync(p, "utf8"));
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const scaledCube = (c, s) => ({ size: c.size, faces: c.faces.map((f) => f.map((x) => x * s)) });
const sameArr = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

// ============================================================================================================================================
sec("1. THE OPTIONS");
{
    const R = (o) => E.readOptions(o);
    const d = R({ "--out": "x" });
    ok("the defaults: webgpu, p0, size 256, the ball 6 cm off, 3 frames, approach 0.6, both kernels, diff scale 1, the name fly", holds(() => d.ok && d.opts.out === "x" && d.opts.name === "fly" && d.opts.backend === "webgpu" && d.opts.pose === "p0" && d.opts.size === 256 && d.opts.ballDist === 6 && d.opts.frames === 3 && d.opts.approach === 0.6 && d.opts.kernel === "both" && d.opts.diffScale === 1), JSON.stringify(d.opts || d));
    const all = R({ "--out": "o", "--name": "a.b-c_1", "--backend": "webgl2", "--size": "64", "--pose": "p1", "--ball-dist": "8", "--frames": "4", "--approach": "0.5", "--kernel": "tables", "--diff-scale": "5" });
    ok("every option is read (and a number arrives as a number)", holds(() => all.ok && all.opts.out === "o" && all.opts.name === "a.b-c_1" && all.opts.backend === "webgl2" && all.opts.size === 64 && all.opts.pose === "p1" && all.opts.ballDist === 8 && all.opts.frames === 4 && all.opts.approach === 0.5 && all.opts.kernel === "tables" && all.opts.diffScale === 5), JSON.stringify(all.opts || all));
    const bad = [
        [{}, /--out is needed/], [{ "--name": "a b" }, /--name a b/], [{ "--backend": "foo" }, /--backend foo/], [{ "--pose": "p9" }, /--pose p9/], [{ "--kernel": "foo" }, /--kernel foo/],
        [{ "--size": "8" }, /--size 8 /], [{ "--size": "2000" }, /--size 2000/], [{ "--size": "64.5" }, /--size 64.5/], [{ "--size": "abc" }, /--size abc/],
        [{ "--ball-dist": "1" }, /--ball-dist 1 -- a number from 3 to 50/], [{ "--ball-dist": "51" }, /--ball-dist 51/], [{ "--ball-dist": "x" }, /--ball-dist x/],
        [{ "--frames": "0" }, /--frames 0/], [{ "--frames": "17" }, /--frames 17/], [{ "--frames": "1.5" }, /--frames 1.5/],
        [{ "--approach": "1" }, /--approach 1 -- a number from 0 to 0.9/], [{ "--approach": "-0.1" }, /--approach -0.1/], [{ "--approach": "0.91" }, /--approach 0.91/],
        [{ "--diff-scale": "0" }, /--diff-scale 0 /], [{ "--diff-scale": "101" }, /--diff-scale 101/], [{ "--diff-scale": "abc" }, /--diff-scale abc/], [{ "--diff-scale": "0.001" }, /--diff-scale 0.001/],
        // ADDED AFTER THE SWEEP (0 red before: O3, O15, O23). A name of 61 characters; a ball 2.9 cm off and an approach of 0.95, both with ONE frame so that the ball guard (which would refuse them with a message of its own) is out of the way and
        // the range check is what answers. The two rows above for --ball-dist 1 and --approach 1 now ask for the RANGE message too: the guard refuses those with a different message, which the loose pattern let through.
        [{ "--name": "x".repeat(61) }, /--name x{61} -- /], [{ "--ball-dist": "2.9", "--frames": "1" }, /--ball-dist 2.9 -- a number from 3 to 50/], [{ "--approach": "0.95", "--frames": "1" }, /--approach 0.95 -- a number from 0 to 0.9/],
    ];
    for (const [o, re] of bad) { const r = R(o.hasOwnProperty("--out") || Object.keys(o).length === 0 ? o : { "--out": "x", ...o }); ok(`${JSON.stringify(o)} is refused by name`, holds(() => !r.ok && re.test(r.message)), (r.message || "accepted").slice(0, 100)); }
    const edge = [[{ "--size": "32" }, "size 32"], [{ "--size": "1024" }, "size 1024"], [{ "--ball-dist": "3", "--frames": "1" }, "ball 3 cm, one frame"], [{ "--ball-dist": "50" }, "ball 50 cm"], [{ "--frames": "1" }, "one frame"], [{ "--frames": "16" }, "16 frames"],
        [{ "--approach": "0", "--frames": "2" }, "approach 0"], [{ "--ball-dist": "50", "--approach": "0.9" }, "approach 0.9 at 50 cm"], [{ "--diff-scale": "0.01" }, "diff scale 0.01"], [{ "--diff-scale": "100" }, "diff scale 100"], [{ "--name": "x".repeat(60) }, "a name of 60 characters"]];
    for (const [o, what] of edge) { const r = R({ "--out": "x", ...o }); ok(`the edge of the range is accepted: ${what}`, holds(() => r.ok), r.message || ""); }
    const g1 = R({ "--out": "x", "--frames": "3", "--approach": "0.8" }), g2 = R({ "--out": "x", "--frames": "2", "--ball-dist": "3", "--approach": "0.5" });
    ok("a flight that would end inside the ball is refused by name, with the surface's fraction (0.8 of the way to a ball 6 cm off: the surface is at 0.750)", holds(() => !g1.ok && /puts the eye inside the ball/.test(g1.message) && /0\.750/.test(g1.message)), (g1.message || "").slice(0, 120));
    ok("and one that ends exactly ON the surface is refused too (0.5 of the way to a ball 3 cm off)", holds(() => !g2.ok && /puts the eye inside the ball/.test(g2.message) && /0\.500/.test(g2.message)), (g2.message || "").slice(0, 120));
    ok("just short of the surface is accepted (0.74 at 6 cm, two frames), and with ONE frame the approach is not used, so 0.9 at 3 cm is accepted", holds(() => R({ "--out": "x", "--frames": "2", "--approach": "0.74" }).ok && R({ "--out": "x", "--frames": "1", "--ball-dist": "3", "--approach": "0.9" }).ok));
    // ADDED BEFORE THE BRANCH SHIPS (definitionGates: an export no gate named), 2026-12-14 -- the row exercises the symbol it names.
    ok("GPU_FLIGHT_DEFAULTS are what readOptions fills in when only --out is given, and KERNEL_IDS are the three kernels runGpuFlight accepts (all of them, in order, are what --kernel all runs)", holds(() => { const r = E.readOptions({ "--out": "o" }), d = E.GPU_FLIGHT_DEFAULTS;
        return Object.isFrozen(d) && r.ok && ["name", "backend", "size", "pose", "ballDist", "frames", "approach", "kernel", "diffScale"].every((k) => r.opts[k] === d[k]) && sameArr(E.KERNEL_IDS, ["first", "tables", "twopass"]) && Object.isFrozen(E.KERNEL_IDS) && sameArr(E.kernelIds("all"), [...E.KERNEL_IDS]) && E.KERNEL_IDS.every((k) => E.kernelIds(k).join() === k); }));
    ok("the spec names exactly these ten options, takes no flag, and a typo is refused with the nearest named", holds(() => { const k = Object.keys(E.GPU_FLIGHT_SPEC.values).sort().join(" "), p = parseArgs(["--kernle", "both"], E.GPU_FLIGHT_SPEC); return k === "--approach --backend --ball-dist --diff-scale --frames --kernel --name --out --pose --size" && E.GPU_FLIGHT_SPEC.flags.length === 0 && /did you mean --kernel/.test(p.errors.join("|")); }));
    ok("kernelIds: both is first then tables; the others are themselves", holds(() => sameArr(E.kernelIds("both"), ["first", "tables"]) && sameArr(E.kernelIds("first"), ["first"]) && sameArr(E.kernelIds("tables"), ["tables"])));
    ok("the registered configuration is recorded: p1, 4 frames, size 128 (F6 is read at 256)", E.REGISTERED.pose === "p1" && E.REGISTERED.frames === 4 && E.REGISTERED.size === 128 && E.REGISTERED.f6size === 256);
}

// ============================================================================================================================================
sec("2. THE FLIGHT (the render command's geometry, rebuilt here from the module's own constants)");
{
    const fl = E.flightViews({ pose: "p0", ballDist: 6, frames: 4, approach: 0.6 }), P0 = fl.P0, b = fl.ball;
    ok("four frames; frame 0 is the start (t 0, the eye where the pose put it)", holds(() => fl.views.length === 4 && fl.views[0].t === 0 && sameArr(fl.views[0].P.eye, P0.eye) && sameArr(P0.eye, V.makePose().eye)));
    ok("t runs from 0 to the approach in equal steps: 0, 0.2, 0.4, 0.6", holds(() => [0, 0.2, 0.4, 0.6].every((t, i) => near(fl.views[i].t, t, 1e-12))), fl.views.map((v) => v.t).join(","));
    const line = (v) => { const d = v.P.eye.map((e, k) => e - P0.eye[k]), w = b.c.map((c, k) => c - P0.eye[k]), s = d.reduce((a, x, k) => a + x * w[k], 0) / w.reduce((a, x) => a + x * x, 0); return { s, off: Math.hypot(...d.map((x, k) => x - s * w[k])) }; };
    ok("every eye lies on the line from the start to the ball's centre, at t of the way", holds(() => fl.views.every((v) => { const l = line(v); return near(l.s, v.t, 1e-12) && l.off < 1e-12; })));
    ok("the heading is kept: every frame's pose rows are frame 0's", holds(() => fl.views.every((v) => sameArr(v.P.f, P0.f) && sameArr(v.P.l, P0.l) && sameArr(v.P.u, P0.u))));
    const rel = b.c.map((c, k) => c - P0.eye[k]), azel = F.azelOf(V.toFly(P0, rel.map((x) => x / 6)));   // azelOf takes a unit vector
    ok("the ball is 6 cm off at fly azimuth 60 and elevation 10, radius 1.5, and it is the scene's one ball", holds(() => near(Math.hypot(...rel), 6, 1e-9) && near(azel.az, 60, 1e-9) && near(azel.el, 10, 1e-9) && b.r === 1.5 && E.BALL_R === 1.5 && fl.scene.balls.length === 1 && sameArr(fl.scene.balls[0].c, b.c)), `az ${azel.az.toFixed(6)} el ${azel.el.toFixed(6)}`);
    const p1 = E.flightViews({ pose: "p1", ballDist: 8, frames: 2, approach: 0.5 }), want = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 });
    ok("p1 is the pitched and banked pose (forward (0.5, 0.2, -0.84), rolled 25 degrees), and the ball is as far as asked", holds(() => sameArr(p1.P0.f, want.f) && sameArr(p1.P0.u, want.u) && !sameArr(p1.P0.f, P0.f) && near(Math.hypot(...p1.ball.c.map((c, k) => c - p1.P0.eye[k])), 8, 1e-9) && near(p1.views[1].t, 0.5, 1e-12)));
    // ADDED AFTER THE SWEEP (V3 and V4 were 0 red): p0's heading IS the default one (forward (1, 0, 0), up (0, 1, 0)), so the row above cannot see a heading that is replaced by the default. p1's can.
    const p1h = E.flightViews({ pose: "p1", ballDist: 6, frames: 3, approach: 0.6 });
    const nearV = (a, b, tol) => a.length === b.length && a.every((x, i) => near(x, b[i], tol));   // p1's left and up come back from makePose a last bit away (re-orthonormalised), p0's are exact
    ok("p1's heading is kept too: every frame's forward, left and up are frame 0's (to 1e-12: the pose is rebuilt, and its left and up come back a last bit away), and they are NOT the default pose's (so a flight that put the default heading back would show)", holds(() => p1h.views.every((v) => nearV(v.P.f, p1h.P0.f, 1e-12) && nearV(v.P.l, p1h.P0.l, 1e-12) && nearV(v.P.u, p1h.P0.u, 1e-12)) && !nearV(p1h.P0.f, [1, 0, 0], 0.1) && !nearV(p1h.P0.u, [0, 1, 0], 0.1)));
    const one = E.flightViews({ pose: "p0", ballDist: 6, frames: 1, approach: 0.9 });
    ok("one frame: t is 0 and the eye does not move, whatever the approach", holds(() => one.views.length === 1 && one.views[0].t === 0 && sameArr(one.views[0].P.eye, P0.eye)));
    const dflt = E.flightViews();
    ok("with no argument the flight is the defaults': p0, 3 frames, approach 0.6", holds(() => dflt.views.length === 3 && near(dflt.views[2].t, 0.6, 1e-12) && sameArr(dflt.P0.f, P0.f)));
}

// ============================================================================================================================================
sec("3. THE COMPARISON AND THE FORECASTS");
const mkFrame = (acc = {}, ms = {}) => ({ acc: { median: 0, p95: 0, max: 0, same: 1, dMax: 0, relW: 0, ahead: { gpuPixels: 100, cpuPixels: 100, diffPct: 0 }, ...acc }, worst: [{ eye: "right", cell: 3, diffPct: 0.5, cpu: 0.3, gpu: 0.305, cpuPixels: 50, gpuPixels: 50 }, { eye: "left", cell: 9, diffPct: 0.4, cpu: 0.2, gpu: 0.204, cpuPixels: 40, gpuPixels: 40 }], wrote: 4545, pad: [LIVENESS_SENTINEL, LIVENESS_SENTINEL, LIVENESS_SENTINEL], gpu: { values: new Float64Array(1515), pixels: new Int32Array(1515), weight: new Float64Array(1515) }, ms: { pack: 1, write: 1, dispatch: 1, readback: 1, unpack: 1, e2e: 5, ...ms } });
const mkK = (frames) => ({ buildMs: 3, uploadMs: 2, frames });
const mkR = ({ first = null, tables = null, twopass = null, cpuMs = [100, 100, 100, 100], pose = "p1", size = 128, frames = 4, software = false, adapter = "test adapter" } = {}) => ({ pose, size, frames, backend: "webgpu", adapter, software, views: cpuMs.map((_, i) => ({ t: i * 0.2 })), ran: { n: 1515, nEye: 757, cpu: cpuMs.map((ms) => ({ ms })), kernels: { ...(first ? { first } : {}), ...(tables ? { tables } : {}), ...(twopass ? { twopass } : {}) } } });
const row = (r, id) => E.forecastRows(r).find((x) => x.id === id);
// ADDED AFTER THE READ OF RECORD (register 10.3): where the first kernel's error sits. Spearman's rank correlation with AVERAGE ranks for ties (flat cells tie by the dozen), and a cell's local contrast: the range of the CPU picture's values over the cell and its six neighbours.
const rankAvg = (a) => { const o = a.map((v, i) => [v, i]).sort((x, y) => x[0] - y[0]), r = new Array(a.length); for (let i = 0; i < o.length;) { let j = i; while (j + 1 < o.length && o[j + 1][0] === o[i][0]) j++; for (let k = i; k <= j; k++) r[o[k][1]] = (i + j) / 2; i = j + 1; } return r; };
const spearman = (a, b) => { const ra = rankAvg(a), rb = rankAvg(b), m = (a.length - 1) / 2; let sab = 0, saa = 0, sbb = 0; for (let i = 0; i < a.length; i++) { sab += (ra[i] - m) * (rb[i] - m); saa += (ra[i] - m) ** 2; sbb += (rb[i] - m) ** 2; } return sab / Math.sqrt(saa * sbb); };
const localContrast = (vals, nb) => vals.map((v, c) => { let lo = v, hi = v; for (let s = 0; s < 6; s++) { const q = nb[6 * c + s]; if (q >= 0) { lo = Math.min(lo, vals[q]); hi = Math.max(hi, vals[q]); } } return hi - lo; });
{
    const W = (nEye, k) => { const v = (f) => Float64Array.from({ length: 2 * nEye }, (_, i) => f(i)), cpu = { values: v((i) => i / 100), pixels: Int32Array.from({ length: 2 * nEye }, (_, i) => 10 + i) }; return { cpu, gpu: { values: v((i) => i / 100 + (i === 4 ? 0.02 : i === 1 ? -0.005 : i === 7 ? 0.001 : 0)), pixels: Int32Array.from({ length: 2 * nEye }, (_, i) => 10 + i + (i === 4 ? 3 : 0)) } }; };
    const { cpu, gpu } = W(5), w = E.worstCells(gpu, cpu, 5, 3);
    ok("worstCells: the k largest |GPU - CPU| over both eyes, largest first, in percent of full scale, with the eye and the cell index (the left eye's cells count from 0 again)", holds(() => w.length === 3 && w[0].eye === "right" && w[0].cell === 4 && near(w[0].diffPct, 2, 1e-9) && w[1].eye === "right" && w[1].cell === 1 && near(w[1].diffPct, 0.5, 1e-9) && w[2].eye === "left" && w[2].cell === 2 && near(w[2].diffPct, 0.1, 1e-9)), JSON.stringify(w.map((x) => [x.eye, x.cell, +x.diffPct.toFixed(3)])));
    ok("worstCells: it carries both values and both pixel counts of the cell, and k = 5 by default", holds(() => w[0].cpu === cpu.values[4] && w[0].gpu === gpu.values[4] && w[0].cpuPixels === 14 && w[0].gpuPixels === 17 && E.worstCells(gpu, cpu, 5).length === 5));
    const cube = noiseCube(16), P = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), axes = benchAxes();
    const s1 = E.kernelSpec("first", cube, P, axes), s2 = E.kernelSpec("tables", cube, P, axes);
    ok("kernelSpec first: the first kernel's code, a 20-word uniform with the cone's cosine slot left 0, the luminance at binding 3, inputs axes and luma only", holds(() => s1.code === G.GATHER_WGSL && s1.uniform.length === 20 && s1.uniform[7] === 0 && s1.lumaBinding === 3 && sameArr(s1.inputs.map((i) => i.binding), [2, 3]) && sameArr(Array.from(s1.inputs[1].data), Array.from(G.packLuma(cube)))));
    ok("kernelSpec tables: the second kernel's code, the cone's cosine in slot 7, the luminance at binding 3, inputs axes, luma, ranges, tables", holds(() => s2.code === G.GATHER_TABLES_WGSL && near(s2.uniform[7], Math.cos(10 * Math.PI / 180), 1e-7) && s2.lumaBinding === 3 && sameArr(s2.inputs.map((i) => i.binding), [2, 3, 4, 5]) && s2.inputs[2].data.length === 4 * (axes.length / 3)));
    ok("kernelSpec: the uniform carries the cube's size and the pose rows (so a different cube or pose is a different uniform)", holds(() => s1.uniform[3] === 16 && sameArr(Array.from(s1.uniform.slice(8, 11)), Array.from(Float32Array.from(P.f))) && !sameArr(Array.from(E.kernelSpec("first", noiseCube(32), P, axes).uniform), Array.from(s1.uniform)) && !sameArr(Array.from(E.kernelSpec("first", cube, V.makePose(), axes).uniform), Array.from(s1.uniform))));
    // ADDED AFTER THE SWEEP (S10 was 0 red): the tables kernel's four inputs are the data they say, not just the bindings they say (the luminance is the CUBE's, the rest the axes' own tables)
    ok("kernelSpec tables: every input carries its data (the axes, the cube's own luminance, the ranges, the tables), and another cube is another luminance", holds(() => sameArr(Array.from(s2.inputs[0].data), Array.from(G.packAxes(axes))) && sameArr(Array.from(s2.inputs[1].data), Array.from(G.packLuma(cube))) && sameArr(Array.from(s2.inputs[2].data), Array.from(G.packRanges(axes))) && sameArr(Array.from(s2.inputs[3].data), Array.from(G.packTables())) && !sameArr(Array.from(E.kernelSpec("tables", scaledCube(cube, 0.5), P, axes).inputs[1].data), Array.from(s2.inputs[1].data))));
    ok("kernelSpec: an unknown kernel is refused by name", holds(() => { try { E.kernelSpec("third", cube, P, axes); return false; } catch (e) { return /kernel third/.test(e.message); } }));

    // runGpuFlight's refusals come BEFORE any handle is made: a spy factory must not have been called.
    let made = 0; const spy = () => { made++; throw new Error("the factory must not have been called"); };
    const rej = async (args, re) => { made = 0; try { await E.runGpuFlight({ device: { dev: {}, U: {}, M: {} }, handleFactory: spy, ...args }); return false; } catch (e) { return re.test(e.message) && made === 0; } };
    const fl = E.flightViews({ pose: "p1", frames: 2, approach: 0.5 }), c16 = noiseCube(16);
    ok("runGpuFlight refuses no cubes, and cubes and views of different counts, by name, before any handle is made", await rej({ cubes: [], views: [] }, /at least one/) && await rej({ cubes: [c16], views: fl.views }, /1 cubes for 2 views/));
    // v2h: the message names the three kernels now (register 18 added twopass)
    ok("runGpuFlight refuses an unknown kernel before any handle is made", await rej({ cubes: [c16, c16], views: fl.views, kernels: ["first", "second"] }, /^runGpuFlight: kernel second -- first, tables or twopass/));
    ok("runGpuFlight refuses a flight whose second frame has another cube SIZE (a different uniform), says why, and made no handle", await rej({ cubes: [c16, noiseCube(32)], views: fl.views, kernels: ["tables"] }, /frame 1's uniform differs from frame 0's/));
    const turned = [fl.views[0], { t: 0.5, P: V.makePose({ eye: fl.views[1].P.eye, forward: [0.3, 0.1, -0.9], rollDeg: 10 }) }];
    ok("and a flight that TURNS (frame 1's pose rows are not frame 0's) is refused the same way, for the first kernel as for the tables kernel", await rej({ cubes: [c16, c16], views: turned, kernels: ["first"] }, /uniform differs/) && await rej({ cubes: [c16, c16], views: turned, kernels: ["tables"] }, /uniform differs/));

    // forecastRows, at every boundary. Each F row is built from frames of the registered shape (4).
    const four = (f) => [0, 1, 2, 3].map((i) => (typeof f === "function" ? f(i) : f));
    const t1 = (acc) => mkR({ tables: mkK(four((i) => mkFrame(i === 2 ? acc : {}))) });
    ok("F1 holds at exactly median 0.001, p95 0.02 and max 0.2 (the bounds are inclusive) and is graded on the registered configuration without a caveat", holds(() => { const r = row(t1({ median: 0.001, p95: 0.02, max: 0.2 }), "F1"); return r.held === true && !/not the registered/.test(r.text); }));
    ok("F1 misses on any one of the three, in any one frame (median 0.0011; p95 0.0201; max 0.2001; each only in frame 2 of 4)", holds(() => row(t1({ median: 0.0011 }), "F1").held === false && row(t1({ p95: 0.0201 }), "F1").held === false && row(t1({ max: 0.2001 }), "F1").held === false));
    const f2 = (acc) => mkR({ first: mkK(four((i) => mkFrame({ p95: 0.3, max: 0.5, ...(i === 1 ? acc : {}) }))) });
    ok("F2 holds with p95 above 0.02 and max at most 1.0 in every frame; a p95 of exactly 0.02 misses (it must be ABOVE), a p95 of 0.0201 holds, a max of 1.0 holds, 1.0001 misses", holds(() => row(f2({}), "F2").held === true && row(f2({ p95: 0.02 }), "F2").held === false && row(f2({ p95: 0.0201 }), "F2").held === true && row(f2({ max: 1.0 }), "F2").held === true && row(f2({ max: 1.0001 }), "F2").held === false));
    const ah = (fp, tp, cp = 100) => mkR({ first: mkK(four((i) => mkFrame({ ahead: { gpuPixels: fp(i), cpuPixels: cp, diffPct: 0 } }))), tables: mkK(four((i) => mkFrame({ ahead: { gpuPixels: tp(i), cpuPixels: cp, diffPct: 0 } }))) });
    ok("F3 holds when the first kernel finds 0 pixels straight ahead in every frame and the tables kernel is within 1 of the CPU's; it misses when the first finds one, when the tables kernel is 2 off, and when the CPU finds none (a vacuous 0 is not the trap)", holds(() => row(ah(() => 0, (i) => (i === 3 ? 101 : 100)), "F3").held === true && row(ah((i) => (i === 2 ? 1 : 0), () => 100), "F3").held === false && row(ah(() => 0, (i) => (i === 0 ? 98 : 100)), "F3").held === false && row(ah(() => 0, () => 0, 0), "F3").held === false));
    const f4 = (m0, mL, frames = 4) => mkR({ tables: mkK(Array.from({ length: frames }, (_, i) => mkFrame({ max: i === 0 ? m0 : i === frames - 1 ? mL : 0.01 }))) });
    ok("F4 holds at the last frame's max of 3 times the first's (with the 0.02 floor: 0.06 when frame 0 reads 0.001, 0.3 when it reads 0.1) and misses just over", holds(() => row(f4(0.001, 0.06), "F4").held === true && row(f4(0.001, 0.0601), "F4").held === false && row(f4(0.1, 0.3), "F4").held === true && row(f4(0.1, 0.3001), "F4").held === false));
    const f6 = (e2e, cpu) => mkR({ tables: mkK(e2e.map((x) => mkFrame({}, { e2e: x }))), cpuMs: cpu });
    ok("F6 holds when the tables kernel's median frame is LONGER than the CPU path's median (101 against 100) and misses at equal; it is the median, not the mean (1, 1, 1000 against 100 misses)", holds(() => row(f6([101, 101, 101], [100, 100, 100]), "F6").held === true && row(f6([100, 100, 100], [100, 100, 100]), "F6").held === false && row(f6([1, 1, 1000], [100, 100, 100]), "F6").held === false && row(f6([300, 300, 300], [100, 100, 900]), "F6").held === true));
    // ADDED AFTER THE SWEEP (F26 and F42 were 0 red): the median is not the minimum (one fast frame, 50, 300, 300 against 100), and F6 reads the TABLES kernel's frames when the first kernel was run beside it (the first at 1 ms, the tables at 300, against 100)
    ok("F6 is the median, not the fastest frame (50, 300, 300 against 100 holds), and it reads the tables kernel even with the first kernel's frames beside it (first 1 ms, tables 300 against 100 holds; the other way round misses)", holds(() => row(f6([50, 300, 300], [100, 100, 100]), "F6").held === true && row(mkR({ first: mkK([1, 1, 1].map((x) => mkFrame({}, { e2e: x }))), tables: mkK([300, 300, 300].map((x) => mkFrame({}, { e2e: x }))), cpuMs: [100, 100, 100] }), "F6").held === true && row(mkR({ first: mkK([300, 300, 300].map((x) => mkFrame({}, { e2e: x }))), tables: mkK([1, 1, 1].map((x) => mkFrame({}, { e2e: x }))), cpuMs: [100, 100, 100] }), "F6").held === false));
    const f7 = (mx) => mkR({ first: mkK(mx.map((m) => mkFrame({ max: m }))), cpuMs: mx.map(() => 100) });
    ok("F7 holds when the last frame has the largest max (a tie for the largest counts), misses when an earlier frame is larger", holds(() => row(f7([0.3, 0.5, 0.9]), "F7").held === true && row(f7([0.3, 0.9, 0.9]), "F7").held === true && row(f7([0.9, 0.5, 0.8]), "F7").held === false && row(f7([0.3, 0.9, 0.5]), "F7").held === false));
    const bothOnly = mkR({ tables: mkK(four(() => mkFrame())) }), firstOnly = mkR({ first: mkK(four(() => mkFrame({ p95: 0.3 }))) }), oneFrame = mkR({ first: mkK([mkFrame()]), tables: mkK([mkFrame()]), cpuMs: [100] });
    ok("a forecast about a kernel that was not run is n/a, not held and not missed (F2, F3, F7 with only tables; F1, F4, F6 with only first; F3 needs both)", holds(() => ["F2", "F3", "F7"].every((id) => row(bothOnly, id).held === null) && ["F1", "F4", "F6"].every((id) => row(firstOnly, id).held === null) && row(firstOnly, "F3").held === null && /not graded/.test(row(bothOnly, "F2").text)));
    ok("and F4 and F7 are n/a with one frame (nothing to compare along)", holds(() => row(oneFrame, "F4").held === null && row(oneFrame, "F7").held === null));
    ok("a run that is not the registered configuration is graded all the same and says which it was; the registered one carries no caveat", holds(() => { const a = row(mkR({ tables: mkK(four(() => mkFrame())), size: 64 }), "F1"), b = row(mkR({ tables: mkK(four(() => mkFrame())), pose: "p0" }), "F1"), c = row(mkR({ tables: mkK([mkFrame(), mkFrame()]), frames: 2 }), "F1"); return /not the registered configuration \(p1, 4 frames, size 128\): this run is p1, 4 frames, size 64/.test(a.text) && /this run is p0/.test(b.text) && /2 frames/.test(c.text) && !/not the registered/.test(row(mkR({ tables: mkK(four(() => mkFrame())) }), "F1").text); }));
    // ---- v2h: register section 18's forecasts, at their boundaries ----
    const tpF = (acc = {}, ms = {}, gpu = null) => { const f = mkFrame(acc, ms); if (gpu) f.gpu = gpu; return f; };
    const hR = ({ tp = () => tpF(), tb = () => tpF(), software = true } = {}) => mkR({ twopass: mkK(four(tp)), tables: mkK(four(tb)), software });
    ok("H1 holds at exactly F1's bounds (median 0.001, p95 0.02, max 0.2) on the twopass frames, and misses just over any one of them in one frame",
        holds(() => row(hR({ tp: (i) => tpF(i === 2 ? { median: 0.001, p95: 0.02, max: 0.2 } : {}) }), "H1").held === true && ["median", "p95", "max"].every((k) => row(hR({ tp: (i) => tpF(i === 2 ? { [k]: ({ median: 0.0011, p95: 0.0201, max: 0.2001 })[k] } : {}) }), "H1").held === false)));
    ok("H1 reads the TWOPASS frames, not the table kernel's (a bad tables median leaves H1 held; a bad twopass one misses it)",
        holds(() => row(hR({ tb: () => tpF({ median: 0.5 }) }), "H1").held === true && row(hR({ tp: () => tpF({ median: 0.5 }) }), "H1").held === false));
    ok("H2 holds within 1 of the CPU's count straight ahead in every frame and misses at 2 apart in one frame",
        holds(() => row(hR({ tp: (i) => tpF({ ahead: { gpuPixels: i === 1 ? 101 : 100, cpuPixels: 100, diffPct: 0 } }) }), "H2").held === true && row(hR({ tp: (i) => tpF({ ahead: { gpuPixels: i === 1 ? 102 : 100, cpuPixels: 100, diffPct: 0 } }) }), "H2").held === false));
    const px = (k, v) => { const a = new Int32Array(1515); if (k >= 0) a[k] = v; return a; }, vals = (k, v) => { const a = new Float64Array(1515); if (k >= 0) a[k] = v; return a; };
    const gp = (pix, val) => ({ values: val, pixels: pix, weight: new Float64Array(1515) });
    ok("H3 holds when every cell's count is the table kernel's in every frame, and misses when ONE cell of ONE frame differs by one",
        holds(() => row(hR({ tp: () => tpF({}, {}, gp(px(7, 40), vals(-1))), tb: () => tpF({}, {}, gp(px(7, 40), vals(-1))) }), "H3").held === true && row(hR({ tp: (i) => tpF({}, {}, gp(px(7, i === 3 ? 41 : 40), vals(-1))), tb: () => tpF({}, {}, gp(px(7, 40), vals(-1))) }), "H3").held === false));
    ok("H4 holds at a largest gap of exactly 1e-3 percent of full scale (1e-5 in the values) and misses at 1.1e-3, in one cell of one frame",
        holds(() => row(hR({ tp: (i) => tpF({}, {}, gp(px(-1), vals(9, i === 2 ? 0.5 + 1e-5 : 0.5))), tb: () => tpF({}, {}, gp(px(-1), vals(9, 0.5))) }), "H4").held === true && row(hR({ tp: (i) => tpF({}, {}, gp(px(-1), vals(9, i === 2 ? 0.5 + 1.1e-5 : 0.5))), tb: () => tpF({}, {}, gp(px(-1), vals(9, 0.5))) }), "H4").held === false));
    ok("H5 holds when every frame wrote all 3n words with the spare words untouched, and misses at one word short, or one spare word written",
        holds(() => { const short = (i) => { const f = tpF(); if (i === 1) f.wrote = 4544; return f; }, pad = (i) => { const f = tpF(); if (i === 1) f.pad = [LIVENESS_SENTINEL, 0, LIVENESS_SENTINEL]; return f; };
            return row(hR(), "H5").held === true && row(hR({ tp: short }), "H5").held === false && row(hR({ tp: pad }), "H5").held === false; }));
    ok("H6 is graded on a SOFTWARE adapter only: twopass's dispatch median at exactly half the table kernel's holds, just over misses; on hardware it is n/a",
        holds(() => row(hR({ tp: () => tpF({}, { dispatch: 50 }), tb: () => tpF({}, { dispatch: 100 }) }), "H6").held === true && row(hR({ tp: () => tpF({}, { dispatch: 50.1 }), tb: () => tpF({}, { dispatch: 100 }) }), "H6").held === false && row(hR({ software: false }), "H6").held === null));
    ok("R1 to R5 are n/a on a software adapter (the rig's forecasts), and graded on hardware: R1 dispatch at most 2 ms, R2 end to end at most 16, R3 at most half the table kernel's end to end, R4 as H1, R5 the table kernel's dispatch at least 15",
        holds(() => { const sw = hR(); if (!["R1", "R2", "R3", "R4", "R5"].every((id) => row(sw, id).held === null)) return false;
            const hw = (tpms, tbms, acc = {}) => hR({ software: false, tp: () => tpF(acc, tpms), tb: () => tpF({}, tbms) });
            const good = hw({ dispatch: 2, e2e: 8 }, { dispatch: 15, e2e: 16 });
            return ["R1", "R2", "R3", "R4", "R5"].every((id) => row(good, id).held === true)
                && row(hw({ dispatch: 2.01, e2e: 8 }, { dispatch: 15, e2e: 16 }), "R1").held === false
                && row(hw({ dispatch: 2, e2e: 16.01 }, { dispatch: 15, e2e: 40 }), "R2").held === false
                && row(hw({ dispatch: 2, e2e: 8.01 }, { dispatch: 15, e2e: 16 }), "R3").held === false
                && row(hw({ dispatch: 2, e2e: 8 }, { dispatch: 15, e2e: 16 }, { max: 0.21 }), "R4").held === false
                && row(hw({ dispatch: 2, e2e: 8 }, { dispatch: 14.9, e2e: 16 }), "R5").held === false; }));
    ok("without the twopass kernel every one of the eleven is n/a with its reason, and with twopass but no table kernel H3, H4, H6, R3 and R5 are n/a (they compare the two)",
        holds(() => { const no = mkR({ tables: mkK(four(() => tpF())) }), solo = mkR({ twopass: mkK(four(() => tpF())), software: false });
            return ["H1", "H2", "H3", "H4", "H5", "H6", "R1", "R2", "R3", "R4", "R5"].every((id) => row(no, id).held === null && /not graded/.test(row(no, id).text))
                && ["H3", "H4", "H6", "R3", "R5"].every((id) => row(solo, id).held === null) && ["H1", "R1"].every((id) => row(solo, id).held !== null); }));
    ok("verdictOf: HELD, MISSED, n/a", E.verdictOf({ held: true }) === "HELD" && E.verdictOf({ held: false }) === "MISSED" && E.verdictOf({ held: null }) === "n/a");
    const msx = { pack: 2, write: 3, dispatch: 4, readback: 5, unpack: 6 };   // distinct, so a report that prints one stage's time for another's shows
    const rep = mkR({ first: mkK(four((i) => mkFrame({ median: 0.04 + i / 1000, p95: 0.17, max: 0.33, same: 0.011, dMax: 75, ahead: { gpuPixels: 0, cpuPixels: 2536, diffPct: 61 } }, { ...msx, e2e: 322 + i }))), tables: mkK(four((i) => mkFrame({ median: 0.00007, p95: 0.0024, max: 0.062 + i / 1000, same: 0.987, dMax: 1, ahead: { gpuPixels: 2536, cpuPixels: 2536, diffPct: 0 } }, { ...msx, e2e: 399 + i }))), cpuMs: [282, 281, 283, 284] });
    const L = E.formatReport(rep), T = L.join("\n");
    ok("formatReport names the adapter, says SOFTWARE when it is and not when it is not, and gives the flight's configuration", holds(() => /adapter: test adapter/.test(L[0]) && !/SOFTWARE/.test(L[0]) && /p1, 4 frame\(s\), size 128/.test(L[0]) && /SOFTWARE/.test(E.formatReport(mkR({ tables: mkK(four(() => mkFrame())), software: true }))[0])));
    ok("formatReport: one line per frame for each kernel carrying THAT kernel's numbers (the first's 0.040 and 61-percent line, the tables' 0.062 and 2536 of 2536; not mixed), the CPU path's time for the frame, the worst cell", holds(() => { const fl = L.filter((l) => /^\[flyEngineGpu\]   frame/.test(l)); const fi = fl.slice(0, 4), ta = fl.slice(4); return fl.length === 8 && fi.every((l) => /counts equal in 1\.1 percent, up to 75 apart; straight ahead 0 px against 2536/.test(l)) && ta.every((l) => /counts equal in 98\.7 percent, up to 1 apart; straight ahead 2536 px against 2536/.test(l)) && /median 0\.040 p95 0\.170 max 0\.330/.test(fi[0]) && /median 0\.000 p95 0\.002 max 0\.065/.test(ta[3]) && /the CPU path 281 ms/.test(fi[1]) && /worst cell right #3/.test(fi[0]); }));
    // ADDED AFTER THE SWEEP (R1, R7, R11, R13 were 0 red): the count of cells (1514, not the 1515 axes), the WORST cell (the first of the list, with its value), the frame's time (the end to end, then each stage's own), and each frame's own t
    ok("formatReport: the heading says 1514 cells over both eyes + straight ahead (not 1515: the axis straight ahead is not a cell of an eye), and a frame's line names the WORST cell (the first of its list: right #3 at 0.500, not the second, left #9)", holds(() => /1514 cells over both eyes \+ straight ahead/.test(L[0]) && L.filter((l) => /^\[flyEngineGpu\]   frame/.test(l)).every((l) => /worst cell right #3 \(0\.500\)/.test(l) && !/#9/.test(l))));
    ok("formatReport: a frame's time is its END TO END and then each stage's own in order (frame 322 ms: pack 2, write 3, dispatch 4, readback 5, unpack 6; the tables' 399 to 402), and each frame carries its OWN t (0.00, 0.20, 0.40, 0.60)", holds(() => { const fl = L.filter((l) => /^\[flyEngineGpu\]   frame/.test(l)), fi = fl.slice(0, 4), ta = fl.slice(4); return fi.every((l, i) => new RegExp(`frame ${i} \\(t 0\\.${["00", "20", "40", "60"][i]}\\)`).test(l) && new RegExp(`frame ${322 + i} ms \\(pack 2, write 3, dispatch 4, readback 5, unpack 6\\)`).test(l)) && ta.every((l, i) => new RegExp(`frame ${399 + i} ms \\(pack 2, write 3, dispatch 4, readback 5, unpack 6\\)`).test(l)); }));
    ok("formatReport: the first kernel's and the tables kernel's lines come under their own headings, each with its own build time", holds(() => { const a = T.indexOf("kernel first:"), b = T.indexOf("kernel tables:"), c = T.indexOf("forecast F1"); return a >= 0 && b > a && c > b && /kernel first: pipeline built once, 3 ms build, 2 ms first upload/.test(T); }));
    ok("formatReport ends with the forecasts, six of them, each with a fresh verdict (HELD, MISSED or n/a)", holds(() => { const fl = L.filter((l) => /forecast F\d/.test(l)); return fl.length === 6 && fl.map((l) => (l.match(/forecast (F\d)/) || [])[1]).join(",") === "F1,F2,F3,F4,F6,F7" && fl.every((l) => / -- /.test(l)) && /forecast F1: HELD/.test(T) && /forecast F2: HELD/.test(T) && /forecast F3: HELD/.test(T) && /forecast F6: HELD/.test(T); }));
    ok("formatReport prints MISSED for a forecast that misses (a tables median of 0.5 turns F1 to MISSED in the report itself)", holds(() => /forecast F1: MISSED/.test(E.formatReport(mkR({ tables: mkK(four(() => mkFrame({ median: 0.5 }))) })).join("\n"))));
    ok("the rank correlation (added after the read): +1 for a monotone pair, -1 for a reversed pair, 0 for an uncorrelated one, and tied values share the average of their ranks (a flat list against anything is NaN, not a number)", holds(() => near(spearman([1, 2, 3, 4], [10, 20, 35, 90]), 1, 1e-12) && near(spearman([1, 2, 3, 4], [9, 7, 5, 1]), -1, 1e-12) && near(spearman([1, 2, 3, 4], [2, 4, 1, 3]), 0, 1e-12) && sameArr(rankAvg([5, 5, 1, 9, 5]), [2, 2, 0, 4, 2]) && Number.isNaN(spearman([3, 3, 3, 3], [1, 2, 3, 4]))));
    ok("the local contrast (added after the read): the range of a cell and its six neighbours, -1 meaning no neighbour there", holds(() => { const nb = Int32Array.from([1, -1, -1, -1, -1, -1, 0, 2, -1, -1, -1, -1, 1, -1, -1, -1, -1, -1]); const c = localContrast([0.2, 0.5, 0.4], nb); return near(c[0], 0.3, 1e-12) && near(c[1], 0.3, 1e-12) && near(c[2], 0.1, 1e-12); }));
}

// ============================================================================================================================================
sec("4. THE LOOP, against a fake handle");
try {   // ADDED AFTER THE SWEEP (G13, "no dispatch", ended the gate in an uncaught exception, exit 1, no row named): the section is now guarded as sections 5 and 6 are

    const axes = benchAxes(), N = axes.length / 3, nEye = (N - 1) / 2, fl = E.flightViews({ pose: "p1", frames: 3, approach: 0.6 }), base = noiseCube(16), scales = [1, 0.7, 0.4];
    const cubes = scales.map((s) => scaledCube(base, s)), views = fl.views;
    const cpuRef = cubes.map((c, i) => G.gatherCpu(c, views[i].P, axes));
    const rawOf = (r) => { const w = new Float32Array(3 * N + 3).fill(LIVENESS_SENTINEL); for (let k = 0; k < N; k++) { w[3 * k] = r.values[k]; w[3 * k + 1] = r.pixels[k]; w[3 * k + 2] = r.weight[k]; } return Array.from(w); };
    const rawFrames = cpuRef.map(rawOf);
    // a fake handle that logs every call; its clock ticks 1 ms per reading; `answer(k)` is what the k-th readback returns; `throwAt` makes the k-th dispatch throw
    const mkFactory = (log, { answer = (k) => rawFrames[k], throwAt = -1 } = {}) => (a) => {
        let tick = 0, disp = 0, read = -1; const me = { code: a.code, outCount: a.outCount, workgroups: a.workgroups, uniform: a.uniform, inputs: a.inputs, log: [] }; log.push(me);
        return { now: () => tick++, async build() { me.log.push("build"); }, async upload() { me.log.push("upload"); }, writeInput(b, data) { me.log.push({ w: b, data: Float32Array.from(data) }); },
            async dispatch() { me.log.push("dispatch"); if (disp++ === throwAt) throw new Error("the device rejected the dispatch (a test)"); }, async readback() { me.log.push("readback"); if (disp - 1 <= read) throw new Error("a readback with no dispatch before it (the fake's own check)"); read = disp - 1; return answer(read); }, destroy() { me.log.push("destroy"); } };
    };
    const dev = { dev: {}, U: {}, M: {} };
    const logA = [], A = await E.runGpuFlight({ cubes, views, kernels: ["tables"], device: dev, handleFactory: mkFactory(logA) });
    const seq = logA[0].log.map((x) => (typeof x === "string" ? x : "writeInput"));
    ok("one kernel over three frames: build, upload, then writeInput, dispatch, readback for each frame, then destroy, in that order", holds(() => seq.join(",") === "build,upload,writeInput,dispatch,readback,writeInput,dispatch,readback,writeInput,dispatch,readback,destroy"), seq.join(","));
    ok("the factory is called once per kernel, and the handle built for the tables kernel gets the tables kernel's code, its uniform and four inputs; outCount 3 x 1515 + 3 and 24 workgroups of 64", holds(() => { const s = E.kernelSpec("tables", cubes[0], views[0].P, axes); return logA.length === 1 && logA[0].code === G.GATHER_TABLES_WGSL && logA[0].outCount === 3 * 1515 + 3 && logA[0].workgroups === 24 && sameArr(Array.from(logA[0].uniform), Array.from(s.uniform)) && logA[0].inputs.length === 4; }));
    ok("every writeInput goes to the luminance binding (3) and carries THAT frame's luminance (frames 0, 1, 2 are three different arrays, each the packed luminance of its own cube)", holds(() => { const w = logA[0].log.filter((x) => typeof x !== "string"); return w.length === 3 && w.every((x) => x.w === 3) && w.every((x, i) => sameArr(Array.from(x.data), Array.from(G.packLuma(cubes[i])))) && !sameArr(Array.from(w[0].data), Array.from(w[1].data)) && !sameArr(Array.from(w[1].data), Array.from(w[2].data)); }));
    ok("a faithful answer reads as no error in every frame (median and max under 1e-5 percent: only the f32 rounding of the fake's words), counts equal everywhere, straight ahead agreeing, and every word the kernel owns written (3 x 1515), the 3 spare words untouched", holds(() => A.kernels.tables.frames.every((f) => f.acc.median < 1e-5 && f.acc.max < 1e-5 && f.acc.same === 1 && f.acc.dMax === 0 && f.acc.ahead.gpuPixels === f.acc.ahead.cpuPixels && f.wrote === 3 * N && f.pad.every((p) => p === LIVENESS_SENTINEL))));
    ok("the CPU reference is the module's twin, bit for bit, frame by frame (the values, the counts and the weights), both eyes and straight ahead", holds(() => A.cpu.length === 3 && A.cpu.every((c, i) => sameArr(Array.from(c.values), Array.from(cpuRef[i].values)) && sameArr(Array.from(c.pixels), Array.from(cpuRef[i].pixels)) && sameArr(Array.from(c.weight), Array.from(cpuRef[i].weight)))));
    ok("the result's shape: 1515 axes (757 + 757 + straight ahead), 757 cells an eye, the axes returned, every CPU frame timed", holds(() => A.n === 1515 && A.nEye === 757 && nEye === 757 && A.axes.length === 4545 && A.cpu.every((c) => c.ms > 0)));
    ok("the CPU frames genuinely differ (the scaled cubes give scaled numbers), so a stale output could not pass for the next frame", holds(() => near(cpuRef[1].values[100] / cpuRef[0].values[100], 0.7, 1e-6) && near(cpuRef[2].values[100] / cpuRef[0].values[100], 0.4, 1e-6)));
    const logS = [], S = await E.runGpuFlight({ cubes, views, kernels: ["tables"], device: dev, handleFactory: mkFactory(logS, { answer: () => rawFrames[0] }) });
    ok("the comparison follows the FRAME: a device that returns frame 0's numbers every time reads clean on frame 0 and wrong on frames 1 and 2 (max over 20 percent of full scale off for the 0.4 frame)", holds(() => S.kernels.tables.frames[0].acc.max < 1e-5 && S.kernels.tables.frames[1].acc.max > 5 && S.kernels.tables.frames[2].acc.max > 10), S.kernels.tables.frames.map((f) => f.acc.max.toFixed(2)).join(","));
    const T3 = A.kernels.tables;
    ok("the clock: with 1 ms a reading, build 1, first upload 1, and each frame's pack, write, dispatch, readback and unpack 1 ms and its end to end 5", holds(() => T3.buildMs === 1 && T3.uploadMs === 1 && T3.frames.every((f) => f.ms.pack === 1 && f.ms.write === 1 && f.ms.dispatch === 1 && f.ms.readback === 1 && f.ms.unpack === 1 && f.ms.e2e === 5)));
    const logB = [], B = await E.runGpuFlight({ cubes, views, device: dev, handleFactory: mkFactory(logB) });
    ok("with no kernels named both are run, first then tables, each with its own handle, built once each, and each destroyed once; the first kernel's handle gets the first kernel's code and a luminance binding of 3", holds(() => logB.length === 2 && logB[0].code === G.GATHER_WGSL && logB[1].code === G.GATHER_TABLES_WGSL && logB.every((l) => l.log.filter((x) => x === "build").length === 1 && l.log.filter((x) => x === "upload").length === 1 && l.log.filter((x) => x === "destroy").length === 1 && l.log.filter((x) => typeof x !== "string").every((x) => x.w === 3)) && Object.keys(B.kernels).join() === "first,tables"));
    const logT = []; let thrown = null;
    try { await E.runGpuFlight({ cubes, views, kernels: ["tables"], device: dev, handleFactory: mkFactory(logT, { throwAt: 1 }) }); } catch (e) { thrown = e; }
    ok("a dispatch that throws (frame 1) comes out of runGpuFlight with its own message, after the handle has been destroyed (once), and after frame 0's calls only", holds(() => thrown && /device rejected the dispatch \(a test\)/.test(thrown.message) && logT[0].log.filter((x) => x === "destroy").length === 1 && logT[0].log.filter((x) => x === "readback").length === 1));
    // ADDED AFTER THE SWEEP (G16 was 0 red): the WORST cells follow the frame as the numbers do (a device that returns frame 0's numbers each time has no worst cell on frame 0 and a big one on frames 1 and 2, and that cell's difference is the frame's max)
    const Sw = S.kernels.tables.frames.map((f) => f.worst[0].diffPct);
    ok("the worst cell follows the FRAME too: the same stale device has worst-cell differences of ~0 on frame 0 and over 5 and 10 percent of full scale on frames 1 and 2, each equal to that frame's max", holds(() => Sw[0] < 1e-5 && Sw[1] > 5 && Sw[2] > 10 && S.kernels.tables.frames.every((f) => near(f.worst[0].diffPct, f.acc.max, 1e-9))), Sw.map((x) => x.toFixed(2)).join(","));
    // ADDED AFTER THE SWEEP (P32 was 0 red): the json's CPU time is each FRAME's own (three distinct times, handed in; the fake's kernel times are all alike, so the CPU's are the ones to tell)
    const wfOut = path.join(tmp, "wf"), rW = { pose: "p1", size: 16, frames: 3, backend: "webgpu", ballDist: 6, approach: 0.6, diffScale: 1, adapter: "fake", software: false, views, ran: { ...A, cpu: A.cpu.map((c, i) => ({ ...c, ms: 10 + i })) } };
    E.writeFlight({ outDir: wfOut, name: "w", r: rW });
    const jW = rd(path.join(wfOut, "w-gpu.json"));
    ok("writeFlight: the json's cpuMs is each frame's own (10, 11, 12 handed in), with the frame's own t, and the flight's configuration", holds(() => sameArr(jW.frames.map((f) => f.cpuMs), [10, 11, 12]) && jW.frames.every((f, i) => near(f.t, views[i].t, 1e-12)) && jW.size === 16 && jW.pose === "p1" && jW.adapter === "fake" && jW.software === false && sameArr(jW.kernels, ["tables"])), JSON.stringify(jW.frames.map((f) => f.cpuMs)));
    // ---- v2h: the two-pass kernel through a fake of makeTwoPassHandle (its own method names: writeLuma, dispatch(mode), readOut)
    const mkTwoPass = (log, { throwAt = -1 } = {}) => (a) => {
        let tick = 0, disp = 0, read = -1; const me = { args: a, log: [] }; log.push(me);
        return { now: () => tick++, async build() { me.log.push("build"); }, async upload() { me.log.push("upload"); }, writeLuma(data) { me.log.push({ luma: Float32Array.from(data) }); },
            async dispatch(mode) { me.log.push("dispatch:" + mode); if (disp++ === throwAt) throw new Error("the device rejected the two-pass dispatch (a test)"); }, async readOut() { me.log.push("readOut"); if (disp - 1 <= read) throw new Error("a readOut with no dispatch before it"); read = disp - 1; return rawFrames[read]; },
            async readPano() { me.log.push("readPano"); return []; }, resetOut() { me.log.push("resetOut"); }, destroy() { me.log.push("destroy"); } };
    };
    const logP = [], logPh = [], Pr = await E.runGpuFlight({ cubes, views, kernels: ["twopass"], device: dev, handleFactory: mkFactory(logPh), twoPassFactory: mkTwoPass(logP) });
    const seqP = logP.length === 1 ? logP[0].log.map((x) => (typeof x === "string" ? x : "writeLuma")) : [];
    ok("twopass over three frames: the two-pass factory is called ONCE (the generic one never), then build, upload, and per frame writeLuma, dispatch in mode both-parallel, readOut, then destroy",
        holds(() => logP.length === 1 && logPh.length === 0 && E.TWOPASS_MODE === "both-parallel" && seqP.join(",") === "build,upload,writeLuma,dispatch:both-parallel,readOut,writeLuma,dispatch:both-parallel,readOut,writeLuma,dispatch:both-parallel,readOut,destroy"), seqP.join(","));
    ok("the two-pass factory gets the device's dev, U and M, frame 0's cube and pose, and the bench's axes; each writeLuma carries THAT frame's packed luminance",
        holds(() => { const a = logP[0].args, w = logP[0].log.filter((x) => typeof x !== "string"); return a.dev === dev.dev && a.U === dev.U && a.M === dev.M && a.cube === cubes[0] && a.P === views[0].P && sameArr(Array.from(a.axes), Array.from(axes)) && w.length === 3 && w.every((x, i) => sameArr(Array.from(x.luma), Array.from(G.packLuma(cubes[i])))); }));
    ok("a faithful two-pass answer reads as no error in every frame, all 3n words written, and the result is filed under `twopass` alone",
        holds(() => Object.keys(Pr.kernels).join() === "twopass" && Pr.kernels.twopass.frames.length === 3 && Pr.kernels.twopass.frames.every((f) => f.acc.max < 1e-5 && f.acc.same === 1 && f.wrote === 3 * N)));
    const logPa = [], logPha = [], Pa = await E.runGpuFlight({ cubes, views, kernels: E.kernelIds("all"), device: dev, handleFactory: mkFactory(logPha), twoPassFactory: mkTwoPass(logPa) });
    ok("--kernel all runs first, tables and twopass in that order: two generic handles (first's code, then tables') and one two-pass handle",
        holds(() => sameArr(E.kernelIds("all"), ["first", "tables", "twopass"]) && sameArr(E.kernelIds("both"), ["first", "tables"]) && sameArr(E.kernelIds("twopass"), ["twopass"]) && logPha.length === 2 && logPha[0].code === G.GATHER_WGSL && logPha[1].code === G.GATHER_TABLES_WGSL && logPa.length === 1 && Object.keys(Pa.kernels).join() === "first,tables,twopass"));
    const logPt = []; let thrownP = null;
    try { await E.runGpuFlight({ cubes, views, kernels: ["twopass"], device: dev, twoPassFactory: mkTwoPass(logPt, { throwAt: 1 }) }); } catch (e) { thrownP = e; }
    ok("a two-pass dispatch that throws (frame 1) comes out with its own message, after the handle is destroyed once, and after one readOut only",
        holds(() => thrownP && /two-pass dispatch \(a test\)/.test(thrownP.message) && logPt[0].log.filter((x) => x === "destroy").length === 1 && logPt[0].log.filter((x) => x === "readOut").length === 1));
    const turnedP = views.map((v, i) => (i === 1 ? { t: v.t, P: V.makePose({ eye: v.P.eye, forward: [0.3, 0.1, -0.9], rollDeg: 10 }) } : v)), logPr = []; let thrownR = null;
    try { await E.runGpuFlight({ cubes, views: turnedP, kernels: ["twopass"], device: dev, twoPassFactory: mkTwoPass(logPr) }); } catch (e) { thrownR = e; }
    ok("a flight that TURNS is refused for twopass too (its uniform holds the pose), before the two-pass factory is ever called",
        holds(() => thrownR && /uniform differs/.test(thrownR.message) && logPr.length === 0), thrownR ? thrownR.message.slice(0, 120) : "not refused");
    ok("kernelSpec twopass: the two-pass module's own uniform for frame 0's cube and pose; options take twopass and all",
        holds(() => { const sp = E.kernelSpec("twopass", cubes[0], views[0].P, axes); return sameArr(Array.from(sp.uniform), Array.from(T.packUniformTwoPass(cubes[0], views[0].P, N, {}))) && sameArr(E.KERNEL_CHOICES, ["first", "tables", "twopass", "both", "all"]); }));
    ok("the loop section ran to its end without an exception", true);
} catch (e) { ok("the loop section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }

// ============================================================================================================================================
sec("5. THE DEVICE (when this machine has one)");
const od = await openDevice({ say: console.log });
if (od.skipped) ok("no node-webgpu device on this machine: the device rows are not run, and this says so (the rows above and the command's stubbed rows are the whole gate here)", true, "SKIP: " + od.reason);
else {
    try {
        const calls = { createComputePipelineAsync: 0, createShaderModule: 0, createBuffer: 0 };
        const counted = new Proxy(od.dev, { get(t, p) { const v = t[p]; return typeof v === "function" ? (...a) => { if (p in calls) calls[p]++; return v.apply(t, a); } : v; } });
        const dev = { ...od, dev: counted }, axes = benchAxes(), N = axes.length / 3, fl = E.flightViews({ pose: "p1", frames: 3, approach: 0.6 }), base = noiseCube(32), scales = [1, 0.6, 0.3], cubes = scales.map((s) => scaledCube(base, s));
        const count = async (k, kernels = ["first", "tables"]) => { for (const c of Object.keys(calls)) calls[c] = 0; const r = await E.runGpuFlight({ cubes: cubes.slice(0, k), views: fl.views.slice(0, k), device: dev, kernels }); return { r, ...calls }; };
        const one = await count(1), three = await count(3), R = three.r;
        ok("the pipeline and the shader are made once per kernel however long the flight is (2 and 2 for both kernels, for 1 frame and for 3)", one.createComputePipelineAsync === 2 && one.createShaderModule === 2 && three.createComputePipelineAsync === 2 && three.createShaderModule === 2, `1 frame: ${one.createComputePipelineAsync}/${one.createShaderModule}; 3 frames: ${three.createComputePipelineAsync}/${three.createShaderModule}`);
        ok("and no buffer is made per frame: 3 frames made exactly as many buffers as 1", three.createBuffer === one.createBuffer && one.createBuffer > 0, `1 frame: ${one.createBuffer}; 3 frames: ${three.createBuffer}`);
        for (const id of ["first", "tables"]) {
            const fr = R.kernels[id].frames;
            ok(`${id} kernel: every frame wrote every word it owns (3 x ${N}) and left the 3 spare words alone`, fr.every((f) => f.wrote === 3 * N && f.pad.length === 3 && f.pad.every((p) => p === LIVENESS_SENTINEL)), fr.map((f) => f.wrote).join(","));
            ok(`${id} kernel: on every frame no cell is further than 3 percent of full scale from the CPU's (the bench's bound; the tighter bounds are printed as forecasts)`, fr.every((f) => f.acc.max <= 3), fr.map((f) => f.acc.max.toFixed(3)).join(","));
            const g = fr.map((f) => f.gpu.values), lin = [1, 2].map((k) => { let m = 0; for (let i = 0; i < 2 * R.nEye; i++) m = Math.max(m, Math.abs(g[k][i] - scales[k] * g[0][i])); return m; });
            ok(`${id} kernel: frame k's numbers follow frame k's CUBE: the gather is linear in the luminance, so a cube scaled by 0.6 and by 0.3 gives 0.6 and 0.3 times frame 0's numbers (worst cell off by ${lin.map((x) => x.toExponential(1)).join(" and ")})`, lin.every((x) => x < 1e-4) && g[0].some((x) => x > 0.05) && !sameArr(Array.from(g[0]), Array.from(g[1])));
        }
        // v2h: the two-pass kernel resident on the flight -- the real makeTwoPassHandle, counted the same way
        const one2 = await count(1, ["twopass"]), three2 = await count(3, ["twopass"]), R2 = three2.r, f2 = R2.kernels.twopass.frames;
        ok("twopass: its three pipelines (the panorama and both gather variants, built by makeTwoPassHandle) and shaders are made once however long the flight is, and no buffer is made per frame",
            one2.createComputePipelineAsync === 3 && one2.createShaderModule === 3 && three2.createComputePipelineAsync === 3 && three2.createShaderModule === 3 && three2.createBuffer === one2.createBuffer && one2.createBuffer > 0,
            `1 frame: ${one2.createComputePipelineAsync}/${one2.createShaderModule}/${one2.createBuffer}; 3 frames: ${three2.createComputePipelineAsync}/${three2.createShaderModule}/${three2.createBuffer}`);
        ok(`twopass kernel: every frame wrote every word it owns (3 x ${N}) and left the 3 spare words alone`, f2.every((f) => f.wrote === 3 * N && f.pad.length === 3 && f.pad.every((p) => p === LIVENESS_SENTINEL)), f2.map((f) => f.wrote).join(","));
        ok("twopass kernel: on every frame no cell is further than 3 percent of full scale from the CPU's (the bench's bound; H1's tighter bounds are printed as forecasts)", f2.every((f) => f.acc.max <= 3), f2.map((f) => f.acc.max.toFixed(3)).join(","));
        { const g = f2.map((f) => f.gpu.values), lin = [1, 2].map((k) => { let m = 0; for (let i = 0; i < 2 * R2.nEye; i++) m = Math.max(m, Math.abs(g[k][i] - scales[k] * g[0][i])); return m; });
          ok(`twopass kernel: frame k's numbers follow frame k's CUBE (rewritten luminance, a panorama rebuilt each frame): 0.6 and 0.3 times frame 0's (worst cell off by ${lin.map((x) => x.toExponential(1)).join(" and ")})`, lin.every((x) => x < 1e-4) && g[0].some((x) => x > 0.05) && !sameArr(Array.from(g[0]), Array.from(g[1]))); }
        ok("twopass kernel: on every frame its counts are the tables kernel's in every cell (the two share one table, so this is H3's mechanism, here on the noise cube)", holds(() => f2.every((f, i) => sameArr(Array.from(f.gpu.pixels), Array.from(R.kernels.tables.frames[i].gpu.pixels)))));
        const solo = await G.gatherGpuTables(runWgslComputeNative, cubes[2], fl.views[2].P, axes), res = R.kernels.tables.frames[2].gpu;
        ok("the resident handle's answer on the LAST frame (a rewritten luminance, a pipeline used three times) equals the single-shot runner's on that cube, bit for bit: values, counts and weights", holds(() => solo.ok && sameArr(Array.from(res.values), Array.from(solo.values)) && sameArr(Array.from(res.pixels), Array.from(solo.pixels)) && sameArr(Array.from(res.weight), Array.from(solo.weight))), solo.ok ? "" : solo.reason);
        ok("straight ahead (the last axis, y exactly +0): on the noise cube the tables kernel finds the CPU's pixels there, within 1, on every frame", R.kernels.tables.frames.every((f) => Math.abs(f.acc.ahead.gpuPixels - f.acc.ahead.cpuPixels) <= 1 && f.acc.ahead.cpuPixels > 0));
        // F6 is registered at size 256: the tables kernel, resident, three frames of the noise cube (the timing does not depend on the content), the median frame against the CPU path's median
        const big = noiseCube(256), F6 = await E.runGpuFlight({ cubes: [1, 0.8, 0.6].map((s) => scaledCube(big, s)), views: fl.views, kernels: ["tables"], device: od });
        const f6 = E.forecastRows({ pose: "p1", size: 256, frames: 3, ran: F6 }).find((x) => x.id === "F6");
        ok("F6's run produced three timed frames of the tables kernel and three timed CPU frames at size 256", holds(() => F6.kernels.tables.frames.length === 3 && F6.kernels.tables.frames.every((f) => f.ms.e2e > 0 && Number.isFinite(f.ms.e2e)) && F6.cpu.every((c) => c.ms > 0)));
        say(`${od.named.software ? "SOFTWARE adapter, a CPU's times: " : "adapter "}${od.named.name}`);
        say(`forecast F6 (size 256, 3 frames of the noise cube, resident, the registered reading): ${E.verdictOf(f6)} -- ${f6.text}`);
        for (const id of ["first", "tables"]) say(`size 32 noise, 3 frames, ${id} kernel against the CPU gather: ${R.kernels[id].frames.map((f) => `median ${f.acc.median.toFixed(5)} p95 ${f.acc.p95.toFixed(4)} max ${f.acc.max.toFixed(4)} (ahead ${f.acc.ahead.gpuPixels}/${f.acc.ahead.cpuPixels})`).join("; ")}`);
        try { od.dev.destroy(); } catch { /* exiting */ }
        ok("the device section ran to its end without an exception", true);
    } catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
}

// ============================================================================================================================================
sec("6. THE COMMAND");
const hk = path.join(tmp, "hook"); fs.mkdirSync(hk, { recursive: true });
{
    // A loader hook that swaps webgpuHarness.mjs for a stub (synthetic noise cubes, no browser) and, in one mode, headlessGpu.mjs's skip reason; everything else of the command runs as it is.
    const stubHarness = path.join(hk, "harness-stub.mjs"), stubGpu = path.join(hk, "gpu-stub.mjs"), hooks = path.join(hk, "hooks.mjs"), reg = path.join(hk, "register.mjs");
    const u = (p, q = "") => JSON.stringify(pathToFileURL(p).href + q);   // the query goes on AFTER the conversion: pathToFileURL turns a ? in the path into %3F
    fs.writeFileSync(stubHarness, `import fs from "node:fs";
import * as V from ${u(path.join(ENG, "brain", "flyEngineView.mjs"))};
import { noiseCube } from ${u(path.join(HERE, "flyGatherBench.mjs"))};
const mode = process.env.FLYGPU_STUB || "ok";
export function webgpuSkipReason() { return mode === "nopath" ? "stub: this machine has no render path" : null; }
export async function runInEngineOrigin(o) {
    if (process.env.FLYGPU_MARK) fs.writeFileSync(process.env.FLYGPU_MARK, JSON.stringify({ size: o.args.size, backend: o.args.backend, eyes: o.args.eyes, ball: o.args.scene.balls[0], ground: o.args.scene.ground, timeoutMs: o.timeoutMs }));
    if (mode === "norun") return { ok: false, reason: "stub: the page did not run", result: { errs: [], cubes: [] } };
    if (mode === "errs") return { ok: true, result: { errs: ["stub: a device error"], cubes: [] } };
    const a = o.args, cubes = a.eyes.map((e, i) => { const size = mode === "mixed" && i === 1 ? a.size * 2 : a.size, c = noiseCube(size); return V.packCube({ size, faces: c.faces.map((f) => f.map((x) => x * (1 - 0.25 * i))) }); });
    return { ok: true, result: { errs: [], cubes } };
}
`);
    fs.writeFileSync(stubGpu, `import * as R from ${u(path.join(HERE, "headlessGpu.mjs"), "?real")};
export * from ${u(path.join(HERE, "headlessGpu.mjs"), "?real")};
export function headlessGpuSkipReason(...a) { return process.env.FLYGPU_NODEVICE ? "stub: no node-webgpu device here" : R.headlessGpuSkipReason(...a); }
`);
    fs.writeFileSync(hooks, `export async function resolve(spec, ctx, next) {
    if (/(^|\\/)webgpuHarness\\.mjs$/.test(spec)) return { url: ${u(stubHarness)}, shortCircuit: true };
    if (/(^|\\/)headlessGpu\\.mjs$/.test(spec)) return { url: ${u(stubGpu)}, shortCircuit: true };
    return next(spec, ctx);
}\n`);
    fs.writeFileSync(reg, `import { register } from "node:module"; register(${u(hooks)});\n`);
    const run = (args, env = {}) => { const r = spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 200000 }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
    const hrun = (args, env = {}) => { const r = spawnSync(process.execPath, ["--import", pathToFileURL(reg).href, CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 200000, env: { ...process.env, ...env } }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
    const ls = (d) => (fs.existsSync(d) ? fs.readdirSync(d).sort() : []);

    // ---- the refusals and the dry run, through the real command (nothing is rendered: they come first)
    const dry = run([]);
    ok("with no options it says what it would do, draws nothing and exits 0", dry.status === 0 && /would draw the engine's field/.test(dry.stdout) && /Nothing was drawn/.test(dry.stdout), `exit ${dry.status}`);
    const o1 = path.join(tmp, "r1"), noOut = run(["--frames", "2"]), badK = run(["--out", o1, "--kernel", "third"]), typo = run(["--out", o1, "--kernle", "both"]), inside = run(["--out", o1, "--frames", "3", "--approach", "0.8"]);
    ok("--out missing is refused by name (exit 2)", noOut.status === 2 && /--out is needed/.test(noOut.stderr), noOut.stderr.trim().slice(0, 100));
    ok("a bad --kernel is refused by name (exit 2) and writes nothing", badK.status === 2 && /--kernel third/.test(badK.stderr) && !fs.existsSync(o1), badK.stderr.trim().slice(0, 100));
    ok("a misspelt option is refused with the nearest named (exit 2), and writes nothing", typo.status === 2 && /did you mean --kernel/.test(typo.stderr) && !fs.existsSync(o1), typo.stderr.trim().slice(0, 100));
    ok("a flight that would end inside the ball is refused by name (exit 2) with the surface's fraction, and writes nothing", inside.status === 2 && /puts the eye inside the ball/.test(inside.stderr) && /0\.750/.test(inside.stderr) && !fs.existsSync(o1), inside.stderr.trim().slice(0, 100));

    // ---- the exit-3 paths, each writing nothing
    const e3 = (mode, env, sub) => { const out = path.join(tmp, "e3-" + sub), mark = path.join(tmp, "mark-" + sub), r = hrun(["--out", out, "--size", "32", "--frames", "2"], { FLYGPU_STUB: mode, FLYGPU_MARK: mark, ...env }); return { r, out, mark }; };
    const bo = e3("nopath", { FLYGPU_NODEVICE: "1" }, "bo");   // ADDED AFTER THE SWEEP (C23 was 0 red): with neither a render path nor a device the render path is what is named, and no device is asked for first
    const np = e3("nopath", {}, "np"), nd = e3("ok", { FLYGPU_NODEVICE: "1" }, "nd"), nr = e3("norun", {}, "nr"), er = e3("errs", {}, "er"), mx = e3("mixed", {}, "mx");
    ok("a machine with no render path: exit 3 (not 2, not a silent 0), says why, writes nothing, never asks for a render", np.r.status === 3 && /no render path on this machine: stub: this machine has no render path/.test(np.r.stderr) && !fs.existsSync(np.out) && !fs.existsSync(np.mark), `${np.r.status} ${np.r.stderr.trim().slice(0, 100)}`);
    ok("a machine with a render path and NO node-webgpu device: exit 3, says why, writes nothing, and does not render first (the check is before the long part)", nd.r.status === 3 && /no node-webgpu device on this machine: stub: no node-webgpu device here/.test(nd.r.stderr) && !fs.existsSync(nd.out) && !fs.existsSync(nd.mark), `${nd.r.status} ${nd.r.stderr.trim().slice(0, 110)}`);
    ok("with NEITHER a render path nor a node-webgpu device, the render path is the one named (exit 3, the device not mentioned: the check that costs nothing comes first), and nothing is written", bo.r.status === 3 && /no render path on this machine/.test(bo.r.stderr) && !/no node-webgpu device/.test(bo.r.stderr) && !fs.existsSync(bo.out) && !fs.existsSync(bo.mark), `${bo.r.status} ${bo.r.stderr.trim().slice(0, 110)}`);
    ok("a render that did not run: exit 3, the reason said, nothing written", nr.r.status === 3 && /the engine's render did not run: stub: the page did not run/.test(nr.r.stderr) && !fs.existsSync(nr.out) && fs.existsSync(nr.mark), `${nr.r.status} ${nr.r.stderr.trim().slice(0, 100)}`);
    ok("a render whose device reported errors: exit 3, the error said, nothing written", er.r.status === 3 && /the device reported errors: stub: a device error/.test(er.r.stderr) && !fs.existsSync(er.out), `${er.r.status} ${er.r.stderr.trim().slice(0, 100)}`);
    ok("a flight whose frames do not share a uniform (the second cube twice the size): exit 3, the GPU gather did not run, the uniform named, nothing written", mx.r.status === 3 && /the GPU gather did not run: runGpuFlight: frame 1's uniform differs from frame 0's/.test(mx.r.stderr) && !fs.existsSync(mx.out), `${mx.r.status} ${mx.r.stderr.trim().slice(0, 130)}`);

    // ---- a run through the stub: the files, the json, the pictures
    const out = path.join(tmp, "s1"), s = hrun(["--out", out, "--name", "s", "--size", "32", "--frames", "2", "--pose", "p1"], {});
    const files = ls(out), want = []; for (let i = 0; i < 2; i++) { for (const side of ["left", "right"]) { want.push(`s-f${i}-cpu-${side}.svg`); for (const k of ["first", "tables"]) { want.push(`s-f${i}-${k}-${side}.svg`); want.push(`s-f${i}-${k}-diff-${side}.svg`); } } } want.push("s-gpu.json"); want.sort();
    ok("a two-frame run exits 0 and writes, per frame, the CPU's two pictures and for each kernel its two and two difference pictures (10 a frame), and one json: 21 files", s.status === 0 && files.join() === want.join() && files.length === 21, s.status === 0 ? `${files.length} files` : s.stderr.trim().slice(0, 200));
    ok("it says how many files it wrote, prints both kernels' headings and a verdict (HELD or MISSED) for each of the six forecasts, with the caveat that a 2-frame size-32 run is not the registered configuration", /wrote 21 files into/.test(s.stdout) && /kernel first: pipeline built once/.test(s.stdout) && /kernel tables: pipeline built once/.test(s.stdout) && ["F1", "F2", "F3", "F4", "F6", "F7"].every((id) => new RegExp(`forecast ${id}: (HELD|MISSED)`).test(s.stdout)) && /not the registered configuration \(p1, 4 frames, size 128\): this run is p1, 2 frames, size 32/.test(s.stdout));
    const J = fs.existsSync(path.join(out, "s-gpu.json")) ? rd(path.join(out, "s-gpu.json")) : null, fl2 = E.flightViews({ pose: "p1", frames: 2, approach: 0.6 });
    ok("the json: 757 cells, two frames, both kernels, 757 values an eye for the CPU and for each kernel; the flight (backend, size, pose, ball, approach), the adapter named, the software flag, the diff scale 1", holds(() => J.n === 757 && J.frames.length === 2 && sameArr(J.kernels, ["first", "tables"]) && J.frames.every((f) => f.cpu.right.length === 757 && f.cpu.left.length === 757 && ["first", "tables"].every((k) => f.kernels[k].right.length === 757 && f.kernels[k].left.length === 757)) && J.backend === "webgpu" && J.size === 32 && J.pose === "p1" && J.ballDist === 6 && J.approach === 0.6 && typeof J.adapter === "string" && J.adapter.length > 0 && typeof J.software === "boolean" && J.diffScale === 1));
    ok("the json's flight is the flight: each frame's eye and t are flightViews' own, to 1e-12", holds(() => J.frames.every((f, i) => f.eye.every((e, k) => near(e, fl2.views[i].P.eye[k], 1e-12)) && near(f.t, fl2.views[i].t, 1e-12))));
    ok("the json's scale is the largest CPU value of the flight over both eyes and both frames (read here independently), and every CPU value is at or below it", holds(() => { const all = J.frames.flatMap((f) => [...f.cpu.right, ...f.cpu.left]), mx2 = Math.max(...all); return J.scale === mx2 && mx2 > 0.05 && all.every((x) => x <= J.scale); }));
    ok("the json carries each kernel's comparison (acc with the median, p95, max and the straight-ahead counts), its worst cells, how many words it wrote, and the times of the frame, and the CPU path's time", holds(() => J.frames.every((f) => f.cpuMs > 0 && ["first", "tables"].every((k) => { const x = f.kernels[k]; return Number.isFinite(x.acc.median) && Number.isFinite(x.acc.p95) && Number.isFinite(x.acc.max) && Number.isFinite(x.acc.ahead.cpuPixels) && x.worst.length === 5 && x.wrote === 3 * 1515 && x.ms.e2e > 0; }))));
    ok("the json's numbers are the ones the CPU gather gives (recomputed here from the same synthetic cubes the stub drew: a size-32 noise cube scaled by 1 then 0.75, quantised to 8 bits as the real capture is): the first CPU cell of each frame to 1e-9", holds(() => {
        const cubes = [1, 0.75].map((sc) => V.unpackCube(V.packCube(scaledCube(noiseCube(32), sc)))), ax = benchAxes();
        return [0, 1].every((i) => { const r = G.gatherCpu(cubes[i], fl2.views[i].P, ax); return sameArr(J.frames[i].cpu.right, Array.from(r.values.slice(0, 757))) && sameArr(J.frames[i].cpu.left, Array.from(r.values.slice(757, 1514))); });
    }));
    // the pictures: regenerated from the json by the eye module's own function (same arguments, same bytes), and their fills read back against numbers computed independently here
    const eyeR = F.makeEye(), eyeL = F.mirrorEye(eyeR), svgOf = (f) => fs.readFileSync(path.join(out, f), "utf8"), fills = (t) => (t.match(/<polygon[^>]*fill="#([0-9a-f]{6})"/g) || []).map((m) => m.match(/#([0-9a-f]{6})/)[1]);
    const hex2 = (v) => { const h = Math.max(0, Math.min(255, Math.round(v))).toString(16), p = h.length < 2 ? "0" + h : h; return p + p + p; };   // a grey as the picture writes it: #rrggbb with the three equal
    ok("the CPU picture of frame 1, right eye, is the eye module's picture of the json's CPU values at the json's scale (the same bytes), titled as a CPU picture", holds(() => svgOf("s-f1-cpu-right.svg") === F.eyeSvg(eyeR, J.frames[1].cpu.right, { lo: 0, hi: J.scale, pitchDeg: F.EYE.pitchDeg, title: "cpu right eye, s frame 1" }) + "\n"));
    ok("the left eye's picture uses the MIRRORED eye (the left cells' plane positions), not the right's", holds(() => svgOf("s-f1-cpu-left.svg") === F.eyeSvg(eyeL, J.frames[1].cpu.left, { lo: 0, hi: J.scale, pitchDeg: F.EYE.pitchDeg, title: "cpu left eye, s frame 1" }) + "\n" && svgOf("s-f1-cpu-left.svg") !== F.eyeSvg(eyeR, J.frames[1].cpu.left, { lo: 0, hi: J.scale, pitchDeg: F.EYE.pitchDeg, title: "cpu left eye, s frame 1" }) + "\n"));
    ok("a kernel's picture is the same picture of ITS values at the CPU's scale (so it sits beside the CPU's), titled with the kernel's name", holds(() => ["first", "tables"].every((k) => svgOf(`s-f0-${k}-right.svg`) === F.eyeSvg(eyeR, J.frames[0].kernels[k].right, { lo: 0, hi: J.scale, pitchDeg: F.EYE.pitchDeg, title: `${k} kernel right eye, s frame 0` }) + "\n")));
    ok("each picture is 757 hexagons", holds(() => files.filter((f) => f.endsWith(".svg")).every((f) => (svgOf(f).match(/<polygon/g) || []).length === 757)));
    const diffFill = (k, i, side) => J.frames[i].kernels[k][side].map((g, c) => hex2(255 * Math.min(1, Math.abs(g - J.frames[i].cpu[side][c]) / 0.01)));
    ok("a difference picture's fills are |GPU - CPU| over 1 percent of full scale, LINEAR, read back cell by cell from the file (frame 1, both kernels, both eyes), not an autoscaled picture", holds(() => ["first", "tables"].every((k) => ["right", "left"].every((side) => sameArr(fills(svgOf(`s-f1-${k}-diff-${side}.svg`)), diffFill(k, 1, side))))));
    ok("a difference picture says so in its title: white is 1 percent of full scale, grey is linear, and it names the kernel, the eye and the frame", holds(() => /<title>\|tables kernel - cpu\| left eye, s frame 1: white is 1 percent of full scale, grey is linear<\/title>/.test(svgOf("s-f1-tables-diff-left.svg"))));
    ok("the difference pictures carry information: the first kernel's has at least one non-black cell on a noise cube, and not every cell is the same grey", holds(() => { const f = fills(svgOf("s-f1-first-diff-right.svg")); return f.some((x) => x !== "000000") && new Set(f).size > 3; }));
    // --diff-scale changes only the difference pictures
    const out5 = path.join(tmp, "s5"), s5 = hrun(["--out", out5, "--name", "s", "--size", "32", "--frames", "2", "--pose", "p1", "--diff-scale", "5"], {});
    const svgOf5 = (f) => fs.readFileSync(path.join(out5, f), "utf8");
    ok("--diff-scale 5 changes the difference pictures (white is now 5 percent, said in the title, the fills five times dimmer) and nothing else: the CPU's and the GPU's pictures are the same bytes as before", holds(() => s5.status === 0 && /white is 5 percent of full scale/.test(svgOf5("s-f1-first-diff-right.svg")) && svgOf5("s-f1-first-diff-right.svg") !== svgOf("s-f1-first-diff-right.svg") && svgOf5("s-f1-cpu-right.svg") === svgOf("s-f1-cpu-right.svg") && svgOf5("s-f1-tables-right.svg") === svgOf("s-f1-tables-right.svg") && sameArr(fills(svgOf5("s-f1-first-diff-right.svg")), J.frames[1].kernels.first.right.map((g, c) => hex2(255 * Math.min(1, Math.abs(g - J.frames[1].cpu.right[c]) / 0.05)))) && rd(path.join(out5, "s-gpu.json")).diffScale === 5));
    // --kernel
    const oT = path.join(tmp, "sT"), sT = hrun(["--out", oT, "--name", "t", "--size", "32", "--frames", "2", "--kernel", "tables"], {}), oF = path.join(tmp, "sF"), sF = hrun(["--out", oF, "--name", "t", "--size", "32", "--frames", "1", "--kernel", "first"], {});
    ok("--kernel tables: only the CPU's and the tables kernel's pictures (no `first` file), a json listing one kernel, F2, F3 and F7 printed as n/a with their reason, F1, F4 and F6 graded", holds(() => { const f = ls(oT), j = rd(path.join(oT, "t-gpu.json")); return sT.status === 0 && f.length === 2 * 6 + 1 && !f.some((x) => /first/.test(x)) && sameArr(j.kernels, ["tables"]) && !("first" in j.frames[0].kernels) && ["F2", "F3", "F7"].every((id) => new RegExp(`forecast ${id}: n/a -- not graded`).test(sT.stdout)) && ["F1", "F4", "F6"].every((id) => new RegExp(`forecast ${id}: (HELD|MISSED)`).test(sT.stdout)) && !/kernel first: pipeline/.test(sT.stdout); }), sT.stderr.slice(0, 150));
    const oP = path.join(tmp, "sP"), sP = hrun(["--out", oP, "--name", "t", "--size", "32", "--frames", "2", "--kernel", "twopass"], {});
    ok("--kernel twopass (v2h): the CPU's and the two-pass kernel's pictures only, a json listing one kernel, F1 to F4, F6 and F7 n/a (none of them is about twopass; F5 is the gate's own), H1, H2 and H5 graded, H3, H4 and H6 n/a (no tables kernel)",
        holds(() => { const f = ls(oP), j = rd(path.join(oP, "t-gpu.json")); return sP.status === 0 && f.length === 2 * 6 + 1 && !f.some((x) => /first|tables/.test(x)) && f.filter((x) => /twopass/.test(x)).length === 2 * 4 && sameArr(j.kernels, ["twopass"])
            && ["H1", "H2", "H5"].every((id) => new RegExp(`forecast ${id}: (HELD|MISSED)`).test(sP.stdout)) && ["H3", "H4", "H6", "F1", "F2", "F3", "F4", "F6", "F7"].every((id) => new RegExp(`forecast ${id}: n/a`).test(sP.stdout)); }), sP.stderr.slice(0, 150));
    ok("--kernel first with one frame: the first kernel's pictures only, one json kernel; F4 and F7 n/a (nothing to compare along), F1 and F6 n/a (no tables kernel)", holds(() => { const f = ls(oF), j = rd(path.join(oF, "t-gpu.json")); return sF.status === 0 && f.length === 1 * 6 + 1 && !f.some((x) => /tables/.test(x)) && sameArr(j.kernels, ["first"]) && ["F1", "F4", "F6", "F7"].every((id) => new RegExp(`forecast ${id}: n/a`).test(sF.stdout)) && /forecast F2: (HELD|MISSED)/.test(sF.stdout); }), sF.stderr.slice(0, 150));
    // ADDED BEFORE THE SWEEP (gaps seen while planning it): what the command hands the render, a backend other than the default, an --out that needs making several folders deep, the software flag against the adapter's name
    const outN = path.join(tmp, "a", "b", "c"), markN = path.join(tmp, "markN"), sN = hrun(["--out", outN, "--name", "w", "--size", "48", "--frames", "2", "--pose", "p1", "--ball-dist", "8", "--approach", "0.5", "--backend", "webgl2", "--kernel", "tables"], { FLYGPU_MARK: markN });
    const flN = E.flightViews({ pose: "p1", ballDist: 8, frames: 2, approach: 0.5 });
    ok("an --out several folders deep is made (a/b/c), and the run with --backend webgl2 and --ball-dist 8 exits 0", sN.status === 0 && fs.existsSync(path.join(outN, "w-gpu.json")), sN.stderr.trim().slice(0, 150));
    ok("what the command hands the render is the flight: the size asked (48), the backend asked (webgl2, not the default), one eye per frame at the flight's own eyes (1e-12), the ball's centre and radius at 8 cm, the ground on", holds(() => { const a = rd(markN); return a.size === 48 && a.backend === "webgl2" && a.eyes.length === 2 && a.eyes.every((e, i) => e.every((x, k) => near(x, flN.views[i].P.eye[k], 1e-12))) && a.ball.c.every((x, k) => near(x, flN.ball.c[k], 1e-12)) && a.ball.r === 1.5 && a.ground === true && a.timeoutMs >= 60000; }));
    ok("and its json records that flight: backend webgl2, size 48, pose p1, the ball 8 cm off, approach 0.5", holds(() => { const j = rd(path.join(outN, "w-gpu.json")); return j.backend === "webgl2" && j.size === 48 && j.pose === "p1" && j.ballDist === 8 && j.approach === 0.5; }));
    ok("the json's software flag is the adapter name's own (a software rasteriser by name: swiftshader, llvmpipe, lavapipe, software rasterizer, basic render), and the name is a non-empty string", holds(() => typeof J.adapter === "string" && J.adapter.length > 0 && J.software === /swiftshader|llvmpipe|softwarerasterizer|microsoft basic render|lavapipe/i.test(J.adapter)), `${J && J.adapter} ${J && J.software}`);
    // the report the command prints is the report formatReport makes from the json's numbers: the six verdicts, recomputed here from the json, are the ones printed
    ok("every verdict the command printed is the verdict forecastRows gives for the numbers in its own json (the printed forecast is freshly computed from what was measured)", holds(() => {
        const ran = { n: 1515, nEye: 757, cpu: J.frames.map((f) => ({ ms: f.cpuMs })), kernels: Object.fromEntries(J.kernels.map((k) => [k, { buildMs: 0, uploadMs: 0, frames: J.frames.map((f) => ({ acc: f.kernels[k].acc, ms: f.kernels[k].ms })) }])) };
        const rows = E.forecastRows({ pose: J.pose, size: J.size, frames: J.frames.length, software: J.software, ran });
        // v2h: six of section 10 and eleven of section 18 (H1 to H6, R1 to R5; H8 is the gate's) -- this run has no twopass kernel, so the eleven are n/a, printed with their reason
        return rows.length === 17 && rows.every((r) => new RegExp(`forecast ${r.id}: ${E.verdictOf(r).replace("/", "\\/")} -- `).test(s.stdout));
    }));
    ok("the command's source ends the process with exitCleanly (Dawn's teardown aborts a process that touched a device and exits by itself), never a bare process.exit", holds(() => { const src = fs.readFileSync(CMD, "utf8").replace(/\/\/.*$/gm, ""); return /exitCleanly\(/.test(src) && !/process\.exit\(/.test(src); }));
}

// ---- the real flight, through the engine's own render in a headless browser
const skip = webgpuSkipReason();
if (skip) ok("the engine's render path is available here (a gate that cannot render cannot grade the real flight; the stubbed rows above are the whole command's gate on this machine)", true, "SKIP: " + skip);
else {
    try {
        const run = (cmd, args) => { const r = spawnSync(process.execPath, [cmd, ...args], { cwd: ENG, encoding: "utf8", timeout: 240000 }); return { status: r.status, stdout: r.stdout || "", stderr: r.stderr || "" }; };
        // v2h: the registered flight runs ALL three kernels now (register 18): 4 frames x (2 CPU + 3 kernels x 4) pictures and the json
        const out = path.join(tmp, "real"), r = run(CMD, ["--out", out, "--name", "q", "--size", String(E.REGISTERED.size), "--frames", String(E.REGISTERED.frames), "--pose", E.REGISTERED.pose, "--kernel", "all"]);
        ok("the registered flight (p1, 4 frames, size 128, all three kernels) through the engine's own render exits 0 and writes 4 x 14 pictures and the json", r.status === 0 && fs.existsSync(out) && fs.readdirSync(out).length === 57, r.status === 0 ? "" : r.stderr.trim().slice(0, 200));
        const J = fs.existsSync(path.join(out, "q-gpu.json")) ? rd(path.join(out, "q-gpu.json")) : null;
        if (J) {
            ok("its json has 4 frames of 757 cells an eye for the CPU and all three kernels, on the webgpu render, at size 128", holds(() => J.frames.length === 4 && J.size === 128 && J.backend === "webgpu" && sameArr(J.kernels, ["first", "tables", "twopass"]) && J.frames.every((f) => f.cpu.right.length === 757 && f.kernels.first.left.length === 757 && f.kernels.tables.right.length === 757 && f.kernels.twopass.left.length === 757)));
            ok("and the engine's flight is a flight: the CPU numbers change from frame to frame (the ball grows and the ground flows past: frame 3 is not frame 0)", holds(() => !sameArr(J.frames[0].cpu.right, J.frames[3].cpu.right) && Math.max(...J.frames[3].cpu.right) > 0.05));
            ok("no registered caveat is printed: this IS the registered configuration, so each of F1 to F4, F6 and F7 is graded without 'not the registered configuration'", holds(() => !/not the registered configuration/.test(r.stdout) && ["F1", "F2", "F3", "F4", "F6", "F7", "H1", "H2", "H3", "H4", "H5"].every((id) => new RegExp(`forecast ${id}: (HELD|MISSED)`).test(r.stdout))
                && ["H6", "R1", "R2", "R3", "R4", "R5"].every((id) => new RegExp(`forecast ${id}: (HELD|MISSED|n/a)`).test(r.stdout))));
            ok("every frame, all three kernels, no cell further than 3 percent of full scale from the CPU's", holds(() => J.frames.every((f) => ["first", "tables", "twopass"].every((k) => f.kernels[k].acc.max <= 3 && f.kernels[k].wrote === 3 * 1515))));
            for (const l of r.stdout.split("\n")) if (/^\[flyEngineGpu\]/.test(l)) say(l.replace(/^\[flyEngineGpu\] /, ""));
            // ADDED AFTER THE READ (register 10.3), printed and not asserted: does a kernel's error sit where the picture has an edge?
            const nbr = F.neighbours(F.makeEye());
            for (const k of ["first", "tables", "twopass"]) say(`added after the read: ${k} kernel, Spearman rank correlation of |GPU - CPU| with the local contrast of the CPU picture, by frame (both eyes, 1514 cells): ${J.frames.map((f) => { const e = [], c = []; for (const side of ["right", "left"]) { f.kernels[k][side].forEach((g, i) => e.push(Math.abs(g - f.cpu[side][i]))); c.push(...localContrast(f.cpu[side], nbr)); } return spearman(e, c).toFixed(2); }).join(" ")}`);
        }
        // F5: the CPU pictures are the render command's. Same flight, the render command's own json and pictures, and this command's CPU numbers and pictures.
        const o5 = path.join(tmp, "f5g"), r5 = path.join(tmp, "f5r");
        const g5 = run(CMD, ["--out", o5, "--name", "x", "--size", "64", "--frames", "3", "--pose", "p1", "--kernel", "tables"]), rr5 = run(RENDER, ["--out", r5, "--name", "x", "--size", "64", "--frames", "3", "--pose", "p1"]);
        ok("the render command and this one both ran the same flight (size 64, 3 frames, p1) and exited 0", g5.status === 0 && rr5.status === 0, `${g5.status} ${rr5.status} ${g5.stderr.trim().slice(0, 100)} ${rr5.stderr.trim().slice(0, 100)}`);
        if (g5.status === 0 && rr5.status === 0) {
            const G5 = rd(path.join(o5, "x-gpu.json")), R5 = rd(path.join(r5, "x-generic.json"));
            ok("the two commands' flights are one flight: the same frames, the same eyes (1e-12) and the same t", holds(() => G5.frames.length === 3 && R5.frames.length === 3 && G5.frames.every((f, i) => f.eye.every((e, k) => near(e, R5.frames[i].eye[k], 1e-12)) && near(f.t, R5.frames[i].t, 1e-12))));
            let worst = 0; for (let i = 0; i < 3; i++) for (const side of ["right", "left"]) for (let c = 0; c < 757; c++) worst = Math.max(worst, Math.abs(G5.frames[i].cpu[side][c] - R5.frames[i][side][c]));
            const sameScale = G5.scale === R5.scale, strip = (t) => t.replace(/<title>[^\n]*<\/title>\n/, ""), picSame = [0, 1, 2].every((i) => ["right", "left"].every((side) => strip(fs.readFileSync(path.join(o5, `x-f${i}-cpu-${side}.svg`), "utf8")) === strip(fs.readFileSync(path.join(r5, `x-f${i}-generic-${side}.svg`), "utf8"))));
            const f5 = worst <= 1e-12;
            say(`forecast F5: ${f5 ? "HELD" : "MISSED"} -- this command's CPU numbers against flyEngineRender's for the same flight (size 64, 3 frames, p1; 3 x 1514 values): the worst cell differs by ${worst.toExponential(2)}; the colour scale ${sameScale ? "is the same" : "DIFFERS"}; the CPU pictures ${picSame ? "are the same bytes (title aside)" : "DIFFER"}`);
            ok("F5's pieces that do not depend on the capture being reproducible: both commands ran, the same frames and eyes (above), the same number of cells; the verdict itself is printed (HELD or MISSED) on the line above", holds(() => G5.n === R5.n && R5.frames.every((f) => f.right.length === 757 && f.left.length === 757)));
            ok("when F5 holds, the colour scale and the CPU pictures are the render command's too (bytes, the title line aside): the pictures this command calls the CPU's ARE the CPU pictures", !f5 || (sameScale && picSame), `worst ${worst.toExponential(2)}, scale same ${sameScale}, pictures same ${picSame}`);
        }
    } catch (e) { ok("the real-flight section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)); }
}

// ============================================================================================================================================
sec("7. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
say(`forecast F8: ${secs <= 60 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 60 s (the section 7 line is the last the gate prints before its verdict)`);
ok("F8 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);

// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = E.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyEngineGpu.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\nflyEngineGpu-selfcheck: ${n - fails}/${n} pass${fails ? ` -- ${fails} FAIL` : ""}`);
exitCleanly(fails ? 1 : 0);
