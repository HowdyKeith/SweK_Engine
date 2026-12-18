// WebGLEngine/tools/ship/flyGatherTwoPass-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Run: node tools/ship/flyGatherTwoPass-selfcheck.mjs
//
// THE GATE OF brain/flyGatherTwoPass.mjs AND tools/ship/flyGatherTwoPass.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 14, committed at b62eabb5b before either file existed; the forecasts T1 to T8 and W1 to W8 are there).
//   1  THE KERNEL TEXTS   wgslSpec accepts all three; one compute `main` of workgroup size 64 each; the bindings and their access; no trigonometric call (exp is the one function pass 2 calls); the texel helper, the series, the cone test and the
//                         tables' offsets are the table kernel's lines, character for character; the stride and the reduction are tied to the workgroup size; the panorama is written and read at the same index
//   2  THE PACKERS        the dispatch sizes (1024 x 512 -> 16 x 512; 1515 axes -> 1515 workgroups parallel, 24 serial; the limit of 65535), the inputs and their bindings, the uniform is the table kernel's, panoDifference, panoramaCpu
//   3  THE HELPERS        sameWords, countsApart, valueGapPct, timeMode and timeFrame against a FAKE handle with a scripted clock (warm-ups untimed, the timed dispatches counted, the order of a frame; refusals before any work)
//   4  THE HANDLE         makeTwoPassHandle against a RECORDING fake device: the shaders compiled in order, each buffer's size and usage, the sentinel in the output and the panorama, every bind group's bindings, each mode's dispatch sizes
//                         (the two-pass modes are two compute passes of ONE command buffer and one submit), a compile error, a rejected pipeline, a rejected bind group and a rejected first dispatch each fail loudly with their own words
//   5  THE FORECASTS      forecastRows at and across each registered boundary on hand-made reports (T1 to T7, W1 to W8), for a software adapter and for hardware (a forecast that needs the other kind is NOT READ), formatReport
//   6  THE COMMAND        the options through cliArgs (a misspelt or non-positive one refused, exit 2), and a run of the real command at --size 64 (exit 0, one TWOPASS_JSON line that parses, --out written) when there is a device
//   7  THE DEVICE         (when this machine has a node-webgpu device) the three kernels on small cubes against the CPU twins: structure (nothing written past the last axis, a sentinel before the first dispatch, a flat cube reads flat, pass 2 reads the
//                         panorama and not the cube, the luminance reaches pass 1, one axis, 65 axes, straight ahead, the pole, a cone of more than 64 rows so the stride's second turn runs, a panorama whose width is not a multiple of 64, an empty cone)
//                         with GROSS guards only (3 percent of full scale: a face, texel or pose row unpermuted would be about 3)
//   8  THE REAL RUN       the registered experiment (size 256, pose P1, 1515 axes, 10 timed dispatches and 2 warm-ups: the command's default is 20 and 3), PRINTED as forecasts T1 to T7 and W1 to W8, never asserted
//   9  THE GATE'S OWN COST  T8 printed
//
// WHAT IS ASSERTED AND WHAT IS PRINTED. Asserted: the kernels' text, the arithmetic of the packers, the helpers, the forecasts' boundaries, the handle's wiring on a fake device, and on a real device a gross guard and the structure above. PRINTED, never
// asserted, with a freshly computed HELD, MISSED or NOT READ on every run: every forecast of register 14 on the registered experiment (section 8), and T8, this gate's own time. That is what makes this gate usable on the rig's real GPU through
// `peerJobsCmd request --gate` or `realGpuRun --native`.
//
// DISCIPLINE: I committed the module, the command and this gate before the registered experiment was read (this gate was run with `| grep -v '  ----  '`, so only its PASS and FAIL rows were seen). I DID see before that, said plainly: a compile-only smoke run on a
// 64 cube (every mode dispatched once; the output's unwritten words counted as 3, the pad, and the panorama's as 0; no comparison with the CPU was printed or read).
//
// I ALSO SAW, said plainly: in this gate's first full run, read through `grep '^  FAIL'`, one failed row's detail printed `gap 3.68e-3`: the two pass-2 variants' largest value gap, on a cone of 24 degrees (some 10,000 pixels a cone), against a bound
// of 0.001 percent that was my row's and too tight (the row now asserts 0.05 percent, a gross guard: a thread that skipped its second or third turn of the stride would be tens of percent off). That is not the registered experiment (a 5 degree FWHM,
// some 2,500 pixels a cone) and not T6's configuration, but it bears on T6 (registered 70 percent sure that the variants agree to 1e-5 percent): two f32 sums of a few thousand terms in different orders are likely to differ by more than that. T6 was
// no longer blind when the registered experiment was read, and register 14.1 says so first. Two other first-run reds were my rows too (a W3 verdict I had graded the wrong way round in the report row, and `--warmup 0`, which the parser refuses).
//
// SABOTAGE LOG (one mutant at a time in a scratch copy of the tree, three workers, each run stopped at its first red row, the file restored and its md5 checked after each; the module's md5 eb1f9dcf is the same before and after, in all three trees):
//   THE MODULE, first sweep: 233 mutants of brain/flyGatherTwoPass.mjs, 228 red, 5 GREEN. R4 (the column loop to nc inclusive) and R5 (to nc - 1) were green because the pole row asked for the CPU's pixel count within 5 percent and a column too many or too few in every
//   row of a polar cone is 28 of 28,672, about 0.1 percent: the rows of the section 7 block "ADDED AFTER THE FIRST SWEEP" now ask for the count EXACTLY at the north pole, the south pole and 3 degrees off (28672, 28672, 28514), both variants. K14 (the tables of the
//   defaults in pass 2) was green because no row packed pass 2's inputs for any size but the default: a row now does, for 256 x 128 and 1 sub-sample. K1 (the settings without the cone limit) was green because the packers refuse a wide cone through packRanges anyway:
//   a row now asks twoPassSettings itself. X3 (the texel cut ends 400 characters on) is EQUIVALENT as written, the helper being 900 characters long; X3b (1000 on, which takes pixelValue into pass 1's text and leaves it unused) was green too and a row now
//   lists the functions each kernel text defines (pass 1: texelLuma, main; each pass 2: main).
//   THE TOOL, first sweep: 375 mutants of tools/ship/flyGatherTwoPass.mjs, 286 red, 89 GREEN: 57 of 80 in runTwoPass (the registered run's wiring: forecasts there are printed and not asserted, so nothing read what the run does with what it is given, which pass it
//   times for which field, which read repeats, which kernel it compares with), 11 of 45 in the report's lines, 7 of 62 in the forecasts' details, 7 of 19 in the command, 3 of 99 in the handle (N10 the pass-1 dims of the defaults, N21 only the first compile
//   error, N61 no wait at the end of upload), 2 of 20 in the helpers (E3, E19), 2 of 8 in the frozen defaults and spec. THE FIX: runTwoPass takes a `kit` of the functions it calls on the device and the clock (defaults the real ones) and section 5b runs it
//   against scripted ones whose answers I know by construction (the exact order of the handle's calls, every field of the report from the script, the three bench kernels' arguments against flyGatherWgsl's own packers, the destroyed handles, the device
//   destroyed only when the run opened it); the report's lines are asserted whole; each forecast's detail from numbers that differ from one another; the command is run where node-webgpu does not resolve (SWEK_WEBGPU naming a directory with no package:
//   exit 3, stderr only) and its --warmup and --out file are read. ONE FINDING IS A DEAD VARIABLE: U35 was green because `panoTwo` was assigned and never read; it is gone (U35 and U48, which mutated it, are dropped from the list).
//   SECOND PASS (the list re-based on the kit: 393 mutants): 390 red, 3 green. N19 (compile error only past one) went green because MY EDIT of the fake device gave every compile error a second one, so a single-error row no longer saw the single case:
//   the second error is now an option of one row. G36 (the panorama line's repeat printed as a constant true) was green because both reports in my row had it true: the hardware report has it false and the software one true. G38 (`.slice(0, 15)` of the 15
//   forecast rows) is EQUIVALENT; G38b (`.slice(0, 14)`) is red.
//   FINAL PASS against the gate as committed (the committed file differs from the swept one by this header's comment lines alone): the tool 393 mutants, 392 red, 1 green (G38, equivalent); the module 233 mutants, 232 red, 1 green (X3, equivalent), and its 5 survivors (K1, K14, R4, R5, X3b) 5 red. Not re-run: nothing else; every mutant of both
//   lists was run against the final gate. The tool's md5 changed (41b80a77 to 78d27af6: the kit, and the dead variable's removal), so its mutants were all re-run on the new text.
//   I ALSO SAW, said plainly, while writing the rows above: the pole's three counts (28672, 28672, 28514, equal to the CPU's) and the value gaps (parallel 0.0004, 0.0002, 0.00003 percent; serial 0.0028, 0.0051, 0.0012), and I set the row's value bound to 0.02 percent after
//   seeing them (my first, 0.001, was a guess and too tight for the serial's sequential f32 sum of 28,672 terms). The counts are what the row is for.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "./cliArgs.mjs";
import { exitCleanly, LIVENESS_SENTINEL } from "./headlessGpu.mjs";
import { validateWgsl, parseEntryPoints, parseBindings } from "../../render/wgslSpec.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyGatherTwoPass.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary (a module that exits at import, a process.exit in a section) must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The module and the tool are imported AFTER the guard above is in place (a static import is evaluated first).
const T = await import("../../brain/flyGatherTwoPass.mjs");
const X = await import("./flyGatherTwoPass.mjs");
const B = await import("./flyGatherBench.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyGatherTwoPass-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String(e && e.message)); } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyGatherTwoPass-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const clone = (r) => JSON.parse(JSON.stringify(r));

// ============================================================================================================================================
sec("1. THE KERNEL TEXTS");
const KERNELS = { pano: T.PANO_WGSL, parallel: T.GATHER2_PAR_WGSL, serial: T.GATHER2_SER_WGSL };
const TABLE = G.GATHER_TABLES_WGSL;
{
    for (const [id, src] of Object.entries(KERNELS)) {
        ok(`${id}: wgslSpec finds nothing wrong with it (no reserved word declared, no bad binding, the sizes inside the limits)`, holds(() => validateWgsl(src).length === 0), JSON.stringify(validateWgsl(src)).slice(0, 200));
        const eps = parseEntryPoints(src);
        ok(`${id}: one entry point, a compute \`main\`, workgroup size TWOPASS_WG (64), written literally`, eps.length === 1 && eps[0].name === "main" && eps[0].stage === "compute" && eps[0].workgroupSizeIsLiteral && eps[0].workgroupSize[0] === T.TWOPASS_WG && eps[0].workgroupSize[1] === 1 && eps[0].workgroupSize[2] === 1 && T.TWOPASS_WG === 64, JSON.stringify(eps).slice(0, 160));
    }
    const bind = (src) => Object.fromEntries(parseBindings(src).map((b) => [b.binding, b]));
    const pb = bind(T.PANO_WGSL), PB = T.PANO_BINDINGS;
    ok("pass 1: four bindings in group 0, numbered as PANO_BINDINGS says: the panorama read_write, the uniform, the luminance and the tables read-only", holds(() => Object.keys(pb).length === 4 && Object.values(pb).every((b) => b.group === 0) && pb[PB.pano].access === "read_write" && pb[PB.pano].addressSpace === "storage" && pb[PB.uniform].addressSpace === "uniform" && pb[PB.luma].access === "read" && pb[PB.tab].access === "read" && pb[PB.luma].addressSpace === "storage" && pb[PB.tab].addressSpace === "storage"), JSON.stringify(Object.keys(pb)));
    ok("pass 1: the binding numbers are 0, 1, 3, 5 (the table kernel's output, uniform, luminance and tables)", PB.pano === G.GATHER_TABLES_BINDINGS.out && PB.uniform === G.GATHER_TABLES_BINDINGS.uniform && PB.luma === G.GATHER_TABLES_BINDINGS.luma && PB.tab === G.GATHER_TABLES_BINDINGS.tab);
    for (const id of ["parallel", "serial"]) {
        const gb = bind(KERNELS[id]), GB = T.GATHER2_BINDINGS;
        ok(`pass 2 ${id}: six bindings in group 0, numbered as GATHER2_BINDINGS says: the output read_write, the uniform, and the axes, loop bounds, tables and panorama read-only`, holds(() => Object.keys(gb).length === 6 && Object.values(gb).every((b) => b.group === 0) && gb[GB.out].access === "read_write" && gb[GB.uniform].addressSpace === "uniform" && [GB.axes, GB.range, GB.tab, GB.pano].every((k) => gb[k].addressSpace === "storage" && gb[k].access === "read")), JSON.stringify(Object.keys(gb)));
        ok(`pass 2 ${id}: the uniform is 5 vec4<f32>, which is GATHER_UNIFORM_FLOATS f32 (the table kernel's own)`, /array<vec4<f32>,\s*5>/.test(gb[GB.uniform].type) && G.GATHER_UNIFORM_FLOATS === 20, gb[GB.uniform].type);
    }
    ok("pass 2: the binding numbers are the table kernel's (output 0, uniform 1, axes 2, loop bounds 4, tables 5) with the panorama at 6", ["out", "uniform", "axes", "range", "tab"].every((k) => T.GATHER2_BINDINGS[k] === G.GATHER_TABLES_BINDINGS[k]) && T.GATHER2_BINDINGS.pano === 6 && Object.isFrozen(T.GATHER2_BINDINGS) && Object.isFrozen(T.PANO_BINDINGS));
    const trig = (src) => (src.replace(/\/\/[^\n]*/g, "").match(/\b(sin|cos|tan|asin|acos|atan|atan2|sinh|cosh|tanh)\s*\(/g) || []);
    ok("no kernel calls a trigonometric function (the tables hold every sine and cosine): none of sin, cos, tan, asin, acos, atan, atan2 appears as a call", Object.values(KERNELS).every((s) => trig(s).length === 0), JSON.stringify(Object.fromEntries(Object.entries(KERNELS).map(([k, s]) => [k, trig(s)]))));
    const calls = (src) => new Set((src.replace(/\/\/[^\n]*/g, "").match(/\b[a-z][A-Za-z0-9]*(?=\()/g) || []).filter((c) => !["fn", "if", "for", "vec3", "main", "texelLuma", "array"].includes(c)));
    ok("pass 2 calls exp as its one function of the module's own kind (plus max and the integer and float conversions); pass 1 calls none of exp", calls(T.GATHER2_PAR_WGSL).has("exp") && calls(T.GATHER2_SER_WGSL).has("exp") && !calls(T.PANO_WGSL).has("exp"), [...calls(T.GATHER2_PAR_WGSL)].join(" "));

    // the one copy of the face rule: the helper is the table kernel's text, and the first kernel's too
    const span = (src) => { const i0 = src.indexOf("// (world direction) -> the luminance of the nearest texel"); return i0 < 0 ? null : src.slice(i0, src.indexOf("\n}", i0) + 2); };
    const helper = span(TABLE);
    ok("ADDED AFTER THE FIRST SWEEP: the kernel texts define exactly the functions they use -- pass 1 texelLuma and main (the cut of the table kernel's text ends at the helper's own closing brace: X3b, a cut two functions on, brought in pixelValue and nothing noticed), each pass 2 main alone", (() => { const fns = (s) => [...s.matchAll(/\bfn\s+(\w+)/g)].map((m) => m[1]).join(); return fns(T.PANO_WGSL) === "texelLuma,main" && fns(T.GATHER2_PAR_WGSL) === "main" && fns(T.GATHER2_SER_WGSL) === "main"; })());
    ok("the texel helper (cubeBake.dirToFace's rule and tie order, then cubeSampler's floor and clamp) is the table kernel's text, character for character, in pass 1 -- and the first kernel carries the same text", !!helper && helper.includes("fn texelLuma(") && T.PANO_WGSL.includes(helper) && span(G.GATHER_WGSL) === helper, "helper " + (helper ? helper.length : 0) + " characters");
    ok("pass 2 has no copy of the helper (it reads the panorama and does no texel lookup)", !T.GATHER2_PAR_WGSL.includes("texelLuma") && !T.GATHER2_SER_WGSL.includes("texelLuma") && !T.GATHER2_PAR_WGSL.includes("luma:"));
    const lineOf = (src, re) => { const m = src.match(re); return m ? m[0] : null; };
    const series = lineOf(TABLE, /let th2 = [^;]+;/), wgt = lineOf(TABLE, /let wgt = [^;]+;/), dtLine = lineOf(TABLE, /let dt = [^;]+;/), s1 = lineOf(TABLE, /let s1 = [^;]+;/), cone = lineOf(TABLE, /if \(dt < cosMax\) \{ continue; \}/);
    ok("the series for the angle, the Gaussian times the row's solid angle, the dot product and the cone test are the table kernel's lines, in both pass-2 variants", !!(series && wgt && dtLine && s1 && cone) && ["parallel", "serial"].every((id) => [series, wgt, dtLine, s1, cone].every((l) => KERNELS[id].includes(l))), [series, dtLine].join(" | ").slice(0, 200));
    const wrap = lineOf(TABLE, /let c = \(\(c0 \+ q\) % W \+ W\) % W;/), k0 = lineOf(TABLE, /let K = [^;]+;/), cm = lineOf(TABLE, /let cosMax = [^;]+;/);
    ok("the column's wrap, the Gaussian's constant and the cone's cosine (slot 7 of the uniform) are the table kernel's lines too", !!(wrap && k0 && cm) && ["parallel", "serial"].every((id) => [wrap, k0, cm].every((l) => KERNELS[id].includes(l))) && /prm\[1\]\.w/.test(cm), [wrap, k0, cm].join(" | ").slice(0, 200));
    const offs = (src) => Object.fromEntries((src.match(/let o[A-Za-z]+ = [^;]+;/g) || []).map((l) => [l.match(/let (o[A-Za-z]+)/)[1], l]));
    const to = offs(TABLE), po = offs(T.PANO_WGSL), qo = offs(T.GATHER2_PAR_WGSL), so = offs(T.GATHER2_SER_WGSL);
    ok("pass 1's table offsets (oCaS, oSaS, oCeS, oSeS) are the table kernel's lines, and the tables' layout is flyGatherWgsl.tableLayout's: sinAzS = cosAzS + W ss, cosElS = sinAzS + W ss, sinElS = cosElS + H ss", ["oCaS", "oSaS", "oCeS", "oSeS"].every((k) => po[k] && po[k] === to[k]) && Object.keys(po).length === 4, JSON.stringify(Object.keys(po)));
    ok("pass 2's table offsets (oCosAz, oSinAz, oCosEl, oSinEl, oDO) are the table kernel's lines, in both variants", ["oCosAz", "oSinAz", "oCosEl", "oSinEl", "oDO"].every((k) => qo[k] && qo[k] === to[k] && so[k] === to[k]) && Object.keys(qo).length === 5 && Object.keys(so).length === 5, JSON.stringify(Object.keys(qo)));
    const L = G.tableLayout(1024, 512, 2), LL = G.tableLayout(1000, 500, 3);
    ok("the layout that those offsets spell is the packer's (1024 x 512 and 1000 x 500 at 3 x 3): sinAz at W, cosEl at 2W, sinEl at 2W + H, dO at 2W + 2H, cosAzS at 2W + 3H", L.sinAz === 1024 && L.cosEl === 2048 && L.sinEl === 2048 + 512 && L.dO === 2048 + 1024 && L.cosAzS === 2048 + 1536 && L.sinAzS === L.cosAzS + 2048 && L.cosElS === L.sinAzS + 2048 && LL.sinElS === LL.cosElS + 1500 && LL.cosAzS === 2000 + 1500);
    const ro = lineOf(TABLE, /let rTop = [^;]+;/), rb = lineOf(TABLE, /let rBot = [^;]+;/), c00 = lineOf(TABLE, /let c0 = [^;]+;/), ncl = lineOf(TABLE, /let nc = [^;]+;/);
    ok("the loop bounds are read from the ranges buffer exactly as the table kernel reads them (four words an axis: rTop, rBot, c0, nc)", !!(ro && rb && c00 && ncl) && ["parallel", "serial"].every((id) => [ro, rb, c00, ncl].every((l) => KERNELS[id].includes(l))) && /rng\[4u \* k \+ 3u\]/.test(ncl), [ro, ncl].join(" | "));
    const axl = [lineOf(TABLE, /let ax = [^;]+;/), lineOf(TABLE, /let ay = [^;]+;/), lineOf(TABLE, /let az = [^;]+;/)];
    ok("the axis is read from the axes buffer as the table kernel reads it (3 words an axis)", axl.every((l) => l && ["parallel", "serial"].every((id) => KERNELS[id].includes(l))) && /axes\[3u \* k\]/.test(axl[0]));

    // the parallel kernel's shape
    const P = T.GATHER2_PAR_WGSL, Sx = T.GATHER2_SER_WGSL;
    ok("parallel: a workgroup an axis (k is the workgroup's id, no guard before the barriers), three workgroup arrays of 64 f32 (sum of weights, sum of weighted values, count), and the rows are taken a thread at a time: from rTop + t, stride 64", /let k = wid\.x;/.test(P) && !/k >= u32/.test(P) && (P.match(/var<workgroup> w[a-z]+: array<f32, 64>;/g) || []).length === 3 && /for \(var r = rTop \+ i32\(t\); r <= rBot; r \+= 64\)/.test(P));
    ok("parallel: the tree reduction starts at half the workgroup (32) and halves to 1, each step guarded by t < h with a barrier after it, one barrier after the partial sums: 2 barriers in the text", /for \(var h = 32u; h > 0u; h = h >> 1u\)/.test(P) && /if \(t < h\)/.test(P) && (P.match(/workgroupBarrier\(\);/g) || []).length === 2 && /wsw\[t\] \+= wsw\[t \+ h\];/.test(P) && /wsl\[t\] \+= wsl\[t \+ h\];/.test(P) && /wnp\[t\] \+= wnp\[t \+ h\];/.test(P));
    ok("parallel: thread 0 alone writes the axis's three words (value = sum of weighted values over sum of weights, or 0 when the weight is 0; the count; the weight sum)", /if \(t == 0u\)/.test(P) && /if \(wsw\[0\] > 0\.0\) \{ val = wsl\[0\] \/ wsw\[0\]; \}/.test(P) && /outv\[3u \* k\] = val;/.test(P) && /outv\[3u \* k \+ 1u\] = wnp\[0\];/.test(P) && /outv\[3u \* k \+ 2u\] = wsw\[0\];/.test(P));
    ok("parallel: each thread's partial sums go to its own slot before the first barrier, in the three arrays", /wsw\[t\] = sw;/.test(P) && /wsl\[t\] = sl;/.test(P) && /wnp\[t\] = f32\(np\);/.test(P));
    ok("serial: a thread an axis (k is the global id, a guard on the axis count), the rows in order, no workgroup memory and no barrier, the three words written by the same thread", /let k = gid\.x;/.test(Sx) && /if \(k >= u32\(prm\[1\]\.z\)\) \{ return; \}/.test(Sx) && /for \(var r = rTop; r <= rBot; r\+\+\)/.test(Sx) && !/var<workgroup>/.test(Sx) && !/Barrier/.test(Sx) && /outv\[3u \* k\] = val;/.test(Sx) && /outv\[3u \* k \+ 1u\] = f32\(np\);/.test(Sx) && /outv\[3u \* k \+ 2u\] = sw;/.test(Sx));
    ok("both variants sum the panorama's own value at index r * W + c, weighted: `sl += wgt * pano[u32(r * W + c)]`; pass 1 writes the same index: `pano[u32(r * W + c)] = s / f32(ss * ss)`", ["parallel", "serial"].every((id) => KERNELS[id].includes("sl += wgt * pano[u32(r * W + c)];")) && T.PANO_WGSL.includes("pano[u32(r * W + c)] = s / f32(ss * ss);"));
    ok("pass 1: a thread a pixel, the global id's x the column and y the row, a guard on both against the size (a width that is not a multiple of 64), the mean of ss x ss sub-samples, each from the tables' sub-sample entries", /let c = i32\(gid\.x\);/.test(T.PANO_WGSL) && /let r = i32\(gid\.y\);/.test(T.PANO_WGSL) && /if \(c >= W \|\| r >= H\) \{ return; \}/.test(T.PANO_WGSL) && /tab\[oCeS \+ u32\(r \* ss \+ b\)\]/.test(T.PANO_WGSL) && /tab\[oCaS \+ u32\(c \* ss \+ a\)\]/.test(T.PANO_WGSL) && /tab\[oSaS \+ u32\(c \* ss \+ a\)\]/.test(T.PANO_WGSL) && /tab\[oSeS \+ u32\(r \* ss \+ b\)\]/.test(T.PANO_WGSL));
    ok("pass 1: the direction is the fly's frame turned to the world by the pose rows, d.x f + d.y l + d.z up, with y negated from the sine of the azimuth (the CPU's dirOf)", /vec3<f32>\(ce \* tab\[oCaS \+ u32\(c \* ss \+ a\)\], -ce \* tab\[oSaS \+ u32\(c \* ss \+ a\)\], se\)/.test(T.PANO_WGSL) && /texelLuma\(d\.x \* f \+ d\.y \* l \+ d\.z \* up, nn\)/.test(T.PANO_WGSL) && /let f = prm\[2\]\.xyz;/.test(T.PANO_WGSL) && /let l = prm\[3\]\.xyz;/.test(T.PANO_WGSL) && /let up = prm\[4\]\.xyz;/.test(T.PANO_WGSL));
    ok("pass 1 divides by ss x ss (the mean) and takes the panorama's width, height, sub-samples and the cube's size from slots 0 of the uniform: prm[0] = (W, H, ss, N)", /let W = i32\(prm\[0\]\.x\);/.test(T.PANO_WGSL) && /let H = i32\(prm\[0\]\.y\);/.test(T.PANO_WGSL) && /let ss = i32\(prm\[0\]\.z\);/.test(T.PANO_WGSL) && /let nn = i32\(prm\[0\]\.w\);/.test(T.PANO_WGSL));
    ok("pass 2 takes the panorama's width and height from the same slot (the tables' row offsets need H), the Gaussian's FWHM from prm[1].x", /let W = i32\(prm\[0\]\.x\);/.test(P) && /let uH = u32\(prm\[0\]\.y\);/.test(P) && /let fwhm = prm\[1\]\.x;/.test(P) && /let uH = u32\(prm\[0\]\.y\);/.test(Sx));
    ok("the constants (DEG, LN2) of pass 2 are the true ones to 1e-15", holds(() => { const lit = (nm) => Number((P.match(new RegExp("const " + nm + ": f32 = ([0-9.]+);")) || [])[1]); return Math.abs(lit("DEG") / (Math.PI / 180) - 1) < 1e-15 && Math.abs(lit("LN2") / Math.LN2 - 1) < 1e-15; }));
    ok("the module's constants: workgroup 64, at most 65535 axes, both variants named, frozen", T.TWOPASS_WG === 64 && T.TWOPASS_MAX_AXES === 65535 && T.GATHER2_VARIANTS.join() === "parallel,serial" && Object.isFrozen(T.GATHER2_VARIANTS));
}

// ============================================================================================================================================
sec("2. THE PACKERS AND THE SIZES");
const CUBE4 = B.noiseCube(4), P1 = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), AX = B.benchAxes(), NAX = AX.length / 3;
{
    ok("panoDispatch: a thread a column across (ceil(W / 64) workgroups), a workgroup a row down: 1024 x 512 -> 16 x 512 x 1, 1000 x 500 -> 16 x 500 x 1, 64 x 4 -> 1 x 4 x 1, 65 x 4 -> 2 x 4 x 1", holds(() => JSON.stringify(T.panoDispatch()) === "[16,512,1]" && JSON.stringify(T.panoDispatch({ width: 1000, height: 500 })) === "[16,500,1]" && JSON.stringify(T.panoDispatch({ width: 64, height: 4 })) === "[1,4,1]" && JSON.stringify(T.panoDispatch({ width: 65, height: 4 })) === "[2,4,1]"));
    ok("panoWords: W x H f32 (1024 x 512 = 524288; 1000 x 500 = 500000)", T.panoWords() === 524288 && T.panoWords({ width: 1000, height: 500 }) === 500000);
    ok("gather2Dispatch: the parallel kernel one workgroup an axis (1515 -> 1515, 1 -> 1, 65535 -> 65535), the serial one a thread an axis (1515 -> 24, 64 -> 1, 65 -> 2, 1 -> 1)", holds(() => JSON.stringify(T.gather2Dispatch(1515, "parallel")) === "[1515,1,1]" && JSON.stringify(T.gather2Dispatch(1, "parallel")) === "[1,1,1]" && JSON.stringify(T.gather2Dispatch(65535, "parallel")) === "[65535,1,1]" && JSON.stringify(T.gather2Dispatch(1515, "serial")) === "[24,1,1]" && JSON.stringify(T.gather2Dispatch(64, "serial")) === "[1,1,1]" && JSON.stringify(T.gather2Dispatch(65, "serial")) === "[2,1,1]" && JSON.stringify(T.gather2Dispatch(1, "serial")) === "[1,1,1]"));
    ok("gather2Dispatch: refuses 65536 axes for the parallel kernel (the dispatch limit; the serial one takes them), 0 axes, 1.5 axes, a non-number, and a variant it does not know", throwsWith(() => T.gather2Dispatch(65536, "parallel"), /65535/) && holds(() => T.gather2Dispatch(65536, "serial")[0] === 1024) && throwsWith(() => T.gather2Dispatch(0, "serial"), /at least 1/) && throwsWith(() => T.gather2Dispatch(1.5, "parallel"), /whole number/) && throwsWith(() => T.gather2Dispatch("3", "parallel"), /whole number/) && throwsWith(() => T.gather2Dispatch(10, "tree"), /variant/));
    ok("gather2Code: the parallel text for \"parallel\", the serial for \"serial\", a refusal otherwise", T.gather2Code("parallel") === T.GATHER2_PAR_WGSL && T.gather2Code("serial") === T.GATHER2_SER_WGSL && T.GATHER2_PAR_WGSL !== T.GATHER2_SER_WGSL && throwsWith(() => T.gather2Code("pano"), /variant/));
    const s = G.gatherSettingsTables({});
    const p1 = T.packPanoInputs(CUBE4, {});
    ok("packPanoInputs: the cube's luminance (6 x 4 x 4 words) at the luminance binding and the tables (the layout's total) at the tables binding, in that order, and nothing else", p1.length === 2 && p1[0].binding === T.PANO_BINDINGS.luma && p1[0].data.length === 96 && p1[1].binding === T.PANO_BINDINGS.tab && p1[1].data.length === G.tableLayout(s.width, s.height, s.ss).total, JSON.stringify(p1.map((x) => [x.binding, x.data.length])));
    ok("packPanoInputs: the luminance is flyGatherWgsl.packLuma's, to the bit, and the tables are packTables'", holds(() => { const a = G.packLuma(CUBE4), b = p1[0].data, t1 = G.packTables({}), t2 = p1[1].data; for (let k = 0; k < a.length; k++) if (!Object.is(a[k], b[k])) return false; for (let k = 0; k < t1.length; k++) if (!Object.is(t1[k], t2[k])) return false; return true; }));
    const p2 = T.packGather2Inputs(AX, {});
    ok("packGather2Inputs: the axes (3 words each), each axis's four loop bounds, and the tables, at the axes, ranges and tables bindings, in that order; the panorama is not an input (the device makes it)", p2.length === 3 && p2[0].binding === T.GATHER2_BINDINGS.axes && p2[0].data.length === 3 * NAX && p2[1].binding === T.GATHER2_BINDINGS.range && p2[1].data.length === 4 * NAX && p2[2].binding === T.GATHER2_BINDINGS.tab && p2[2].data.length === p1[1].data.length && !p2.some((x) => x.binding === T.GATHER2_BINDINGS.pano), JSON.stringify(p2.map((x) => [x.binding, x.data.length])));
    ok("packGather2Inputs: the ranges are packRanges' for the same axes and settings, the axes packAxes'", holds(() => { const r = G.packRanges(AX, {}), a = G.packAxes(AX); for (let k = 0; k < r.length; k++) if (!Object.is(r[k], p2[1].data[k])) return false; for (let k = 0; k < a.length; k++) if (!Object.is(a[k], p2[0].data[k])) return false; return true; }));
    ok("packGather2Inputs: more than 65535 axes are refused (the parallel dispatch is one workgroup an axis), 65535 are taken", throwsWith(() => T.packGather2Inputs(new Float64Array(3 * 65536), {}), /65535/) && holds(() => { const a = new Float64Array(3 * 65535); for (let k = 0; k < 65535; k++) a[3 * k] = 1; return T.packGather2Inputs(a, {}).length === 3; }));
    ok("both packers refuse a cone wider than the table kernel's series allows (cut x FWHM of 31 degrees), and a bad width", throwsWith(() => T.packPanoInputs(CUBE4, { fwhmDeg: 15.5, cutFwhm: 2 }), /series/) && throwsWith(() => T.packGather2Inputs(AX, { fwhmDeg: 15.5, cutFwhm: 2 }), /series/) && throwsWith(() => T.twoPassSettings({ width: 3 }), /width/) && holds(() => T.twoPassSettings({ fwhmDeg: 15, cutFwhm: 2 }).fwhmDeg === 15));
    // ADDED AFTER THE FIRST SWEEP (K1 settings without the cone limit and K14 tables of the defaults in pass 2 both stayed green)
    ok("ADDED AFTER THE FIRST SWEEP: twoPassSettings refuses a cone wider than the series allows on its own (not only through a packer that asks the table kernel's packRanges), and takes the limit itself (cut 2 x FWHM 15 = 30 degrees)", throwsWith(() => T.twoPassSettings({ fwhmDeg: 15.5, cutFwhm: 2 }), /series/) && holds(() => T.twoPassSettings({ fwhmDeg: 15, cutFwhm: 2 }).fwhmDeg === 15));
    {
        const st = { width: 256, height: 128, ss: 1 }, q2 = T.packGather2Inputs(AX, st), tl = G.tableLayout(256, 128, 1).total;
        ok("ADDED AFTER THE FIRST SWEEP: packGather2Inputs for a 256 x 128 panorama of 1 sub-sample carries THAT size's tables (the layout's total for it, not the default's 1024 x 512 x 2), packTables' to the bit, and its ranges for that width", q2[2].data.length === tl && tl !== G.tableLayout(1024, 512, 2).total && holds(() => { const t1 = G.packTables(st); for (let k = 0; k < t1.length; k++) if (!Object.is(t1[k], q2[2].data[k])) return false; const r = G.packRanges(AX, st); for (let k = 0; k < r.length; k++) if (!Object.is(r[k], q2[1].data[k])) return false; return true; }), `${q2[2].data.length} words against ${tl}`);
    }
    const u = T.packUniformTwoPass(CUBE4, P1, 7, {}), u0 = G.packUniformTables(CUBE4, P1, 7, {});
    ok("packUniformTwoPass is the table kernel's uniform to the bit (W, H, ss, N; FWHM, cut, nAxes, cos of the cone radius in slot 7; the pose rows)", u.length === 20 && Array.from(u).every((x, k) => Object.is(x, u0[k])) && u[0] === 1024 && u[1] === 512 && u[2] === 2 && u[3] === 4 && u[6] === 7 && near(u[7], Math.cos(10 * Math.PI / 180), 1e-7), Array.from(u.slice(0, 8)).join(","));
    // panoDifference
    ok("panoDifference: counts the pixels over the threshold (strictly), the largest difference and where, the fraction", holds(() => { const d = T.panoDifference([0, 0.5, 0.2, 1], [0, 0.5, 0.3, 0.9], 0.05); return d.n === 4 && d.over === 2 && near(d.maxDiff, 0.1, 1e-12) && d.worst === 2 && near(d.overFrac, 0.5, 1e-15); }));
    ok("panoDifference: a difference exactly the threshold is not over; the default threshold is 1e-5", holds(() => T.panoDifference([0.5], [0.75], 0.25).over === 0 && T.panoDifference([0.5], [0.5 + 2e-5]).over === 1 && T.panoDifference([0.5], [0.5 + 5e-6]).over === 0));
    ok("panoDifference: a NaN in either list is a difference of infinity (a kernel that wrote nothing is not agreeing), is over, and is the worst; typed arrays work; lists of different lengths are refused; an empty list has fraction 0", holds(() => { const d = T.panoDifference(Float32Array.from([0.5, NaN]), Float64Array.from([0.5, 0.5])); const e = T.panoDifference([0.5, 0.5], [NaN, 0.5]); return d.over === 1 && d.maxDiff === Infinity && d.worst === 1 && e.over === 1 && e.worst === 0; }) && throwsWith(() => T.panoDifference([1], [1, 2]), /pixels/) && holds(() => T.panoDifference([], []).overFrac === 0));
    ok("panoDifference: the first of equal largest differences is the worst (a later equal one does not replace it)", holds(() => T.panoDifference([0.1, 0.1, 0], [0, 0, 0], 0.01).worst === 0));
    const cube = B.noiseCube(8), pano = T.panoramaCpu(cube, P1, { width: 64, height: 32, ss: 1 }), ref = V.panoramaFromCube(cube, P1, { width: 64, height: 32, ss: 1 });
    ok("panoramaCpu is panoramaFromCube at the settings' size, to the last bit; gatherCpu is flyGatherWgsl's", pano.data.length === 64 * 32 && pano.data.every((x, k) => Object.is(x, ref.data[k])) && T.gatherCpu === G.gatherCpu);
}

// ============================================================================================================================================
sec("3. THE HELPERS AND THE TIMING LOOPS");
{
    ok("sameWords: equal lists, a different value, a different length, NaN equal to NaN, +0 not -0, null and undefined", X.sameWords([1, 2, 3], [1, 2, 3]) && !X.sameWords([1, 2, 3], [1, 2, 4]) && !X.sameWords([1, 2], [1, 2, 3]) && X.sameWords([NaN], [NaN]) && !X.sameWords([0], [-0]) && !X.sameWords(null, [1]) && !X.sameWords([1], undefined) && X.sameWords(Float32Array.from([1.5, 2.5]), Float32Array.from([1.5, 2.5])) && X.sameWords([], []));
    ok("countsApart: the number of positions that differ; refuses lists of different lengths", X.countsApart([1, 2, 3, 4], [1, 9, 3, 8]) === 2 && X.countsApart([], []) === 0 && X.countsApart(Int32Array.from([5, 5]), Int32Array.from([5, 5])) === 0 && throwsWith(() => X.countsApart([1], [1, 2]), /counts/));
    ok("valueGapPct: the largest |a - b| in percent of full scale; 0 for equal; a NaN anywhere is infinity; different lengths refused", near(X.valueGapPct([0.5, 0.25], [0.5, 0.26]), 1, 1e-9) && X.valueGapPct([0.1], [0.1]) === 0 && X.valueGapPct([0.5, NaN, 0.5], [0.5, 0.5, 0.9]) === Infinity && X.valueGapPct([NaN, 0.5], [0.5, 0.9]) === Infinity && X.valueGapPct([0.5, 0.5], [0.9, NaN]) === Infinity && throwsWith(() => X.valueGapPct([1], [1, 2]), /values/) && near(X.valueGapPct([0.5, 0.9], [0.9, 0.5]), 40, 1e-9));
    // a fake handle with a scripted clock
    const mkFake = (log, clockStep = 1) => { let t = 0; return { now() { t += clockStep; return t; }, async dispatch(mode) { log.push("dispatch:" + mode); }, writeLuma(d) { log.push("write:" + d.length); }, async readOut() { log.push("readOut"); return new Array(3 * 1515 + 3).fill(0); } }; };
    const log = [], h = mkFake(log);
    holds(() => 1);
    const run = async () => X.timeMode(h, "both-parallel", { warmup: 2, reps: 4 });
    const tm = await run();
    ok("timeMode: the warm-ups are untimed (2), then the timed dispatches (4), each of the mode asked for", log.length === 6 && log.every((l) => l === "dispatch:both-parallel") && tm.n === 4, log.join(","));
    ok("timeMode: each timed dispatch reads the clock before and after (a scripted clock stepping 1 gives 1 each), and the summary is summarize's", tm.median === 1 && tm.min === 1 && tm.max === 1);
    ok("timeMode: the defaults are the bench's (3 warm-ups, 20 timed)", await (async () => { const l2 = []; const t = await X.timeMode(mkFake(l2), "pano"); return l2.length === 23 && t.n === 20 && X.TWOPASS_DEFAULTS.warmup === 3 && X.TWOPASS_DEFAULTS.reps === 20 && X.TWOPASS_DEFAULTS.e2eReps === 5 && X.TWOPASS_DEFAULTS.size === 256; })());
    ok("timeMode: the clock's own steps are the times (a step of 2.5 gives 2.5 each; the median of an uneven run is the middle one)", await (async () => { const t = await X.timeMode(mkFake([], 2.5), "serial", { warmup: 0, reps: 3 }); return t.median === 2.5 && t.n === 3; })());
    ok("timeMode: refuses 0 or 1.5 reps, a negative or fractional warm-up and a mode it does not know, BEFORE it dispatches anything", await (async () => { const l2 = []; const f = mkFake(l2); const a = await rejectsWith(() => X.timeMode(f, "pano", { reps: 0 }), /reps/), b = await rejectsWith(() => X.timeMode(f, "pano", { reps: 1.5 }), /reps/), c = await rejectsWith(() => X.timeMode(f, "pano", { warmup: -1 }), /warmup/), d = await rejectsWith(() => X.timeMode(f, "pano", { warmup: 1.5 }), /warmup/), e = await rejectsWith(() => X.timeMode(f, "tree"), /mode/); return a && b && c && d && e && l2.length === 0; })());
    ok("timeMode: no warm-up and one rep are allowed", await (async () => { const l2 = []; const t = await X.timeMode(mkFake(l2), "parallel", { warmup: 0, reps: 1 }); return l2.length === 1 && t.n === 1; })());
    const lf = [], hf = mkFake(lf);
    const tf = await X.timeFrame(hf, { cube: CUBE4, n: 1515, reps: 3 });
    ok("timeFrame: per frame the luminance is written (6 x 4 x 4 words), the two passes dispatched, and the output read back, in that order; three frames", lf.join(",") === Array(3).fill(["write:96", "dispatch:both-parallel", "readOut"]).flat().join(","), lf.join(","));
    ok("timeFrame: the time is the frame's (the clock read before the write and after the unpack: with a clock of step 1 and two reads a frame, each frame is 1 long) and n counts the frames; the mode can be the serial one", tf.n === 3 && tf.median === 1 && await (async () => { const l2 = []; await X.timeFrame(mkFake(l2), { cube: CUBE4, n: 1515, reps: 1, mode: "both-serial" }); return l2[1] === "dispatch:both-serial"; })());
    ok("timeFrame: refuses 0 reps and an unknown mode before it writes or dispatches anything", await (async () => { const l2 = []; const a = await rejectsWith(() => X.timeFrame(mkFake(l2), { cube: CUBE4, n: 1515, reps: 0 }), /reps/), b = await rejectsWith(() => X.timeFrame(mkFake(l2), { cube: CUBE4, n: 1515, mode: "tree" }), /mode/); return a && b && l2.length === 0; })());
    ok("MODES: the five modes and their passes: pano, parallel and serial alone; both-parallel is pano then parallel, both-serial pano then serial; frozen", JSON.stringify(X.MODES) === JSON.stringify({ pano: ["pano"], parallel: ["parallel"], serial: ["serial"], "both-parallel": ["pano", "parallel"], "both-serial": ["pano", "serial"] }) && Object.isFrozen(X.MODES));
    ok("the thresholds of register 14 are in one frozen place, as registered", Object.isFrozen(X.THRESHOLDS) && X.THRESHOLDS.panoOverFrac === 0.0005 && X.THRESHOLDS.panoOverAbs === 1e-5 && X.THRESHOLDS.panoMaxAbs === 0.26 && X.THRESHOLDS.medianPct === 0.001 && X.THRESHOLDS.maxPct === 0.1 && X.THRESHOLDS.sameFrac === 0.95 && X.THRESHOLDS.countApart === 3 && X.THRESHOLDS.variantGapPct === 1e-5 && X.THRESHOLDS.softwareRatio === 0.5 && X.THRESHOLDS.hardMs === 16 && X.THRESHOLDS.fastMs === 5 && X.THRESHOLDS.vsFirst === 0.5 && X.THRESHOLDS.serialVsFirst === 0.5 && X.THRESHOLDS.parVsSerial === 0.7 && X.FRAME_MS === 16);
    // ADDED AFTER THE FIRST SWEEP (E3, E19, T2 and T6 stayed green)
    ok("ADDED AFTER THE FIRST SWEEP: sameWords refuses lists of different lengths whichever is longer, EVEN when the longer one's extra words are undefined (E3, `a.length < b.length`, is the same as `!==` for lists of numbers, since an extra number is never equal to the undefined past the end of the other; only an undefined in the extra place tells them apart)", !X.sameWords([1, 2, 3], [1, 2]) && !X.sameWords([1, 2], [1, 2, 3]) && !X.sameWords([1, undefined], [1]) && !X.sameWords([1], [1, undefined]) && !X.sameWords([], [0]) && !X.sameWords([0], []));
    ok("ADDED AFTER THE FIRST SWEEP: valueGapPct finds the largest gap wherever it is (only in the FIRST of the values, only in the middle, only in the LAST), not the last one's", near(X.valueGapPct([0.1, 0.2, 0.3], [0.2, 0.2, 0.3]), 10, 1e-9) && near(X.valueGapPct([0.1, 0.2, 0.3], [0.1, 0.3, 0.3]), 10, 1e-9) && near(X.valueGapPct([0.1, 0.2, 0.3], [0.1, 0.2, 0.4]), 10, 1e-9) && near(X.valueGapPct([0.1, 0.5, 0.3], [0.1, 0.2, 0.3]), 30, 1e-9));
    ok("ADDED AFTER THE FIRST SWEEP: the command's defaults and its option spec are frozen (nothing a caller does edits what every later run reads)", Object.isFrozen(X.TWOPASS_DEFAULTS) && Object.isFrozen(X.TWOPASS_SPEC) && holds(() => { try { X.TWOPASS_DEFAULTS.size = 1; } catch { /* strict mode throws */ } return X.TWOPASS_DEFAULTS.size === 256; }));
}

// ============================================================================================================================================
sec("4. THE HANDLE, against a recording fake device");
const UU = { STORAGE: 1, COPY_SRC: 2, COPY_DST: 4, MAP_READ: 8, UNIFORM: 16 }, MM = { READ: 1 };
function fakeDevice({ compileErrorOn = null, errAtPop = -1, twoErrors = false } = {}) {
    const rec = { log: [], buffers: [], writes: [], bindGroups: [], submits: [], passes: [], pops: 0, shaders: [], copies: [] };
    const dev = {
        pushErrorScope() { rec.log.push("push"); },
        async popErrorScope() { const k = rec.pops++; rec.log.push("pop" + k); return k === errAtPop ? { message: "fake validation error " + k } : null; },
        createShaderModule({ code }) { rec.shaders.push(code); const id = code === T.PANO_WGSL ? "pano" : code === T.GATHER2_PAR_WGSL ? "parallel" : code === T.GATHER2_SER_WGSL ? "serial" : "other"; return { id, async getCompilationInfo() { return { messages: compileErrorOn === id ? [{ type: "error", lineNum: 3, linePos: 4, message: "boom" }, ...(twoErrors ? [{ type: "error", lineNum: 7, linePos: 2, message: "second" }] : []), { type: "warning", lineNum: 1, linePos: 1, message: "ignored" }] : [{ type: "warning", lineNum: 1, linePos: 1, message: "ignored" }] }; } }; },
        async createComputePipelineAsync({ layout, compute }) { rec.log.push("pipeline:" + compute.module.id + ":" + compute.entryPoint + ":" + layout); return { id: compute.module.id, getBindGroupLayout(i) { return { of: compute.module.id, i }; } }; },
        createBuffer({ size, usage }) { const b = { size, usage, id: rec.buffers.length, destroyed: false, destroy() { this.destroyed = true; }, async mapAsync() { rec.log.push("map:" + this.id); }, getMappedRange() { return new Float32Array(size / 4).fill(7).buffer; }, unmap() { rec.log.push("unmap:" + this.id); } }; rec.buffers.push(b); return b; },
        createBindGroup({ layout, entries }) { const g = { layout, entries }; rec.bindGroups.push(g); return g; },
        createCommandEncoder() { const passes = []; return { beginComputePass() { const p = { pipeline: null, group: null, dims: null }; passes.push(p); return { setPipeline(x) { p.pipeline = x.id; }, setBindGroup(i, g) { p.group = g; }, dispatchWorkgroups(...d) { p.dims = d; }, end() {} }; }, copyBufferToBuffer(a, ao, b, bo, sz) { rec.copies.push([a.id, ao, b.id, bo, sz]); }, finish() { return { passes }; } }; },
        queue: { writeBuffer(b, off, data) { rec.writes.push({ id: b.id, off, len: data.length, first: data[0], last: data[data.length - 1] }); }, submit(cmds) { rec.submits.push(cmds.map((c) => c.passes.map((p) => ({ pipeline: p.pipeline, dims: p.dims, group: p.group })))); }, async onSubmittedWorkDone() { rec.log.push("wait"); } },
    };
    return { dev, rec };
}
const mkHandle = (opt = {}) => { const f = fakeDevice(opt); return { ...f, h: X.makeTwoPassHandle({ dev: f.dev, U: UU, M: MM, cube: CUBE4, P: P1, axes: AX, settings: {}, now: () => 0 }) }; };
{
    const { rec, h } = mkHandle();
    await h.build();
    ok("build: the three shaders are compiled in the order pano, parallel, serial, each with entry point main, an automatic layout, and an error scope around each (3 pushes, 3 pops)", rec.shaders.length === 3 && rec.shaders[0] === T.PANO_WGSL && rec.shaders[1] === T.GATHER2_PAR_WGSL && rec.shaders[2] === T.GATHER2_SER_WGSL && rec.log.filter((l) => l.startsWith("pipeline:")).join() === "pipeline:pano:main:auto,pipeline:parallel:main:auto,pipeline:serial:main:auto" && rec.log.filter((l) => l === "push").length === 3 && rec.log.filter((l) => l.startsWith("pop")).length === 3, rec.log.join(" "));
    const bytesOut = (3 * NAX + 3) * 4, bytesPano = 1024 * 512 * 4;
    await h.upload();
    ok("the handle's own sizes: n axes, 3n + 3 output words (the three spare words), W x H panorama words", h.n === NAX && h.outWords === 3 * NAX + 3 && h.panoWords === 524288);
    const bs = rec.buffers;
    ok("upload makes the buffers: the output (3n + 3 words, storage + copy source + copy destination), its read-back buffer (copy destination + map read), the panorama (W x H words, storage + copy source + copy destination) and its read-back buffer, the uniform (80 bytes, uniform + copy destination), the luminance, the tables, the axes and the ranges (storage + copy destination)", bs.length === 9 && bs[0].size === bytesOut && bs[0].usage === (UU.STORAGE | UU.COPY_SRC | UU.COPY_DST) && bs[1].size === bytesOut && bs[1].usage === (UU.COPY_DST | UU.MAP_READ) && bs[2].size === bytesPano && bs[2].usage === (UU.STORAGE | UU.COPY_SRC | UU.COPY_DST) && bs[3].size === bytesPano && bs[3].usage === (UU.COPY_DST | UU.MAP_READ) && bs[4].size === 80 && bs[4].usage === (UU.UNIFORM | UU.COPY_DST) && bs.slice(5).every((b) => b.usage === (UU.STORAGE | UU.COPY_DST)), JSON.stringify(bs.map((b) => [b.size, b.usage])));
    const w = rec.writes;
    ok("the sentinel is written to every word of the output and of the panorama before any dispatch, and the uniform, the luminance, the tables, the axes and the ranges are written once each", w.length === 7 && w[0].id === 0 && w[0].len === 3 * NAX + 3 && w[0].first === LIVENESS_SENTINEL && w[0].last === LIVENESS_SENTINEL && w[1].id === 2 && w[1].len === 524288 && w[1].first === LIVENESS_SENTINEL && w[1].last === LIVENESS_SENTINEL && w[2].id === 4 && w[2].len === 20 && new Set(w.slice(3).map((x) => x.id)).size === 4, JSON.stringify(w.map((x) => [x.id, x.len])));
    ok("the uniform that is written is the table kernel's (the cube's size 4 in slot 3, the axes' count in slot 6)", rec.writes[2].len === 20 && h.n === NAX);
    const g = rec.bindGroups, bind = (grp) => Object.fromEntries(grp.entries.map((e) => [e.binding, e.resource.buffer.id]));
    ok("the bind groups: pass 1's is the panorama (0), the uniform (1), the luminance (3) and the tables (5); each pass 2's is the output (0), the uniform (1), the axes (2), the ranges (4), the tables (5) and THE SAME panorama buffer at 6; the tables buffer is one buffer for all three; each group is made against its own pipeline's layout", g.length === 3 && g[0].layout.of === "pano" && JSON.stringify(Object.keys(bind(g[0]))) === '["0","1","3","5"]' && bind(g[0])[0] === 2 && bind(g[0])[1] === 4 && g[1].layout.of === "parallel" && g[2].layout.of === "serial" && [g[1], g[2]].every((x) => JSON.stringify(Object.keys(bind(x))) === '["0","1","2","4","5","6"]' && bind(x)[0] === 0 && bind(x)[1] === 4 && bind(x)[6] === 2) && bind(g[0])[5] === bind(g[1])[5] && bind(g[1])[5] === bind(g[2])[5] && bind(g[1])[2] === bind(g[2])[2] && bind(g[1])[4] === bind(g[2])[4], JSON.stringify(g.map(bind)));
    ok("the luminance buffer in pass 1's group is the one writeLuma rewrites (a rewrite lands in that buffer, offset 0, the whole cube)", holds(() => { const before = rec.writes.length; h.writeLuma(G.packLuma(CUBE4)); const x = rec.writes[before]; return x.id === bind(g[0])[3] && x.off === 0 && x.len === 96; }));
    ok("writeLuma before upload is refused", await (async () => { const f2 = mkHandle(); return throwsWith(() => f2.h.writeLuma(new Float32Array(96)), /upload/); })());
    const sub = (mode) => rec.submits.length;
    await h.dispatch("pano");
    ok("dispatch pano: one command buffer of one compute pass, the pano pipeline, the pano bind group, 16 x 512 x 1 workgroups; the queue awaited", rec.submits.length === 1 && rec.submits[0].length === 1 && rec.submits[0][0].length === 1 && rec.submits[0][0][0].pipeline === "pano" && rec.submits[0][0][0].group === g[0] && JSON.stringify(rec.submits[0][0][0].dims) === "[16,512,1]" && rec.log.lastIndexOf("push") < rec.log.lastIndexOf("wait") && rec.log.lastIndexOf("wait") < rec.log.length - 1 && /^pop/.test(rec.log.at(-1)), JSON.stringify(rec.submits[0]).slice(0, 200));
    await h.dispatch("parallel");
    ok("dispatch parallel: the parallel pipeline, its bind group, 1515 x 1 x 1 workgroups (a workgroup an axis)", rec.submits.at(-1)[0].length === 1 && rec.submits.at(-1)[0][0].pipeline === "parallel" && rec.submits.at(-1)[0][0].group === g[1] && JSON.stringify(rec.submits.at(-1)[0][0].dims) === "[1515,1,1]");
    await h.dispatch("serial");
    ok("dispatch serial: the serial pipeline, its bind group, 24 x 1 x 1 workgroups (a thread an axis, 64 to a group)", rec.submits.at(-1)[0].length === 1 && rec.submits.at(-1)[0][0].pipeline === "serial" && rec.submits.at(-1)[0][0].group === g[2] && JSON.stringify(rec.submits.at(-1)[0][0].dims) === "[24,1,1]");
    const before = rec.submits.length;
    await h.dispatch("both-parallel");
    ok("dispatch both-parallel: ONE submit of ONE command buffer holding TWO compute passes, pass 1 then the parallel pass 2, each with its own pipeline, bind group and size", rec.submits.length === before + 1 && rec.submits.at(-1).length === 1 && rec.submits.at(-1)[0].length === 2 && rec.submits.at(-1)[0][0].pipeline === "pano" && rec.submits.at(-1)[0][1].pipeline === "parallel" && rec.submits.at(-1)[0][0].group === g[0] && rec.submits.at(-1)[0][1].group === g[1] && JSON.stringify(rec.submits.at(-1)[0][0].dims) === "[16,512,1]" && JSON.stringify(rec.submits.at(-1)[0][1].dims) === "[1515,1,1]");
    await h.dispatch("both-serial");
    ok("dispatch both-serial: one submit, two compute passes, pass 1 then the serial pass 2, 24 workgroups", rec.submits.at(-1)[0].length === 2 && rec.submits.at(-1)[0][0].pipeline === "pano" && rec.submits.at(-1)[0][1].pipeline === "serial" && rec.submits.at(-1)[0][1].group === g[2] && JSON.stringify(rec.submits.at(-1)[0][1].dims) === "[24,1,1]");
    ok("the first dispatch of each mode is inside an error scope (5 modes -> 5 pushes after the build's and the upload's), and a second dispatch of a mode is not", await (async () => { const pushes = () => rec.log.filter((l) => l === "push").length; const p0 = pushes(); await h.dispatch("pano"); await h.dispatch("both-parallel"); return pushes() === p0; })() && rec.log.filter((l) => l === "push").length === 3 + 1 + 5);
    const copies0 = rec.copies.length, out = await h.readOut();
    ok("readOut copies the output buffer (0) into its read-back buffer (1), whole, and returns its words", rec.copies.length === copies0 + 1 && JSON.stringify(rec.copies.at(-1)) === JSON.stringify([0, 0, 1, 0, (3 * NAX + 3) * 4]) && out.length === 3 * NAX + 3 && out[0] === 7 && Array.isArray(out));
    const pano = await h.readPano();
    ok("readPano copies the panorama buffer (2) into its read-back buffer (3), whole, and returns a Float32Array COPY (still valid after the buffer is unmapped)", JSON.stringify(rec.copies.at(-1)) === JSON.stringify([2, 0, 3, 0, 524288 * 4]) && pano instanceof Float32Array && pano.length === 524288 && pano[0] === 7 && rec.log.filter((l) => l === "unmap:3").length === 1);
    const w0 = rec.writes.length;
    h.resetOut();
    ok("resetOut writes the sentinel into every word of the OUTPUT buffer (and not the panorama's)", rec.writes.length === w0 + 1 && rec.writes.at(-1).id === 0 && rec.writes.at(-1).len === 3 * NAX + 3 && rec.writes.at(-1).first === LIVENESS_SENTINEL && rec.writes.at(-1).last === LIVENESS_SENTINEL);
    ok("an unknown mode is refused before any pass is encoded", await (async () => { const s0 = rec.submits.length; const r = await rejectsWith(() => h.dispatch("tree"), /mode/); return r && rec.submits.length === s0; })());
    h.destroy();
    ok("destroy destroys every buffer (9)", rec.buffers.every((b) => b.destroyed) && rec.buffers.length === 9);
}
{
    const a = mkHandle({ compileErrorOn: "serial" });
    ok("a shader that does not compile fails the build, loudly, with its name and the compiler's own words (and only the errors: the warning is not in it), and its error scope is closed", await (async () => { try { await a.h.build(); return false; } catch (e) { return /WGSL did not compile \(serial\): 3:4 boom/.test(e.message) && !/ignored/.test(e.message) && a.rec.log.filter((l) => l.startsWith("pop")).length === 3 && !a.rec.log.includes("pipeline:serial:main:auto"); } })());
    ok("ADDED AFTER THE FIRST SWEEP: a shader with TWO compile errors reports both, in the compiler's order, each with its line and column (N21 reported only the first); the single-error rows above are still single-error (my first edit of the fake gave every compile error a second one, and the re-sweep showed N19, `errs.length > 1`, going green because of it)", await (async () => { const a1 = mkHandle({ compileErrorOn: "parallel", twoErrors: true }); try { await a1.h.build(); return false; } catch (e) { return /WGSL did not compile \(parallel\): 3:4 boom; 7:2 second$/.test(e.message); } })());
    ok("ADDED AFTER THE FIRST SWEEP: upload waits for the queue as its LAST act, once, after its error scope is closed (the sentinels and the data have landed before the first dispatch)", await (async () => { const f = mkHandle(); await f.h.build(); const w0 = f.rec.log.filter((l) => l === "wait").length, k0 = f.rec.log.length; await f.h.upload(); const after = f.rec.log.slice(k0); return f.rec.log.filter((l) => l === "wait").length === w0 + 1 && after.at(-1) === "wait" && /^pop/.test(after.at(-2)); })());
    ok("ADDED AFTER THE FIRST SWEEP: a panorama WIDER than the default (2048 x 16, 1 sub-sample) is dispatched 32 x 16 x 1 workgroups and one TALLER (64 x 600) 1 x 600 x 1 (N10: the dims of the defaults, 16 x 512, would leave the right half and the bottom rows unwritten; the sizes in the earlier rows are all inside the default's)", await (async () => { const out = []; for (const st of [{ width: 2048, height: 16, ss: 1 }, { width: 64, height: 600, ss: 1 }]) { const f = fakeDevice(); const h = X.makeTwoPassHandle({ dev: f.dev, U: UU, M: MM, cube: CUBE4, P: P1, axes: AX, settings: st, now: () => 0 }); await h.build(); await h.upload(); await h.dispatch("pano"); out.push(JSON.stringify(f.rec.submits.at(-1)[0][0].dims)); h.destroy(); } return out.join() === "[32,16,1],[1,600,1]"; })(), "");
    const a2 = mkHandle({ compileErrorOn: "pano" });
    ok("a pass-1 compile error stops the build before the other pipelines are made", await (async () => { try { await a2.h.build(); return false; } catch (e) { return /\(pano\)/.test(e.message) && a2.rec.log.filter((l) => l.startsWith("pipeline:")).length === 0; } })());
    const b = mkHandle({ errAtPop: 1 });
    ok("a pipeline the device rejects fails the build, loudly, naming the pipeline and carrying the device's message", await rejectsWith(() => b.h.build(), /the device rejected the parallel pipeline: fake validation error 1/));
    const c = mkHandle({ errAtPop: 3 });
    ok("a bind group the device rejects fails the upload, loudly, with the device's message", await (async () => { await c.h.build(); return rejectsWith(() => c.h.upload(), /rejected a bind group: fake validation error 3/); })());
    const d = mkHandle({ errAtPop: 4 });
    ok("a dispatch the device rejects fails the FIRST dispatch of the mode, loudly, with the word REJECTED and the mode, and the device's message", await (async () => { await d.h.build(); await d.h.upload(); return rejectsWith(() => d.h.dispatch("both-parallel"), /the device REJECTED the both-parallel dispatch.*fake validation error 4/); })());
}

// ============================================================================================================================================
sec("5. THE FORECASTS, at and across each registered boundary");
const acc0 = () => ({ median: 0.0001, p95: 0.001, max: 0.05, same: 0.985, dMax: 1, relW: 3.6e-5, ahead: { gpuPixels: 2536, cpuPixels: 2536, diffPct: 0.001 } });
const sm = (m) => ({ n: 20, median: m, min: m * 0.9, max: m * 1.2 });
const base = (software) => ({ software, adapter: { name: software ? "swiftshader / fake" : "nvidia / fake" }, size: 256, reps: 20, warmup: 3, n: 1515, settings: { width: 1024, height: 512, ss: 2 }, cpuMs: 300, floor: sm(0.3), buildMs: 80, uploadMs: 9,
    first: { dispatch: sm(20) }, second: { dispatch: sm(24) }, passes: { pano: sm(6) },
    variants: { parallel: { acc: acc0(), countsVsSecond: 0, repeatable: true, pass2: sm(3), both: sm(4), frame: sm(14) }, serial: { acc: acc0(), countsVsSecond: 0, repeatable: true, pass2: sm(12), both: sm(9) } },
    pano: { n: 524288, over: 100, overFrac: 100 / 524288, maxDiff: 0.2, worst: 5 }, panoRepeatable: true, variantGapPct: 1e-6 });
const row = (r, id) => X.forecastRows(r).find((x) => x.id === id);
const verdict = (r, id) => row(r, id).held;
{
    const hw = base(false), sw = base(true);
    ok("hardware: T1 to T6 and W1 to W8 are graded (true or false), T7 alone is NOT READ (null); 15 rows in the registered order", X.forecastRows(hw).map((x) => x.id).join() === "T1,T2,T3,T4,T5,T6,T7,W1,W2,W3,W4,W5,W6,W7,W8" && X.forecastRows(hw).every((x) => (x.id === "T7") === (x.held === null)) && X.forecastRows(hw).filter((x) => x.id !== "T7").every((x) => typeof x.held === "boolean"));
    ok("software: T1 to T7 are graded, W1 to W8 are all NOT READ, and a NOT READ row says why", X.forecastRows(sw).filter((x) => x.id[0] === "T").every((x) => typeof x.held === "boolean") && X.forecastRows(sw).filter((x) => x.id[0] === "W").every((x) => x.held === null && /NOT READ: this adapter is software/.test(x.detail)) && /NOT READ: this adapter is hardware/.test(row(hw, "T7").detail));
    ok("a base report holds every graded forecast (the boundary rows below move one number at a time)", X.forecastRows(hw).filter((x) => x.held !== null).every((x) => x.held === true) && X.forecastRows(sw).filter((x) => x.held !== null).every((x) => x.held === true));
    const mv = (soft, f) => { const r = base(soft); f(r); return r; };
    // T1
    ok("T1: 0.05 percent of the pixels over is held (262 of 524288 is 0.04997 percent), 0.0501 percent missed; a largest difference of 0.26 is held, 0.261 missed", verdict(mv(false, (r) => { r.pano.overFrac = 0.0005; }), "T1") === true && verdict(mv(false, (r) => { r.pano.overFrac = 0.000501; }), "T1") === false && verdict(mv(false, (r) => { r.pano.maxDiff = 0.26; }), "T1") === true && verdict(mv(false, (r) => { r.pano.maxDiff = 0.261; }), "T1") === false);
    // T2
    ok("T2: median 0.001 and max 0.1 are held, 0.0011 and 0.101 missed, for the PARALLEL variant and for the SERIAL one separately", [["parallel"], ["serial"]].every(([v]) => verdict(mv(false, (r) => { r.variants[v].acc.median = 0.001; r.variants[v].acc.max = 0.1; }), "T2") === true && verdict(mv(false, (r) => { r.variants[v].acc.median = 0.0011; }), "T2") === false && verdict(mv(false, (r) => { r.variants[v].acc.max = 0.101; }), "T2") === false));
    // T3
    ok("T3: one axis whose count differs from the table kernel's is a miss, for either variant; none is held", [["parallel"], ["serial"]].every(([v]) => verdict(mv(false, (r) => { r.variants[v].countsVsSecond = 1; }), "T3") === false) && verdict(base(false), "T3") === true);
    // T4
    ok("T4: counts equal in 95 percent are held, 94.9 missed; a count 2 apart is held, 3 apart missed; for either variant", [["parallel"], ["serial"]].every(([v]) => verdict(mv(false, (r) => { r.variants[v].acc.same = 0.95; }), "T4") === true && verdict(mv(false, (r) => { r.variants[v].acc.same = 0.949; }), "T4") === false && verdict(mv(false, (r) => { r.variants[v].acc.dMax = 2; }), "T4") === true && verdict(mv(false, (r) => { r.variants[v].acc.dMax = 3; }), "T4") === false));
    // T5
    ok("T5: a run that does not repeat is a miss for the parallel variant, for the serial one, and for the panorama, each alone", verdict(mv(false, (r) => { r.variants.parallel.repeatable = false; }), "T5") === false && verdict(mv(false, (r) => { r.variants.serial.repeatable = false; }), "T5") === false && verdict(mv(false, (r) => { r.panoRepeatable = false; }), "T5") === false);
    // T6
    ok("T6: a gap of 1e-5 percent is held, 1.01e-5 missed; infinity (a NaN somewhere) missed", verdict(mv(false, (r) => { r.variantGapPct = 1e-5; }), "T6") === true && verdict(mv(false, (r) => { r.variantGapPct = 1.01e-5; }), "T6") === false && verdict(mv(false, (r) => { r.variantGapPct = Infinity; }), "T6") === false);
    // T7
    ok("T7 (software only): the two-pass dispatch at exactly 0.5 of the table kernel's is held (12 of 24), 12.01 missed", verdict(mv(true, (r) => { r.variants.parallel.both.median = 12; }), "T7") === true && verdict(mv(true, (r) => { r.variants.parallel.both.median = 12.01; }), "T7") === false && verdict(mv(true, (r) => { r.second.dispatch.median = 30; r.variants.parallel.both.median = 15; }), "T7") === true);
    // W1, W2
    ok("W1: the parallel two-pass dispatch at 16 ms is held, 16.01 missed; W2: at 5 ms held, 5.01 missed", verdict(mv(false, (r) => { r.variants.parallel.both.median = 16; }), "W1") === true && verdict(mv(false, (r) => { r.variants.parallel.both.median = 16.01; }), "W1") === false && verdict(mv(false, (r) => { r.variants.parallel.both.median = 5; }), "W2") === true && verdict(mv(false, (r) => { r.variants.parallel.both.median = 5.01; }), "W2") === false);
    // W3, W4, W5
    ok("W3: the parallel dispatch at exactly 0.5 of the first kernel's (10 of 20) is held, 10.01 missed (the SERIAL one's number does not matter)", verdict(mv(false, (r) => { r.variants.parallel.both.median = 10; }), "W3") === true && verdict(mv(false, (r) => { r.variants.parallel.both.median = 10.01; }), "W3") === false && verdict(mv(false, (r) => { r.variants.serial.both.median = 99; }), "W3") === true);
    ok("W4: the serial dispatch at 0.5 of the first kernel's is held, 10.01 missed (the parallel one's number does not matter)", verdict(mv(false, (r) => { r.variants.serial.both.median = 10; }), "W4") === true && verdict(mv(false, (r) => { r.variants.serial.both.median = 10.01; }), "W4") === false && verdict(mv(false, (r) => { r.variants.parallel.both.median = 99; }), "W4") === true);
    ok("W5: the parallel dispatch at 0.7 of the serial one's (6.3 of 9) is held, 6.4 missed", verdict(mv(false, (r) => { r.variants.parallel.both.median = 6.3; }), "W5") === true && verdict(mv(false, (r) => { r.variants.parallel.both.median = 6.4; }), "W5") === false);
    // W6
    ok("W6: the whole frame (the parallel variant's) at 16 ms is held, 16.01 missed", verdict(mv(false, (r) => { r.variants.parallel.frame.median = 16; }), "W6") === true && verdict(mv(false, (r) => { r.variants.parallel.frame.median = 16.01; }), "W6") === false);
    // W7
    ok("W7: accuracy on hardware at the same bounds as T2, for each variant: median 0.0011 or max 0.101 missed", [["parallel"], ["serial"]].every(([v]) => verdict(mv(false, (r) => { r.variants[v].acc.median = 0.001; r.variants[v].acc.max = 0.1; }), "W7") === true && verdict(mv(false, (r) => { r.variants[v].acc.median = 0.0011; }), "W7") === false && verdict(mv(false, (r) => { r.variants[v].acc.max = 0.101; }), "W7") === false));
    // W8
    ok("W8: pass 1 alone longer than the parallel pass 2 alone is held, EQUAL is missed (strictly longer), shorter missed", verdict(mv(false, (r) => { r.passes.pano.median = 3.01; }), "W8") === true && verdict(mv(false, (r) => { r.passes.pano.median = 3; }), "W8") === false && verdict(mv(false, (r) => { r.passes.pano.median = 2; }), "W8") === false);
    ok("the details carry the numbers each verdict was made from (the parallel and serial medians and the first kernel's in W3, W4 and W5, the passes in W8, the frame in W6)", /4\.00 ms against 20\.0, ratio 0\.20/.test(row(hw, "W3").detail) && /9\.00 ms against 20\.0, ratio 0\.45/.test(row(hw, "W4").detail) && /4\.00 ms against 9\.00, ratio 0\.44/.test(row(hw, "W5").detail) && /6\.00 ms, pass 2 3\.00 ms/.test(row(hw, "W8").detail) && /14\.0 ms/.test(row(hw, "W6").detail), [row(hw, "W3").detail, row(hw, "W5").detail].join(" | "));
    // formatReport
    const lines = X.formatReport(hw), text = lines.join("\n");
    ok("formatReport: every line is a `----` line; the adapter is named (hardware, or SOFTWARE for a software one); the cube, the pose, the axes, the panorama's size and the repetition counts are in it", lines.every((l) => l.startsWith("  ----  ")) && /adapter: nvidia \/ fake \(hardware\); cube 256 x 256 x 6, pose P1, 1515 axes, panorama 1024 x 512, 2 x 2 sub-samples, 3 warm-up and 20 timed/.test(lines[0]) && /\(SOFTWARE\)/.test(X.formatReport(sw)[0]));
    ok("formatReport: the floor, the CPU path, the first and table kernels, pass 1 alone and its build and upload, and per variant pass 2 alone, the two passes, and the accuracy lines, each carrying ITS OWN numbers", /the floor of a submit-and-wait .* median 0\.30 \(min 0\.27, max 0\.36\) ms/.test(text) && /the CPU path \(panorama and gather, both eyes\): 300\.0 ms/.test(text) && /the first kernel .* median 20\.0 \(min 18\.0, max 24\.0\) ms/.test(text) && /the table kernel .* median 24\.0/.test(text) && /pass 1 alone .*median 6\.00.*build of the three pipelines 80\.0 ms, upload 9\.00 ms/.test(text) && /pass 2 parallel .* alone: dispatch median 3\.00/.test(text) && /pass 2 serial .* alone: dispatch median 12\.0/.test(text) && /the two passes, parallel, one submit: dispatch median 4\.00 \(min 3\.60, max 4\.80\) ms; a whole frame .* median 14\.0 ms/.test(text) && /the two passes, serial, one submit: dispatch median 9\.00/.test(text) && !/the two passes, serial, one submit.*whole frame/.test(text));
    ok("formatReport: each variant's accuracy line carries that variant's numbers (the parallel's 0.00011 is not the serial's 0.00022) and the count of axes that differ from the table kernel's", await (async () => { const r = clone(hw); r.variants.parallel.acc.median = 0.00011; r.variants.serial.acc.median = 0.00022; r.variants.parallel.countsVsSecond = 0; r.variants.serial.countsVsSecond = 5; const t = X.formatReport(r).join("\n"); return /the two passes, parallel: against the CPU gather median 0\.00011.*, 0 axes differ from the table kernel's/.test(t) && /the two passes, serial: against the CPU gather median 0\.00022.*, 5 axes differ from the table kernel's/.test(t); })());
    ok("formatReport: the panorama line (pixels over, the largest difference and its pixel, repeatability, the variants' gap) and the straight-ahead counts", /the panorama against panoramaFromCube: 100 of 524288 pixels over 0\.00001, the largest difference 2\.00e-1 \(pixel 5\); repeated run identical true; the two variants differ by at most 1\.00e-6 percent/.test(text) && /straight ahead 2536 pixels against 2536/.test(text));
    ok("formatReport: HELD, MISSED and NOT READ are printed from the verdict, each forecast with its id: a miss reads MISSED, a software run reads NOT READ for every W row", await (async () => { const r = clone(hw); r.variants.parallel.both.median = 17; const t = X.formatReport(r).join("\n"); const s = X.formatReport(sw).join("\n"); return /FORECAST W1: MISSED -- /.test(t) && /FORECAST W7: HELD -- /.test(t) && /FORECAST T7: NOT READ -- /.test(t) && /FORECAST W5: NOT READ -- /.test(s) && /FORECAST T7: HELD -- /.test(s) && X.formatReport(hw).filter((l) => l.includes("FORECAST")).length === 15; })());
}

// ============================================================================================================================================
sec("5b. THE REPORT'S EXACT LINES AND THE RUN WITH ITS DEVICE-FACING FUNCTIONS SCRIPTED (added after the first sweep: 89 of 375 mutants of the tool stayed green, all in the report's text and in runTwoPass, which the registered run reaches only through forecasts that are printed, not asserted)");
{
    // ---- every forecast's detail, from numbers that differ from one another, so a swapped or a mislabelled number is a different string
    const mk = (soft) => { const r = clone(base(soft)); r.panoRepeatable = soft; r.pano = { n: 524288, over: 123, overFrac: 123 / 524288, maxDiff: 0.0321, worst: 9 };
        r.variants.parallel.acc = { ...acc0(), median: 0.00011, max: 0.00055, p95: 0.00033, same: 0.9876, dMax: 2, relW: 4.2e-5, ahead: { gpuPixels: 2540, cpuPixels: 2536, diffPct: 0.001 } };
        r.variants.serial.acc = { ...acc0(), median: 0.00022, max: 0.00066, p95: 0.00044, same: 0.9123, dMax: 1, relW: 5.5e-5, ahead: { gpuPixels: 2530, cpuPixels: 2536, diffPct: 0.002 } };
        r.variants.parallel.countsVsSecond = 4; r.variants.serial.countsVsSecond = 6; r.variants.parallel.repeatable = true; r.variants.serial.repeatable = false; r.variantGapPct = 3.31e-4; return r; };
    const rh = mk(false), rs = mk(true), D = (r, id) => row(r, id).detail;
    const T2d = "parallel median 0.00011 max 0.00055, serial median 0.00022 max 0.00066";
    ok("every forecast's detail carries its own numbers, parallel and serial each in its own place: T1 pixels over, their percent and the largest difference; T2 and W7 the medians and maxima; T3 the axes that differ; T4 the equal fractions and the farthest counts; T5 the three repeats; T6 the gap", D(rh, "T1") === "123 pixels (0.0235 percent) over, the largest difference 3.21e-2" && D(rh, "T2") === T2d && D(rh, "W7") === T2d && D(rh, "T3") === "axes that differ: parallel 4, serial 6" && D(rh, "T4") === "parallel equal in 98.8 percent, at most 2 apart; serial 91.2, 1" && D(rh, "T5") === "parallel true, serial false, panorama false" && D(rs, "T5") === "parallel true, serial false, panorama true" && D(rh, "T6") === "the largest gap 3.31e-4 percent", [D(rh, "T1"), D(rh, "T3"), D(rh, "T4"), D(rh, "T5"), D(rh, "T6")].join(" | "));
    ok("T7's detail (software): the two-pass median, the table kernel's, and their ratio, in that order (4.00 ms against 24.0, ratio 0.17)", D(rs, "T7") === "4.00 ms against 24.0, ratio 0.17", D(rs, "T7"));
    ok("the hardware rows' details, each with its own numbers: W1 and W2 the parallel two-pass median, W3 against the first kernel, W4 the serial against the first, W5 the parallel against the serial, W6 the frame, W8 pass 1 then pass 2", D(rh, "W1") === "4.00 ms" && D(rh, "W2") === "4.00 ms" && D(rh, "W3") === "4.00 ms against 20.0, ratio 0.20" && D(rh, "W4") === "9.00 ms against 20.0, ratio 0.45" && D(rh, "W5") === "4.00 ms against 9.00, ratio 0.44" && D(rh, "W6") === "14.0 ms" && D(rh, "W8") === "pass 1 6.00 ms, pass 2 3.00 ms", ["W1", "W3", "W4", "W5", "W6", "W8"].map((id) => D(rh, id)).join(" | "));
    // ---- the report's lines, whole
    const L = X.formatReport(rh), Ls = X.formatReport(rs), has = (lines, s) => lines.includes(s);
    ok("formatReport: the parallel variant's accuracy line, whole, with every number of ITS OWN (median, p95 AND max each in its place, the fraction as a percent, the farthest count, the count of axes that differ from the table kernel's, the worst relative weight, the straight-ahead counts GPU first, the repeat)", has(L, "  ----  the two passes, parallel: against the CPU gather median 0.00011, p95 0.00033, max 0.00055 percent of full scale; counts equal in 98.8 percent, at most 2 apart, 4 axes differ from the table kernel's; worst relative weight 4.2e-5; straight ahead 2540 pixels against 2536; repeated run identical true"), L.filter((l) => /two passes, parallel: against/.test(l)).join());
    ok("formatReport: the serial variant's accuracy line, whole, the same", has(L, "  ----  the two passes, serial: against the CPU gather median 0.00022, p95 0.00044, max 0.00066 percent of full scale; counts equal in 91.2 percent, at most 1 apart, 6 axes differ from the table kernel's; worst relative weight 5.5e-5; straight ahead 2530 pixels against 2536; repeated run identical false"), L.filter((l) => /two passes, serial: against/.test(l)).join());
    ok("formatReport: the panorama line, whole (the threshold 0.00001, the count, the largest difference and its pixel, the repeat -- false in the hardware report and true in the software one, so neither a constant true nor a constant false passes -- the variants' gap to three figures)", has(L, "  ----  the panorama against panoramaFromCube: 123 of 524288 pixels over 0.00001, the largest difference 3.21e-2 (pixel 9); repeated run identical false; the two variants differ by at most 3.31e-4 percent of full scale") && has(Ls, "  ----  the panorama against panoramaFromCube: 123 of 524288 pixels over 0.00001, the largest difference 3.21e-2 (pixel 9); repeated run identical true; the two variants differ by at most 3.31e-4 percent of full scale"), L.filter((l) => /the panorama against/.test(l)).join());
    ok("formatReport: EVERY forecast line, whole: its id, HELD or MISSED or NOT READ, its text, and its detail (hardware and software)", [[rh, L], [rs, Ls]].every(([r, lines]) => X.forecastRows(r).every((x) => has(lines, `  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`))) && L.filter((l) => l.includes("FORECAST")).length === 15 && Ls.filter((l) => l.includes("FORECAST")).length === 15);
    ok("formatReport: a number that is not finite is printed as it is (Infinity, NaN), not as a zero or an empty field; one at 10 or over has one decimal and one under 10 has two", await (async () => { const r = clone(rh); r.cpuMs = Infinity; r.floor.median = NaN; r.first.dispatch.median = 9.994; r.second.dispatch.median = 10.04; const t2 = X.formatReport(r).join("\n"); return /the CPU path \(panorama and gather, both eyes\): Infinity ms/.test(t2) && /a submit-and-wait .*: median NaN \(/.test(t2) && /the first kernel .*median 9\.99 \(/.test(t2) && /the table kernel .*median 10\.0 \(/.test(t2); })());

    // ---- runTwoPass with the device-facing functions scripted
    const nA = 70, CUBE8 = B.noiseCube(8), PX = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), UUx = { STORAGE: 1 }, MMx = { READ: 1 };
    const axesS = (() => { const a = new Float64Array(3 * nA); for (let k = 0; k < nA; k++) { a[3 * k] = 1; a[3 * k + 1] = 0.001 * k; } return a; })();
    const mkGather = () => ({ values: Float64Array.from({ length: nA }, (_, k) => 0.2 + 0.005 * k), pixels: Int32Array.from({ length: nA }, (_, k) => 1000 + k), weight: Float64Array.from({ length: nA }, (_, k) => 50 + k) });
    const edit = (g, f) => { const c = { values: Float64Array.from(g.values), pixels: Int32Array.from(g.pixels), weight: Float64Array.from(g.weight) }; f(c); return c; };
    const packG = (g) => { const w = new Float32Array(3 * nA + 3).fill(LIVENESS_SENTINEL); for (let k = 0; k < nA; k++) { w[3 * k] = g.values[k]; w[3 * k + 1] = g.pixels[k]; w[3 * k + 2] = g.weight[k]; } return w; };
    const C = mkGather(), S2 = edit(C, (c) => { c.pixels[5] += 1; c.pixels[nA - 1] += 2; c.values[5] += 0.001; }), PA = edit(C, (c) => { c.values[2] += 0.003; c.pixels[5] += 1; c.pixels[7] += 3; c.pixels[9] += 1; c.pixels[nA - 1] += 1; });
    const SA = edit(C, (c) => { c.values[4] += 0.01; c.pixels[2] += 1; }), SB = edit(SA, (c) => { c.values[8] += 0.02; });
    const cpuPano = Float32Array.from({ length: 40 }, (_, k) => k / 40), pp = (f) => { const a = Float32Array.from(cpuPano); f(a); return a; };
    const PP1 = pp((a) => { a[3] += 0.001; a[8] += 0.3; }), PP2 = pp((a) => { a[3] += 0.001; a[8] += 0.3; a[12] += 0.25; }), SP1 = pp((a) => { a[5] += 0.5; }), SP2 = pp((a) => { a[5] += 0.5; a[20] += 0.125; });
    const mkKit = ({ panoPar = [PP1, PP1], panoSer = [SP1, SP1], withOpen = null } = {}) => {
        const rec = { log: [], kernels: [], tp: [], nc: [], cpu: [], pano: [], tk: [], tm: [], tf: [], made: {}, violations: 0, opened: [] };
        let clock = 0, lastMode = null, needReset = true; const reads = { out: {}, pano: {} }, seq = [0, 4, 100, 110]; let si = 0;
        const outS = { "both-parallel": [packG(PA), packG(PA)], "both-serial": [packG(SA), packG(SB)] }, panoS = { "both-parallel": panoPar, "both-serial": panoSer };
        const tag = (name) => (rec.made[name] = { n: 7, median: name.length + 0.5, min: 0, max: 99, tag: name });
        const kit = {
            noiseCube: (size) => { rec.nc.push(size); return CUBE8; }, benchAxes: () => axesS, now: () => seq[si++ % seq.length],
            gatherCpu: (cube, P, axes) => { rec.cpu.push({ cube, P, axes }); return C; }, panoramaCpu: (cube, P, settings) => { rec.pano.push({ cube, P, settings }); return { data: cpuPano }; },
            makeHandle: (a) => { const kind = a.code === B.FLOOR_WGSL ? "floor" : a.code === G.GATHER_WGSL ? "first" : a.code === G.GATHER_TABLES_WGSL ? "second" : "other"; const k = { kind, args: a, destroyed: 0 }; rec.kernels.push(k); return { kind, destroy() { k.destroyed++; } }; },
            timeKernel: async (h, o) => { rec.tk.push({ kind: h.kind, o }); return { dispatch: tag("k-" + h.kind), raw: h.kind === "second" ? Array.from(packG(S2)) : new Array(3 * nA + 3).fill(0) }; },
            makeTwoPassHandle: (a) => { rec.tp.push(a); return {
                now() { return clock; }, async build() { rec.log.push("build"); clock += 100; }, async upload() { rec.log.push("upload"); clock += 7; }, resetOut() { rec.log.push("reset"); needReset = false; },
                async dispatch(mode) { rec.log.push("dispatch:" + mode); if (needReset) rec.violations++; needReset = true; lastMode = mode; },
                async readOut() { rec.log.push("readOut"); const i = reads.out[lastMode] = (reads.out[lastMode] ?? -1) + 1; return Array.from(outS[lastMode][i]); },
                async readPano() { rec.log.push("readPano"); const i = reads.pano[lastMode] = (reads.pano[lastMode] ?? -1) + 1; return Float32Array.from(panoS[lastMode][i]); },
                destroy() { rec.log.push("destroy"); } }; },
            timeMode: async (h, mode, o) => { rec.log.push("timeMode:" + mode); rec.tm.push({ mode, o }); return tag(mode); },
            timeFrame: async (h, o) => { rec.log.push("timeFrame:" + o.mode); rec.tf.push(o); return tag("frame"); },
        };
        if (withOpen) kit.openDevice = async (a) => { rec.opened.push(a); return withOpen; };
        else kit.openDevice = async (a) => { rec.opened.push(a); throw new Error("openDevice must not be called when a device is handed in"); };
        return { kit, rec };
    };
    const mkDev = (software, info = { vendor: "VEND", architecture: "ARCH" }) => { const rec = { destroyed: 0 }, dev = { destroy() { rec.destroyed++; } }; return { rec, dev, od: { skipped: false, adapter: info ? { info } : {}, dev, U: UUx, M: MMx, named: { name: "NAME", software } } }; };
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
    const WANT = ["build", "upload", "reset", "dispatch:both-parallel", "readOut", "readPano", "reset", "dispatch:both-parallel", "readOut", "readPano", "reset", "dispatch:both-serial", "readOut", "readPano", "reset", "dispatch:both-serial", "readOut", "readPano", "timeMode:pano", "timeMode:parallel", "timeMode:both-parallel", "timeMode:serial", "timeMode:both-serial", "timeFrame:both-parallel", "destroy"];
    const dvA = mkDev(false), KA = mkKit(), rA = await X.runTwoPass({ size: 12, reps: 5, warmup: 2, e2eReps: 3, device: dvA.od, kit: KA.kit }), kr = KA.rec, kern = (k) => kr.kernels.find((x) => x.kind === k);
    ok("runTwoPass (scripted): the handle's calls come in this order and no other -- build, upload, then for each variant two reads each of which is a reset, the mode's dispatch, the output read and the panorama read, then pass 1, the parallel pass 2 and its two passes, the serial's, the frame, and the handle destroyed; and no dispatch ever runs without a reset before it", eq(kr.log, WANT) && kr.violations === 0, kr.log.join(","));
    ok("runTwoPass (scripted): it asks for a cube of the size it was given, makes the handle with the device, the cube, the fly's pose, the 70 axes and the default settings, and runs the CPU gather twice and the CPU panorama once on that cube and pose", eq(kr.nc, [12]) && kr.tp.length === 1 && kr.tp[0].dev === dvA.dev && kr.tp[0].U === UUx && kr.tp[0].M === MMx && kr.tp[0].cube === CUBE8 && eq(kr.tp[0].P, PX) && kr.tp[0].axes === axesS && eq(kr.tp[0].settings, T.twoPassSettings({})) && kr.cpu.length === 2 && kr.cpu.every((c) => c.cube === CUBE8 && eq(c.P, PX) && c.axes === axesS) && kr.pano.length === 1 && kr.pano[0].cube === CUBE8 && eq(kr.pano[0].P, PX) && eq(kr.pano[0].settings, T.twoPassSettings({})));
    ok("runTwoPass (scripted): the three bench kernels are made and timed in the order floor, first, table kernel, each with the repetitions it was given (warm-up 2, reps 5) and each destroyed once; the floor writes 4 words from 1 workgroup", eq(kr.kernels.map((k) => k.kind), ["floor", "first", "second"]) && eq(kr.tk.map((x) => [x.kind, x.o]), [["floor", { warmup: 2, reps: 5 }], ["first", { warmup: 2, reps: 5 }], ["second", { warmup: 2, reps: 5 }]]) && kr.kernels.every((k) => k.destroyed === 1) && kern("floor").args.outCount === 4 && kern("floor").args.workgroups === 1 && kern("floor").args.code === B.FLOOR_WGSL);
    const wgs = Math.ceil(nA / G.GATHER_WG), ax3 = G.packAxes(axesS), lum = G.packLuma(CUBE8), f1 = kern("first").args, f2 = kern("second").args;
    ok("runTwoPass (scripted): the first kernel is made with 3n + 3 = 213 output words, ceil(n / the workgroup size) workgroups, flyGatherWgsl's own uniform for this cube, pose and n, and its two inputs (the axes, the luminance) at their bindings", f1.outCount === 3 * nA + 3 && f1.workgroups === wgs && wgs === 2 && same(f1.uniform, G.packUniform(CUBE8, PX, nA, {})) && f1.inputs.length === 2 && f1.inputs[0].binding === G.GATHER_BINDINGS.axes && same(f1.inputs[0].data, ax3) && f1.inputs[1].binding === G.GATHER_BINDINGS.luma && same(f1.inputs[1].data, lum));
    ok("runTwoPass (scripted): the table kernel is made the same way with ITS uniform (the cone's cosine in slot 7) and its four inputs: the axes, the luminance, the ranges and the tables, at their bindings", f2.outCount === 3 * nA + 3 && f2.workgroups === wgs && same(f2.uniform, G.packUniformTables(CUBE8, PX, nA, {})) && f2.inputs.length === 4 && f2.inputs[0].binding === G.GATHER_TABLES_BINDINGS.axes && same(f2.inputs[0].data, ax3) && f2.inputs[1].binding === G.GATHER_TABLES_BINDINGS.luma && same(f2.inputs[1].data, lum) && f2.inputs[2].binding === G.GATHER_TABLES_BINDINGS.range && same(f2.inputs[2].data, G.packRanges(axesS)) && f2.inputs[3].binding === G.GATHER_TABLES_BINDINGS.tab && same(f2.inputs[3].data, G.packTables()));
    ok("runTwoPass (scripted): each timed field is the object the timing of ITS mode returned (pass 1 from 'pano', each pass 2 from its own name, each two-pass from 'both-' and its name, the floor, the first and table kernels each from their own, the frame from the frame timing), with the warm-up and reps given; the frame's timing is asked for the parallel variant on the 70 axes with 3 frames", kr.made["pano"] === rA.passes.pano && kr.made["parallel"] === rA.variants.parallel.pass2 && kr.made["both-parallel"] === rA.variants.parallel.both && kr.made["serial"] === rA.variants.serial.pass2 && kr.made["both-serial"] === rA.variants.serial.both && kr.made["frame"] === rA.variants.parallel.frame && kr.made["k-floor"] === rA.floor && kr.made["k-first"] === rA.first.dispatch && kr.made["k-second"] === rA.second.dispatch && kr.tm.length === 5 && kr.tm.every((x) => eq(x.o, { warmup: 2, reps: 5 })) && kr.tf.length === 1 && kr.tf[0].cube === CUBE8 && kr.tf[0].n === nA && kr.tf[0].mode === "both-parallel" && kr.tf[0].reps === 3);
    ok("runTwoPass (scripted): the run reports its own inputs: not skipped, the adapter's name, vendor and architecture, software false, size 12, reps 5, warm-up 2, n 70, the settings, 100 for the build and 7 for the upload (the handle's clock moves 100 in build and 7 in upload: each is read around ITS call), and the CPU path's best of two (4, not the 10 of the second)", rA.skipped === false && eq(rA.adapter, { name: "NAME", vendor: "VEND", architecture: "ARCH" }) && rA.software === false && rA.size === 12 && rA.reps === 5 && rA.warmup === 2 && rA.n === nA && eq(rA.settings, T.twoPassSettings({})) && rA.buildMs === 100 && rA.uploadMs === 7 && rA.cpuMs === 4, JSON.stringify([rA.buildMs, rA.uploadMs, rA.cpuMs]));
    const uA = (g, id) => G.unpackGather(packG(g), nA), accE = (g) => B.accuracy(uA(g), C);
    ok("runTwoPass (scripted): each variant's accuracy is the accuracy of ITS OWN first read against the CPU gather (the serial's second read, which differs at one axis, is not used), its counts differ from the TABLE KERNEL's in 3 axes each (not from the CPU's: 4 and 1), including the LAST axis, and its words written are the 3 x 70 results with the 3 spare words untouched", eq(rA.variants.parallel.acc, accE(PA)) && eq(rA.variants.serial.acc, accE(SA)) && rA.variants.parallel.countsVsSecond === 3 && rA.variants.serial.countsVsSecond === 3 && rA.variants.parallel.wrote === 3 * nA && rA.variants.serial.wrote === 3 * nA && rA.variants.parallel.pad.every((v) => v === LIVENESS_SENTINEL) && rA.variants.serial.pad.every((v) => v === LIVENESS_SENTINEL), JSON.stringify([rA.variants.parallel.countsVsSecond, rA.variants.serial.countsVsSecond]));
    ok("runTwoPass (scripted): a variant is repeatable only if its two reads are the same words (the parallel's are, the serial's second differs at one axis), and the panorama is repeatable when both variants' two panoramas are", rA.variants.parallel.repeatable === true && rA.variants.serial.repeatable === false && rA.panoRepeatable === true);
    ok("runTwoPass (scripted): the panorama difference is the PARALLEL variant's first panorama against the CPU's at the registered 1e-5 (two pixels over: 0.001 and 0.3; the serial's own panorama differs from the parallel's elsewhere), and the gap between the variants is the parallel values against the SERIAL's (1 percent at the axis where they differ most), not against the CPU's", eq(rA.pano, T.panoDifference(PP1, cpuPano, X.THRESHOLDS.panoOverAbs)) && rA.pano.over === 2 && rA.pano.worst === 8 && near(rA.variantGapPct, X.valueGapPct(uA(PA).values, uA(SA).values), 1e-12) && near(rA.variantGapPct, 1, 1e-4), JSON.stringify([rA.pano, rA.variantGapPct]));
    ok("runTwoPass (scripted): the reference sums are the CPU gather's values and pixel counts; the device that was handed in is NOT destroyed; openDevice is not called when a device is handed in", near(rA.ref.valueSum, C.values.reduce((a, b) => a + b, 0), 1e-12) && rA.ref.pixelSum === C.pixels.reduce((a, b) => a + b, 0) && dvA.rec.destroyed === 0 && kr.opened.length === 0);
    // the repeat of the panorama: each variant alone makes it false, whichever is read last
    const KB = mkKit({ panoPar: [PP1, PP2] }), rB = await X.runTwoPass({ size: 12, reps: 5, warmup: 2, e2eReps: 3, device: mkDev(false).od, kit: KB.kit });
    const KC = mkKit({ panoSer: [SP1, SP2] }), rC = await X.runTwoPass({ size: 12, reps: 5, warmup: 2, e2eReps: 3, device: mkDev(false).od, kit: KC.kit });
    ok("runTwoPass (scripted): the panorama does not repeat if the PARALLEL variant's second panorama differs (and the serial's matches), and does not if the SERIAL's differs (and the parallel's matches) -- whichever is read last; and a run in which neither differs repeats (above)", rB.panoRepeatable === false && rC.panoRepeatable === false && rB.variants.parallel.repeatable === true && rC.variants.parallel.repeatable === true);
    // a device from openDevice: asked with the caller's requireFn and say, destroyed afterwards; software and no vendor
    const dvD = mkDev(true, null), RF = () => null, SAY = () => {}, KD = mkKit({ withOpen: dvD.od }), rD = await X.runTwoPass({ size: 12, reps: 5, warmup: 2, e2eReps: 3, requireFn: RF, say: SAY, kit: KD.kit });
    ok("runTwoPass (scripted): with no device handed in it opens one with the caller's requireFn and say (the very functions), reports software true and a vendor and architecture of null when the adapter has none, and destroys the device it opened (once)", KD.rec.opened.length === 1 && KD.rec.opened[0].requireFn === RF && KD.rec.opened[0].say === SAY && rD.software === true && eq(rD.adapter, { name: "NAME", vendor: null, architecture: null }) && dvD.rec.destroyed === 1);
    // the defaults
    const KE = mkKit(), rE = await X.runTwoPass({ device: mkDev(false).od, kit: KE.kit });
    ok("runTwoPass (scripted): with no options it asks for the defaults -- a cube of 256, 3 warm-ups and 20 reps for every timing, 5 frames for the frame -- and reports them", eq(KE.rec.nc, [256]) && KE.rec.tk.every((x) => eq(x.o, { warmup: 3, reps: 20 })) && KE.rec.tm.every((x) => eq(x.o, { warmup: 3, reps: 20 })) && KE.rec.tf[0].reps === 5 && rE.size === 256 && rE.reps === 20 && rE.warmup === 3, JSON.stringify([KE.rec.nc, rE.size, rE.reps, rE.warmup, KE.rec.tf[0].reps]));
    // skipped
    const KF = mkKit(), skipD = { skipped: true, reason: "nope" }, rF = await X.runTwoPass({ device: skipD, kit: KF.kit });
    const KG = mkKit({ withOpen: { skipped: true, reason: "nope too" } }), rG = await X.runTwoPass({ kit: KG.kit });
    ok("runTwoPass (scripted): a device that is skipped, handed in or opened, comes back as it is -- skipped, with its reason -- and nothing is built, timed or computed", rF === skipD && rF.skipped === true && rF.reason === "nope" && rG.skipped === true && rG.reason === "nope too" && KF.rec.log.length === 0 && KG.rec.log.length === 0 && KF.rec.nc.length === 0 && KG.rec.cpu.length === 0 && KG.rec.kernels.length === 0);
}

// ============================================================================================================================================
sec("6. THE COMMAND");
let device = null, deviceWhy = "";
{
    const spec = X.TWOPASS_SPEC;
    ok("the options: --size, --reps, --warmup (numbers), --out (a path), --json; the defaults are not applied by the parser", holds(() => { const p = parseArgs(["--size", "64", "--reps", "3", "--json", "--out", "x.json"], spec); return p.errors.length === 0 && p.values["--size"] === 64 && p.values["--reps"] === 3 && p.flags.has("--json") && p.values["--out"] === "x.json" && p.values["--warmup"] === undefined; }));
    const r1 = run(["--rep", "3"]), r2 = run(["--reps", "0"]), r3 = run(["--size", "abc"]), r4 = run(["--bogus"]);
    ok("the command refuses a misspelt option before it runs anything: exit 2, the nearest option named on stderr, no TWOPASS_JSON on stdout", r1.status === 2 && /did you mean --reps/.test(r1.stderr) && !/TWOPASS_JSON/.test(r1.stdout), `exit ${r1.status}: ${r1.stderr.trim().slice(0, 120)}`);
    ok("the command refuses --reps 0, --size abc and an unknown option: exit 2 each", r2.status === 2 && r3.status === 2 && r4.status === 2, `exits ${r2.status} ${r3.status} ${r4.status}`);
    // ADDED AFTER THE FIRST SWEEP (Z5, Z6, Z7, Z16, Z17 stayed green: nothing ran the command where there is no device, and the refusal rows did not name the command)
    ok("ADDED AFTER THE FIRST SWEEP: the refusals name the command (flyGatherTwoPass) on stderr", /flyGatherTwoPass/.test(r1.stderr) && /flyGatherTwoPass/.test(r4.stderr), r1.stderr.trim().slice(0, 100));
    const rn = spawnSync(process.execPath, [CMD, "--size", "8"], { cwd: ENG, encoding: "utf8", timeout: 120000, env: { ...process.env, SWEK_WEBGPU: path.join(tmp, "no-such-webgpu-package") } });
    ok("ADDED AFTER THE FIRST SWEEP: where node-webgpu does not resolve (SWEK_WEBGPU names a directory with no package) the command exits 3, says so on STDERR as `[flyGatherTwoPass] no node-webgpu device here: <the reason>`, and prints no report and no TWOPASS_JSON on stdout", rn.status === 3 && /^\[flyGatherTwoPass\] no node-webgpu device here: .*SWEK_WEBGPU/m.test(rn.stderr) && !/TWOPASS_JSON/.test(rn.stdout) && !/FORECAST/.test(rn.stdout) && !/TWOPASS_JSON|FORECAST/.test(rn.stderr), `exit ${rn.status}: ${rn.stderr.trim().slice(0, 140)}`);
    const OD = await B.openDevice({});
    if (OD.skipped) { deviceWhy = OD.reason; say("no node-webgpu device on this machine (" + OD.reason + "): the command's real run, section 7 and section 8 are skipped; every other section ran"); }
    else {
        device = OD;
        const out = path.join(tmp, "twopass.json"), r = run(["--size", "64", "--reps", "2", "--warmup", "1", "--out", out]);
        const jl = (r.stdout.match(/^TWOPASS_JSON (.*)$/m) || [])[1];
        let j = null; try { j = JSON.parse(jl); } catch { /* the row below fails */ }
        ok("the command on this device at --size 64 --reps 2: exit 0, one TWOPASS_JSON line that parses, names the adapter and 1515 axes, and the forecast lines are printed", r.status === 0 && j && j.n === 1515 && typeof j.adapter.name === "string" && j.size === 64 && j.reps === 2 && j.warmup === 1 && (r.stdout.match(/^TWOPASS_JSON /gm) || []).length === 1 && /FORECAST T1: /.test(r.stdout) && /FORECAST T7: /.test(r.stdout), `exit ${r.status}, adapter ${j && j.adapter.name}`);
        ok("the command wrote --out as the same report, parseable, pretty-printed", holds(() => { const f = JSON.parse(fs.readFileSync(out, "utf8")); const raw = fs.readFileSync(out, "utf8"); return f.n === 1515 && f.adapter.name === j.adapter.name && /\n /.test(raw) && raw.endsWith("}\n") && !raw.endsWith("}\n\n"); }));
        ok("with --json the command prints no report lines, only the TWOPASS_JSON line", await (async () => { const r5 = run(["--size", "64", "--reps", "1", "--warmup", "1", "--json"]); return r5.status === 0 && !/----/.test(r5.stdout) && /^TWOPASS_JSON /m.test(r5.stdout); })());
    }
}

// ============================================================================================================================================
sec("7. THE DEVICE: the kernels on small cubes against the CPU twins");
const GROSS = 3;   // percent of full scale: a face, texel or pose row unpermuted would be about 3
if (!device) say("skipped: no device (" + deviceWhy + ")");
else try {
    const { dev, U, M } = device;
    const mkRun = async ({ cube, P, axes, settings = {} }) => {
        const h = X.makeTwoPassHandle({ dev, U, M, cube, P, axes, settings });
        await h.build(); await h.upload();
        const res = { h, n: axes.length / 3 };
        res.reads = async (mode) => { h.resetOut(); await h.dispatch(mode); const raw = Float32Array.from(await h.readOut()); return { raw, ...G.unpackGather(raw, res.n), pano: await h.readPano() }; };
        return res;
    };
    const flat = { size: 8, faces: Array.from({ length: 6 }, () => new Float32Array(3 * 64).fill(0.5)) };
    const AX65 = (() => { const a = new Float64Array(3 * 65); for (let k = 0; k < 65; k++) { a[3 * k] = AX[3 * (k * 20)]; a[3 * k + 1] = AX[3 * (k * 20) + 1]; a[3 * k + 2] = AX[3 * (k * 20) + 2]; } return a; })();
    const N64 = B.noiseCube(64);
    // the first read of a handle: sentinels before any dispatch
    {
        const R = await mkRun({ cube: N64, P: P1, axes: AX65 });
        const o0 = Float32Array.from(await R.h.readOut()), p0 = await R.h.readPano();
        ok("before the first dispatch the output and the panorama are the sentinel in every word (a read-back of work that never ran is not mistaken for a result)", o0.length === 3 * 65 + 3 && o0.every((v) => v === LIVENESS_SENTINEL) && p0.length === 524288 && p0.every((v) => v === LIVENESS_SENTINEL));
        const a = await R.reads("both-parallel"), b = await R.reads("both-serial");
        for (const [id, x] of [["parallel", a], ["serial", b]]) {
            ok(`${id}, 65 axes (one workgroup more than 64 for the serial kernel's threads): the 3 spare words past the last axis are still the sentinel and every one of the 3 x 65 words was written`, x.pad.every((v) => v === LIVENESS_SENTINEL) && Array.from(x.raw.slice(0, 195)).every((v) => v !== LIVENESS_SENTINEL), x.pad.join());
            ok(`${id}, 65 axes on a noise cube of 64: within ${GROSS} percent of full scale of the CPU gather (a gross guard)`, holds(() => { const cpu = G.gatherCpu(N64, P1, AX65); return V.errorStats(Array.from(x.values), Array.from(cpu.values)).max < GROSS; }));
        }
        ok("the panorama is written in every pixel by pass 1 (none is the sentinel), and is within a gross guard of the CPU's: fewer than 1 percent of pixels differ by more than 0.01", a.pano.every((v) => v !== LIVENESS_SENTINEL) && holds(() => T.panoDifference(a.pano, T.panoramaCpu(N64, P1, {}).data, 0.01).overFrac < 0.01));
        // pass 2 reads the stored panorama, not the cube
        R.h.writeLuma(new Float32Array(6 * 64 * 64));
        R.h.resetOut(); await R.h.dispatch("parallel");
        const c = Float32Array.from(await R.h.readOut());
        ok("pass 2 alone, after the cube's luminance is zeroed, gives the SAME words as before (it reads the stored panorama, not the cube)", X.sameWords(c, a.raw) || X.sameWords(c.slice(0, 195), a.raw.slice(0, 195)));
        R.h.resetOut(); await R.h.dispatch("both-parallel");
        const d = Float32Array.from(await R.h.readOut()), dp = await R.h.readPano();
        ok("the luminance reaches pass 1: with a zero cube every panorama pixel is 0 and every axis's value is 0, the counts as before", dp.every((v) => v === 0) && Array.from({ length: 65 }, (_, k) => d[3 * k]).every((v) => v === 0) && Array.from({ length: 65 }, (_, k) => d[3 * k + 1] === a.raw[3 * k + 1]).every(Boolean));
        R.h.destroy();
    }
    // a flat cube reads flat, both variants, and the counts of the two variants are equal
    {
        const R = await mkRun({ cube: flat, P: P1, axes: AX });
        const a = await R.reads("both-parallel"), b = await R.reads("both-serial");
        ok("a flat cube of 0.5: every panorama pixel reads 0.5 within 1e-6 and every axis reads 0.5 within 1e-6, both variants (the geometry and the weights alone, whatever the pose)", a.pano.every((v) => Math.abs(v - 0.5) < 1e-6) && Array.from(a.values).every((v) => Math.abs(v - 0.5) < 1e-6) && Array.from(b.values).every((v) => Math.abs(v - 0.5) < 1e-6), `worst ${Math.max(...Array.from(a.values).map((v) => Math.abs(v - 0.5))).toExponential(2)} / ${Math.max(...Array.from(b.values).map((v) => Math.abs(v - 0.5))).toExponential(2)}`);
        ok("the two variants find the same pixel count in every one of the 1515 axes, and each is more than 100 (the cone test is the same expression)", X.countsApart(a.pixels, b.pixels) === 0 && a.pixels.every((p) => p > 100), `min ${Math.min(...a.pixels)}`);
        const cpu = G.gatherCpu(flat, P1, AX);
        ok("straight ahead (1, 0, 0 with y exactly +0, the last axis) finds its cone within 5 percent of the CPU's pixels in both variants", [a, b].every((x) => Math.abs(x.pixels[1514] - cpu.pixels[1514]) <= 0.05 * cpu.pixels[1514]), `${a.pixels[1514]} / ${b.pixels[1514]} against ${cpu.pixels[1514]}`);
        R.h.destroy();
    }
    // the pole, one axis, an empty cone
    {
        const pole = new Float64Array([0, 0, 1]), one = new Float64Array([1, 0, 0]);
        const Rp = await mkRun({ cube: N64, P: P1, axes: pole });
        const cpuP = G.gatherCpu(N64, P1, pole), pa = await Rp.reads("both-parallel"), pb = await Rp.reads("both-serial");
        ok("the pole (0, 0, 1), one axis (a polar cone takes every column: 1024 of them a row, the stride loop's rows 64 apart): both variants find the CPU's pixels within 5 percent and its value within 0.5 percent of full scale, and the spare words are untouched", [pa, pb].every((x) => Math.abs(x.pixels[0] - cpuP.pixels[0]) <= 0.05 * cpuP.pixels[0] && 100 * Math.abs(x.values[0] - cpuP.values[0]) < 0.5 && x.pad.every((v) => v === LIVENESS_SENTINEL)), `${pa.pixels[0]} / ${pb.pixels[0]} against ${cpuP.pixels[0]}`);
        Rp.h.destroy();
        const R1 = await mkRun({ cube: N64, P: P1, axes: one });
        const cpu1 = G.gatherCpu(N64, P1, one), x1 = await R1.reads("both-parallel"), y1 = await R1.reads("both-serial");
        ok("one axis (a dispatch of 1 workgroup, of 1 thread's workgroup): both variants within 0.5 percent of the CPU's value and 5 percent of its pixels", [x1, y1].every((x) => x.values.length === 1 && 100 * Math.abs(x.values[0] - cpu1.values[0]) < 0.5 && Math.abs(x.pixels[0] - cpu1.pixels[0]) <= 0.05 * cpu1.pixels[0]), `${x1.values[0].toFixed(5)} / ${y1.values[0].toFixed(5)} against ${cpu1.values[0].toFixed(5)}`);
        R1.h.destroy();
        const Re = await mkRun({ cube: N64, P: P1, axes: AX65, settings: { fwhmDeg: 0.01 } });
        const ea = await Re.reads("both-parallel"), eb = await Re.reads("both-serial");
        ok("a cone holding no pixel centre (FWHM 0.01 degrees): both variants report 0 pixels, weight 0 and value 0 in every axis (the CPU says NaN, 0, 0; WGSL is not asked to make a NaN)", [ea, eb].every((x) => Array.from(x.pixels).every((p) => p === 0) && Array.from(x.weight).every((w) => w === 0) && Array.from(x.values).every((v) => v === 0)));
        Re.h.destroy();
    }
    // ADDED AFTER THE FIRST SWEEP (R4 columns to nc inclusive and R5 columns one short both stayed green: the pole row above allows 5 percent of the pixels, and one column in every row of a polar cone is 28 of 28,672, about 0.1 percent)
    {
        const polar = new Float64Array([0, 0, 1, 0, 0, -1, 0.05, 0, 0.99875]);
        const Rq = await mkRun({ cube: N64, P: P1, axes: polar });
        const cpuQ = G.gatherCpu(N64, P1, polar), qa = await Rq.reads("both-parallel"), qb = await Rq.reads("both-serial");
        ok("ADDED AFTER THE FIRST SWEEP: three polar axes (north, south, and 3 degrees off the north pole): both variants find the CPU's pixel count EXACTLY in each (28672, 28672 and 28514 on the first read of this row: every column of every row in the cone, the first and the last, each once -- a loop one column short or one past the end would be 28 off), and the value within 0.02 percent of full scale (the first read of this row had the serial variant's sequential f32 sum of 28,672 terms 0.0051 percent off and the parallel's 0.0004; my first bound, 0.001, was a guess and was too tight, which I saw before setting this one; the exact counts are what the row is for)", [qa, qb].every((x) => [0, 1, 2].every((k) => x.pixels[k] === cpuQ.pixels[k] && 100 * Math.abs(x.values[k] - cpuQ.values[k]) < 0.02)), `gpu ${Array.from(qa.pixels).join("/")} and ${Array.from(qb.pixels).join("/")} against cpu ${Array.from(cpuQ.pixels).join("/")}`);
        Rq.h.destroy();
    }
    // a cone of more than 64 rows: the stride's second turn
    {
        const st = { fwhmDeg: 12, cutFwhm: 2 }, rows = Math.ceil(2 * 24 / (180 / 512)) + 1;
        const R = await mkRun({ cube: N64, P: P1, axes: AX65, settings: st });
        const cpu = G.gatherCpu(N64, P1, AX65, st), a = await R.reads("both-parallel"), b = await R.reads("both-serial");
        const same = (x) => { let c = 0; for (let k = 0; k < 65; k++) if (x.pixels[k] === cpu.pixels[k]) c++; return c / 65; };
        ok(`a cone of 24 degrees (${rows} rows, so a thread takes 2 or 3 rows 64 apart): both variants within 0.07 percent (median) and 0.6 percent (max) of full scale of the CPU, and every pixel count within 0.5 percent of the CPU's`, [a, b].every((x) => { const e = V.errorStats(Array.from(x.values), Array.from(cpu.values)); return e.median < 0.07 && e.max < 0.6 && Array.from(x.pixels).every((p, k) => Math.abs(p - cpu.pixels[k]) <= 0.005 * cpu.pixels[k]); }), `equal counts ${(100 * same(a)).toFixed(0)} percent`);
        ok("that cone's two variants agree with each other within 0.05 percent of full scale (only the order of an f32 sum of some 10,000 terms differs; a thread that skipped its second or third turn of the stride would be tens of percent off)", X.valueGapPct(a.values, b.values) < 0.05, `gap ${X.valueGapPct(a.values, b.values).toExponential(2)}`);
        R.h.destroy();
    }
    // a width that is not a multiple of 64, one sub-sample
    {
        const st = { width: 1000, height: 500, ss: 1 }, ax = AX65;
        const R = await mkRun({ cube: N64, P: P1, axes: ax, settings: st });
        const cpu = G.gatherCpu(N64, P1, ax, st), a = await R.reads("both-parallel"), b = await R.reads("both-serial"), cp = T.panoramaCpu(N64, P1, st);
        ok("a panorama of 1000 x 500 with 1 sub-sample (a width that is not a multiple of 64: the guard against the size, 16 workgroups across of which the last holds 40 columns): every pixel written, fewer than 1 percent over 0.01 of the CPU's, and the gather within a gross guard in both variants", a.pano.length === 500000 && a.pano.every((v) => v !== LIVENESS_SENTINEL) && T.panoDifference(a.pano, cp.data, 0.01).overFrac < 0.01 && [a, b].every((x) => V.errorStats(Array.from(x.values), Array.from(cpu.values)).max < GROSS));
        R.h.destroy();
    }
    // a different cube size and sub-sample count
    {
        const st = { width: 256, height: 128, ss: 3 }, c = B.noiseCube(32);
        const R = await mkRun({ cube: c, P: P1, axes: AX65, settings: st });
        const cp = T.panoramaCpu(c, P1, st), a = await R.reads("both-parallel");
        ok("a panorama of 256 x 128 with 3 x 3 sub-samples on a cube of 32: pass 1 within a gross guard of the CPU's (fewer than 1 percent of pixels over 0.01)", T.panoDifference(a.pano, cp.data, 0.01).overFrac < 0.01 && a.pano.length === 256 * 128);
        R.h.destroy();
    }
    ok("the device section ran to its end without an exception", true);
} catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE REAL RUN: the registered experiment (size 256, pose P1, 1515 axes), printed");
let rep = null;
if (!device) say("skipped: no device (" + deviceWhy + ")");
else try {
    rep = await X.runTwoPass({ size: 256, reps: 10, warmup: 2, device });
    say(`the registered experiment, with 10 timed dispatches and 2 warm-ups for this gate (the command's default is 20 and 3), and the forecasts of section 14 of brain/FLY_ENGINE_VIEW_WIP.md:`);
    for (const l of X.formatReport(rep)) console.log(l);
    ok("the run ran on a device and named it; the software flag is the adapter name's own (the registry of software rasterisers in headlessGpu)", !rep.skipped && typeof rep.adapter.name === "string" && typeof rep.software === "boolean" && (!/swiftshader|llvmpipe|softwarerasterizer|microsoft basic render|lavapipe|warp/i.test(rep.adapter.name) || rep.software === true), `${rep.adapter.name}, software ${rep.software}`);
    ok("every time is finite and positive, min <= median <= max, with n = 10 for each timed kernel and mode, and the floor was measured", [rep.floor, rep.first.dispatch, rep.second.dispatch, rep.passes.pano, ...["parallel", "serial"].flatMap((v) => [rep.variants[v].pass2, rep.variants[v].both])].every((s) => Number.isFinite(s.median) && s.median > 0 && s.min <= s.median && s.median <= s.max && s.n === 10) && rep.variants.parallel.frame.n === 5 && Number.isFinite(rep.buildMs) && Number.isFinite(rep.uploadMs) && rep.cpuMs > 0);
    ok("both variants are within 3 percent of full scale of the CPU gather over the body (a gross-error guard: an unpermuted face, texel or pose row would be about 3 and a kernel that wrote nothing 30 or more); nothing is asserted on how much closer", ["parallel", "serial"].every((v) => rep.variants[v].acc.max < GROSS), `parallel max ${rep.variants.parallel.acc.max.toFixed(4)}, serial ${rep.variants.serial.acc.max.toFixed(4)}`);
    ok("the panorama is within a gross guard of the CPU's: fewer than 1 percent of the pixels differ by more than 0.01 (the registered bound, T1, is tighter and is printed)", holds(() => rep.pano.n === 524288 && rep.pano.maxDiff < 1 && rep.pano.over <= 0.01 * rep.pano.n));
    ok("each variant wrote every one of the 3 x axes output words and not the sentinel in the 3 spare words past them", ["parallel", "serial"].every((v) => rep.variants[v].wrote === 3 * 1515 && rep.variants[v].pad.every((p) => p === LIVENESS_SENTINEL)), `words written ${rep.variants.parallel.wrote} / ${rep.variants.serial.wrote} of ${3 * 1515}`);
    ok("the run's reference is the CPU gather of the noise cube at 256, pose P1, 1515 axes (the checksums of values and pixel counts equal the bench's: the same cube, pose and axes)", await (async () => { const cube = B.noiseCube(256), cpu = G.gatherCpu(cube, P1, B.benchAxes()); return near(rep.ref.valueSum, cpu.values.reduce((x, y) => x + y, 0), 1e-9) && rep.ref.pixelSum === cpu.pixels.reduce((x, y) => x + y, 0); })(), `${rep.ref.valueSum.toFixed(6)} ${rep.ref.pixelSum}`);
    ok("the registered forecasts that this device can grade were all graded and printed (a verdict is not asserted: a missed forecast is printed)", X.forecastRows(rep).filter((x) => x.held !== null).length === (rep.software ? 7 : 14) && X.forecastRows(rep).length === 15);
    ok("the registered run's output is the same numbers the command's JSON would carry: no function, no typed array, JSON-clean", holds(() => JSON.parse(JSON.stringify(rep)).n === 1515));
} catch (e) { ok("the real run ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("9. THE GATE'S OWN COST");
const secs = (performance.now() - T_START) / 1000;
say(`forecast T8: ${secs <= 90 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 90 s (the section 9 line is the last the gate prints before its verdict)`);
ok("T8 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);

finished = true;
try { device && device.dev.destroy(); } catch { /* the process is about to exit */ }
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); process.exitCode = 1; }
exitCleanly(fails ? 1 : 0);
