// WebGLEngine/tools/ship/flyBridgeStep-selfcheck.mjs -- UNNUMBERED. The gate of brain/flyBridgeFast.mjs (the tuned and the delta bridge, the phased copy, the measurement, the rows of register 50) and of tools/ship/flyBridgeStep.mjs (the command).
// Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 50 (committed at f77c7f0ec, before any of the code). Nothing here asserts on time.
//
// WHAT IT CHECKS (sections): 1 the registration, the constants and the bounds against the register's own table, and the generic eye's arithmetic the register states; 2 unpack and invertMap; 3 the three bridges BIT FOR BIT against the reference
// eyeFrame (random maps of every size mod 4, random values, the cancelling values that make the summation ORDER visible, +0 and -0, NaN, a changed fraction on both sides of the quarter, the first call, the grey option, the real generic-eye
// maps); 4 every refusal, by name; 5 what the delta RECOMPUTES (counted by reads of the map's own arrays, since equality cannot see work not done): the first call, no change, one cell, the quarter threshold on both sides, NaN, +0 and -0, state kept
// across calls, a fresh frame each call; 6 the phased copy on a counting clock; 7 firstBitDiff and checksum; 8 sparsity; 9 measureBridge on scripted bridges and a virtual clock; 10 the forecast rows at their edges; 11 the report; 12 the command's
// options, page script, run on a scripted page runner, and main; 13 a SMALL REAL RUN (12 frames, 1 repetition) whose equality is graded and whose TIMING IS NOT PRINTED (the registered reading is the command's own run, committed unread);
// 13b the registered measurement itself, printed, once the committed local reading exists; 14 the gate's own cost (B16g).
//
// SABOTAGE LOG (round 50.2). Every mutant is ONE edit in a scratch copy; the gate stops at its first FAIL row; a mutant that leaves every row green is a finding; the restored file is checked by md5 after each part.
//   THE MUTANTS. For the module: operator mutants (every number, comparison, logic operator, arithmetic operator, `!`, true/false, Math.min/max and `if` condition changed one way; 710 to 715), one-letter text mutants of its long strings and template literals (207 to 213), and hand-written ones for what it decides (327 to 341: the tap order and the four-wide loop, fresh frames, the delta's state and its fallback, the guards of firstBitDiff and of the maps, the checksums, the defaults, each row's comparison and text, the report). For the command: operator (182), text (39) and hand-written (127: the page script, the options and their ranges, the record, the exit codes, the page notes, the noise).
//   PASS 1 (this gate's first 188 rows, the module and command of b3461383e): 1,592 mutants, 1,432 red by name, 156 GREEN, 4 HUNG (a 60 s clock stopped them, not a row). All 160 were read: 40 are equivalent or unobservable and 2 are loops that never end (both declared below), and 118 were HOLES, closed by rows or by a fix. Five of the holes I had predicted (firstBitDiff's length clause, the delta's prev as float32, a tampered bridge's checksums, the default factories, the rows' texts); the other 113 I had not.
//   THE HOLES, each closed by a row of section 12b (new: 188 rows became 232): a map's h of 0 and a function carrying a map's fields were not refused (MG0094, MH053); the delta's FIRST call on a vector of zeros left the grey pixels 0 (MG0268); the quarter's edge for 7 cells (MH101); a change to a value beyond the n-th (MG0284); plain doubles compared as float32 (MH080); float64 weights rounded to float32 first (MH028); the mosaic tuned bridge sharing one frame between calls (MH062); firstBitDiff's three guards (a w, an h, a length) each needed alone and the second frame's own offset (MG0368, MG0370, MH144, MH145, MH146, MH148); a checksum that could come out negative (MH153); the checksums being the REFERENCE's and each bridge judged against the reference alone (MH203 to MH205, MH210); a difference at PIXEL 0 of the noise's tuned and delta bridges and of a series' phased copy (MG0516, MG0517, MG0521, MG0522, MG0541, MG0542); a series of exactly two frames (MG0464, MG0467); the measurement's clock reaching the phased copy by default (MH251) and the default factories being the registered bridges (MH246 to MH250: a source pin, since their frames are bit-equal by construction); the 1e-9 tolerance and its inclusive edge (MG0608, MG0609, MG0611, MG0614, MG0661, MG0665, MH321); one frame of equality (MG0633); minus infinity (MH339, MH379); the page's checksums with an extra series (MH302); the number formats (MG0589, MG0591, MG0592, MG0596, MG0597, MH413, MH416, MH417, MH420) and the forecast rows' texts and details (about 50 text mutants, MT0076 to MT0183), now pinned WORD FOR WORD on nine records together with B16g's row; the report's line order, an empty agent string and the noise line's ratios (MH402, MH403, MH405, MH408); and in the command: the noise's length past 157 frames (CB09), the eye built once (CB28), the module's own measurement used by default with the repetitions asked for (CB25), the page's list of errors defaulting to empty (CB45), the seed taken as an unsigned number (CB92), the page script's Float32Array words (PS18), the shortened line and the note line printed when they should not be (CG0144, CG0147), the --eyemap message word for word (CT0032), and the two refusals that went on to a REAL RUN and hung (CG0125, CG0132: the six refusal rows now hand the command a kit that throws if it is asked for anything, and say so by name).
//   TWO DEFECTS OF THE MODULE FOUND BY THE SWEEP AND FIXED: the report's first line said `no page measurement` for a page whose agent string was empty while printing the page's lines (now `page: agent unknown`, decided by whether a page exists); and a page record with a ratio and no times, or with times that lack the smooth or the delta, made B12's detail and B16 THROW (B12 now writes the missing times as undefined, B16 is NOT READ and says the page's times or ratio are missing, and neither says `no page measurement` when there is one). The register's 50.2 says the same.
//   PASS 2 (229 rows; the module with those fixes): 1,263 module mutants and the 14 survivors of the command: the same survivors and three new ones, MH502 and MH503 (the two guards of the helper written for the fix) and CB19 (a kit that names no platform gets the process's: this box's name is also the mutant's literal, so the row now sets the process's platform to another for the length of one call). Rows 230 to 232 closed them.
//   PASS 3, THE FINAL ONE (this gate, 232 rows; the module b8122f85..., the command 8b3a7c4d...): 1,269 module mutants (715 operator, 213 text, 341 hand) and 348 command mutants (182, 39, 127) = 1,617: 1,575 red by name, 40 green and DECLARED below, 2 hung.
//   DECLARED, each read and none a pass by silence (the ids are pass 3's; the command's are CG and CB):
//     - one past the end of a typed array (a read is undefined and compares false, a write is dropped): MR0115, MR0125, MR0130, MR0141, MR0144, MR0148, MR0263, MR0267, MR0278, MR0337, MR0341, MR0374, MR0402, and the command's CG0062.
//     - a start the array already has (cnt[0] is 0, all[0] is 0) or a generation counter that starts at 1 and not 0: MR0129, MH048, MR0262, MR0266, MR0269, MR0392.
//     - a value nothing reads: the first call's `changed` (the `first ||` clause forces the whole frame anyway: MR0281, MH102) and the `changed > 0` guard (an empty loop either way: MR0300, MR0301).
//     - extra work with the same bits: a block of four taken by the remainder loop (MR0157); a stale cell's current value written again (MR0318, MR0324); a change list longer than a quarter is never read (MH106); the first call overwrites the delta's starting frame (MH104); the three phase lists have one sample a call, so the count of calls is the same from any (MR0568), and 0 over 1 call or over 2 is 0 (MR0571).
//     - the message of a check that cannot fire: the phased copy's own length check (MV0037 to MV0039): unpack throws first; the check's READ is pinned by section 6 (three reads in the alloc phase), its text cannot be reached.
//     - my own mutant that is an identity (MH066: `p ^ 1 & 1 ? p : p` is p either way); B13's best of two ratios being -Infinity or 0 when both are missing (MH349: under 1.5 either way); a negative ratio's format (MH414) and the format of a value that is not a number (MH415: String and toFixed print NaN and Infinity alike), neither of which the module is ever given; an internal constant nobody can reach (MH429, KINDS not frozen); the noise generator's `| 0` against `>>> 0` (CB91: the same 32 bits, and four pinned values agree).
//     - HUNG, red by the sweep's clock and not by a row: MR0159 and MR0160 (the four-wide loop's step of -4 or 0 never ends; no row can see a loop that does not return).
//   NOT MUTATED: the gate's own rows and helpers; the comments of the module and command; flyEyeToFrame, flyChain, flyManyTiming (the reference and the chain: swept with their own gates); the page script ran as text mutants (PS) against this box's page. A box with no browser skips section 13's page half and the page equality is then not read there.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyBridgeStep.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start a real measurement and a page from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyBridgeStep.mjs");
const BX = await import("../../brain/flyBridgeFast.mjs");
const B = await import("../../brain/flyEyeToFrame.mjs");
const C = await import("../../brain/flyChain.mjs");
const F = await import("../../brain/flyEyeView.mjs");
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const throwsWith = (f, re) => { try { f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const run = (args) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000 });
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const read = (p) => fs.readFileSync(path.join(ENG, p), "utf8");
let seed = 20261218; const rnd = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const near = (a, b, e = 1e-12) => Number.isFinite(a) && Number.isFinite(b) && Math.abs(a - b) <= e;
const bytesEq = (a, b) => a.length === b.length && Buffer.compare(Buffer.from(a.buffer, a.byteOffset, a.byteLength), Buffer.from(b.buffer, b.byteOffset, b.byteLength)) === 0;
const frameEq = (x, y) => !!x && !!y && x.w === y.w && x.h === y.h && x.data instanceof Float32Array && y.data instanceof Float32Array && bytesEq(x.data, y.data);
const wordsOf = (d) => Array.from(new Uint32Array(d.buffer, d.byteOffset, d.length));
const rawFrom = (vals) => { const r = new Float32Array(3 * vals.length); for (let k = 0; k < vals.length; k++) { r[3 * k] = vals[k]; r[3 * k + 1] = 0.25; r[3 * k + 2] = 0.75; } return r; };
const smoothMap = (w, h, nc, taps, T = Float32Array) => { const start = new Int32Array(w * h + 1), cell = [], wt = []; taps.forEach((tp, p) => { for (const [c, q] of tp) { cell.push(c); wt.push(q); } start[p + 1] = cell.length; }); return { kind: "smooth", w, h, n: nc, start, cell: Int32Array.from(cell), wt: T.from(wt) }; };
const mosaicMap = (w, h, nc, idx) => ({ kind: "mosaic", w, h, n: nc, idx: Int32Array.from(idx) });
const randSmooth = (w, h, nc, maxTaps, wfn = () => 0.05 + rnd(), T = Float32Array) => smoothMap(w, h, nc, Array.from({ length: w * h }, () => Array.from({ length: Math.floor(rnd() * (maxTaps + 1)) }, () => [Math.floor(rnd() * nc), wfn()])), T);
const randMosaic = (w, h, nc) => mosaicMap(w, h, nc, Array.from({ length: w * h }, () => Math.floor(rnd() * (nc + 1)) - 1));
const randVals = (k) => Float32Array.from({ length: k }, () => (rnd() - 0.4) * Math.pow(10, Math.floor(rnd() * 7) - 3));
const POOL = [1e20, -1e20, 1, -1, 3, 1e10, -1e10, 0.5];
const poolVals = (k) => Float32Array.from({ length: k }, () => POOL[Math.floor(rnd() * POOL.length)]);
const poolWt = () => [1, 2, 0.5, 1][Math.floor(rnd() * 4)];
const countingArr = (arr) => { const c = { n: 0 }; const px = new Proxy(arr, { get(t, k) { if (typeof k === "string" && k !== "" && k.charCodeAt(0) >= 48 && k.charCodeAt(0) <= 57) c.n++; return Reflect.get(t, k, t); } }); return [px, c]; };
const REAL = {};   // the generic eye and its two maps, built once (about 0.2 s)
const real = () => REAL.eye ? REAL : Object.assign(REAL, { eye: F.makeEye() }, (() => { const eye = F.makeEye(); return { eye, mosaic: B.makeFrameMap(eye, "mosaic"), smooth: B.makeFrameMap(eye, "smooth") }; })());

// ============================================================================================================================================
sec("1. THE REGISTRATION, THE CONSTANTS AND THE BOUNDS, against the register's own table, and the generic eye's arithmetic the register states");
{
    const R = BX.REGISTRATION, note = read(R.note), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
    const rowOf = (id) => { const m = body.match(new RegExp("^\\| " + id + " \\|.*$", "m")); return m ? m[0] : ""; };
    ok("REGISTRATION names section 50 of the register, committed at f77c7f0ec, with the 16 forecasts B1 to B16; frozen; the command re-exports the same", Object.isFrozen(R) && Object.isFrozen(R.forecasts) && R.section === 50 && R.registeredAt === "f77c7f0ec" && R.note === "brain/FLY_ENGINE_VIEW_WIP.md" && R.forecasts.length === 16 && R.forecasts.every((id, i) => id === "B" + (i + 1)) && X.REGISTRATION === R);
    ok("the register has section 50 and a table row for every one of the 16 forecasts", head >= 0 && R.forecasts.every((id) => rowOf(id) !== ""));
    const T = BX.BRIDGE_THRESHOLDS, rows = Object.fromEntries(R.forecasts.map((id) => [id, rowOf(id)]));
    ok("the bounds in the code are the register's: 1.3 x, 2.0 x, 3.0 x; 0.6 ms; 30 percent; 1.5 x of the median; 1.15 x; 1.5 x for the mosaic", T.tuned === 1.3 && T.ratioMid === 2.0 && T.ratioHigh === 3.0 && T.deltaMs === 0.6 && T.pageWithin === 0.30 && T.p90Over === 1.5 && T.noiseOver === 1.15 && T.mosaicRatio === 1.5 && /at least 1\.3 x faster/.test(rows.B6) && /at least 2\.0 x faster/.test(rows.B7) && /at least 2\.0 x faster/.test(rows.B8) && /at least 3\.0 x faster/.test(rows.B9) && /<= 0\.6 ms/.test(rows.B10) && /within 30%/.test(rows.B12) && /at least 1\.5 x faster/.test(rows.B13) && /at least 1\.5 x its own median/.test(rows.B14) && /at most 1\.15 x/.test(rows.B15));
    ok("the shares and the sparsity bounds (85, 10, 15, 25, 50 percent) and the rig's (0.7 ms, 2.0 x, 150 s) are the register's", T.loopShare === 0.85 && T.prepShare === 0.10 && T.mosaicPrepShare === 0.15 && T.cellShare === 0.25 && T.pixelShare === 0.50 && T.rigMs === 0.7 && T.rigRatio === 2.0 && T.gateSeconds === 150 && /at least 85%/.test(rows.B3) && /under 10%/.test(rows.B3) && /at least 15%/.test(rows.B4) && /at most 25%/.test(rows.B5) && /at most 50%/.test(rows.B5) && /<= 0\.7 ms/.test(rows.B16) && /at least 2\.0 x faster/.test(rows.B16) && /150 s or less/.test(rows.B16));
    ok("the configuration is the registered one: 7 repetitions after 1 warm-up, 3 phase repetitions, LOOM RECEDE PASS, mosaic then smooth, 200 x 150, 757 cells, the noise seed 20261218 and 157 noise frames, a quarter; all frozen, and the three phases in order", Object.isFrozen(T) && Object.isFrozen(BX.BRIDGE_REGISTERED) && Object.isFrozen(BX.PHASES) && Object.isFrozen(BX.BRIDGE_REGISTERED.stimuli) && Object.isFrozen(BX.BRIDGE_REGISTERED.variants) && BX.BRIDGE_REGISTERED.reps === 7 && BX.BRIDGE_REGISTERED.warmReps === 1 && BX.BRIDGE_REGISTERED.phaseReps === 3 && eq(BX.BRIDGE_REGISTERED.stimuli, ["loom", "recede", "pass"]) && eq(BX.BRIDGE_REGISTERED.variants, ["mosaic", "smooth"]) && BX.BRIDGE_REGISTERED.w === 200 && BX.BRIDGE_REGISTERED.h === 150 && BX.BRIDGE_REGISTERED.n === 757 && BX.BRIDGE_REGISTERED.noiseSeed === 20261218 && BX.BRIDGE_REGISTERED.noiseFrames === 157 && BX.BRIDGE_REGISTERED.deltaFallbackQuarter === 4 && eq(BX.PHASES, ["unpack", "alloc", "pixels"]) && /a quarter/.test(body));
    const g = real();
    let maxTaps = 0, empty = 0; for (let p = 0; p < g.smooth.w * g.smooth.h; p++) { const k = g.smooth.start[p + 1] - g.smooth.start[p]; if (k > maxTaps) maxTaps = k; if (k === 0) empty++; }
    ok("the generic eye's arithmetic the register states: 757 cells, 200 x 150 pixels, 434,376 taps in the smooth map (14.48 a pixel, at most 17, no empty pixel), no grey pixel in the mosaic map", g.eye.n === 757 && g.smooth.n === 757 && g.mosaic.n === 757 && g.smooth.w * g.smooth.h === 30000 && g.smooth.cell.length === 434376 && g.smooth.wt.length === 434376 && maxTaps === 17 && empty === 0 && !g.mosaic.idx.some((i) => i < 0) && /434,376/.test(body), `${g.smooth.cell.length} taps, max ${maxTaps}, ${empty} empty`);
    const src = read("brain/flyBridgeFast.mjs");
    ok("the module imports nothing of node's, so a page can load it (no `node:` import, no `process`, no `fs`, no require)", !/from "node:/.test(src) && !/\bprocess\./.test(src) && !/\brequire\(/.test(src) && !/\bfs\./.test(src));
    ok("the module's header says the reference is not touched, the frame is the same bit for bit, and nothing is asserted on time", /Both are the REFERENCE and are not touched/.test(src) && /WITHOUT CHANGING A BIT OF THE FRAME/.test(src) && /NOTHING IS ASSERTED ON TIME/.test(src));
}

// ============================================================================================================================================
sec("2. unpack AND invertMap");
{
    const raw = Float32Array.from([0.5, 11, 12, 0.25, 13, 14, -3, 15, 16, 7, 17, 18]), v = BX.unpack(raw, 4), cv = C.cellValues(raw, 4);
    ok("unpack takes the FIRST word of each triple: a fresh Float32Array of n, equal to the reference cellValues bit for bit", v instanceof Float32Array && v.length === 4 && eq(Array.from(v), [0.5, 0.25, -3, 7]) && bytesEq(v, cv) && v.buffer !== raw.buffer);
    const long = BX.unpack(Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), 2);
    ok("unpack reads only 3n words: a longer array gives n values, not more; a plain Array of doubles is rounded to float32 like cellValues; an array of exactly 3n words is taken", long.length === 2 && eq(Array.from(long), [1, 4]) && bytesEq(BX.unpack([0.1, 0, 0, 0.7, 0, 0], 2), C.cellValues([0.1, 0, 0, 0.7, 0, 0], 2)) && BX.unpack([0.1, 0, 0], 1)[0] === Math.fround(0.1) && BX.unpack([9, 9, 9], 1).length === 1);
    const rr = rawFrom(randVals(757)), a = BX.unpack(rr, 757), b = C.cellValues(rr, 757);
    ok("unpack equals cellValues bit for bit on 757 random cells (and the result does not alias the words)", bytesEq(a, b) && (() => { a[0] = 123; return rr[0] !== 123; })());
    ok("unpack's refusals, by name: n that is not a whole number from 1, no words, words without a length, too few words (the count is named)", throwsWith(() => BX.unpack(raw, 0), /^unpack: n 0 -- a whole number, at least 1$/) && throwsWith(() => BX.unpack(raw, 1.5), /^unpack: n 1\.5 -- a whole number, at least 1$/) && throwsWith(() => BX.unpack(raw, -2), /^unpack: n -2 /) && throwsWith(() => BX.unpack(null, 3), /^unpack: no words for 3 cells -- at least 9 \(3 a cell\)$/) && throwsWith(() => BX.unpack({}, 3), /^unpack: no words for 3 cells -- at least 9 \(3 a cell\)$/) && throwsWith(() => BX.unpack(new Float32Array(8), 3), /^unpack: 8 words for 3 cells -- at least 9 \(3 a cell\)$/) && throwsWith(() => BX.unpack("abcdefghi".slice(0, 5), 2), /^unpack: 5 words for 2 cells -- at least 6/));
    const mo = mosaicMap(3, 2, 4, [2, -1, 0, 2, 1, 0]), im = BX.invertMap(mo);
    ok("invertMap, mosaic: cell c's pixels in pixel order (cell 0: 2 and 5; cell 1: 4; cell 2: 0 and 3; cell 3: none), the grey pixel (-1) in no list, start has n + 1 entries", im.n === 4 && eq(Array.from(im.start), [0, 2, 3, 5, 5]) && eq(Array.from(im.pix), [2, 5, 4, 0, 3]) && im.start instanceof Int32Array && im.pix instanceof Int32Array);
    const sm = smoothMap(3, 2, 4, [[[0, 1], [1, 1]], [[1, 1], [1, 1]], [], [[3, 1]], [[0, 1]], [[3, 1], [0, 1], [2, 1]]]), is = BX.invertMap(sm);
    ok("invertMap, smooth: a pixel appears once for EACH tap on the cell (pixel 1 twice in cell 1's list), in pixel order; an empty pixel is in no list; a cell nobody reads has an empty list", eq(Array.from(is.start), [0, 3, 6, 7, 9]) && eq(Array.from(is.pix), [0, 4, 5, 0, 1, 1, 5, 3, 5]) && is.n === 4);
    const g = real(), ig = BX.invertMap(g.smooth), im2 = BX.invertMap(g.mosaic);
    let asc = true; for (let c = 0; c < 757; c++) for (let j = ig.start[c] + 1; j < ig.start[c + 1]; j++) if (ig.pix[j] < ig.pix[j - 1]) asc = false;
    let tapSum = 0; for (let p = 0; p < 30000; p++) tapSum += g.smooth.start[p + 1] - g.smooth.start[p];
    ok("invertMap on the generic eye: the smooth lists hold every tap (434,376), the mosaic lists every pixel (30,000), each list in pixel order, start monotone and ending at the total", ig.pix.length === 434376 && ig.start[757] === 434376 && tapSum === 434376 && im2.pix.length === 30000 && im2.start[757] === 30000 && asc);
    let consistent = true; for (let c = 0; c < 757 && consistent; c += 37) for (let j = ig.start[c]; j < ig.start[c + 1]; j++) { const p = ig.pix[j]; let found = false; for (let i = g.smooth.start[p]; i < g.smooth.start[p + 1]; i++) if (g.smooth.cell[i] === c) found = true; if (!found) consistent = false; }
    for (let c = 0; c < 757; c++) for (let j = im2.start[c]; j < im2.start[c + 1]; j++) if (g.mosaic.idx[im2.pix[j]] !== c) consistent = false;
    ok("...and every listed pixel does read its cell (the smooth lists sampled every 37th cell, the mosaic lists all of them)", consistent);
}

