#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopVRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round V's VPX half (brain/VPX_LOOP_V_WIP.md, registered at 9e9425ea9
// before any code). Run: node tools/ship/vpxLoopVRun-selfcheck.mjs   (about two and a half minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopV-selfcheck.mjs.
//
// TWO SECTIONS, as in Rounds Q's to U's Run gates:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, six runs at a time on ports 48980 and
//      up: a short default play with X (the simulator half's champion, by its sha), the kicker with an ask file the script cannot delete (Round U's mended check carried), the multiball, no
//      unpause, a brain that holds both flippers for ever, and THE LEFT FLIPPER'S DEAD SPOT (`deadleft`: a ball caught at the left base that a pulse does not free and a 900 ms hold of the left
//      flipper does). The stand-in plays our own home table, so the yardstick through the whole plumbing must give back its gravity (25). *** ITS PASS ROWS SAY THE LOOP DOES WHAT THE REGISTER
//      SAYS. THEY SAY NOTHING ABOUT VPX, AND NOTHING ABOUT THE SHAPE OF VPX'S DEAD SPOT. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows V0 to VT are READ and PRINTED, NOT ASSERTED. It prints one line
//      `VPXLOOPV_JSON {...}` (the record without its large arrays: the rows, both sides' measures and Round U's, the escapes and pulses with where every ball lay, the asks and kicks, the drains
//      and the trace) so the rig's result carries the read. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and says so.
//
// SABOTAGES (19, each one edit in its own worktree on its own ports, the gate run whole; C is tools/ship/vpxLoopV.mjs, T is tools/ship/vpxLoopStandin.mjs; red counts in brackets; logged AFTER
// they were run; five runs with no edit were all green):
//   C: R01 no escape pressed (3), R02 the escape on the far flipper (2), R03 the escape cut at 500 ms (2), R04 the players in another order (1), R05 samples without their player (1), R06 a brain
//   that is not the champion (9), R07 round 6's reference for VX's (the gate crashes on the report, exit 1), R08 Round U's measures dropped (2), R09 a pulse the escape replaced kept as a pulse (1),
//   R10 no new segment at a new ball (1), R11 the escapes not recorded (2), R12 a record during the escape pressing the player's want instead (2), R15 Round T's script (2), R16 no coil rule (1),
//   R17 the escape never over (1, after the mend below), R18 VPX's side measured on its first 900 samples (2), R19 the escape's end recorded 400 ms late (1).
//   T: R13 the dead spot freed by a 100 ms hold (2), R14 the ball caught at the right base (2).
//   FOUND, said plainly: (1) R17 was caught by no check of the escape; each escape now records when its presses ended, and A2 checks 1.8 s. (2) `every datagram was answered` went red on edits
//   that cannot touch it: the loop closed its socket right after its last releases, before their answers. The command now waits up to 0.5 s for them; two of the five runs with no edit show two
//   answers collected in that wait. (3) The hold-both run stopped at 45 s, before X's turn (X is third here; L600 was first in Round U); it now has time to reach X, and the check asks for X's
//   ball. (4) A first pass gave `vpx exited` on edits that cannot cause it: R07's crash had left stand-ins holding ports; those results were thrown away and run again.
//   Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopV.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopVRun-selfcheck.mjs");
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopv-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

// The hard stops count from the command's start, which waits 15 s to see the program stay up (Round Q's LIMITS.aliveMs) before anything else.
const CONCURRENT = 6;
const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra });
const quiet = async (f) => { const log = console.log; const kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };

