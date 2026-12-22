#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopRRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round R, the trained brain plays VPX, second try (brain/VPX_LOOP_R_WIP.md,
// registered at e2b86d982 before any code). Run: node tools/ship/vpxLoopRRun-selfcheck.mjs   (about four minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopR-selfcheck.mjs.
//
// TWO SECTIONS, as in Round Q's Run gate:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode (a new ball appears at BallRelease,
//      X 840.88, and rolls into the lane, as the example table is READ to do), three runs at a time on ports 48930 and up: a short default play, one run per new mode (rollback, still, stall,
//      noflipmove), no unpause, and a brain that holds both flippers for ever. *** ITS PASS ROWS SAY THE LOOP DOES WHAT THE REGISTER SAYS. THEY SAY NOTHING ABOUT VPX. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows R0 to RT are READ and PRINTED, NOT ASSERTED. It prints one line
//      `VPXLOOPR_JSON {...}` (the record without its large arrays, with the trace) so the rig's result carries the read. Its hard stop is the command's 3,300 s or what is left of 3,480 s of
//      this gate's own clock. With no VPX, B is not run and the gate says so.
//
// SABOTAGES (14, each one edit, the gate run whole, the file restored and its md5 checked, the gate's stand-ins stopped by folder after each; C is tools/ship/vpxLoopR.mjs, S is
// tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER they were run):
//   C: U01 stage F never run (3), U02 stage F's presses counted as presses in play (1), U03 dead flippers not stopping the job (1), U04 the stall rule never firing (1), U05 the script-clock hold
//   not recorded (2), U06 no trace (2), U08 the player kept after its ball ended (0, EQUIVALENT: the loop asks a player only while the book says the ball is in play, so a kept player is never
//   asked), U10 back-in-the-lane launches not recorded (1), U11 still balls counted toward a player's balls (1).
//   S: U12 the release mode off, the ball appearing in the lane (1), U13 no rollback (1), U14 a still ball frozen for ever (1), U15 noflipmove ignored (1), U16 the flippers not moving while the
//   ball is in the lane (10).
//   FOUND ON THE FIRST SWEEP, said plainly: U02 went 0 red (nothing asked that stage F's presses stay out of the presses in play; the noflipmove run now asks, 1 red); U11 went 0 red because the
//   still run's 75 s hard stop came before all three players had a still ball, so a loop that counted them could not stop early (the run now has 140 s, 1 red); U11's first text was mine and
//   matched two places. U08 is the one survivor and is equivalent, as said. Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopR.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as R from "../../brain/vpxLoopR.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopRRun-selfcheck.mjs");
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
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status;
const rd = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).read;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopr-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 3;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), three runs at a time on ports 48930 and up");
    const outFile = path.join(tmp, "default.json");
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48930", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        rollback: () => C.runLoopR({ port: 48931, work: path.join(tmp, "w-rollback"), kit: kitFor("rollback", { limits: { hardStopS: 300 } }) }),
        still: () => C.runLoopR({ port: 48932, work: path.join(tmp, "w-still"), kit: kitFor("still", { limits: { hardStopS: 140 } }) }),
        stall: () => C.runLoopR({ port: 48933, work: path.join(tmp, "w-stall"), kit: kitFor("stall", { limits: { hardStopS: 300 } }) }),
        noflipmove: () => C.runLoopR({ port: 48934, work: path.join(tmp, "w-noflipmove"), kit: kitFor("noflipmove") }),
        nounpause: () => C.runLoopR({ port: 48935, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause") }),
        holdall: () => C.runLoopR({ port: 48936, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 45 } }) }),
    };
    const names = Object.keys(jobs);
    const got = await pool(names.map((k) => jobs[k]), CONCURRENT);
    const Rr = Object.fromEntries(names.map((k, i) => [k, got[i]]));
    const d = Rr.default.value, all = names.map((nm) => (nm === "default" ? d : Rr[nm]));
    console.log("  ----  the default run's report (shortened: one ball a player):");
    for (const l of Rr.default.kept) console.log(scrub(`        ${l}`));

    console.log("\n  A1. the default run");
    ok("the record is a shortened one, names Round R's registration, and the brain is L600 by its sha", d.shortened === true && d.registration.commit === R.REGISTRATION_R.commit && d.registration.file === R.REGISTRATION_R.file && !!d.l600 && d.l600.weightsHash === V.L600.weightsHash);
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the first ball was seen at BallRelease (X 841, released) before the lane, and booked from the lane only: the trace's first point is released at X 841, then lane at X 901",
        d.trace.length > 2 && d.trace[0][4] === "released" && d.trace[0][1] === 841 && d.trace.some((p) => p[4] === "lane" && p[1] === 901), JSON.stringify(d.trace.slice(0, 3)));
    ok("!! stage F ran before any launch: ten presses, five left then five right, each lifted its flipper to 0.9 within 250 ms; RF HELD",
        d.stageF.length === 10 && d.stageF.slice(0, 5).every((p) => p.side === "left") && d.stageF.slice(5).every((p) => p.side === "right") && d.stageF.every((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= 250 && p.maxFrac >= 0.9) && st(d, "RF") === "HELD",
        d.stageF.map((p) => Math.round(p.reachedMs)).join(" "));
    ok("R0 HELD, RM HELD (presses in play, stage F's not among them), RL NOT READ below its 10 launches, RN MISSED at one ball a player, RT HELD",
        st(d, "R0") === "HELD" && st(d, "RM") === "HELD" && st(d, "RL") === "NOT READ" && st(d, "RN") === "MISSED" && ["RS", "R1", "R2"].every((id) => st(d, id) === "NOT READ") && st(d, "RT") === "HELD", `${rd(d, "RM")}; ${rd(d, "RL")}`);
    ok("!! three balls booked in the order PERMS[0], each by drain or limit, each in play more than 0 and at most 60 s",
        d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === V.PERMS[0].join(",") && d.balls.every((b) => (b.end === "drain" || b.end === "limit") && b.inPlayS > 0 && b.inPlayS <= V.LIMIT_S), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("!! each first launch left the lane only after LaunchBall's release (1 s or more after its press)", d.launches.filter((l) => l.kind === "first").length === 3 && d.launches.filter((l) => l.kind === "first").every((l) => l.left && l.presses >= 1 && l.afterPressMs >= V.LAUNCH.holdMs), d.launches.map((l) => `${l.kind}${l.presses}/${l.afterPressMs}`).join(" "));
    ok("!! the coil hold on the SCRIPT clock is at most 1.5 s and a tick (1,520 ms) and some press came near it (over 1 s)", d.holdMsScript.every((m) => m <= 1520) && Math.max(...d.holdMsScript) > 1000, d.holdMsScript.join(" / ") + " ms");
    ok("the trace has one point a second of script clock (consecutive points 1 s apart)", d.trace.length > 20 && d.trace.slice(1).every((p, i) => near(p[0] - d.trace[i][0], 1, 0.06)), `${d.trace.length} points`);
    ok("every datagram was answered, and keep-alives went out", d.sent.total > 0 && d.sent.acked === d.sent.total && d.sent.keepalives > 0, `${d.sent.acked} of ${d.sent.total}; keep-alives ${d.sent.keepalives}`);
    let outRec = null; try { outRec = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ }
    ok("--out wrote the same record, and the report prints stage F, every row and the words", !!outRec && JSON.stringify(outRec.rows) === JSON.stringify(d.rows) && Rr.default.kept.some((l) => l.includes("stage F: L")) && R.ROW_IDS.every((id) => Rr.default.kept.some((l) => l.trimStart().startsWith(id + " "))) && Rr.default.kept.some((l) => l.includes(d.words)));

    console.log("\n  A2. one run for each new way the stand-in can go");
    const rb = Rr.rollback;
    ok("!! rollback: a ball that comes back into the lane is launched again with a fresh count (back launches recorded, each after a press), and its balls are still booked", rb.backs >= 1 && rb.launches.some((l) => l.kind === "back" && l.left && l.presses >= 1) && rb.balls.length === 3 && rb.ended === "balls", `backs ${rb.backs}; ${rb.launches.map((l) => `${l.kind}${l.presses}`).join(" ")}`);
    const sl = Rr.still;
    ok("!! still: a ball that stops dead in play is booked still after 10 s (not counted for any player), and play goes on to the next ball (still balls never count toward the balls a player plays, so the run ends on its hard stop)", sl.ended === "hard stop" && sl.ends.still >= 1 && sl.balls.filter((b) => b.end === "still").every((b) => b.inPlayS >= 10 && b.inPlayS < 16) && sl.balls.length >= 2 && st(sl, "RN") === "MISSED" && /L600 0, NONE 0, SCRIPTED 0/.test(rd(sl, "RN")), `${JSON.stringify(sl.ends)}; ${sl.balls.map((b) => `${b.player} ${b.end} ${b.inPlayS.toFixed(1)}`).join("; ")}`);
    const sa = Rr.stall;
    ok("!! stall: a ball that never moves again is booked still, then the job stops as stalled 120 s of script clock later, and the words say how it ended", sa.stalled === true && sa.ended === "stalled" && sa.ends.still === 1 && sa.words.endsWith("ended: stalled)") && sa.jobSeconds < 240, `${sa.ended} at ${sa.jobSeconds.toFixed(0)} s; ${sa.words}`);
    const nf = Rr.noflipmove;
    ok("!! noflipmove: stage F reads no flipper lifted above 0.1, the job stops before any launch, none of stage F's presses is counted as a press in play, RF MISSED and the words say the flippers did not answer", nf.ended === "the flippers did not answer" && nf.stageF.length === 10 && nf.stageF.every((p) => p.maxFrac <= 0.1) && nf.flips.length === 0 && nf.sent.launches === 0 && nf.balls.length === 0 && st(nf, "RF") === "MISSED" && nf.words === "THE FLIPPERS DID NOT ANSWER THE PLUGIN", `${nf.ended}; ${nf.words}`);
    const nu = Rr.nounpause;
    ok("no unpause: R0 MISSED, every other row but RT NOT READ, the words say the loop never reached a game", st(nu, "R0") === "MISSED" && ["RF", "RL", "RM", "RN", "RS", "R1", "R2"].every((id) => st(nu, id) === "NOT READ") && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    const ha = Rr.holdall;
    ok("!! a brain that holds both flippers for ever: on the script clock each is held 1.5 s (1,490 to 1,520 ms) and not lifted again while still wanted", ha.holdMsScript.every((m) => m >= 1490 && m <= 1520) && ha.sent.flips <= 4 * Math.max(1, ha.balls.length + 1) + 20, `${ha.holdMsScript.join(" / ")} ms; flipper datagrams ${ha.sent.flips} (stage F's 20 among them)`);
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    REPORT.table("A: Round R's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "R0", "RF", "RL", "RN", "balls", "ends"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, st(x, "R0"), st(x, "RF"), st(x, "RL"), st(x, "RN"), x.balls.length, JSON.stringify(x.ends)]; }), "The stand-in is our simulator behind round I's plumbing; nothing here is evidence about VPX.");

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_R.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopR({ vpxDir, port: 48871, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportR(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: nine rows R0 to RT, words, a job's seconds", rec.rows.map((r) => r.id).join(",") === R.ROW_IDS.join(",") && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was L600 by its sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.l600 && rec.l600.weightsHash === V.L600.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace,
        };
        console.log(scrub("VPXLOOPR_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows R0..RT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  RT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
