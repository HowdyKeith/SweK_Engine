#!/usr/bin/env node
// WebGLEngine/render/timingRule-selfcheck.mjs -- the timing rule (render/learned-denoiser-preregistration.md section 209):
//   1. a gate's outcome: green, crashed (its process died natively: NTSTATUS >= 0xC0000000, or a crash signal) or red
//   2. a run's outcome: counts (every gate green), crashed, red
//   3. a GPU's runs: the warm-up never counts; a, b, c ... in order; the stop at the second that counts or at six; every counting run used
//   1b. section 210's amendment: a FAIL line reporting a native child's end (childCrashIn) makes the gate crashed
//   4. the committed reports of rounds 85, 87-88 and 90 (s190, s195, s199): the outcome part of the rule gives the counting runs sections
//      194, 196 and 200 recorded, run for run. The warm-up part is not applied to them: it binds only rounds registered after section 209.
//
// SABOTAGE LOG: see the comment at the end of this file.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const R = await import(pathToFileURL(path.join(ENG, "render", "timingRule.mjs")).href);
let fails = 0;
const ok = (name, cond, detail = "") => { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const t0 = Date.now();
const G = (ok_, status = ok_ ? 0 : 1, signal = null) => ({ ok: ok_, exit: { status, signal } });
const rep = (...gates) => ({ gates });

console.log("1. A GATE");
ok("!! the constants are section 209's: NTSTATUS errors from 0xC0000000 (3221225472), the five crash signals, two runs needed, six at most, the warm-up lettered w",
    R.NTSTATUS_ERROR_MIN === 3221225472 && R.CRASH_SIGNALS.join() === "SIGSEGV,SIGBUS,SIGILL,SIGABRT,SIGFPE" && Object.isFrozen(R.CRASH_SIGNALS) &&
    R.RUNS_NEED === 2 && R.RUNS_CAP === 6 && R.WARMUP === "w");
ok("!! green when ok; red on an ordinary failing exit (1) or a non-crash signal (SIGTERM); crashed on an access violation (3221225477), 0xC0000409, or SIGSEGV / SIGABRT",
    R.gateOutcome(G(true)) === "green" && R.gateOutcome(G(false)) === "red" && R.gateOutcome(G(false, null, "SIGTERM")) === "red" &&
    R.gateOutcome(G(false, 3221225477)) === "crashed" && R.gateOutcome(G(false, 0xC0000409)) === "crashed" &&
    R.gateOutcome(G(false, null, "SIGSEGV")) === "crashed" && R.gateOutcome(G(false, null, "SIGABRT")) === "crashed");
ok("!! the edge: 0xC0000000 itself is a crash and 0xBFFFFFFF is not; a crash status is a crash even on a gate marked ok, whatever FAIL lines it printed",
    R.gateOutcome(G(false, 0xC0000000)) === "crashed" && R.gateOutcome(G(false, 0xBFFFFFFF)) === "red" && R.gateOutcome(G(true, 3221225477)) === "crashed" &&
    R.gateOutcome({ ok: false, exit: { status: 3221225477, signal: null }, fails: ["FAIL x"] }) === "crashed");
ok("  a gate that is not an object is refused", throws(() => R.gateOutcome(null), /a gate is an object/));

console.log("\n1b. SECTION 210: A NATIVE CHILD's CRASH IN A FAIL LINE");
ok("!! childCrashIn: exit / status / code, a space, then 0xC0000000 or above in ten decimal digits or 0x and eight hex digits; or a crash signal named as a word",
    R.childCrashIn("x   exit 3221225477; the gate's own pick") && R.childCrashIn("exit 0xC0000005") && R.childCrashIn("status 0xc0000409") && R.childCrashIn("code 3221225472") &&
    R.childCrashIn("died on SIGSEGV") && R.childCrashIn("SIGABRT") &&
    !R.childCrashIn("code 3221225471") && !R.childCrashIn("exit 1") && !R.childCrashIn("exit 32212254770") && !R.childCrashIn("exit0xC0000005") &&
    !R.childCrashIn("NOSIGSEGV") && !R.childCrashIn("SIGTERM") && !R.childCrashIn("3221225477 alone") && !R.childCrashIn(null));
ok("!! a gate whose own exit is ordinary is crashed when a FAIL line reports a child's native end, and red when none does; its own native exit is a crash as before",
    R.gateOutcome({ ok: false, exit: { status: 1, signal: null }, fails: ["FAIL  a child   exit 3221225477"] }) === "crashed" &&
    R.gateOutcome({ ok: false, exit: { status: 1, signal: null }, fails: ["FAIL  a value 0.3 against 0.25"] }) === "red" &&
    R.gateOutcome({ ok: false, exit: { status: 1, signal: null } }) === "red" && R.gateOutcome(G(false, 3221225477)) === "crashed" &&
    // A11 (FAIL lines read only on a gate not marked ok) first went 0 red: section 210 reads any FAIL line, so a gate marked ok that
    //   reports a child's native end is crashed too
    R.gateOutcome({ ok: true, exit: { status: 0, signal: null }, fails: ["FAIL  a child   exit 0xC0000005"] }) === "crashed");

console.log("\n2. A RUN");
ok("!! a run counts when every gate is green; any crashed gate makes it crashed, even beside a red one; otherwise any red gate makes it red",
    R.runOutcome(rep(G(true), G(true))) === "counts" && R.runOutcome(rep(G(true), G(false, 3221225477), G(false))) === "crashed" &&
    R.runOutcome(rep(G(false), G(false, 3221225477))) === "crashed" && R.runOutcome(rep(G(true), G(false))) === "red");
ok("  a report with no gates is refused", throws(() => R.runOutcome({ gates: [] }), /realGpuRun report with its gates/) && throws(() => R.runOutcome(null), /realGpuRun report/));

console.log("\n3. A GPU's RUNS");
const C = rep(G(true)), RED = rep(G(false)), X = rep(G(false, 3221225477)), runs = (...xs) => xs.map(([letter, report]) => ({ letter, report }));
const s1 = R.countRuns(runs(["w", RED], ["a", C], ["b", RED], ["c", C]));
ok("!! the warm-up never counts, red or green; a and c count, b is red; the rule stops at c, the second that counts; complete",
    s1.warmup === "w" && s1.counting.join() === "a,c" && JSON.stringify(s1.notCounting) === JSON.stringify([{ letter: "b", outcome: "red" }]) &&
    s1.stopAt === "c" && s1.complete && !s1.exhausted && s1.made === 3 && R.countRuns(runs(["w", C], ["a", C], ["b", C])).counting.join() === "a,b");
const s2 = R.countRuns(runs(["w", C], ["a", X], ["b", RED], ["c", X], ["d", C], ["e", RED], ["f", RED]));
// R14 (exhausted at five) first went 0 red: no case had five runs made. Five red runs are not exhausted, and nothing has stopped.
const s5 = R.countRuns(runs(["a", RED], ["b", RED], ["c", X], ["d", RED], ["e", RED]));
ok("!! six runs with one counting: exhausted, stopped at the sixth, no verdict; the crashes and reds kept apart; five without two counting are not exhausted yet",
    !s5.exhausted && s5.stopAt === null && s5.made === 5 && s2.exhausted && !s2.complete && s2.stopAt === "f" && s2.counting.join() === "d" && s2.notCounting.map((r) => r.letter + ":" + r.outcome).join() === "a:crashed,b:red,c:crashed,e:red,f:red");
const s3 = R.countRuns(runs(["a", C], ["b", C], ["c", RED], ["d", C])), s4 = R.countRuns(runs(["a", RED], ["b", C]));
ok("!! every run that counts is used, beyond the stop too (section 194); with runs still owed nothing has stopped; no warm-up reads null",
    s3.counting.join() === "a,b,d" && s3.stopAt === "b" && s3.complete && s3.warmup === null && s4.stopAt === null && !s4.complete && !s4.exhausted);
ok("!! the stop is the outcomes', not the values': it falls where the second counting run is, whatever any run read",
    R.countRuns(runs(["a", C], ["b", C])).stopAt === "b" && R.countRuns(runs(["a", RED], ["b", RED], ["c", C], ["d", C])).stopAt === "d" &&
    R.countRuns(runs(["a", C], ["b", C]), { need: 1 }).stopAt === "a" && R.countRuns(runs(["a", RED], ["b", RED]), { cap: 2 }).exhausted);
ok("  refused: a warm-up not first, two warm-ups, letters out of order or skipping one, runs that are not a list",
    throws(() => R.countRuns(runs(["a", C], ["w", C])), /comes first/) && throws(() => R.countRuns(runs(["w", C], ["w", C])), /one warm-up/) &&
    throws(() => R.countRuns(runs(["b", C])), /run 1 is "b"/) && throws(() => R.countRuns(runs(["a", C], ["c", C])), /run 2 is "c"/) && throws(() => R.countRuns(null), /a list/));

console.log("\n4. THE COMMITTED REPORTS: ROUNDS 85, 87-88 AND 90");
const read = (f) => JSON.parse(fs.readFileSync(path.join(ENG, "render", f), "utf8"));
// what sections 194, 196 and 200 recorded, run for run: "counts", or the outcome the rule gives a run that did not count
const RECORDED = Object.freeze({
    "denoise-rig-s190-a-gtx1080.json": "crashed", "denoise-rig-s190-b-gtx1080.json": "counts",
    "denoise-rig-s190-a-intel.json": "red", "denoise-rig-s190-b-intel.json": "red", "denoise-rig-s190-c-intel.json": "counts", "denoise-rig-s190-d-intel.json": "counts",
    "denoise-rig-s190-e-intel.json": "counts", "denoise-rig-s190-f-intel.json": "counts",
    "denoise-rig-s195-a-gtx1080.json": "red", "denoise-rig-s195-b-gtx1080.json": "red", "denoise-rig-s195-c-gtx1080.json": "red",
    "denoise-rig-s195-e-gtx1080.json": "counts", "denoise-rig-s195-f-gtx1080.json": "counts",
    // section 210: the Intel's s195 run a is crashed (a native child, in its FAIL line); section 209 alone read it red
    "denoise-rig-s195-a-intel.json": "crashed", "denoise-rig-s195-b-intel.json": "counts", "denoise-rig-s195-c-intel.json": "counts",
    "denoise-rig-s199-a-gtx1080.json": "counts", "denoise-rig-s199-b-gtx1080.json": "counts",
    "denoise-rig-s199-a-intel.json": "counts", "denoise-rig-s199-b-intel.json": "red", "denoise-rig-s199-c-intel.json": "counts",
});
const there = fs.readdirSync(path.join(ENG, "render")).filter((f) => /^denoise-rig-s(190|195|199)-[a-z]-(gtx1080|intel)\.json$/.test(f)).sort();
const got = Object.fromEntries(there.map((f) => [f, R.runOutcome(read(f))]));
ok("!! P1: every committed report of rounds 85, 87-88 and 90 is classified, and the runs that count are the ones sections 194, 196 and 200 recorded, run for run",
    there.length === 21 && there.join() === Object.keys(RECORDED).sort().join() && there.every((f) => got[f] === RECORDED[f]),
    there.filter((f) => got[f] !== RECORDED[f]).map((f) => `${f}: ${got[f]} against ${RECORDED[f]}`).join("; "));
const counts = (s, gpu) => there.filter((f) => f.startsWith(`denoise-rig-${s}-`) && f.endsWith(`-${gpu}.json`) && got[f] === "counts").map((f) => f.split("-")[3]).join();
ok("  by round and GPU: s190 the 1080's b and the Intel's c, d, e, f; s195 the 1080's e, f and the Intel's b, c; s199 the 1080's a, b and the Intel's a, c",
    counts("s190", "gtx1080") === "b" && counts("s190", "intel") === "c,d,e,f" && counts("s195", "gtx1080") === "e,f" && counts("s195", "intel") === "b,c" &&
    counts("s199", "gtx1080") === "a,b" && counts("s199", "intel") === "a,c");
const s190a = read("denoise-rig-s190-a-gtx1080.json").gates.find((g) => !g.ok), s195a = read("denoise-rig-s195-a-intel.json").gates.find((g) => !g.ok);
ok("!! section 210's two crashes, exactly: the 1080's s190 run a (its denoiseCompile gate's own exit 3221225477) and the Intel's s195 run a",
    s190a.gate === "render/denoiseCompile-selfcheck.mjs" && s190a.exit.status === 3221225477 && R.gateOutcome(s190a) === "crashed" &&
    there.filter((f) => got[f] === "crashed").join() === "denoise-rig-s190-a-gtx1080.json,denoise-rig-s195-a-intel.json");
// round 88's Intel run a: a CHILD of denoiseDevice-selfcheck exited 3221225477; the gate caught it, wrote it in a FAIL line and exited 1.
// Section 209 read the gate's own exit alone and called the run red; section 210 reads the FAIL line too, as section 196 described it.
ok("  the case section 210 was written for: the Intel's s195 run a, its gate's own exit 1, a native child's exit 3221225477 in its FAIL line -- crashed",
    s195a.gate === "render/denoiseDevice-selfcheck.mjs" && s195a.exit.status === 1 && /exit 3221225477/.test(s195a.fails.join(" ")) && R.gateOutcome(s195a) === "crashed" &&
    R.gateOutcome({ ...s195a, fails: [] }) === "red");
const prereg = fs.readFileSync(path.join(ENG, "render", "learned-denoiser-preregistration.md"), "utf8"), s209 = prereg.slice(prereg.indexOf("## 209. "));
ok("  section 209 is registered and fixes these numbers: the warm-up lettered w, NTSTATUS 0xC0000000, the five signals, the second counting run or six",
    prereg.indexOf("## 209. ") > 0 && /lettered \*\*w\*\*/.test(s209) && /0xC0000000 or above/.test(s209) && /SIGSEGV, SIGBUS, SIGILL, SIGABRT or SIGFPE/.test(s209) &&
    /\*\*the second\s+run that counts\*\*, or at \*\*six runs\*\*/.test(s209));
const s210 = prereg.slice(prereg.indexOf("## 210. "));
ok("  section 210 is registered after 209 and fixes the amendment's terms: exit, status or code; 0xC0000000 in ten decimal digits or 0x and eight hex digits; the five signals; two crashed runs",
    prereg.indexOf("## 210. ") > prereg.indexOf("## 209. ") && /`exit`, `status` or `code`/.test(s210) && /\(ten digits\) or as\s+0x and eight hex digits/.test(s210) &&
    /SIGSEGV, SIGBUS, SIGILL, SIGABRT or SIGFPE/.test(s210) && /exactly two crashed runs/.test(s210));

// SABOTAGED, each restored byte-identical: R2 crashes from above 0xC0000000 (not at it), R4 signals ignored, R5 ok read before the crash,
//   R6 red ranked over crashed, R8 the warm-up counted as run a, R11 only the runs up to the stop used, R12 letters unchecked, R13 a warm-up
//   allowed anywhere, R15 the stop past the cap, R17 two warm-ups allowed, R18 a crash status on an ok gate green -> 1 red each; R1 NTSTATUS
//   from 0xC0000001, R3 SIGABRT not a crash, R10 the cap 8, R16 complete at one -> 2 red each; R7 a run counting with one green gate and R19
//   a child's crash in a FAIL line called a crash (a widening section 209 did not register -- section 210 then registered it) -> 3 red each;
//   R9 the stop at the first -> 5 red.
// SECTION 210, each restored byte-identical: A2 any number after "exit", A3 the threshold above 0xC0000000 (not at), A4 hex not read, A5 no
//   word boundary after the number, A6 signals matched inside words, A7 signals not read, A8 a bare number with no keyword, A9 "code" not a
//   keyword, A10 a non-string line a crash -> 1 red each; A1 FAIL lines not read -> 4 red. A11 (FAIL lines read only on a gate not marked ok)
//   -> *** 0 RED at first ***; the ok-gate case was added to section 1b's row, then 1 red.
//   R14 (exhausted at five runs) -> *** 0 RED at first ***: no case had five runs made; the five-run case was added, then 1 red.
console.log(`\n${fails ? "FAIL -- " + fails + " check(s)" : "ALL GREEN"} (${Date.now() - t0} ms)`);
process.exit(fails ? 1 : 0);
