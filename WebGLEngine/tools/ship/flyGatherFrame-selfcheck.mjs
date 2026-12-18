// WebGLEngine/tools/ship/flyGatherFrame-selfcheck.mjs -- THE GATE OF tools/ship/flyGatherFrame.mjs (registered first: brain/FLY_ENGINE_VIEW_WIP.md section 15, committed at 5dc698733 before the tool existed; the forecasts P1 to P10 are there).
//
//   node tools/ship/flyGatherFrame-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the constants and the options; the three loops (timeParts, timeFrameClean, timeReuse) against a fake handle whose clock moves by a known step in each call, so every part's median and every frame's sum are known by
// construction (and the number of clock reads, which tells the partitioned loop from the clean one); the forecasts of register 15 at and across each boundary and in each detail; the report's lines, whole; runFrame with the device-facing
// functions SCRIPTED (what the first sweep of stage 2d showed was missing there: 57 of 80 mutants of its run function were green because nothing read what the run does with what it is handed); the command, including where node-webgpu does
// not resolve; and, where a device exists, the registered experiment itself (size 256, pose P1, 1515 axes), whose forecasts are PRINTED with HELD, MISSED or NOT READ and never asserted: a forecast that is asserted cannot miss.
// (Section 7 runs the registered experiment at the registered 20 timed frames and 3 warm-ups, the command's own defaults, because a peer job runs a gate and not a command: what the rig's gate prints there is the read.)
// WHAT IT DOES NOT READ: how fast a frame is. The registered numbers are the rig's; on a software adapter P4 to P9 are NOT READ.
//
// DISCIPLINE: the tool and this gate are committed before the registered experiment is read (this gate is first run with `| grep -v '  ----  '`, so only its PASS and FAIL rows are seen). I DID see before that, said plainly: a compile-only
// smoke run of the tool at --size 64 --reps 2 --warmup 1 on SwiftShader, of which I printed only that FRAME_JSON parses, n = 1515, 4545 words written, the 3 spare words untouched and the five part names: no time was printed or read. The gate's first run (with the `----` lines filtered out) had 4 red rows of 72, all of them in the GATE's expectations and none in the tool: three expected the wrong read-back token from the fake (`r(3+5i)` where the fake returns `r(4+5i)`), and one compared the clean loop's frame to the partitioned loop's dispatch median, two different loops, which is not an invariant (the within-loop half is kept; no number was printed). Fixed before the commit, 72 of 72.
//
// SABOTAGE LOG (the tool tools/ship/flyGatherFrame.mjs, mutants of its own text, the gate run on each until its first red row, the file restored and its md5 checked after each; the list was a scratch file and is not committed; the counts, the survivors and what was done about each are here and in the register section 15.2):
//   FIRST SWEEP, against the gate as committed at 4eabc6e65 (72 rows): 283 mutants, 265 red, 18 green. The 18, and what I did, none of them moved a registered threshold:
//     C25 (unpackWords without the Float32Array cast), P28, F17 and R14 (the default unpack of each loop the raw gatherer): nothing saw which unpack ran. Rows added: a word of 0.1 comes back as its float32 value, and an iterator spy on the words
//       read back counts one walk per frame in each loop (section 1 and the end of section 2); in section 5 the run's own default is counted too (13 walks).
//     U19 (the upload not awaited; U18, the build not awaited, was red only on the real device): the scripted build and upload now yield before they act, so a call that is not awaited acts late, in the log and on the clock.
//     U43 (the partitioned and the clean frame swapped): the two loops came out the same on a clock that never moved. The scripted clock now moves by 0.0625 at every read, so the loops (8.0625 and 7.8125) and the parts differ.
//     U26 (the count n lost to the loops) and U27's neighbours: the real pack and unpack hid them. The run's kit now takes `pack` and `unpack` (a change to the TOOL after the first sweep, made so that this could be seen), and a scripted run
//       reads the cube and n they are handed in all three loops.
//     U35 (the count window one word too long), U38 (the spare-word length unchecked): cases added for the FIRST spare word touched, the LAST touched, and a read-back too short to hold them.
//     U64 (the device handed in is changed by the run): a row that none of its fields is changed.   U29 was an IDENTITY mutant ({...o, reps: o.reps} is o); it was replaced by a real one (one rep short), red.
//     D6 (the `native adapter` line never printed): the real run asserts the line.   D20 (the --out file written before the report is printed): a failed --out write (the path is a directory) must leave the report and FRAME_JSON on the screen.
//     Q1, Z1, Q4 (a number of exactly 10 printed with two decimals; a number that is not finite printed as a question mark): exact-10 and NaN and Infinity cases in the details and the report.
//     Q43 (P6 strict, `>` for `>=`): P6's exact edge (0.3625 against 0.0625, a difference of exactly 0.3 in a double) is held and the double below missed.
//     Q33 (P4 strict, `<` for `<=`): EQUIVALENT for these constants and not killed. At both edges of P4 the distance |f - 10.2| steps over 2.04 without ever equalling it (12.239999999999998 is inside, the next double up outside; 8.16 inside, the next
//       double down outside), so no input separates `<` from `<=`. The last-digit edge rows of section 3 pin the edges as far as a double can.
//   FINAL SWEEP, the whole list again (283 + 6 new mutants of the kit's pack and unpack, U29 replaced = 289) against the final gate (80 rows): 288 red, 1 green (Q33, equivalent as above). The tool file was restored to md5 77fd12c3c7b9e1301a2503f87ea9244a each time.
//   AGAIN after section 7 was changed from 10 timed frames and 2 warm-ups to the registered 20 and 3 (a peer job runs a gate, so the gate's section 7 has to BE the registered experiment): the same 289 against the gate as committed: 288 red, 1 green (Q33). Same md5, restored each time.
// FOUND BY THE GATE'S OWN FIRST DRAFT OF A ROW, NOT CHANGED: the command cannot be given `--warmup 0` (the shared parser refuses a number of zero: `--warmup needs a positive number`), though the loops allow a warm-up of 0.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { parseArgs } from "./cliArgs.mjs";
import { exitCleanly, LIVENESS_SENTINEL } from "./headlessGpu.mjs";
import * as G from "../../brain/flyGatherWgsl.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyGatherFrame.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, tLast = T_START, finished = false;
// A gate that ends without reaching its summary must not read as a pass: the summary is the last thing printed, and an exit before it is a red row of its own.
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// The tool is imported AFTER the guard above is in place (a static import is evaluated first).
const X = await import("./flyGatherFrame.mjs");
const B = await import("./flyGatherBench.mjs");
const TP = await import("../../brain/flyGatherTwoPass.mjs");
// v4947 -- gateReport (the merge's ship verdict, step 4b, named every fly gate as arguing in numbers and emitting nothing): each section's wall
// seconds and the check counts are written to gate-reports/ when SWEK_GATE_REPORT=1. The measurement tables themselves are read into
// brain/FLY_ENGINE_VIEW_WIP.md, section by section, and stay terminal-only here.
const REPORT = gateReport("tools/ship/flyGatherFrame-selfcheck.mjs"), secRows = []; let secName = "(setup)";
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); secRows.push([secName, Math.round(t - tLast) / 1000]); secName = s; tLast = t; };
const say = (s) => console.log("  ----  " + s);
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const holds = (f) => { try { return !!f(); } catch (e) { console.log(`    (the row threw: ${e && e.message})`); return false; } };
const rejectsWith = async (f, re) => { try { await f(); return false; } catch (e) { return re.test(String((e && e.message) || e)); } };
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "flyGatherFrame-"));
process.on("exit", () => fs.rmSync(tmp, { recursive: true, force: true }));
const run = (args, env = null) => spawnSync(process.execPath, [CMD, ...args], { cwd: ENG, encoding: "utf8", timeout: 580000, ...(env ? { env: { ...process.env, ...env } } : {}) });
const clone = (r) => JSON.parse(JSON.stringify(r));
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b), same = (a, b) => a.length === b.length && Array.from(a).every((v, k) => Object.is(v, b[k]));
const near = (a, b, tol) => Math.abs(a - b) <= tol;

