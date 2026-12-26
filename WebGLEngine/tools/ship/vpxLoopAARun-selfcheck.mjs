#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopAARun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round AA (brain/VPX_LOOP_AA_WIP.md, registered at 7a8687c3d, before any code).
// Run: node tools/ship/vpxLoopAARun-selfcheck.mjs   (about three and a half minutes with no VPX; with VPX on the rig, up to 3,300 s more). Its pure gate is tools/ship/vpxLoopAA-selfcheck.mjs.
//
// TWO SECTIONS, as in Round Z's Run gate:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, on ports 49810 and up. The chief ones are the
//      stand-in's pauses: ROUND Z'S LOOP, UNCHANGED, must end `stuck in the lane` when the game pauses under a ball in the lane, and book `limit` a ball that did not live 60 s when it pauses under one
//      in play; this round's loop must do neither. Also: a pause in the link test, one in each attempt at stage F, one that never ends, a gap with no pause in the log, a pause in the middle of an
//      escape or a pulse, one whose line is read before the last records, a void ball that comes back into the lane, a flipper that sticks, flippers that never move, no unpause. *** NOTHING HERE SAYS WHAT VPX'S OWN PAUSE DOES. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows A0 to AT are READ and PRINTED, NOT ASSERTED, with one line `VPXLOOPAA_JSON {...}`
//      and then the log's flippers and ball as VPXLOOPY_EXTRACT lines, because the rig's result brings back this log and no file. The extract is on the SCRIPT'S clock, pauses and all; `gaps` in the JSON
//      line turns it into the game's. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and says so.
//
// SABOTAGES (39, each one edit in its own worktree on its own ports, the gate run whole; C is tools/ship/vpxLoopAA.mjs, T is tools/ship/vpxLoopStandin.mjs; red counts in brackets; the run with no edit was
// green in both passes). Those marked * were run on the present checks, the others on the 27 checks of the first pass and not again:
//   C, the pause seen: G01 its line not passed on (6), G02 the loop's clock not stopped (6), G28* never started again (14), G03 a gap voids nothing (1), G04 the script's clock for the game's (8).
//   C, what it stops: G05 the flippers left up (2), G06 LaunchBall left down (2), G10 an escape goes on (1), G38* a pulse goes on (1), G21* players and rescues allowed in it (1), G16* the play not held still (1),
//   G17 the waits by the machine's clock (1), G39* records after its line count as quiet (1).
//   C, the balls: G07 the void ball not booked (7), G08 the next player's turn (5), G09* its rescues not void (1), G11 a void ball back in the lane not the next one (1).
//   C, the tests: G12* done once only (3), G13 up to six times (1), G14* a paused one taken as done (3), G15 a pause does not break one off (1), G19* no hard stop while it waits (3), G26 the first try's pairs kept
//   (1), G29 the void ones not counted (2), G37 `paused in the tests` not said (1), G24 the link's verdict not heeded (1), G25 five pairs for twenty (1), G30 the link tested on dead flippers (1).
//   C, the record: G18 the pauses in the time played (1), G22 the open gap not kept (2), G23 what was told not kept (2), G27* the end noted after the measures (1), G31 a short play called whole (1).
//   T: G33 pauses of no length (8), G34 no 70 s more (2), G35* the table moving in one (1), G36 no `Pausing Game` line (9).
//   G20 and G32 took out a line each and are 0 red: neither line did anything, and both are gone from the loop.
//   FOUND: (1) the sweep's first start had a red with NO edit: a ball that only touched the lane in play was read as a launch with no press. The check was put right and the sweep begun again. (2) Seen by nothing
//   in the first pass: G16, G19, G21, G27, G35, G38. Four runs (lateLane, latePlay, openTest, pulse) and six checks were added. G09 and G28 had not loaded; their edits were put right. (3) *** THE ADDED RUNS
//   FOUND A FAULT IN THE LOOP: *** with records still coming after `Pausing Game`, the link test began again before the gap was read, and one pause cost two of its three tries, against the register's "the ball
//   must lie quiet for its second again". It is put right; G39 takes it out again.
//   Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync, gunzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopAA.mjs";
import * as CZ from "./vpxLoopZ.mjs";
import * as CY from "./vpxLoopY.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";
import * as Z from "../../brain/vpxLoopZ.mjs";
import * as A from "../../brain/vpxLoopAA.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopAARun-selfcheck.mjs");
const STANDIN = path.join(path.dirname(fileURLToPath(import.meta.url)), "vpxLoopStandin.mjs");
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate ended in an uncaught exception   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });
let n = 0, fails = 0, finished = false;
process.on("unhandledRejection", (e) => { n++; fails++; console.log(`  FAIL  no promise was rejected without a handler   ${String((e && e.message) || e).slice(0, 200)}`); });
process.on("exit", () => { if (!finished) { console.log("  FAIL  the gate ended before its summary line"); process.exitCode = 1; } });
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
let tLast = T_START;
const sec = (s) => { const t = performance.now(); console.log(`\n${s}   (the section before took ${((t - tLast) / 1000).toFixed(1)} s)`); tLast = t; };
const home = os.homedir(), scrub = (s) => String(s).split(home).join("~").split(home.replace(/\\/g, "/")).join("~");
const st = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).status, rd = (rec, id) => (rec.rows.find((r) => r.id === id) || {}).read;
const J = JSON.stringify, BASE = Number(process.env.SWEK_LOOPAA_PORTS) || 49810;   // the sweep moves the ports, so that several copies can run side by side

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopaa-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
// aliveMs: the wait to see the program stay up, 15 s on VPX, 3 s here
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra, limits: { aliveMs: 3000, hardStopS: 200, ...(extra.limits || {}) } });
const quiet = async (f) => { const log = console.log, kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };
const never = { act: () => [-1, -1, 0], weightsHash: "never-presses" };
/** The left held 1.2 s of every 1.5 s: it is UP when the pause comes. */
const holds = { act: () => [performance.now() % 1500 < 1200 ? 1 : -1, -1, 0], weightsHash: "holds" };

