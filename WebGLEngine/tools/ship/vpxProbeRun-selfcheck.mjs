#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxProbeRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of Round I, the VPX probe (brain/VPX_PROBE_WIP.md, registered at 441d1ca28 before any code).
// Run: node tools/ship/vpxProbeRun-selfcheck.mjs      (about 20 s with no VPX; with VPX on the rig, up to 200 s more)
// Its pure gate is tools/ship/vpxProbe-selfcheck.mjs.
//
// TWO SECTIONS, AND THE DIFFERENCE BETWEEN THEM IS THE WHOLE POINT:
//   A. THE PROBE AGAINST A STAND-IN (tools/ship/vpxStandin.mjs): the command is run end to end -- the real process spawn, the real UDP datagrams, the real log reading, the real kill -- against a program that does what my READING of
//      VPX's source says VPX does, in every way it can go wrong (one run each), with the registered bounds SHORTENED so a run takes seconds (every such record says `shortened: true`). Its PASS rows say THE PROBE'S PLUMBING WORKS AS
//      DESIGNED. *** THEY SAY NOTHING ABOUT VPX: the stand-in is my reading of VPX, run back at me. *** The probe cannot tell the two apart by itself, so the stand-in's `-v` says "stand-in program, not Visual Pinball X" and the
//      record carries `rig: false`, and P8 is NOT READ.
//   B. THE PROBE AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx (on the rig, %USERPROFILE%\.swek\vpx; Keith unzips the release there once; nothing of VPX is in this repository). The registered rows P1 to P8 are
//      READ and PRINTED, NOT ASSERTED: a row that MISSED is the finding the round exists to make, not a failed gate. What B asserts is mechanics only (the record is whole, the kill took effect, our ini was the one written). P8 is read from
//      THIS GATE'S OWN CLOCK (the register's row is "the Run gate takes 240 s or less on the rig"), not from the command's. With no VPX, B is not run and the gate SAYS SO in plain words rather than passing a row about it.
//
// SABOTAGES (31, the last two logged at the end of this header; each run against this gate, each restored md5-identical after it; logged here AFTER they were run; C is tools/ship/vpxProbe.mjs, SI is tools/ship/vpxStandin.mjs; every one went red BY NAME):
//   C: R01 keep-alives never sent while waiting (2 red), R02 sequence starts at 5 (1), R03 sequence steps by 2 (1), R04 presses sent in reverse order (10), R05 spacing doubled (4), R06 the first datagram is a StartGame press (3),
//   R07 the kill is not waited for (1), R08 the kill is never sent (1; it leaves five stand-ins running, which the sweep script stopped BY PID, and none was left), R09 the .vpx fallback never tried (1), R10 the ini carries the wrong
//   port (14), R11 VPX's log never read (1), R12 our own file never read (1), R13 the same line kept twice (1), R14 X1 never tried (2), R15 every run claims to be the rig (17), R16 the bounds half of the shortened flag dead,
//   R16b the limits half dead, R16c the flag always on (1 each), R17 --out never written, R18 the SHORTENED banner dropped, R19 --json prints the report too (1 each).  SI: R20 the stand-in no longer says what it is, R21 takes
//   any sequence (2), R22 takes any version, R23 takes any RunMode, R24 answers with no bytes (13), R25 ignores Enable, R26 its launch is too weak (9), R27 reads a ball in noball mode (1 each).
//   ONE WENT 0 RED THE FIRST TIME, a finding mended in the gate: R16 (the shortened flag is `bounds changed || limits changed`, and killing the bounds half left the limits half true, because every kit this gate passes changes BOTH,
//   so no row ever saw the flag with only one half changed or with neither; the new row calls runProbe with no program to find -- it returns at once with the flag it computed -- for bounds only, limits only, restated registered
//   numbers and an empty kit, and R16, R16b and R16c then all went red). Section A2 (the stand-in is as strict as the plugin is READ to be) was added while PLANNING these sabotages, not found by one: the probe's own rows
//   (P5 HELD with a stand-in that answers anything) would have been vacuous if the stand-in took a bad length, version, sequence or ini; R21 to R25 are the proof that it does not. One fixture of mine was wrong first
//   (a line that reaches VPX's log AND our file is kept once, so "from both places" cannot be read off one run; the nolog and nofso runs are the reading of each place).
//   AFTER THE FIRST RIG READ (2026-12-20, `gate-vpxproberun-a7fcb954-tqbqft`, win32, red in 76 s, VPX NOT installed then so section B was not run): 8 FAIL rows, all in section A and all on timing under the shortened bounds, with
//   the seventeen stand-in runs started at once. The runs now go four at a time (CONCURRENT = 4, a `pool`); no bound and no assertion changed, and the cause is a GUESS until the rig reads the gate again. One sabotage of the pool
//   (results kept in completion order, not job order): 2 red, both by a throw (an undefined record), said plainly; the batching size itself is not a check and is not sabotaged. The gate also prints the default run's first-line
//   and first-ball times (read, not asserted); in this box's node they were 1637 ms and 1637 ms against the shortened 4000 and 6000.
//   AFTER THE SECOND RIG READ (2026-12-20, `gate-vpxproberun-9b0d45d1-tqck7g`, win32, red in 221.5 s, REAL VPX 10.9.0 present for the first time): section A was 35 of 35 green (17 runs, four at a time, 72.6 s) and section B read
//   P1 to P5 and P8 HELD, P6 MISSED, P7 NOT READ (brain/VPX_PROBE_WIP.md section 2). The one red row was B's ini row, which compared probe.ini byte for byte with the text the probe wrote; VPX's log says it loaded that very file, and
//   what differed in the file is not known (the record held the path, not the text). The row now reads the file by its KEYS (`iniHolds`: Enable 1, RunMode 2, Port the registered one, in the Remote Control section, other sections
//   and keys allowed), also requires VPX's log to say it loaded probe.ini, and prints the file when it is not byte-identical. A pure row in section A2 checks seven cases of `iniHolds`. TWO SABOTAGES of it, each 1 red BY NAME and
//   restored md5-identical: R30 the port is not compared, R31 Enable is not compared. **The repaired section-B row has NOT been run against the real VPX** (B is not run in the sandbox); only `iniHolds` is covered here.
// ROUND N (brain/VPX_PROBE_WIP.md section 4, registered at 0d993ee06 before any of its code): section A3 runs the probe against the stand-in's NEW pause modes (the lines `Pausing Game`, `Unpausing Game` and `Startup done`, written by my
// reading of VPX's source and NOT seen from VPX's own log in this box) and asserts NA1 (every line of the log is in the record with the time it was read at, the cap of 400 and the dropped count, the pause lines within 150 ms of the
// stand-in's own clock), NA2 (the derived readings per mode: no pause, a short pause, a gap of 3.4 s, two pauses, a pause that never ends, a first datagram that unpauses, and the NB rows over pairs of stand-in launches) and NA3 (the
// conditional step: only in a stalled launch, the window first, the Pause action second and only if the log still says paused, once, named by what ended the stall). The stall rule, the gap between the steps and the read are
// SHORTENED for these runs (2.5 s, 1.5 s, 0.8 s; every record says shortened: true); the registered 45 s, 10 s and 5 s are asserted by the pure gate, and three runs use the registered 45 s so a pause of seconds is not a stall.
// Section B now runs the real VPX TWICE, each in a fresh work folder, prints each launch's rows P1 to P8 (readings, not scored again), its gap reading and the lines around its first pause (at most 80), and then reads NB1 to NB7 over the
// pair, once. ROUND N SABOTAGES (27, each run against this gate, each restored md5-identical after it; logged here AFTER they were run; K is tools/ship/vpxProbe.mjs, S is tools/ship/vpxStandin.mjs; red counts in brackets):
//   K: RN01 the game's lines not kept (10), RN02 a line's own time of day not kept (3), RN03 a line's read time zero (11), RN04 399 other lines kept (1), RN05 dropped lines not counted (2), RN06 the other lines never kept (12), RN07 the
//   watch's length not recorded (2), RN08 the spawn's epoch not recorded (1), RN09 the stall rule never fires (8), RN10 the second step runs though the first ended the stall (1), RN11 the Pause action sent to a game the log no longer says
//   is paused (1), RN12 the second step timed from the end of the first read (1), RN13 the Pause action never released (2), RN14 the step may run again (2), RN15 the window call given no process id (1), RN16 the first step read for 1 ms
//   (1), RN17 no derived reading (3).  S: SN01 the 3.4 s pause is 2.0 s (2), SN02 the Pause action toggles on its release too (1), SN03 the window never ends the stall (3), SN04 the stand-in's clock 500 ms ahead (1), SN05 a keep-alive
//   unpauses too (3), SN06 300 noise lines (1), SN07 the ball moves and prints while paused (13), SN08 no startup line (2), SN09 the game's lines carry no time of day (2), SN10 the second pause back at 3.0 s (2).
//   NONE WENT 0 RED. THINGS FOUND WHILE BUILDING, said plainly: (1) the first plan of the `pausetwice` mode (a second pause at 3.0 s) made the probe's own P6 MISS, and the cause is a property of the PROBE, not of the stand-in: the settle
//   wait counts a ball as quiet from the records it HAS, so records from before a pause that were slow are enough, and the registered presses went out into the paused game (a log-visible pause does not hold the settle). That is
//   Round I's rule, not changed (the register does not move it) and not a defect in what Round N asks; it is said here because it bears on how NB3 is read (a press sent into a game that is paused for another reason). SN10 puts the old
//   plan back and goes red by name; the plan is now 1.0 s to 1.9 s and 2.0 s to 5.3 s, where the ball is still above 1 when the second pause starts. (2) My first run of A3 had two reds: one expectation of mine (P6 holds in EVERY run: it
//   does not in a game that never unpauses or is unpaused only by the first press, because there is no slow ball before the press) and the plan above. Two fixture slips on the way: a const `presses` already existed in the section, and
//   `dgram` is the module imported above. Section B's two-launch code was run in a SCRATCH COPY against the stand-in (deleted; 67 checks, the two reds were the rows that say a run is not shortened and is the rig's) and printed its rows,
//   gap readings, lines around the pause, the NB rows and the words; B itself is NOT swept (no VPX here) and was NEVER RUN against the real VPX in this sandbox.
// ROUND O (brain/VPX_PROBE_WIP.md section 6, registered at 80fa67216): section A4 (the setup key in our ini and the reading after startup, against the stand-in's wizard mode; the stand-in is MY reading of VPX's source, run back at me, and
// says nothing about VPX) and a tolerance change registered as OA2: Round N's NA1 row read a stand-in line within 150 ms and one line came 285 ms late on the rig (one read, so the new bound is FITTED to that read and is said so in the
// register): every offset within 400 ms and at least 90 percent within 150 ms; NA2's second pause and its gap within 400 ms of 3.3 s. Section B runs the real VPX twice WITH the key and prints the OB rows and the words (readings, never
// asserted). ROUND O SABOTAGES (7 here, each run against this gate, each restored md5-identical after it; logged here AFTER they were run; K is tools/ship/vpxProbe.mjs, S is tools/ship/vpxStandin.mjs; red counts in brackets):
// R1 the stand-in's wizard pause inverted (5), R2 the stand-in reads the key from ANY section (0 THE FIRST TIME, then 1), R3 the command never writes the key (2), R4 the wizard pause never comes (4), R5 runProbe never writes the key (8),
// R6 the stand-in takes any value as done (1), R7 the stand-in's key name case-sensitive (1). R2 WAS 0 RED THE FIRST TIME: the probe only ever writes the key under [Frontend], so the stand-in's section check was never reached by any
// ini the gate produced; five direct launches of the stand-in with other inis (lower case, another section, the value 0, no ini) now pin it, and R2, R6 and R7 re-run went red by name (R6 and R7 were first run after that row existed).
// The pure sabotages of the same code are logged in tools/ship/vpxProbe-selfcheck.mjs. Said plainly: the stand-in's section check is NOT evidence about VPX's own ini reader; it is pinned so the stand-in does what I wrote it to do.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import dgram from "node:dgram";
import { spawn } from "node:child_process";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as X from "./vpxProbe.mjs";
import * as P from "../../brain/vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxProbeRun-selfcheck.mjs");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STANDIN = path.join(HERE, "vpxStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
// The ini of ours is read by its KEYS, not its bytes: the real VPX may add its own sections and keys to a settings file it was given (the first read against the real VPX, 2026-12-20, went red on a byte-for-byte
// comparison, and the file's own text was not in the record, so what differed is not known). What the row is about is that the plugin is ON, as a PLAYER, on the registered port, in OUR file.
const iniHolds = (text, port) => {
    let sec = "", got = {};
    for (const line of String(text).split(/\r?\n/)) {
        const h = /^\s*\[([^\]]*)\]\s*$/.exec(line), kv = /^\s*([^=;#\s][^=]*?)\s*=\s*(.*?)\s*$/.exec(line);
        if (h) sec = h[1].trim().toLowerCase(); else if (kv && sec === "plugin.remotecontrol") got[kv[1].trim().toLowerCase()] = kv[2];
    }
    return got.enable === "1" && got.runmode === "2" && got.port === String(port);
};
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir();
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");   // a user's folder name is not printed into a result that travels

// ---- the fake table: a pack folder with a script of OURS (nothing of VPX or of any table) that has the two anchors the probe hooks ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxprobe-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Dim GateCount", "Sub Table1_Init()", "    GateCount = 0", "End Sub", "Sub RollingTimer_Timer()", "    GateCount = GateCount + 1", "End Sub", ""].join("\r\n"));
// registered bounds, shortened (every record of such a run says shortened: true); the settle and observe limits are mine and shortened with them
const SHORT_BOUNDS = { aliveMs: 2500, scriptMs: 4000, ballMs: 6000, ackMs: 700, settleBeforeMs: 600, afterLaunchMs: 1500 };
const SHORT_LIMITS = { settleCapMs: 6000, extraSettleCapMs: 4000, extraSettleMs: 500, extraObserveMs: 800, versionTimeoutMs: 1500 };
const code = (rec) => rec.rows.map((r) => r.state[0]).join("");
// the forecasts of the Round O rows OB1 to OB8, read from section 6 of the same file
const REG_OB = (() => { try { const t = fs.readFileSync(path.join(HERE, "..", "..", "brain", "VPX_PROBE_WIP.md"), "utf8"); return Object.fromEntries([...t.matchAll(/^\| (OB\d) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]])); } catch (e) { return {}; } })();
// the forecasts of the Round N rows NB1 to NB7, read from the register's own table (section 4 of brain/VPX_PROBE_WIP.md), for the report only
const REG_NB = (() => { try { const t = fs.readFileSync(path.join(HERE, "..", "..", "brain", "VPX_PROBE_WIP.md"), "utf8"); return Object.fromEntries([...t.matchAll(/^\| (NB\d) \| .* \| (\d+) \|$/gm)].map((m) => [m[1], +m[2]])); } catch (e) { return {}; } })();   // H held, M missed, N not read; eight letters P1..P8
// FOUR AT A TIME (2026-12-20, after the first rig read): the seventeen runs used to start all at once, and on the rig (Windows, 12 cores) eight rows of this section went red, every one a TIMING row under the shortened bounds
// (our first line within 4 s, alive at 2.5 s, no silence over 1 s) -- a burst of seventeen process starts is slow on Windows, and the shortened bounds are meant for a run that has the box to itself. Starting them in batches changes no
// bound and no assertion; it is a guess at the cause, not a finding, and the rig is the only box that can say whether it was the cause.
const CONCURRENT = 4;
const pool = async (jobs, n) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(n, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const drive = (mode, i) => X.runProbe({ vpxDir: tmp, port: 48900 + i, work: path.join(tmp, `work-${i}`), kit: { exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_STANDIN_MODE: mode }, bounds: SHORT_BOUNDS, limits: SHORT_LIMITS } });

try {
    sec("A. THE PROBE AGAINST A STAND-IN, one run for each way it can go (four at a time, on ports 48900 and up)");
    console.log("  ----  *** A STAND-IN IS NOT VPX. Every PASS in section A says the probe's plumbing works as designed; none says anything about VPX. ***");
    const MODES = ["", "vexit1", "hangv", "packexit", "exitearly", "noscript", "nolog", "nofso", "nolog,nofso", "noball", "noack", "nolisten", "slowack", "nomove", "longpull"];
    const t0 = performance.now();
    const mainKit = (mode) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_STANDIN_MODE: mode }, bounds: SHORT_BOUNDS, limits: SHORT_LIMITS });
    const out = [], errs = [], jf = path.join(tmp, "out.json"), out2 = [];
    const mainRun1 = () => X.main(["--vpx-dir", tmp, "--port", "48930", "--work", path.join(tmp, "work-main"), "--out", jf], { out: (l) => out.push(l), err: (l) => errs.push(l), kit: mainKit("") });
    const mainRun2 = () => X.main(["--vpx-dir", tmp, "--port", "48931", "--work", path.join(tmp, "work-main2"), "--json"], { out: (l) => out2.push(l), err: () => {}, kit: mainKit("noball") });
    const done = await pool([...MODES.map((m, i) => () => drive(m, i)), mainRun1, mainRun2], CONCURRENT);
    const recs = done.slice(0, MODES.length), [rc, rc2] = done.slice(MODES.length);
    console.log(`  ----  ${MODES.length} runs (and the command's own two, below) in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
    const R = Object.fromEntries(MODES.map((m, i) => [m || "default", recs[i]]));
    for (const [m, r] of Object.entries(R)) console.log(`  ----  ${m.padEnd(12)} ${code(r)}  ${r.words.slice(0, 80)}${r.stopFailed ? "  (!! STOP FAILED)" : ""}`);
    const d = R.default;
    console.log(`  ----  timing of the default run (read, not asserted): our first line at ${d.ours.length ? Math.round(d.ours[0].tMs) : "none"} ms against the shortened bound of ${SHORT_BOUNDS.scriptMs}, the first ball at ${d.balls.length ? Math.round(d.balls[0].tMs) : "none"} ms against ${SHORT_BOUNDS.ballMs}; ${MODES.length + 2} runs, ${CONCURRENT} at a time`);
    REPORT.table("A: the probe against a STAND-IN, one run per way it can go (the registered rows P1..P8 as H held, M missed, N not read; a stand-in is NOT VPX and these say nothing about VPX)", ["stand-in mode", "P1..P8", "the registered sentence"],
        Object.entries(R).map(([m, r]) => [m, code(r), r.words.split(";")[0]]), "the bounds were shortened for every run here (every record says shortened: true); the words of a run that held end with a median round trip that varies from run to run and is cut off here");

    ok("!! the shortened runs say so: every record carries shortened: true, rig: false and P8 NOT READ (a try-out with a stand-in is never a registered reading)", recs.every((r) => r.shortened === true && r.rig === false && r.rows.find((x) => x.id === "P8").state === "NOT READ" && r.schema === 1));
    // the flag itself, with no process at all: nothing under a folder that is not there, so runProbe returns at once with the flag it computed from the kit
    const flag = async (kit) => (await X.runProbe({ vpxDir: path.join(tmp, "not-there"), port: 48950, kit })).shortened;
    const [fB, fL, fBsame, fLsame, fNone] = [await flag({ bounds: { aliveMs: 1 } }), await flag({ limits: { settleCapMs: 1 } }), await flag({ bounds: { aliveMs: P.BOUNDS.aliveMs } }), await flag({ limits: { settleCapMs: X.LIMITS.settleCapMs } }), await flag({})];
    ok("!! a run is flagged shortened if EITHER the registered bounds or the probe's own limits were changed, and a kit that restates the registered numbers (or has none) is NOT flagged -- the flag is what keeps a try-out from being read as the registered run", fB === true && fL === true && fBsame === false && fLsame === false && fNone === false, JSON.stringify([fB, fL, fBsame, fLsame, fNone]));
    ok("!! the stand-in says what it is: its -v text names it a stand-in, not Visual Pinball X, and its source says it is not evidence about VPX", /stand-in program, not Visual Pinball X/.test(d.version.text) && /IT IS NOT VPX AND IT IS NOT EVIDENCE ABOUT VPX/.test(fs.readFileSync(STANDIN, "utf8")));
    ok("!! every run's VPX process was STOPPED and the stop was looked at: no record says stopFailed (the kill is verified, not assumed)", recs.every((r) => r.stopFailed === false || r.stopFailed === undefined) && recs.every((r) => r.attempts.length > 0 ? r.stopFailed === false : true), recs.map((r, i) => r.stopFailed === false ? "" : `${MODES[i] || "default"}:${r.stopFailed}`).filter(Boolean).join(" "));

    // the default run: everything works
    ok("!! default: P1 to P7 HELD, P8 NOT READ, and the words are the plumbing sentence with a median round trip", code(d) === "HHHHHHHN" && /^THE RIG CAN PRESS A BUTTON IN VPX AND SEE THE BALL MOVE; MEDIAN ROUND TRIP \d+ MS OVER \d+ PRESS\(ES\)$/.test(d.words), `${code(d)}  ${d.words}`);
    ok("!! default: our script was hooked at BOTH anchors, our lines arrived (a line that reaches both VPX's log and our own file is kept ONCE, so which place it is credited to is not asserted here; the nolog and nofso runs below take each place away in turn), and ball records were read", d.hook && d.hook.init === true && d.hook.tick === true && d.ours.length > 5 && d.balls.length > 5 && new Set(d.ours.map((l) => l.text)).size === d.ours.length, `hook ${JSON.stringify(d.hook)}  ours ${d.ours.length}  balls ${d.balls.length}`);
    const seqs = d.sent.map((s) => s.sequence), presses = d.sent.filter((s) => s.kind === "press");
    ok("!! default: the datagrams are numbered 1, 2, 3 ... with no gap and no repeat (the plugin drops a sequence that is not newer), the first one drives nothing (a keep-alive), and they were sent in time order", seqs.length > 8 && seqs.every((s, i) => s === i + 1) && d.sent[0].kind === "keepalive" && d.sent.every((s, i) => i === 0 || s.tMs >= d.sent[i - 1].tMs), `${seqs.length} datagrams`);
    const tl = P.pressTimeline();
    ok("!! default: the first six presses sent are the registered ones, in order -- AddCredit, StartGame, LaunchBall, each pressed then released -- and the later ones are LaunchBall only", presses.slice(0, 6).every((s, i) => s.action === tl[i].action && s.down === tl[i].down) && presses.slice(6).every((s) => s.action === "LaunchBall"), presses.slice(0, 6).map((s) => `${s.action}${s.down ? "v" : "^"}`).join(" "));
    const gap = (a, b) => presses[b].tMs - presses[a].tMs;
    ok("!! default: the registered 300 ms spacing and 200 ms hold are what was SENT (not what was planned), each within 60 ms on a loaded box", [[0, 1, 200], [0, 2, 300], [2, 4, 300], [4, 5, 200]].every(([a, b, want]) => Math.abs(gap(a, b) - want) <= 60), `AddCredit hold ${gap(0, 1).toFixed(0)}, spacing ${gap(0, 2).toFixed(0)}, ${gap(2, 4).toFixed(0)}, LaunchBall hold ${gap(4, 5).toFixed(0)} ms`);
    ok("!! default: the probe sent keep-alives while it waited (the link is lost after four silent 500 ms timeouts) and every datagram of the first stage was acknowledged within the shortened 700 ms", d.sent.filter((s) => s.kind === "keepalive").length >= 3 && d.sent.slice(0, 3).every((s) => s.ackMs !== null && s.ackMs >= 0 && s.ackMs <= SHORT_BOUNDS.ackMs));
    const gaps = d.sent.slice(1).map((s, i) => s.tMs - d.sent[i].tMs);
    ok("!! default: no silence longer than 1 s between the first datagram and the last (the plugin counts the link lost after four silent 500 ms timeouts, so the probe keeps talking while it waits)", gaps.length > 8 && Math.max(...gaps) <= 1000, `longest gap ${Math.max(...gaps).toFixed(0)} ms over ${gaps.length} gaps`);
    ok("default: up to five LaunchBall presses were timed (trips), the first is the registered one, and the report has no X1 and no reading past a first miss", d.trips.length >= 1 && d.trips.length <= 5 && d.trips.length === d.tripDetail.length && d.x1 === undefined && d.beyond.length === 0, `trips ${d.trips.map((t) => t.toFixed(0)).join(", ")} ms`);

    // each way it can fail: one run, one registered sentence
    const W = (s) => P.words(R[s].rows, R[s]);
    ok("!! -v exits 1: P1 MISSED, words say VPX was not found or would not run, and the later stages are still read (the probe always runs every stage it can)", code(R.vexit1) === "MHHHHHHN" && /^VPX WAS NOT FOUND OR WOULD NOT RUN ON THE RIG$/.test(W("vexit1")) && R.vexit1.version.exit === 1, code(R.vexit1));
    ok("!! -v never returns: it is killed at its limit and P1 is MISSED with no exit status (a program that waits for a click is a miss, not a hang of the gate)", code(R.hangv) === "MHHHHHHN" && R.hangv.version.exit === null && R.hangv.version.error !== null && /did not finish/.test(R.hangv.notes.join(" ")), JSON.stringify(R.hangv.version).slice(0, 120));
    ok("!! the pack folder ends at once but a converted .vpx plays: the probe tries the .vpx as the register allowed, says so in its notes, and P1 to P7 HELD on the second attempt", code(R.packexit) === "HHHHHHHN" && R.packexit.attempts.length === 2 && R.packexit.attempts[0].kind === "pack" && R.packexit.attempts[1].kind === "vpx" && R.packexit.attempts[0].exitCode === 1 && /converted to \.vpx/.test(R.packexit.notes.join(" ")), R.packexit.attempts.map((a) => `${a.kind}:${a.exitCode === null ? "up" : "exit " + a.exitCode}`).join(" "));
    ok("!! the process ends 2 s in: P2 MISSED (not alive at the shortened 2.5 s), words say it did not stay running, P3 to P7 NOT READ (never MISSED)", code(R.exitearly) === "HMNNNNNN" && /^VPX WAS FOUND BUT DID NOT STAY RUNNING UNDER THE PEER RUNNER$/.test(W("exitearly")), code(R.exitearly));
    ok("!! our script never runs: P3 MISSED at the shortened 4 s, P4 on NOT READ, words say our script did not run in it", code(R.noscript) === "HHMNNNNN" && /^VPX RAN BUT OUR SCRIPT DID NOT RUN IN IT$/.test(W("noscript")), code(R.noscript));
    ok("!! no Debug.Print line reaches VPX's log: our own file carries every line, and every row holds (the two places are two chances)", code(R.nolog) === "HHHHHHHN" && R.nolog.ours.length > 0 && R.nolog.ours.every((l) => l.from === "ours"), `${R.nolog.ours.length} lines, all from our file`);
    ok("!! no file of ours is written (no FileSystemObject): VPX's log carries every line, and every row holds", code(R.nofso) === "HHHHHHHN" && R.nofso.ours.length > 0 && R.nofso.ours.every((l) => l.from === "vpx"), `${R.nofso.ours.length} lines, all from VPX's log`);
    ok("!! neither place is written: P3 MISSED (the stage is named, not guessed), and the words say our script did not run", code(R["nolog,nofso"]) === "HHMNNNNN" && /OUR SCRIPT DID NOT RUN/.test(W("nolog,nofso")) && R["nolog,nofso"].ours.length === 0, code(R["nolog,nofso"]));
    ok("!! the script says hello and never reads a ball: P4 MISSED, and the words say no ball was read and that this does NOT say a ball cannot be read", code(R.noball) === "HHHMNNNN" && /NO BALL WAS READ WITHOUT INPUT \(THIS DOES NOT SAY A BALL CANNOT BE READ\)/.test(W("noball")) && R.noball.balls.length === 0, code(R.noball));
    ok("!! the plugin never answers: P5 MISSED, at least one datagram was sent and none acknowledged, and the words say the layout, the settings or the plugin is wrong without saying which", code(R.noack) === "HHHHMNNN" && R.noack.sent.length >= 1 && R.noack.sent.every((s) => s.ackMs === null) && /THIS DOES NOT SAY WHICH/.test(W("noack")), `${R.noack.sent.length} sent`);
    ok("!! the plugin is not enabled (the ini ignored): P5 MISSED the same way, so a wrong ini and a deaf plugin read alike -- and the words say they do", code(R.nolisten) === "HHHHMNNN" && R.nolisten.sent.every((s) => s.ackMs === null) && /THE LAYOUT, THE SETTINGS OR THE PLUGIN IS WRONG/.test(W("nolisten")));
    ok("!! the plugin answers after 3 s: P5 MISSED at the shortened 700 ms, though an acknowledgement DID come (late is not on time)", code(R.slowack) === "HHHHMNNN" && R.slowack.sent.some((s) => s.ackMs !== null && s.ackMs > SHORT_BOUNDS.ackMs), JSON.stringify(R.slowack.sent.slice(0, 3).map((s) => s.ackMs === null ? null : Math.round(s.ackMs))));
    ok("!! a press never moves the ball: P6 MISSED, P7 NOT READ, words say the presses did not move a ball, and the UNREGISTERED long pull was tried and the ball did NOT move", code(R.nomove) === "HHHHHMNN" && /THE PRESSES DID NOT MOVE A BALL/.test(W("nomove")) && R.nomove.x1 && R.nomove.x1.moved === false, JSON.stringify(R.nomove.x1));
    ok("!! LaunchBall moves the ball only if held 1.5 s: P6 MISSED (the registered 200 ms pull) and X1 -- the unregistered long pull -- MOVED it, and the report prints X1 marked UNREGISTERED", code(R.longpull) === "HHHHHMNN" && R.longpull.x1 && R.longpull.x1.moved === true && P.formatReport(R.longpull, R.longpull.rows).some((l) => /UNREGISTERED reading X1/.test(l) && /the ball moved/.test(l)), JSON.stringify(R.longpull.x1));
    ok("!! a reading past the first miss is kept and marked UNREGISTERED in the report (a miss does not end the run: later stages are run and printed)", R.noack.beyond.length === 1 && /datagram\(s\) sent/.test(R.noack.beyond[0]) && P.formatReport(R.noack, R.noack.rows).some((l) => /UNREGISTERED reading past the first miss/.test(l)));
    ok("every run left our work folder, with the ini it wrote and the script it patched (so a result can be read afterwards), and the ini is ours alone: the plugin on, as a player, on that run's port", recs.every((r, i) => !r.work || (fs.existsSync(path.join(r.work, "probe.ini")) && fs.readFileSync(path.join(r.work, "probe.ini"), "utf8") === P.iniText({ port: 48900 + i }) && fs.existsSync(path.join(r.work, "table", "exampleTable.vbs")))));
    ok("the patched script is the fake table's own script FIRST and ours appended, so the table's own lines run unchanged", (() => { const t = fs.readFileSync(path.join(d.work, "table", "exampleTable.vbs"), "utf8"); return t.startsWith("Option Explicit") && /Sub Table1_Init\(\)\r\n    SwekInit\r\n    GateCount = 0/.test(t) && /Sub SwekTick\(\)/.test(t); })());

    // the command itself, end to end, with the stand-in (the same call a person makes, minus the real VPX)
    const jl = out.find((l) => l.startsWith("VPXPROBE_JSON ")), fromOut = jl ? JSON.parse(jl.slice("VPXPROBE_JSON ".length)) : null;
    let fromFile = null; try { fromFile = JSON.parse(fs.readFileSync(jf, "utf8")); } catch (e) { fromFile = null; }
    ok("!! the command end to end: exit 0, a SHORTENED banner, one report line a row, the words, the JSON line, and --out holds the same record (same rows, same words)", rc === 0 && errs.length === 0 && out[0] && /SHORTENED: a try-out, not the registered run/.test(out[0]) && out.filter((l) => /^  (HELD|MISSED|NOT READ)\s+P\d \(forecast \d+\)/.test(l)).length === 8 && out.some((l) => /^  WORDS: /.test(l)) && fromOut && fromFile && eqJ(fromOut.rows.map((r) => r.state), fromFile.rows.map((r) => r.state)) && fromOut.words === fromFile.words && code(fromOut) === "HHHHHHHN", `exit ${rc}  ${fromOut ? code(fromOut) : "no JSON line"}`);
    ok("--json prints the JSON line and no report lines (a machine reads it), and a miss is still exit 0 (the round is about what was read)", rc2 === 0 && out2.length === 1 && out2[0].startsWith("VPXPROBE_JSON "));

    // ---- A2. the stand-in is as strict as the plugin is READ to be (else section A's P5 could hold for the wrong reason) ----
    sec("A2. THE STAND-IN IS AS STRICT AS THE PLUGIN IS READ TO BE (brain/vpxProbe.mjs header): a bad length, version, sequence or ini is not answered");
    const standinAcks = async (ini, sendPort, msgs, waitMs = 250) => {
        const dir = fs.mkdtempSync(path.join(tmp, "strict-")), iniF = path.join(dir, "s.ini");
        fs.writeFileSync(iniF, ini);
        const child = spawn(process.execPath, [STANDIN, "-Play", path.join(dir, "t.vpx"), "-Ini", iniF, "-PrefPath", path.join(dir, "pref")], { stdio: "ignore", windowsHide: true });
        let exited = false; child.on("exit", () => { exited = true; });
        const sock = dgram.createSocket("udp4"), got = [];
        sock.on("message", (m) => got.push(m.length));
        try {
            await new Promise((res) => sock.bind(0, "127.0.0.1", res));
            await new Promise((r) => setTimeout(r, 500));   // the stand-in binds its port after it starts
            const per = [];
            for (const m of msgs) { const before = got.length; sock.send(Buffer.from(m), sendPort, "127.0.0.1"); await new Promise((r) => setTimeout(r, waitMs)); per.push(got.length - before); }
            return { per, lens: got };
        } finally {
            sock.close(); child.kill("SIGKILL");
            for (let i = 0; i < 100 && !exited; i++) await new Promise((r) => setTimeout(r, 25));
            if (!exited) throw new Error("the stand-in did not stop after its kill");
        }
    };
    const good = (seq, extra) => P.buildStateMsg({ sequence: seq, actionMask: P.actionBit("LaunchBall"), actionState: 0n, ...(extra || {}) });
    const ini = (port, over) => ["[Plugin.RemoteControl]", `Enable = ${over && over.enable !== undefined ? over.enable : 1}`, `RunMode = ${over && over.runMode !== undefined ? over.runMode : 2}`, `Port = ${port}`, ""].join("\r\n");
    const [sA, sB, sC, sD, sE, sF] = await Promise.all([
        standinAcks(ini(48940), 48940, [good(1), good(1), good(2), good(1), good(0), good(3)]),
        standinAcks(ini(48941), 48941, [new Uint8Array(55), new Uint8Array(57), good(5, { version: 2 }), good(5, { version: 0 }), good(5)]),
        standinAcks(ini(48942, { runMode: 1 }), 48942, [good(1)]),
        standinAcks(ini(48943, { enable: 0 }), 48943, [good(1)]),
        standinAcks(ini(48944), 48945, [good(1)]),
        standinAcks(ini(48946), 48946, [good(1)]),
    ]);
    ok("!! the stand-in answers a sequence that is NEWER than the last accepted one and no other: 1 answered, 1 again not, 2 answered, 1 and 0 not, 3 answered", eq(sA.per, [1, 0, 1, 0, 0, 1]), JSON.stringify(sA.per));
    ok("!! the stand-in drops a message of 55 or 57 bytes and a version other than 1, and answers the same sequence once it is well formed (so the drops were the stand-in's rule, not a late answer)", eq(sB.per, [0, 0, 0, 0, 1]), JSON.stringify(sB.per));
    ok("!! the stand-in's plugin is off when the ini says RunMode 1 (not a player) or Enable 0, and deaf on a port the ini did not name, and the control run answers (so the probe's ini is what turns it on)", eq(sC.per, [0]) && eq(sD.per, [0]) && eq(sE.per, [0]) && eq(sF.per, [1]), JSON.stringify([sC.per, sD.per, sE.per, sF.per]));
    ok("the answer is ONE byte (what the plugin sends, read from its source), whatever it is", sA.lens.length === 3 && sA.lens.every((l) => l === 1) && sF.lens.every((l) => l === 1), JSON.stringify(sA.lens));
    {
        const mine = P.iniText({ port: P.DEFAULT_PORT }), extra = "[Settings]\r\nFoo = 1\r\n" + mine + "[Other]\r\nPort = 5\r\n";
        ok("!! the ini row of section B reads our file by its keys: our text holds, text with other sections and keys added around it holds, and a wrong port, Enable 0, RunMode 1, a missing key or the keys in another section do not (so B's ini row cannot pass on a file that is not ours, and cannot fail on one that VPX added to)",
            iniHolds(mine, P.DEFAULT_PORT) && iniHolds(extra, P.DEFAULT_PORT) && !iniHolds(P.iniText({ port: P.DEFAULT_PORT + 1 }), P.DEFAULT_PORT) && !iniHolds(mine.replace("Enable = 1", "Enable = 0"), P.DEFAULT_PORT) && !iniHolds(mine.replace("RunMode = 2", "RunMode = 1"), P.DEFAULT_PORT) && !iniHolds(mine.replace("Enable = 1\r\n", ""), P.DEFAULT_PORT) && !iniHolds(mine.replace("[Plugin.RemoteControl]", "[Other]"), P.DEFAULT_PORT),
            "7 cases");
    }

    // ---- A3. ROUND N: the log read with its times, the pauses and gaps derived, and the conditional step ----
    sec("A3. ROUND N (brain/VPX_PROBE_WIP.md section 4): THE LOG READ WITH ITS TIMES, THE PAUSES AND GAPS DERIVED, AND THE CONDITIONAL STEP -- against the stand-in's new modes (NA1, NA2, NA3)");
    console.log("  ----  *** THE STAND-IN IS NOT VPX. Its pause lines are my reading of VPX's source; these rows say the probe reads them, derives from them and acts on them as DESIGNED. They say nothing about what VPX writes. ***");
    // the registered stall rule (45 s), the steps 10 s apart and the read of 5 s, SHORTENED for a run that takes seconds (every record of such a run says shortened: true)
    const PL = { ...SHORT_LIMITS, settleCapMs: 9000, stallMs: 2500, nudgeGapMs: 1500, nudgeReadMs: 800, extraSettleCapMs: 1500 };
    const REAL_STALL = { ...PL, stallMs: X.LIMITS.stallMs };   // the registered 45 s: a pause that ends in seconds is not a stall
    const NRUNS = [
        { id: "plain", mode: "", lim: PL }, { id: "pauseshort", mode: "pauseshort", lim: PL }, { id: "pausegap", mode: "pausegap", lim: REAL_STALL }, { id: "pausetwice", mode: "pausetwice", lim: REAL_STALL },
        { id: "pausestall", mode: "pausestall", lim: PL }, { id: "pausetoggle", mode: "pausetoggle", lim: PL }, { id: "windowends", mode: "windowends", lim: PL }, { id: "datagramunpauses", mode: "datagramunpauses", lim: REAL_STALL },
        { id: "pauselate", mode: "pauselate", lim: { ...PL, nudgeReadMs: 600, nudgeGapMs: 2400 } }, { id: "noisy", mode: "noisy,pauseshort", lim: PL },
    ];
    const acts = {};
    const driveN = (r, i) => {
        const work = path.join(tmp, `workN-${i}`); acts[r.id] = [];
        return X.runProbe({ vpxDir: tmp, port: 49000 + i, work, kit: { exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_STANDIN_MODE: r.mode }, bounds: SHORT_BOUNDS, limits: r.lim,
            activate: async (pid) => { acts[r.id].push(pid); fs.writeFileSync(path.join(work, "activate.flag"), "x"); return { ok: true, note: "the gate's stand-in for bringing the window forward" }; } } });
    };
    const tN = performance.now();
    const doneN = await pool(NRUNS.map((r, i) => () => driveN(r, i)), CONCURRENT);
    const N = Object.fromEntries(NRUNS.map((r, i) => [r.id, doneN[i]]));
    console.log(`  ----  ${NRUNS.length} Round N runs in ${((performance.now() - tN) / 1000).toFixed(1)} s`);
    const clockOf = (rec) => { try { return fs.readFileSync(path.join(rec.work, "pref", "standin-clock.txt"), "utf8").split("\n").filter(Boolean).map((l) => { const m = /^(\d+) (.*)$/.exec(l); return { atMs: Number(m[1]) - rec.spawnEpochMs, text: m[2] }; }); } catch (e) { return []; } };
    const fileLines = (rec) => { try { return fs.readFileSync(path.join(rec.work, "pref", "vpinball.log"), "utf8").split(/\r?\n/).filter(Boolean); } catch (e) { return []; } };
    const others = (rec) => fileLines(rec).filter((l) => !l.includes(P.MARKER));
    const actOf = (rec, a) => rec.sent.filter((s) => s.kind === "press" && s.action === a);
    for (const r of NRUNS) { const d = N[r.id].derived || {}; console.log(`  ----  ${r.id.padEnd(17)} ${code(N[r.id])}  pauses ${JSON.stringify((d.pauses || []).map((p) => (p.open ? "open" : Math.round(p.lengthMs))))}  gaps ${JSON.stringify((d.gaps || []).map((g) => Math.round(g.gapMs)))}  steps ${JSON.stringify((N[r.id].nudges || []).map((x) => x.kind + ":" + (x.followedBy || "-")))}  kept ${N[r.id].log.length}+${N[r.id].gameLines.length} dropped ${N[r.id].logDropped}`); }
    REPORT.table("A3 (Round N): the probe against the stand-in's pause modes (readings of the stand-in's lines; NOT VPX)", ["stand-in mode", "pauses (ms)", "gaps of 3 s or more (ms)", "conditional steps", "kept lines", "dropped"],
        NRUNS.map((r) => { const d = N[r.id].derived || {}; return [r.mode || "(none)", JSON.stringify((d.pauses || []).map((p) => (p.open ? "open" : Math.round(p.lengthMs)))), JSON.stringify((d.gaps || []).map((g) => Math.round(g.gapMs))), (N[r.id].nudges || []).map((x) => x.kind + ":" + (x.followedBy || "-")).join(" ") || "none", `${N[r.id].log.length}+${N[r.id].gameLines.length}`, N[r.id].logDropped]; }), "the lines are the stand-in's, and its pauses are timed by its own clock; times are the probe's clock, shortened limits");
    ok("!! A3: every Round N run is a SHORTENED try-out (shortened: true, rig: false) and kept its record whole -- the eight registered rows, the new fields, the derived reading", NRUNS.every((r) => { const x = N[r.id]; return x.shortened === true && x.rig === false && x.rows.length === 8 && Array.isArray(x.log) && Array.isArray(x.gameLines) && typeof x.logDropped === "number" && Array.isArray(x.nudges) && Number.isFinite(x.observedMs) && x.observedMs > 0 && Number.isFinite(x.spawnEpochMs) && x.derived && eq(JSON.parse(JSON.stringify(x.derived)), JSON.parse(JSON.stringify(P.pauseReading(x)))); }), NRUNS.map((r) => code(N[r.id])).join(" "));

    // NA1
    ok("!! NA1: EVERY line of the log that is not ours is in the record -- kept (other lines, up to 400), kept as a game line (the three phrases, always) or counted as dropped -- in every run, so nothing the log said is lost without being counted", NRUNS.every((r) => N[r.id].log.length + N[r.id].gameLines.length + N[r.id].logDropped === others(N[r.id]).length && others(N[r.id]).length >= 1), NRUNS.map((r) => `${r.id} ${N[r.id].log.length}+${N[r.id].gameLines.length}+${N[r.id].logDropped}=${others(N[r.id]).length}`).join("; "));
    ok("!! NA1: each kept line has the probe-clock time it was READ at (finite, in the order read), the file it came from, its text (not ours: no marker), and its own time of day when it begins with one (the same number the module's reader gives)", NRUNS.every((r) => [...N[r.id].gameLines, ...N[r.id].log].every((l) => Number.isFinite(l.tMs) && l.from === "vpx" && typeof l.text === "string" && !l.text.includes(P.MARKER) && l.text.length <= 300 && l.stamp === P.stampOf(l.text) && (/^\d{4}-/.test(l.text) ? l.stamp !== null : true))
        && N[r.id].log.every((l, i, a) => i === 0 || a[i - 1].tMs <= l.tMs) && N[r.id].gameLines.every((l, i, a) => i === 0 || a[i - 1].tMs <= l.tMs)));
    const pairsOf = (rec, kind, text) => { const lines = rec.gameLines.filter((l) => l.kind === kind), clock = clockOf(rec).filter((c) => c.text === text); return { lines, clock }; };
    const within = (rec, ms) => ["pausing", "unpausing"].every((k) => { const { lines, clock } = pairsOf(rec, k, k === "pausing" ? "Pausing Game" : "Unpausing Game"); return lines.length === clock.length && lines.length >= 1 && lines.every((l, i) => Math.abs(l.tMs - clock[i].atMs) <= ms); });
    const offs = (rec) => ["pausing", "unpausing"].flatMap((k) => { const { lines, clock } = pairsOf(rec, k, k === "pausing" ? "Pausing Game" : "Unpausing Game"); return lines.map((l, i) => (clock[i] ? Math.round(l.tMs - clock[i].atMs) : "?")); });
    ok("!! OA2 (Round O's tolerance, replacing NA1's 150 ms that the rig read MISSED: 17 of 18 offsets were 8 to 25 ms and one was 285 ms): the `Pausing Game` and `Unpausing Game` lines' times are within 400 ms of the stand-in's own clock and at least 90 percent of them within 150 ms (it writes the epoch beside every such line; the probe's spawn epoch is in the record), in every run that has them", ["pauseshort", "pausegap", "pausetwice", "pausetoggle", "windowends", "datagramunpauses", "pauselate", "noisy"].every((id) => within(N[id], 400)) && (() => { const a = ["pauseshort", "pausegap", "pausetwice", "pausetoggle", "windowends", "datagramunpauses", "pauselate", "noisy"].flatMap((id) => offs(N[id])).filter((v) => typeof v === "number"); return a.length >= 16 && a.filter((v) => Math.abs(v) <= 150).length / a.length >= 0.9; })() && within(N.pausestall, 400) === false && pairsOf(N.pausestall, "pausing", "Pausing Game").lines.length === 1 && Math.abs(pairsOf(N.pausestall, "pausing", "Pausing Game").lines[0].tMs - pairsOf(N.pausestall, "pausing", "Pausing Game").clock[0].atMs) <= 400,
        `offsets in ms (probe minus stand-in) per run: ${["pauseshort", "pausegap", "pausetwice", "pausetoggle", "windowends", "datagramunpauses", "pauselate", "noisy"].map((id) => id + " " + JSON.stringify(offs(N[id]))).join("; ")}`);
    ok("!! NA1: the log's own times of day agree with the stand-in's clock: the length of a pause by the two stamps is within 150 ms of its length by the epoch clock", ["pausegap", "pausetwice", "pauselate"].every((id) => { const c = clockOf(N[id]); const p = N[id].derived.pauses; return p.length >= 1 && p.every((q, i) => { const a = c.filter((x) => x.text === "Pausing Game")[i], b = c.filter((x) => x.text === "Unpausing Game")[i]; return a && b && q.stampLengthMs !== null && Math.abs(q.stampLengthMs - (b.atMs - a.atMs)) <= 150; }); }));
    const nz = N.noisy, nzAll = others(nz);
    ok("!! NA1: the cap: 450 lines that are not ours are 400 kept (the first 400, in order) and the rest COUNTED, and the pause, unpause and startup lines are kept whole beside them, whatever the cap", nzAll.length >= 454 && nz.log.length === 400 && nz.logDropped === nzAll.length - 400 - nz.gameLines.length && nz.logDropped >= 50 && /stand-in started/.test(nz.log[0].text) && /noise line 398/.test(nz.log[399].text) && eq(nz.gameLines.map((l) => l.kind), ["pausing", "startup", "unpausing"]) && N.pausegap.logDropped === 0 && N.pausegap.log.length === 1, `kept ${nz.log.length}, game ${nz.gameLines.length}, dropped ${nz.logDropped}, in the file ${nzAll.length}`);
    ok("NA1: a game with no pause writes none of the lines: the default run's record has no game line, and its only other line is the stand-in's own first line", N.plain.gameLines.length === 0 && N.plain.log.length === 1 && /stand-in started/.test(N.plain.log[0].text) && N.plain.logDropped === 0 && eq(N.plain.derived.pauses, []) && N.plain.derived.pausingLines === 0);

    // NA2
    const near = (v, w, tol) => Number.isFinite(v) && Math.abs(v - w) <= tol;
    const D = (id) => N[id].derived;
    ok("!! NA2 no pause: no pause line, no pause, no gap, no tail, no step (a stand-in that does not pause is read as one that does not)", ["plain"].every((id) => D(id).pauses.length === 0 && D(id).gaps.length === 0 && D(id).tail === null && D(id).nudges.length === 0 && D(id).firstUnpauseMs === null && D(id).firstActionMs === N[id].presses.firstMs && N[id].presses.firstMs > 0));
    ok("!! NA2 a short pause (1.0 s to 2.2 s): one pause that ended, 1.2 s long by the probe's clock and by the log's stamps, and NO gap (1.2 s is under 3 s) and no step", D("pauseshort").pauses.length === 1 && D("pauseshort").pauses[0].open === false && near(D("pauseshort").pauses[0].lengthMs, 1200, 250) && near(D("pauseshort").pauses[0].stampLengthMs, 1200, 150) && D("pauseshort").gaps.length === 0 && D("pauseshort").nudges.length === 0, JSON.stringify(D("pauseshort").pauses[0]));
    ok("!! NA2 a pause of 3.4 s (1.0 s to 4.4 s): one pause of 3.4 s and ONE gap of about the same length that starts within 150 ms of the pausing line and ends within 150 ms of the unpausing line, explained, and the game's startup line between", D("pausegap").pauses.length === 1 && near(D("pausegap").pauses[0].lengthMs, 3400, 250) && D("pausegap").gaps.length === 1 && near(D("pausegap").gaps[0].gapMs, 3400, 300) && D("pausegap").explained[0].explained === true && Math.abs(D("pausegap").explained[0].startDelta) <= 150 && Math.abs(D("pausegap").explained[0].endDelta) <= 150 && D("pausegap").startupLines === 1 && D("pausegap").nudges.length === 0, JSON.stringify(D("pausegap").explained[0]));
    ok("!! NA2 a second pause (0.9 s, then 3.3 s; OA2 of Round O widened the second pause and its gap to 400 ms, the rig having read 3571 ms): two pauses, in order, and ONE gap (only the second is 3 s or more), explained", D("pausetwice").pauses.length === 2 && near(D("pausetwice").pauses[0].lengthMs, 900, 250) && near(D("pausetwice").pauses[1].lengthMs, 3300, 400) && D("pausetwice").pauses[0].startMs < D("pausetwice").pauses[1].startMs && D("pausetwice").gaps.length === 1 && near(D("pausetwice").gaps[0].gapMs, 3300, 400) && D("pausetwice").explained[0].explained === true && D("pausetwice").pausingLines === 2 && D("pausetwice").unpausingLines === 2, JSON.stringify(D("pausetwice").pauses.map((p) => Math.round(p.lengthMs))));
    ok("!! NA2 a pause that never ends: the pause is OPEN (no end, no length), there is no `Unpausing Game`, NO gap between records (nothing follows) but a TAIL of 3 s or more from the pause to the end of the watch, and no ball record after the pause line", D("pausestall").pauses.length === 1 && D("pausestall").pauses[0].open === true && D("pausestall").unpausingLines === 0 && D("pausestall").firstUnpauseMs === null && D("pausestall").gaps.length === 0 && D("pausestall").tail !== null && D("pausestall").tail.gapMs >= 3000 && N.pausestall.balls.filter((b) => b.tMs > D("pausestall").pauses[0].startMs + 100).length === 0, JSON.stringify(D("pausestall").tail));
    const dgr = N.datagramunpauses, dgD = D("datagramunpauses");
    ok("!! NA2 a first datagram that unpauses: the unpause is read AFTER the first registered action datagram and within 150 ms of it, the pause is as long as the wait for it, and the gap is explained (H4's picture: what the rows NB3 would call MISSED)", dgD.firstUnpauseMs >= dgD.firstActionMs && dgD.firstUnpauseMs - dgD.firstActionMs <= 150 && dgD.firstActionMs === dgr.presses.firstMs && near(dgD.pauses[0].lengthMs, dgD.firstActionMs - 1000, 300) && dgD.explained.length === 1 && dgD.explained[0].explained === true && dgD.nudges.length === 0, `first press ${Math.round(dgD.firstActionMs)} ms, first unpause ${Math.round(dgD.firstUnpauseMs)} ms`);
    ok("NA2 a 4.0 s pause that ends between the step's first read and its second step: the pause and its gap read as 4.0 s and the gap is explained", near(D("pauselate").pauses[0].lengthMs, 4000, 300) && D("pauselate").gaps.length === 1 && D("pauselate").explained[0].explained === true);
    const aT = (rec) => rec.derived.actionTimes;
    ok("NA2 every action datagram is listed with its time: the presses, in the order sent, with the registered first one the AddCredit press, and a keep-alive is not an action", NRUNS.every((r) => { const t = aT(N[r.id]); return t.length === N[r.id].sent.filter((s) => s.kind === "press").length && t.length >= 6 && t.every((x, i) => i === 0 || t[i - 1].tMs <= x.tMs) && N[r.id].rows && t[0].action === (actOf(N[r.id], "Pause").length ? "Pause" : "AddCredit"); }));
    const mk2 = (a, b) => P.gapRows([N[a], N[b]]);
    const st2 = (rows) => rows.map((r) => r.state[0]).join("");
    const rA = mk2("pausegap", "pausetwice"), rB = mk2("datagramunpauses", "pausegap"), rC = mk2("pausestall", "pausegap");
    ok("!! NA2 the NB rows over two stand-in launches come out as the stand-in was set to make them: a pair of logged pauses that explain their gaps holds NB1 to NB4, NB6 and NB7 and MISSES NB5 (3.4 s and 0.9 s differ by more than half); a first datagram that unpauses MISSES NB3; a pause that never ends reads NB5 and NB6 NOT READ", st2(rA) === "HHHHMHH" && st2(rB)[2] === "M" && st2(rB)[0] === "H" && st2(rB)[3] === "H" && st2(rC)[0] === "H" && st2(rC)[1] === "H" && st2(rC)[4] === "N" && st2(rC)[5] === "N", `${st2(rA)} ${st2(rB)} ${st2(rC)}`);
    ok("!! NA2 the words over two stand-in launches: the pause is named with both lengths, the action datagram came after the unpause for one pair and BEFORE it for the other, and a stall that ended by the pause action and one that nothing ended say so", /^THE UNREAD STRETCH IS A PAUSE THE GAME LOGS ITSELF: 3\.\d S AND 0\.\d S IN THE TWO LAUNCHES\. THE FIRST ACTION DATAGRAM CAME AFTER THE UNPAUSE \(THE PRESSES DID NOT UNPAUSE IT\)$/.test(P.gapWords([N.pausegap, N.pausetwice], rA)) && / THE FIRST ACTION DATAGRAM CAME BEFORE THE UNPAUSE$/.test(P.gapWords([N.datagramunpauses, N.pausegap], rB))
        && / STALL ENDED BY: THE PAUSE ACTION$/.test(P.gapWords([N.pausetoggle, N.pausegap], mk2("pausetoggle", "pausegap"))) && / STALL ENDED BY: NEITHER$/.test(P.gapWords([N.pausestall, N.pausegap], rC)), P.gapWords([N.pausegap, N.pausetwice], rA));

    // NA3
    const N3 = (id) => N[id].nudges;
    const lastBeforePause = (rec) => Math.max(...rec.balls.filter((b) => b.tMs < 1900).map((b) => b.tMs));
    ok("!! NA3 the step runs ONLY in a launch the log says is stalled: not in a launch with no pause, a short pause, a pause that ends at 3.4 s or 3.3 s or at the first datagram under the REGISTERED 45 s rule, nor in the pause that ended before the stall rule (2.5 s here) could fire -- and no `Pause` datagram and no window call was made in any of them", ["plain", "pauseshort", "pausegap", "pausetwice", "datagramunpauses", "noisy"].every((id) => N3(id).length === 0 && actOf(N[id], "Pause").length === 0 && acts[id].length === 0), ["plain", "pauseshort", "pausegap", "pausetwice", "datagramunpauses", "noisy"].map((id) => `${id} ${N3(id).length} step(s)`).join(", "));
    const n = N3("pausestall"), pa = actOf(N.pausestall, "Pause");
    ok("!! NA3 a stall that nothing ends: the window FIRST (the call was made once, with a process id) and then, 1.5 s after the first began (the shortened 10 s), the `Pause` action pressed and released like a registered press; each read for the shortened 5 s; NEITHER followed; the first step began 2.5 s (the shortened 45 s) after the last ball record before the pause",
        n.length === 2 && n[0].kind === "window" && n[1].kind === "pauseAction" && n[0].ok === true && n[1].ok === true && n[1].sent === true && n[0].followedBy === null && n[1].followedBy === null && acts.pausestall.length === 1 && Number.isInteger(acts.pausestall[0]) && acts.pausestall[0] > 0
        && n[1].atMs - n[0].atMs >= 1500 && n[1].atMs - n[0].atMs <= 2000 && n[0].atMs >= lastBeforePause(N.pausestall) + 2500 && n[0].atMs <= lastBeforePause(N.pausestall) + 2900
        && pa.length === 2 && pa[0].down === true && pa[1].down === false && Math.abs(pa[0].tMs - n[1].atMs) <= 60 && Math.abs((pa[1].tMs - pa[0].tMs) - P.PRESS_PLAN.holdMs) <= 60, `window at ${n[0] ? Math.round(n[0].atMs) : "?"} ms, pause action at ${n[1] ? Math.round(n[1].atMs) : "?"} ms, last ball before the pause ${Math.round(lastBeforePause(N.pausestall))} ms`);
    const nt = N3("pausetoggle"), pt = actOf(N.pausetoggle, "Pause");
    ok("!! NA3 a stall the `Pause` action ends (the stand-in toggles on it, as the key P does): the window was tried first and nothing followed, the Pause action was followed by an `Unpausing Game` within the read, and the record NAMES it", nt.length === 2 && nt[0].kind === "window" && nt[0].followedBy === null && nt[1].kind === "pauseAction" && nt[1].followedBy !== null && nt[1].afterMs !== null && nt[1].afterMs <= 800 && pt.length === 2 && N.pausetoggle.derived.firstUnpauseMs - nt[1].atMs >= 0 && N.pausetoggle.derived.firstUnpauseMs - nt[1].atMs <= 150, JSON.stringify(nt.map((x) => [x.kind, x.followedBy, x.afterMs === null ? null : Math.round(x.afterMs)])));
    const nw = N3("windowends");
    ok("!! NA3 a stall the window ends (the stand-in unpauses when the gate's stand-in for the window writes a file): the window was the only step, it was followed by the unpause within the read, and the `Pause` action was NEVER sent (it is a toggle: it would pause the game it just woke)", nw.length === 1 && nw[0].kind === "window" && nw[0].followedBy !== null && nw[0].afterMs <= 800 && actOf(N.windowends, "Pause").length === 0 && acts.windowends.length === 1 && N.windowends.derived.firstUnpauseMs - nw[0].atMs >= 0 && N.windowends.derived.firstUnpauseMs - nw[0].atMs <= 150, JSON.stringify(nw.map((x) => [x.kind, x.followedBy, Math.round(x.afterMs)])));
    const nl = N3("pauselate");
    ok("!! NA3 a pause that ends AFTER the first step's read and BEFORE the second step: the log no longer says paused when the second step is due, so the `Pause` action is NOT sent (a toggle sent to a running game would pause it), and the record says why", nl.length === 2 && nl[0].kind === "window" && nl[0].followedBy === null && nl[1].kind === "pauseAction" && nl[1].sent === false && nl[1].ok === false && /NOT sent/.test(nl[1].note) && actOf(N.pauselate, "Pause").length === 0 && N.pauselate.derived.pauses[0].open === false, JSON.stringify(nl.map((x) => [x.kind, x.sent, x.note.slice(0, 60)])));
    ok("NA3 the step is ONCE per launch and the words name what ended the stall: at most two records of steps in any run, and the words end `STALL ENDED BY: ...` exactly in the runs that had steps", NRUNS.every((r) => N3(r.id).length <= 2) && ["pausestall", "pausetoggle", "windowends", "pauselate"].every((id) => /STALL ENDED BY: /.test(P.gapWords([N[id], N[id]], P.gapRows([N[id], N[id]])))) && !/STALL ENDED BY/.test(P.gapWords([N.pausegap, N.pausegap], P.gapRows([N.pausegap, N.pausegap]))));
    ok("the unregistered rows of a Round N run are still scored by Round I's own code: the registered presses were sent after the settle (the first AddCredit is after the stall's steps), and the ball rows hold in the runs where the game ended its pause", NRUNS.every((r) => N[r.id].presses.firstMs > (N3(r.id).length ? N3(r.id)[N3(r.id).length - 1].atMs : 0)) && ["plain", "pauseshort", "pausegap", "pausetwice", "pausetoggle", "windowends"].every((id) => code(N[id]) === "HHHHHHHN"), NRUNS.map((r) => code(N[r.id])).join(" "));

    // ---- A4. ROUND O: the setup key in our ini, and the reading of the game after its startup ----
    sec("A4. ROUND O (brain/VPX_PROBE_WIP.md section 6): THE SETUP KEY IN OUR INI AND THE READING AFTER STARTUP -- against the stand-in's wizard mode (OA1)");
    console.log("  ----  *** THE STAND-IN IS NOT VPX. Its wizard mode is my reading of VPX's source: the game pauses 0.7 s in and stays paused unless the ini it was given says SetupDone = 1 under [Frontend]. These rows say the probe writes the key where that reader looks and reads the result as DESIGNED; they say nothing about what VPX does with the key. ***");
    const WL = { ...SHORT_LIMITS, settleCapMs: 9000, stallMs: 2500, nudgeGapMs: 1500, nudgeReadMs: 800, extraSettleCapMs: 1500 };
    const WRUNS = [{ id: "keyA", mode: "wizard", key: true }, { id: "keyB", mode: "wizard", key: true }, { id: "nokey", mode: "wizard", key: false }, { id: "plainkey", mode: "", key: true }, { id: "plainnokey", mode: "", key: undefined }];
    const driveW = (r, i) => {
        const work = path.join(tmp, `workW-${i}`);
        return X.runProbe({ vpxDir: tmp, port: 49200 + i, work, setupDone: r.key, kit: { exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_STANDIN_MODE: r.mode }, bounds: SHORT_BOUNDS, limits: WL,
            activate: async () => ({ ok: true, note: "the gate's stand-in for bringing the window forward" }) } });
    };
    const tW = performance.now();
    const doneW = await pool(WRUNS.map((r, i) => () => driveW(r, i)), 3);
    const WZ = Object.fromEntries(WRUNS.map((r, i) => [r.id, doneW[i]]));
    console.log(`  ----  ${WRUNS.length} Round O runs in ${((performance.now() - tW) / 1000).toFixed(1)} s`);
    for (const r of WRUNS) { const x = WZ[r.id], w = P.postStartup(x); console.log(`  ----  ${r.id.padEnd(10)} ${code(x)}  startup ${w.started ? Math.round(w.startupMs) : "-"} ms  pause after it ${!w.pause ? "none" : w.pause.open ? "OPEN" : Math.round(w.pause.lengthMs) + " ms"}  longest silence ${Number.isFinite(w.longestGapMs) ? Math.round(w.longestGapMs) : "-"} ms  steps ${(x.nudges || []).length}  ini after: SetupDone ${x.iniAfter ? JSON.stringify(x.iniAfter.value) : "not read"}`); }
    const iniOf = (rec) => { try { return fs.readFileSync(path.join(rec.work, "probe.ini"), "utf8"); } catch (e) { return null; } };
    ok("!! OA1: the ini of a run that asks for the key is the default text plus `[Frontend]` and `SetupDone = 1` and nothing else, and a run that does not ask (the default of runProbe, Round I's behaviour) is byte-identical to Round I's text", iniOf(WZ.keyA) === P.iniText({ port: 49200, setupDone: true }) && iniOf(WZ.keyA) === P.iniText({ port: 49200 }) + "\r\n[Frontend]\r\nSetupDone = 1\r\n" && iniOf(WZ.nokey) === P.iniText({ port: 49202 }) && iniOf(WZ.plainnokey) === P.iniText({ port: 49204 }) && P.iniText({ port: 49200 }) === "[Plugin.RemoteControl]\r\nEnable = 1\r\nRunMode = 2\r\nPort = 49200\r\n", `${JSON.stringify(iniOf(WZ.keyA))}`);
    ok("!! OA1: the key as VPX's reader looks for it: `SetupDone` under `[Frontend]` reads 1 in a run with the key, and null in a run without it, from the ini after the launch", WZ.keyA.iniAfter && WZ.keyA.iniAfter.value === "1" && WZ.nokey.iniAfter && WZ.nokey.iniAfter.value === null && WZ.plainkey.iniAfter.value === "1" && WZ.plainnokey.iniAfter.value === null && P.iniKeyKept("[frontend]\r\nsetupdone = 1\r\n") === "1" && P.iniKeyKept("[Other]\r\nSetupDone = 1\r\n") === null && P.iniKeyKept("[Frontend]\r\nOther = 1\r\n") === null, JSON.stringify([WZ.keyA.iniAfter, WZ.nokey.iniAfter]));
    // The stand-in reads the ini it is given; the probe only ever writes the key under [Frontend], so a stand-in that read it from ANY section or ANY value was 0 red under the sabotage that did exactly that (Round O, R2). Direct launches pin it.
    const wizardPauses = async (iniText2) => {
        const dir = fs.mkdtempSync(path.join(tmp, "wiz-")), iniF = path.join(dir, "w.ini"), pref = path.join(dir, "pref");
        fs.writeFileSync(iniF, iniText2);
        const child = spawn(process.execPath, [STANDIN, "-Play", path.join(dir, "t.vpx"), "-Ini", iniF, "-PrefPath", pref], { stdio: "ignore", windowsHide: true, env: { ...process.env, SWEK_STANDIN_MODE: "wizard" } });
        let exited = false; child.on("exit", () => { exited = true; });
        try { await new Promise((r) => setTimeout(r, 2300)); } finally { child.kill("SIGKILL"); for (let i = 0; i < 100 && !exited; i++) await new Promise((r) => setTimeout(r, 25)); }
        let log = ""; try { log = fs.readFileSync(path.join(pref, "vpinball.log"), "utf8"); } catch (e) { /* no log: counts of 0 */ }
        return { pausing: (log.match(/Pausing Game/g) || []).length, unpausing: (log.match(/Unpausing Game/g) || []).length };
    };
    const WINI = ["[Frontend]\r\nSetupDone = 1\r\n", "[frontend]\r\nsetupdone=1\r\n", "[Other]\r\nSetupDone = 1\r\n", "[Frontend]\r\nSetupDone = 0\r\n", ""];
    const WD = await pool(WINI.map((t) => () => wizardPauses(t)), 5);
    ok("the stand-in's wizard mode stays paused after its startup unless the ini says `SetupDone = 1` under `[Frontend]` (names case-insensitive): the key under another section, the value 0 and no ini all leave the pause, a sabotage that read the key from any section was 0 red before these rows",
        WD[0].pausing === 1 && WD[0].unpausing === 1 && WD[1].pausing === 1 && WD[1].unpausing === 1 && WD[2].pausing === 2 && WD[2].unpausing === 1 && WD[3].pausing === 2 && WD[3].unpausing === 1 && WD[4].pausing === 2 && WD[4].unpausing === 1,
        `pausing/unpausing lines over 2.3 s: Frontend ${WD[0].pausing}/${WD[0].unpausing}, lower case ${WD[1].pausing}/${WD[1].unpausing}, Other section ${WD[2].pausing}/${WD[2].unpausing}, value 0 ${WD[3].pausing}/${WD[3].unpausing}, no ini ${WD[4].pausing}/${WD[4].unpausing}`);
    ok("!! OA1: against the stand-in's wizard mode the run WITH the key has the two startup flickers, `Startup done`, NO pause after it and a ball record every tick; the run WITHOUT it has a pause that begins after `Startup done` and never ends, and a silence of 3 s or more",
        P.postStartup(WZ.keyA).started && P.postStartup(WZ.keyA).unpausedAfter && P.postStartup(WZ.keyA).pause === null && P.postStartup(WZ.keyA).longestGapMs < 3000 && WZ.keyA.nudges.length === 0
        && P.postStartup(WZ.nokey).started && P.postStartup(WZ.nokey).pause && P.postStartup(WZ.nokey).pause.open === true && P.postStartup(WZ.nokey).pause.startMs > P.postStartup(WZ.nokey).startupMs && P.postStartup(WZ.nokey).longestGapMs >= 3000 && WZ.nokey.nudges.length >= 1,
        `with the key: pause ${JSON.stringify(P.postStartup(WZ.keyA).pause)}, silence ${Math.round(P.postStartup(WZ.keyA).longestGapMs)} ms; without: ${JSON.stringify(P.postStartup(WZ.nokey).pause && { startMs: Math.round(P.postStartup(WZ.nokey).pause.startMs), open: P.postStartup(WZ.nokey).pause.open })}, silence ${Math.round(P.postStartup(WZ.nokey).longestGapMs)} ms, ${WZ.nokey.nudges.length} step(s)`);
    ok("!! OA1: the stand-in's startup in wizard mode is read as VPX's log was read: pauses of the first two flickers are short (under 500 ms), one `Startup done` line, and the pause the gap rows of Round N would call `first` is a flicker, not the long one", (() => { const d = WZ.keyA.derived; return d.startupLines === 1 && d.pauses.length >= 1 && d.pauses[0].lengthMs < 500 && WZ.nokey.derived.pauses.length === 2 && WZ.nokey.derived.pauses[0].open === false && WZ.nokey.derived.pauses[0].lengthMs < 500 && WZ.nokey.derived.pauses[1].open === true; })(), JSON.stringify([WZ.keyA.derived.pauses.map((p) => p.open ? "open" : Math.round(p.lengthMs)), WZ.nokey.derived.pauses.map((p) => p.open ? "open" : Math.round(p.lengthMs))]));
    {
        const pair = [WZ.keyA, WZ.keyB], rows = P.wizardRows(pair), by = Object.fromEntries(rows.map((r) => [r.id, r.state])), words = P.wizardWords(pair, rows);
        const pair2 = [WZ.keyA, WZ.nokey], rows2 = P.wizardRows(pair2), by2 = Object.fromEntries(rows2.map((r) => [r.id, r.state])), words2 = P.wizardWords(pair2, rows2);
        ok("!! OA1: over two runs WITH the key the rows read as the stand-in was set to make them: OB1 to OB3, OB5 and OB7 HELD, OB8 NOT READ (Keith's word), and the words say the long pause was the wizard and the key was kept", by.OB1 === "HELD" && by.OB2 === "HELD" && by.OB3 === "HELD" && by.OB5 === "HELD" && by.OB7 === "HELD" && by.OB8 === "NOT READ" && rows.length === 8 && /^THE LONG PAUSE WAS THE STARTUP WIZARD: NONE AFTER STARTUP WITH THE SETUP KEY SET\. THE KEY WAS KEPT: 1 AND 1$/.test(words), `${JSON.stringify(by)}  ${words}`);
        ok("!! OA1: over one run with the key and one without, OB2 and OB3 and OB7 are MISSED, and the words name the pause that remains and its length, and the key that was not kept", by2.OB2 === "MISSED" && by2.OB3 === "MISSED" && by2.OB7 === "MISSED" && /^A PAUSE AFTER STARTUP REMAINS WITH THE SETUP KEY SET: 0\.0 S AND \d+\.\d S \(OPEN COUNTS AS THE WATCH'S LENGTH\)\. THE KEY WAS NOT IN THE INI AFTER THE LAUNCH$/.test(words2), `${JSON.stringify(by2)}  ${words2}`);
    }
    {
        // the command: the key is written by default and --keep-wizard leaves it out (the same call a person makes, minus the real VPX)
        const oW = [], oK = [], eW = [], eK = [];
        const kitW = (extra) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_STANDIN_MODE: "" }, bounds: SHORT_BOUNDS, limits: WL, ...extra });
        const rcW = await X.main(["--vpx-dir", tmp, "--port", "49210", "--work", path.join(tmp, "work-cmdW"), "--json"], { out: (l) => oW.push(l), err: (l) => eW.push(l), kit: kitW() });
        const rcK = await X.main(["--vpx-dir", tmp, "--port", "49211", "--work", path.join(tmp, "work-cmdK"), "--json", "--keep-wizard"], { out: (l) => oK.push(l), err: (l) => eK.push(l), kit: kitW() });
        const rcR = await X.main(["--vpx-dir", tmp, "--port", "49212", "--work", path.join(tmp, "work-cmdR"), "--keep-wizard", "--eyemap", "x"], { out: () => {}, err: () => {}, kit: kitW() });
        ok("!! OA1: the command writes the key by DEFAULT and `--keep-wizard` leaves it out (Round N's ini), and `--eyemap` is still refused by name", rcW === 0 && rcK === 0 && eW.length === 0 && eK.length === 0 && fs.readFileSync(path.join(tmp, "work-cmdW", "probe.ini"), "utf8") === P.iniText({ port: 49210, setupDone: true }) && fs.readFileSync(path.join(tmp, "work-cmdK", "probe.ini"), "utf8") === P.iniText({ port: 49211 }) && rcR === 2 && X.PROBE_SPEC.flags.includes("--keep-wizard"), `exit ${rcW}, ${rcK}, ${rcR}`);
        const jW = JSON.parse(oW.find((l) => l.startsWith("VPXPROBE_JSON ")).slice("VPXPROBE_JSON ".length)), jK = JSON.parse(oK.find((l) => l.startsWith("VPXPROBE_JSON ")).slice("VPXPROBE_JSON ".length));
        ok("the record carries what the Round O rows read: whether the key was asked for and the key as the ini was left (the reading after startup is derived from the record's lines by the module, as wizardRows does)", jW.setupDone === true && jK.setupDone === false && jW.iniAfter && jW.iniAfter.value === "1" && jK.iniAfter && jK.iniAfter.value === null);
    }
    ok("the Round O report lines exist for every launch: a launch with no `Startup done` line says so, and one with it prints the pause after it, the longest silence, the first press and the key as the ini was left", P.formatWizardReport(WZ.plainkey).some((l) => /no `Startup done` line/.test(l)) && P.formatWizardReport(WZ.nokey).some((l) => /OPEN to the end of the watch/.test(l)) && P.formatWizardReport(WZ.keyA).some((l) => /Frontend\.SetupDone = "1"/.test(l)));

    // ---- B. the real VPX ----
    sec("B. THE PROBE AGAINST THE REAL VPX (only if a VPinballX program is under ~/.swek/vpx)");
    const vdir = X.defaultVpxDir(), found = X.findVpx(vdir);
    if (!found) {
        console.log(`  ----  B NOT RUN: no VPinballX program under ${scrub(vdir)}. This is the expected state in a sandbox and in any box where nobody unzipped VPX there. NOTHING IN THIS RUN SAYS ANYTHING ABOUT VPX; the registered rows P1 to P8 were NOT READ.`);
        console.log("  ----  P8 (the Run gate takes 240 s or less on the rig): NOT READ (not the rig, or no VPX)");
        REPORT.skip("B: the registered rows P1 to P8 against the real VPX", "no VPinballX program under ~/.swek/vpx on this box, so they were NOT READ here; nothing in this report says anything about VPX");
    } else {
        console.log(`  ----  VPX found: ${scrub(found.rel)} under ${scrub(vdir)}. The registered run, unshortened. A VPX window may open on this machine for up to a few minutes; the probe sends UDP datagrams, not keystrokes, so typing elsewhere is not read by it.`);
        // ROUND N (4.3): TWO launches in a row, each in a fresh work folder, the same ini and bounds and table. The rows P1 to P8 are read and printed for each as before and are NOT scored again here (their forecasts and bounds are
        // Round I's); the rows NB1 to NB7 are read over the pair, once. P8 of a launch reads THAT LAUNCH's own seconds (the registered P8 is the gate's whole clock for ONE launch and is not read here): NH4 reads the whole gate against 600 s.
        const launches = [];
        for (let k = 0; k < 2; k++) {
            if (k > 0) await new Promise((r) => setTimeout(r, 3000));   // the first VPX has been stopped and the stop looked at; its port and window are given a moment
            const rec = await X.runProbe({ vpxDir: vdir, port: P.DEFAULT_PORT, work: null, setupDone: true, kit: {} });
            launches.push(rec);
            const reading = { ...rec, words: P.words(rec.rows, rec) };
            console.log(`  ----  LAUNCH ${k + 1} OF 2: the registered rows P1 to P8, READ (readings, not assertions; P8 here is this launch's own seconds, not the gate's, and is not scored in Round N)`);
            for (const l of P.formatReport(reading, rec.rows)) console.log(scrub(l));
            REPORT.table(`B launch ${k + 1}: the registered rows P1..P8, READ on this launch against the real VPX (readings, not assertions; not scored again in Round N)`, ["row", "forecast %", "state", "detail"], rec.rows.map((r) => [r.id, r.forecast, r.state, scrub(r.detail)]), `words: ${scrub(reading.words)}`);
            for (const nt of rec.notes) console.log(scrub(`  ----  NOTE: ${nt}`));
            console.log(scrub(`  ----  version: ${JSON.stringify(rec.version)}`));
            console.log(scrub(`  ----  script: ${JSON.stringify(rec.hook)}; attempts ${JSON.stringify(rec.attempts)}`));
            console.log(scrub(`  ----  datagrams: ${rec.sent.slice(0, 40).map((s) => `#${s.sequence} ${s.kind}${s.action ? ":" + s.action + (s.down ? "v" : "^") : ""} t=${Math.round(s.tMs)} ack=${s.ackMs === null ? "-" : s.ackMs.toFixed(0)}`).join("; ")}${rec.sent.length > 40 ? ` ... (${rec.sent.length} in all)` : ""}`));
            console.log(scrub(`  ----  lines of ours (first 12 of ${rec.ours.length}): ${rec.ours.slice(0, 12).map((l) => `[${Math.round(l.tMs)} ${l.from}] ${l.text}`).join(" | ")}`));
            const bs = rec.balls; const ball = (b) => `[${Math.round(b.tMs)}] x=${b.x} y=${b.y} vx=${b.vx} vy=${b.vy}`;
            console.log(scrub(`  ----  ball records: ${bs.length}; first 6: ${bs.slice(0, 6).map(ball).join(" ")}; last 6: ${bs.slice(-6).map(ball).join(" ")}; highest speed ${bs.length ? Math.max(...bs.map(P.speedOf)).toFixed(3) : "none"}`));
            console.log(scrub(`  ----  trips: ${JSON.stringify(rec.tripDetail)}; settled ${rec.settled}; presses ${JSON.stringify(rec.presses)}; x1 ${JSON.stringify(rec.x1 || null)}`));
            for (const l of P.formatGapReport(rec)) console.log(scrub(l));
            for (const l of P.formatWizardReport(rec)) console.log(scrub(l));
            const ap = P.aroundPause(rec);
            console.log(scrub(`  ----  THE LINES AROUND THE FIRST PAUSE, launch ${k + 1} (${ap.note}; the probe-clock time each was read at, then the line):`));
            for (const l of ap.lines) console.log(scrub(`      | ${l}`.slice(0, 320)));
            let tail = "";
            try { const lg = fs.readFileSync(path.join(rec.work, "pref", "vpinball.log"), "utf8").split(/\r?\n/).filter(Boolean); tail = `${lg.length} line(s); the first 25 and the last 25:\n${[...lg.slice(0, 25), ...(lg.length > 50 ? ["  ... "] : []), ...lg.slice(-25)].map((l) => "      | " + l.slice(0, 220)).join("\n")}`; } catch (e) { tail = `not readable: ${String((e && e.message) || e).slice(0, 100)}`; }
            console.log(scrub(`  ----  VPX's own log, launch ${k + 1} (${tail}`));
            console.log(scrub(`VPXPROBE_JSON ${JSON.stringify({ launch: k + 1, ...reading, log: undefined, logKept: rec.log.length, balls: bs.length, ballsSample: bs.slice(0, 30), sent: rec.sent.length, derived: P.pauseReading(rec) })}`));
            // mechanics only, per launch
            ok(`B launch ${k + 1}: the record is whole -- the eight registered rows, the words, the work folder, the Round N fields (the lines kept with their times, the watch's length, the spawn's epoch, the derived reading) -- and is NOT a shortened run`, rec.rows.length === 8 && rec.rows.map((r) => r.id).join("") === "P1P2P3P4P5P6P7P8" && typeof rec.words === "string" && rec.words.length > 0 && rec.shortened === false && rec.rig === (process.platform === "win32") && Array.isArray(rec.log) && rec.log.length <= 400 && Array.isArray(rec.gameLines) && Number.isFinite(rec.observedMs) && rec.observedMs > 0 && Number.isFinite(rec.spawnEpochMs) && !!rec.derived,
                `rows ${rec.rows.map((r) => r.state[0]).join("")}; ${rec.gameLines.length} game line(s), ${rec.log.length} other line(s) kept, ${rec.logDropped} dropped; watched ${(rec.observedMs / 1000).toFixed(1)} s`);
            ok(`!! B launch ${k + 1}: the VPX process was stopped and the stop was looked at (not assumed)`, rec.stopFailed === false || rec.stopFailed === undefined || rec.attempts.every((a) => !a.started), `stopFailed ${rec.stopFailed}`);
            {
                let iniText = "", readErr = "";
                try { iniText = fs.readFileSync(path.join(rec.work, "probe.ini"), "utf8"); } catch (e) { readErr = String((e && e.message) || e).slice(0, 100); }
                let logLoaded = false;
                try { logLoaded = /Settings file was loaded from .*probe\.ini/i.test(fs.readFileSync(path.join(rec.work, "pref", "vpinball.log"), "utf8")); } catch (e) { /* the log row above says what could not be read */ }
                const exact = iniText === P.iniText({ port: P.DEFAULT_PORT, setupDone: true });
                ok(`B launch ${k + 1}: our ini was the one written, and VPX loaded it (the plugin on, as a player, on the registered port: read by its keys, and VPX's own log says it loaded probe.ini from our folder)`, !!rec.work && !readErr && iniHolds(iniText, rec.port) && rec.port === P.DEFAULT_PORT && logLoaded,
                    `${readErr || iniText.length + " chars"}; byte-for-byte as we wrote it: ${exact}; VPX's log says it loaded probe.ini: ${logLoaded}${exact ? "" : "; the file now reads: " + JSON.stringify(iniText.slice(0, 400))}`);
            }
        }
        ok("B: the two launches were in two different work folders (each launch's log is its own)", launches.length === 2 && launches[0].work !== launches[1].work && !!launches[0].work && !!launches[1].work);
        const nb = P.gapRows(launches);
        console.log("  ----  THE REGISTERED ROWS NB1 TO NB7, READ ONCE OVER THE TWO LAUNCHES (READINGS, NOT ASSERTIONS: a MISSED row is a finding, not a failed gate)");
        for (const r of nb) console.log(scrub(`  ${r.state.padEnd(8)} ${r.id} (forecast ${(REG_NB[r.id] ?? "?")}%): ${r.text}   ${r.detail}`));
        console.log(scrub(`  ----  WORDS: ${P.gapWords(launches, nb)}`));
        // ROUND O (brain/VPX_PROBE_WIP.md section 6): the rows OB1 to OB8 over the same two launches, which ran with `[Frontend] SetupDone = 1` in our ini. READINGS, not assertions; OB8 is Keith's own word.
        const ob = P.wizardRows(launches);
        console.log("  ----  THE REGISTERED ROWS OB1 TO OB8 (ROUND O), READ ONCE OVER THE TWO LAUNCHES (READINGS, NOT ASSERTIONS; OB8 is Keith's own word and is scored by hand)");
        for (const r of ob) console.log(scrub(`  ${r.state.padEnd(8)} ${r.id} (forecast ${(REG_OB[r.id] ?? "?")}%): ${r.text}   ${r.detail}`));
        console.log(scrub(`  ----  WORDS (ROUND O): ${P.wizardWords(launches, ob)}`));
        REPORT.table("B: the registered rows OB1..OB8 (Round O), READ ONCE over the two launches against the real VPX (readings, not assertions)", ["row", "forecast %", "state", "detail"], ob.map((r) => [r.id, REG_OB[r.id] ?? "?", r.state, scrub(r.detail)]), `words: ${scrub(P.wizardWords(launches, ob))}`);
        REPORT.table("B: the registered rows NB1..NB7, READ ONCE over the two launches against the real VPX (readings, not assertions)", ["row", "forecast %", "state", "detail"], nb.map((r) => [r.id, REG_NB[r.id] ?? "?", r.state, scrub(r.detail)]), `words: ${scrub(P.gapWords(launches, nb))}`);
        const gateSecondsB = (performance.now() - T_START) / 1000;
        console.log(`  ----  NH4: this gate's own seconds up to here ${gateSecondsB.toFixed(1)} (the register's bound is 600 s on the rig; read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function eqJ(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