// ============================================================================================================================================
sec("3. THE THREE BRIDGES AGAINST THE REFERENCE eyeFrame, BIT FOR BIT");
const battery = (map, steps = 22, o = {}) => {
    const k = map.n, gopt = o.grey === undefined ? {} : { grey: o.grey }, gen = o.vals || randVals;
    const tuned = BX.createTunedBridge(map, gopt), delta = BX.createDeltaBridge(map, gopt), phased = BX.createPhasedBridge(map, { now: () => 0, ...gopt });
    let v = gen(k); const bad = { tuned: 0, delta: 0, phased: 0 }; let frames = 0;
    for (let s = 0; s < steps; s++) {
        const mode = s % 11;
        if (mode === 0 || mode === 10) v = gen(k);
        else if (mode === 2) v[Math.floor(rnd() * k)] = gen(1)[0];
        else if (mode === 3) for (let q = 0; q < Math.max(1, Math.floor(k / 5)); q++) v[Math.floor(rnd() * k)] = gen(1)[0];
        else if (mode === 4) v[0] = -0;
        else if (mode === 5) v[0] = 0;
        else if (mode === 6) v[k - 1] = NaN;
        else if (mode === 8) for (let q = 0; q < Math.floor(k / 3) + 1; q++) v[Math.floor(rnd() * k)] = gen(1)[0];
        else if (mode === 9) v.fill(-0);
        // modes 1 and 7 change nothing (7 keeps the NaN of 6)
        const r = B.eyeFrame(map, v, gopt), t = tuned.frame(v), d = delta.frame(v), p = phased.frame(rawFrom(v));
        frames++;
        if (!frameEq(r, t)) bad.tuned++;
        if (!frameEq(r, d)) bad.delta++;
        if (!frameEq(r, p)) bad.phased++;
    }
    return { frames, bad };
};
const total = (list) => list.reduce((s, r) => ({ frames: s.frames + r.frames, bad: { tuned: s.bad.tuned + r.bad.tuned, delta: s.bad.delta + r.bad.delta, phased: s.bad.phased + r.bad.phased } }), { frames: 0, bad: { tuned: 0, delta: 0, phased: 0 } });
const dims = [[1, 1], [2, 1], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [8, 1], [9, 1], [10, 1], [11, 1], [12, 1], [13, 1], [7, 3], [16, 5], [17, 11]];
{
    const sm = total(dims.map(([w, h], i) => battery(randSmooth(w, h, 1 + (i % 9) + (i > 12 ? 20 : 0), 6)))), mo = total(dims.map(([w, h], i) => battery(randMosaic(w, h, 1 + (i % 9) + (i > 12 ? 20 : 0)))));
    ok(`SMOOTH, random maps of 1 to 187 pixels with 0 to 6 taps a pixel (every size mod 4), random values of widely different size, +0 and -0, NaN, all cells changed, a few, one, none: tuned, delta and the phased copy equal the reference on ${sm.frames} frames`, sm.frames === 16 * 22 && sm.bad.tuned === 0 && sm.bad.delta === 0 && sm.bad.phased === 0, `tuned ${sm.bad.tuned}, delta ${sm.bad.delta}, phased ${sm.bad.phased} differ`);
    ok(`MOSAIC, the same with a grey pixel (-1) in the map: tuned, delta and the phased copy equal the reference on ${mo.frames} frames`, mo.frames === 16 * 22 && mo.bad.tuned === 0 && mo.bad.delta === 0 && mo.bad.phased === 0, `tuned ${mo.bad.tuned}, delta ${mo.bad.delta}, phased ${mo.bad.phased} differ`);
    const pl = total(dims.map(([w, h], i) => battery(randSmooth(w, h, 2 + (i % 7), 6, poolWt, Float64Array), 33, { vals: poolVals })));
    ok(`SMOOTH with CANCELLING terms (values +-1e20, +-1e10, 1, 3, 0.5 and weights 0.5 to 2 in double: a different order of the taps gives a different frame): the same, equal on ${pl.frames} frames`, pl.frames === 16 * 33 && pl.bad.tuned === 0 && pl.bad.delta === 0 && pl.bad.phased === 0, `tuned ${pl.bad.tuned}, delta ${pl.bad.delta}, phased ${pl.bad.phased} differ`);
    const gr = total([battery(randSmooth(9, 3, 5, 5), 22, { grey: 0.25 }), battery(randMosaic(9, 3, 5), 22, { grey: 0.25 }), battery(randSmooth(5, 1, 3, 1), 22, { grey: 0.0625 })]);
    ok("the grey option is honoured by all three bridges (an empty smooth pixel and a -1 mosaic pixel take 0.25 or 0.0625 in place of 0.5), equal to eyeFrame with the same option", gr.bad.tuned === 0 && gr.bad.delta === 0 && gr.bad.phased === 0 && gr.frames === 66);
    const w0 = smoothMap(4, 1, 3, [[[0, 1], [1, 1], [2, 1]], [[0, 1], [2, 1], [1, 1]], [[2, 1], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 1]]], Float64Array), cv = Float32Array.from([1e20, -1e20, 1]);
    const want = B.eyeFrame(w0, cv), tb = BX.createTunedBridge(w0).frame(cv), db = BX.createDeltaBridge(w0).frame(cv), pb = BX.createPhasedBridge(w0).frame(rawFrom(cv));
    ok("THE ORDER IS EACH PIXEL'S OWN: four pixels with the same three taps in four orders give 1, 0, 0, 0 in the reference (the 1 is lost or kept by the order of the additions), and tuned, delta and the phased copy give exactly that", eq(Array.from(want.data), [1, 0, 0, 0]) && frameEq(want, tb) && frameEq(want, db) && frameEq(want, pb), `${Array.from(tb.data)} / ${Array.from(db.data)} / ${Array.from(pb.data)}`);
    const w5 = smoothMap(5, 1, 3, [[[0, 1], [1, 1], [2, 1]], [[0, 1], [2, 1], [1, 1]], [[2, 1], [1, 1], [0, 1]], [[1, 1], [2, 1], [0, 1]], [[2, 1], [0, 1], [1, 1], [2, 1]]], Float64Array), c5 = Float32Array.from([1e20, -1e20, 1]);
    ok("...and with a fifth pixel (the tail after the group of four, with more taps than the others) the order is still each pixel's own", frameEq(B.eyeFrame(w5, c5), BX.createTunedBridge(w5).frame(c5)) && frameEq(B.eyeFrame(w5, c5), BX.createDeltaBridge(w5).frame(c5)) && frameEq(B.eyeFrame(w5, c5), BX.createPhasedBridge(w5).frame(rawFrom(c5))));
    const wz = smoothMap(3, 1, 2, [[[0, 0.5], [1, 0.5]], [[1, 1]], []]), z = Float32Array.from([-0, -0]), zf = B.eyeFrame(wz, z);
    ok("the sum starts from +0: pixels whose taps all read -0 are +0 (bits 0), not -0; an empty pixel is grey 0.5 -- in the reference and in all three bridges", eq(wordsOf(zf.data), [0, 0, 0x3f000000]) && [BX.createTunedBridge(wz).frame(z), BX.createDeltaBridge(wz).frame(z), BX.createPhasedBridge(wz).frame(rawFrom(z))].every((f) => eq(wordsOf(f.data), [0, 0, 0x3f000000])));
    const g = real(), gt = total([battery(g.smooth, 11), battery(g.mosaic, 11)]);
    ok("the REAL generic-eye maps (200 x 150, 757 cells, both variants): tuned, delta and the phased copy equal the reference on 22 frames (changes of every size)", gt.frames === 22 && gt.bad.tuned === 0 && gt.bad.delta === 0 && gt.bad.phased === 0, `tuned ${gt.bad.tuned}, delta ${gt.bad.delta}, phased ${gt.bad.phased} differ`);
    const tb2 = BX.createTunedBridge(g.smooth), vv = randVals(757), f1 = tb2.frame(vv), f2 = tb2.frame(vv);
    ok("a tuned frame is a fresh Float32Array every call (the same values twice give two arrays; writing into the first changes nothing of the second or of the next call)", f1.data !== f2.data && f1.data.buffer !== f2.data.buffer && (() => { f1.data[0] = 99; f1.data.fill(7); return frameEq(B.eyeFrame(g.smooth, vv), tb2.frame(vv)) && f2.data[0] !== 7; })() && f1.w === 200 && f1.h === 150);
}

// ============================================================================================================================================
sec("4. THE REFUSALS, by name");
{
    const mm = [["null", null], ["a number", 5], ["no kind", { w: 2, h: 2, n: 3 }], ["a bad kind", { kind: "grid", w: 2, h: 2, n: 3 }], ["w 0", { kind: "mosaic", w: 0, h: 2, n: 3 }], ["h 1.5", { kind: "smooth", w: 2, h: 1.5, n: 3 }], ["n 0", { kind: "mosaic", w: 2, h: 2, n: 0 }]];
    for (const name of ["invertMap", "createTunedBridge", "createDeltaBridge", "createPhasedBridge"]) {
        const fn = (x) => BX[name](x);
        ok(`${name}: a map that is not a flyEyeToFrame map (none, a number, no kind, a bad kind) and a w, h or n that is not a whole number from 1 are refused, naming ${name}`, throwsWith(() => fn(null), new RegExp(`^${name}: map -- a flyEyeToFrame map, mosaic or smooth$`)) && throwsWith(() => fn(5), new RegExp(`^${name}: map -- `)) && throwsWith(() => fn(mm[2][1]), new RegExp(`^${name}: map -- `)) && throwsWith(() => fn(mm[3][1]), new RegExp(`^${name}: map -- `)) && throwsWith(() => fn(mm[4][1]), new RegExp(`^${name}: map\\.w 0 -- a whole number, at least 1$`)) && throwsWith(() => fn(mm[5][1]), new RegExp(`^${name}: map\\.h 1\\.5 -- `)) && throwsWith(() => fn(mm[6][1]), new RegExp(`^${name}: map\\.n 0 -- `)));
    }
    const sm = smoothMap(2, 2, 6, [[[0, 1]], [[1, 1]], [[2, 1]], [[3, 1]]]), mo = mosaicMap(2, 2, 6, [0, 1, 2, 3]);
    for (const [name, make] of [["createTunedBridge", (m) => BX.createTunedBridge(m)], ["createDeltaBridge", (m) => BX.createDeltaBridge(m)]]) for (const map of [sm, mo]) {
        const b = make(map);
        ok(`${name} on a ${map.kind} map: values that are missing, without a length or too few are refused naming ${name} and the count; a plain Array and a longer typed array are taken`, throwsWith(() => b.frame(null), new RegExp(`^${name}: no values for a map of 6 cells$`)) && throwsWith(() => b.frame(undefined), new RegExp(`^${name}: no values for a map of 6 cells$`)) && throwsWith(() => b.frame({}), new RegExp(`^${name}: no values for a map of 6 cells$`)) && throwsWith(() => b.frame(new Float32Array(5)), new RegExp(`^${name}: 5 values for a map of 6 cells$`)) && frameEq(B.eyeFrame(map, [0.1, 0.2, 0.3, 0.4, 0.5, 0.6]), make(map).frame([0.1, 0.2, 0.3, 0.4, 0.5, 0.6])) && frameEq(B.eyeFrame(map, Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8])), make(map).frame(Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8]))));
    }
    const pb = BX.createPhasedBridge(sm);
    ok("the phased copy refuses words that are too few through unpack (its own count: 8 words for 3 cells), and its map is the one given; tuned and delta carry their map too", throwsWith(() => BX.createPhasedBridge(smoothMap(1, 1, 3, [[[0, 1]]])).frame(new Float32Array(8)), /^unpack: 8 words for 3 cells -- at least 9/) && pb.map === sm && BX.createTunedBridge(sm).map === sm && BX.createDeltaBridge(mo).map === mo);
}

// ============================================================================================================================================
sec("5. WHAT THE DELTA RECOMPUTES (counted by reads of the map's arrays: equality cannot see work not done)");
{
    // 8 cells, 12 pixels: tap counts 2 3 1 2 0 3 2 4 1 1 5 2 = 26 taps; pixel 3 reads cell 4 twice, pixel 7 reads cell 2 three times, pixel 4 reads nothing.
    const taps = [[[0, .5], [1, .5]], [[1, .3], [2, .3], [3, .4]], [[3, 1]], [[4, .5], [4, .5]], [], [[5, .2], [6, .3], [7, .5]], [[0, .5], [7, .5]], [[2, .1], [2, .2], [2, .3], [6, .4]], [[6, 1]], [[1, 1]], [[3, .2], [5, .2], [7, .2], [0, .2], [1, .2]], [[4, .5], [6, .5]]];
    const plain = smoothMap(4, 3, 8, taps), [cw, cnt] = countingArr(plain.wt), cmap = { ...plain, wt: cw };
    const readsFor = (cells) => { let s = 0; for (let p = 0; p < 12; p++) { let hit = false; for (let i = plain.start[p]; i < plain.start[p + 1]; i++) if (cells.has(plain.cell[i])) hit = true; if (hit) s += plain.start[p + 1] - plain.start[p]; } return s; };
    const db = BX.createDeltaBridge(cmap); cnt.n = 0;
    const v = Float32Array.from([0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]);
    const steps = [[{}, 26, "the first call computes every tap (26)"], [{}, 0, "the same values again: no tap is read"], [{ 3: 0.11 }, 9, "one cell (3): the pixels that read it (1, 2 and 10: 3 + 1 + 5 taps = 9)"], [{ 4: 0.12, 6: 0.13 }, 12, "two cells of eight (a quarter exactly, not above it): only their pixels (3, 5, 7, 8, 11: 2 + 3 + 4 + 1 + 2 = 12)"], [{ 0: 0.5, 1: 0.5, 2: 0.5 }, 26, "three cells of eight (above a quarter): the whole frame (26)"], [{}, 0, "after a whole-frame call the state is kept: the same values again read nothing"], [{ 2: NaN }, 7, "a cell becoming NaN: its pixels (1 and 7: 3 + 4 = 7)"], [{}, 7, "NaN again: a NaN is always a change (7)"], [{ 2: 0.31 }, 7, "NaN back to a number: changed (7)"], [{ 1: 0 }, 11, "a cell to +0: pixels 0, 1, 9, 10 (2 + 3 + 1 + 5 = 11)"], [{ 1: -0 }, 11, "+0 to -0 is a change (bits differ): 11"], [{ 1: -0 }, 0, "-0 to -0: none"], [{ 1: 0 }, 11, "-0 back to +0: 11"], [{ 5: 0.75 }, readsFor(new Set([5])), "after a delta call the state is kept (cell 5's pixels: 5, 10)"], [{}, 0, "...and the same again reads nothing"]];
    steps.forEach(([set, want, what], i) => {
        for (const [c, x] of Object.entries(set)) v[Number(c)] = x;
        const before = cnt.n, fr = db.frame(v), got = cnt.n - before;
        ok(`delta, call ${i + 1}: ${what}`, got === want && frameEq(fr, B.eyeFrame(plain, v)), `${got} tap reads (want ${want})`);
    });
    const v2 = randVals(8), before = cnt.n, f3 = db.frame(v2);
    ok("delta: all eight cells changed: the whole frame again (26 taps) and equal to the reference; the call after reads nothing", cnt.n - before === 26 && frameEq(f3, B.eyeFrame(plain, v2)) && (() => { const b2 = cnt.n; db.frame(v2); return cnt.n === b2; })());
    const d1 = BX.createDeltaBridge(plain), x1 = d1.frame(v2), x2 = d1.frame(v2);
    ok("delta returns a FRESH copy of its frame: two calls on the same values give two arrays, and writing into the first (or filling it) changes neither the second nor the next call's frame", x1.data !== x2.data && x1.data.buffer !== x2.data.buffer && (() => { x1.data.fill(5); x2.data[3] = 9; return frameEq(d1.frame(v2), B.eyeFrame(plain, v2)); })());
    const vin = Float32Array.from(v2), d2 = BX.createDeltaBridge(plain); d2.frame(vin); vin[3] = 0.77; vin[6] = 0.88;
    ok("the delta keeps ITS OWN copy of the values: the caller's array changed in place between calls is still seen as changed (the same array object, new content)", frameEq(d2.frame(vin), B.eyeFrame(plain, vin)) && frameEq(d2.frame(vin), B.eyeFrame(plain, vin)));
    const da = BX.createDeltaBridge(plain), db2 = BX.createDeltaBridge(plain), va = randVals(8), vb = randVals(8);
    ok("two delta bridges on one map are independent (interleaved calls on different values each equal the reference), and the map is not changed by making them", frameEq(da.frame(va), B.eyeFrame(plain, va)) && frameEq(db2.frame(vb), B.eyeFrame(plain, vb)) && (() => { va[2] = 0.5; vb[5] = 0.5; return frameEq(da.frame(va), B.eyeFrame(plain, va)) && frameEq(db2.frame(vb), B.eyeFrame(plain, vb)); })() && eq(Array.from(plain.start), Array.from(smoothMap(4, 3, 8, taps).start)) && eq(Array.from(plain.wt), Array.from(smoothMap(4, 3, 8, taps).wt)));
    const ex = BX.createDeltaBridge(plain), long = Float32Array.from([...v2, 5, 6]); ex.frame(long); const bx = cnt.n; long[8] = 0.1; long[9] = 0.2; const fx = ex.frame(long);
    ok("cells beyond n are ignored: changing the values after the n-th changes nothing and reads nothing", cnt.n === bx && frameEq(fx, B.eyeFrame(plain, v2)));
    // the tuned bridge reads every tap every call
    const [tw, tc] = countingArr(plain.wt), tb = BX.createTunedBridge({ ...plain, wt: tw });
    tb.frame(v2); const t1 = tc.n; tb.frame(v2);
    ok("the tuned bridge reads every tap on every call (26), changed or not", t1 === 26 && tc.n - t1 === 26);
    // mosaic: counts of reads of idx
    const mp = mosaicMap(4, 3, 8, [0, 1, 2, 3, -1, 4, 5, 0, 7, 6, -1, 2]), [ci, ic] = countingArr(mp.idx), mc = { ...mp, idx: ci };
    const md = BX.createDeltaBridge(mc); ic.n = 0;
    const mv = Float32Array.from([0.9, 0.8, 0.7, 0.6, 0.5, 0.4, 0.3, 0.2]);
    const msteps = [[{}, 12, "the first call reads every pixel (12)"], [{}, 0, "the same values: no pixel read"], [{ 2: 0.1 }, 0, "one cell: its pixels (2 and 11) are written from the cell, the map is not read again"], [{ 0: 0.2, 5: 0.3 }, 0, "two cells of eight (a quarter exactly): the delta path"], [{ 1: 0.31, 2: 0.32, 3: 0.33 }, 12, "three cells of eight: the whole frame (12 reads)"], [{}, 0, "state kept after the whole frame"], [{ 7: NaN }, 0, "a NaN in cell 7 (pixel 8): written from the cell"], [{ 7: -0 }, 0, "NaN to -0: written"], [{ 0: 0 }, 0, "+0 to ... (cell 0 to +0)"], [{ 0: -0 }, 0, "...and to -0: the pixels (0 and 7) must read -0 (the bits differ from +0)"], [{}, 0, "state kept after a delta call"]];
    msteps.forEach(([set, want, what], i) => {
        for (const [c, x] of Object.entries(set)) mv[Number(c)] = x;
        const before = ic.n, fr = md.frame(mv), got = ic.n - before;
        ok(`delta (mosaic), call ${i + 1}: ${what}`, got === want && frameEq(fr, B.eyeFrame(mp, mv)), `${got} idx reads (want ${want})`);
    });
    const [ci2, ic2] = countingArr(mp.idx), mtb = BX.createTunedBridge({ ...mp, idx: ci2 }); ic2.n = 0; mtb.frame(mv); const m1 = ic2.n; mtb.frame(mv);
    ok("the tuned mosaic bridge reads every pixel on every call (12), changed or not; the grey pixels (-1) take 0.5", m1 === 12 && ic2.n - m1 === 12 && mtb.frame(mv).data[4] === 0.5 && mtb.frame(mv).data[10] === 0.5);
}