try {
    sec(`A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), on ports ${BASE} and up`);
    W.referenceMeasuresW(); (await import("../../brain/vpxLoopU.mjs")).referenceMeasures();   // worked out once before the runs, which share this process
    const outFile = path.join(tmp, "whole.json"), work = (nm) => path.join(tmp, "w-" + nm);
    const kitOf = (mode, env, extra) => { const k = kitFor(mode, { brain: never, pairs: 2, ...extra }); return { ...k, env: { ...k.env, ...env } }; };
    const run = (nm, k, mode, env = {}, extra = {}) => () => C.runLoopAA({ port: BASE + k, work: work(nm), kit: kitOf(mode, env, extra) });
    const runZ = (nm, k, mode) => () => CZ.runLoopZ({ port: BASE + k, work: work(nm), kit: kitOf(mode, {}, { pairs: 1 }) });
    /** The run, or after s seconds a record that says it never stopped: a loop that waits for ever must be a red by name, not a gate that hangs. */
    const within = (s, f) => Promise.race([f(), new Promise((res) => setTimeout(() => res({ ended: "never stopped", balls: [], pauses: [], gaps: [], tells: [], rows: [], launches: [], escapes: [], unasked: [], ends: {}, sent: {}, testVoids: {}, processGone: false }), s * 1000))]);
    const P_ = (k) => `SWEK_LOOPSTANDIN_PAUSE${k}`;
    const jobs = {   // the longest first
        whole: () => quiet(() => C.main(["--port", String(BASE), "--work", work("whole"), "--out", outFile], { kit: { ...kitFor("newest") } })),   // the whole link test, 20 pairs, and X
        lane: run("lane", 1, "pauselane"),
        play: run("play", 2, "pauseplay", { [P_("BALL")]: "3" }, { brain: holds }),
        escape: run("escape", 3, "deadleft,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "6" }),
        back: run("back", 4, "rollback,pauseplay", { [P_("BALL")]: "1" }),
        inLink: run("inLink", 5, "pausetest", { [P_("LEAD")]: "2500" }),   // records still come for 2.5 s after its line
        gap: run("gap", 6, "pauseplay", { [P_("BALL")]: "1", [P_("QUIET")]: "1" }),
        laneZ: runZ("laneZ", 7, "pauselane"),
        playZ: runZ("playZ", 8, "pauseplay"),
        open: run("open", 9, "pauselane", { [P_("MS")]: "600000" }, { limits: { hardStopS: 45 } }),
        lateLane: run("lateLane", 14, "pauselane", { [P_("MS")]: "3000", [P_("LEAD")]: "2500" }),
        latePlay: run("latePlay", 15, "deadleft,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "1", [P_("LEAD")]: "9000" }),
        openTest: () => within(75, run("openTest", 16, "pausetest", { [P_("MS")]: "600000" }, { limits: { hardStopS: 30 } })),
        pulse: run("pulse", 17, "deadspot,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "6" }),
        thrice: run("thrice", 10, "pausetest", { [P_("RAISES")]: "3,6,9" }),
        stuck: run("stuck", 11, "stickleft", {}, { pairs: 4 }),   // it sticks from its 8th raise, the link test's third
        noflip: run("noflip", 12, "noflipmove"),
        nounpause: run("nounpause", 13, "nounpause"),
    };
    const names = Object.keys(jobs), got = await pool(names.map((k) => jobs[k]), 12), Rr = Object.fromEntries(names.map((k, i) => [k, k === "whole" ? got[i].value : got[i]]));
    const d = Rr.whole, isZ = (nm) => nm.endsWith("Z"), mine = names.filter((nm) => !isZ(nm));
    console.log("  ----  the whole run's report (shortened: one ball a player):");
    for (const l of got[0].kept) console.log(scrub(`        ${l}`));
    const say = (x) => x.balls.map((b) => `${b.player} ${b.end} ${b.inPlayS.toFixed(2)}`).join(", "), order = (x) => x.balls.map((b) => `${b.i}${b.player[0]}${b.end === "void" ? "*" : ""}`).join(" ");
    const presses = (x) => x.tells.filter((q, i) => q[3] && !(i && x.tells[i - 1][3])).map((q) => q[0]);   // when LaunchBall was told to go down
    const inside = (x, ms) => x.pauses.some((p) => ms > p.fromMs + 200 && ms < (p.toMs ?? x.endMs));

    console.log("\n  A1. A PAUSE UNDER A BALL IN THE LANE (25 s, as LaunchBall is first pressed for the second ball)");
    const lz = Rr.laneZ, la = Rr.lane;
    ok("!! ROUND Z'S LOOP, UNCHANGED, takes it for a ball that will not leave: five presses, then it ends stuck in the lane", lz.ended === "stuck in the lane" && lz.balls.length === 1 && lz.launches.some((l) => !l.left && l.presses === 5), `${lz.ended}; ${say(lz)}`);
    ok("!! THIS ROUND'S LOOP waits: no press inside the pause, every ball is played, none is void, and the game goes on where it stood", la.ended === "balls" && order(la) === "0N 1S 2X" && la.pauses.length === 1 && la.pauses[0].toMs - la.pauses[0].fromMs > 24000 && !presses(la).some((m) => inside(la, m)), `${la.ended}; ${say(la)}`);
    ok("!! after it the presses begin again: the launch that got the ball out was the first one counted", (() => { const f = la.launches.filter((l) => l.kind === "first"); return f.length === 3 && f.every((l) => l.left && l.presses === 1); })(), la.launches.map((l) => `${l.kind} ${l.presses}`).join(", "));   // a ball that only touches the lane in play and leaves it by itself is a `back` with no press

    console.log("\n  A2. A PAUSE UNDER A BALL IN PLAY (3 s; the script's clock runs on by 73 s)");
    const pz = Rr.playZ, pa = Rr.play, cut = pa.balls.find((b) => b.end === "void");
    const realS = (nm, b) => { const c = CY.readColumns(path.join(work(nm), "swek-loop.log")); let v = 0; for (let i = 1; i < c.recs; i++) if (c.t[i] > b.startT && c.t[i] <= b.endT && c.t[i] - c.t[i - 1] < 1) v += c.t[i] - c.t[i - 1]; return v; };
    ok("!! ROUND Z'S LOOP, UNCHANGED, books a ball `limit` at 60 s that had been in play for less than 8 s", () => { const b = pz.balls.find((x) => x.end === "limit"); return !!b && b.inPlayS === 60 && realS("playZ", b) < 8; }, say(pz) + `; the limit ball's records cover ${realS("playZ", pz.balls.find((x) => x.end === "limit") || { startT: 0, endT: 0 }).toFixed(2)} s`);
    ok("!! THIS ROUND'S LOOP books it void, whatever it had lived, and the same player gets the next ball; none is booked limit", pa.ended === "balls" && order(pa) === "0N 1S 2X* 2X" && cut.inPlayS > 0.3 && cut.inPlayS < 6 && pa.ends.void === 1 && pa.ends.limit === 0, `${order(pa)}; ${say(pa)}`);
    ok("!! the flipper that was up as the pause came was told to be down within 0.2 s, and nothing was told to be up until its end; AP HELD", () => { const p = pa.pauses[0], before = pa.tells.filter((q) => q[0] < p.fromMs).pop(), after = pa.tells.find((q) => q[0] >= p.fromMs); return pa.pauses.length === 1 && before[1] && !after[1] && !after[2] && !after[3] && after[0] - p.fromMs < 200 && st(pa, "AP") === "HELD"; }, rd(pa, "AP"));
    ok("!! the game's clock: the void ball's end is where the gap begins, and the whole play is shorter than the job, though the script's clock ran on by 73 s", () => { const g = pa.gaps.find((x) => x.s > 70); return !!g && Math.abs(cut.endT - g.t) < 0.05 && pa.trace[pa.trace.length - 1][0] - pa.trace[0][0] < pa.endMs / 1000 && pa.trace.every((x, i) => !i || x[0] - pa.trace[i - 1][0] < 2.1); });
    ok("nothing stood up UNASKED in it, and the void ball is not among the seconds counted", pa.unasked.length === 0 && rd(pa, "AN").startsWith("NONE 1, SCRIPTED 1, X 1; void 1;"), rd(pa, "AN"));
    const g1 = Rr.gap;
    ok("!! a gap that VPX's log says nothing of voids the ball just the same, and is named as a gap no pause explains", g1.ended === "balls" && order(g1) === "0N* 0N 1S 2X" && g1.pauses.length === 0 && A.loneGaps(g1.gaps, g1.pauses, g1.startup.unpauseMs).length === 1 && st(g1, "AP") === "NOT READ", `${order(g1)}; ${rd(g1, "AP")}`);

    console.log("\n  A3. TWO HARDER PLACES");
    const e = Rr.escape, eb = e.escapes.filter((x) => x.void), bk = Rr.back;
    ok("!! a pause in the middle of an escape ends its presses at once and voids it with its ball; the ball is still freed afterwards, and the next ball's escape counts", () => { const p = e.pauses[0]; return e.ended === "balls" && order(e) === "0N* 0N 1S 2X" && eb.length === 1 && eb[0].player === "NONE" && eb[0].endedMs - p.fromMs < 200 && e.escapes.some((x) => !x.void && x.player === "NONE" && x.ball === 0) && st(e, "AP") === "HELD"; }, `${order(e)}; ${rd(e, "AP")}; escapes ${J(e.escapes.map((x) => [x.player, x.ball, !!x.void]))}`);
    const pu = Rr.pulse;
    ok("!! a pause in the middle of a pulse ends it for good: it does not go on when the game does", () => { const p = pu.pauses[0]; return pu.ended === "balls" && order(pu) === "0N* 0N 1S 2X" && pu.pulses.length >= 1 && pu.pulses[0].sentMs <= p.fromMs && p.fromMs - pu.pulses[0].sentMs < 200 && !pu.tells.some((q) => q[0] > p.fromMs + 200 && q[0] < p.toMs + 500 && (q[1] || q[2])); }, `${order(pu)}; the pulse ${pu.pulses.length ? (pu.pauses[0].fromMs - pu.pulses[0].sentMs).toFixed(0) : "?"} ms before the pause`);
    ok("!! a void ball that rolls back into the lane is launched again and is the same player's next ball: the job does not stall on it", bk.ended === "balls" && order(bk) === "0N* 0N 1S 2X" && bk.balls[0].inPlayS < 1 && !bk.stalled, `${bk.ended}; ${say(bk)}`);

    const ll = Rr.lateLane, lp = Rr.latePlay, upIn = (x) => x.tells.filter((q) => (q[1] || q[2] || q[3]) && inside(x, q[0])).length;
    ok("!! `Pausing Game` read while records still come (2.5 s of them, a ball quiet in the lane): nothing is pressed all the same, and the ball is played after it", ll.ended === "balls" && ll.pauses.length === 1 && ll.recs > 0 && ll.pauses[0].toMs - ll.pauses[0].fromMs > 5000 && upIn(ll) === 0 && order(ll) === "0N 1S 2X", `told up in it ${upIn(ll)} times; ${ll.ended}; ${order(ll)}`);
    ok("!! the same under a ball that lies at the left base for longer than an escape waits: no escape is begun in the pause, and one frees it afterwards", lp.ended === "balls" && lp.pauses.length === 1 && upIn(lp) === 0 && order(lp) === "0N* 0N 1S 2X" && lp.escapes.length >= 1, `told up in it ${upIn(lp)} times; ${lp.ended}; ${order(lp)}`);

    const jump = (() => { const c = CY.readColumns(path.join(work("back"), "swek-loop.log")); for (let i = 1; i < c.recs; i++) if (c.t[i] - c.t[i - 1] > 1) return Math.hypot(c.x[i] - c.x[i - 1], c.y[i] - c.y[i - 1]); return null; })();
    ok("!! the stand-in's table stands still in its pause: the ball that was rolling back goes on from where it was", jump !== null && jump < 40, `${jump === null ? "no gap" : jump.toFixed(1)} VP units from the last record before it to the first after`);

    console.log("\n  A4. PAUSES IN THE TESTS, AND ONE THAT NEVER ENDS");
    const il = Rr.inLink, th = Rr.thrice, op = Rr.open;
    ok("!! a pause in the link test voids it; it is done again whole, but not before the pause is over, and the play goes on", il.ended === "balls" && upIn(il) === 0 && il.pauses.length === 1 && il.testVoids.link === 1 && il.testVoids.stageF === 0 && il.link.mended.length === 2 && Z.linkCounts(il.link.mended).faulty === 0 && Z.linkCounts(il.link.mended).complete === 2 && order(il) === "0N 1S 2X", `${J(il.testVoids)}; told up in it ${upIn(il)} times`);
    ok("!! a pause in each of stage F's three attempts ends the job as registered: no link test, no ball", th.ended === A.PAUSED_TESTS && th.ended === "paused in the tests" && th.testVoids.stageF === 3 && th.link === null && th.balls.length === 0 && presses(th).length === 0, `${th.ended}; ${J(th.testVoids)}`);
    ok("!! a pause that never ends: the loop waits to its hard stop, presses nothing, and says for how long it was paused", () => { const m = /paused for (\d+) s; ended: hard stop\)$/.exec(op.words); return op.ended === "hard stop" && op.pauses.length === 1 && op.pauses[0].toMs === null && !presses(op).some((t) => inside(op, t)) && order(op) === "0N" && !!m && Math.abs(Number(m[1]) - (op.endMs - op.pauses[0].fromMs) / 1000) < 1 && st(op, "AP") === "HELD"; }, op.words);
    const ot = Rr.openTest;
    ok("!! one that never ends inside the link test: the loop stops at its hard stop there too, with no ball and nothing pressed in it", ot.ended === "hard stop" && ot.pauses.length === 1 && ot.pauses[0].toMs === null && ot.balls.length === 0 && upIn(ot) === 0 && ot.jobSeconds < 60, `${ot.ended}; ${ot.words}`);
    ok("!! the time played has the pauses taken out", () => la.playMs < la.endMs - (la.pauses[0].toMs - la.pauses[0].fromMs) && op.playMs < op.endMs - 1000 * (op.gaps[op.gaps.length - 1].s - 1) && Math.abs(la.playMs - (la.endMs - presses(la)[0] - (la.pauses[0].toMs - la.pauses[0].fromMs))) < 100, `${(la.playMs / 1000).toFixed(1)} s of ${(la.endMs / 1000).toFixed(1)} s`);

    ok("!! the end of the play is noted as it ends, before the measures are worked out: a pause still open is not made longer by them", () => Math.abs(d.endMs - presses(d)[0] - d.playMs) < 10, `off by ${(d.endMs - presses(d)[0] - d.playMs).toFixed(1)} ms`);

    console.log("\n  A5. THE REST: THE LINK, AND THE PLUMBING");
    const s = Rr.stuck, nf = Rr.noflip, nu = Rr.nounpause;
    ok("!! the whole link test on a link that keeps only the newest datagram: 20 pairs, nothing lost, AL HELD", d.link.mended.length === 20 && !("old" in d.link) && st(d, "AL") === "HELD" && d.testVoids.link === 0, rd(d, "AL"));
    ok("!! a flipper that sticks is seen by it, and then no ball is played", s.ended === A.LOST_AA && s.balls.length === 0 && s.launches.length === 0 && s.link.mended.some((p) => p.stuck[0]), s.ended);
    ok("!! flippers that never move: ended by stage F, no link test, no ball, AL NOT READ", nf.ended === "the flippers did not answer" && nf.link === null && nf.balls.length === 0 && st(nf, "AL") === "NOT READ", nf.words);
    ok("no unpause: A0 MISSED, all but AT NOT READ, nothing sent", st(nu, "A0") === "MISSED" && A.ROW_IDS_AA.slice(1, -1).every((id) => st(nu, id) === "NOT READ") && nu.sent.total === 0 && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    ok("!! three balls in Round W's order; A0, AC and AT HELD, AP NOT READ with no pause, AN MISSED at one ball a player and A1 to AR NOT READ for it; the words are AN's", order(d) === "0N 1S 2X" && ["A0", "AC", "AT"].every((id) => st(d, id) === "HELD") && st(d, "AP") === "NOT READ" && st(d, "AN") === "MISSED" && ["A1", "A2", "A3", "A4", "AR"].every((id) => st(d, id) === "NOT READ") && d.words.startsWith("TOO FEW BALLS"), d.rows.map((r) => `${r.id} ${r.status}`).join(", "));
    ok("the record is a shortened one, names this round's registration, and the brain is X by its seed and sha", d.shortened === true && Rr.lane.shortened === true && d.registration.commit === "7a8687c3d" && d.registration.file === "brain/VPX_LOOP_AA_WIP.md" && d.x.seed === VV.X_BRAIN.seed && d.x.weightsHash === VV.X_BRAIN.weightsHash);
    ok("!! every datagram was answered, and with no pause there is one a change of the flippers and one a press or release of LaunchBall", mine.filter((nm) => nm !== "nounpause").every((nm) => Rr[nm].sent.acked === Rr[nm].sent.total && Rr[nm].sent.total === Rr[nm].sent.changes + Rr[nm].sent.repeats) && d.sent.changes === d.wants.length + 2 * d.launches.reduce((a, l) => a + l.presses, 0), J(d.sent));
    ok("!! the state is sent again about ten times a second, in a pause too", () => { const x = op.sent.repeats / (op.endMs / 1000 - 5); return x > 6 && x < 10.5; }, `${(op.sent.repeats / (op.endMs / 1000 - 5)).toFixed(1)} a second`);
    ok("stage F's ten presses all reached 0.9, and no coil hold on the game's clock is above 1,520 ms", d.stageF.length === 10 && d.stageF.every((p) => p.maxFrac >= 0.9) && [d, pa].every((x) => x.holdMsScript.every((m) => m <= 1520)));
    ok("--out wrote the same record, Round W's own rows are in it, and the report prints every row, the pauses and the void balls", () => { const o = JSON.parse(fs.readFileSync(outFile, "utf8")), t = got[0].kept.join("\n"), t2 = C.formatReportAA(pa).join("\n"); return o.words === d.words && J(o.link) === J(d.link) && o.rowsW.length === 13 && A.ROW_IDS_AA.every((id) => t.includes(`\n  ${id} `)) && t.includes("pauses after the awakening: none") && /pauses after the awakening: at \d+\.\d s for 3\.0 s/.test(t2) && /void balls 1: X after/.test(t2); });
    ok("!! the log's flippers and ball come back whole through the lines section B prints, and its gaps are the ones recorded", () => { const c = CY.readColumns(path.join(work("play"), "swek-loop.log")), text = CY.extractText(gzipSync(Buffer.from([...Y.extractLines(c)].join("\n") + "\n"))).join("\n"), back = gunzipSync(CY.extractFrom(text)).toString().trimEnd().split("\n"); const gs = []; for (let i = 1; i < c.recs; i++) if (c.t[i] - c.t[i - 1] > 1) gs.push(c.t[i - 1]); return c.recs >= pa.recs && back.length === c.recs + 1 && J(gs) === J(pa.gaps.filter((g) => !g.open).map((g) => g.rawFrom)); });
    ok("!! every run's program is gone after the loop stops", names.every((nm) => Rr[nm].processGone === true));
    REPORT.table("A: Round AA's loop against the stand-in (release mode; NOT VPX), one run each (laneZ and playZ are Round Z's loop)", ["run", "ended", "balls", "void"], names.map((nm) => [nm, Rr[nm].ended, Rr[nm].balls.length, isZ(nm) ? "-" : Rr[nm].ends.void]));

    const vpxDir = defaultVpxDir(), exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000, hardStopS = Math.max(60, Math.min(C.LIMITS_AA.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopAA({ vpxDir, port: 48877, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportAA(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: twelve rows A0 to AT, words, a job's seconds", J(rec.rows.map((r) => r.id)) === J(A.ROW_IDS_AA) && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was X by its seed and sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.x && rec.x.seed === VV.X_BRAIN.seed && rec.x.weightsHash === VV.X_BRAIN.weightsHash);
        console.log(scrub("VPXLOOPAA_JSON " + J(compactAA(rec, { gateSecondsAtStart: gateSoFar, hardStopS }))));
        try { for (const line of CY.extractText(gzipSync(Buffer.from([...Y.extractLines(CY.readColumns(path.join(rec.work, "swek-loop.log")))].join("\n") + "\n")))) console.log(line); } catch (e) { console.log(`  ----  the extract could not be made (${e.code || "error"})`); }
        REPORT.table("B: the registered rows A0..AT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? J(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}
/** The record without its long lists of samples: what the job's log carries home. The pauses and the gaps go whole. */
function compactAA(rec, extra) {
    const r2 = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null), { trace, wants, tells, ...rest } = rec, out = { ...rest, ...extra };
    for (const key of ["tickGapsMs", "decisionGapsMs", "ratios", "drains", "flips", "launches", "gameLines", "measuresU", "referenceU6", "work"]) delete out[key];
    return { ...out, pausesRead: A.readPauses(rec), tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length }, gameLines: rec.gameLines.slice(0, 20), trace, wants: wants.map(([t, a, b]) => [r2(t), a, b]) };
}
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