// ============================================================================================================================================
sec("1. THE CONSTANTS AND THE OPTIONS");
{
    ok("the defaults are 256, 20 and 3, frozen", Object.isFrozen(X.FRAME_DEFAULTS) && eq(X.FRAME_DEFAULTS, { size: 256, reps: 20, warmup: 3 }));
    ok("the five parts, in the order of a frame, frozen: pack, write, dispatch, read, unpack", Object.isFrozen(X.PARTS) && X.PARTS.join() === "pack,write,dispatch,read,unpack");
    ok("the thresholds of register 15 are in one frozen place, as registered", Object.isFrozen(X.FRAME_THRESHOLDS) && eq(X.FRAME_THRESHOLDS, { sumTol: 0.10, packMs: 4, unpackMs: 0.1, frameRefMs: 10.2, frameTol: 0.20, dispatchExtraMs: 0.3, writeMs: 1.5, reuseMs: 5, readMs: 3 }));
    ok("the options: --size, --reps, --warmup (numbers), --out (a path), --json; the defaults are not applied by the parser; the spec is frozen", Object.isFrozen(X.FRAME_SPEC) && holds(() => { const p = parseArgs(["--size", "64", "--reps", "3", "--warmup", "1", "--json", "--out", "x.json"], X.FRAME_SPEC); return p.errors.length === 0 && p.values["--size"] === 64 && p.values["--reps"] === 3 && p.values["--warmup"] === 1 && p.flags.has("--json") && p.values["--out"] === "x.json" && parseArgs([], X.FRAME_SPEC).values["--reps"] === undefined; }));
    ok("unpackWords is gatherDetail's triple of the words read as a Float32Array (a word of 0.1 comes back as its float32 value): values, pixel counts, weights and the 3 spare words", holds(() => { const raw = [0.1, 100, 7.5, 0.25, 90, 6, -999999, -999999, -999999], u = X.unpackWords(raw, 2); return u.values.length === 2 && u.values[0] === Math.fround(0.1) && u.values[0] !== 0.1 && u.values[1] === 0.25 && u.pixels[0] === 100 && u.pixels[1] === 90 && u.weight[0] === 7.5 && u.weight[1] === 6 && u.pad.length === 3 && u.pad.every((v) => v === -999999); }));
}