// ============================================================================================================================================
sec("6. THE PHASED COPY, ON A COUNTING CLOCK");
{
    const NCELL = 6, plain = smoothMap(3, 2, NCELL, [[[0, 1]], [[1, .5], [2, .5]], [], [[3, 1]], [[4, .25], [5, .75]], [[0, .5], [5, .5]]]);
    const instr = (map, raw) => { let rawReads = 0, mapReads = 0; const praw = new Proxy(raw, { get(t, k) { if (typeof k === "string" && /^\d+$/.test(k)) rawReads++; return Reflect.get(t, k, t); } }), pmap = new Proxy(map, { get(t, k) { mapReads++; return Reflect.get(t, k, t); } }); return { praw, pmap, now: () => rawReads * 1e6 + mapReads, reads: () => [rawReads, mapReads] }; };
    const raw = rawFrom(randVals(NCELL)), ins = instr(plain, raw), ph = BX.createPhasedBridge(ins.pmap, { now: ins.now });
    ok("the phased bridge's phases are an object of three arrays in the registered order (unpack, alloc, pixels), empty before the first call, and its map is the one given", eq(Object.keys(ph.phases), ["unpack", "alloc", "pixels"]) && ph.phases.unpack.length === 0 && ph.phases.alloc.length === 0 && ph.phases.pixels.length === 0);
    const fr = ph.frame(ins.praw), fr2 = ph.frame(ins.praw);
    ok("each call adds ONE sample to each phase: three arrays of 2 after two calls", ph.phases.unpack.length === 2 && ph.phases.alloc.length === 2 && ph.phases.pixels.length === 2);
    ok("the UNPACK phase holds the unpack and nothing else: it reads the six cells' first words (6 reads of the words) and the map's n once (the clock counts both)", ph.phases.unpack[0] === NCELL * 1e6 + 1 && ph.phases.unpack[1] === NCELL * 1e6 + 1, `${ph.phases.unpack}`);
    ok("the ALLOC phase holds the check of the values and the frame's allocation and nothing else: no word of the input is read, and the map's n, w and h are (3 reads)", ph.phases.alloc[0] === 3 && ph.phases.alloc[1] === 3, `${ph.phases.alloc}`);
    ok("the PIXELS phase holds the loop over the pixels and nothing of the input: no word of the input is read in it, and the map's arrays are (more than 3 reads, under a million)", ph.phases.pixels[0] > 3 && ph.phases.pixels[0] < 1e6 && ph.phases.pixels[1] === ph.phases.pixels[0], `${ph.phases.pixels}`);
    ok("the phased frame is the reference's, bit for bit", frameEq(fr, B.eyeFrame(plain, BX.unpack(raw, NCELL))) && frameEq(fr2, fr) && fr.data !== fr2.data);
    const mo = mosaicMap(3, 2, NCELL, [0, 1, -1, 3, 4, 5]), insm = instr(mo, raw), pm = BX.createPhasedBridge(insm.pmap, { now: insm.now }); pm.frame(insm.praw);
    ok("the mosaic copy's phases: unpack as above, alloc 3 reads, pixels more (the loop reads the map's kind and the index); and its frame is the reference's, with the grey pixel", pm.phases.unpack[0] === NCELL * 1e6 + 1 && pm.phases.alloc[0] === 3 && pm.phases.pixels[0] > 3 && pm.phases.pixels[0] < 1e6 && frameEq(BX.createPhasedBridge(mo).frame(raw), B.eyeFrame(mo, BX.unpack(raw, NCELL))) && BX.createPhasedBridge(mo).frame(raw).data[2] === 0.5);
    let calls = 0, t = 0; const tri = () => { calls++; return (t += calls); };
    const p3 = BX.createPhasedBridge(plain, { now: tri }); p3.frame(raw); p3.frame(raw); p3.frame(raw);
    ok("the clock is read FOUR times a call, in order (before the unpack, after it, after the allocation, after the pixels): on a clock whose k-th reading (k from 1) is k(k+1)/2 the phases are the gaps 2 3 4, 6 7 8, 10 11 12", calls === 12 && eq(p3.phases.unpack, [2, 6, 10]) && eq(p3.phases.alloc, [3, 7, 11]) && eq(p3.phases.pixels, [4, 8, 12]), `${calls} readings; ${JSON.stringify(p3.phases)}`);
    const pa = BX.createPhasedBridge(plain), pb = BX.createPhasedBridge(plain); pa.frame(raw);
    ok("two phased copies keep their own samples (a call on one adds nothing to the other)", pa.phases.unpack.length === 1 && pb.phases.unpack.length === 0 && pa.phases !== pb.phases && pa.phases.unpack !== pb.phases.unpack);
    const g = real(), pg = BX.createPhasedBridge(g.smooth), rr = rawFrom(randVals(757)); pg.frame(rr); pg.frame(rr);
    ok("on the real smooth map with the DEFAULT clock every phase of every call is a number above 0 and the pixel loop is the longest (so the default clock is a real one and no stamp is merged into its neighbour)", BX.PHASES.every((q) => pg.phases[q].length === 2 && pg.phases[q].every((x) => Number.isFinite(x) && x > 0)) && pg.phases.pixels[0] > pg.phases.alloc[0] && pg.phases.pixels[0] > pg.phases.unpack[0] && pg.phases.pixels[1] > pg.phases.unpack[1]);
}

// ============================================================================================================================================
sec("7. firstBitDiff AND checksum");
{
    const mk = (w, h, a) => ({ w, h, data: Float32Array.from(a) }), a = mk(2, 2, [0.5, 1.5, -2, 4]);
    ok("firstBitDiff: equal frames give -1 (not 0), one differing pixel gives its index, and several give the FIRST", BX.firstBitDiff(a, mk(2, 2, [0.5, 1.5, -2, 4])) === -1 && BX.firstBitDiff(a, mk(2, 2, [0.5, 1.5, -2, 5])) === 3 && BX.firstBitDiff(a, mk(2, 2, [0.5, 1.75, -2, 5])) === 1 && BX.firstBitDiff(a, mk(2, 2, [0.25, 1.5, -2, 4])) === 0 && BX.firstBitDiff(a, mk(2, 2, [0.5, 1.5, -2, 5].map((x, i) => (i === 2 ? -3 : x)))) === 2);
    ok("firstBitDiff reads BITS: +0 and -0 differ, a NaN equals the same NaN, two different floats a hair apart differ", BX.firstBitDiff(mk(2, 1, [0, 1]), mk(2, 1, [-0, 1])) === 0 && BX.firstBitDiff(mk(2, 1, [1, NaN]), mk(2, 1, [1, NaN])) === -1 && BX.firstBitDiff(mk(2, 1, [1, 1]), mk(2, 1, [1, 1 + 2 ** -23])) === 1);
    ok("firstBitDiff on frames of the wrong shape, missing parts or another size: a difference (index 0), never an exception and never -1", [[a, mk(4, 1, [0.5, 1.5, -2, 4])], [a, mk(2, 3, [0.5, 1.5, -2, 4, 0, 0])], [a, { w: 2, h: 2, data: new Float32Array(3) }], [a, null], [null, a], [a, {}], [{}, a], [a, { w: 2, h: 2 }], [{ w: 2, h: 2 }, a]].every(([x, y]) => BX.firstBitDiff(x, y) === 0));
    const big = new Float32Array(10).map((_, i) => i + 0.5), sub1 = new Float32Array(big.buffer, 8, 4), sub2 = Float32Array.from(sub1);
    ok("firstBitDiff and checksum respect a typed array's offset into its buffer (a view of 4 words starting at word 2 is compared and summed as those 4 words)", BX.firstBitDiff({ w: 2, h: 2, data: sub1 }, { w: 2, h: 2, data: sub2 }) === -1 && BX.checksum({ w: 2, h: 2, data: sub1 }) === BX.checksum({ w: 2, h: 2, data: sub2 }) && BX.firstBitDiff({ w: 2, h: 2, data: sub1 }, { w: 2, h: 2, data: sub2.map((x, i) => (i === 3 ? 0 : x)) }) === 3);
    const fr = mk(2, 2, [0.5, -0, 1.25, NaN]);
    let h = 0x811c9dc5n; for (const w of wordsOf(fr.data)) { h ^= BigInt(w); h = (h * 0x01000193n) & 0xffffffffn; }
    ok("checksum is the 32-bit FNV-1a over the frame's words (the literal 867562773 for the frame 0.5, -0, 1.25, NaN, and a BigInt computation of the same)", BX.checksum(fr) === 867562773 && BigInt(BX.checksum(fr)) === h && BX.checksum(mk(0, 0, [])) === 0x811c9dc5);
    ok("checksum tells apart: -0 from +0, two swapped pixels, one bit of one pixel, and the same pixels in a different count; the same frame twice is the same", BX.checksum(mk(2, 1, [0, 1])) !== BX.checksum(mk(2, 1, [-0, 1])) && BX.checksum(mk(2, 1, [1, 2])) !== BX.checksum(mk(2, 1, [2, 1])) && BX.checksum(mk(2, 1, [1, 2])) !== BX.checksum(mk(2, 1, [1, 2 + 2 ** -22])) && BX.checksum(mk(1, 1, [1])) !== BX.checksum(mk(2, 1, [1, 0])) && BX.checksum(fr) === BX.checksum(mk(2, 2, [0.5, -0, 1.25, NaN])) && Number.isInteger(BX.checksum(fr)) && BX.checksum(fr) >= 0 && BX.checksum(fr) <= 0xffffffff);
}

// ============================================================================================================================================
sec("8. sparsity");
const raw3 = (x, y, z) => Float32Array.from([x, 1, 1, y, 1, 1, z, 1, 1]);
const NC = 3;
const tinyMaps = () => ({ mosaic: mosaicMap(2, 2, NC, [0, 1, 2, -1]), smooth: smoothMap(2, 2, NC, [[[0, 1]], [[0, 0.5], [1, 0.5]], [[1, 0.5], [2, 0.5]], [[2, 1]]]) });
const tinySeries = () => ({
    a: { variant: "mosaic", raws: [raw3(1, 2, 3), raw3(2, 2, 3), raw3(2, 2, 3)] },
    b: { variant: "smooth", raws: [raw3(1, 0, 3), raw3(1, 0, 4), raw3(1, -0, 4)] },
    c: { variant: "smooth", raws: [raw3(1, 2, 3), raw3(5, 2, 3), raw3(5, 6, 7), raw3(5, 6, NaN), raw3(5, 6, NaN)] },
});
{
    const S = BX.sparsity(tinyMaps(), tinySeries(), NC), a = S.byFlight.a, b = S.byFlight.b, c = S.byFlight.c;
    ok("a MOSAIC flight: 2 transitions; the share of cells changed is the mean of 1/3 and 0, and of pixels 1/4 and 0 (cell 0's pixel only; the grey pixel is never dirty); it carries its variant", a.variant === "mosaic" && a.transitions === 2 && near(a.cellShare, 1 / 6) && near(a.pixelShare, 1 / 8));
    ok("a SMOOTH flight with +0 turning to -0 and a changed cell: 2 transitions, cells (1/3 + 1/3) / 2, pixels (2/4 + 2/4) / 2 (the -0 is a change, and so is the cell that changes the number)", b.variant === "smooth" && b.transitions === 2 && near(b.cellShare, 1 / 3) && near(b.pixelShare, 0.5));
    ok("a SMOOTH flight with several cells changing and a NaN that stays: 4 transitions, cells (1/3 + 2/3 + 1/3 + 1/3) / 4, pixels (2/4 + 3/4 + 2/4 + 2/4) / 4 (a pixel that reads two changed cells is counted once; a NaN is a change every time)", c.variant === "smooth" && c.transitions === 4 && near(c.cellShare, 5 / 12) && near(c.pixelShare, 2.25 / 4));
    ok("the smooth pool takes the smooth flights only (the mosaic flight is not in it), a transition one vote: 6 transitions, cells (2/3 + 5/3) / 6, pixels (1 + 2.25) / 6", S.smooth.transitions === 6 && near(S.smooth.cellShare, 7 / 18) && near(S.smooth.pixelShare, 3.25 / 6));
    const one = BX.sparsity(tinyMaps(), { x: { variant: "smooth", raws: [raw3(1, 2, 3)] } }, NC), none = BX.sparsity(tinyMaps(), { x: { variant: "mosaic", raws: [raw3(1, 2, 3), raw3(9, 2, 3)] } }, NC);
    ok("a flight of one frame has no transitions and shares of 0 (not NaN); a pool with no smooth flight is 0 transitions and shares of 0", eq(one.byFlight.x, { variant: "smooth", transitions: 0, cellShare: 0, pixelShare: 0 }) && eq(one.smooth, { transitions: 0, cellShare: 0, pixelShare: 0 }) && none.smooth.transitions === 0 && none.smooth.cellShare === 0 && none.smooth.pixelShare === 0 && none.byFlight.x.transitions === 1);
    const dup = { smooth: smoothMap(2, 1, 3, [[[0, 0.5], [0, 0.5]], [[1, 1]]]), mosaic: mosaicMap(2, 1, 3, [0, 1]) }, sd = BX.sparsity(dup, { x: { variant: "smooth", raws: [raw3(1, 2, 3), raw3(2, 2, 3)] } }, NC);
    ok("a pixel with two taps on the changed cell is dirty once (pixel share 1/2, not 2/2)", near(sd.byFlight.x.pixelShare, 0.5) && near(sd.byFlight.x.cellShare, 1 / 3));
    ok("two flights of one variant share one inverted map and two variants each use their own; the default n is 757 (a series of 757-cell words runs without being told)", (() => { const g = real(), rs = [rawFrom(randVals(757)), (() => { const v = randVals(757); return rawFrom(v); })()]; const s2 = BX.sparsity({ mosaic: g.mosaic, smooth: g.smooth }, { p: { variant: "smooth", raws: rs }, q: { variant: "mosaic", raws: rs } }); return s2.byFlight.p.transitions === 1 && s2.byFlight.q.transitions === 1 && s2.byFlight.p.cellShare > 0.9 && s2.byFlight.p.pixelShare > 0.99 && s2.smooth.transitions === 1; })());
}

