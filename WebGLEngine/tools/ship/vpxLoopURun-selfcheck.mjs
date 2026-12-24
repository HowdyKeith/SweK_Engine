#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopURun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round U, the physics gap (brain/VPX_LOOP_U_WIP.md, registered at 638db74b1
// before any code). Run: node tools/ship/vpxLoopURun-selfcheck.mjs   (about four minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopU-selfcheck.mjs.
//
// TWO SECTIONS, as in Rounds Q's to T's Run gates:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, three runs at a time on ports 48960 and
//      up: a short default play, the kicker, the kicker with an ask file the script cannot delete (`stickyask`, as on VPX in Round T), the multiball, no unpause, and a brain that holds both
//      flippers for ever. The stand-in plays our own home table, so the yardstick, read through the whole plumbing, must give back that table's gravity (25). Its rows are checked only where they
//      do not hang on how much a short play happens to flip (Round T's Run gate went red on the rig on exactly that). *** ITS PASS ROWS SAY THE LOOP DOES WHAT THE REGISTER SAYS. THEY SAY NOTHING
//      ABOUT VPX. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows U0 to UT are READ and PRINTED, NOT ASSERTED. It prints one line
//      `VPXLOOPU_JSON {...}` (the record without its large arrays, with both sides' measures, the asks and kicks with del=, the pulses, the drains and the trace) so the rig's result carries the
//      read. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and the gate says so.
//
// SABOTAGES (13, each one edit, the gate run whole, the file restored and its md5 checked, the gate's stand-ins stopped by folder after each; C is tools/ship/vpxLoopU.mjs, T is
// tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER they were run):
//   C: W01 Round T's script given to the program (3), W02 the kick line parsed by Round T's parser, losing del= (2), W03 no samples kept (2), W04 no new segment at a new ball (1, after the mend
//   below), W05 VPX's side measured on its first 500 samples only (2), W06 the reference replaced by VPX's own samples (2), W07 the loop never deleting its own ask file (1, after the mend below),
//   W08 del= not kept (2), W09 a sample counted as dropped (1), W13 the kicks cut to the first (2).
//   T: W10 the stand-in ignoring the stamp (1), W11 the stand-in not seeing Round U's script (2), W12 the stand-in deleting a sticky ask (1).
//   FOUND ON THE SWEEP, said plainly: W04 went 0 red -- the stand-in writes an empty record between balls, so a change of n split the segments anyway; Round T's VPX record had none, so on VPX
//   only the new-ball split keeps two balls apart. The record now counts the new-ball splits (sampleNewBalls) and A1 checks one per ball. W07 went 0 red -- the loop's clean-up at its stop hid
//   that the 3 s delete never ran; each ask now records when the loop deleted it, and A2 checks 2.5 to 4 s. Both are 1 red after the mends. (The mend added one counter to brain/vpxLoopU.mjs's
//   sampler after its pure sweep; the pure gate is green with it.) Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopU.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopURun-selfcheck.mjs");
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopu-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 3;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), three runs at a time on ports 48960 and up");
    const outFile = path.join(tmp, "default.json");
    const refM = U.referenceMeasures();   // worked out once BEFORE the runs: the runs share this process, and 11 s of our simulator inside one would stall the others
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48960", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        kicker: () => C.runLoopU({ port: 48961, work: path.join(tmp, "w-kicker"), kit: kitFor("kicker", { limits: { hardStopS: 160 } }) }),
        sticky: () => C.runLoopU({ port: 48962, work: path.join(tmp, "w-sticky"), kit: kitFor("kicker,stickyask", { limits: { hardStopS: 160 } }) }),
        multiball: () => C.runLoopU({ port: 48963, work: path.join(tmp, "w-multiball"), kit: kitFor("multiball", { limits: { hardStopS: 300 } }) }),
        nounpause: () => C.runLoopU({ port: 48964, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause") }),
        holdall: () => C.runLoopU({ port: 48965, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 45 } }) }),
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
    ok("the record is a shortened one, names Round U's registration, and the brain is L600 by its sha", d.shortened === true && d.registration.commit === U.REGISTRATION_U.commit && d.registration.file === U.REGISTRATION_U.file && !!d.l600 && d.l600.weightsHash === V.L600.weightsHash);
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the table's script the program was given is Round U's (the MENDED kick check, by the stamp, called after SwekTick), and with no ball at the kicker nothing was asked and nothing kicked", () => {
        const sc = sidecar("default");
        return sc.includes("    SwekTick\r\n    SwekKickCheck\r\n") && sc.includes("If stamp = \"\" Or stamp = SwekLastStamp Then") && sc.includes("& \" del=\" & del") && d.asks.length === 0 && d.kicks.length === 0 && lines("default", "kick").length === 0;
    }, `asks ${d.asks.length}, kicks ${d.kicks.length}`);
    ok("!! both sides measured: VPX's side (here the stand-in) from the record's own samples, ours exactly the reference's", () => d.measures && d.measures.samples > 1000 && d.measures.speed.n > 1000 && d.measures.place.n > 1000 && d.samplesDropped === 0 && d.sampleNewBalls === d.balls.length && JSON.stringify(d.reference) === JSON.stringify(refM),
        `samples ${d.measures && d.measures.samples}; speed samples ${d.measures && d.measures.speed.n}; a new segment at each of ${d.sampleNewBalls} new balls (on VPX no empty record need fall between balls)`);
    ok("!! THE YARDSTICK THROUGH THE WHOLE PLUMBING gives back the stand-in's own physics: our home table's gravity, 25 within 2.5, from at least 5 windows; and the ball stays inside our playfield (at least 0.9)",
        !!d.measures && d.measures.gravity.kept >= 5 && near(d.measures.gravity.g, 25, 2.5) && d.measures.place.inside >= 0.9, d.measures ? `gravity ${d.measures.gravity.g} from ${d.measures.gravity.kept} of ${d.measures.gravity.windows}; inside ${d.measures.place.inside}` : "none");
    ok("U0 HELD, UK NOT READ with no ask, UN MISSED at one ball a player, U1 NOT READ, UT HELD; UG to UP each scored with its read (their status hangs on how much a short play flips, and is not asserted)",
        st(d, "U0") === "HELD" && st(d, "UK") === "NOT READ" && st(d, "UN") === "MISSED" && st(d, "U1") === "NOT READ" && st(d, "UT") === "HELD" && ["UG", "UV", "UH", "UP"].every((id) => ["HELD", "MISSED", "NOT READ"].includes(st(d, id)) && /VPX|percent/.test(rd(d, id))),
        ["UG", "UV", "UH", "UP"].map((id) => `${id} ${st(d, id)}`).join(", "));
    ok("!! three balls booked in the order PERMS[0], each by drain or limit", d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === V.PERMS[0].join(",") && d.balls.every((b) => b.end === "drain" || b.end === "limit"), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("every datagram was answered, the coil hold on the script clock is at most 1,520 ms, and --out wrote the same record with both sides' measures", () => { let o = null; try { o = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ } return d.sent.acked === d.sent.total && d.holdMsScript.every((m) => m <= 1520) && !!o && JSON.stringify(o.rows) === JSON.stringify(d.rows) && JSON.stringify(o.measures) === JSON.stringify(d.measures) && Rr.default.kept.some((l) => l.includes("measures VPX:")) && U.ROW_IDS_U.every((id) => Rr.default.kept.some((l) => l.trimStart().startsWith(id + " "))); });

    console.log("\n  A2. the kick check mended, and Round S's multiball carried");
    const kk = Rr.kicker, sk = Rr.sticky;
    ok("!! kicker: a ball held at the kicker is asked for, and each ask gets ONE kick line, the file gone afterwards (del=1); UK HELD", kk.asks.length >= 3 && kk.kicks.length >= 3 && kk.kicks.length <= kk.asks.length && kk.kicks.every((k) => k.ok === 1 && k.del === 1) && st(kk, "UK") === "HELD" && lines("kicker", "kick").length === kk.kicks.length && lines("kicker", "kick").every((l) => / del=1\b/.test(l)),
        `asks ${kk.asks.length}, kicks ${kk.kicks.map((k) => `${k.ok}/${k.del}`).join(" ")}; ${rd(kk, "UK")}`);
    ok("!! ROUND T'S DEFECT, MENDED: with an ask file the script cannot delete (stickyask), still ONE kick an ask (del=0 each), every kick within 3 s of its ask; UK HELD",
        sk.asks.length >= 3 && sk.kicks.length >= 3 && sk.kicks.length <= sk.asks.length && sk.kicks.every((k) => k.del === 0) && U.kicksAgainstAsks(sk.asks, sk.kicks).ok && st(sk, "UK") === "HELD" && lines("sticky", "kick").length === sk.kicks.length,
        `asks ${sk.asks.map((a) => a.t.toFixed(1)).join(" ")}; kicks ${sk.kicks.map((k) => `${k.t.toFixed(1)}/${k.del}`).join(" ")}`);
    ok("!! the loop deleted its own ask file 3 s after writing it (each ask but a last one cut off by the stop, within 2.5 to 4 s), and none is left after the sticky run", () => { const done = sk.asks.filter((a) => Number.isFinite(a.loopDeletedMs)); return done.length >= sk.asks.length - 1 && done.length >= 3 && done.every((a) => a.loopDeletedMs - a.sentMs >= 2500 && a.loopDeletedMs - a.sentMs <= 4000) && !fs.existsSync(path.join(tmp, "w-sticky", "swek-loop.log.kick")); }, sk.asks.map((a) => (Number.isFinite(a.loopDeletedMs) ? a.loopDeletedMs - a.sentMs : "-")).join(" ") + " ms");
    const mb = Rr.multiball;
    ok("multiball (Round S's rule carried): a drain inside a multiball does not end the ball, and every drain's n is the number of balls in the record before it", mb.ended === "balls" && mb.multiDrains.length >= 1 && mb.balls.length === 3 && mb.ends.unlaned === 0 && mb.drains.length >= 3 && mb.drains.every((x) => x.n === x.ballsBefore), `multi drains ${mb.multiDrains.length}; ${mb.drains.map((x) => `${x.n}/${x.ballsBefore}`).join(" ")}`);
    const nu = Rr.nounpause;
    ok("no unpause: U0 MISSED, every other row but UT NOT READ, the words say the loop never reached a game", st(nu, "U0") === "MISSED" && ["UK", "UN", "UG", "UV", "UH", "UP", "U1"].every((id) => st(nu, id) === "NOT READ") && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    const ha = Rr.holdall;
    ok("!! a brain that holds both flippers for ever: on the script clock each is held 1.5 s (1,490 to 1,520 ms)", ha.holdMsScript.every((m) => m >= 1490 && m <= 1520), `${ha.holdMsScript.join(" / ")} ms`);
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    REPORT.table("A: Round U's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "U0", "UK", "UG", "gravity", "balls", "asks", "kicks"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, st(x, "U0"), st(x, "UK"), st(x, "UG"), x.measures ? x.measures.gravity.g : "-", x.balls.length, x.asks.length, x.kicks.length]; }), "The stand-in is our simulator behind round I's plumbing; nothing here is evidence about VPX.");

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_U.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopU({ vpxDir, port: 48874, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportU(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: nine rows U0 to UT, words, a job's seconds, both sides' measures", rec.rows.map((r) => r.id).join(",") === U.ROW_IDS_U.join(",") && !!rec.measures && !!rec.reference && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was L600 by its sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.l600 && rec.l600.weightsHash === V.L600.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace, pulses: rec.pulses.map((p) => [Math.round(p.t * 10) / 10, p.x, p.y, p.state, p.freed, p.balls || null]), asks: rec.asks.map((a) => [Math.round(a.t * 10) / 10, a.balls]), kicks: rec.kicks.map((k) => [Math.round(k.t * 10) / 10, k.ok, k.freed, k.del ?? null]), measures: rec.measures, reference: rec.reference, samplesDropped: rec.samplesDropped, pulseSends: rec.pulseSends, multiDrains: rec.multiDrains, drains: rec.drains.map((x) => [Math.round(x.t * 10) / 10, x.n, x.ballsBefore, x.multi ? 1 : 0, x.booked ? 1 : 0]),
        };
        console.log(scrub("VPXLOOPU_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows U0..UT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  UT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
