#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopTRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round T, the trained brain plays VPX, fourth try (brain/VPX_LOOP_T_WIP.md,
// registered at c9d1c17d5 before any code). Run: node tools/ship/vpxLoopTRun-selfcheck.mjs   (about four minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopT-selfcheck.mjs.
//
// TWO SECTIONS, as in Rounds Q's, R's and S's Run gates:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, three runs at a time on ports 48950 and
//      up: a short default play, the new kicker mode, the multiball mode (Round S's rule carried), no unpause, and a brain that holds both flippers for ever. *** ITS PASS ROWS SAY THE LOOP DOES
//      WHAT THE REGISTER SAYS. THEY SAY NOTHING ABOUT VPX. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows T0 to TT are READ and PRINTED, NOT ASSERTED. It prints one line
//      `VPXLOOPT_JSON {...}` (the record without its large arrays, with the trace, the pulses, the asks and kicks, and the drains) so the rig's result carries the read. Its hard stop is the
//      command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and the gate says so.
//
// SABOTAGES (11, each one edit, the gate run whole, the file restored and its md5 checked, the gate's stand-ins stopped by folder after each; C is tools/ship/vpxLoopT.mjs, T is
// tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER they were run):
//   C: Y01 no ask ever written (2), Y02 the kick lines not recorded (2), Y03 Round S's script (no kick check) given to the program (3), Y04 the kick line not parsed (2), Y05 the trace with the
//   lowest ball only (1), Y06 the pulses without every ball (1), Y07 the asks and kicks not kept in the record (2), Y08 the ask written under another name than the script looks for (2).
//   T: Y12 the kicker mode ignored (2), Y13 the ask answered and the ball not let go (2), Y14 the ask file never deleted, so it is answered again and again (3).
//   All 11 went red on the first sweep. Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopT.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as T from "../../brain/vpxLoopT.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopTRun-selfcheck.mjs");
const HERE = path.dirname(fileURLToPath(import.meta.url));
const STANDIN = path.join(HERE, "vpxLoopStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; if (typeof cond === "function") { try { cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };   // a check given as a function is CALLED (Round R's ok took any function for a pass, and three of Round S's checks passed unread until its sweep found it)
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir();
const scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status;
const rd = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).read;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopt-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 3;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), three runs at a time on ports 48950 and up");
    const outFile = path.join(tmp, "default.json");
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48950", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        kicker: () => C.runLoopT({ port: 48951, work: path.join(tmp, "w-kicker"), kit: kitFor("kicker", { limits: { hardStopS: 160 } }) }),
        multiball: () => C.runLoopT({ port: 48952, work: path.join(tmp, "w-multiball"), kit: kitFor("multiball", { limits: { hardStopS: 300 } }) }),
        nounpause: () => C.runLoopT({ port: 48953, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause") }),
        holdall: () => C.runLoopT({ port: 48954, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 45 } }) }),
    };
    const names = Object.keys(jobs);
    const got = await pool(names.map((k) => jobs[k]), CONCURRENT);
    const Rr = Object.fromEntries(names.map((k, i) => [k, got[i]]));
    const d = Rr.default.value, all = names.map((nm) => (nm === "default" ? d : Rr[nm]));
    console.log("  ----  the default run's report (shortened: one ball a player):");
    for (const l of Rr.default.kept) console.log(scrub(`        ${l}`));
    const ourLog = (nm) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "swek-loop.log"), "utf8"); } catch (e) { return ""; } };
    const sidecar = (nm) => { try { return fs.readFileSync(path.join(tmp, "w-" + nm, "table", "exampleTable.vbs"), "utf8"); } catch (e) { return ""; } };
    const lines = (nm, kind) => ourLog(nm).split(/\r?\n/).filter((l) => l.includes("SWEKPROBE " + kind + " "));

    console.log("\n  A1. the default run");
    ok("the record is a shortened one, names Round T's registration, and the brain is L600 by its sha", d.shortened === true && d.registration.commit === T.REGISTRATION_T.commit && d.registration.file === T.REGISTRATION_T.file && !!d.l600 && d.l600.weightsHash === V.L600.weightsHash);
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the table's script the program was given is Round T's (the kick check called after SwekTick, the drain line with n), and with no ball at the kicker nothing was asked and nothing kicked", () => {
        const sc = sidecar("default");
        return sc.includes("    SwekTick\r\n    SwekKickCheck\r\n") && sc.includes("Sub SwekKickCheck()") && sc.includes("SwekBallsAtDrain") && d.asks.length === 0 && d.kicks.length === 0 && lines("default", "kick").length === 0 && lines("default", "drain").every((l) => / n=1\b/.test(l));
    }, `asks ${d.asks.length}, kicks ${d.kicks.length}`);
    ok("!! stage F ran: ten presses, each lifted its flipper to 0.9 within 250 ms; TF HELD", d.stageF.length === 10 && d.stageF.every((p) => Number.isFinite(p.reachedMs) && p.reachedMs <= 250 && p.maxFrac >= 0.9) && st(d, "TF") === "HELD", d.stageF.map((p) => Math.round(p.reachedMs)).join(" "));
    ok("T0 HELD, TM HELD, TL NOT READ below its 10 launches, TK NOT READ with no kick, TN MISSED at one ball a player, TT HELD",
        st(d, "T0") === "HELD" && st(d, "TM") === "HELD" && st(d, "TL") === "NOT READ" && st(d, "TK") === "NOT READ" && st(d, "TN") === "MISSED" && ["TS", "T1", "T2"].every((id) => st(d, id) === "NOT READ") && st(d, "TT") === "HELD", `${rd(d, "TM")}; ${rd(d, "TK")}`);
    ok("!! three balls booked in the order PERMS[0], each by drain or limit", d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === V.PERMS[0].join(",") && d.balls.every((b) => b.end === "drain" || b.end === "limit"), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("!! the trace carries every ball: each point's list has as many balls as the point says, and its lowest is the point's X and Y", d.trace.length > 20 && d.trace.every((p) => Array.isArray(p[5]) && p[5].length === p[3] && (p[3] === 0 || p[5].some((b) => b[0] === p[1] && b[1] === p[2]))), `${d.trace.length} points`);
    ok("every datagram was answered, the coil hold on the script clock is at most 1,520 ms, and --out wrote the same record", () => { let o = null; try { o = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ } return d.sent.acked === d.sent.total && d.holdMsScript.every((m) => m <= 1520) && !!o && JSON.stringify(o.rows) === JSON.stringify(d.rows) && Rr.default.kept.some((l) => l.includes("asks ")) && T.ROW_IDS_T.every((id) => Rr.default.kept.some((l) => l.trimStart().startsWith(id + " "))); });

    console.log("\n  A2. the kicker, and Round S's multiball carried");
    const kk = Rr.kicker;
    ok("!! kicker: a ball held at the kicker, still for 20 s, is asked for, our script's check answers each ask with a kick line (ok=1), and each kick frees it; asks at least 20 s apart, each naming every ball with one at the kicker",
        kk.asks.length >= 3 && kk.kicks.length >= kk.asks.length - 1 && kk.kicks.length >= 3 && kk.kicks.every((k) => k.ok === 1) && kk.kicks.filter((k) => k.freed !== null).every((k) => k.freed === true) && kk.asks.every((a, i) => i === 0 || a.t - kk.asks[i - 1].t >= 20 - 0.02) && kk.asks.every((a) => a.balls.some((b) => T.nearKicker(b[0], b[1]))) && st(kk, "TK") === "HELD",
        `asks ${kk.asks.map((a) => a.t.toFixed(1)).join(" ")}; kicks ${kk.kicks.map((k) => `${k.ok}/${k.freed}`).join(" ")}; ${rd(kk, "TK")}`);
    ok("!! kicker: the kick lines the program wrote are as many as the kicks recorded, and every kick came after its ask (within the check's second and a poll)", () => { const kl = lines("kicker", "kick"); return kl.length === kk.kicks.length && kk.kicks.every((k, i) => kk.asks[i] && k.t >= kk.asks[i].t && k.t - kk.asks[i].t <= 1.5); }, `${lines("kicker", "kick").length} kick lines`);
    ok("!! kicker: the pulses at the kicker are left out of TD (counted as at the kicker), each pulse keeps every ball's position, and the held ball, still 10 s, is booked still before its kick, as the register's still rule says",
        kk.pulses.length >= 1 && kk.pulses.every((p) => Array.isArray(p.balls) && p.balls.length >= 1) && new RegExp(`; ${kk.pulses.filter((p) => T.nearKicker(p.x, p.y)).length} at the kicker`).test(rd(kk, "TD")) && kk.pulses.some((p) => T.nearKicker(p.x, p.y)) && kk.ends.still >= 2 && kk.stalled === false,
        `${rd(kk, "TD")}; ends ${JSON.stringify(kk.ends)}; ended ${kk.ended}`);
    const mb = Rr.multiball;
    ok("multiball (Round S's rule carried): a drain inside a multiball does not end the ball, and every drain's n is the number of balls in the record before it", mb.ended === "balls" && mb.multiDrains.length >= 1 && mb.balls.length === 3 && mb.ends.unlaned === 0 && mb.drains.length >= 3 && mb.drains.every((x) => x.n === x.ballsBefore), `multi drains ${mb.multiDrains.length}; ${mb.drains.map((x) => `${x.n}/${x.ballsBefore}`).join(" ")}`);
    const nu = Rr.nounpause;
    ok("no unpause: T0 MISSED, every other row but TT NOT READ, the words say the loop never reached a game", st(nu, "T0") === "MISSED" && ["TF", "TL", "TM", "TD", "TK", "TN", "TS", "T1", "T2"].every((id) => st(nu, id) === "NOT READ") && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    const ha = Rr.holdall;
    ok("!! a brain that holds both flippers for ever: on the script clock each is held 1.5 s (1,490 to 1,520 ms)", ha.holdMsScript.every((m) => m >= 1490 && m <= 1520), `${ha.holdMsScript.join(" / ")} ms`);
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    REPORT.table("A: Round T's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "T0", "TF", "TK", "TN", "balls", "pulses", "asks", "kicks"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, st(x, "T0"), st(x, "TF"), st(x, "TK"), st(x, "TN"), x.balls.length, x.pulses.length, x.asks.length, x.kicks.length]; }), "The stand-in is our simulator behind round I's plumbing; nothing here is evidence about VPX.");

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_T.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopT({ vpxDir, port: 48873, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportT(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: eleven rows T0 to TT, words, a job's seconds", rec.rows.map((r) => r.id).join(",") === T.ROW_IDS_T.join(",") && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was L600 by its sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.l600 && rec.l600.weightsHash === V.L600.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace, pulses: rec.pulses.map((p) => [Math.round(p.t * 10) / 10, p.x, p.y, p.state, p.freed, p.balls || null]), asks: rec.asks.map((a) => [Math.round(a.t * 10) / 10, a.balls]), kicks: rec.kicks.map((k) => [Math.round(k.t * 10) / 10, k.ok, k.freed]), pulseSends: rec.pulseSends, multiDrains: rec.multiDrains, drains: rec.drains.map((x) => [Math.round(x.t * 10) / 10, x.n, x.ballsBefore, x.multi ? 1 : 0, x.booked ? 1 : 0]),
        };
        console.log(scrub("VPXLOOPT_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows T0..TT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  TT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