// ============================================================================================================================================
sec("9. measureBridge, ON SCRIPTED BRIDGES AND A VIRTUAL CLOCK");
const KINDS3 = ["ref", "tuned", "delta"], ORD = [["ref", "tuned", "delta"], ["tuned", "delta", "ref"], ["delta", "ref", "tuned"]];
const mkWorld = (o = {}) => {
    const maps = tinyMaps(); maps.mosaic.id = "M"; maps.smooth.id = "S";
    const series = tinySeries(), noise = o.noNoise ? null : { variant: "smooth", raws: [raw3(0.1, 0.2, 0.3), raw3(0.4, 0.5, 0.6)] };
    const ids = new Map(), kindLog = [], makes = [], argc = [], calls = { ref: [], tuned: [], delta: [], phased: [] }, insts = [], cnt = { ref: 0, tuned: 3, delta: 7, phased: 0 };
    Object.entries(series).forEach(([k, s]) => s.raws.forEach((r, i) => ids.set(r, `${k}:${i}`)));
    if (noise) noise.raws.forEach((r, i) => ids.set(r, `noise:${i}`));
    let T = 0; const base = o.base || { ref: 4, tuned: 1, delta: 0.5, phased: 2 }, mul = [1, 2, 3, 5, 0.5, 1.5, 2.5, 4, 0.75, 1.25, 3.5, 1.75, 6, 2.25, 0.25, 7, 2.75];
    const spend = (kind) => { const d = base[kind] * mul[cnt[kind]++ % mul.length]; T += d; return { d, k: cnt[kind] - 1 }; };
    const tamper = (kind, id, fr) => { const t = (o.tamper || []).find((x) => x.kind === kind && x.id === id); if (!t) return fr; const dd = fr.data.slice(); dd[t.pixel] = dd[t.pixel] + 0.125; return { w: fr.w, h: fr.h, data: dd }; };
    const mk = (kind) => (...a) => { argc.push(a.length); const map = a[0]; makes.push(`${kind}:${map.id}`); return (raw) => { const { d } = spend(kind), id = ids.get(raw); kindLog.push(kind); calls[kind].push({ id, d }); return tamper(kind, id, B.eyeFrame(map, BX.unpack(raw, NC))); }; };
    const now = () => T;
    const env = {
        maps, series, noise, n: NC, now, ref: mk("ref"), tuned: mk("tuned"), delta: mk("delta"),
        phased: (map, clock) => { makes.push("phased:" + map.id); const phases = { unpack: [], alloc: [], pixels: [] }, inst = { map, clock, phases, rows: [] }; insts.push(inst); return { phases, frame(raw) { const { d, k } = spend("phased"), id = ids.get(raw); kindLog.push("phased"); calls.phased.push({ id, d }); const row = o.zeroPhases ? [0, 0, 0] : [0.25 * (1 + (k % 5)), 0.5 * (1 + (k % 3)), 1 + 0.25 * (k % 7)]; inst.rows.push(row); phases.unpack.push(row[0]); phases.alloc.push(row[1]); phases.pixels.push(row[2]); return tamper("phased", id, B.eyeFrame(map, BX.unpack(raw, NC))); } }; },
        ...(o.env || {}),
    };
    return { env, maps, series, noise, makes, kindLog, calls, insts, argc, clock: now };
};
const stat = (xs) => { const s = [...xs].sort((p, q) => p - q), k = s.length, mid = k >> 1; return { n: k, median: k % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2, p90: s[Math.min(k - 1, Math.ceil(0.9 * k) - 1)], max: s[k - 1], min: s[0] }; };
const expectOf = (w, reps, warm, pr) => {
    const names = Object.keys(w.series), labels = [], L0 = names.reduce((s, k) => s + w.series[k].raws.length, 0), L = L0 + (w.noise ? w.noise.raws.length : 0);
    for (const k of names) for (let i = 0; i < w.series[k].raws.length; i++) labels.push(w.series[k].variant);
    if (w.noise) for (let i = 0; i < w.noise.raws.length; i++) labels.push("noise");
    const makes = [], id = (v) => (v === "mosaic" ? "M" : "S");
    // the kind log: the equality pass (ref, tuned, delta, phased for each frame), the warm-up, the timed repetitions, the phase repetitions
    const log = [];
    for (let i = 0; i < L; i++) log.push("ref", "tuned", "delta", "phased");
    for (let r = 0; r < warm; r++) for (const k of KINDS3) for (let i = 0; i < L; i++) log.push(k);
    for (let r = 0; r < reps; r++) for (const k of ORD[r % 3]) for (let i = 0; i < L; i++) log.push(k);
    for (let r = 0; r < pr; r++) for (const k of names) for (let i = 0; i < w.series[k].raws.length; i++) log.push("phased");
    // the makes
    for (const k of names) for (const q of ["ref", "tuned", "delta", "phased"]) makes.push(`${q}:${id(w.series[k].variant)}`);
    if (w.noise) for (const q of ["ref", "tuned", "delta", "phased"]) makes.push(`${q}:S`);
    const variants = [...new Set(names.map((k) => w.series[k].variant))], pass = (q) => { for (const v of variants) makes.push(`${q}:${id(v)}`); if (w.noise) makes.push(`${q}:S`); };
    for (let r = 0; r < warm; r++) for (const q of KINDS3) pass(q);
    for (let r = 0; r < reps; r++) for (const q of ORD[r % 3]) pass(q);
    for (let r = 0; r < pr; r++) for (const k of names) makes.push(`phased:${id(w.series[k].variant)}`);
    // the timed samples
    const samples = { mosaic: { ref: [], tuned: [], delta: [] }, smooth: { ref: [], tuned: [], delta: [] }, noise: { ref: [], tuned: [], delta: [] } };
    for (const q of KINDS3) { const timed = w.calls[q].slice(L + warm * L); for (let r = 0; r < reps; r++) for (let i = 0; i < L; i++) samples[labels[i]][q].push(timed[r * L + i].d); }
    return { log, makes, samples, L, L0 };
};
{
    const w = mkWorld(), r = BX.measureBridge(w.env), ex = expectOf(w, 7, 1, 3);
    ok("measureBridge on three flights (a mosaic one of 3 frames, two smooth ones of 3 and 5) and a noise series of 2: the record's counts: 3 series, 11 frames a pass, 7 repetitions; the equality counted 11 frames and 2 noise frames, no difference, none first", r.series === 3 && r.frames === 11 && r.reps === 7 && r.equal.frames === 11 && r.equal.noiseFrames === 2 && r.equal.tunedBad === 0 && r.equal.deltaBad === 0 && r.equal.phasedBad === 0 && r.equal.noiseTunedBad === 0 && r.equal.noiseDeltaBad === 0 && r.equal.first === null);
    ok("every bridge call, in order: the equality pass (reference, tuned, delta, phased of each frame, the noise last), one warm-up pass of each kind in the registered order, seven timed repetitions with the order of the three kinds ROTATED by one each repetition (r t d, t d r, d r t, r t d, ...), then three phase repetitions of the phased copy", w.kindLog.join(",") === ex.log.join(","), `${w.kindLog.length} calls, expected ${ex.log.length}`);
    ok("every bridge made, in order: the four kinds for each flight and the noise in the equality pass, then one bridge of a kind for each VARIANT (the two smooth flights share one: state carried across flights within a pass) and one for the noise in each pass, then one phased copy a flight in each phase repetition; with the variant's own map", w.makes.join(",") === ex.makes.join(","), `${w.makes.length} makes, expected ${ex.makes.length}`);
    ok("the factories get the map and nothing else (the phased factory also the clock): one argument for reference, tuned and delta; the phased copies are handed the environment's own clock", w.argc.every((x) => x === 1) && w.insts.length === 4 + 9 && w.insts.every((i) => i.clock === w.clock));
    const okTimes = ["mosaic", "smooth", "noise"].every((lab) => KINDS3.every((q) => eq(r.times[lab][q], stat(ex.samples[lab][q]))));
    ok("the timings are each timed call's own gap on the virtual clock (a warm-up or an equality call is never a sample): per label and kind n = 7 x the frames, and the median, p90, max and min of the samples (every statistic distinct)", okTimes && r.times.mosaic.ref.n === 21 && r.times.smooth.ref.n === 56 && r.times.noise.ref.n === 14 && ["mosaic", "smooth", "noise"].every((lab) => KINDS3.every((q) => new Set([r.times[lab][q].median, r.times[lab][q].p90, r.times[lab][q].max, r.times[lab][q].min]).size === 4)), JSON.stringify(r.times.smooth.delta));
    ok("the ratios are the reference's median over the tuned's and over the delta's, mosaic and smooth (the noise has none)", near(r.ratio.mosaic.tuned, r.times.mosaic.ref.median / r.times.mosaic.tuned.median) && near(r.ratio.mosaic.delta, r.times.mosaic.ref.median / r.times.mosaic.delta.median) && near(r.ratio.smooth.tuned, r.times.smooth.ref.median / r.times.smooth.tuned.median) && near(r.ratio.smooth.delta, r.times.smooth.ref.median / r.times.smooth.delta.median) && r.ratio.mosaic.tuned !== r.ratio.smooth.tuned && r.ratio.noise === undefined && eq(Object.keys(r.ratio), ["mosaic", "smooth"]));
    const ph = w.insts.slice(-9), per = { mosaic: { unpack: [], alloc: [], pixels: [] }, smooth: { unpack: [], alloc: [], pixels: [] } };
    for (const inst of ph) { const v = inst.map.id === "M" ? "mosaic" : "smooth"; for (const row of inst.rows) { per[v].unpack.push(row[0]); per[v].alloc.push(row[1]); per[v].pixels.push(row[2]); } }
    const sum = (a) => a.reduce((x, y) => x + y, 0);
    const okPh = ["mosaic", "smooth"].every((v) => { const tot = sum(per[v].unpack) + sum(per[v].alloc) + sum(per[v].pixels); return BX.PHASES.every((q) => near(r.phases[v][q].share, sum(per[v][q]) / tot) && r.phases[v][q].median === stat(per[v][q]).median) && near(r.phaseTotalMs[v], tot / per[v].unpack.length); });
    ok("the phases come from the phase repetitions only (9 phased copies: 3 repetitions of the 3 flights), every sample of the variant's flights pooled: the median is the sample median, the share is the phase's sum over the three phases' sums, and the total is the sum over the number of calls", okPh && per.mosaic.unpack.length === 9 && per.smooth.unpack.length === 24 && r.phases.mosaic.pixels.share !== r.phases.smooth.pixels.share && r.phases.smooth.unpack.median !== r.phases.smooth.alloc.median, JSON.stringify(r.phases.smooth));
    ok("the checksums are the REFERENCE's frames' (one a frame, per series; the noise has none)", eq(Object.keys(r.checksums), ["a", "b", "c"]) && r.checksums.a.length === 3 && r.checksums.b.length === 3 && r.checksums.c.length === 5 && Object.entries(w.series).every(([k, s]) => s.raws.every((raw, i) => r.checksums[k][i] === BX.checksum(B.eyeFrame(w.maps[s.variant], BX.unpack(raw, NC))))) && r.checksums.a[0] !== r.checksums.b[0]);
    ok("the sparsity is the module's sparsity of the same series and maps", eq(r.sparsity, BX.sparsity(w.maps, w.series, NC)) && r.sparsity.smooth.transitions === 6);
    const nz = mkWorld({ noNoise: true }), rz = BX.measureBridge(nz.env), ez = expectOf(nz, 7, 1, 3);
    ok("with no noise series: no noise frames counted, no noise timings, the calls and the makes without it, and the rest as before", rz.equal.noiseFrames === 0 && rz.times.noise === undefined && Object.keys(rz.times).join() === "mosaic,smooth" && nz.kindLog.join(",") === ez.log.join(",") && nz.makes.join(",") === ez.makes.join(",") && rz.frames === 11 && rz.times.smooth.ref.n === 56);
}
{
    const tw = mkWorld({ tamper: [{ kind: "tuned", id: "b:1", pixel: 2 }, { kind: "delta", id: "noise:0", pixel: 1 }, { kind: "phased", id: "noise:1", pixel: 0 }, { kind: "delta", id: "b:1", pixel: 3 }, { kind: "delta", id: "c:2", pixel: 0 }] }), rt = BX.measureBridge(tw.env);
    ok("differences are counted apart: tuned 1, delta 2 (b:1 and c:2), the phased copy 1 (on the noise), the noise's delta 1 and the noise's tuned 0; the FIRST is the tuned bridge's on series b, frame 1, pixel 2 (the other bridge on the same frame is not it)", rt.equal.tunedBad === 1 && rt.equal.deltaBad === 2 && rt.equal.phasedBad === 1 && rt.equal.noiseDeltaBad === 1 && rt.equal.noiseTunedBad === 0 && eq(rt.equal.first, { series: "b", frame: 1, which: "tuned", pixel: 2 }), JSON.stringify(rt.equal));
    const t2 = mkWorld({ tamper: [{ kind: "delta", id: "c:4", pixel: 1 }, { kind: "tuned", id: "noise:1", pixel: 3 }] }), r2 = BX.measureBridge(t2.env);
    ok("a delta that differs alone is named `delta` with its series, frame and pixel; the noise's tuned difference is counted in the noise's field and is NOT first when an earlier one exists", r2.equal.deltaBad === 1 && r2.equal.noiseTunedBad === 1 && r2.equal.tunedBad === 0 && eq(r2.equal.first, { series: "c", frame: 4, which: "delta", pixel: 1 }));
    const t3 = mkWorld({ tamper: [{ kind: "tuned", id: "noise:0", pixel: 3 }] }), r3 = BX.measureBridge(t3.env);
    ok("a difference only on the noise is first when it is the only one: series `noise`, frame 0", eq(r3.equal.first, { series: "noise", frame: 0, which: "tuned", pixel: 3 }) && r3.equal.noiseTunedBad === 1 && r3.equal.tunedBad === 0);
    const t4 = mkWorld({ tamper: [{ kind: "phased", id: "a:0", pixel: 1 }] }), r4 = BX.measureBridge(t4.env);
    ok("a phased copy that differs on a series' first frame (index 0) is counted and named `phased`, pixel 1, frame 0", r4.equal.phasedBad === 1 && eq(r4.equal.first, { series: "a", frame: 0, which: "phased", pixel: 1 }) && r4.equal.tunedBad === 0 && r4.equal.deltaBad === 0);
    const t5 = mkWorld({ tamper: [{ kind: "tuned", id: "a:0", pixel: 0 }] }), r5 = BX.measureBridge(t5.env);
    ok("a difference at PIXEL 0 is a difference (the index 0 is not `equal`)", r5.equal.tunedBad === 1 && r5.equal.first.pixel === 0);
    const z = mkWorld({ base: { ref: 4, tuned: 0, delta: 0.5, phased: 2 } }), rz = BX.measureBridge(z.env);
    ok("a bridge whose median is 0 gives no ratio (null), not Infinity or NaN; the others' ratios are numbers", rz.ratio.smooth.tuned === null && rz.ratio.mosaic.tuned === null && Number.isFinite(rz.ratio.smooth.delta) && rz.times.smooth.tuned.median === 0);
    const zp = mkWorld({ zeroPhases: true }), rzp = BX.measureBridge(zp.env);
    ok("phases that take no time have share 0 and median 0 (not NaN from 0 / 0), and a total of 0", BX.PHASES.every((q) => rzp.phases.smooth[q].share === 0 && rzp.phases.smooth[q].median === 0 && rzp.phases.mosaic[q].share === 0) && rzp.phaseTotalMs.smooth === 0 && rzp.phaseTotalMs.mosaic === 0);
    const only = mkWorld(), onlyS = { ...only.env, series: { b: only.series.b, c: only.series.c }, noise: only.noise }, ro = BX.measureBridge(onlyS);
    ok("with only smooth flights the mosaic has no timings, no ratio (null, null), phases of 0 and a total of 0, and nothing throws", ro.times.mosaic === undefined && eq(ro.ratio.mosaic, { tuned: null, delta: null }) && BX.PHASES.every((q) => ro.phases.mosaic[q].share === 0 && ro.phases.mosaic[q].median === 0) && ro.phaseTotalMs.mosaic === 0 && ro.times.smooth.ref.n > 0);
    const m1 = mkWorld({ env: { reps: 2, warmReps: 0, phaseReps: 1 } }), r6 = BX.measureBridge(m1.env), e6 = expectOf(m1, 2, 0, 1);
    ok("reps 2, warmReps 0 and phaseReps 1 are taken (no warm-up pass at all; 2 timed repetitions; 1 phase repetition: 3 phased copies there and 4 in the equality pass)", r6.reps === 2 && m1.kindLog.join(",") === e6.log.join(",") && m1.makes.join(",") === e6.makes.join(",") && m1.insts.length === 7 && r6.times.smooth.ref.n === 16);
    const d0 = mkWorld(); delete d0.env.now; const dd = { ...d0.env }; delete dd.reps; delete dd.warmReps; delete dd.phaseReps; delete dd.n;
    const rr = (() => { try { return BX.measureBridge({ ...dd, n: NC }); } catch (e) { return e; } })();
    const cnt = (k) => d0.makes.filter((x) => x.startsWith(k + ":")).length;
    ok("the defaults are the registered ones (7 repetitions, 1 warm-up, 3 phase repetitions) and the clock is performance.now: 4 + 8 x 3 = 28 bridges of each of the three kinds and 4 + 9 = 13 phased copies are made; the phased copies are handed a function that is NOT the scripted clock", !(rr instanceof Error) && rr.reps === 7 && cnt("ref") === 28 && cnt("tuned") === 28 && cnt("delta") === 28 && cnt("phased") === 13 && d0.insts.every((i) => typeof i.clock === "function" && i.clock !== d0.clock));
    const dn = mkWorld(), dnn = { ...dn.env }; delete dnn.n; delete dnn.reps; delete dnn.warmReps; delete dnn.phaseReps;
    ok("the default n is 757: raws of 9 words are refused by the module's own unpack (`unpack: 9 words for 757 cells`) because n was not given", throwsWith(() => BX.measureBridge(dnn), /^unpack: 9 words for 757 cells -- at least 2271/));
}
{
    const w = mkWorld(), e = w.env, bad = (over, re) => throwsWith(() => BX.measureBridge({ ...e, ...over }), re);
    ok("every part of the environment is checked by name: none, a string, the maps (missing, one missing), the series (missing, empty, a string), a series' variant, its frames (one frame, not an array, a typed array), the noise (not smooth, one frame, not an array)", throwsWith(() => BX.measureBridge(null), /^measureBridge: an environment \{ maps, series \}$/) && throwsWith(() => BX.measureBridge("x"), /^measureBridge: an environment/) && throwsWith(() => BX.measureBridge(undefined), /^measureBridge: an environment/) && bad({ maps: null }, /^measureBridge: maps -- \{ mosaic, smooth \}$/) && bad({ maps: { mosaic: e.maps.mosaic } }, /^measureBridge: maps -- /) && bad({ maps: { smooth: e.maps.smooth } }, /^measureBridge: maps -- /) && bad({ series: null }, /^measureBridge: series -- \{ name: \{ variant, raws: \[raw\] \} \}, at least one$/) && bad({ series: {} }, /^measureBridge: series -- /) && bad({ series: "abc" }, /^measureBridge: series -- /) && bad({ series: { q: { variant: "grid", raws: [raw3(1, 2, 3), raw3(1, 2, 4)] } } }, /^measureBridge: series q -- a variant, mosaic or smooth$/) && bad({ series: { q: null } }, /^measureBridge: series q -- a variant/) && bad({ series: { q: { variant: "smooth", raws: [raw3(1, 2, 3)] } } }, /^measureBridge: series q -- at least two frames$/) && bad({ series: { q: { variant: "smooth", raws: "ab" } } }, /^measureBridge: series q -- at least two frames$/) && bad({ series: { q: { variant: "smooth", raws: new Float32Array(30) } } }, /^measureBridge: series q -- at least two frames$/) && bad({ noise: { variant: "mosaic", raws: [raw3(1, 2, 3), raw3(1, 2, 4)] } }, /^measureBridge: noise -- \{ variant: "smooth", raws \} of at least two frames$/) && bad({ noise: { variant: "smooth", raws: [raw3(1, 2, 3)] } }, /^measureBridge: noise -- /) && bad({ noise: { variant: "smooth", raws: "ab" } }, /^measureBridge: noise -- /));
    ok("reps, warmReps, phaseReps and n: whole numbers (reps and phaseReps and n from 1, warmReps from 0), refused by name and value; a string that looks like a number is refused too", bad({ reps: 0 }, /^measureBridge: reps 0 -- a whole number, at least 1$/) && bad({ reps: 1.5 }, /^measureBridge: reps 1\.5 /) && bad({ reps: "7" }, /^measureBridge: reps 7 /) && bad({ warmReps: -1 }, /^measureBridge: warmReps -1 -- a whole number, at least 0$/) && bad({ warmReps: 0.5 }, /^measureBridge: warmReps 0\.5 /) && bad({ phaseReps: 0 }, /^measureBridge: phaseReps 0 -- a whole number, at least 1$/) && bad({ n: 0 }, /^measureBridge: n 0 -- a whole number, at least 1$/) && bad({ n: 2.5 }, /^measureBridge: n 2\.5 /) && !bad({ warmReps: 0 }, /./));
    ok("the clock and each factory must be a function (a truthy thing that is not one is refused, naming it); a falsy factory means the default", bad({ now: 5 }, /^measureBridge: now -- a clock$/) && bad({ now: null }, /^measureBridge: now -- a clock$/) && bad({ ref: "x" }, /^measureBridge: ref -- a bridge factory$/) && bad({ tuned: {} }, /^measureBridge: tuned -- a bridge factory$/) && bad({ delta: 3 }, /^measureBridge: delta -- a bridge factory$/) && bad({ phased: true }, /^measureBridge: phased -- a bridge factory$/));
    const real0 = BX.measureBridge({ maps: tinyMaps(), series: tinySeries(), noise: { variant: "smooth", raws: [raw3(0.1, 0.2, 0.3), raw3(0.4, 0.5, 0.6), raw3(0.7, 0.8, 0.9)] }, n: NC, reps: 2 });
    ok("with the REAL bridges and the real clock on tiny maps: no difference on any frame, the clocks are numbers, a ratio is a number or null, and the phases' shares sum to 1", real0.equal.frames === 11 && real0.equal.noiseFrames === 3 && real0.equal.tunedBad + real0.equal.deltaBad + real0.equal.phasedBad + real0.equal.noiseTunedBad + real0.equal.noiseDeltaBad === 0 && real0.equal.first === null && Number.isFinite(real0.times.smooth.ref.median) && Number.isFinite(real0.times.noise.delta.median) && ["mosaic", "smooth"].every((v) => (real0.ratio[v].tuned === null || Number.isFinite(real0.ratio[v].tuned)) && near(BX.PHASES.reduce((s, q) => s + real0.phases[v][q].share, 0), 1, 1e-9)));
}

