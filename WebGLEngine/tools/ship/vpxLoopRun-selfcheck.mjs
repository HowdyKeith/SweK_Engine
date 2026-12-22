#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round Q, a trained brain plays VPX (brain/VPX_LOOP_WIP.md, registered at
// 67c320e99 before any code). Run: node tools/ship/vpxLoopRun-selfcheck.mjs   (about three minutes with no VPX; with VPX on the rig, up to 3,300 s more -- the registered play is 45 minutes)
// Its pure gate is tools/ship/vpxLoop-selfcheck.mjs.
//
// TWO SECTIONS, AND THE DIFFERENCE BETWEEN THEM IS THE WHOLE POINT:
//   A. THE LOOP AGAINST A STAND-IN (tools/ship/vpxLoopStandin.mjs, our own simulator's home table behind round I's plumbing): the command is run end to end -- the real spawn, the real datagrams,
//      the real log reading, the real kill -- once with a SHORT play (one ball a player; every such record says shortened: true) and once for each way the stand-in can be told to fail, three runs
//      at a time on distinct ports. Its PASS rows say THE LOOP'S PLUMBING DOES WHAT THE REGISTER SAYS. *** THEY SAY NOTHING ABOUT VPX: the stand-in is our simulator, not VPX. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx (on the rig, %USERPROFILE%\.swek\vpx; nothing of VPX is in this repository). The FULL registered play
//      (40 balls a player or 45 minutes), not shortened. The rows Q0 to QT are READ and PRINTED, NOT ASSERTED: a row that missed is the finding the round exists to make, not a failed gate. B asserts
//      mechanics only (the record is whole, not shortened, the registered brain by its sha). It prints one line `VPXLOOP_JSON {...}` (the record without its large arrays) so the rig's result carries
//      the read. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock, whichever is less, so the job ends inside its 3,600 s limit. With no VPX, B is not run
//      and the gate SAYS SO in plain words rather than passing a row about it.
//
// SABOTAGES (15, each one edit, the gate run whole, the file restored and its md5 checked, and the gate's stand-ins stopped by their folder after each; C is tools/ship/vpxLoop.mjs,
// S is tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged here AFTER they were run):
//   C: R01 the brain's sha never checked (1), R02 the unpause never waited for (1), R03 the order shifted by one ball (2), R04 the coil rule bypassed (1), R05 no keep-alive (1), R06 the
//   program never killed (1), R07 --out never written (1), R08 stuck the moment the fifth press is sent (1), R09 every launch counted as three presses more (1), R10 no tick gaps kept (8).
//   S: R11 every other datagram unanswered (1), R12 the unpause at 31 s (18), R13 the ball fired on the press, not the release (1), R14 the written speed doubled (1), R15 the slow mode not slow (1).
//   FINDINGS, said plainly: (1) the gate's first run, before any sabotage, found TWO DEFECTS IN THE LOOP, both mended in brain/vpxLoop.mjs and pinned in the pure gate: an unread flipper
//   angle (-999) clamped to 'fully up' on the LEFT flipper, so the noangle run read a press as reaching 0.9 at once (and the brain would have been told the left flipper was up); and a ball
//   was called stuck the moment its fifth press was SENT, so the fifth press never had its chance and LaunchBall was left held as the loop stopped. (2) R04 and later R08 and R13 went 0 RED
//   the first time: nothing recorded the longest hold sent (a run with a brain that holds both flippers for ever now does, 1508 ms a side), the time from the fifth press to the stop, or the
//   time from the launching press to the ball leaving the lane; each is in the record now and each re-run went red. (3) R07 to R15 of the FIRST sweep were void and re-run: R06 left eight
//   stand-ins alive holding this gate's ports, so every later run read 'vpx exited' with the same 18 reds; the sweep now stops the gate's stand-ins by folder after every sabotage.
//   Section B is NOT swept and was NEVER RUN against the real VPX in this sandbox.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoop.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopRun-selfcheck.mjs");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STANDIN = path.join(HERE, "vpxLoopStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir();
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");   // a user's folder name is not printed into a result that travels
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status;

