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
const code = (rec) => rec.rows.map((r) => r.state[0]).join("");   // H held, M missed, N not read; eight letters P1..P8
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

    // ---- B. the real VPX ----
    sec("B. THE PROBE AGAINST THE REAL VPX (only if a VPinballX program is under ~/.swek/vpx)");
    const vdir = X.defaultVpxDir(), found = X.findVpx(vdir);
    if (!found) {
        console.log(`  ----  B NOT RUN: no VPinballX program under ${scrub(vdir)}. This is the expected state in a sandbox and in any box where nobody unzipped VPX there. NOTHING IN THIS RUN SAYS ANYTHING ABOUT VPX; the registered rows P1 to P8 were NOT READ.`);
        console.log("  ----  P8 (the Run gate takes 240 s or less on the rig): NOT READ (not the rig, or no VPX)");
        REPORT.skip("B: the registered rows P1 to P8 against the real VPX", "no VPinballX program under ~/.swek/vpx on this box, so they were NOT READ here; nothing in this report says anything about VPX");
    } else {
        console.log(`  ----  VPX found: ${scrub(found.rel)} under ${scrub(vdir)}. The registered run, unshortened. A VPX window may open on this machine for up to a few minutes; the probe sends UDP datagrams, not keystrokes, so typing elsewhere is not read by it.`);
        const rec = await X.runProbe({ vpxDir: vdir, port: P.DEFAULT_PORT, work: null, kit: {} });
        const gateSeconds = (performance.now() - T_START) / 1000;
        const rowsAtGate = P.scoreRows({ ...rec, seconds: gateSeconds }, P.BOUNDS);
        const reading = { ...rec, rows: rowsAtGate, words: P.words(rowsAtGate, rec), seconds: gateSeconds };
        console.log("  ----  THE REGISTERED ROWS, READ ONCE ON THIS RUN (READINGS, NOT ASSERTIONS: a MISSED row is a finding, not a red gate; P8 is the gate's own clock)");
        for (const l of P.formatReport(reading, rowsAtGate)) console.log(scrub(l));
        REPORT.table("B: the registered rows P1..P8, READ ONCE on this run against the real VPX (readings, not assertions; P8 is this gate's own clock)", ["row", "forecast %", "state", "detail"], rowsAtGate.map((r) => [r.id, r.forecast, r.state, scrub(r.detail)]), `words: ${scrub(reading.words)}`);
        for (const nt of rec.notes) console.log(scrub(`  ----  NOTE: ${nt}`));
        console.log(scrub(`  ----  version: ${JSON.stringify(rec.version)}`));
        console.log(scrub(`  ----  script: ${JSON.stringify(rec.hook)}; attempts ${JSON.stringify(rec.attempts)}`));
        console.log(scrub(`  ----  datagrams: ${rec.sent.slice(0, 40).map((s) => `#${s.sequence} ${s.kind}${s.action ? ":" + s.action + (s.down ? "v" : "^") : ""} t=${Math.round(s.tMs)} ack=${s.ackMs === null ? "-" : s.ackMs.toFixed(0)}`).join("; ")}${rec.sent.length > 40 ? ` ... (${rec.sent.length} in all)` : ""}`));
        console.log(scrub(`  ----  lines of ours (first 12 of ${rec.ours.length}): ${rec.ours.slice(0, 12).map((l) => `[${Math.round(l.tMs)} ${l.from}] ${l.text}`).join(" | ")}`));
        const bs = rec.balls; const ball = (b) => `[${Math.round(b.tMs)}] x=${b.x} y=${b.y} vx=${b.vx} vy=${b.vy}`;
        console.log(scrub(`  ----  ball records: ${bs.length}; first 6: ${bs.slice(0, 6).map(ball).join(" ")}; last 6: ${bs.slice(-6).map(ball).join(" ")}; highest speed ${bs.length ? Math.max(...bs.map(P.speedOf)).toFixed(3) : "none"}`));
        console.log(scrub(`  ----  trips: ${JSON.stringify(rec.tripDetail)}; settled ${rec.settled}; presses ${JSON.stringify(rec.presses)}; x1 ${JSON.stringify(rec.x1 || null)}`));
        let tail = "";
        try { const lg = fs.readFileSync(path.join(rec.work, "pref", "vpinball.log"), "utf8").split(/\r?\n/).filter(Boolean); tail = `${lg.length} line(s); the first 25 and the last 25:\n${[...lg.slice(0, 25), ...(lg.length > 50 ? ["  ... "] : []), ...lg.slice(-25)].map((l) => "      | " + l.slice(0, 220)).join("\n")}`; } catch (e) { tail = "not readable: " + String((e && e.message) || e).slice(0, 100); }
        console.log(scrub(`  ----  VPX's own log (${tail}`));
        console.log(scrub(`VPXPROBE_JSON ${JSON.stringify({ ...reading, balls: bs.length, ballsSample: bs.slice(0, 30), sent: rec.sent.length })}`));
        // mechanics only
        ok("B: the record is whole -- the eight registered rows, the words, the work folder -- and is NOT a shortened run", rec.rows.length === 8 && rec.rows.map((r) => r.id).join("") === "P1P2P3P4P5P6P7P8" && typeof rec.words === "string" && rec.words.length > 0 && rec.shortened === false && rec.rig === (process.platform === "win32") && !!rec.work);
        ok("!! B: the VPX process was stopped and the stop was looked at (not assumed)", rec.stopFailed === false || rec.stopFailed === undefined || rec.attempts.every((a) => !a.started), `stopFailed ${rec.stopFailed}`);
        {
            let iniText = "", readErr = "";
            try { iniText = fs.readFileSync(path.join(rec.work, "probe.ini"), "utf8"); } catch (e) { readErr = String((e && e.message) || e).slice(0, 100); }
            let logLoaded = false;
            try { logLoaded = /Settings file was loaded from .*probe\.ini/i.test(fs.readFileSync(path.join(rec.work, "pref", "vpinball.log"), "utf8")); } catch (e) { /* the log row above says what could not be read */ }
            const exact = iniText === P.iniText({ port: P.DEFAULT_PORT });
            ok("B: our ini was the one written, and VPX loaded it (the plugin on, as a player, on the registered port: read by its keys, and VPX's own log says it loaded probe.ini from our folder)", !!rec.work && !readErr && iniHolds(iniText, rec.port) && rec.port === P.DEFAULT_PORT && logLoaded,
                `${readErr || iniText.length + " chars"}; byte-for-byte as we wrote it: ${exact}; VPX's log says it loaded probe.ini: ${logLoaded}${exact ? "" : "; the file now reads: " + JSON.stringify(iniText.slice(0, 400))}`);
        }
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function eqJ(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
function eq(a, b) { return JSON.stringify(a) === JSON.stringify(b); }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
