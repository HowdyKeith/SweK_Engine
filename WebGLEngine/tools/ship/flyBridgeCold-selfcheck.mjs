// WebGLEngine/tools/ship/flyBridgeCold-selfcheck.mjs -- THE GATE OF brain/flyBridgeCold.mjs (the conditions a fresh node process is started under, the fingerprint test, the rows H1 to H7 and the words) and tools/ship/flyBridgeCold.mjs
// (the command that starts the processes and the busy siblings). Registered first: brain/FLY_ENGINE_VIEW_WIP.md section 53, committed at c547c7020 before either file existed.
//
// Run: node tools/ship/flyBridgeCold-selfcheck.mjs        (exit 0 all rows pass, 1 a row failed)
//
// WHAT IT READS: the files this round stands on and does not edit (by md5: the spread module and command, the bridge copies, the chain); the registration (section 53's conditions, rows, probabilities, words); the conditions and their argv;
// the fingerprint test at its edge (3.0 reproduces, 2.99 does not); every forecast row H1 to H7 on planted records at its edges, with its inclusive and exclusive sides; the words; the report; and the command (the key path read once, each condition's
// children one after another with the same input, the busy siblings started before the first child and stopped after the last, also when a child fails or the spawn throws, every exit, --eyemap refused by name, the hidden child option
// and its record carrying the flags it was started with) through scripted children and siblings. The real processes and the registered measurement are tools/ship/flyBridgeColdRun-selfcheck.mjs's. NOTHING HERE ASSERTS ON TIME.
//
// DISCIPLINE: the code and this gate are committed before the registered experiment is read. The command was run once, on 8 frames and two conditions, to see that it starts (a try-out, said in the commit that holds this file); no number of it is a reading.
// SABOTAGES (67 in the first sweep, then 10 more after the kill was made verified, each run against this gate, restored md5-identical after each, logged here after they were run; the module is M, the command C, the pinned files and the register P):
//   M T01-T03 the registered processes 4, frames 61, passes 3; T04-T07 a condition's flags wrong (C1 --no-opt, C3 singular, C4 two siblings, C0b flagged); T08-T16 each bound moved (F 3.1, tuned lo 0.85, tuned hi 1.3, delta 0.6, jitless 2.5, 1.2, load 0.3, controls 1.4,
//   300 s); T17-T18 the inclusive edge made strict (ge, le); T19 an even median taken as the upper middle; T20 tuned over delta; T21 F read on the delta ratio; T22 H1 on some process; T23 H4 without all four tried; T24 H5 always read; T25 H5 on some reproducer;
//   T26 H6 one-sided; T27 H7 one-sided; T28-T30 H2 ignoring the flags, the siblings, or counting any as alive; T31 H3 ratio inverted; T32 H8 graded off the rig; T33 H8 100 s looser; T34 words ignoring H2; T35 words counting a control; T36 words saying three conditions;
//   T37 argv with the flags after the script; T38 child from 0; T39 siblingsFor one short; T40 the registration commit moved: ALL RED, each by the row that guards it.
//   C U01 --eyemap not refused; U02 zero processes; U03 one frame; U04 siblings never stopped; U05 siblings counted before the child; U06 a failed child does not stop the run; U07-U08 shortened ignoring processes or conditions; U09 a failed run exiting 1;
//   U10 --json printing the report; U11 the child reporting no flags; U12 the child as index 0; U13 the byte count unchecked; U14 --out ignored; U15 an unwritable --out exiting 0; U16 siblings that do not spin; U17 liveness always true;
//   U19 liveness ignoring the zombie state; U20 the linux zombie check dropped; U21-U24 passes, child, frames and processes one past their top: ALL RED. P V01-V02 a pinned file touched (the spread module, the argument parser); W01-W02 the register's H4 forecast
//   31, a typo in the reproduced words: ALL RED.
//   WHAT THE FIRST SWEEP FOUND, mended with rows, and re-swept: T23 (0 red: no row gave H4 a record with only three of C1 to C4 tried and F in one of them), T35 (0 red: F was planted in C0b only; now in C0 as well), U02 (0 red: the argument parser refuses
//   --processes 0 before readOptions sees it, so the command line could not reach readOptions' own bounds; readOptions is now called by itself on every edge, which also covers U21-U24), U13 (red only by an uncaught exception that ended the gate: the child call is
//   now wrapped, so the row goes red by name), U16 (red only by the source-regex row: a sibling that exits at once was still counted alive on linux because a zombie answers a kill of 0 while the event loop is blocked, which is exactly how a child runs;
//   the command now reads the state letter in /proc and the new row kills a sibling while the loop is blocked, and U16, U19 and U20 go red by that row). The first sweep also skipped V01, V02 and W01 (their anchors were not unique); fixed.
//   U17 (liveness always true) is red ONLY by the source row on linux: there the /proc read answers false for a reaped process anyway, so the kill of 0 is not tested by behaviour on this box, and it was not run on win32.
//   U03 and U05 went red by rows other than the ones I had named in advance (the readOptions rows; the sibling-died-during-a-child row): red by name all the same. Those two names in the plan were my guess, not a wrong forecast of a gate result.
//   This gate has NOT been run on win32; the kill-by-pid row uses SIGKILL, which Node maps to a termination there.
//   2026-12-19, THE KILL MADE VERIFIED (boundaryLint-selfcheck read the command's stop() as KILL_NOT_VERIFIED, 101 sites against a baseline of 100): stop() now waits up to KILL_WAIT_MS for every sibling to be gone and returns how many are
//   still running; runCold turns a count above zero into a FAILURE that names the count and the condition and stops the run before the next condition is measured beside them. Ten more sabotages on that, run as W01-W10 in my scratch log and named K01-K10 here
//   (the W01-W02 above are the register's rows): K01 stop() not waiting for the effect, K02 not killing, K03 running() counting every sibling, K04 runCold ignoring what stop() returns, K05 not marking the run failed, K06 the failure naming no condition,
//   K07 the wait set to zero, K08 a stop that returns nothing read as a failure, K09 the failure not stopping the run: ALL RED, each by a row that guards it (K01-K03 and K07 by the real-siblings row, K04-K06 and K09 by the "still running after the kill are
//   a FAILURE" row, K08 by the order row). K10 (the failure message REPLACING an earlier reason instead of being appended) went 0 RED in the first run of the ten: no row gave a failed child and left-over siblings together. A row now does (the scripted
//   child fails and the scripted stop returns 2; the reason must carry both), K10 went red by it, and every md5 was identical after each. The sabotage was named by me with the wrong row name in my script ("a failing child"), which printed NOT RED on the
//   run that was in fact red by the new row; corrected in the script and re-run.
"use strict";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { performance } from "node:perf_hooks";
import { fileURLToPath, pathToFileURL } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import { until } from "./askPage.mjs";