// ---- the fake table: a pack folder with a script of OURS (nothing of VPX or of any table) that has the three anchors the loop hooks ----
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloop-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops below count from the command's start, which always waits 15 s to see VPX stay up (LIMITS.aliveMs) before it plays, so a hard stop of 25 s is 10 s of play.
const CONCURRENT = 3;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: mode }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST A STAND-IN (our simulator behind round I's plumbing -- NOT VPX), three runs at a time on ports 48910 and up");
    const outFile = path.join(tmp, "default.json");
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48910", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        nounpause: () => C.runLoop({ port: 48911, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause") }),
        slow: () => C.runLoop({ port: 48912, work: path.join(tmp, "w-slow"), kit: kitFor("slow", { limits: { hardStopS: 20 } }) }),
        noangle: () => C.runLoop({ port: 48913, work: path.join(tmp, "w-noangle"), kit: kitFor("noangle", { limits: { hardStopS: 35 } }) }),
        noflip: () => C.runLoop({ port: 48914, work: path.join(tmp, "w-noflip"), kit: kitFor("noflip", { limits: { hardStopS: 35 } }) }),
        noack: () => C.runLoop({ port: 48915, work: path.join(tmp, "w-noack"), kit: kitFor("noack", { limits: { hardStopS: 25 } }) }),
        nolaunch: () => C.runLoop({ port: 48916, work: path.join(tmp, "w-nolaunch"), kit: kitFor("nolaunch", { limits: { hardStopS: 60 } }) }),
        holdall: () => C.runLoop({ port: 48918, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 30 } }) }),
        nodrain: () => C.runLoop({ port: 48917, work: path.join(tmp, "w-nodrain"), kit: kitFor("nodrain", { limits: { hardStopS: 25 } }) }),
    };
    const names = Object.keys(jobs);
    const got = await pool(names.map((k) => jobs[k]), CONCURRENT);
    const R = Object.fromEntries(names.map((k, i) => [k, got[i]]));
    const d = R.default.value;
    console.log(`  ----  the default run's report (shortened: one ball a player):`);
    for (const l of R.default.kept) console.log(scrub(`        ${l}`));

    console.log("\n  A1. the default run: one ball a player, the registered order, the registered brain");
    ok("the record is a shortened one and says so, and names the registration it was built from", d.shortened === true && d.play.perPlayer === 1 && d.registration.commit === V.REGISTRATION.commit && d.registration.file === V.REGISTRATION.file);
    ok("!! the brain is L600 by its sha (round 12's brain 4, checked before play)", !!d.l600 && d.l600.weightsHash === V.L600.weightsHash && d.l600.seed === V.L600.seed, d.l600 ? d.l600.weightsHash.slice(0, 12) : "none");
    ok("the loop ended on its balls, not on a stop or an exit", d.ended === "balls", d.ended);
    ok("!! Q0 held: VPX's own unpause seen inside 30 s and the records at a median tick of 25 ms or less", st(d, "Q0") === "HELD", d.rows[0].read);
    ok("!! QM held: the flippers' angles reached 0.9 within 250 ms of nine presses in ten", st(d, "QM") === "HELD", (d.rows.find((r) => r.id === "QM") || {}).read);
    ok("!! QL held: every new ball left the lane within 3 presses", st(d, "QL") === "HELD", (d.rows.find((r) => r.id === "QL") || {}).read);
    ok("QN missed (one ball a player is below 20), so QS, Q1 and Q2 are NOT READ and the words say so", st(d, "QN") === "MISSED" && ["QS", "Q1", "Q2"].every((id) => st(d, id) === "NOT READ") && d.words.startsWith("TOO FEW BALLS WERE PLAYED TO ASK"), d.words);
    ok("QT held on the command's own clock", st(d, "QT") === "HELD", (d.rows.find((r) => r.id === "QT") || {}).read);
    ok("!! three balls in the order PERMS[0] (L600, NONE, SCRIPTED), each ended by a drain or the 60 s limit, each in play for more than 0 and at most 60 s",
        d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === V.PERMS[0].join(",") && d.balls.every((b) => (b.end === "drain" || b.end === "limit") && b.inPlayS > 0 && b.inPlayS <= V.LIMIT_S) && d.balls.map((b) => b.i).join(",") === "0,1,2",
        d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} s ${b.end}`).join("; "));
    ok("!! each ball left the lane only after LaunchBall was released (1 s or more after the press that launched it -- the stand-in fires on the release, as VPX's plunger is read to)", d.launches.length === 3 && d.launches.every((x) => x.left && Number.isFinite(x.afterPressMs) && x.afterPressMs >= V.LAUNCH.holdMs), d.launches.map((x) => x.afterPressMs).join(" / ") + " ms");
    ok("every datagram was answered (the stand-in answers each with one byte), and LaunchBall was pressed and released", d.sent.total > 0 && d.sent.acked === d.sent.total && d.sent.launches >= 6 && d.sent.launches % 2 === 0, `${d.sent.acked} of ${d.sent.total}; LaunchBall ${d.sent.launches}`);
    ok("!! the coil rule as sent: no flipper was held longer than 1.5 s on the command's clock (with 150 ms for the records' delay), and at least one press was cut by it or came near (over 1 s)",
        d.maxHeldMs.every((m) => m <= V.HOLD_LIMIT_S * 1000 + 150) && Math.max(...d.maxHeldMs) > 1000, `longest holds ${d.maxHeldMs.join(" / ")} ms`);
    ok("keep-alives went out while nothing else did (the plugin needs one every 400 ms)", d.sent.keepalives > 0, `${d.sent.keepalives}`);
    ok("!! every run's program is gone after the loop stops (the kill took effect)", names.every((nm) => (nm === "default" ? d : R[nm]).processGone === true), names.filter((nm) => (nm === "default" ? d : R[nm]).processGone !== true).join(", ") || "all gone");
    ok("the speed from positions agrees with the stand-in's own written speed (the stand-in writes its velocity as VP units a second divided by 100, so the median ratio of our speed from positions to it is near 100; within 90 to 115 -- a check of the plumbing, not of VPX)", Number.isFinite(d.ratioMedian) && d.ratioMedian >= 90 && d.ratioMedian <= 115, `median ${d.ratioMedian}`);
    const side = path.join(tmp, "w-default", "table", "exampleTable.vbs"), ini = path.join(tmp, "w-default", "loop.ini");
    const sideText = fs.existsSync(side) ? fs.readFileSync(side, "utf8") : "";
    ok("our patched script sits beside the table with all three hooks, and our ini names the port", /Sub RollingTimer_Timer\(\)\r\n    SwekTick/.test(sideText) && /Sub Drain_Hit\(\)\r\n    SwekDrain/.test(sideText) && /Sub Table1_Init\(\)\r\n    SwekInit/.test(sideText) && fs.existsSync(ini) && /^\s*Port\s*=\s*48910\s*$/m.test(fs.readFileSync(ini, "utf8")) && /SetupDone\s*=\s*1/.test(fs.readFileSync(ini, "utf8")));
    let outRec = null; try { outRec = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ }
    ok("--out wrote the same record (its rows and its balls)", !!outRec && JSON.stringify(outRec.rows) === JSON.stringify(d.rows) && JSON.stringify(outRec.balls) === JSON.stringify(d.balls));
    ok("the report prints every row and the words", V.FORECAST && ["Q0", "QM", "QL", "QN", "QT"].every((id) => R.default.kept.some((l) => l.trimStart().startsWith(id + " "))) && R.default.kept.some((l) => l.includes(d.words)));

    // the brain is refused unless its weights are the registered ones: a copy of the round 12 record with one weight of brain 4 changed
    const fakeRoot = path.join(tmp, "fake-root");
    fs.mkdirSync(path.join(fakeRoot, "brain"), { recursive: true });
    const lines = fs.readFileSync(path.join(HERE, "..", "..", V.L600.file), "utf8").trim().split("\n").map((x) => JSON.parse(x));
    const b4 = lines.find((r) => r && r.kind === "brain" && r.seed === V.L600.seed);
    if (b4) b4.weights[0] += 1e-3;
    fs.writeFileSync(path.join(fakeRoot, V.L600.file), lines.map((x) => JSON.stringify(x)).join("\n") + "\n");
    let refused = ""; try { C.loadL600(fakeRoot); } catch (e) { refused = e.message; }
    ok("!! a brain 4 with one weight changed by 0.001 is refused by its sha before any play", /weights hash .* not the registered/.test(refused), refused.slice(0, 120));
    console.log("\n  A2. one run for each way the stand-in can be told to fail (each a failure a row has to see)");
    const a = R.nounpause;
    ok("!! no `Unpausing Game`: the loop stops at 30 s, Q0 MISSED, QM to Q2 NOT READ, the words say the loop never reached a game", a.ended === "no unpause within 30 s" && st(a, "Q0") === "MISSED" && ["QM", "QL", "QN", "QS", "Q1", "Q2"].every((id) => st(a, id) === "NOT READ") && a.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE" && a.balls.length === 0, `${a.ended}; ${a.words}`);
    const s = R.slow;
    ok("!! records every 40 ms: Q0 MISSED on the median tick", st(s, "Q0") === "MISSED" && V.median(s.tickGapsMs) > V.BOUNDS.medianTickMs && Number.isFinite(s.startup.unpauseMs), s.rows[0].read);
    const g = R.noangle;
    ok("!! the flippers' angles unread (-999): presses were counted and none reached 0.9, QM MISSED", st(g, "Q0") === "HELD" && st(g, "QM") === "MISSED" && g.flips.length > 0 && g.flips.every((f) => f.fracReachedMs === null), (g.rows.find((r) => r.id === "QM") || {}).read);
    const f = R.noflip;
    ok("!! flipper datagrams ignored: presses were counted and none reached 0.9, QM MISSED", st(f, "Q0") === "HELD" && st(f, "QM") === "MISSED" && f.flips.length > 0 && f.flips.every((x) => x.fracReachedMs === null), (f.rows.find((r) => r.id === "QM") || {}).read);
    const k = R.noack;
    ok("!! no datagram answered: the record says none was acknowledged, of more than none sent", k.sent.total > 0 && k.sent.acked === 0, `${k.sent.acked} of ${k.sent.total}`);
    const l = R.nolaunch;
    ok("!! a LaunchBall that never launches: five presses 4 s apart, then the loop stops as stuck, and QL MISSED", l.stuck === true && l.ended === "stuck in the lane" && st(l, "QL") === "MISSED" && l.launches.length === 1 && l.launches[0].left === false && l.launches[0].presses === V.LAUNCH.maxPresses && l.launches[0].sinceLastPressMs >= V.LAUNCH.retryMs && l.sent.launches === 2 * V.LAUNCH.maxPresses, `${l.ended}; LaunchBall datagrams ${l.sent.launches}; stuck ${l.launches[0].sinceLastPressMs} ms after the fifth press`);
    const ha = R.holdall;
    ok("!! a brain that holds both flippers for ever: the coil rule drops each after 1.5 s (the longest hold sent is 1.4 to 1.65 s on both sides) and never lifts it again while it is still wanted",
        ha.maxHeldMs.every((m) => m >= 1400 && m <= V.HOLD_LIMIT_S * 1000 + 150) && ha.sent.flips <= 4 * Math.max(1, ha.balls.length + 1), `longest holds ${ha.maxHeldMs.join(" / ")} ms; flipper datagrams ${ha.sent.flips}`);
    const dr = R.nodrain;
    ok("a ball that ends with no `drain` line is never booked (no drain, no ball), though it was launched", dr.balls.length === 0 && dr.launches.length >= 1 && dr.launches[0].left === true, `balls ${dr.balls.length}, launches ${dr.launches.length}`);
    ok("every run but the stopped ones ended where it was told to (the hard stops are the gate's, for speed)", s.ended === "hard stop" && g.ended === "hard stop" && f.ended === "hard stop" && k.ended === "hard stop" && dr.ended === "hard stop" && ha.ended === "hard stop", [s, g, f, k, dr, ha].map((x) => x.ended).join(", "));
    REPORT.table("A: the loop against the stand-in (NOT VPX), one run each", ["run", "ended", "Q0", "QM", "QL", "balls", "acked/sent"], names.map((nm) => { const x = nm === "default" ? d : R[nm]; return [nm, x.ended, st(x, "Q0"), st(x, "QM"), st(x, "QL"), x.balls.length, `${x.sent.acked}/${x.sent.total}`]; }), "The stand-in is our simulator behind round I's plumbing; nothing here is evidence about VPX.");

    // ---- B. the real VPX ----
    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoop({ vpxDir, port: 48871, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReport(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: eight rows Q0 to QT, words, a job's seconds", rec.rows.length === 8 && rec.rows.map((r) => r.id).join(",") === "Q0,QM,QL,QN,QS,Q1,Q2,QT" && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs);
        ok("B: the brain was L600 by its sha", !!rec.l600 && rec.l600.weightsHash === V.L600.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length, msMedian: V.median(rec.flips.map((x) => x.fracReachedMs).filter(Number.isFinite)) },
            launches: rec.launches.map((x) => `${x.left ? "L" : "S"}${x.presses}`).join(" "), balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.presses, b.maxBalls]),
            rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20), exitCode: rec.exitCode ?? null, exitedAtMs: rec.exitedAtMs ?? null,
        };
        console.log(scrub("VPXLOOP_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows Q0..QT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  QT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (the job's limit is 3,600 s; read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
