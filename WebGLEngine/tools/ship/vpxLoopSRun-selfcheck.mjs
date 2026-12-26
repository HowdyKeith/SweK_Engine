#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopSRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round S, the trained brain plays VPX, third try (brain/VPX_LOOP_S_WIP.md,
// registered at 057845fb5 before any code). Run: node tools/ship/vpxLoopSRun-selfcheck.mjs   (about four minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopS-selfcheck.mjs.
//
// TWO SECTIONS, as in Rounds Q's and R's Run gates:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, three runs at a time on ports 48940 and
//      up: a short default play, one run per new mode (deadspot, multiball), no unpause, and a brain that holds both flippers for ever. *** ITS PASS ROWS SAY THE LOOP DOES WHAT THE REGISTER
//      SAYS. THEY SAY NOTHING ABOUT VPX. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows S0 to ST are READ and PRINTED, NOT ASSERTED. It prints one line
//      `VPXLOOPS_JSON {...}` (the record without its large arrays, with the trace, the pulses and the drains inside a multiball) so the rig's result carries the read. Its hard stop is the
//      command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and the gate says so.
//
// SABOTAGES (12, each one edit, the gate run whole, the file restored and its md5 checked, the gate's stand-ins stopped by folder after each; C is tools/ship/vpxLoopS.mjs, T is
// tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER they were run):
//   C: W01 no pulse ever sent (2), W02 a pulse's presses counted as presses in play (1), W03 a pulse never let go (1), W04 a drain inside a multiball handled as any other drain (2), W05 the
//   drains inside a multiball not recorded (2), W06 Round Q's script (no n) given to the program (3), W07 the drain read without its n (2), W08 the pulses not recorded (2).
//   T: W12 the deadspot mode ignored (2), W14 the extra ball's own drain written as n=1 (1), W15 the drain line never saying n (3), W16 the multiball mode ignored (2).
//   FOUND ON THE SWEEPS, said plainly. FIRST: W02, W03 and W14 went 0 red, and the cause was this gate: Round R's ok() took any function for a pass, so the three checks written as functions
//   were never run. ok() now calls a function. SECOND: with those checks running, the drain-line check went red under unrelated sabotages (a ball booked at its 60 s limit can end the loop
//   before its drain, so "three n=1 lines" was a coin), and W14 was still 0 red (the extra ball draining with n=1 ends the ball early, which shows only when the main ball outlives it by 10 s).
//   The command now records every drain with its n beside the balls in the record before it (rec.drains), the check asks that they agree and counts n=1 lines against the balls booked by
//   drain; the THIRD sweep is the one above, all 12 red. Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopS.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as S from "../../brain/vpxLoopS.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopSRun-selfcheck.mjs");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STANDIN = path.join(HERE, "vpxLoopStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (typeof cond === "function") { try { cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };   // a check given as a function is CALLED (Round R's ok took any function for a pass, and three checks here passed unread until the sweep found it)
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir();
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status;
const rd = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).read;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloops-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 3;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), three runs at a time on ports 48940 and up");
    const outFile = path.join(tmp, "default.json");
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48940", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        deadspot: () => C.runLoopS({ port: 48941, work: path.join(tmp, "w-deadspot"), kit: kitFor("deadspot", { limits: { hardStopS: 300 } }) }),
        multiball: () => C.runLoopS({ port: 48942, work: path.join(tmp, "w-multiball"), kit: kitFor("multiball", { limits: { hardStopS: 300 } }) }),
        nounpause: () => C.runLoopS({ port: 48943, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause") }),
        holdall: () => C.runLoopS({ port: 48944, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 45 } }) }),
    };
    const names = Object.keys(jobs);
    const got = await pool(names.map((k) => jobs[k]), CONCURRENT);
    const Rr = Object.fromEntries(names.map((k, i) => [k, got[i]]));
    const d = Rr.default.value, all = names.map((nm) => (nm === "default" ? d : Rr[nm]));
    console.log("  ----  the default run's report (shortened: one ball a player):");
    for (const l of Rr.default.kept) console.log(scrub(`        ${l}`));
    const ourLog = (nm) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "swek-loop.log"), "utf8"); } catch (e) { return ""; } };
    const sidecar = (nm) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "table", "exampleTable.vbs"), "utf8"); } catch (e) { return ""; } };
    const drains = (nm) => ourLog(nm).split(/\r?\n/).filter((l) => /SWEKPROBE drain /.test(l));

    console.log("\n  A1. the default run");
    ok("the record is a shortened one, names Round S's registration, and the brain is L600 by its sha", d.shortened === true && d.registration.commit === S.REGISTRATION_S.commit && d.registration.file === S.REGISTRATION_S.file && !!d.l600 && d.l600.weightsHash === V.L600.weightsHash);
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the table's script the program was given is Round S's (its drain sub counts the balls), and every drain line it wrote says n=1 (one line at least for each ball booked by drain; a ball booked by its limit may end the loop before its drain)", () => {
        const sc = sidecar("default"), dl = drains("default");
        return sc.includes("SwekBallsAtDrain") && sc.includes("SwekDrain") && dl.length >= Math.max(1, d.balls.filter((b) => b.end === "drain").length) && dl.every((l) => / n=1\b/.test(l));
    }, `${drains("default").length} drain lines; ${d.balls.filter((b) => b.end === "drain").length} balls booked by drain`);
    ok("!! stage F ran before any launch: ten presses, each lifted its flipper to 0.9 within 250 ms; SF HELD",
        d.stageF.length === 10 && d.stageF.every((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= 250 && p.maxFrac >= 0.9) && st(d, "SF") === "HELD", d.stageF.map((p) => Math.round(p.reachedMs)).join(" "));
    ok("S0 HELD, SM HELD (presses in play, stage F's and the pulses not among them), SL NOT READ below its 10 launches, SN MISSED at one ball a player, ST HELD",
        st(d, "S0") === "HELD" && st(d, "SM") === "HELD" && st(d, "SL") === "NOT READ" && st(d, "SN") === "MISSED" && ["SS", "S1", "S2"].every((id) => st(d, id) === "NOT READ") && st(d, "ST") === "HELD", `${rd(d, "SM")}; ${rd(d, "SL")}`);
    ok("!! three balls booked in the order PERMS[0], each by drain or limit, each in play more than 0 and at most 60 s",
        d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === V.PERMS[0].join(",") && d.balls.every((b) => (b.end === "drain" || b.end === "limit") && b.inPlayS > 0 && b.inPlayS <= V.LIMIT_S), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("!! the coil hold on the SCRIPT clock is at most 1.5 s and a tick (1,520 ms) and some press came near it (over 1 s)", d.holdMsScript.every((m) => m <= 1520) && Math.max(...d.holdMsScript) > 1000, d.holdMsScript.join(" / ") + " ms");
    ok("every datagram was answered, and keep-alives went out", d.sent.total > 0 && d.sent.acked === d.sent.total && d.sent.keepalives > 0, `${d.sent.acked} of ${d.sent.total}; keep-alives ${d.sent.keepalives}`);
    let outRec = null; try { outRec = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ }
    ok("--out wrote the same record, and the report prints the pulses, every row and the words", !!outRec && JSON.stringify(outRec.rows) === JSON.stringify(d.rows) && Rr.default.kept.some((l) => l.includes("pulses ")) && S.ROW_IDS_S.every((id) => Rr.default.kept.some((l) => l.trimStart().startsWith(id + " "))) && Rr.default.kept.some((l) => l.includes(d.words)));

    console.log("\n  A2. one run for each new way the stand-in can go");
    const ds = Rr.deadspot;
    const noneBall = ds.balls.find((b) => b.player === "NONE");
    ok("!! deadspot: a ball that stops dead is pulsed (both flippers, 200 ms) about 5 s after it stopped, the pulse frees it, and NONE's ball -- which nobody flips -- is played on to its drain, not booked still",
        ds.ended === "balls" && ds.pulses.length >= 1 && ds.pulses.every((p) => p.freed === true) && !!noneBall && (noneBall.end === "drain" || noneBall.end === "limit") && ds.ends.still === 0 && ds.balls.length === 3,
        `${ds.pulses.map((p) => `${p.state}@(${p.x},${p.y}) ${p.freed}`).join("; ")}; ${ds.balls.map((b) => `${b.player} ${b.end} ${b.inPlayS.toFixed(1)}`).join("; ")}`);
    ok("!! deadspot: no press counted in play was sent while a pulse was down (the pulses are not in SM), each pulse was recorded as sent, and every pulse let go (no flipper held over 2 s on the loop's clock: the coil rule's 1.5 s and a pulse)", () => {
        const inPulse = ds.flips.filter((f) => ds.pulses.some((p) => Number.isFinite(p.sentMs) && f.sendMs >= p.sentMs - 1 && f.sendMs <= p.sentMs + S.PULSE.pressMs + 30));
        return ds.pulses.length >= 1 && ds.pulses.every((p) => Number.isFinite(p.sentMs)) && inPulse.length === 0 && ds.pulseSends === ds.pulses.length && ds.maxHeldMs.every((m) => m <= 2000);
    }, `presses in play ${ds.flips.length}; pulses ${ds.pulses.length}; longest hold ${ds.maxHeldMs.join(" / ")} ms`);
    const mb = Rr.multiball;
    ok("!! multiball: each ball's second ball drains with n=2, the drain does NOT end the ball (three balls booked, none unlaned), and each ball that had two on the table was played on past the extra ball's drain",
        mb.ended === "balls" && mb.multiDrains.length >= 1 && mb.multiDrains.every((x) => x.n === 2) && mb.balls.length === 3 && mb.ends.unlaned === 0 && mb.balls.filter((b) => b.maxBalls === 2).length >= 1 && mb.balls.filter((b) => b.maxBalls === 2).every((b) => b.inPlayS >= 5),
        `multi drains ${mb.multiDrains.length}; ${mb.balls.map((b) => `${b.player} ${b.end} ${b.inPlayS.toFixed(1)} max ${b.maxBalls}`).join("; ")}; ends ${JSON.stringify(mb.ends)}`);
    ok("!! multiball: the drain lines the program wrote say n=2 inside the multiball and n=1 at each ball's end, and every drain's n is the number of balls in the record before it (whichever of the two balls drained first)",
        () => { const dl = drains("multiball"); return dl.filter((l) => / n=2\b/.test(l)).length === mb.multiDrains.length && dl.filter((l) => / n=1\b/.test(l)).length >= Math.max(1, mb.balls.filter((b) => b.end === "drain").length) && mb.drains.length >= 3 && mb.drains.every((x) => x.n === x.ballsBefore); },
        `${drains("multiball").map((l) => l.replace(/^.*drain /, "")).join(" | ")}; n against the balls before: ${mb.drains.map((x) => `${x.n}/${x.ballsBefore}`).join(" ")}`);
    const nu = Rr.nounpause;
    ok("no unpause: S0 MISSED, every other row but ST NOT READ, the words say the loop never reached a game", st(nu, "S0") === "MISSED" && ["SF", "SL", "SM", "SD", "SN", "SS", "S1", "S2"].every((id) => st(nu, id) === "NOT READ") && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    const ha = Rr.holdall;
    ok("!! a brain that holds both flippers for ever: on the script clock each is held 1.5 s (1,490 to 1,520 ms) and not lifted again while still wanted", ha.holdMsScript.every((m) => m >= 1490 && m <= 1520) && ha.sent.flips <= 4 * Math.max(1, ha.balls.length + 1) + 20 + 4 * ha.pulses.length, `${ha.holdMsScript.join(" / ")} ms; flipper datagrams ${ha.sent.flips} (stage F's 20 among them); pulses ${ha.pulses.length}`);
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    REPORT.table("A: Round S's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "S0", "SF", "SD", "SN", "balls", "pulses", "multi drains"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, st(x, "S0"), st(x, "SF"), st(x, "SD"), st(x, "SN"), x.balls.length, x.pulses.length, x.multiDrains.length]; }), "The stand-in is our simulator behind round I's plumbing; nothing here is evidence about VPX.");

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_S.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopS({ vpxDir, port: 48872, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportS(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: ten rows S0 to ST, words, a job's seconds", rec.rows.map((r) => r.id).join(",") === S.ROW_IDS_S.join(",") && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was L600 by its sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.l600 && rec.l600.weightsHash === V.L600.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace, pulses: rec.pulses.map((p) => [Math.round(p.t * 10) / 10, p.x, p.y, p.state, p.freed]), pulseSends: rec.pulseSends, multiDrains: rec.multiDrains, drains: rec.drains.map((x) => [Math.round(x.t * 10) / 10, x.n, x.ballsBefore, x.multi ? 1 : 0, x.booked ? 1 : 0]),
        };
        console.log(scrub("VPXLOOPS_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows S0..ST, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  ST on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