// ============================================================================================================================================
sec("2. THE THREE LOOPS, against a fake handle whose clock moves by a known step in each call");
// the steps are binary fractions, so every sum and median below is exact
const STEP = { pack: 1.5, write: 0.5, dispatch: 1.75, read: 5.5, unpack: 0.125 };
const mkLoop = (steps = STEP) => {
    const log = [], c = { t: 0, reads: 0 };
    const h = { now() { c.reads++; return c.t; }, writeLuma(d) { log.push("write:" + d.length); c.t += steps.write; }, async dispatch(m) { log.push("dispatch:" + m); c.t += steps.dispatch; }, async readOut() { log.push("read"); c.t += steps.read; return ["r" + log.length]; } };
    const pack = (cube) => { log.push("pack:" + cube.tag); c.t += steps.pack; return new Float32Array(4); }, unpack = (raw, nn) => { log.push("unpack:" + raw[0] + ":" + nn); c.t += steps.unpack; return null; };
    return { h, log, c, pack, unpack };
};
{
    const L = mkLoop(), cube = { tag: "C" };
    const r = await X.timeParts(L.h, { cube, n: 7, mode: "both-serial", reps: 3, warmup: 2, pack: L.pack, unpack: L.unpack });
    const frame = [];
    for (let i = 0; i < 5; i++) frame.push("pack:C", "write:4", "dispatch:both-serial", "read", "unpack:r" + (4 + 5 * i) + ":7");
    ok("timeParts: every frame, the warm-ups included, does pack, write, dispatch, read, unpack in that order, with the cube, the mode and the axes' count it was given (2 warm-ups and 3 timed: 5 frames)", eq(L.log, frame), L.log.slice(0, 5).join(","));
    ok("timeParts: each part's median is that part's own step (pack 1.5, write 0.5, dispatch 1.75, read 5.5, unpack 0.125), each over the 3 timed frames only (the warm-ups are not timed)", X.PARTS.every((k) => r[k].median === STEP[k] && r[k].min === STEP[k] && r[k].max === STEP[k] && r[k].n === 3), X.PARTS.map((k) => r[k].median).join(","));
    ok("timeParts: the frame is the five parts of each frame added (9.375), over the 3 timed frames", r.frame.n === 3 && r.frame.median === 9.375 && r.frame.min === 9.375 && r.frame.max === 9.375);
    ok("timeParts: the clock is read six times a frame (before the pack and after each of the five parts)", L.c.reads === 6 * 5);
    ok("timeParts: it returns the last read's words (the read of the fifth frame, the fake's 24th log entry)", eq(r.raw, ["r24"]), JSON.stringify(r.raw));
    // uneven times: the median, the min and the max of each part and of the frame
    const reads = [1, 5, 3], U = (() => { let i = 0; const L2 = mkLoop(); L2.h.readOut = async () => { L2.log.push("read"); L2.c.t += reads[i++ % 3]; return ["x"]; }; return L2; })();
    const ru = await X.timeParts(U.h, { cube, n: 1, reps: 3, warmup: 0, pack: U.pack, unpack: U.unpack });
    ok("timeParts: an uneven part (reads of 1, 5 and 3 ms) has median 3, min 1, max 5, and the frame (reads plus the other 3.875) median 6.875, min 4.875, max 8.875", ru.read.median === 3 && ru.read.min === 1 && ru.read.max === 5 && ru.frame.median === 6.875 && ru.frame.min === 4.875 && ru.frame.max === 8.875, `${ru.read.median} ${ru.frame.median}`);
    const D = mkLoop();
    await X.timeParts(D.h, { cube, n: 3, pack: D.pack, unpack: D.unpack });
    ok("timeParts: with no options it does the defaults, 3 warm-ups and 20 timed frames (23), in the mode both-parallel", D.log.filter((l) => l === "read").length === 23 && D.log.filter((l) => l === "dispatch:both-parallel").length === 23);
}
{
    const L = mkLoop(), cube = { tag: "C" };
    const r = await X.timeFrameClean(L.h, { cube, n: 7, mode: "both-serial", reps: 3, warmup: 2, pack: L.pack, unpack: L.unpack });
    ok("timeFrameClean: the same five calls in the same order every frame (5 frames), the same cube, mode and count", L.log.length === 25 && eq(L.log.slice(0, 5), ["pack:C", "write:4", "dispatch:both-serial", "read", "unpack:r4:7"]));
    ok("timeFrameClean: the clock is read TWICE a frame, at its start and its end (so no read lands between the parts), and a frame is 9.375 over the 3 timed frames", L.c.reads === 2 * 5 && r.n === 3 && r.median === 9.375 && r.min === 9.375 && r.max === 9.375);
    const D = mkLoop();
    await X.timeFrameClean(D.h, { cube, n: 3, pack: D.pack, unpack: D.unpack });
    ok("timeFrameClean: with no options 23 frames in the mode both-parallel", D.log.filter((l) => l === "read").length === 23 && D.log.filter((l) => l === "dispatch:both-parallel").length === 23);
}
{
    const L = mkLoop();
    const r = await X.timeReuse(L.h, { n: 7, mode: "both-serial", reps: 3, warmup: 2, unpack: L.unpack });
    ok("timeReuse: a frame is dispatch, read, unpack and NOTHING ELSE -- no pack, no write (5 frames)", L.log.length === 15 && L.log.every((l, i) => l === ["dispatch:both-serial", "read", "unpack:r" + (3 * Math.floor(i / 3) + 2) + ":7"][i % 3]), L.log.slice(0, 6).join(","));
    ok("timeReuse: a frame is 1.75 + 5.5 + 0.125 = 7.375 over the 3 timed frames, the clock read twice a frame", r.n === 3 && r.median === 7.375 && L.c.reads === 10);
    const D = mkLoop();
    await X.timeReuse(D.h, { n: 3, unpack: D.unpack });
    ok("timeReuse: with no options 23 frames in the mode both-parallel", D.log.filter((l) => l === "read").length === 23 && D.log.filter((l) => l === "dispatch:both-parallel").length === 23);
}
{
    const refusals = [[{ reps: 0 }, /reps/], [{ reps: 1.5 }, /reps/], [{ warmup: -1 }, /warmup/], [{ warmup: 0.5 }, /warmup/], [{ mode: "tree" }, /mode/]];
    for (const [name, fn, extra] of [["timeParts", X.timeParts, {}], ["timeFrameClean", X.timeFrameClean, {}], ["timeReuse", X.timeReuse, {}]]) {
        ok(`${name}: refuses 0 or 1.5 reps, a negative or fractional warm-up and a mode it does not know, naming the function and the option, BEFORE it calls anything`, await (async () => { let allOk = true; for (const [o, re] of refusals) { const L = mkLoop(); allOk = allOk && await rejectsWith(() => fn(L.h, { cube: { tag: "C" }, n: 1, pack: L.pack, unpack: L.unpack, ...extra, ...o }), new RegExp("^" + name + ": .*" + re.source.replace(/\//g, ""))) && L.log.length === 0; } return allOk; })());
    }
    ok("no warm-up and one rep are allowed in each loop", await (async () => { const a = mkLoop(), b = mkLoop(), c = mkLoop(); const x = await X.timeParts(a.h, { cube: { tag: "C" }, n: 1, reps: 1, warmup: 0, pack: a.pack, unpack: a.unpack }), y = await X.timeFrameClean(b.h, { cube: { tag: "C" }, n: 1, reps: 1, warmup: 0, pack: b.pack, unpack: b.unpack }), z = await X.timeReuse(c.h, { n: 1, reps: 1, warmup: 0, unpack: c.unpack }); return x.frame.n === 1 && y.n === 1 && z.n === 1 && a.log.length === 5 && b.log.length === 5 && c.log.length === 3; })());
    ok("the real pack is flyGatherWgsl.packLuma and the real unpack is unpackWords in each of the loops (the defaults): the words read back are walked once per frame by Float32Array.from, in each loop", await (async () => { const cube = B.noiseCube(8), seen = []; let iter = 0; const words = Array.from({ length: 12 }, (_, k) => k / 10); words[Symbol.iterator] = function* () { iter++; yield* Array.prototype[Symbol.iterator].call(this); };
        const h = { now: () => 0, writeLuma(d) { seen.push(d); }, async dispatch() {}, async readOut() { return words; } };
        await X.timeParts(h, { cube, n: 3, reps: 1, warmup: 0 }); const i1 = iter; await X.timeFrameClean(h, { cube, n: 3, reps: 1, warmup: 0 }); const i2 = iter; await X.timeReuse(h, { n: 3, reps: 1, warmup: 0 }); const i3 = iter;
        return seen.length === 2 && same(seen[0], G.packLuma(cube)) && same(seen[1], G.packLuma(cube)) && seen[0].length === 384 && i1 === 1 && i2 === 2 && i3 === 3; })());
}

// ============================================================================================================================================
sec("3. THE FORECASTS, at and across each registered boundary");
const sm = (m) => ({ n: 20, median: m, min: m * 0.5, max: m * 2 });
const base = (soft) => ({ skipped: false, adapter: { name: soft ? "swiftshader / fake" : "nvidia / fake", vendor: "v", architecture: "a" }, software: soft, size: 256, reps: 20, warmup: 3, n: 1515, settings: { width: 1024, height: 512, ss: 2 },
    parts: { pack: sm(1.5), write: sm(0.5), dispatch: sm(1.75), read: sm(5.5), unpack: sm(0.02) }, framePartitioned: sm(9.5), frame: sm(10), reuse: sm(4), alone: sm(0.5), buildMs: 100.5, uploadMs: 70.25, wrote: 4545, padUntouched: true });
const row = (r, id) => X.forecastRows(r).find((x) => x.id === id), verdict = (r, id) => row(r, id).held;
const mv = (soft, f) => { const r = base(soft); f(r); return r; };
{
    const hw = base(false), sw = base(true);
    ok("hardware: P1 to P9 are all graded (true or false), 9 rows in the registered order", X.forecastRows(hw).map((x) => x.id).join() === "P1,P2,P3,P4,P5,P6,P7,P8,P9" && X.forecastRows(hw).every((x) => typeof x.held === "boolean"));
    ok("software: P1 to P3 are graded and P4 to P9 are NOT READ (null) with the reason in the detail, as registered; a hardware adapter's rows do not say so", X.forecastRows(sw).filter((x) => /^P[123]$/.test(x.id)).every((x) => typeof x.held === "boolean") && X.forecastRows(sw).filter((x) => !/^P[123]$/.test(x.id)).every((x) => x.held === null && x.detail === "NOT READ: this adapter is software") && X.forecastRows(hw).every((x) => !/NOT READ/.test(x.detail)));
    ok("a base report holds every graded forecast (the boundary rows below move one number at a time)", X.forecastRows(hw).every((x) => x.held === true) && X.forecastRows(sw).filter((x) => x.held !== null).every((x) => x.held === true));
    const pp = (soft, pr, fr) => mv(soft, (r) => { r.parts = { pack: sm(pr[0]), write: sm(pr[1]), dispatch: sm(pr[2]), read: sm(pr[3]), unpack: sm(pr[4]) }; r.frame = sm(fr); });
    ok("P1: parts summing to 9 against a frame of 10 is held (exactly 10 percent), a frame of 10.01 missed, 8.2 held (0.8 of 0.82), 8.1 missed; the same on a software report", [false, true].every((s) => verdict(pp(s, [1.5, 0.5, 1.5, 5.5, 0], 10), "P1") === true && verdict(pp(s, [1.5, 0.5, 1.5, 5.5, 0], 10.01), "P1") === false && verdict(pp(s, [1.5, 0.5, 1.5, 5.5, 0], 8.2), "P1") === true && verdict(pp(s, [1.5, 0.5, 1.5, 5.5, 0], 8.1), "P1") === false));
    ok("P1: the sum is of ALL FIVE medians (a part left out of it is a miss: dropping the 5.5 of the read, the sum is 3.5 against 10)", verdict(pp(false, [1.5, 0.5, 1.5, 0, 0], 10), "P1") === false && verdict(pp(false, [0, 0.5, 1.5, 5.5, 0], 10), "P1") === false && verdict(pp(false, [1.5, 0, 1.5, 5.5, 0], 10), "P1") === false && verdict(pp(false, [1.5, 0.5, 0, 5.5, 0], 10), "P1") === false);
    ok("P2: the pack at 4 ms is held, 4.01 missed, on any device", [false, true].every((s) => verdict(mv(s, (r) => { r.parts.pack = sm(4); }), "P2") === true && verdict(mv(s, (r) => { r.parts.pack = sm(4.01); }), "P2") === false));
    ok("P3: the unpack at 0.1 ms is held, 0.11 missed, on any device", [false, true].every((s) => verdict(mv(s, (r) => { r.parts.unpack = sm(0.1); }), "P3") === true && verdict(mv(s, (r) => { r.parts.unpack = sm(0.11); }), "P3") === false));
    ok("P4: the clean frame at 12.2 and at 8.2 ms is held, 12.3 and 8.1 missed (within 20 percent of 10.2)", verdict(mv(false, (r) => { r.frame = sm(12.2); }), "P4") === true && verdict(mv(false, (r) => { r.frame = sm(12.3); }), "P4") === false && verdict(mv(false, (r) => { r.frame = sm(8.2); }), "P4") === true && verdict(mv(false, (r) => { r.frame = sm(8.1); }), "P4") === false);
    const up = (x) => { const b = new Float64Array([x]), u = new BigUint64Array(b.buffer); u[0] += 1n; return b[0]; }, dn = (x) => { const b = new Float64Array([x]), u = new BigUint64Array(b.buffer); u[0] -= 1n; return b[0]; };
    { const th = X.FRAME_THRESHOLDS, d = th.frameTol * th.frameRefMs, hi = th.frameRefMs + d, lo = th.frameRefMs - d, at = (v) => verdict(mv(false, (r) => { r.frame = sm(v); }), "P4");
        ok("P4 at its edges, to the last digit of a double: the double at 10.2 + 2.04 is held and the next one up missed, the double at 10.2 - 2.04 is held and the next one down missed (a distance of exactly 2.04 is reached by no double at either edge, so `<` and `<=` cannot differ there)", at(hi) === true && at(up(hi)) === false && at(lo) === true && at(dn(lo)) === false && Math.abs(hi - th.frameRefMs) < d && Math.abs(up(hi) - th.frameRefMs) > d && Math.abs(lo - th.frameRefMs) < d && Math.abs(dn(lo) - th.frameRefMs) > d, `${hi} ${lo}`); }
    ok("P4 grades the CLEAN frame, not the partitioned one", verdict(mv(false, (r) => { r.framePartitioned = sm(20); }), "P4") === true && verdict(mv(false, (r) => { r.frame = sm(20); }), "P4") === false);
    const big = (k, v) => mv(false, (r) => { r.parts[k] = sm(v); });
    ok("P5: the read is the largest only if STRICTLY larger than each of the other four: equal to the dispatch, the pack, the write or the unpack is a miss, and so is any of them larger", verdict(base(false), "P5") === true && verdict(big("dispatch", 5.5), "P5") === false && verdict(big("pack", 5.5), "P5") === false && verdict(big("write", 5.5), "P5") === false && verdict(big("unpack", 5.5), "P5") === false && verdict(big("pack", 6), "P5") === false && verdict(big("dispatch", 6), "P5") === false && verdict(big("write", 6), "P5") === false && verdict(big("unpack", 6), "P5") === false && verdict(big("pack", 5.49), "P5") === true);
    ok("P6: a dispatch after a write that exceeds the dispatch alone by 0.5 ms is held, by 0.25 missed, by 0.31 held; a dispatch alone LONGER than the dispatch after the write is a miss", verdict(mv(false, (r) => { r.parts.dispatch = sm(1.75); r.alone = sm(1.25); }), "P6") === true && verdict(mv(false, (r) => { r.parts.dispatch = sm(1.5); r.alone = sm(1.25); }), "P6") === false && verdict(mv(false, (r) => { r.parts.dispatch = sm(1.56); r.alone = sm(1.25); }), "P6") === true && verdict(mv(false, (r) => { r.parts.dispatch = sm(1); r.alone = sm(2); }), "P6") === false);
    { const th = X.FRAME_THRESHOLDS, a = 0.0625, d = a + th.dispatchExtraMs, at = (v) => verdict(mv(false, (r) => { r.parts.dispatch = sm(v); r.alone = sm(a); }), "P6");
        ok("P6 at its edge: a dispatch whose difference from the dispatch alone is exactly 0.3 in a double (0.3625 against 0.0625) is held, and the double below it is missed", d - a === th.dispatchExtraMs && at(d) === true && at(dn(d)) === false, `${d} - ${a} = ${d - a}`); }
    ok("P7: the write call at 1.5 ms is held, 1.51 missed", verdict(mv(false, (r) => { r.parts.write = sm(1.5); }), "P7") === true && verdict(mv(false, (r) => { r.parts.write = sm(1.51); }), "P7") === false);
    ok("P8: the REUSE frame at 5 ms is held, 5.01 missed", verdict(mv(false, (r) => { r.reuse = sm(5); }), "P8") === true && verdict(mv(false, (r) => { r.reuse = sm(5.01); }), "P8") === false);
    ok("P9: the read at 3 ms is held, 2.99 missed", verdict(mv(false, (r) => { r.parts.read = sm(3); }), "P9") === true && verdict(mv(false, (r) => { r.parts.read = sm(2.99); }), "P9") === false);
    // the details, from numbers that differ from one another
    const rd = (soft) => { const r = base(soft); r.parts = { pack: sm(1.25), write: sm(0.75), dispatch: sm(2.5), read: sm(5.25), unpack: sm(0.03) }; r.frame = sm(10.5); r.reuse = sm(7.5); r.alone = sm(1.5); return r; };
    const dh = rd(false), D = (id) => row(dh, id).detail;
    ok("every forecast's detail carries its own numbers: P1 the sum, the frame and their ratio; P2 the pack; P3 the unpack; P4 the frame; P5 all five parts in order; P6 the dispatch, the dispatch alone and their difference; P7 the write; P8 the reuse frame; P9 the read", D("P1") === "the sum 9.78 ms against the frame's 10.5, ratio 0.931" && D("P2") === "1.25 ms" && D("P3") === "0.03 ms" && D("P4") === "10.5 ms" && D("P5") === "pack 1.25, write 0.75, dispatch 2.50, read 5.25, unpack 0.03" && D("P6") === "2.50 ms against 1.50 alone, a difference of 1.00" && D("P7") === "0.75 ms" && D("P8") === "7.50 ms" && D("P9") === "5.25 ms", ["P1", "P5", "P6"].map(D).join(" | "));
    ok("forecast details print a number that is not finite as it is (NaN, Infinity), 10 exactly as 10.0 and 9.994 as 9.99", (() => { const r = base(false); r.parts.pack = sm(NaN); r.parts.write = sm(Infinity); r.reuse = sm(10); r.parts.read = sm(9.994); const D = (id) => row(r, id).detail; return D("P2") === "NaN ms" && D("P7") === "Infinity ms" && D("P8") === "10.0 ms" && D("P9") === "9.99 ms"; })());
    ok("the forecast texts carry the registered thresholds (10 percent, 4 ms, 0.1 ms, 20 percent of 10.2, 0.3 ms, 1.5 ms, 5 ms, 3 ms)", /within 10 percent of the clean/.test(row(dh, "P1").text) && /<= 4 ms/.test(row(dh, "P2").text) && /<= 0.1 ms/.test(row(dh, "P3").text) && /within 20 percent of register 14.3's 10.2 ms/.test(row(dh, "P4").text) && /at least 0.3 ms/.test(row(dh, "P6").text) && /<= 1.5 ms/.test(row(dh, "P7").text) && /<= 5 ms/.test(row(dh, "P8").text) && />= 3 ms/.test(row(dh, "P9").text));
}

// ============================================================================================================================================
sec("4. THE REPORT'S LINES, whole");
{
    const mk = (soft) => { const r = base(soft); r.parts = { pack: { n: 20, median: 1.25, min: 1.125, max: 3.5 }, write: { n: 20, median: 0.75, min: 0.5, max: 1.5 }, dispatch: { n: 20, median: 2.5, min: 2.25, max: 4 }, read: { n: 20, median: 5.25, min: 5, max: 12.5 }, unpack: { n: 20, median: 0.03, min: 0.02, max: 0.5 } };
        r.framePartitioned = { n: 20, median: 9.8, min: 9, max: 20 }; r.frame = { n: 20, median: 10.5, min: 9.5, max: 21 }; r.reuse = { n: 20, median: 7.5, min: 7, max: 9 }; r.alone = { n: 20, median: 1.5, min: 1.25, max: 2 }; r.buildMs = 100.5; r.uploadMs = 70.25; r.wrote = 4544; r.padUntouched = false; return r; };
    const rh = mk(false), rs = mk(true), L = X.formatReport(rh), Ls = X.formatReport(rs), has = (lines, s) => lines.includes(s);
    ok("formatReport: every line is a `----` line; the adapter is named (hardware, or SOFTWARE), with the cube, the pose, the axes, the kernel, the panorama's size, the sub-samples and the repetition counts", L.every((l) => l.startsWith("  ----  ")) && has(L, "  ----  adapter: nvidia / fake (hardware); cube 256 x 256 x 6, pose P1, 1515 axes, parallel two-pass, panorama 1024 x 512, 2 x 2 sub-samples, 3 warm-up and 20 timed frames in each loop") && has(Ls, "  ----  adapter: swiftshader / fake (SOFTWARE); cube 256 x 256 x 6, pose P1, 1515 axes, parallel two-pass, panorama 1024 x 512, 2 x 2 sub-samples, 3 warm-up and 20 timed frames in each loop"), L[0]);
    ok("formatReport: each of the five parts has its own line with its own name and its own median, min and max, in the order of a frame", has(L, "  ----  (a) PACK   G.packLuma(cube): median 1.25 (min 1.13, max 3.50) ms") && has(L, "  ----  (b) WRITE  h.writeLuma(data), the call: median 0.75 (min 0.50, max 1.50) ms") && has(L, "  ----  (c) DISPATCH both passes, one submit, after a write: median 2.50 (min 2.25, max 4.00) ms") && has(L, "  ----  (d) READ   h.readOut(): median 5.25 (min 5.00, max 12.5) ms") && has(L, "  ----  (e) UNPACK Float32Array.from and unpackGather: median 0.03 (min 0.02, max 0.50) ms") && L.indexOf(L.find((l) => /\(a\) PACK/.test(l))) < L.indexOf(L.find((l) => /\(e\) UNPACK/.test(l))));
    ok("formatReport: the sum of the five medians (1.25 + 0.75 + 2.5 + 5.25 + 0.03 = 9.78), the partitioned frame, the clean frame, the REUSE frame and the dispatch alone, each its own number", has(L, "  ----  the sum of the five medians: 9.78 ms; the partitioned frame (the five parts of each frame summed): median 9.80 (min 9.00, max 20.0) ms") && has(L, "  ----  the clean frame (the clock read only at the start and the end): median 10.5 (min 9.50, max 21.0) ms") && has(L, "  ----  the REUSE frame (dispatch, read, unpack; no pack, no write): median 7.50 (min 7.00, max 9.00) ms") && has(L, "  ----  the dispatch alone (no write before it): median 1.50 (min 1.25, max 2.00) ms"));
    ok("formatReport: the build and the upload in that order, the words written of the 3 x axes, and whether the 3 spare words are untouched", has(L, "  ----  the build of the three pipelines 100.5 ms, the upload 70.3 ms; output words written 4544 of 4545 (the 3 spare words untouched: false)") && has(Ls, "  ----  the build of the three pipelines 100.5 ms, the upload 70.3 ms; output words written 4544 of 4545 (the 3 spare words untouched: false)") && has(X.formatReport(base(false)), "  ----  the build of the three pipelines 100.5 ms, the upload 70.3 ms; output words written 4545 of 4545 (the 3 spare words untouched: true)"));
    ok("formatReport: EVERY forecast line, whole: its id, HELD or MISSED or NOT READ, its text and its detail (hardware and software), 9 of them each", [[rh, L], [rs, Ls]].every(([r, lines]) => X.forecastRows(r).every((x) => has(lines, `  ----  FORECAST ${x.id}: ${x.held === null ? "NOT READ" : x.held ? "HELD" : "MISSED"} -- ${x.text}   ${x.detail}`))) && L.filter((l) => l.includes("FORECAST")).length === 9 && Ls.filter((l) => l.includes("FORECAST")).length === 9);
    ok("formatReport: a number that is not finite is printed as it is (Infinity, NaN); 10 or over has one decimal and under 10 has two", await (async () => { const r = clone(rh); r.buildMs = Infinity; r.parts.pack.median = NaN; r.alone.median = 9.994; r.reuse.median = 10.04; r.parts.write.median = 10; const t = X.formatReport(r).join("\n"); return /\(b\) WRITE .*: median 10\.0 \(/.test(t) && /the build of the three pipelines Infinity ms/.test(t) && /PACK .*: median NaN \(/.test(t) && /the dispatch alone .*median 9\.99 \(/.test(t) && /the REUSE frame .*median 10\.0 \(/.test(t); })());
    ok("formatReport: a miss reads MISSED and a hold HELD, from the verdict (a read at 6 ms against a pack at 7 ms: P5 MISSED)", await (async () => { const r = clone(rh); r.parts.pack.median = 7; r.parts.read.median = 6; const t = X.formatReport(r).join("\n"); return /FORECAST P5: MISSED -- /.test(t) && /FORECAST P2: MISSED -- /.test(t) && /FORECAST P3: HELD -- /.test(t); })());
}

// ============================================================================================================================================
sec("5. THE RUN, with the device-facing functions scripted");
{
    const nA = 70, CUBE8 = B.noiseCube(8), PX = V.makePose({ forward: [0.5, 0.2, -0.84], rollDeg: 25 }), UUx = { STORAGE: 1 }, MMx = { READ: 1 };
    const axesS = (() => { const a = new Float64Array(3 * nA); for (let k = 0; k < nA; k++) { a[3 * k] = 1; a[3 * k + 1] = 0.001 * k; } return a; })();
    const goodOut = () => Array.from({ length: 3 * nA + 3 }, (_, k) => (k < 3 * nA ? 0.25 + k / 1000 : LIVENESS_SENTINEL));
    // every read of the fake clock moves it on by TICK (a binary fraction), so a part holds the one read that opens it, a frame of the partitioned loop holds five reads and a frame of the clean one holds one:
    // the two loops, and the parts, come out as different numbers (ADDED AFTER THE FIRST SWEEP: with a clock that did not move, a swap of the two frames was a mutant nothing could see)
    const TICK = 0.0625;
    const mkKit = ({ out = goodOut(), withOpen = null, scripted = false } = {}) => {
        const rec = { log: [], tp: [], nc: [], alone: [], opened: [], made: {}, pk: [], up: [] };
        let t = 0;
        // build and upload yield before they act, so a call that is not awaited acts late, in the log and on the clock
        const h = { now() { const v = t; t += TICK; return v; }, async build() { await null; rec.log.push("build"); t += 100; }, async upload() { await null; rec.log.push("upload"); t += 7; }, resetOut() { rec.log.push("reset"); }, writeLuma(d) { rec.log.push("write:" + d.length); rec.lastWrite = d; t += 0.5; },
            async dispatch(m) { rec.log.push("dispatch:" + m); t += 1.75; }, async readOut() { rec.log.push("read"); t += 5.5; return out; }, destroy() { rec.log.push("destroy"); } };
        const PACKED = new Float32Array(384);
        const kit = { noiseCube: (size) => { rec.nc.push(size); return CUBE8; }, benchAxes: () => axesS, makeTwoPassHandle: (a) => { rec.tp.push(a); return h; },
            timeMode: async (hh, mode, o) => { rec.log.push("alone"); rec.alone.push({ h: hh, mode, o }); return (rec.made.alone = { n: 7, median: 0.375, min: 0, max: 99, tag: "alone" }); },
            openDevice: async (a) => { rec.opened.push(a); if (withOpen) return withOpen; throw new Error("openDevice must not be called when a device is handed in"); },
            ...(scripted ? { pack: (cb) => { rec.pk.push(cb); return PACKED; }, unpack: (raw, nn) => { rec.up.push([raw, nn]); return null; } } : {}) };
        return { kit, rec, h, PACKED };
    };
    const mkDev = (software, info = { vendor: "VEND", architecture: "ARCH" }) => { const rec = { destroyed: 0 }, dev = { destroy() { rec.destroyed++; } }; return { rec, dev, od: { skipped: false, adapter: info ? { info } : {}, dev, U: UUx, M: MMx, named: { name: "NAME", software } } }; };
    const F = 4, loop = (...xs) => Array.from({ length: F }, () => xs).flat();
    const WANT = ["build", "upload", "reset", ...loop("write:384", "dispatch:both-parallel", "read"), ...loop("write:384", "dispatch:both-parallel", "read"), ...loop("dispatch:both-parallel", "read"), "alone", "read", "destroy"];
    // the words read back are walked by Float32Array.from once per frame in each of the three loops and once more by the final Array.from (ADDED AFTER THE FIRST SWEEP: the default unpack of the run was unseen)
    const spyOut = goodOut(); let iterN = 0; spyOut[Symbol.iterator] = function* () { iterN++; yield* Array.prototype[Symbol.iterator].call(this); };
    const dvA = mkDev(false), snapA = { ...dvA.od }, KA = mkKit({ out: spyOut }), rA = await X.runFrame({ size: 12, reps: 3, warmup: 1, device: dvA.od, kit: KA.kit }), kr = KA.rec;
    ok("runFrame (scripted): the handle's calls come in this order and no other -- build, upload, one reset, the 4 partitioned frames (pack's 384 words written, dispatch, read), the 4 clean ones, the 4 reuse ones (no write), the dispatch alone, one more read for the count of words written, and the handle destroyed", eq(kr.log, WANT), kr.log.slice(0, 6).join(","));
    ok("runFrame (scripted): it asks for a cube of the size it was given, makes the handle with the device, the cube, the fly's pose P1, the 70 axes and the default settings, and the pack is that cube's own luminance (the last write is flyGatherWgsl.packLuma of it)", eq(kr.nc, [12]) && kr.tp.length === 1 && kr.tp[0].dev === dvA.dev && kr.tp[0].U === UUx && kr.tp[0].M === MMx && kr.tp[0].cube === CUBE8 && eq(kr.tp[0].P, PX) && kr.tp[0].axes === axesS && eq(kr.tp[0].settings, TP.twoPassSettings({})) && same(kr.lastWrite, G.packLuma(CUBE8)));
    ok("runFrame (scripted): the real unpack is the default of the run: the 70 x 3 + 3 words read back are walked by Float32Array.from in each of the 12 frames of the three loops and by one Array.from after them (13 walks)", iterN === 3 * F + 1, `${iterN} walks`);
    ok("runFrame (scripted): the dispatch alone is timed by the two-pass tool's timeMode on the same handle, in the mode both-parallel, with the warm-up and reps given, and is the field it returned", kr.alone.length === 1 && kr.alone[0].h === KA.h && kr.alone[0].mode === "both-parallel" && eq(kr.alone[0].o, { warmup: 1, reps: 3 }) && rA.alone === kr.made.alone);
    ok("runFrame (scripted): each part is its call's step plus the one clock read (0.0625) that opens it -- pack 0.0625 and unpack 0.0625 (they move no clock of their own), write 0.5625, dispatch 1.8125, read 5.5625 -- each over the 3 timed frames", rA.parts.pack.median === 0.0625 && rA.parts.write.median === 0.5625 && rA.parts.dispatch.median === 1.8125 && rA.parts.read.median === 5.5625 && rA.parts.unpack.median === 0.0625 && PARTS_N(rA.parts) === 3, JSON.stringify(Object.fromEntries(Object.entries(rA.parts).map(([k, v]) => [k, v.median]))));
    ok("runFrame (scripted): the partitioned frame is 8.0625 ms (the steps 7.75 and five clock reads), the clean frame 7.8125 (the steps and the one read that opens it) and the REUSE frame 7.3125 (1.75 + 5.5 and one read), each over the 3 timed frames, and each in its own field", rA.framePartitioned.median === 8.0625 && rA.framePartitioned.n === 3 && rA.frame.median === 7.8125 && rA.frame.n === 3 && rA.reuse.median === 7.3125 && rA.reuse.n === 3, `${rA.framePartitioned.median} ${rA.frame.median} ${rA.reuse.median}`);
    ok("runFrame (scripted): the report carries its own inputs: not skipped, the adapter's name, vendor and architecture, software false, size 12, reps 3, warm-up 1, n 70, the settings, 100.0625 ms for the build and 7.0625 for the upload (each read around ITS call, awaited), 210 words written and the spare words untouched", rA.skipped === false && eq(rA.adapter, { name: "NAME", vendor: "VEND", architecture: "ARCH" }) && rA.software === false && rA.size === 12 && rA.reps === 3 && rA.warmup === 1 && rA.n === nA && eq(rA.settings, TP.twoPassSettings({})) && rA.buildMs === 100.0625 && rA.uploadMs === 7.0625 && rA.wrote === 3 * nA && rA.padUntouched === true, JSON.stringify([rA.buildMs, rA.uploadMs, rA.wrote]));
    ok("runFrame (scripted): the parts are the report's `parts` and nothing else is in it (no read-back words, no function), and the report is JSON-clean", eq(Object.keys(rA.parts), ["pack", "write", "dispatch", "read", "unpack"]) && !("raw" in rA) && !("raw" in rA.parts) && eq(JSON.parse(JSON.stringify(rA)), rA));
    ok("runFrame (scripted): the device handed in is NOT destroyed, is left as it was handed in (not one of its fields is changed), and openDevice is not called when a device is handed in", dvA.rec.destroyed === 0 && kr.opened.length === 0 && Object.keys(dvA.od).length === Object.keys(snapA).length && Object.keys(snapA).every((k) => dvA.od[k] === snapA[k]));
    // the cube and the count that the pack and the unpack are handed (ADDED AFTER THE FIRST SWEEP: with the real ones, a lost n or a lost cube was seen by nothing)
    const KP = mkKit({ scripted: true }), rP = await X.runFrame({ size: 12, reps: 3, warmup: 1, device: mkDev(false).od, kit: KP.kit });
    ok("runFrame (scripted pack and unpack): the pack is called once per frame of the partitioned and the clean loop (8) with the cube it made, the write gets what the pack returned, and the unpack once per frame of all three loops (12) with the words read back and the 70 axes", KP.rec.pk.length === 2 * F && KP.rec.pk.every((c) => c === CUBE8) && KP.rec.lastWrite === KP.PACKED && KP.rec.up.length === 3 * F && KP.rec.up.every(([raw, nn]) => Array.isArray(raw) && raw.length === 3 * nA + 3 && nn === nA) && rP.n === nA);
    // a word that is still the sentinel and the FIRST spare word touched; the LAST spare word touched; a read-back too short to hold the spare words
    const outA = goodOut(); outA[4] = LIVENESS_SENTINEL; outA[3 * nA] = 0.5;
    const rB = await X.runFrame({ size: 12, reps: 3, warmup: 1, device: mkDev(false).od, kit: mkKit({ out: outA }).kit });
    ok("runFrame (scripted): a word of the 3 x 70 that is still the sentinel is not counted as written (209 of 210) and the FIRST spare word touched is reported (padUntouched false, and that word is not one of the words written)", rB.wrote === 3 * nA - 1 && rB.padUntouched === false);
    const outB = goodOut(); outB[3 * nA + 2] = 0.5;
    const rC = await X.runFrame({ size: 12, reps: 3, warmup: 1, device: mkDev(false).od, kit: mkKit({ out: outB }).kit });
    ok("runFrame (scripted): the LAST spare word touched is reported too (padUntouched false), with all 210 words written", rC.wrote === 3 * nA && rC.padUntouched === false);
    const rS = await X.runFrame({ size: 12, reps: 3, warmup: 1, device: mkDev(false).od, kit: mkKit({ out: goodOut().slice(0, 3 * nA + 1) }).kit });
    ok("runFrame (scripted): a read-back too short to hold the 3 spare words (3 x 70 + 1 words) is not reported as untouched (padUntouched false)", rS.wrote === 3 * nA && rS.padUntouched === false);
    // a device from openDevice
    const dvD = mkDev(true, null), RF = () => null, SAY = () => {}, KD = mkKit({ withOpen: dvD.od }), rD = await X.runFrame({ size: 12, reps: 3, warmup: 1, requireFn: RF, say: SAY, kit: KD.kit });
    ok("runFrame (scripted): with no device handed in it opens one with the caller's requireFn and say (the very functions), reports software true and a vendor and architecture of null when the adapter has none, and destroys the device it opened, once", KD.rec.opened.length === 1 && KD.rec.opened[0].requireFn === RF && KD.rec.opened[0].say === SAY && rD.software === true && eq(rD.adapter, { name: "NAME", vendor: null, architecture: null }) && dvD.rec.destroyed === 1);
    // the defaults
    const KE = mkKit(), rE = await X.runFrame({ device: mkDev(false).od, kit: KE.kit });
    ok("runFrame (scripted): with no options it asks for the defaults -- a cube of 256, 3 warm-ups and 20 reps in every loop (23 frames each) and in the dispatch alone -- and reports them", eq(KE.rec.nc, [256]) && eq(KE.rec.alone[0].o, { warmup: 3, reps: 20 }) && rE.size === 256 && rE.reps === 20 && rE.warmup === 3 && KE.rec.log.filter((l) => l.startsWith("dispatch:")).length === 23 * 3 && rE.parts.read.n === 20 && rE.frame.n === 20 && rE.reuse.n === 20);
    // skipped
    const KF = mkKit(), skipD = { skipped: true, reason: "nope" }, rF = await X.runFrame({ device: skipD, kit: KF.kit });
    const KG = mkKit({ withOpen: { skipped: true, reason: "nope too" } }), rG = await X.runFrame({ kit: KG.kit });
    ok("runFrame (scripted): a device that is skipped, handed in or opened, comes back as it is -- skipped, with its reason -- and nothing is built, timed or counted", rF === skipD && rF.skipped === true && rF.reason === "nope" && rG.skipped === true && rG.reason === "nope too" && KF.rec.log.length === 0 && KG.rec.log.length === 0 && KF.rec.nc.length === 0 && KG.rec.nc.length === 0);
    // an exception inside the run: the handle is not left, and an opened device is destroyed
    const dvH = mkDev(false), KH = mkKit({ withOpen: dvH.od }); KH.kit.timeMode = async () => { throw new Error("scripted failure"); };
    ok("runFrame (scripted): an exception in the run reaches the caller, and the device the run opened is destroyed all the same", await rejectsWith(() => X.runFrame({ size: 12, reps: 3, warmup: 1, kit: KH.kit }), /scripted failure/) && dvH.rec.destroyed === 1);
}
function PARTS_N(parts) { return Object.values(parts).every((v) => v.n === 3) ? 3 : -1; }

// ============================================================================================================================================
sec("6. THE COMMAND");
let device = null, deviceWhy = "";
{
    const r1 = run(["--rep", "3"]), r2 = run(["--reps", "0"]), r3 = run(["--size", "abc"]), r4 = run(["--bogus"]);
    ok("the command refuses a misspelt option before it runs anything: exit 2, the nearest option named on stderr, no FRAME_JSON on stdout, the command named", r1.status === 2 && /did you mean --reps/.test(r1.stderr) && /flyGatherFrame/.test(r1.stderr) && !/FRAME_JSON/.test(r1.stdout), `exit ${r1.status}: ${r1.stderr.trim().slice(0, 120)}`);
    ok("the command refuses --reps 0, --size abc and an unknown option: exit 2 each, naming the command", r2.status === 2 && r3.status === 2 && r4.status === 2 && /flyGatherFrame/.test(r4.stderr), `exits ${r2.status} ${r3.status} ${r4.status}`);
    const rn = spawnSync(process.execPath, [CMD, "--size", "8"], { cwd: ENG, encoding: "utf8", timeout: 120000, env: { ...process.env, SWEK_WEBGPU: path.join(tmp, "no-such-webgpu-package") } });
    ok("where node-webgpu does not resolve (SWEK_WEBGPU names a directory with no package) the command exits 3, says so on STDERR as `[flyGatherFrame] no node-webgpu device here: <the reason>`, and prints no report and no FRAME_JSON on stdout", rn.status === 3 && /^\[flyGatherFrame\] no node-webgpu device here: .*SWEK_WEBGPU/m.test(rn.stderr) && !/FRAME_JSON/.test(rn.stdout) && !/FORECAST/.test(rn.stdout) && !/FRAME_JSON|FORECAST/.test(rn.stderr), `exit ${rn.status}: ${rn.stderr.trim().slice(0, 140)}`);
    const OD = await B.openDevice({});
    if (OD.skipped) { deviceWhy = OD.reason; say("no node-webgpu device on this machine (" + OD.reason + "): the command's real run, section 7 are skipped; every other section ran"); }
    else {
        device = OD;
        const out = path.join(tmp, "frame.json"), r = run(["--size", "64", "--reps", "2", "--warmup", "1", "--out", out]);
        const jl = (r.stdout.match(/^FRAME_JSON (.*)$/m) || [])[1];
        let j = null; try { j = JSON.parse(jl); } catch { /* the row below fails */ }
        ok("the command on this device at --size 64 --reps 2 --warmup 1: exit 0, one FRAME_JSON line that parses, names the adapter and 1515 axes, carries the options it was given, writes every output word, and the forecast lines are printed", r.status === 0 && j && j.n === 1515 && typeof j.adapter.name === "string" && j.size === 64 && j.reps === 2 && j.warmup === 1 && j.wrote === 4545 && j.padUntouched === true && (r.stdout.match(/^FRAME_JSON /gm) || []).length === 1 && /FORECAST P1: /.test(r.stdout) && /FORECAST P9: /.test(r.stdout) && /^  ----  native adapter: /m.test(r.stdout) && /\(a\) PACK/.test(r.stdout) && /\(e\) UNPACK/.test(r.stdout), `exit ${r.status}, adapter ${j && j.adapter.name}`);
        ok("the command wrote --out as the same report, parseable, pretty-printed, ending in exactly one newline", holds(() => { const raw = fs.readFileSync(out, "utf8"), f = JSON.parse(raw); return f.n === 1515 && f.adapter.name === j.adapter.name && /\n /.test(raw) && raw.endsWith("}\n") && !raw.endsWith("}\n\n"); }));
        const rj = run(["--size", "64", "--reps", "2", "--warmup", "1", "--json"]);
        ok("--json prints the FRAME_JSON line and no report lines (no `----` line, no forecast)", rj.status === 0 && /^FRAME_JSON /m.test(rj.stdout) && !/  ----  /.test(rj.stdout) && !/FORECAST/.test(rj.stdout));
        const rw = run(["--size", "32", "--reps", "1", "--warmup", "1", "--out", tmp]);
        ok("a failed --out write (the path is a directory) comes AFTER the numbers are on the screen: exit non-zero, the report and the FRAME_JSON line already printed, and the failure named on stderr (an expensive run is not lost to a bad path)", rw.status !== 0 && /^FRAME_JSON /m.test(rw.stdout) && /FORECAST P1: /.test(rw.stdout) && rw.stderr.includes(path.basename(tmp)), `exit ${rw.status}: ${rw.stderr.trim().split("\n")[0].slice(0, 100)}`);
    }
}

// ============================================================================================================================================
sec("7. THE DEVICE: the registered experiment (size 256, pose P1, 1515 axes), printed");
if (!device) say("skipped: no device (" + deviceWhy + ")");
else try {
    const r = await X.runFrame({ size: 256, reps: X.FRAME_DEFAULTS.reps, warmup: X.FRAME_DEFAULTS.warmup, device });
    ok("the run ran on a device and named it; the software flag is the adapter name's own", r.skipped === false && typeof r.adapter.name === "string" && r.adapter.name.length > 0 && r.software === /swiftshader|llvmpipe|software|lavapipe|warp|basic render/i.test(r.adapter.name), `${r.adapter.name}, software ${r.software}`);
    const all = [...X.PARTS.map((k) => r.parts[k]), r.framePartitioned, r.frame, r.reuse, r.alone];
    ok("every time is finite and positive or zero (the pack and the unpack may round to nothing), min <= median <= max, with n = the registered 20 each", all.every((s) => Number.isFinite(s.median) && s.median >= 0 && s.min >= 0 && s.min <= s.median && s.median <= s.max && s.n === X.FRAME_DEFAULTS.reps) && r.frame.median > 0 && r.reuse.median > 0 && r.alone.median > 0 && r.parts.dispatch.median > 0 && r.parts.read.median > 0, all.map((s) => s.median.toFixed(3)).join(","));
    ok("the partitioned frame (the five parts of each frame added) is at least each part's median (every part is a difference of a monotone clock, so none is negative, and a sum of non-negative parts is at least each of them in every frame)", X.PARTS.every((k) => r.framePartitioned.median >= r.parts[k].median));
    ok("the dispatches ran: every one of the 3 x 1515 output words is not the sentinel, and the 3 spare words are untouched", r.wrote === 3 * r.n && r.padUntouched === true && r.n === 1515, `${r.wrote} of ${3 * r.n}`);
    ok("the report is JSON-clean: no function, no typed array", eq(JSON.parse(JSON.stringify(r)), r));
    say("the registered experiment, with the registered 20 timed frames and 3 warm-ups in each loop (the command's defaults; this section is what a peer's gate request reads), and the forecasts of section 15 of brain/FLY_ENGINE_VIEW_WIP.md:");
    for (const l of X.formatReport(r)) console.log(l);
    ok("the registered forecasts that this device can grade were all graded and printed (a verdict is not asserted: a missed forecast is printed)", X.forecastRows(r).every((x) => (r.software && !/^P[123]$/.test(x.id)) ? x.held === null : typeof x.held === "boolean"));
} catch (e) { ok("the device section ran to its end without an exception", false, String((e && e.stack) || e).split("\n").slice(0, 4).join(" | ")); }

// ============================================================================================================================================
sec("8. THE GATE'S OWN COST");
{
    const secs = (performance.now() - T_START) / 1000;
    say(`forecast P10: ${secs <= 60 ? "HELD" : "MISSED"} -- this gate ran in ${secs.toFixed(1)} s against the registered 60 s (the section 8 line is the last the gate prints before its verdict)`);
    ok("P10 is printed above and the gate's clock is a number (a verdict is not asserted: a missed cost forecast is printed, as in the sibling gates)", Number.isFinite(secs) && secs > 0);
}
// ADDED BEFORE THE BRANCH SHIPS (graveyard: a command nothing imports is an analysis record when it holds its registration), 2026-12-14.
{ const R = X.REGISTRATION, note = fs.readFileSync(path.join(ENG, R.note), "utf8"), head = note.search(new RegExp("^## " + R.section + "\\. ", "m")), nextAt = head < 0 ? -1 : note.slice(head + 4).search(/^## /m), body = head < 0 ? "" : note.slice(head, nextAt < 0 ? note.length : head + 4 + nextAt);
  ok("REGISTRATION names the register this command runs -- section " + R.section + " of " + R.note + ", committed at " + R.registeredAt + " -- the section exists, every one of its " + R.forecasts.length + " forecast ids appears in it, the command's own header names the same section and commit, and it is frozen",
     Object.isFrozen(R) && Object.isFrozen(R.forecasts) && head >= 0 && R.forecasts.length > 0 && R.forecasts.every((id) => new RegExp("\\b" + id + "\\b").test(body)) && /^[0-9a-f]{9}$/.test(R.registeredAt) && fs.readFileSync(path.join(ENG, "tools/ship/flyGatherFrame.mjs"), "utf8").split("\n")[0].includes("section " + R.section), R.forecasts.filter((id) => !new RegExp("\\b" + id + "\\b").test(body)).join(" ") || "all present"); }
finished = true;
secRows.push([secName, Math.round(performance.now() - tLast) / 1000]);
REPORT.table("wall seconds per section", ["section", "seconds"], secRows).table("checks", ["checks", "count"], [["passed", n - fails], ["failed", fails]])
    .note("SwiftShader in this harness unless the run says otherwise; the measured tables are read into brain/FLY_ENGINE_VIEW_WIP.md").write();
console.log(`\n${n - fails}/${n} checks pass`);
if (fails) { console.log(`${fails} FAILED`); exitCleanly(1); } else exitCleanly(0);