const T_START = performance.now();
const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, "..", ".."), CMD = path.join(HERE, "flyBridgeCold.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
// BEFORE the command is imported: it must run only as the entry point (a command that ran on import would start real processes from inside this gate).
{
    const cmdText = fs.readFileSync(CMD, "utf8");
    if (!/\nconst isMain = process\.argv\[1\] && import\.meta\.url === pathToFileURL\(process\.argv\[1\]\)\.href;\nif \(isMain\) exitCleanly\(await main\(process\.argv\.slice\(2\), \{ out: \(l\) => console\.log\(l\), err: \(l\) => console\.error\(l\) \}\)\);/.test(cmdText)) {
        finished = true; console.log("  FAIL  the command runs only as the entry point: `const isMain = ...` and `if (isMain) exitCleanly(await main(process.argv.slice(2), { out, err }))` are what the command ends with"); process.exit(1);
    }
}
const X = await import("./flyBridgeCold.mjs");
const BC = await import("../../brain/flyBridgeCold.mjs");
const BS = await import("../../brain/flyBridgeSpread.mjs");

const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const md5 = (p) => crypto.createHash("md5").update(fs.readFileSync(path.join(ENG, p))).digest("hex");
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const throws = (fn) => { try { fn(); return ""; } catch (e) { return String((e && e.message) || e); } };
const IDS = ["C0", "C1", "C2", "C3", "C4", "C0b"];
/** A planted measureProcess record: the three medians, the flags it ran under, the siblings. */
const proc = (ref, tuned, delta, execArgv = [], started = 0, alive = 0, i = 0) => ({ index: i, order: ["reference", "tuned", "delta"], calibration: { before: 40, after: 40, mean: 40, sink: 0 },
    kinds: { reference: { median: ref, p90: ref, n: 1, passMedians: [ref] }, tuned: { median: tuned, p90: tuned, n: 1, passMedians: [tuned] }, delta: { median: delta, p90: delta, n: 1, passMedians: [delta] } },
    ratios: { tunedOverRef: tuned / ref, deltaOverRef: delta / ref }, frames: 60, passes: 2, execArgv, siblingsStarted: started, siblingsAlive: alive });
/** A group of three processes with tuned over reference `t` (the middle one; the others 1 % either side), reference `ref`, delta over reference `d`. */
const grp = (id, ref, t, d = 0.3, { started = 0, alive = started, flags, spread = 0.01 } = {}) => ({ id, processes: [-spread, 0, spread].map((e, i) => proc(ref, ref * t * (1 + e), ref * d, flags || BC.conditionOf(id).flags, started, alive, i)) });
/** The normal record: no condition reproduces F. */
const normal = () => ({ groups: [grp("C0", 1.0, 1.0), grp("C1", 6.0, 1.0), grp("C2", 4.0, 1.0), grp("C3", 1.1, 1.0), grp("C4", 1.4, 1.0, 0.3, { started: 4 }), grp("C0b", 1.05, 1.0)] });
const withGroup = (r, g) => ({ groups: r.groups.map((x) => (x.id === g.id ? g : x)) });
const row = (r, id) => BC.coldRows(r).find((x) => x.id === id);

sec("1. THE FILES THIS ROUND STANDS ON ARE NOT EDITED (md5), AND THE REGISTRATION IS WHAT SECTION 53 SAYS");
{
    const PIN = { "brain/flyBridgeSpread.mjs": "fb7267d7048d229d56030b18202e54fa", "tools/ship/flyBridgeSpread.mjs": "40401fa7ecfc6f8bc8c447b75e1193b6", "brain/flyBridgeFast.mjs": "b8122f857bc2f30ad111b60d03cd91fa", "brain/flyChain.mjs": "d4c304c40edf2cd084f3efb74967bf89", "tools/ship/cliArgs.mjs": "0c3a01aa267d2116615aa0fe8d89afdc" };
    const off = Object.entries(PIN).filter(([p, h]) => md5(p) !== h).map(([p]) => p);
    ok("!! the spread module and command, the bridge copies, the chain and the argument parser are the files this round stands on (it edits none of them)", off.length === 0, off.length ? "CHANGED: " + off.join(", ") : "5 files, md5-identical");
    const wip = fs.readFileSync(path.join(ENG, "brain", "FLY_ENGINE_VIEW_WIP.md"), "utf8"), s53 = (wip.split(/^## 53\. /m)[1] || "").replace(/\s+/g, " ");
    ok("section 53 of the register holds the rows H1 to H8, their forecasts (70, 95, 85, 30, 50, 60, 60, 50), the conditions and the two words",
        ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8"].every((id) => new RegExp("\\| " + id + " \\|").test(s53)) && [70, 95, 85, 30, 50, 60, 60, 50].every((p, i) => new RegExp("\\| H" + (i + 1) + " \\|[^|]*\\| " + p + " \\|").test(s53)) &&
        /C0\*\* none \(the control\); \*\*C1\*\* `--jitless`[^;]*; \*\*C2\*\* `--no-opt`[^;]*; \*\*C3\*\* `--single-threaded`[^;]*; \*\*C4\*\* busy siblings/.test(s53) && /\*\*C0 again at the end\*\* \(C0b\)/.test(s53) && /60 frames and 2 passes a process/.test(s53) &&
        s53.includes("THE FIRST RIG RUN'S SLOW BRIDGE COPIES CAN BE REPRODUCED IN A FRESH NODE PROCESS BY:") && s53.includes("(THIS SHOWS A MECHANISM THAT FITS, NOT THAT IT WAS THE CAUSE)") && s53.includes("THE FIRST RIG RUN'S SLOW BRIDGE COPIES WERE NOT REPRODUCED BY ANY OF THE FOUR CONDITIONS TRIED"));
    const t = BC.COLD_THRESHOLDS, r = BC.COLD_REGISTERED;
    ok("!! the bounds are the register's: F at 3.0, control tuned 0.8 to 1.25, control delta 0.5, jitless 3 x, 1.3 x, load within 25 percent, controls within 1.3 x, 240 s", t.fingerprint === 3.0 && t.controlTunedLo === 0.8 && t.controlTunedHi === 1.25 && t.controlDeltaMax === 0.5 && t.jitlessRefOver === 3.0 &&
        t.refOverControl === 1.3 && t.loadWithin === 0.25 && t.controlsWithin === 1.3 && t.gateSeconds === 240 && Object.isFrozen(t), JSON.stringify(t));
    ok("the experiment is 3 fresh processes a condition, 60 frames, 2 passes", r.processes === 3 && r.frames === 60 && r.passes === 2 && Object.isFrozen(r) && X.FLIGHT_FRAMES === BS.SPREAD_REGISTERED.frames);
    ok("the registration names section 53, its commit and H1 to H8; the command carries the same one", BC.REGISTRATION.section === 53 && BC.REGISTRATION.registeredAt === "c547c7020" && eq(BC.REGISTRATION.forecasts, ["H1", "H2", "H3", "H4", "H5", "H6", "H7", "H8"]) && X.REGISTRATION === BC.REGISTRATION);
}

sec("2. THE CONDITIONS, THEIR FLAGS AND THEIR ARGV");
{
    ok("!! six conditions in order: the control, --jitless, --no-opt, --single-threaded, busy siblings (one a core), the control again; each frozen", eq(BC.CONDITIONS.map((c) => c.id), IDS) && eq(BC.CONDITIONS.map((c) => c.flags), [[], ["--jitless"], ["--no-opt"], ["--single-threaded"], [], []]) &&
        eq(BC.CONDITIONS.map((c) => c.siblings), [0, 0, 0, 0, "cores", 0]) && Object.isFrozen(BC.CONDITIONS) && BC.CONDITIONS.every((c) => Object.isFrozen(c) && Object.isFrozen(c.flags)));
    ok("conditionOf finds each id and nothing else", IDS.every((id) => BC.conditionOf(id).id === id) && BC.conditionOf("C9") === null && BC.conditionOf("") === null && BC.conditionOf(undefined) === null);
    const c4 = BC.conditionOf("C4"), c0 = BC.conditionOf("C0");
    ok("!! siblingsFor: C4 starts as many as there are cores, every other condition none; a bad core count or no condition is refused", BC.siblingsFor(c4, 4) === 4 && BC.siblingsFor(c4, 1) === 1 && BC.siblingsFor(c4, 16) === 16 && BC.siblingsFor(c0, 4) === 0 && BC.siblingsFor(BC.conditionOf("C2"), 8) === 0 &&
        /cores/.test(throws(() => BC.siblingsFor(c4, 0))) && /cores/.test(throws(() => BC.siblingsFor(c4, 2.5))) && /cores/.test(throws(() => BC.siblingsFor(c4))) && /a condition/.test(throws(() => BC.siblingsFor(null, 4))));
    ok("!! argvFor: the condition's flags, then the script, then --child from 1, --frames and --passes (flags FIRST: after the script they would be the script's own arguments)", eq(BC.argvFor(BC.conditionOf("C1"), "/x/cmd.mjs", 0, 60, 2), ["--jitless", "/x/cmd.mjs", "--child", "1", "--frames", "60", "--passes", "2"]) &&
        eq(BC.argvFor(c0, "/x/cmd.mjs", 2, 8, 1), ["/x/cmd.mjs", "--child", "3", "--frames", "8", "--passes", "1"]) && eq(BC.argvFor(BC.conditionOf("C3"), "s", 1, 5, 3).slice(0, 2), ["--single-threaded", "s"]) &&
        /whole number/.test(throws(() => BC.argvFor(c0, "s", -1, 8, 1))) && /whole number/.test(throws(() => BC.argvFor(c0, "s", 0.5, 8, 1))) && /a condition/.test(throws(() => BC.argvFor(null, "s", 0, 8, 1))));
}

sec("3. THE FINGERPRINT, AND F AT ITS EDGE");
{
    const fp = BC.fingerprint([proc(1, 4, 0.5), proc(2, 6, 0.8), proc(1.5, 4.5, 0.6)]);
    ok("!! fingerprint: the medians of the reference, of tuned over reference and of delta over reference over the processes, and each process's own ratios", fp.n === 3 && eq(fp.ref, [1, 2, 1.5]) && fp.refMedian === 1.5 && eq(fp.tunedOverRef, [4, 3, 3]) && fp.tunedOverRefMedian === 3 && fp.deltaOverRef.every((x, i) => Math.abs(x - [0.5, 0.4, 0.4][i]) < 1e-12) && Math.abs(fp.deltaOverRefMedian - 0.4) < 1e-12);
    ok("a median over an even count is the mean of the middle two; records without the three copies are left out; nothing gives n 0 and NaN medians", BC.fingerprint([proc(1, 2, 0.1), proc(1, 4, 0.1)]).tunedOverRefMedian === 3 && BC.fingerprint([proc(1, 2, 0.1), { kinds: {} }, null]).n === 1 && BC.fingerprint([]).n === 0 && Number.isNaN(BC.fingerprint([]).tunedOverRefMedian) && BC.fingerprint(undefined).n === 0);
    const at = (t) => BC.reproducesF(BC.fingerprint([proc(1, t, 0.1), proc(1, t, 0.1), proc(1, t, 0.1)]));
    ok("!! F is reproduced from 3.0 (inclusive) and not at 2.99; the first run's 4.16 reproduces it, the normal 1.05 does not", at(3.0) === true && at(2.99) === false && at(4.16) === true && at(1.05) === false && at(3.0000000001) === true && BC.reproducesF(BC.fingerprint([])) === false);
    ok("it is the MEDIAN over the processes: one process at 10 x does not reproduce it, two at 3.5 x do", BC.reproducesF(BC.fingerprint([proc(1, 1, 0.1), proc(1, 1, 0.1), proc(1, 10, 0.1)])) === false && BC.reproducesF(BC.fingerprint([proc(1, 1, 0.1), proc(1, 3.5, 0.1), proc(1, 3.5, 0.1)])) === true);
}

sec("4. THE ROWS H1 TO H7 ON PLANTED RECORDS, AT THEIR EDGES");
{
    const N = normal(), R = BC.coldRows(N), held = (id) => R.find((x) => x.id === id).held;
    ok("!! the normal record reads H1 H2 H3 HELD, H4 MISSED, H5 NOT READ, H6 H7 HELD, in the rows' order", eq(R.map((x) => x.id), ["H1", "H2", "H3", "H4", "H5", "H6", "H7"]) && eq(R.map((x) => x.held), [true, true, true, false, null, true, true]), JSON.stringify(R.map((x) => x.held)));
    const t = (id, v) => withGroup(N, grp(id, 1.0, v));
    ok("!! H1 edges: control tuned over reference 0.8 and 1.25 HELD, 0.79 and 1.26 MISSED; delta over reference 0.5 HELD, 0.51 MISSED; one bad process of three is enough to miss it",
        [0.8, 1.25].every((v) => row(withGroup(N, grp("C0", 1.0, v, 0.3, { spread: 0 })), "H1").held === true) && [0.79, 1.26].every((v) => row(withGroup(N, { id: "C0", processes: [proc(1, v, 0.3), proc(1, 1, 0.3), proc(1, 1, 0.3)].map((p) => ({ ...p, execArgv: [] })) }), "H1").held === false) &&
        row(withGroup(N, grp("C0", 1.0, 1.0, 0.5, { spread: 0 })), "H1").held === true && row(withGroup(N, grp("C0", 1.0, 1.0, 0.51, { spread: 0 })), "H1").held === false && row({ groups: N.groups.filter((g) => g.id !== "C0") }, "H1").held === false);
    ok("!! H2: a child that ran under other flags than its condition's is a miss (the condition named in the detail), so is a C4 child with fewer siblings alive than started, or none started, and a record with no processes",
        row(withGroup(N, { id: "C2", processes: grp("C2", 4, 1).processes.map((p) => ({ ...p, execArgv: [] })) }), "H2").held === false && /C2/.test(row(withGroup(N, { id: "C2", processes: grp("C2", 4, 1).processes.map((p) => ({ ...p, execArgv: [] })) }), "H2").detail) &&
        row(withGroup(N, grp("C4", 1.4, 1.0, 0.3, { started: 4, alive: 3 })), "H2").held === false && row(withGroup(N, grp("C4", 1.4, 1.0, 0.3, { started: 0 })), "H2").held === false && row({ groups: [] }, "H2").held === false && row(undefined, "H2").held === false &&
        row(withGroup(N, grp("C1", 6, 1, 0.3, { flags: ["--jitless", "--no-opt"] })), "H2").held === false);
    ok("a record without C4 (a try-out of other conditions) is not a miss of H2 for want of siblings", row({ groups: N.groups.filter((g) => g.id !== "C4") }, "H2").held === true);
    ok("!! H3 edges: jitless reference 3 x C0's HELD, 2.99 x MISSED; needs both groups", row(withGroup(N, grp("C1", 3.0, 1.0)), "H3").held === true && row(withGroup(N, grp("C1", 2.99, 1.0)), "H3").held === false && row(withGroup(N, grp("C1", 100, 1.0)), "H3").held === true &&
        row({ groups: N.groups.filter((g) => g.id !== "C1") }, "H3").held === false && row({ groups: N.groups.filter((g) => g.id !== "C0") }, "H3").held === false);
    ok("!! H4 reads C1 to C4 and not the controls: F in C0 or C0b alone does not hold it; F in any one of C1 to C4 does; all four must have been tried", row(withGroup(N, grp("C0", 1.0, 5.0)), "H4").held === false && row(withGroup(N, grp("C0b", 1.0, 5.0)), "H4").held === false &&
        ["C1", "C2", "C3", "C4"].every((id) => row(withGroup(N, grp(id, 1.0, 4.16, 0.3, id === "C4" ? { started: 4 } : {})), "H4").held === true) && row({ groups: N.groups.filter((g) => g.id !== "C3") }, "H4").held === false &&
        row({ groups: withGroup(N, grp("C2", 1.0, 4.16)).groups.filter((g) => g.id !== "C3") }, "H4").held === false && row({ groups: withGroup(N, grp("C2", 1.0, 4.16)).groups.filter((g) => g.id !== "C4") }, "H4").held === false);
    const F2 = withGroup(N, grp("C2", 1.5, 4.16));
    ok("!! H5 is read only where H4 holds: NOT READ otherwise; where it does, each reproducing condition's reference at 1.3 x C0's HELD, 1.29 x MISSED, and ONE of two reproducers short is a miss",
        row(N, "H5").held === null && /NOT READ/.test(row(N, "H5").detail) && row(F2, "H5").held === true && row(withGroup(N, grp("C2", 1.3, 4.16)), "H5").held === true && row(withGroup(N, grp("C2", 1.29, 4.16)), "H5").held === false &&
        row(withGroup(F2, grp("C3", 1.1, 4.16)), "H5").held === false && row(withGroup(F2, grp("C3", 1.6, 4.16)), "H5").held === true);
    ok("!! H6 edges: C4's median tuned over reference within 25 percent of C0's, both sides: 1.25 x and 0.75 x HELD, 1.26 x and 0.74 x MISSED; needs both groups", [1.25, 0.75].every((v) => row(withGroup(N, grp("C4", 1.4, v, 0.3, { started: 4 })), "H6").held === true) && [1.26, 0.74].every((v) => row(withGroup(N, grp("C4", 1.4, v, 0.3, { started: 4 })), "H6").held === false) &&
        row({ groups: N.groups.filter((g) => g.id !== "C4") }, "H6").held === false);
    ok("!! H7 edges: C0b's reference within 1.3 x of C0's both sides: 1.3 x and 1/1.3 x HELD, 1.31 x and 0.76 x MISSED; needs both groups", [1.3, 1 / 1.3].every((v) => row(withGroup(N, grp("C0b", v, 1.0)), "H7").held === true) && [1.31, 0.76].every((v) => row(withGroup(N, grp("C0b", v, 1.0)), "H7").held === false) &&
        row({ groups: N.groups.filter((g) => g.id !== "C0b") }, "H7").held === false);
    ok("a partial group (a child that did not answer) is not read as a whole one: a group with 2 of its 3 processes still has its processes counted, and a record with an unusable process is a miss, not a throw", row(withGroup(N, { id: "C0", processes: [proc(1, 1, 0.3), { index: 1 }, proc(1, 1, 0.3)] }), "H1").held === false && (() => { try { BC.coldRows({ groups: [{ id: "C0", processes: [{}] }] }); return true; } catch (e) { return false; } })());
    const g = BC.gateRow(100, "win32"), g2 = BC.gateRow(240, "win32"), g3 = BC.gateRow(240.5, "win32"), g4 = BC.gateRow(10, "linux");
    ok("!! H8, the gate's clock: 240 s inclusive HELD on the rig, 240.5 s MISSED, never graded off the rig (NOT READ, the time printed)", g.held === true && g2.held === true && g3.held === false && g4.held === null && /NOT READ.*linux.*10\.0/.test(g4.detail) && g.id === "H8");
}

sec("5. THE WORDS");
{
    const N = normal(), words = (r) => BC.coldWords(BC.coldRows(r), r);
    ok("!! F reproduced by C2 alone: the words name C2's label and say the mechanism fits and not that it was the cause", words(withGroup(N, grp("C2", 1.5, 4.16))) === "THE FIRST RIG RUN'S SLOW BRIDGE COPIES CAN BE REPRODUCED IN A FRESH NODE PROCESS BY: --no-opt (no optimising compiler) (THIS SHOWS A MECHANISM THAT FITS, NOT THAT IT WAS THE CAUSE)");
    ok("two reproducers are both named, in the conditions' order", words(withGroup(withGroup(N, grp("C3", 1.5, 4.0)), grp("C1", 6, 3.5))) === "THE FIRST RIG RUN'S SLOW BRIDGE COPIES CAN BE REPRODUCED IN A FRESH NODE PROCESS BY: --jitless (no compiler at all); --single-threaded (no background compile or collection thread) (THIS SHOWS A MECHANISM THAT FITS, NOT THAT IT WAS THE CAUSE)");
    ok("!! none reproduced, every condition applied: the not-reproduced words, and the cause stays unknown", words(N) === "THE FIRST RIG RUN'S SLOW BRIDGE COPIES WERE NOT REPRODUCED BY ANY OF THE FOUR CONDITIONS TRIED");
    ok("!! H2 missed: NOT READ whatever the others say, even with F reproduced", words(withGroup(withGroup(N, grp("C2", 1.5, 4.16)), { id: "C3", processes: grp("C3", 1.1, 1).processes.map((p) => ({ ...p, execArgv: ["--no-opt"] })) })) === "NOT READ: THE CONDITIONS DID NOT APPLY (H2 MISSED), WHATEVER THE OTHER ROWS SAY" && words({ groups: [] }) === "NOT READ: THE CONDITIONS DID NOT APPLY (H2 MISSED), WHATEVER THE OTHER ROWS SAY");
    ok("F in a CONTROL (C0 or C0b) is not a reproduction by a condition: the not-reproduced words", words(withGroup(N, grp("C0b", 1.0, 5.0))) === "THE FIRST RIG RUN'S SLOW BRIDGE COPIES WERE NOT REPRODUCED BY ANY OF THE FOUR CONDITIONS TRIED" && words(withGroup(N, grp("C0", 1.0, 5.0))) === "THE FIRST RIG RUN'S SLOW BRIDGE COPIES WERE NOT REPRODUCED BY ANY OF THE FOUR CONDITIONS TRIED");
}

sec("6. THE REPORT");
{
    const L = BC.formatCold({ ...withGroup(normal(), grp("C2", 1.5, 4.16)), platform: "win32", nodeVersion: "v24.15.0", cores: 4, frames: 60, passes: 2 });
    ok("the report names the machine, the node, the cores, the size, every condition with its reference, its ratios and its siblings, the seven forecast rows and the words", L.length === 1 + 6 + 7 + 1 && /6 conditions of 3 fresh node processes each on win32, node v24\.15\.0, 4 cores; the smooth bridge over the loom's 60 frames, 2 passes/.test(L[0]) &&
        L.slice(1, 7).every((l, i) => l.includes(IDS[i]) && /tuned over reference/.test(l)) && /C4 busy siblings, one per core: .*busy siblings 4\/4, 4\/4, 4\/4/.test(L[5]) && L.filter((l) => /FORECAST H[1-7]:/.test(l)).length === 7 && /WORDS: THE FIRST RIG RUN'S SLOW BRIDGE COPIES CAN BE REPRODUCED/.test(L[14]) && L.every((l) => l.startsWith("  ----  ")));
    ok("each forecast line says HELD, MISSED or NOT READ, and H5 is NOT READ where H4 is missed", /FORECAST H5: NOT READ/.test(BC.formatCold({ ...normal(), platform: "linux", nodeVersion: "v22", cores: 4, frames: 60, passes: 2 }).join("\n")) && /FORECAST H4: HELD/.test(L.join("\n")) && /FORECAST H1: HELD/.test(L.join("\n")));
}

sec("7. THE COMMAND: THE OPTIONS, THE KEY PATH ONCE, EACH CONDITION'S CHILDREN WITH THE SAME INPUT, THE SIBLINGS, EVERY EXIT");
{
    const ro = (v, f) => X.readOptions(v, f);
    ok("!! readOptions: the registered defaults (3, 60, 2, all six conditions, no child); --conditions in the order given, distinct and known; refusals say what is wrong",
        eq(ro({}).opts, { processes: 3, frames: 60, passes: 2, conditions: IDS, child: null, json: false, out: null }) && eq(ro({ "--conditions": "C2, C0" }).opts.conditions, ["C2", "C0"]) && ro({ "--conditions": "C0,C9" }).ok === false && /not known: C9/.test(ro({ "--conditions": "C0,C9" }).message) &&
        ro({ "--conditions": "C0,C0" }).ok === false && ro({ "--conditions": "C0,,C1" }).ok === false && ro({ "--processes": 17 }).ok === false && ro({ "--frames": 158 }).ok === false && ro({ "--frames": 1 }).ok === false && ro({ "--passes": 10 }).ok === false && ro({ "--processes": 2.5 }).ok === false &&
        ro({ "--child": 3, "--frames": 8, "--passes": 1 }).opts.child === 2 && ro({ "--child": 17 }).ok === false && ro({ "--child": 1, "--processes": 2 }).ok === false && ro({ "--child": 1, "--conditions": "C0" }).ok === false && ro({ "--child": 1, "--out": "x" }).ok === false && ro({}, new Set(["--json"])).opts.json === true);
    // scripted kit
    const FR = 5, mkRec = (cond, i, o) => ({ ...proc(1, 1, 0.3, [...cond.flags], 0, 0, i), frames: o.frames, passes: o.passes });
    const kitOf = (over = {}) => {
        const log = [], inputs = [], allowances = [];
        const kit = {
            keyValues: (eye, rows) => rows.map((_, i) => Float64Array.from([i, i + 0.5, i + 1])), eye: () => ({ scripted: true }), cores: 3, platform: "testos", nodeVersion: "v0", childMs: 1234,
            startSiblings: (c) => { log.push("start" + c); return { alive: () => (over.dead ? c - over.dead : c), stop: () => { log.push("stop" + c); } }; },   // returns nothing, as a scripted stop does: the real one returns how many siblings were still running
            spawnChild: (cond, i, o) => { log.push(`${cond.id}.${i}`); inputs.push(o.input); allowances.push(o.childMs); if (over.spawn) return over.spawn(cond, i, o, log); return { status: 0, stdout: "noise\nCOLDCHILD_JSON " + JSON.stringify(mkRec(cond, i, o)) + "\n", stderr: "" }; },
            ...(over.kit || {}),
        };
        return { kit, log, inputs, allowances };
    };
    await (async () => {
        const A = kitOf(), r = await X.runCold({ processes: 2, frames: FR, passes: 1, conditions: IDS, kit: A.kit });
        ok("!! runCold: every condition in the order given, its children one after another (indices from 0), the siblings started before the first child of a condition and stopped after its last (C4's as many as the 3 cores, the others none)",
            eq(A.log, ["start0", "C0.0", "C0.1", "stop0", "start0", "C1.0", "C1.1", "stop0", "start0", "C2.0", "C2.1", "stop0", "start0", "C3.0", "C3.1", "stop0", "start3", "C4.0", "C4.1", "stop3", "start0", "C0b.0", "C0b.1", "stop0"]) && !r.failed && r.groups.length === 6 && eq(r.groups.map((g) => g.id), IDS), JSON.stringify(A.log));
        ok("every child got the SAME input: frames x cells float32 (5 frames of 3 values here), and the allowance the kit names", A.inputs.length === 12 && A.inputs.every((b) => Buffer.isBuffer(b) && b.equals(A.inputs[0])) && A.inputs[0].byteLength === FR * 3 * 4 && A.allowances.every((x) => x === 1234) && new Float32Array(A.inputs[0].buffer.slice(A.inputs[0].byteOffset, A.inputs[0].byteOffset + 24))[3] === 1);
        ok("!! each child's record is kept with the siblings started and still alive when it finished; the group names its flags and its siblings", r.groups[4].processes.every((p) => p.siblingsStarted === 3 && p.siblingsAlive === 3) && r.groups[0].processes.every((p) => p.siblingsStarted === 0 && p.siblingsAlive === 0) && eq(r.groups[1].flags, ["--jitless"]) && r.groups[4].siblings === 3 && eq(r.groups[2].processes[0].execArgv, ["--no-opt"]));
        ok("the record names the platform, the node, the cores, the frames and passes, and says it is not shortened only at the registered size (3, 60, 2, six conditions)", r.platform === "testos" && r.nodeVersion === "v0" && r.cores === 3 && r.frames === FR && r.passes === 1 && r.requested === 2 && r.shortened === true &&
            (await X.runCold({ processes: 3, frames: 60, passes: 2, kit: kitOf().kit })).shortened === false && (await X.runCold({ processes: 3, frames: 60, passes: 2, conditions: ["C0"], kit: kitOf().kit })).shortened === true && (await X.runCold({ processes: 2, frames: 60, passes: 2, kit: kitOf().kit })).shortened === true &&
            (await X.runCold({ processes: 3, frames: 59, passes: 2, kit: kitOf().kit })).shortened === true && (await X.runCold({ processes: 3, frames: 60, passes: 1, kit: kitOf().kit })).shortened === true);
        const Lk = kitOf(), startK = Lk.kit.startSiblings;
        Lk.kit.startSiblings = (c) => { const s = startK(c); return { ...s, stop: () => { s.stop(); return 2; } }; };
        const rl = await X.runCold({ processes: 1, frames: FR, passes: 1, conditions: ["C0", "C1"], kit: Lk.kit });
        ok("!! siblings still running after the kill are a FAILURE that names the count and the condition, and the run stops before the next condition is measured beside them", rl.failed === true && /C0: 2 busy sibling\(s\) still running 5 s after the kill/.test(rl.why || "") && rl.groups.length === 1 && !Lk.log.includes("C1.0"), String(rl.why).slice(0, 160));
        const Lk2 = kitOf({ spawn: () => ({ status: 1, stdout: "", stderr: "boom" }) }), startK2 = Lk2.kit.startSiblings;
        Lk2.kit.startSiblings = (c) => { const s = startK2(c); return { ...s, stop: () => { s.stop(); return 2; } }; };
        const rl2 = await X.runCold({ processes: 1, frames: FR, passes: 1, conditions: ["C0"], kit: Lk2.kit });
        ok("!! a failed child AND siblings left running are BOTH named in the failure (the second does not replace the first)", rl2.failed === true && /C0 process 0: exit 1/.test(rl2.why || "") && /C0: 2 busy sibling\(s\) still running/.test(rl2.why || ""), String(rl2.why).slice(0, 200));
        const D = kitOf({ dead: 1 }), rd = await X.runCold({ processes: 1, frames: FR, passes: 1, conditions: ["C4"], kit: D.kit });
        ok("!! a sibling that died during a child shows as started 3, alive 2 in that child's record", rd.groups[0].processes[0].siblingsStarted === 3 && rd.groups[0].processes[0].siblingsAlive === 2);
        const F1 = kitOf({ spawn: (c, i) => (c.id === "C2" && i === 1 ? { status: 1, stdout: "", stderr: "Warning: x\nboom happened\nsecond line\nthird" } : null) });
        F1.kit.spawnChild = ((orig) => (c, i, o) => { const r2 = orig(c, i, o); return r2; })(F1.kit.spawnChild);
        const rf = await X.runCold({ processes: 3, frames: FR, passes: 1, kit: { ...F1.kit, spawnChild: (c, i, o) => { F1.log.push(`${c.id}.${i}`); return c.id === "C2" && i === 1 ? { status: 1, stdout: "", stderr: "Warning: x\nboom happened\nsecond line\nthird" } : { status: 0, stdout: "COLDCHILD_JSON " + JSON.stringify(mkRec(c, i, o)) + "\n", stderr: "" }; } } });
        ok("!! a child that fails stops the run: failed, the condition and process named in why with the first two stderr lines that are not warnings, the conditions after it never started, its siblings stopped, the group so far kept",
            rf.failed === true && /^C2 process 1: exit 1, no COLDCHILD_JSON line -- boom happened \| second line$/.test(rf.why) && rf.groups.length === 3 && eq(rf.groups.map((g) => g.id), ["C0", "C1", "C2"]) && rf.groups[2].processes.length === 1 && !F1.log.includes("C3.0") && F1.log.filter((l) => l === "stop0").length === 3 && F1.log.filter((l) => l.startsWith("start")).length === 3);
        const T1 = kitOf(), siblingsLog = [];
        let thrown = ""; try { await X.runCold({ processes: 2, frames: FR, passes: 1, conditions: ["C4"], kit: { ...T1.kit, spawnChild: () => { throw new Error("spawn exploded"); }, startSiblings: (c) => { siblingsLog.push("start" + c); return { alive: () => c, stop: () => siblingsLog.push("stop" + c) }; } } }); } catch (e) { thrown = String(e.message); }
        ok("!! the busy siblings are stopped even if the spawn itself throws (a stray spinning process would starve the next gate)", thrown === "spawn exploded" && eq(siblingsLog, ["start3", "stop3"]));
        const kinds = [{ status: null, signal: "SIGTERM", stdout: "" }, { status: 0, stdout: "no line\n" }, { status: 0, stdout: "COLDCHILD_JSON {not json\n" }, null, { status: 2, stdout: "", error: new Error("ENOENT") }];
        const whys = []; for (const bad of kinds) { const x = await X.runCold({ processes: 1, frames: FR, passes: 1, conditions: ["C0"], kit: { ...kitOf().kit, spawnChild: () => bad } }); whys.push(x.why); }
        ok("each failure is told: no answer in the allowance (the signal), no COLDCHILD_JSON line, one that does not parse, no result, an error", /^C0 process 0: no answer in 1234 ms \(SIGTERM\)$/.test(whys[0]) && /no COLDCHILD_JSON line/.test(whys[1]) && /does not parse/.test(whys[2]) && /no result/.test(whys[3]) && /ENOENT/.test(whys[4]), JSON.stringify(whys));
        // main
        const run = async (argv, kit, extra = {}) => { const out = [], err = []; const code = await X.main(argv, { out: (l) => out.push(l), err: (l) => err.push(l), kit, ...extra }); return { code, out, err }; };
        const M = await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0,C2"], kitOf().kit);
        ok("!! main: exit 0 and the report, the shortened notice first, one COLD_JSON line that parses with its groups", M.code === 0 && /SHORTENED: 2 of 6 conditions, 1 processes each, 5 frames, 1 passes/.test(M.out[0]) && M.out.filter((l) => l.startsWith("COLD_JSON ")).length === 1 && JSON.parse(M.out.find((l) => l.startsWith("COLD_JSON ")).slice(10)).groups.length === 2 && M.err.length === 0);
        const J = await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0", "--json"], kitOf().kit);
        ok("--json prints the JSON line and no report", J.code === 0 && J.out.length === 1 && J.out[0].startsWith("COLD_JSON "));
        const Z = await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0"], kitOf({ spawn: () => ({ status: 7, stdout: "" }) }).kit);
        ok("!! a failed child exits 3 with the reason on stderr and in the report (STOPPED), the conditions that did answer still printed", Z.code === 3 && /exit 7/.test(Z.err.join("\n")) && Z.out.some((l) => /STOPPED: C0 process 0: exit 7/.test(l)));
        const E = await run(["--eyemap", "x"], kitOf().kit), E2 = await run(["--eyemap=/y"], kitOf().kit);
        ok("!! --eyemap is refused by name, in both spellings, before anything runs (exit 2, no child started)", E.code === 2 && E2.code === 2 && /--eyemap is not taken in this round/.test(E.err[0]) && /--eyemap is not taken/.test(E2.err[0]) && E.out.length === 0);
        const B1 = await run(["--conditions", "C0,C9"], kitOf().kit), B2 = await run(["--bogus"], kitOf().kit), B3 = await run(["--processes", "0"], kitOf().kit);
        ok("a bad option, an unknown condition or a zero count is refused with exit 2 and a reason, and starts nothing", B1.code === 2 && B2.code === 2 && B3.code === 2 && B1.err.join(" ").includes("C9") && B1.out.length === 0);
        ok("readOptions refuses, by itself (the argument parser would refuse some of these first), 0 or 17 processes, 1 frame, more frames than the loom has, 0 or 10 passes, and --child 0 or 17", [{ "--processes": 0 }, { "--processes": 17 }, { "--frames": 1 }, { "--frames": X.FLIGHT_FRAMES + 1 }, { "--passes": 0 }, { "--passes": 10 }, { "--child": 0 }, { "--child": 17 }].every((v) => X.readOptions(v).ok === false) &&
            [{ "--processes": 1 }, { "--processes": 16 }, { "--frames": 2 }, { "--frames": X.FLIGHT_FRAMES }, { "--passes": 1 }, { "--passes": 9 }, { "--child": 1 }, { "--child": 16 }].every((v) => X.readOptions(v).ok === true));
        const W = await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0", "--out", "/nonexistent/dir/x.json"], kitOf().kit, { writeFile: () => { throw new Error("EACCES"); } });
        const W2 = []; const Wok = await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0", "--out", "r.json"], kitOf().kit, { writeFile: (p, t) => W2.push([p, t]) });
        ok("!! an unwritable --out exits 1 after the report, a writable one writes the record once, and a failed child with an unwritable --out stays 3", W.code === 1 && /could not write --out/.test(W.err.join("\n")) && Wok.code === 0 && W2.length === 1 && W2[0][0] === "r.json" && JSON.parse(W2[0][1]).groups.length === 1 &&
            (await run(["--processes", "1", "--frames", "5", "--passes", "1", "--conditions", "C0", "--out", "r.json"], kitOf({ spawn: () => ({ status: 1, stdout: "" }) }).kit, { writeFile: () => { throw new Error("EACCES"); } })).code === 3);
        // the child, in this process, with scripted pieces (the real map: 757 cells)
        const B = await import("../../brain/flyEyeToFrame.mjs"), F = await import("../../brain/flyEyeView.mjs"), nCells = B.makeFrameMap(F.makeEye(), BS.SPREAD_REGISTERED.variant).n, frames = 4;
        const flat = new Float32Array(frames * nCells).map((_, i) => ((i * 7) % 13) / 13), capture = [], spyMake = { reference: () => (raw) => { capture.push(raw); return raw; }, tuned: () => (raw) => raw, delta: () => (raw) => raw };
        const lines = [], errs = [], code = X.childMain({ child: 2, frames, passes: 1 }, { out: (l) => lines.push(l), err: (l) => errs.push(l), stdin: () => Buffer.from(flat.buffer), kit: { execArgv: ["--no-opt"], measure: { iterations: 100, make: spyMake } } });
        const rj = lines.length === 1 && lines[0].startsWith("COLDCHILD_JSON ") ? JSON.parse(lines[0].slice(15)) : null;
        ok("!! the child takes frames x 757 float32 on stdin, makes the card's words from each frame (the reference copy was handed them in order), runs measureProcess with its index (2: delta first), and prints ONE COLDCHILD_JSON line that also carries the flags it was started with and its node",
            code === 0 && !!rj && rj.index === 2 && eq(rj.order, BS.orderFor(2)) && rj.frames === frames && capture.length === frames && capture.every((raw, i) => eq(Array.from(raw), Array.from(BS.packRaw(flat.subarray(i * nCells, (i + 1) * nCells))))) && eq(rj.execArgv, ["--no-opt"]) && rj.node === process.version, `exit ${code}; captured ${capture.length}`);
        const safe = (f) => { try { return f(); } catch (e) { return "threw: " + String((e && e.message) || e).slice(0, 80); } };   // a child that did not refuse goes on and throws: that is a red BY NAME here, not an uncaught exception that ends the gate
        const none = safe(() => X.childMain({ child: 0, frames, passes: 1 }, { out: () => {}, err: (l) => errs.push(l), stdin: () => { throw new Error("EAGAIN"); }, kit: {} })), short = safe(() => X.childMain({ child: 0, frames, passes: 1 }, { out: () => {}, err: (l) => errs.push(l), stdin: () => Buffer.alloc(100), kit: {} }));
        ok("a child with the wrong number of bytes on stdin, or none, refuses with exit 2 and says what it expected", short === 2 && none === 2 && errs.some((l) => /expected 4 x 757 float32 values on stdin \(12112 bytes\), got 100/.test(l)) && errs.some((l) => /could not read its values on stdin/.test(l)), errs.slice(-2).join(" | ").slice(0, 200));
        // ONE real child process under a flag, started the way the command starts them
        const input = Buffer.from(flat.buffer), r0 = X.realSpawn(BC.conditionOf("C2"), 0, { frames, passes: 1, input, childMs: 120000 }), l0 = String(r0.stdout).split("\n").filter((l) => l.startsWith("COLDCHILD_JSON ")), j0 = l0.length === 1 ? JSON.parse(l0[0].slice(15)) : null;
        ok("!! THE FIRST REAL CHILD (index 0, under --no-opt, started as the command starts it): exit 0, one COLDCHILD_JSON line, index 0, the order reference > tuned > delta, and the flags it reads back are exactly --no-opt",
            r0.status === 0 && !!j0 && j0.index === 0 && eq(j0.order, ["reference", "tuned", "delta"]) && eq(j0.execArgv, ["--no-opt"]) && j0.node === process.version, `exit ${r0.status}; ${String(r0.stderr).slice(0, 120)}`);
        const sibs = X.realSiblings(2), pids = sibs.pids, up = sibs.alive();
        const left = sibs.stop(), aliveAtOnce = sibs.alive(), ended = (list) => until(() => list.filter((pid) => { try { process.kill(pid, 0); return true; } catch (e) { return false; } }).length, (k) => k === 0, 600); await ended(pids);   // stop() looks for its own effect (a zombie is not counted: see alive); the pause is for the loop to reap them
        ok("!! realSiblings(2) starts two spinning processes that are found alive by pid, and stop() ends them and SAYS SO: it returns 0 still running, and none is alive the moment it returns (nothing is left spinning); realSiblings(0) starts none", pids.length === 2 && up === 2 && left === 0 && aliveAtOnce === 0 && sibs.alive() === 0 && X.realSiblings(0).pids.length === 0 && X.realSiblings(0).alive() === 0);
        const sibs2 = X.realSiblings(2); process.kill(sibs2.pids[0], "SIGKILL"); Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 400);   // the event loop is blocked, as it is while a child runs: the killed one is a zombie on linux, and must not be counted alive
        const aliveBlocked = sibs2.alive(); sibs2.stop(); await ended(sibs2.pids);
        ok("!! a sibling killed while the event loop is blocked (as it is while a child runs) is not counted alive, on linux where it stays a zombie until the loop runs", aliveBlocked === 1, `${aliveBlocked} of 2 counted alive`);
        const read = fs.readFileSync(CMD, "utf8");
        ok("!! the siblings are started in a try/finally with their stop, and looked up by pid (the event loop is blocked while a child runs); nothing starts them on import", /try \{\s*sib = K\.startSiblings\(n\);[\s\S]*\} finally \{\s*if \(sib\) \{\s*const left = Number\(sib\.stop\(\)\) \|\| 0;/.test(read) && /process\.kill\(pid, 0\)/.test(read) && /\["-e", "for\(;;\)\{\}"\]/.test(read));
        ok("the option spec names the six options and the one flag the command reads, and is frozen", eq(Object.keys(X.COLD_SPEC.values), ["--processes", "--frames", "--passes", "--out", "--child", "--conditions"]) && eq(X.COLD_SPEC.flags, ["--json"]) && Object.isFrozen(X.COLD_SPEC));
        console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
        finished = true; exitCleanly(fails ? 1 : 0);
    })();
}