try {
    sec("A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), six runs at a time on ports 48980 and up");
    const outFile = path.join(tmp, "default.json");
    const refM = VV.referenceMeasuresV(), refU = U.referenceMeasures();   // worked out once BEFORE the runs: the runs share this process, and seconds of our simulator inside one would stall the others
    const never = { act: () => [-1, -1, 0], weightsHash: "never-presses" };
    const jobs = {
        default: () => quiet(() => C.main(["--port", "48980", "--work", path.join(tmp, "w-default"), "--out", outFile], { kit: kitFor("", { limits: { hardStopS: 300 } }) })),
        sticky: () => C.runLoopV({ port: 48981, work: path.join(tmp, "w-sticky"), kit: kitFor("kicker,stickyask", { brain: never, limits: { hardStopS: 140 } }) }),
        multiball: () => C.runLoopV({ port: 48982, work: path.join(tmp, "w-multiball"), kit: kitFor("multiball", { brain: never, limits: { hardStopS: 300 } }) }),
        nounpause: () => C.runLoopV({ port: 48983, work: path.join(tmp, "w-nounpause"), kit: kitFor("nounpause", { brain: never }) }),
        holdall: () => C.runLoopV({ port: 48984, work: path.join(tmp, "w-holdall"), kit: kitFor("", { brain: { act: () => [1, 1, 0], weightsHash: "holds-both" }, limits: { hardStopS: 200 } }) }),
        deadleft: () => C.runLoopV({ port: 48985, work: path.join(tmp, "w-deadleft"), kit: kitFor("deadleft", { brain: never, limits: { hardStopS: 125 } }) }),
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
    ok("the record is a shortened one, names Round V's registration, and the brain is X, the simulator half's champion, by its seed and sha", d.shortened === true && d.registration.commit === VV.REGISTRATION_V.commit && d.registration.file === VV.REGISTRATION_V.file && !!d.x && d.x.seed === VV.X_BRAIN.seed && d.x.weightsHash === VV.X_BRAIN.weightsHash, JSON.stringify(d.x));
    ok("the loop ended on its balls", d.ended === "balls", d.ended);
    ok("!! the table's script the program was given is Round U's, unchanged (the mended kick check by the stamp, called after SwekTick); with no ball at the kicker nothing was asked or kicked", () => {
        const sc = sidecar("default");
        return sc.includes("    SwekTick\r\n    SwekKickCheck\r\n") && sc.includes("If stamp = \"\" Or stamp = SwekLastStamp Then") && sc.includes("& \" del=\" & del") && sc.includes("round U (ours)") && d.asks.length === 0 && d.kicks.length === 0 && lines("default", "kick").length === 0;
    }, `asks ${d.asks.length}, kicks ${d.kicks.length}`);
    ok("!! both sides measured by round V's yardstick: VPX's side (here the stand-in) from the record's samples, VX's exactly the reference's; Round U's measures beside them, round 6's reference exactly", () => d.measures && d.measures.samples > 1000 && d.measures.speed.n > 1000 && d.measures.place.n > 1000 && d.samplesDropped === 0 && d.sampleNewBalls === d.balls.length
        && JSON.stringify(d.reference) === JSON.stringify(refM) && !!d.measuresU && d.measuresU.samples === d.measures.samples && JSON.stringify(d.referenceU6) === JSON.stringify(refU), `samples ${d.measures && d.measures.samples}; new balls ${d.sampleNewBalls}`);
    ok("!! every sample carries its player: samples by NONE, SCRIPTED and X, and none by a player not in the round", () => { const b = d.samplesByPlayer || {}; return VV.PLAYERS_V.every((p) => b[p] > 100) && Object.keys(b).every((k) => k === "none" || VV.PLAYERS_V.includes(k)); }, JSON.stringify(d.samplesByPlayer));
    ok("!! THE YARDSTICK THROUGH THE WHOLE PLUMBING gives back the stand-in's own physics: our home table's gravity, 25 within 2.5, from at least 5 windows; the ball inside VX's playfield (at least 0.9)",
        !!d.measures && d.measures.gravity.kept >= 5 && near(d.measures.gravity.g, 25, 2.5) && d.measures.place.inside >= 0.9, d.measures ? `gravity ${d.measures.gravity.g} from ${d.measures.gravity.kept} of ${d.measures.gravity.windows}; inside ${d.measures.place.inside}` : "none");
    ok("V0 HELD, VK and VE NOT READ (no ask, no escape), VN MISSED at one ball a player, V1 and V2 NOT READ, VT HELD; VG, VP and VH each scored with its read (their status hangs on how much a short play flips)",
        st(d, "V0") === "HELD" && st(d, "VK") === "NOT READ" && st(d, "VE") === "NOT READ" && st(d, "VN") === "MISSED" && st(d, "V1") === "NOT READ" && st(d, "V2") === "NOT READ" && st(d, "VT") === "HELD" && ["VG", "VP", "VH"].every((id) => ["HELD", "MISSED", "NOT READ"].includes(st(d, id)) && /VPX|percent/.test(rd(d, id))),
        ["VG", "VP", "VH"].map((id) => `${id} ${st(d, id)}`).join(", "));
    ok("!! three balls booked in the order PERMS_V[0] (NONE, SCRIPTED, X), each by drain or limit", d.balls.length === 3 && d.balls.map((b) => b.player).join(",") === VV.PERMS_V[0].join(",") && d.balls.every((b) => b.end === "drain" || b.end === "limit"), d.balls.map((b) => `${b.player} ${b.inPlayS.toFixed(2)} ${b.end}`).join("; "));
    ok("every datagram was answered, the coil hold on the script clock is at most 1,520 ms, and --out wrote the same record", () => { let o = null; try { o = JSON.parse(fs.readFileSync(outFile, "utf8")); } catch (e) { /* none */ } return d.sent.acked === d.sent.total && d.holdMsScript.every((m) => m <= 1520) && !!o && o.words === d.words && JSON.stringify(o.measures) === JSON.stringify(d.measures); }, `sent ${d.sent.total}, answered ${d.sent.acked} (${d.ackedBeforeWait} before the wait at the stop); hold ${d.holdMsScript.join(" / ")} ms`);

    console.log("\n  A2. THE ESCAPE at the left flipper's dead spot (deadleft), and Round U's kick check and Round S's multiball carried");
    const dl = Rr.deadleft, esc = dl.escapes || [];
    ok("!! deadleft: a ball caught at the left base; two pulses there do not free it; then escapes, each on the LEFT flipper (the nearer), at (289, 1753), each read FREED; VE HELD", esc.length >= 3 && esc.every((e) => e.side === 0 && e.x === 289 && e.y === 1753 && e.freed === true) && st(dl, "VE") === "HELD"
        && dl.pulses.length >= 2 * esc.length && dl.pulses.every((p) => p.freed !== true), `escapes ${esc.map((e) => `${e.side ? "R" : "L"}@${e.x},${e.y}/${e.freed}`).join(" ")}; pulses ${dl.pulses.map((p) => p.freed).join(" ")}; ${rd(dl, "VE")}`);
    ok("!! the escape's hold reached the program: the left flipper held at least 990 ms and at most 1,520 (the coil's own limit), and every escape followed two failed attempts at that spot", () => {
        const at = [...dl.pulses.map((p) => ({ kind: "pulse", t: p.t, freed: p.freed })), ...esc.map((e) => ({ kind: "escape", t: e.t, freed: e.freed }))].sort((a, b) => a.t - b.t);
        return dl.maxHeldMs[0] >= 990 && dl.maxHeldMs[0] <= 1520 && at.every((a, i) => a.kind !== "escape" || (i >= 2 && at[i - 1].freed === false && at[i - 2].freed === false));
    }, `left held up to ${dl.maxHeldMs[0]} ms, right ${dl.maxHeldMs[1]} ms`);
    ok("!! every escape's own presses are over 1.8 s after they began (1,790 to 1,950 ms), and the flippers go back to the player", esc.length >= 3 && esc.every((e) => e.endedMs - e.sentMs >= 1790 && e.endedMs - e.sentMs <= 1950), esc.map((e) => e.endedMs - e.sentMs).join(" ") + " ms");
    const sk = Rr.sticky;
    ok("!! Round U's mended kick check carried: with an ask file the script cannot delete, ONE kick an ask (del=0 each), every kick within 3 s of its ask; VK HELD",
        sk.asks.length >= 3 && sk.kicks.length >= 3 && sk.kicks.length <= sk.asks.length && sk.kicks.every((k) => k.del === 0) && U.kicksAgainstAsks(sk.asks, sk.kicks).ok && st(sk, "VK") === "HELD" && lines("sticky", "kick").length === sk.kicks.length,
        `asks ${sk.asks.map((a) => a.t.toFixed(1)).join(" ")}; kicks ${sk.kicks.map((k) => `${k.t.toFixed(1)}/${k.del}`).join(" ")}`);
    ok("!! the loop deleted its own ask file 3 s after writing it (2.5 to 4 s), and none is left after the sticky run", () => { const done = sk.asks.filter((a) => Number.isFinite(a.loopDeletedMs)); return done.length >= sk.asks.length - 1 && done.length >= 3 && done.every((a) => a.loopDeletedMs - a.sentMs >= 2500 && a.loopDeletedMs - a.sentMs <= 4000) && !fs.existsSync(path.join(tmp, "w-sticky", "swek-loop.log.kick")); });
    const mb = Rr.multiball;
    ok("multiball (Round S's rule carried): a drain inside a multiball does not end the ball, and every drain's n is the number of balls in the record before it", mb.ended === "balls" && mb.multiDrains.length >= 1 && mb.balls.length === 3 && mb.ends.unlaned === 0 && mb.drains.length >= 3 && mb.drains.every((x) => x.n === x.ballsBefore));
    const nu = Rr.nounpause;
    ok("no unpause: V0 MISSED, every other row but VT NOT READ, the words say the loop never reached a game", st(nu, "V0") === "MISSED" && ["VK", "VE", "VG", "VP", "VH", "VN", "V1", "V2"].every((id) => st(nu, id) === "NOT READ") && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    const ha = Rr.holdall;
    ok("!! a brain that holds both flippers for ever: on the script clock each is held 1.5 s (1,490 to 1,520 ms)", ha.balls.some((b) => b.player === "X") && ha.holdMsScript.every((m) => m >= 1490 && m <= 1520), `X's balls ${ha.balls.filter((b) => b.player === "X").length}; ${ha.holdMsScript.join(" / ")} ms`);
    ok("!! every run's program is gone after the loop stops", all.every((x) => x.processGone === true), names.filter((nm, i) => all[i].processGone !== true).join(", ") || "all gone");
    REPORT.table("A: Round V's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "V0", "VK", "VE", "gravity", "balls", "escapes", "kicks"], names.map((nm, i) => { const x = all[i]; return [nm, x.ended, st(x, "V0"), st(x, "VK"), st(x, "VE"), x.measures ? x.measures.gravity.g : "-", x.balls.length, (x.escapes || []).length, x.kicks.length]; }));

    const vpxDir = defaultVpxDir();
    const exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000;
        const hardStopS = Math.max(60, Math.min(C.LIMITS_V.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopV({ vpxDir, port: 48875, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportV(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: ten rows V0 to VT, words, a job's seconds, both sides' measures", rec.rows.map((r) => r.id).join(",") === VV.ROW_IDS_V.join(",") && !!rec.measures && !!rec.reference && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was X by its seed and sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.x && rec.x.seed === VV.X_BRAIN.seed && rec.x.weightsHash === VV.X_BRAIN.weightsHash);
        const compact = {
            registration: rec.registration, platform: rec.platform, exe: rec.exe, version: rec.version, hook: rec.hook, attempt: rec.attempt, aliveAt15s: rec.aliveAt15s, startup: rec.startup,
            ended: rec.ended, jobSeconds: rec.jobSeconds, gateSecondsAtStart: gateSoFar, hardStopS, stuck: rec.stuck, stalled: rec.stalled, sent: rec.sent, recs: rec.recs, multiBallRecs: rec.multiBallRecs, emptyRecs: rec.emptyRecs,
            tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), ratioMedian: rec.ratioMedian, holdMsScript: rec.holdMsScript, maxHeldMs: rec.maxHeldMs,
            stageF: rec.stageF.map((p) => [p.side[0], Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : null, Math.round(p.maxFrac * 1000) / 1000]), stageFNote: rec.stageFNote,
            flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length },
            launches: rec.launches.map((x) => `${x.kind[0]}${x.left ? "L" : "S"}${x.presses}/${x.afterPressMs ?? x.sinceLastPressMs ?? "-"}`).join(" "), ends: rec.ends, backs: rec.backs,
            balls: rec.balls.map((b) => [b.i, b.player, Math.round(b.inPlayS * 1000) / 1000, b.end, b.backs]), rows: rec.rows, words: rec.words, notes: rec.notes, gameLines: rec.gameLines.slice(0, 20),
            exitCode: rec.exitCode ?? null, trace: rec.trace, pulses: rec.pulses.map((p) => [Math.round(p.t * 10) / 10, p.x, p.y, p.state, p.freed, p.balls || null]), asks: rec.asks.map((a) => [Math.round(a.t * 10) / 10, a.balls]), kicks: rec.kicks.map((k) => [Math.round(k.t * 10) / 10, k.ok, k.freed, k.del ?? null]), measures: rec.measures, reference: rec.reference, measuresU: rec.measuresU, referenceU6: rec.referenceU6, x: rec.x, samplesByPlayer: rec.samplesByPlayer, escapes: rec.escapes.map((e) => [Math.round(e.t * 10) / 10, e.x, e.y, e.side, e.state, e.freed, e.balls || null]), samplesDropped: rec.samplesDropped, pulseSends: rec.pulseSends, multiDrains: rec.multiDrains, drains: rec.drains.map((x) => [Math.round(x.t * 10) / 10, x.n, x.ballsBefore, x.multi ? 1 : 0, x.booked ? 1 : 0]),
        };
        console.log(scrub("VPXLOOPV_JSON " + JSON.stringify(compact)));
        REPORT.table("B: the registered rows V0..VT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? JSON.stringify(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
        console.log(`  ----  UT on the job's clock: this gate's own seconds up to here ${((performance.now() - T_START) / 1000).toFixed(1)} (read from the job's own seconds, not asserted here)`);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}

function near(a, b, tol) { return Math.abs(a - b) <= tol; }
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