// ============================================================================================================================================
sec("10. THE FORECASTS, every row at its edges");
const st = (median, p90, max, min) => ({ n: 3297, median, p90, max, min });
const meas = (o = {}) => ({
    series: 6, frames: 942, reps: 7,
    equal: { frames: 942, tunedBad: 0, deltaBad: 0, phasedBad: 0, noiseFrames: 157, noiseTunedBad: 0, noiseDeltaBad: 0, first: null },
    checksums: { "mosaic-loom": [11, 12], "mosaic-recede": [21, 22], "smooth-loom": [31, 32] },
    sparsity: { byFlight: { "mosaic-loom": { variant: "mosaic", transitions: 156, cellShare: 0.101, pixelShare: 0.102 }, "smooth-loom": { variant: "smooth", transitions: 156, cellShare: 0.171, pixelShare: 0.411 }, "smooth-pass": { variant: "smooth", transitions: 156, cellShare: 0.211, pixelShare: 0.451 } }, smooth: { transitions: 312, cellShare: 0.19, pixelShare: 0.43 } },
    times: { mosaic: { ref: st(0.5, 0.6, 1.1, 0.4), tuned: st(0.31, 0.35, 0.9, 0.28), delta: st(0.29, 0.33, 0.8, 0.12) }, smooth: { ref: st(1.234, 1.456, 3.789, 0.987), tuned: st(0.512, 0.612, 2.1, 0.401), delta: st(0.311, 0.543, 1.9, 0.101) }, noise: { ref: st(1.3, 1.5, 2.5, 1.1), tuned: st(0.6, 0.7, 1.8, 0.5), delta: st(0.62, 0.72, 1.9, 0.52) } },
    ratio: { mosaic: { tuned: 1.61, delta: 1.72 }, smooth: { tuned: 2.41, delta: 3.97 } },
    phases: { smooth: { unpack: { median: 0.03, share: 0.04 }, alloc: { median: 0.02, share: 0.03 }, pixels: { median: 1.2, share: 0.93 } }, mosaic: { unpack: { median: 0.05, share: 0.12 }, alloc: { median: 0.04, share: 0.08 }, pixels: { median: 0.4, share: 0.8 } } },
    phaseTotalMs: { smooth: 1.25, mosaic: 0.49 },
    ...o,
});
const pmeas = (o = {}) => meas({ times: { mosaic: { ref: st(0.6, 0.7, 1.2, 0.5), tuned: st(0.4, 0.45, 1.0, 0.3), delta: st(0.38, 0.4, 0.9, 0.2) }, smooth: { ref: st(1.6, 1.8, 4.0, 1.2), tuned: st(0.7, 0.8, 2.2, 0.5), delta: st(0.45, 0.6, 2.0, 0.2) }, noise: { ref: st(1.7, 1.9, 2.6, 1.3), tuned: st(0.8, 0.9, 1.9, 0.6), delta: st(0.82, 0.92, 2.0, 0.62) } }, ratio: { mosaic: { tuned: 1.5, delta: 1.58 }, smooth: { tuned: 2.29, delta: 3.56 } }, ...o });
const rec = (o = {}, po) => ({ platform: "linux", nodeVersion: "v22", agent: "HeadlessChrome/158", node: meas(o), page: po === null ? null : pmeas(po || {}) });
const edit = (fn) => { const r = rec(); fn(r); return r; };
const rowOf = (r, id) => BX.forecastRows(r).find((x) => x.id === id);
const heldOf = (r, id) => rowOf(r, id).held;
{
    const rows = BX.forecastRows(rec());
    const wantHeld = { B1: true, B2: true, B3: true, B4: true, B5: true, B6: true, B7: true, B8: true, B9: true, B10: true, B11: true, B12: true, B13: true, B14: true, B15: true, B16: null };
    ok("sixteen rows, B1 to B16 in order, each with a text and a detail; the model record holds B1 to B15 and B16 is NOT READ off the rig", rows.length === 16 && rows.every((x, i) => x.id === "B" + (i + 1) && typeof x.text === "string" && x.text.length > 10 && typeof x.detail === "string" && x.detail.length > 0) && rows.every((x) => x.held === wantHeld[x.id]), rows.filter((x) => x.held !== wantHeld[x.id]).map((x) => x.id).join(","));
    const T = (id) => rowOf(rec(), id).text;
    ok("...in the rows' texts: B3 85% and 10%, B4 15%, B5 25% and 50%, B6 1.3, B7 2, B8 2, B9 3, B10 0.6 ms, B12 30%, B13 1.5, B14 1.5, B15 1.15, B16 0.7 ms and 2 and 150 s", /85\.0%/.test(T("B3")) && /10\.0%/.test(T("B3")) && /15\.0%/.test(T("B4")) && /25\.0%/.test(T("B5")) && /50\.0%/.test(T("B5")) && /at least 1\.3 x faster/.test(T("B6")) && /at least 2 x faster/.test(T("B7")) && /at least 2 x faster/.test(T("B8")) && /at least 3 x faster/.test(T("B9")) && /<= 0\.6 ms/.test(T("B10")) && /within 30\.0%/.test(T("B12")) && /at least 1\.5 x faster/.test(T("B13")) && /at least 1\.5 x its own median/.test(T("B14")) && /at most 1\.15 x/.test(T("B15")) && /<= 0\.7 ms/.test(T("B16")) && /at least 2 x faster/.test(T("B16")) && /B16g/.test(T("B16")));
    ok("B1: bit-equal in node holds only with 0 differences in each of the six counts and at least one frame; each difference misses, and the first is printed", heldOf(rec(), "B1") === true && ["tunedBad", "deltaBad", "phasedBad", "noiseTunedBad", "noiseDeltaBad"].every((k) => heldOf(edit((r) => { r.node.equal[k] = 2; }), "B1") === false) && heldOf(edit((r) => { r.node.equal.frames = 0; }), "B1") === false && /DIFFER: tuned 2, delta 0, phased 0 of 942; noise: tuned 0, delta 0 of 157; first: tuned at smooth-loom frame 7 pixel 41/.test(rowOf(edit((r) => { r.node.equal.tunedBad = 2; r.node.equal.first = { series: "smooth-loom", frame: 7, which: "tuned", pixel: 41 }; }), "B1").detail) && /equal on all 942 frames and 157 noise frames/.test(rowOf(rec(), "B1").detail));
    ok("B2: the page's equality AND its checksums equal to node's: any difference, a different count of series, a different count of frames, a different value, or checksums that are not arrays (equal strings) miss; no page is NOT READ and says so", heldOf(rec(), "B2") === true && heldOf(edit((r) => { r.page.equal.deltaBad = 1; }), "B2") === false && heldOf(edit((r) => { r.page.equal.noiseTunedBad = 1; }), "B2") === false && heldOf(edit((r) => { r.page.equal.phasedBad = 1; }), "B2") === false && heldOf(edit((r) => { r.page.checksums["smooth-loom"][1] = 99; }), "B2") === false && heldOf(edit((r) => { delete r.page.checksums["smooth-loom"]; }), "B2") === false && heldOf(edit((r) => { r.page.checksums["smooth-loom"].push(5); }), "B2") === false && heldOf(edit((r) => { r.page.checksums["x"] = [1]; delete r.page.checksums["smooth-loom"]; }), "B2") === false && heldOf(edit((r) => { r.node.checksums = { a: "ab" }; r.page.checksums = { a: "ab" }; }), "B2") === false && heldOf(edit((r) => { r.page.checksums = undefined; }), "B2") === false && heldOf(rec({}, null), "B2") === null && /no page measurement/.test(rowOf(rec({}, null), "B2").detail) && /checksums DIFFER from node's/.test(rowOf(edit((r) => { r.page.checksums["smooth-loom"][0] = 1; }), "B2").detail) && /checksums equal to node's/.test(rowOf(rec(), "B2").detail));
    ok("B3: the pixel loop at least 85 percent (exactly 85 holds, a hair under misses) AND the unpack and the allocation together under 10 percent (exactly 10 misses; each of the two counts, 6 + 5 percent misses, 4 + 5 holds); the detail names the phases and the total", heldOf(edit((r) => { r.node.phases.smooth.pixels.share = 0.85; }), "B3") === true && heldOf(edit((r) => { r.node.phases.smooth.pixels.share = 0.8499; }), "B3") === false && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.05; r.node.phases.smooth.alloc.share = 0.05; }), "B3") === false && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.06; r.node.phases.smooth.alloc.share = 0.05; }), "B3") === false && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.04; r.node.phases.smooth.alloc.share = 0.05; }), "B3") === true && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.0; r.node.phases.smooth.alloc.share = 0.0999; }), "B3") === true && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.0999; r.node.phases.smooth.alloc.share = 0; }), "B3") === true && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.1; r.node.phases.smooth.alloc.share = 0; }), "B3") === false && heldOf(edit((r) => { r.node.phases.mosaic.pixels.share = 0.1; r.node.phases.mosaic.unpack.share = 0.5; }), "B3") === true && /unpack 4\.0%, alloc 3\.0%, pixels 93\.0% \(the phases sum to 1\.250 ms a call\)/.test(rowOf(rec(), "B3").detail));
    ok("B4: the mosaic's unpack and allocation together at least 15 percent: exactly 15 holds, a hair under misses; the smooth's phases are not read; the detail names the mosaic's phases and total", heldOf(edit((r) => { r.node.phases.mosaic.unpack.share = 0.1; r.node.phases.mosaic.alloc.share = 0.05; }), "B4") === true && heldOf(edit((r) => { r.node.phases.mosaic.unpack.share = 0.1; r.node.phases.mosaic.alloc.share = 0.0499; }), "B4") === false && heldOf(edit((r) => { r.node.phases.mosaic.unpack.share = 0.15; r.node.phases.mosaic.alloc.share = 0; }), "B4") === true && heldOf(edit((r) => { r.node.phases.mosaic.unpack.share = 0; r.node.phases.mosaic.alloc.share = 0.15; }), "B4") === true && heldOf(edit((r) => { r.node.phases.smooth.unpack.share = 0.5; }), "B4") === true && /unpack 12\.0%, alloc 8\.0%, pixels 80\.0% \(the phases sum to 0\.490 ms a call\)/.test(rowOf(rec(), "B4").detail));
    ok("B5: the mean share of cells changed at most 25 percent AND of pixels at most 50 percent, each at its bound (exactly holds, a hair over misses); the detail names the transitions and each smooth flight's two shares", heldOf(edit((r) => { r.node.sparsity.smooth.cellShare = 0.25; r.node.sparsity.smooth.pixelShare = 0.5; }), "B5") === true && heldOf(edit((r) => { r.node.sparsity.smooth.cellShare = 0.2501; }), "B5") === false && heldOf(edit((r) => { r.node.sparsity.smooth.pixelShare = 0.5001; }), "B5") === false && heldOf(edit((r) => { r.node.sparsity.smooth.cellShare = 0.0; r.node.sparsity.smooth.pixelShare = 0.0; }), "B5") === true && /cells 19\.0%, pixels 43\.0% over 312 transitions; by flight smooth-loom 17\.1%\/41\.1%, smooth-pass 21\.1%\/45\.1%$/.test(rowOf(rec(), "B5").detail));
    const rt = (tuned, delta) => edit((r) => { r.node.ratio.smooth = { tuned, delta }; });
    ok("B6 to B9: the smooth ratios at their bounds: B6 (tuned) 1.3, B7 (tuned) 2.0, B8 (delta) 2.0, B9 (delta) 3.0 hold exactly and miss a hair under; each reads its own bridge's ratio; no ratio (null) and an infinite one miss all", [["B6", 1.3, 0], ["B7", 2.0, 0]].every(([id, b]) => heldOf(rt(b, 0), id) === true && heldOf(rt(b - 1e-6, 9), id) === false && heldOf(rt(0, b + 5), id) === false) && [["B8", 2.0], ["B9", 3.0]].every(([id, b]) => heldOf(rt(0, b), id) === true && heldOf(rt(9, b - 1e-6), id) === false && heldOf(rt(b + 5, 0), id) === false) && ["B6", "B7", "B8", "B9"].every((id) => heldOf(rt(null, null), id) === false && heldOf(rt(Infinity, Infinity), id) === false && heldOf(rt(NaN, NaN), id) === false) && /tuned 2\.41 x, delta 3\.97 x \(reference median 1\.234 ms, tuned 0\.512, delta 0\.311\)/.test(rowOf(rec(), "B6").detail) && /tuned none, delta none/.test(rowOf(rt(null, null), "B8").detail));
    ok("B10: the delta smooth median <= 0.6 ms in node: exactly 0.6 holds, a hair over misses; the tuned median is not it", heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.6; }), "B10") === true && heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.6001; }), "B10") === false && heldOf(edit((r) => { r.node.times.smooth.tuned.median = 0.9; }), "B10") === true && heldOf(edit((r) => { r.node.times.smooth.delta.median = NaN; }), "B10") === false && /0\.311 ms \(the reference's 1\.234\)/.test(rowOf(rec(), "B10").detail));
    ok("B11: the delta faster than the tuned at the median, smooth: strictly (equal misses); a NaN either side misses; the detail names both", heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.5; }), "B11") === true && heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.512; }), "B11") === false && heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.6; }), "B11") === false && heldOf(edit((r) => { r.node.times.smooth.tuned.median = NaN; }), "B11") === false && heldOf(edit((r) => { r.node.times.smooth.delta.median = NaN; }), "B11") === false && /delta 0\.311 ms against tuned 0\.512/.test(rowOf(rec(), "B11").detail));
    const pr = (x) => edit((r) => { r.page.ratio.smooth.delta = x; });
    ok("B12: the page's ratio (reference over delta, smooth) within 30 percent of node's 3.97: 30 percent either way holds, a hair beyond misses; no page, no page ratio or no node ratio is NOT READ", heldOf(pr(3.97 * 1.3), "B12") === true && heldOf(pr(3.97 * 1.3 + 1e-3), "B12") === false && heldOf(pr(3.97 * 0.7), "B12") === true && heldOf(pr(3.97 * 0.7 - 1e-3), "B12") === false && heldOf(pr(3.97), "B12") === true && heldOf(rec({}, null), "B12") === null && heldOf(pr(null), "B12") === null && heldOf(pr(undefined), "B12") === null && heldOf(edit((r) => { r.node.ratio.smooth.delta = null; }), "B12") === null && heldOf(edit((r) => { r.page.ratio.smooth.delta = NaN; }), "B12") === null && /page 3\.56 x against node's 3\.97 x \(page: reference 1\.600 ms, delta 0\.450\)/.test(rowOf(rec(), "B12").detail));
    const mr = (t, d) => edit((r) => { r.node.ratio.mosaic = { tuned: t, delta: d }; });
    ok("B13: the faster of the two mosaic bridges at least 1.5 x: either one carries it (1.6 and 1.0; 1.0 and 1.6), exactly 1.5 holds, a hair under misses, a null side is ignored, both null or infinite miss", heldOf(mr(1.6, 1.0), "B13") === true && heldOf(mr(1.0, 1.6), "B13") === true && heldOf(mr(1.5, 1.0), "B13") === true && heldOf(mr(1.0, 1.5), "B13") === true && heldOf(mr(1.4999, 1.4999), "B13") === false && heldOf(mr(null, 1.6), "B13") === true && heldOf(mr(1.6, null), "B13") === true && heldOf(mr(null, null), "B13") === false && heldOf(mr(Infinity, Infinity), "B13") === false && heldOf(mr(Infinity, 1.6), "B13") === true && /tuned 1\.61 x, delta 1\.72 x \(reference 0\.500 ms, tuned 0\.310, delta 0\.290\)/.test(rowOf(rec(), "B13").detail));
    ok("B14: the delta's smooth p90 at least 1.5 x its own median: exactly 1.5 holds, a hair under misses; the detail names the p90, the median, the ratio and the max", heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.4; r.node.times.smooth.delta.p90 = 0.6; }), "B14") === true && heldOf(edit((r) => { r.node.times.smooth.delta.median = 0.4; r.node.times.smooth.delta.p90 = 0.5999; }), "B14") === false && heldOf(edit((r) => { r.node.times.smooth.delta.median = 0; }), "B14") === false && /p90 0\.543 against median 0\.311 ms \(1\.75 x\), max 1\.900/.test(rowOf(rec(), "B14").detail));
    ok("B15: on the noise series the delta's median at most 1.15 x the tuned's (0.6 x 1.15 = 0.69 holds, 0.6901 misses); no noise series is NOT READ", heldOf(edit((r) => { r.node.times.noise.delta.median = 0.69; }), "B15") === true && heldOf(edit((r) => { r.node.times.noise.delta.median = 0.6901; }), "B15") === false && heldOf(edit((r) => { r.node.times.noise.tuned.median = 0.8; r.node.times.noise.delta.median = 0.92; }), "B15") === true && heldOf(edit((r) => { delete r.node.times.noise; }), "B15") === null && /delta 0\.620 ms against tuned 0\.600 \(1\.03 x\); reference 1\.300/.test(rowOf(rec(), "B15").detail) && /no noise series/.test(rowOf(edit((r) => { delete r.node.times.noise; }), "B15").detail));
    const rig = (fn) => { const r = rec(); r.platform = "win32"; fn(r); return r; };
    ok("B16: read on win32 with a page only: the page's delta smooth median <= 0.7 ms AND the ratio at least 2.0, each at its edge (0.7 and 2.0 hold, 0.7001 and 1.9999 miss); off win32, and without a page, it is NOT READ and says why", heldOf(rig(() => {}), "B16") === true && heldOf(rig((r) => { r.page.times.smooth.delta.median = 0.7; }), "B16") === true && heldOf(rig((r) => { r.page.times.smooth.delta.median = 0.7001; }), "B16") === false && heldOf(rig((r) => { r.page.ratio.smooth.delta = 2.0; }), "B16") === true && heldOf(rig((r) => { r.page.ratio.smooth.delta = 1.9999; }), "B16") === false && heldOf(rig((r) => { r.page.ratio.smooth.delta = null; }), "B16") === false && heldOf(rig((r) => { r.node.times.smooth.delta.median = 5; }), "B16") === true && heldOf(rec(), "B16") === null && /platform linux: the rig is win32/.test(rowOf(rec(), "B16").detail) && heldOf(rig((r) => { r.page = null; }), "B16") === null && /no page measurement/.test(rowOf(rig((r) => { r.page = null; }), "B16").detail) && heldOf(rig((r) => { delete r.page.ratio; delete r.page.times; }), "B16") === null && heldOf(rig((r) => { delete r.page.ratio; }), "B16") === null && /page: delta 0\.450 ms, 3\.56 x \(reference 1\.600 ms\)/.test(rowOf(rig(() => {}), "B16").detail) && /platform unknown/.test(rowOf(edit((r) => { r.platform = undefined; }), "B16").detail));
    ok("forecastRows wants the node's measurement, by name", throwsWith(() => BX.forecastRows({}), /^forecastRows: r\.node -- the node's measurement$/) && throwsWith(() => BX.forecastRows(null), /^forecastRows: r\.node/));
    const g = BX.gateRow(150), g2 = BX.gateRow(150.001);
    ok("the gate's clock (B16's other half): 150 s holds, a hair over misses, 0 holds, a number that is not one (null, undefined, a string, NaN, an infinity) misses; the text names 150 s and the id is B16g", g.id === "B16g" && g.held === true && g2.held === false && BX.gateRow(0).held === true && BX.gateRow(90.5).held === true && [null, undefined, "5", NaN, Infinity, {}].every((v) => BX.gateRow(v).held === false) && /150 s or less/.test(g.text) && /^150\.0 s$/.test(g.detail) && /no clock/.test(BX.gateRow(NaN).detail) && /^90\.5 s$/.test(BX.gateRow(90.5).detail));
}

// ============================================================================================================================================
sec("11. THE REPORT");
{
    const r = rec(), L = BX.formatReport({ ...r }), Ln = L.join("\n");
    ok("the report is `  ----  ` lines: the machine, the sparsity, the node's measurement (equality, smooth, mosaic, noise, the two phase lines), the page's (without phases), then the sixteen forecasts", L.every((l) => l.startsWith("  ----  ")) && L[0] === "  ----  node v22 on linux; page: HeadlessChrome/158" && /^  ----  the sparsity, frame to frame \(smooth, 312 transitions\): 19\.0% of the cells change and 43\.0% of the pixels read a changed cell; by flight smooth-loom 17\.1% \/ 41\.1%, smooth-pass 21\.1% \/ 45\.1%$/.test(L[1]) && L.filter((l) => /FORECAST B\d+:/.test(l)).length === 16 && L.filter((l) => /^  ----  NODE /.test(l)).length === 6 && L.filter((l) => /^  ----  PAGE /.test(l)).length === 4);
    ok("a measurement's lines name the series, the frames, the repetitions and the frame size; the equality line says equal with the counts; each variant's line has the reference's, the tuned and the delta's median, min, p90, max and calls, and the ratios (the noise has none)", /NODE: 6 series, 942 frames each pass, 7 repetitions rotating the reference, tuned and delta; frames 200 x 150/.test(Ln) && /NODE equality: tuned, delta and the phased copy equal the reference on 942 frames and 157 noise frames$/m.test(Ln) && /NODE SMOOTH, ms: reference median 1\.234 \(min 0\.987, p90 1\.456, max 3\.789\) over 3297 calls; tuned median 0\.512 \(min 0\.401, p90 0\.612, max 2\.100\) over 3297 calls; delta median 0\.311 \(min 0\.101, p90 0\.543, max 1\.900\) over 3297 calls; ratios tuned 2\.41 x, delta 3\.97 x$/m.test(Ln) && /NODE MOSAIC, ms: reference median 0\.500 .*ratios tuned 1\.61 x, delta 1\.72 x$/m.test(Ln) && /NODE NOISE, ms: reference median 1\.300 \(min 1\.100, p90 1\.500, max 2\.500\) over 3297 calls; tuned median 0\.600 .*delta median 0\.620 [^;]*$/m.test(Ln) && !/NODE NOISE.*ratios/.test(Ln));
    ok("the phases are in the node's lines only: smooth first, each phase with its share and median, and the sum", /NODE the reference smooth bridge's phases \(share of the phased copy's time, median ms a call\): unpack 4\.0% \(0\.030\), alloc 3\.0% \(0\.020\), pixels 93\.0% \(1\.200\); the phases sum to 1\.250 ms a call$/m.test(Ln) && /NODE the reference mosaic bridge's phases .*unpack 12\.0% \(0\.050\), alloc 8\.0% \(0\.040\), pixels 80\.0% \(0\.400\); the phases sum to 0\.490 ms a call$/m.test(Ln) && !/PAGE the reference/.test(Ln) && L.findIndex((l) => /NODE the reference smooth/.test(l)) < L.findIndex((l) => /NODE the reference mosaic/.test(l)) && /PAGE SMOOTH, ms: reference median 1\.600/.test(Ln) && /PAGE equality: tuned, delta and the phased copy equal/.test(Ln));
    const bd = BX.formatReport(edit((q) => { q.node.equal = { frames: 942, tunedBad: 3, deltaBad: 2, phasedBad: 1, noiseFrames: 157, noiseTunedBad: 4, noiseDeltaBad: 5, first: { series: "mosaic-loom", frame: 7, which: "delta", pixel: 12 } }; q.agent = undefined; q.page = null; q.nodeVersion = undefined; q.platform = undefined; }));
    ok("a difference is printed as DIFFER with every count and the first one's series, frame, bridge and pixel; no page says so in the first line and prints no page lines; what it was not told is `?`", bd.some((l) => /NODE equality: DIFFER: tuned 3, delta 2, phased 1 of 942; noise tuned 4, delta 5 of 157; first at mosaic-loom frame 7 \(delta, pixel 12\)$/.test(l)) && bd[0] === "  ----  node ? on ?; no page measurement" && !bd.some((l) => /PAGE/.test(l)) && bd.some((l) => /FORECAST B2: NOT READ/.test(l)));
    ok("a held row reads HELD, a missed row MISSED, an unread row NOT READ, with its text and detail", /FORECAST B1: HELD -- tuned's and delta's frames, and the phased copy's, equal the reference eyeFrame's bit for bit on all 942 frames and the noise series, in node   equal on all 942 frames and 157 noise frames/.test(Ln) && /FORECAST B16: NOT READ -- ON THE RIG, in the page: .*platform linux: the rig is win32/.test(Ln) && BX.formatReport(edit((q) => { q.node.ratio.smooth.tuned = 1.0; })).some((l) => /FORECAST B6: MISSED/.test(l)));
    const no = BX.formatReport(edit((q) => { q.node.ratio.smooth = { tuned: null, delta: null }; delete q.node.times.noise; }));
    ok("with no ratio the line says `none`, and with no noise series there is no noise line and B15 is NOT READ", no.some((l) => /NODE SMOOTH.*ratios tuned none, delta none$/.test(l)) && !no.some((l) => /NODE NOISE/.test(l)) && no.some((l) => /PAGE NOISE/.test(l)) && no.some((l) => /FORECAST B15: NOT READ/.test(l)));
}

// ============================================================================================================================================
sec("12. THE COMMAND: its options, its page script, its run on a scripted page runner");
const world = () => {
    const nn = 6, calls = { key: [], page: [] }, eye = { n: nn };
    const maps = { mosaic: mosaicMap(3, 2, nn, [0, 1, 2, 3, 4, 5]), smooth: smoothMap(3, 2, nn, [[[0, 1]], [[1, 1]], [[2, 1]], [[3, 1]], [[4, 1]], [[5, 1]]]) };
    const kit = {
        eye: () => eye, maps: () => maps, platform: "win32", nodeVersion: "v99",
        keyValues: (e, rows) => { calls.key.push(rows.length); return rows.map((row, i) => Float32Array.from({ length: nn }, (_, c) => 0.25 + 0.05 * ((i + c + Math.round(row.theta * 10)) % 7))); },
        measure: (env) => { calls.measure = env; return { ...meas(), scripted: true }; },
        runPage: async (req) => { calls.page.push(req); return { ok: true, adapter: null, software: true, pageErrors: [], result: { r: { ...pmeas(), scripted: "page" }, agent: "Chrome/1" } }; },
    };
    return { kit, calls, maps, nn };
};
{
    const R = X.readOptions({}), D = BX.BRIDGE_REGISTERED;
    ok("readOptions: the defaults are the registered ones (157 frames, 7 repetitions, the page on, no JSON, no file)", R.ok && eq(R.opts, { frames: 157, reps: D.reps, page: true, json: false, out: null }));
    ok("readOptions with no values at all (undefined, nothing) is the defaults", X.readOptions(undefined, new Set()).ok && X.readOptions().ok && eq(X.readOptions().opts, R.opts));
    ok("readOptions: --frames, --reps and --out are taken; --no-page and --json are flags", (() => { const q = X.readOptions({ "--frames": "12", "--reps": "3", "--out": "x.json" }, new Set(["--no-page", "--json"])); return q.ok && eq(q.opts, { frames: 12, reps: 3, page: false, json: true, out: "x.json" }); })());
    ok("readOptions: --frames is a whole number from 2 to 157 and --reps from 1 to 99, refused by name at each edge, and taken at each edge", [["--frames", "1"], ["--frames", "158"], ["--frames", "2.5"], ["--frames", "abc"], ["--reps", "0"], ["--reps", "100"], ["--reps", "1.5"]].every(([k, v]) => { const q = X.readOptions({ [k]: v }); return !q.ok && q.message.startsWith(`${k} ${v} -- a whole number from `); }) && X.readOptions({ "--frames": "2" }).opts.frames === 2 && X.readOptions({ "--frames": "157" }).opts.frames === 157 && X.readOptions({ "--reps": "1" }).opts.reps === 1 && X.readOptions({ "--reps": "99" }).opts.reps === 99 && X.readOptions({ "--frames": "1" }).message === "--frames 1 -- a whole number from 2 to 157" && X.readOptions({ "--reps": "100" }).message === "--reps 100 -- a whole number from 1 to 99");
    ok("the spec: three valued options (number, number, path) and two flags; frozen; the frame count is the registered 157; the page's allowance is 10 minutes", eq(X.BRIDGE_SPEC.values, { "--frames": "number", "--reps": "number", "--out": "path" }) && eq(X.BRIDGE_SPEC.flags, ["--json", "--no-page"]) && Object.isFrozen(X.BRIDGE_SPEC) && X.FLIGHT_FRAMES === 157 && X.BRIDGE_PAGE_TIMEOUT_MS === 600000);
    const nv = X.noiseValues();
    ok("noiseValues: 157 vectors of 757 values from the registered seed (mulberry32): the first values are the pinned ones, every value is in [0, 1), the same call twice is the same, another seed is another series, and `frames` and `n` are honoured", nv.length === 157 && nv[0].length === 757 && nv[0][0] === 0.6586698412429541 && nv[0][1] === 0.6293608357664198 && nv[0][2] === 0.08720983727835119 && nv[1][0] === 0.2821452715434134 && nv[156][756] === 0.041973305167630315 && nv.every((v) => v.every((x) => x >= 0 && x < 1)) && eq(X.noiseValues(), nv) && !eq(X.noiseValues(1, 2, 3), X.noiseValues(2, 2, 3)) && X.noiseValues(5, 4, 3).length === 4 && X.noiseValues(5, 4, 3)[0].length === 3 && eq(X.noiseValues(20261218, 1, 5)[0], nv[0].slice(0, 5)) && eq(X.noiseValues(20261218, 2, 5)[1], X.noiseValues(20261218, 2, 5).flat().slice(5, 10)));
    ok("...and every cell changes every frame (no cell equal to its value in the frame before, in any of the 156 transitions): the noise series is the worst case for the delta", nv.every((v, i) => i === 0 || v.every((x, c) => x !== nv[i - 1][c])));
    const rf = X.rawOf([0.1, -0, 2]);
    ok("rawOf: the gather's words, 3 a cell: the value (rounded to float32), a count of 1 and a weight of 1; a Float32Array of 3n; it reads back through unpack", rf instanceof Float32Array && rf.length === 9 && rf[0] === Math.fround(0.1) && Object.is(rf[3], -0) && rf[6] === 2 && eq([rf[1], rf[2], rf[4], rf[5], rf[7], rf[8]], [1, 1, 1, 1, 1, 1]) && eq(Array.from(BX.unpack(rf, 3)), [Math.fround(0.1), -0, 2]));
    const ps = X.PAGE_SCRIPT;
    ok("the page script is a source of an async function that loads the engine's own modules (the frame map, the eye, the bridge), builds both variants' maps, and measures the cell values handed in, returning the result with the agent", /^async \(a\) => \{/.test(ps) && /import\("\/brain\/flyEyeToFrame\.mjs"\)/.test(ps) && /import\("\/brain\/flyEyeView\.mjs"\)/.test(ps) && /import\("\/brain\/flyBridgeFast\.mjs"\)/.test(ps) && /B\.makeFrameMap\(eye, "mosaic"\)/.test(ps) && /B\.makeFrameMap\(eye, "smooth"\)/.test(ps) && /F\.makeEye\(\)/.test(ps) && /X\.measureBridge\(/.test(ps) && /navigator\.userAgent/.test(ps) && /X\.measureBridge\(\{ maps, series, noise, reps: a\.reps, warmReps: a\.warmReps, phaseReps: a\.phaseReps \}\)/.test(ps));
    ok("the page script builds the same flight names node does (variant-kind): the page's series are node's keys, and the noise series is smooth; its raw words are [value, 1, 1]", /\["mosaic", "smooth"\]/.test(ps) && /\["loom", "recede", "pass"\]/.test(ps) && /series\[v \+ "-" \+ k\] = \{ variant: v, raws: a\.values\[k\]\.map\(rawOf\) \}/.test(ps) && /variant: "smooth", raws: a\.noise\.map\(rawOf\)/.test(ps) && /r\[3 \* k\] = vals\[k\]; r\[3 \* k \+ 1\] = 1; r\[3 \* k \+ 2\] = 1;/.test(ps));
    ok("bridgeArgs: the values, the noise, the repetitions, and the registered warm-up and phase repetitions, and nothing else", eq(X.bridgeArgs({ values: { loom: [[1]] }, noise: [[2]], reps: 4 }), { values: { loom: [[1]] }, noise: [[2]], reps: 4, warmReps: 1, phaseReps: 3 }));
    ok("rowsOf: `frames` rows of the stimulus (157 by default), and the rows are stage 3's", X.rowsOf("loom").length === 157 && X.rowsOf("loom", 5).length === 5 && eq(X.rowsOf("pass", 7), B.stimulus("pass").slice(0, 7)) && eq(X.rowsOf("recede", 3), B.stimulus("recede").slice(0, 3)));
}
{
    const w = world(), r = await X.runBridge({ frames: 4, reps: 3, kit: w.kit }), env = w.calls.measure;
    ok("runBridge: the key path is read for each of the three flights with `frames` rows; six series of words (the mosaic and the smooth of each) and the noise are handed to the measurement with the maps the kit gave, and the repetitions", eq(w.calls.key, [4, 4, 4]) && eq(Object.keys(env.series), ["mosaic-loom", "mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"]) && Object.values(env.series).every((s) => s.raws.length === 4 && s.raws.every((x) => x instanceof Float32Array && x.length === 18)) && env.series["mosaic-loom"].variant === "mosaic" && env.series["smooth-pass"].variant === "smooth" && env.maps === w.maps && env.reps === 3 && env.noise.variant === "smooth" && env.noise.raws.length === 4 && env.noise.raws.every((x) => x.length === 3 * 757));
    ok("...each series' words are the key's values of ITS kind: loom, recede and pass differ; the mosaic and the smooth series of one kind are the same words; the noise words are the seeded noise's (not a flight's)", (() => { const a = env.series["mosaic-loom"].raws[2], b = env.series["mosaic-recede"].raws[2], c = env.series["mosaic-pass"].raws[2]; const same = (x, y) => eq(Array.from(x), Array.from(y)); return !same(a, b) && !same(a, c) && !same(b, c) && same(a, env.series["smooth-loom"].raws[2]) && same(b, env.series["smooth-recede"].raws[2]) && same(c, env.series["smooth-pass"].raws[2]) && env.noise.raws[0][0] === Math.fround(0.6586698412429541) && eq(Array.from(env.noise.raws[1]), Array.from(X.rawOf(X.noiseValues(20261218, 4)[1]))); })());
    const req = w.calls.page[0];
    ok("the page is asked once, with the registered script and allowance, in the engine's folder, with PLAIN arrays of the key's values for each kind and the noise (4 frames each) and the repetitions", w.calls.page.length === 1 && req.script === X.PAGE_SCRIPT && req.timeoutMs === 600000 && req.engineRoot === ENG && eq(Object.keys(req.args), ["values", "noise", "reps", "warmReps", "phaseReps"]) && eq(Object.keys(req.args.values), ["loom", "recede", "pass"]) && req.args.values.loom.length === 4 && Array.isArray(req.args.values.loom[0]) && req.args.values.loom[0].length === 6 && req.args.noise.length === 4 && Array.isArray(req.args.noise[0]) && req.args.noise[0].length === 757 && req.args.reps === 3 && req.args.warmReps === 1 && req.args.phaseReps === 3 && req.args.noise[0][0] === 0.6586698412429541);
    ok("the record: skipped false, failed false, platform and node version from the kit, the frames and repetitions, shortened (4 < 157), node's measurement, the page's and its agent, the page wanted, no note", r.skipped === false && r.failed === false && r.platform === "win32" && r.nodeVersion === "v99" && r.frames === 4 && r.reps === 3 && r.shortened === true && r.node.scripted === true && r.page.scripted === "page" && r.agent === "Chrome/1" && r.pageWanted === true && r.pageNote === null && eq(r.pageErrors, []));
    const wd = world(), rdef = await X.runBridge({ kit: wd.kit });
    ok("runBridge with no options is the registered run: 157 frames a flight, 7 repetitions, not shortened, the page wanted, 157 noise frames, and the measurement and the page get those repetitions", eq(wd.calls.key, [157, 157, 157]) && rdef.frames === 157 && rdef.reps === 7 && rdef.shortened === false && rdef.pageWanted === true && wd.calls.measure.reps === 7 && wd.calls.page[0].args.reps === 7 && wd.calls.measure.noise.raws.length === 157 && wd.calls.page[0].args.noise.length === 157 && Object.values(wd.calls.measure.series).every((s) => s.raws.length === 157));
    const wr = world(); await X.runBridge({ frames: 4, reps: 1, kit: wr.kit, engineRoot: "/some/where" });
    ok("the page is asked in the engine's own folder (the command's), or in the one it is given", wd.calls.page[0].engineRoot === ENG && wr.calls.page[0].engineRoot === "/some/where");
    const w2 = world(), r2 = await X.runBridge({ frames: 157, reps: 7, page: false, kit: w2.kit });
    ok("without the page: no page request, the page's fields null, pageWanted false; and 157 frames is not shortened", w2.calls.page.length === 0 && r2.page === null && r2.agent === null && r2.pageWanted === false && r2.shortened === false && eq(w2.calls.key, [157, 157, 157]));
    const note = async (runPage, frames = 4) => { const wq = world(); wq.kit.runPage = runPage; return X.runBridge({ frames, reps: 1, kit: wq.kit }); };
    const r3 = await note(async () => ({ skipped: true, reason: "no browser" })), r3b = await note(async () => ({ skipped: true }));
    ok("a page the harness skipped: the node half is kept, the page is null, and the note says why (or `no reason given`)", r3.page === null && r3.node.scripted === true && r3.pageNote === "no page here: no browser" && r3.pageWanted === true && r3b.pageNote === "no page here: no reason given");
    const r4 = await note(async () => ({ ok: false, reason: "page died", pageErrors: [] })), r4e = await note(async () => ({ ok: false, error: "E1", pageErrors: ["x"] })), r5 = await note(async () => ({ ok: true, result: { r: null }, pageErrors: [] })), r5b = await note(async () => ({ ok: true, pageErrors: [] })), r6 = await note(async () => ({ ok: false, pageErrors: ["e1", "e2"] })), r6b = await note(async () => ({ ok: false }));
    ok("a page that failed, returned nothing, or died with errors: the note says so (the reason, else the error, else the page's errors joined, else `it returned nothing`)", r4.page === null && r4.pageNote === "the page did not run: page died" && r4e.pageNote === "the page did not run: E1" && r5.page === null && r5.pageNote === "the page did not run: it returned nothing" && r5b.pageNote === "the page did not run: it returned nothing" && r6.pageNote === "the page did not run: e1 | e2" && r6b.pageNote === "the page did not run: it returned nothing");
    const r9 = await note(async () => ({ ok: false, result: { r: { scripted: "page" }, agent: "A" }, pageErrors: ["boom"] })), r10 = await note(async () => ({ ok: true, pageErrors: [], result: { r: { scripted: "page" } } }));
    ok("a page that says it did not run is not read, whatever result it carries; a page without an agent string gives the empty string, not `undefined`", r9.page === null && r9.agent === null && r9.pageNote === "the page did not run: boom" && r10.page.scripted === "page" && r10.agent === "");
    const rl = await note(async () => ({ ok: false, reason: "x".repeat(900) })), r8 = await note(async () => ({ ok: true, pageErrors: ["warn"], result: { r: { scripted: "page" }, agent: "A".repeat(500) } }));
    ok("a long reason is cut to 400 characters; the page's agent is cut to 200 characters and its errors are kept in the record", rl.pageNote.length === "the page did not run: ".length + 400 && r8.agent.length === 200 && eq(r8.pageErrors, ["warn"]));
}
{
    const outs = [], errs = [], w = world(), io = (kit, extra = {}) => ({ out: (l) => outs.push(l), err: (l) => errs.push(l), kit, ...extra });
    const dead = { eye: () => { throw new Error("REACHED"); }, maps: () => { throw new Error("REACHED"); }, keyValues: () => { throw new Error("REACHED"); }, measure: () => { throw new Error("REACHED"); }, runPage: async () => { throw new Error("REACHED"); } };
    const safe = async (argv, io_) => { try { return await X.main(argv, io_); } catch (e) { return "threw: " + String((e && e.message) || e); } };
    const code = await X.main(["--frames", "4", "--reps", "2"], io(w.kit)), text = outs.join("\n");
    ok("main: a good run exits 0 and prints the report, the sixteen forecast lines and ONE BRIDGE_JSON line; the shortened try-out says so first", code === 0 && errs.length === 0 && /^  ----  SHORTENED: 4 frames a flight, not the registered 157; this is a try-out and not register 50's experiment/.test(outs[0]) && (text.match(/FORECAST B\d+: /g) || []).length === 16 && outs.filter((l) => l.startsWith("BRIDGE_JSON ")).length === 1 && outs[1] === BX.formatReport(JSON.parse(outs.find((l) => l.startsWith("BRIDGE_JSON ")).slice(12)))[0]);
    ok("main: the run is the options': 4 frames, 2 repetitions; the page was asked once", eq(w.calls.key, [4, 4, 4]) && w.calls.measure.reps === 2 && w.calls.page.length === 1);
    const json = JSON.parse(outs.find((l) => l.startsWith("BRIDGE_JSON ")).slice(12));
    ok("the JSON line is the record: node, page, agent, platform, node version, frames, repetitions", json.node.scripted === true && json.page.scripted === "page" && json.agent === "Chrome/1" && json.platform === "win32" && json.nodeVersion === "v99" && json.frames === 4 && json.reps === 2 && json.shortened === true);
    outs.length = 0; errs.length = 0; const w2 = world(); const c2 = await X.main(["--no-page", "--frames", "4"], io(w2.kit));
    ok("--no-page: exit 0, no page asked, the report says there is no page measurement", c2 === 0 && w2.calls.page.length === 0 && /no page measurement/.test(outs.join("\n")) && !outs.some((l) => /no page here/.test(l)));
    outs.length = 0; errs.length = 0; const w3 = world(); w3.kit.runPage = async () => ({ skipped: true, reason: "no browser" });
    const c3 = await X.main(["--frames", "4"], io(w3.kit));
    ok("a page that was wanted and skipped: the node half is still printed, the note is printed, the JSON line is printed, the exit is 3 and stderr names the command", c3 === 3 && outs.some((l) => /FORECAST B1: /.test(l)) && outs.includes("  ----  no page here: no browser") && outs.some((l) => l.startsWith("BRIDGE_JSON ")) && errs.length === 1 && errs[0] === "[flyBridgeStep] no page here: no browser");
    outs.length = 0; errs.length = 0; const w4 = world(); const c4 = await X.main(["--frames", "4", "--json"], io(w4.kit));
    ok("--json: no report lines and no shortened line, only the BRIDGE_JSON line; exit 0", c4 === 0 && outs.length === 1 && outs[0].startsWith("BRIDGE_JSON "));
    outs.length = 0; errs.length = 0; const w5 = world(); const written = []; const c5 = await X.main(["--frames", "4", "--out", "r.json"], io(w5.kit, { writeFile: (p, t) => written.push([p, t]) }));
    ok("--out writes the record (indented, a final newline) to the path given; exit 0", c5 === 0 && written.length === 1 && written[0][0] === "r.json" && JSON.parse(written[0][1]).node.scripted === true && /\n$/.test(written[0][1]) && /\n {1}"node"/.test(written[0][1]));
    outs.length = 0; errs.length = 0; const w6 = world(); const c6 = await X.main(["--frames", "4", "--out", "nowhere/r.json"], io(w6.kit, { writeFile: () => { throw new Error("disk full"); } }));
    ok("an --out that cannot be written: the report is printed, stderr names the path and the reason, the exit is 1", c6 === 1 && outs.some((l) => /FORECAST B1/.test(l)) && errs.length === 1 && /\[flyBridgeStep\] could not write --out nowhere\/r\.json: disk full/.test(errs[0]));
    outs.length = 0; errs.length = 0; const w6b = world(); const c6b = await X.main(["--frames", "4", "--out", "nowhere/r.json"], io(w6b.kit, { writeFile: () => { throw new Error("y".repeat(900)); } }));
    ok("...and the reason is cut to 200 characters", c6b === 1 && errs.length === 1 && errs[0] === "[flyBridgeStep] could not write --out nowhere/r.json: " + "y".repeat(200));
    outs.length = 0; errs.length = 0; const w6c = world(); w6c.kit.runPage = async () => ({ skipped: true, reason: "r" }); const c6c = await X.main(["--frames", "4", "--out", "r.json"], io(w6c.kit, { writeFile: () => { throw new Error("disk full"); } }));
    ok("a lost page and an unwritable --out together: the exit is 1 (the file failure is the later word)", c6c === 1 && errs.length === 2);
    outs.length = 0; errs.length = 0; const c7 = await safe(["--eyemap", "zhao.json"], io(dead));
    ok("--eyemap is refused by name before anything runs; exit 2; nothing printed to stdout", c7 === 2 && outs.length === 0 && errs.length === 1 && /\[flyBridgeStep\] --eyemap is not taken in this round/.test(errs[0]) && /Zhao's values stay outside the repository/.test(errs[0]));
    errs.length = 0; const c8 = await safe(["--eyemap=zhao.json"], io(dead));
    ok("--eyemap=<file> is refused too, naming the option without its value", c8 === 2 && /--eyemap is not taken/.test(errs[0]) && !/zhao\.json/.test(errs[0]));
    errs.length = 0; const c8b = await safe(["--frames", "4", "--eyemap"], io(dead));
    ok("--eyemap anywhere in the line is refused (after other options too)", c8b === 2 && /--eyemap is not taken/.test(errs[0]));
    errs.length = 0; const c9 = await safe(["--bogus"], io(dead));
    ok("an unknown option is refused through the shared parser; exit 2", c9 === 2 && errs.length > 0);
    errs.length = 0; const c10 = await safe(["--frames", "1"], io(dead));
    ok("a number out of range is refused with its range; exit 2", c10 === 2 && errs.some((l) => /--frames 1 -- a whole number from 2 to 157/.test(l)));
    errs.length = 0; const c11 = await safe(["--reps", "x"], io(dead));
    ok("a number that is not one is refused by the parser; exit 2", c11 === 2 && errs.length > 0);
    const src = fs.readFileSync(CMD, "utf8");
    ok("the command's header says nothing is asserted on time, that --eyemap is refused, that --frames is a try-out, and what each exit status means", /NOTHING IS ASSERTED ON TIME/.test(src) && /--eyemap is REFUSED by name/.test(src) && /--frames shortens the flights for a try-out/.test(src) && /Exit status: 0 it ran, 1 the report was printed and the --out file could not be written, 2 a bad option, 3 the page was wanted and was skipped or failed/.test(src));
    ok("every message of the command is tagged [flyBridgeStep] (the three of its own) or goes through the shared refusal lines (the two `io.err(l)` loops)", !/io\.err\((?!`\$\{TAG\}|l\))/.test(src) && (src.match(/io\.err\(`\$\{TAG\}/g) || []).length === 3);
}

// ============================================================================================================================================
sec("12b. THE ROWS THE SWEEP ASKED FOR (round 50.2: each closes a mutant that left every row above green, or pins a text the rows above matched only in part)");
{
    // ---- the maps' bounds and what is a map (MG0094, MH053)
    const mkMo = (o) => ({ kind: "mosaic", w: 2, h: 2, n: 3, idx: Int32Array.of(0, 1, 2, -1), ...o }), fnMap = Object.assign(() => 1, mkMo({}));
    ok("a w, an h or an n of 0 is refused, each alone, naming the field and the function; a function that carries a map's fields is not a map", ["invertMap", "createTunedBridge", "createDeltaBridge", "createPhasedBridge"].every((name) => [["w", { w: 0 }], ["h", { h: 0 }], ["n", { n: 0 }]].every(([f, o]) => throwsWith(() => BX[name](mkMo(o)), new RegExp(`^${name}: map\\.${f} 0 -- a whole number, at least 1$`))) && throwsWith(() => BX[name](fnMap), new RegExp(`^${name}: map -- a flyEyeToFrame map, mosaic or smooth$`))));
    // ---- the delta's first call (MG0268)
    const gs = smoothMap(4, 2, 8, [[[0, 1]], [], [[3, 1], [4, 0.5]], [[7, 1]], [[1, 1]], [], [[2, 0.5], [5, 0.5]], [[6, 1]]]), gm = mosaicMap(4, 2, 8, [0, -1, 2, 3, 4, -1, 5, 7]);
    const firstCases = [Float32Array.from({ length: 8 }, () => 0), Float32Array.from([0, 0, 0, 0.5, 0, 0, 0, 0]), Float32Array.from([0, 0, 0, 0, 0, 0, 0, -0])];
    ok("the delta's FIRST call is the whole frame whatever the values: an all-zero vector, one nonzero cell of eight and a lone -0 give the reference's frame on a smooth map with two empty pixels and a mosaic map with two grey pixels, and the empty and the grey pixels are 0.5, not the frame's zero start", [gs, gm].every((m) => firstCases.every((v) => frameEq(BX.createDeltaBridge(m).frame(v), B.eyeFrame(m, v)))) && [gs, gm].every((m) => { const f = BX.createDeltaBridge(m).frame(firstCases[0]); return f.data[1] === 0.5 && f.data[5] === 0.5; }));
    // ---- the quarter's edge for an n that is not a multiple of 4, and a change beyond the n-th value (MH101, MG0284)
    const q7 = smoothMap(4, 2, 7, [[[0, 1]], [[1, 1]], [[2, 1]], [[3, 1]], [[4, 1]], [[5, 1]], [[6, 1]], [[0, 0.5], [6, 0.5]]]), [q7w, q7c] = countingArr(q7.wt), qd = BX.createDeltaBridge({ ...q7, wt: q7w }), qv = Float32Array.from([0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7]);
    const rd = (v) => { const b = q7c.n, f = qd.frame(v); return [q7c.n - b, frameEq(f, B.eyeFrame(q7, v))]; };
    const g1 = rd(qv); qv[2] = 0.31; qv[4] = 0.51; const g2 = rd(qv); qv[5] = 0.61; const g3 = rd(qv);
    ok("the quarter's edge for 7 cells and 9 taps: the first call reads 9; two changed cells (2 x 4 = 8 > 7) are the whole frame (9 reads); one changed cell (4 <= 7) reads the 1 tap of its pixel; every frame is the reference's", eq(g1, [9, true]) && eq(g2, [9, true]) && eq(g3, [1, true]), JSON.stringify([g1, g2, g3]));
    const p8 = smoothMap(4, 2, 8, Array.from({ length: 8 }, (_, c) => [[c, 1]])), [p8w, p8c] = countingArr(p8.wt), pd = BX.createDeltaBridge({ ...p8, wt: p8w });
    const pl = Float32Array.from([1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((x) => x / 16)); pd.frame(pl); pl[2] = 0.5; pl[5] = 0.25; pl[8] = 0.75; const pb = p8c.n, pf = pd.frame(pl);
    ok("a change beyond the n-th value is not a change: two cells of eight changed and the ninth value too (a quarter exactly, not above it): only the two pixels are read (2 taps), and the frame is the reference's", p8c.n - pb === 2 && frameEq(pf, B.eyeFrame(p8, pl)), `${p8c.n - pb} tap reads`);
    // ---- values that are plain doubles (MH080)
    const [dw, dc] = countingArr(p8.wt), dd = BX.createDeltaBridge({ ...p8, wt: dw }), dv = [0.1, 0.2, 0.3, 0.7, 1 / 3, 2 / 3, 0.9, 1e-3];
    dd.frame(dv); const db0 = dc.n; dd.frame(dv.slice()); const db1 = dc.n; dv[3] = 0.7 + 1e-12; const df = dd.frame(dv);
    ok("values that are plain doubles (not float32): the same values again read nothing; a change of 1e-12 (invisible in float32) is a change: 1 tap is read, and the frame is the reference's", db1 === db0 && dc.n - db1 === 1 && frameEq(df, B.eyeFrame(p8, dv)), `${db1 - db0} then ${dc.n - db1} tap reads`);
    // ---- weights that are doubles (MH028)
    const wd = total(dims.map(([w, h], i) => battery(randSmooth(w, h, 2 + (i % 7), 6, () => 0.05 + rnd(), Float64Array), 22)));
    ok("SMOOTH with weights that are doubles and not float32 (0.05 + a random number): tuned, delta and the phased copy equal the reference on every frame (a weight rounded to float32 first would not)", wd.frames === 16 * 22 && wd.bad.tuned === 0 && wd.bad.delta === 0 && wd.bad.phased === 0, `tuned ${wd.bad.tuned}, delta ${wd.bad.delta}, phased ${wd.bad.phased} differ`);
    // ---- a fresh frame each call, MOSAIC too (MH062)
    const g = real(), mt = BX.createTunedBridge(g.mosaic), mdl = BX.createDeltaBridge(g.mosaic), mvv = randVals(757), mwant = B.eyeFrame(g.mosaic, mvv);
    const t1 = mt.frame(mvv), t2 = mt.frame(mvv), dl1 = mdl.frame(mvv), dl2 = mdl.frame(mvv);
    ok("MOSAIC: a tuned and a delta frame are each a fresh Float32Array every call; writing into the first changes nothing of the second or of the next call", t1.data !== t2.data && t1.data.buffer !== t2.data.buffer && dl1.data !== dl2.data && dl1.data.buffer !== dl2.data.buffer && (() => { t1.data.fill(7); dl1.data.fill(7); return frameEq(t2, mwant) && frameEq(dl2, mwant) && frameEq(mt.frame(mvv), mwant) && frameEq(mdl.frame(mvv), mwant); })());
    // ---- firstBitDiff's guards each stand alone (MG0368, MG0370, MH144, MH145, MH146, MH148)
    const F32 = (a) => Float32Array.from(a), six = [1, 2, 3, 4, 5, 6], fb = BX.firstBitDiff;
    ok("firstBitDiff: two frames whose every common word is equal are different when only their w differs, only their h differs, or only the length of their data differs (the shorter a prefix of the longer, either way); the same frame is -1", fb({ w: 2, h: 3, data: F32(six) }, { w: 3, h: 3, data: F32(six) }) === 0 && fb({ w: 2, h: 3, data: F32(six) }, { w: 2, h: 4, data: F32(six) }) === 0 && fb({ w: 2, h: 3, data: F32(six) }, { w: 2, h: 3, data: F32(six.slice(0, 5)) }) === 0 && fb({ w: 2, h: 3, data: F32(six.slice(0, 5)) }, { w: 2, h: 3, data: F32(six) }) === 0 && fb({ w: 2, h: 3, data: F32(six) }, { w: 2, h: 3, data: F32(six) }) === -1);
    const bg = new Float32Array(10).map((_, i) => i + 0.5), vo = new Float32Array(bg.buffer, 8, 4), vc = Float32Array.from(vo);
    ok("firstBitDiff reads the SECOND frame at its own offset into its buffer too (the view in either position)", fb({ w: 2, h: 2, data: vc }, { w: 2, h: 2, data: vo }) === -1 && fb({ w: 2, h: 2, data: vo }, { w: 2, h: 2, data: vc }) === -1 && fb({ w: 2, h: 2, data: vc }, { w: 2, h: 2, data: vo.map((x, i) => (i === 2 ? 0 : x)) }) === 2);
    // ---- checksum is unsigned (MH153)
    const cks = Array.from({ length: 64 }, (_, k) => BX.checksum({ w: 1, h: 1, data: Float32Array.of(k) }));
    ok("checksum is an unsigned 32-bit number whatever the frame: 64 one-pixel frames give 64 different integers from 0 to 4294967295, and some have the top bit set (a signed result would be negative there)", cks.every((c) => Number.isInteger(c) && c >= 0 && c <= 0xffffffff) && cks.some((c) => c > 0x7fffffff) && new Set(cks).size === 64);
    // ---- a bridge that differs does not change the checksums, and each is judged against the reference alone (MH203, MH204, MH205, MH210)
    const tw = mkWorld({ tamper: [{ kind: "tuned", id: "a:1", pixel: 2 }, { kind: "delta", id: "b:0", pixel: 1 }, { kind: "phased", id: "c:2", pixel: 3 }] }), rtw = BX.measureBridge(tw.env);
    ok("when one tuned, one delta and one phased frame differ, the checksums are still the REFERENCE's frames', and each bridge is judged against the reference alone (1, 1 and 1 differences: the tuned bridge's does not make the delta bridge differ)", Object.entries(tw.series).every(([k, s]) => s.raws.every((raw, i) => rtw.checksums[k][i] === BX.checksum(B.eyeFrame(tw.maps[s.variant], BX.unpack(raw, NC))))) && rtw.equal.tunedBad === 1 && rtw.equal.deltaBad === 1 && rtw.equal.phasedBad === 1, JSON.stringify(rtw.equal));
    // ---- a difference at pixel 0, wherever it is (MG0516, MG0517, MG0521, MG0522, MG0541, MG0542)
    ok("a difference at PIXEL 0 is counted in its own field and named, for the tuned, the delta and the phased bridge, on a flight and on the noise, first frame or not", [["tuned", "noise:0", "noiseTunedBad"], ["delta", "noise:1", "noiseDeltaBad"], ["phased", "b:2", "phasedBad"], ["phased", "noise:0", "phasedBad"], ["delta", "a:0", "deltaBad"], ["tuned", "c:4", "tunedBad"]].every(([kind, id, field]) => { const q = BX.measureBridge(mkWorld({ tamper: [{ kind, id, pixel: 0 }] }).env).equal; return q[field] === 1 && !!q.first && q.first.which === kind && q.first.pixel === 0 && q.first.series === id.split(":")[0] && q.first.frame === Number(id.split(":")[1]); }));
    // ---- a series of exactly two frames (MG0464, MG0467)
    const w2 = mkWorld(), r2f = (() => { try { return BX.measureBridge({ ...w2.env, series: { z: { variant: "smooth", raws: w2.series.b.raws.slice(0, 2) } } }); } catch (e) { return e; } })();
    ok("a series of exactly two frames is taken (one transition), as is a noise of exactly two", !(r2f instanceof Error) && r2f.series === 1 && r2f.frames === 2 && r2f.sparsity.byFlight.z.transitions === 1 && r2f.equal.noiseFrames === 2, String(r2f && r2f.message));
    // ---- the defaults of the measurement: the clock reaches the phased copy, and the default factories are the registered bridges (MH251, MH246 to MH250)
    let tick = 0; const dm = BX.measureBridge({ maps: tinyMaps(), series: tinySeries(), n: NC, reps: 1, warmReps: 0, phaseReps: 1, now: () => ++tick });
    ok("with the default bridges and a counting clock, the phased copy is handed the measurement's clock: every phase of every phased call takes 1 (a third of the time each, 3 ms a call), for the smooth and for the mosaic; and nothing differs", dm.equal.tunedBad + dm.equal.deltaBad + dm.equal.phasedBad + dm.equal.noiseTunedBad + dm.equal.noiseDeltaBad === 0 && ["smooth", "mosaic"].every((v) => BX.PHASES.every((q) => dm.phases[v][q].median === 1 && near(dm.phases[v][q].share, 1 / 3)) && dm.phaseTotalMs[v] === 3));
    const msrc = read("brain/flyBridgeFast.mjs");
    ok("the default factories are the registered bridges (a source pin: their frames are bit-equal to one another by construction, so a swap cannot be seen in them): the reference is eyeFrame over the reference's cellValues; tuned is createTunedBridge and delta createDeltaBridge, each over unpack; the phased copy gets the clock", /ref: env\.ref \|\| \(\(map\) => \(raw\) => B\.eyeFrame\(map, C\.cellValues\(raw, map\.n\)\)\),/.test(msrc) && /tuned: env\.tuned \|\| \(\(map\) => \{ const b = createTunedBridge\(map\); return \(raw\) => b\.frame\(unpack\(raw, map\.n\)\); \}\),/.test(msrc) && /delta: env\.delta \|\| \(\(map\) => \{ const b = createDeltaBridge\(map\); return \(raw\) => b\.frame\(unpack\(raw, map\.n\)\); \}\),/.test(msrc) && /phased: env\.phased \|\| \(\(map, clock\) => createPhasedBridge\(map, \{ now: clock \}\)\),/.test(msrc));
}
{
    // ---- the forecasts: the bounds are read with 1e-9, inclusive (MG0608, MG0609, MG0611, MG0614, MG0661, MG0665, MH321), and the edges of the rows
    const cases = [
        ["B3", 0.85, "ge", (r, x) => { r.node.phases.smooth.pixels.share = x; }],
        ["B4", 0.15, "ge", (r, x) => { r.node.phases.mosaic.unpack.share = x; r.node.phases.mosaic.alloc.share = 0; }],
        ["B5", 0.25, "le", (r, x) => { r.node.sparsity.smooth.cellShare = x; }],
        ["B5", 0.5, "le", (r, x) => { r.node.sparsity.smooth.pixelShare = x; }],
        ["B6", 1.3, "ge", (r, x) => { r.node.ratio.smooth.tuned = x; }],
        ["B7", 2.0, "ge", (r, x) => { r.node.ratio.smooth.tuned = x; }],
        ["B8", 2.0, "ge", (r, x) => { r.node.ratio.smooth.delta = x; }],
        ["B9", 3.0, "ge", (r, x) => { r.node.ratio.smooth.delta = x; }],
        ["B10", 0.6, "le", (r, x) => { r.node.times.smooth.delta.median = x; }],
        ["B13", 1.5, "ge", (r, x) => { r.node.ratio.mosaic = { tuned: x, delta: 0 }; }],
        ["B14", 1.5, "ge", (r, x) => { r.node.times.smooth.delta.median = 1; r.node.times.smooth.delta.p90 = x; }],
        ["B15", 1.15, "le", (r, x) => { r.node.times.noise.tuned.median = 1; r.node.times.noise.delta.median = x; }],
    ];
    const verdicts = (id, bound, dir, fn) => [1e-9, 5e-10, 2e-9, 0].map((d) => heldOf(edit((r) => fn(r, dir === "ge" ? bound - d : bound + d)), id));
    const bad = cases.filter(([id, bound, dir, fn]) => !eq(verdicts(id, bound, dir, fn), [true, true, false, true]));
    ok("every bound is read with 1e-9, INCLUSIVE (register 49.1): the bound less (a lower bound) or plus (an upper one) 1e-9 holds, 5e-10 holds, 2e-9 misses, and the bound itself holds; for B3, B4, B5 (twice), B6 to B10 and B13 to B15", bad.length === 0, bad.map(([id, , , fn]) => id).join(","));
    ok("B1 and B2 hold with exactly one frame (and no difference); B1 misses with none", heldOf(edit((r) => { r.node.equal.frames = 1; }), "B1") === true && heldOf(edit((r) => { r.page.equal.frames = 1; }), "B2") === true && heldOf(edit((r) => { r.page.equal.frames = 0; }), "B2") === false);
    const win = (fn) => { const r = rec(); r.platform = "win32"; fn(r); return r; };
    ok("a bound is not met by minus infinity (B5's share, B11's delta median); a win32 page with a ratio and no times, or with times and no ratio, is NOT READ for B16 and nothing throws; a page with an extra series' checksums does not equal node's (B2)", heldOf(edit((r) => { r.node.times.smooth.delta.median = -Infinity; }), "B11") === false && heldOf(edit((r) => { r.node.sparsity.smooth.cellShare = -Infinity; }), "B5") === false && heldOf(win((r) => { delete r.page.times; }), "B16") === null && heldOf(win((r) => { delete r.page.ratio; }), "B16") === null && heldOf(edit((r) => { r.page.checksums.extra = [1, 2]; }), "B2") === false);
    const shapes = [["a page whose times have no smooth", (r) => { r.page.times = { mosaic: r.page.times.mosaic }; }], ["a page whose smooth times have only the tuned bridge", (r) => { r.page.times.smooth = { tuned: r.page.times.smooth.tuned }; }]];
    ok("a page record that lacks part of its times never makes the rows throw: B12 reads the ratios and writes the missing times as undefined, and B16 on win32 is NOT READ and says the page's times or ratio are missing", shapes.every(([, fn]) => { try { const rs = BX.forecastRows(win(fn)), b12 = rs.find((x) => x.id === "B12"), b16 = rs.find((x) => x.id === "B16"); return b12.held === true && /\(page: reference undefined ms, delta undefined\)$/.test(b12.detail) && b16.held === null && b16.detail === "the page's times or ratio are missing"; } catch (e) { return false; } }));
    ok("a page record whose ratio has no smooth is NOT READ for B12 and for B16 (a ratio is missing; the page's times or ratio are missing), and nothing throws", (() => { try { const rs = BX.forecastRows(win((r) => { r.page.ratio = {}; })); return rs.find((x) => x.id === "B12").held === null && rs.find((x) => x.id === "B16").held === null && rs.find((x) => x.id === "B16").detail === "the page's times or ratio are missing"; } catch (e) { return false; } })());
    // ---- the rows' texts and details, pinned (the text mutants of the forecast rows; the number formats)
    const GOLD = {
        texts: {
            B1: "tuned's and delta's frames, and the phased copy's, equal the reference eyeFrame's bit for bit on all 942 frames and the noise series, in node",
            B2: "the same in the page, and every page frame's checksum equals node's",
            B3: "PHASES, smooth: the pixel loop is at least 85.0% of the reference bridge and the unpack and the allocation together under 10.0%, in node",
            B4: "PHASES, mosaic: the unpack and the allocation are at least 15.0% of the reference mosaic bridge, in node",
            B5: "THE SPARSITY: frame to frame on the registered flights the mean share of cells changed is at most 25.0% and the mean share of smooth pixels with a changed tap at most 50.0%",
            B6: "the tuned smooth bridge's median is at least 1.3 x faster than the reference's, in node",
            B7: "... at least 2 x faster",
            B8: "the delta smooth bridge's median is at least 2 x faster than the reference's, in node",
            B9: "... at least 3 x faster",
            B10: "the delta smooth bridge's median is <= 0.6 ms in node",
            B11: "the delta is faster than tuned at the median, smooth, in node",
            B12: "in the page, the ratio of the medians (reference over delta, smooth) is within 30.0% of node's",
            B13: "MOSAIC: the faster of the two fast bridges is at least 1.5 x faster than the reference mosaic bridge, in node",
            B14: "the delta's cost follows the stimulus: its smooth p90 is at least 1.5 x its own median, in node",
            B15: "the worst case is cheap: on the noise series (every cell changes every frame) the delta's median is at most 1.15 x the tuned bridge's, in node",
            B16: "ON THE RIG, in the page: the delta's smooth median is <= 0.7 ms and at least 2 x faster than the reference's (the gate's clock is graded apart, B16g)"
        },
        A: [
        [true, "equal on all 942 frames and 157 noise frames"],
        [true, "page: equal on all 942 frames and 157 noise frames; checksums equal to node's"],
        [true, "unpack 4.0%, alloc 3.0%, pixels 93.0% (the phases sum to 1.250 ms a call)"],
        [true, "unpack 12.0%, alloc 8.0%, pixels 80.0% (the phases sum to 0.490 ms a call)"],
        [true, "cells 19.0%, pixels 43.0% over 312 transitions; by flight smooth-loom 17.1%/41.1%, smooth-pass 21.1%/45.1%"],
        [true, "tuned 2.41 x, delta 3.97 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"],
        [true, "tuned 2.41 x, delta 3.97 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"],
        [true, "tuned 2.41 x, delta 3.97 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"],
        [true, "tuned 2.41 x, delta 3.97 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"],
        [true, "0.311 ms (the reference's 1.234)"],
        [true, "delta 0.311 ms against tuned 0.512"],
        [true, "page 3.56 x against node's 3.97 x (page: reference 1.600 ms, delta 0.450)"],
        [true, "tuned 1.61 x, delta 1.72 x (reference 0.500 ms, tuned 0.310, delta 0.290)"],
        [true, "p90 0.543 against median 0.311 ms (1.75 x), max 1.900"],
        [true, "delta 0.620 ms against tuned 0.600 (1.03 x); reference 1.300"],
        [null, "platform linux: the rig is win32"]
        ],
        diff: {
            B: { B16: [true, "page: delta 0.450 ms, 3.56 x (reference 1.600 ms)"] },
            C: { B1: [false, "DIFFER: tuned 2, delta 0, phased 0 of 942; noise: tuned 0, delta 0 of 157; first: tuned at smooth-loom frame 7 pixel 41"], B2: [false, "page: DIFFER: tuned 0, delta 1, phased 0 of 942; noise: tuned 0, delta 0 of 157; first: ?; checksums DIFFER from node's"], B6: [true, "tuned 12.3 x, delta none (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B7: [true, "tuned 12.3 x, delta none (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B8: [false, "tuned 12.3 x, delta none (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B9: [false, "tuned 12.3 x, delta none (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B12: [null, "a ratio is missing, the page's or node's"], B13: [false, "tuned none, delta none (reference 0.500 ms, tuned 0.310, delta 0.290)"], B15: [null, "no noise series", "the worst case is cheap: on the noise series the delta's median is at most 1.15 x the tuned bridge's, in node"] },
            D: { B2: [null, "no page measurement"], B12: [null, "no page measurement"], B16: [null, "no page measurement"] },
            F: { B6: [true, "tuned 10.0 x, delta 123.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B7: [true, "tuned 10.0 x, delta 123.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B8: [true, "tuned 10.0 x, delta 123.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B9: [true, "tuned 10.0 x, delta 123.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B12: [false, "page 3.56 x against node's 123.5 x (page: reference 1.600 ms, delta 0.450)"] },
            G: { B3: [false, "unpack undefined, alloc 3.0%, pixels 93.0% (the phases sum to 1.250 ms a call)"], B6: [true, "tuned 2.41 x, delta 3.97 x (reference median undefined ms, tuned 0.512, delta 0.311)"], B7: [true, "tuned 2.41 x, delta 3.97 x (reference median undefined ms, tuned 0.512, delta 0.311)"], B8: [true, "tuned 2.41 x, delta 3.97 x (reference median undefined ms, tuned 0.512, delta 0.311)"], B9: [true, "tuned 2.41 x, delta 3.97 x (reference median undefined ms, tuned 0.512, delta 0.311)"], B10: [true, "0.311 ms (the reference's undefined)"] },
            H: { B12: [true, "page 3.56 x against node's 3.97 x (page: reference undefined ms, delta undefined)"] },
            I: { B12: [null, "a ratio is missing, the page's or node's"], B16: [null, "the page's times or ratio are missing"] },
            E: { B1: [false, "DIFFER: tuned 0, delta 1, phased 0 of 942; noise: tuned 0, delta 0 of 157; first: ?"], B6: [true, "tuned 9.50 x, delta 10.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B7: [true, "tuned 9.50 x, delta 10.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B8: [true, "tuned 9.50 x, delta 10.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B9: [true, "tuned 9.50 x, delta 10.5 x (reference median 1.234 ms, tuned 0.512, delta 0.311)"], B12: [null, "a ratio is missing, the page's or node's"], B16: [null, "platform unknown: the rig is win32"] }
        },
    };
    const recs = {
        A: rec(), B: win((r) => {}), C: edit((r) => { r.node.equal.tunedBad = 2; r.node.equal.first = { series: "smooth-loom", frame: 7, which: "tuned", pixel: 41 }; r.page.equal.deltaBad = 1; r.page.checksums["smooth-loom"][1] = 99; r.node.ratio.smooth = { tuned: 12.34, delta: null }; r.node.ratio.mosaic = { tuned: null, delta: null }; r.page.ratio.smooth.delta = 10; delete r.node.times.noise; }),
        D: (() => { const r = rec({}, null); r.platform = "win32"; r.agent = undefined; return r; })(),
        F: edit((r) => { r.node.ratio.smooth = { tuned: 10, delta: 123.456 }; }),
        G: edit((r) => { r.node.times.smooth.ref.median = undefined; r.node.phases.smooth.unpack.share = undefined; }),
        H: edit((r) => { delete r.page.times; }),
        I: win((r) => { delete r.page.ratio; }),
        E: edit((r) => { r.platform = undefined; r.node.equal.deltaBad = 1; r.node.equal.first = null; r.node.ratio.smooth = { tuned: 9.5, delta: 10.5 }; r.page.ratio.smooth.delta = null; }),
    };
    const base = GOLD.A.map((x, i) => ({ id: "B" + (i + 1), held: x[0], detail: x[1], text: GOLD.texts["B" + (i + 1)] }));
    const want = (k) => base.map((b) => { const d = (GOLD.diff[k] || {})[b.id]; return { id: b.id, held: d ? d[0] : b.held, text: d && d[2] !== undefined ? d[2] : b.text, detail: d ? d[1] : b.detail }; });
    for (const [k, r] of Object.entries(recs)) {
        const got = BX.forecastRows(r).map((x) => ({ id: x.id, held: x.held, text: x.text, detail: x.detail })), w = want(k), off = got.map((x, i) => (eq(x, w[i]) ? null : x.id)).filter(Boolean);
        ok(`the forecast rows of record ${k} (${{ A: "the model record, linux, with a page", B: "the same on win32: B16 is read", C: "differences, a missing ratio, no noise, a node ratio missing", D: "win32 with no page and no agent", E: "no platform, a difference with no first, a missing page ratio", F: "a ratio of exactly 10 and one of 100 or more", G: "a median and a share that are not numbers", H: "a page with a ratio and no times", I: "a win32 page with times and no ratio" }[k]}) are pinned word for word: id, verdict, text and detail`, off.length === 0, off.map((id) => `${id}: ${JSON.stringify(got.find((x) => x.id === id))}`).join(" | ").slice(0, 600));
    }
    const gr = BX.gateRow(90.5), gn = BX.gateRow(NaN);
    ok("B16g's row, word for word: the text, the id, the detail with its one decimal, and `no clock`", eq(gr, { id: "B16g", text: "the gate runs in 150 s or less here", held: true, detail: "90.5 s" }) && eq(gn, { id: "B16g", text: "the gate runs in 150 s or less here", held: false, detail: "no clock" }));
    // ---- the report: a page without an agent string is still a page; the order; the noise has no ratios (MH402, MH403, MH405, MH408)
    const pf = BX.formatReport(edit((q) => { q.agent = ""; }));
    ok("a page measurement whose agent string is empty is still a page measurement: the first line says `page: agent unknown` and the page's lines are printed", pf[0] === "  ----  node v22 on linux; page: agent unknown" && pf.some((l) => /^  ----  PAGE SMOOTH, ms/.test(l)) && pf.some((l) => /^  ----  PAGE NOISE, ms/.test(l)));
    const RL = BX.formatReport(rec()), ix = (re) => RL.findIndex((l) => re.test(l));
    ok("the report's lines come in their order: the machine, the sparsity, NODE equality, NODE SMOOTH, MOSAIC, NOISE, the node's phase lines, then PAGE equality, SMOOTH, MOSAIC, NOISE, then the forecasts", ix(/^  ----  node /) === 0 && ix(/the sparsity/) === 1 && ix(/NODE equality/) < ix(/NODE SMOOTH/) && ix(/NODE SMOOTH/) < ix(/NODE MOSAIC/) && ix(/NODE MOSAIC/) < ix(/NODE NOISE/) && ix(/NODE NOISE/) < ix(/NODE the reference smooth/) && ix(/NODE the reference mosaic/) < ix(/PAGE equality/) && ix(/PAGE equality/) < ix(/PAGE SMOOTH/) && ix(/PAGE SMOOTH/) < ix(/PAGE MOSAIC/) && ix(/PAGE MOSAIC/) < ix(/PAGE NOISE/) && ix(/PAGE NOISE/) < ix(/FORECAST B1:/));
    const nz = BX.formatReport(edit((q) => { q.node.ratio.noise = { tuned: 2, delta: 2 }; }));
    ok("the noise line has no ratios even when the record carries some", nz.some((l) => /NODE NOISE/.test(l)) && !nz.some((l) => /NODE NOISE.*ratios/.test(l)) && nz.some((l) => /NODE SMOOTH.*ratios tuned/.test(l)));
}
{
    // ---- the command: what the rows above matched in part (CB09, CB19, CB25, CB28, CB45, CB92, PS18, CG0125, CG0132, CG0144, CG0147, CT0032)
    const w = world(); await X.runBridge({ frames: 200, reps: 1, kit: w.kit });
    ok("runBridge with more frames than the stimulus has: the noise is the registered 157 frames long and the flights have their own 157", w.calls.measure.noise.raws.length === 157 && w.calls.measure.series["mosaic-loom"].raws.length === 157 && eq(w.calls.key, [157, 157, 157]));
    const wp = world(); delete wp.kit.platform; delete wp.kit.nodeVersion; const rp = await X.runBridge({ frames: 4, reps: 1, kit: wp.kit });
    ok("a kit that names no platform and no node version gets this process's", rp.platform === process.platform && rp.nodeVersion === process.version);
    const pdesc = Object.getOwnPropertyDescriptor(process, "platform"); let rp2 = null;
    try { Object.defineProperty(process, "platform", { value: "plan9", configurable: true }); const wq = world(); delete wq.kit.platform; rp2 = await X.runBridge({ frames: 4, reps: 1, kit: wq.kit }); } finally { Object.defineProperty(process, "platform", pdesc); }
    ok("...and it is the process's whatever that is (the process called itself plan9 for the length of one call, then its own name again)", !!rp2 && rp2.platform === "plan9" && process.platform === pdesc.value);
    let eyes = 0; const we = world(), eye0 = we.kit.eye; we.kit.eye = () => { eyes++; return eye0(); }; await X.runBridge({ frames: 4, reps: 1, kit: we.kit });
    ok("the eye is built once and the maps are made from that one", eyes === 1);
    const gg = real(), wm = world(); wm.kit.eye = () => gg.eye; wm.kit.maps = () => ({ mosaic: gg.mosaic, smooth: gg.smooth }); wm.kit.keyValues = (e, rows) => rows.map((row, i) => Float32Array.from({ length: 757 }, (_, c) => ((i * 7 + c * 3) % 13) / 13)); delete wm.kit.measure;
    const rm = await X.runBridge({ frames: 3, reps: 2, page: false, kit: wm.kit });
    ok("with no measurement in the kit the module's own is used, with the repetitions asked for (2) and the real maps: 6 series of 3 frames, 3 noise frames, no difference", rm.node.reps === 2 && rm.node.series === 6 && rm.node.frames === 18 && rm.node.equal.noiseFrames === 3 && rm.node.equal.tunedBad + rm.node.equal.deltaBad + rm.node.equal.phasedBad === 0);
    const wn = world(); wn.kit.runPage = async () => ({ ok: true, result: { r: { scripted: "page" }, agent: "A" } }); const rn = await X.runBridge({ frames: 4, reps: 1, kit: wn.kit });
    ok("a page that gives no list of errors leaves an empty one in the record", eq(rn.pageErrors, []) && rn.page.scripted === "page");
    ok("noiseValues takes its seed as an unsigned 32-bit number: -0.5 is 0 and 2^32 + 7 is 7", eq(X.noiseValues(-0.5, 2, 3), X.noiseValues(0, 2, 3)) && eq(X.noiseValues(2 ** 32 + 7, 2, 3), X.noiseValues(7, 2, 3)) && !eq(X.noiseValues(7, 2, 3), X.noiseValues(8, 2, 3)));
    ok("the page script's words are a Float32Array of 3 a cell (the same rounding as node's)", /const rawOf = \(vals\) => \{ const r = new Float32Array\(3 \* vals\.length\);/.test(X.PAGE_SCRIPT) && /export function rawOf\(vals\) \{ const r = new Float32Array\(3 \* vals\.length\);/.test(fs.readFileSync(CMD, "utf8")));
    // a refusal never reaches the run: the kit throws if anything is asked of it
    let reached = 0; const dead = { eye: () => { reached++; throw new Error("REACHED"); }, maps: () => { reached++; throw new Error("REACHED"); }, keyValues: () => { reached++; throw new Error("REACHED"); }, measure: () => { reached++; throw new Error("REACHED"); }, runPage: async () => { reached++; throw new Error("REACHED"); } };
    const outs = [], errs = [], mc = async (argv) => { outs.length = 0; errs.length = 0; try { return await X.main(argv, { out: (l) => outs.push(l), err: (l) => errs.push(l), kit: dead }); } catch (e) { return "threw: " + String((e && e.message) || e); } };
    const cs = [await mc(["--bogus"]), await mc(["--frames", "1"]), await mc(["--frames", "abc"]), await mc(["--reps", "100"]), await mc(["--eyemap", "x.json"]), await mc(["--frames", "4", "--eyemap=x.json"])];
    ok("every refusal (an unknown option, a number out of range or not a number, --eyemap in both spellings) exits 2 and never asks the kit for anything", eq(cs, [2, 2, 2, 2, 2, 2]) && reached === 0 && outs.length === 0, `${JSON.stringify(cs)} ${reached} asks`);
    await mc(["--eyemap", "x.json"]);
    ok("the --eyemap refusal, word for word", eq(errs, ["[flyBridgeStep] --eyemap is not taken in this round: the bridge is measured on the generic eye only, and Zhao's values stay outside the repository (register 50; Keith 2026-11-30)"]));
    const oo = [], ee = [], wq = world(), cq = await X.main(["--frames", "157", "--reps", "2"], { out: (l) => oo.push(l), err: (l) => ee.push(l), kit: wq.kit });
    ok("the registered run (157 frames) is not called a try-out, and a run with no page note prints no note line (no `----  null`, no `----  undefined`); exit 0 and nothing on stderr", cq === 0 && ee.length === 0 && !oo.some((l) => /SHORTENED/.test(l)) && !oo.some((l) => /^  ----  (null|undefined)$/.test(l)) && oo.filter((l) => l.startsWith("BRIDGE_JSON ")).length === 1 && oo.filter((l) => /FORECAST B\d+:/.test(l)).length === 16);
}

// ============================================================================================================================================
sec("13. A SMALL REAL RUN of the command (12 frames, 1 repetition): the equality is graded; NO TIMING IS PRINTED here (the registered read is the command's own run)");
{
    const t0 = performance.now(), tmp = path.join(ENG, "brain", ".flyBridgeStep-gate-tmp.json"), p = run(["--frames", "12", "--reps", "1", "--out", tmp]);
    let rec0 = null; try { rec0 = JSON.parse(fs.readFileSync(tmp, "utf8")); } catch (e) { /* reported below */ } try { fs.unlinkSync(tmp); } catch (e) { /* none */ }
    ok("the command ran: exit 0 (or 3 where this machine has no browser page), a record was written, stderr says nothing else", (p.status === 0 || p.status === 3) && rec0 !== null && (p.status === 0 ? p.stderr === "" : /\[flyBridgeStep\] (no page here|the page did not run)/.test(p.stderr)), `exit ${p.status}`);
    const { runInEngineOrigin } = await import("./webgpuHarness.mjs");
    const probe = await runInEngineOrigin({ engineRoot: ENG, timeoutMs: 180000, args: {}, script: "async () => 41 + 1" }).catch((e) => ({ ok: false, reason: String(e) }));
    const pageHere = !!probe && probe.ok === true && probe.result === 42;
    ok(pageHere ? "this machine runs a page (a trivial script came back with 42): so the try-out's page ran too, exit 0, with its measurement and agent in the record" : "this machine runs no page (the harness said: " + String((probe && (probe.reason || probe.error)) || "nothing").slice(0, 120) + "): the try-out's page may be absent, and the node half stands alone", pageHere ? (p.status === 0 && !!rec0 && !!rec0.page && typeof rec0.agent === "string" && rec0.agent.length > 0) : true);
    ok("the record is a try-out: shortened, 12 frames, 1 repetition, the platform and node version of this process", !!rec0 && rec0.shortened === true && rec0.frames === 12 && rec0.reps === 1 && rec0.platform === process.platform && rec0.nodeVersion === process.version && rec0.skipped === false && rec0.failed === false);
    const N = rec0 && rec0.node;
    ok("NODE: six series of 12 frames = 72 frames and 12 noise frames; tuned, delta and the phased copy equal the reference on every one", !!N && N.series === 6 && N.frames === 72 && N.equal.frames === 72 && N.equal.noiseFrames === 12 && N.equal.tunedBad === 0 && N.equal.deltaBad === 0 && N.equal.phasedBad === 0 && N.equal.noiseTunedBad === 0 && N.equal.noiseDeltaBad === 0 && N.equal.first === null, N ? `${N.equal.frames} frames, tuned ${N.equal.tunedBad}, delta ${N.equal.deltaBad}, phased ${N.equal.phasedBad}` : "no record");
    ok("NODE: a checksum a frame for each of the six series (12 each), the sparsity of the three smooth flights (33 transitions), the three phases' shares sum to 1 for both variants", !!N && eq(Object.keys(N.checksums), ["mosaic-loom", "mosaic-recede", "mosaic-pass", "smooth-loom", "smooth-recede", "smooth-pass"]) && Object.values(N.checksums).every((a) => a.length === 12) && N.sparsity.smooth.transitions === 33 && N.sparsity.smooth.cellShare > 0 && N.sparsity.smooth.cellShare <= 1 && ["mosaic", "smooth"].every((v) => Math.abs(BX.PHASES.reduce((s, q) => s + N.phases[v][q].share, 0) - 1) < 1e-9));
    ok("NODE: the clocks are numbers for the reference, the tuned and the delta bridge, mosaic, smooth and noise (their values are not printed here)", !!N && ["mosaic", "smooth", "noise"].every((lab) => ["ref", "tuned", "delta"].every((k) => Number.isFinite(N.times[lab][k].median) && N.times[lab][k].n > 0)) && (N.ratio.smooth.delta === null || Number.isFinite(N.ratio.smooth.delta)));
    if (rec0 && rec0.page) {
        const P = rec0.page;
        ok("PAGE (Chromium's V8): the same, in the browser: the three bridges equal the reference on all 72 frames and 12 noise frames, and EVERY page frame's checksum equals node's", P.equal.frames === 72 && P.equal.noiseFrames === 12 && P.equal.tunedBad === 0 && P.equal.deltaBad === 0 && P.equal.phasedBad === 0 && P.equal.noiseTunedBad === 0 && P.equal.noiseDeltaBad === 0 && eq(P.checksums, N.checksums) && eq(P.sparsity, N.sparsity), `${P.equal.frames} frames`);
        ok("PAGE: no page error; the page's clocks are numbers (their values are not printed here)", eq(rec0.pageErrors, []) && Number.isFinite(P.times.smooth.ref.median) && Number.isFinite(P.times.smooth.delta.median));
    } else say(`no page measurement here (${rec0 ? rec0.pageNote : "no record"}): the page half of the try-out is not read by this gate`);
    say(`the try-out's own cost: ${((performance.now() - t0) / 1000).toFixed(1)} s`);
}

// ============================================================================================================================================
sec("13b. THE REGISTERED MEASUREMENT (6 flights of 157 frames and the noise, 7 repetitions), printed once the committed local reading exists");
let regSecs = 0;
try {
    const readingFile = path.join(ENG, "brain", "flyBridgeStep.reading.json");
    if (!fs.existsSync(readingFile)) say("the committed local reading (brain/flyBridgeStep.reading.json) does not exist yet: the registered measurement is not made by this gate (the command's first full run is committed UNREAD and read once; this section prints it on every machine after that, the rig's included)");
    else {
        const t0 = performance.now(), r = await X.runBridge({});
        regSecs = (performance.now() - t0) / 1000;
        ok("the registered run: 6 series of 157 frames, 7 repetitions, not shortened, 942 frames and 157 noise frames equal-checked in node", r.skipped === false && r.failed === false && r.shortened === false && r.frames === 157 && r.reps === 7 && r.node.series === 6 && r.node.frames === 942 && r.node.equal.frames === 942 && r.node.equal.noiseFrames === 157);
        say(`the registered measurement, ${regSecs.toFixed(1)} s of this gate's clock, and the forecasts of section 50 of brain/FLY_ENGINE_VIEW_WIP.md:`);
        for (const l of BX.formatReport(r)) console.log(l);
        if (r.pageNote) say(r.pageNote);
        ok("the registered forecasts were graded and printed (a verdict is not asserted)", BX.forecastRows(r).every((x) => x.held === null || typeof x.held === "boolean"));
        console.log("BRIDGE_JSON " + JSON.stringify(r));
    }
} catch (e) { ok("the registered section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("14. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000, row = BX.gateRow(secs);
    say(`forecast B16 (the clock half, B16g): ${row.held ? "HELD" : "MISSED"} -- ${row.text}   ${row.detail}${regSecs > 0 ? ` (of which the registered measurement of 13b: ${regSecs.toFixed(1)} s; graded on the whole clock, as registered)` : ""} (the section 14 line is the last the gate prints before its verdict)`);
    ok("B16g's clock row is printed above and the gate's clock is a number (a verdict is not asserted)", Number.isFinite(secs) && secs > 0);
}
finished = true;
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
