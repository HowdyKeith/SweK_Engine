#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopBBRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round BB (brain/VPX_LOOP_BB_WIP.md, registered at 89b7a6aca, before any code).
// Run: node tools/ship/vpxLoopBBRun-selfcheck.mjs   (about three minutes with no VPX; with VPX on the rig, up to 3,300 s more). Its pure gate is tools/ship/vpxLoopBB-selfcheck.mjs.
//
// TWO SECTIONS, as in Round AA's Run gate:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, on ports 49830 and up. Round AA's pauses again,
//      because this round's loop is a copy of that one; and the focus test: a stand-in that pauses in it, one that slows down in it, one that does neither, one whose flipper sticks in it, a window that
//      does not get the focus, one that does not come up, a user who stays at the computer to the end, an old build, and one that names no revision. THE FOCUS HERE IS FALSE: the gate's own two helpers say
//      who is in front, and a file tells the stand-in. *** WHAT WINDOWS AND VPX DO WHEN THE FOCUS GOES IS NOT IN THIS. *** How every run ended, its note on stage F and its records are printed.
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx7468. The FULL registered play. The rows BV to BT are READ and PRINTED, NOT ASSERTED, with one line
//      `VPXLOOPBB_JSON {...}` and then the log's flippers and ball as VPXLOOPY_EXTRACT lines, because the rig's result brings back this log and no file. The extract is on the SCRIPT'S clock, pauses and
//      all; `gaps` in the JSON line turns it into the game's. Its hard stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and says so.
//
// SABOTAGES (66, each one edit in its own worktree on its own ports, the gate run whole; C is tools/ship/vpxLoopBB.mjs, T is tools/ship/vpxLoopStandin.mjs; red counts in brackets; every run with no edit was
// green on the present checks). H06, H28, H29, H04, G03, G04 and G07 were run on checks as they are now or one step before; the others before H06's check, the 60 s check and the hitch run were added:
//   ROUND AA'S 37, because the loop is a copy (numbers as in that round's gate): G01 (8), G02 (5), G03 (1), G04 (10), G05 (5), G06 (4), G07 (11; 2 and a crash later), G08 (13), G09 (5), G10 (1), G11 (1), G12 (4),
//   G13 (1), G14 (3), G15 (1), G16 (0), G17 (3), G18 (1), G19 (4), G21 (1), G22 (2), G23 (4), G24 (1), G25 (1), G26 (2), G27 (1), G28 (15), G29 (2), G30 (2), G31 (1), G33 (11), G34 (1), G35 (1), G36 (6), G37 (2),
//   G38 (1), G39 (1).
//   The build: H01 an old one started (1), H02 one with no revision started (1). The focus test: H03 left out (2), H04 two pairs for five (3), H05 no second before them (2), H06 not waited for to close (1), H07 a
//   pause in it ends the job (2), H08 its pause not said (1), H13, H27 pairs go on in a pause (5, 1), H14 no note (2), H20 its presses counted as play (1), H21 the pairs only after it (3), H23 its holds kept (2).
//   Who is in front: H09 the gaps swapped (1), H10 always in front (6), H11 the balls' times (1), H12 the pairs' (3), H22 stopped by us and said to have ended by itself (1), H24 every record at 0 (3).
//   The helpers: H15 a line in two parts lost (1), H16 one that never ends left alive (1), H17 waited for (1), H18, H19 the watcher, the window not stopped (1 each).
//   The link test: H28 no pair in place of an unread one (1), H29 the same by the count (1). T: H25 no pause (3), H26 no slowing (1).
//   FOUND: (1) H06 was 0 red; the launch must now come after the window has closed, and it is 1. (2) G16 is 0 red here, and 0 in Round AA's gate too when run again: all that its line guards is already cleared as a
//   pause begins. Round AA's log counts 1 for it; that was its check on the void ball, which has also gone red once with NO edit. The check allowed no ball to live 60 s, and SCRIPTED's ball lived 14.8 to 48.6 s from
//   run to run; that is the likely cause, not a proven one. Here such a ball is a red only when its records do not cover its 60 s. (3) *** A RUN WITH NO EDIT, WITH SIX GATES GOING AT ONCE, FOUND A FAULT IN THE LOOP:
//   *** one of the 20 pairs had no record to read it by, and the loop said `the link test was not run` and played no ball. Round AA's loop has the same fault, and its `stuck` run ended with those words on Windows.
//   Such a pair is now sent again; the `hitch` run holds it.
//   Not swept: the start of a second program after a first that did not stay up.
//   Section B is NOT swept and has NOT been run against the real VPX.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync, gunzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopBB.mjs";
import * as CY from "./vpxLoopY.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";
import * as Z from "../../brain/vpxLoopZ.mjs";
import * as A from "../../brain/vpxLoopAA.mjs";
import * as B from "../../brain/vpxLoopBB.mjs";
import { findVpx } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopBBRun-selfcheck.mjs");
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
const J = JSON.stringify, BASE = Number(process.env.SWEK_LOOPBB_PORTS) || 49830;   // the sweep moves the ports, so that several copies can run side by side

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopbb-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
const REV = (k) => ({ SWEK_LOOPSTANDIN_VERSION: `v10.9.0 Beta (Rev. ${k} (0123456), windows BGFX 64bits)` });
/** The gate's false helpers: no PowerShell and no window on any system. how: "none" (our window does not come up), "given" (it gets the focus for its 12 s), "refused" (it does not), "stay" (it gets it, and somebody
 *  goes on using the computer: VPX is never in front again). */
const helpersOpen = new Set();   // those a loop started and has not stopped
const world = (how, file) => {
    let front = 1; const set = (f) => { front = f; if (f) fs.rmSync(file, { force: true }); else fs.writeFileSync(file, "away"); }, helper = () => { let done; const closed = new Promise((res) => { done = res; }); const h = { closed, done, stop() {}, kill() { h.stop(); helpersOpen.delete(h); } }; helpersOpen.add(h); return h; };
    return {
        putBehind: async () => ({ read: { windows: 1, moved: 1, front: 1 }, code: 0, err: "", ms: 1 }),
        watchFront: (pid, onFront) => { onFront(front); const h = helper(), t = setInterval(() => onFront(front), 500); h.stop = () => { clearInterval(t); h.done({ code: null, err: "" }); }; return h; },
        focusWindow: (ms, onShown) => {
            const h = helper();
            if (how === "none") { setTimeout(() => h.done({ code: 1, err: "no window in this run" }), 50); return h; }
            setTimeout(() => { if (how !== "refused") set(0); onShown({ shown: 1, front: how === "refused" ? 0 : 1 }); }, 200);
            const t = setTimeout(() => { if (how === "given") set(1); h.done({ code: 0, err: "" }); }, 200 + ms);
            h.stop = () => clearTimeout(t);
            return h;
        },
    };
};
// aliveMs: the wait to see the program stay up, 15 s on VPX, 3 s here
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { ...REV(7468), SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra, limits: { aliveMs: 3000, hardStopS: 200, ...(extra.limits || {}) } });
const quiet = async (f) => { const log = console.log, kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };
const never = { act: () => [-1, -1, 0], weightsHash: "never-presses" };
/** The left held 1.2 s of every 1.5 s: it is UP when the pause comes. */
const holds = { act: () => [performance.now() % 1500 < 1200 ? 1 : -1, -1, 0], weightsHash: "holds" };

try {
    sec(`A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), on ports ${BASE} and up`);
    W.referenceMeasuresW(); (await import("../../brain/vpxLoopU.mjs")).referenceMeasures();   // worked out once before the runs, which share this process
    const outFile = path.join(tmp, "whole.json"), work = (nm) => path.join(tmp, "w-" + nm);
    const kitOf = (nm, mode, env, extra, how = "none") => { const file = path.join(tmp, "away-" + nm), k = kitFor(mode, { brain: never, pairs: 2, ...world(how, file), ...extra }); return { ...k, env: { ...k.env, SWEK_LOOPSTANDIN_AWAYFILE: file, ...env } }; };
    const run = (nm, k, mode, env = {}, extra = {}, how = "none") => () => C.runLoopBB({ port: BASE + k, work: work(nm), kit: kitOf(nm, mode, env, extra, how) });
    /** The run, or after s seconds a record that says it never stopped: a loop that waits for ever must be a red by name, not a gate that hangs. */
    const within = (s, f) => Promise.race([f(), new Promise((res) => setTimeout(() => res({ ended: "never stopped", balls: [], pauses: [], gaps: [], tells: [], rows: [], launches: [], escapes: [], unasked: [], ends: {}, sent: {}, testVoids: {}, processGone: false }), s * 1000))]);
    const P_ = (k) => `SWEK_LOOPSTANDIN_PAUSE${k}`;
    const jobs = {   // the longest first
        whole: () => quiet(() => C.main(["--port", String(BASE), "--work", work("whole"), "--out", outFile], { kit: kitOf("whole", "newest", {}, { brain: undefined, pairs: undefined }, "stay") })),   // the whole link test, 20 pairs, and X; VPX is not in front from the focus test to the end
        lane: run("lane", 1, "pauselane"),
        play: run("play", 2, "pauseplay", { [P_("BALL")]: "3" }, { brain: holds }),
        escape: run("escape", 3, "deadleft,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "6" }),
        back: run("back", 4, "rollback,pauseplay", { [P_("BALL")]: "1" }),
        inLink: run("inLink", 5, "pausetest", { [P_("LEAD")]: "2500" }),   // records still come for 2.5 s after its line
        gap: run("gap", 6, "pauseplay", { [P_("BALL")]: "1", [P_("QUIET")]: "1" }),
        open: run("open", 9, "pauselane", { [P_("MS")]: "600000" }, { limits: { hardStopS: 45 } }),
        lateLane: run("lateLane", 14, "pauselane", { [P_("MS")]: "3000", [P_("LEAD")]: "2500" }),
        latePlay: run("latePlay", 15, "deadleft,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "1", [P_("LEAD")]: "9000" }),
        openTest: () => within(75, run("openTest", 16, "pausetest", { [P_("MS")]: "600000" }, { limits: { hardStopS: 30 } })),
        pulse: run("pulse", 17, "deadspot,pauseplay", { [P_("BALL")]: "1", [P_("AT")]: "6" }),
        thrice: run("thrice", 10, "pausetest", { [P_("RAISES")]: "3,6,9" }),
        stuck: run("stuck", 11, "stickleft", {}, { pairs: 4 }),   // it sticks from its 8th raise, the link test's third
        noflip: run("noflip", 12, "noflipmove"),
        nounpause: run("nounpause", 13, "nounpause"),
        given: run("given", 18, "", {}, {}, "given"),
        fPause: run("fPause", 19, "focuspause", {}, {}, "given"),
        fSlow: run("fSlow", 20, "focusslow", {}, {}, "given"),
        fRefused: run("fRefused", 21, "focuspause", {}, {}, "refused"),
        fStick: run("fStick", 22, "stickleft", {}, {}, "given"),   // two pairs in the link test: its 8th raise is the focus test's first
        fForEver: run("fForEver", 7, "focuspause", {}, { limits: { hardStopS: 45 } }, "stay"),
        fStays: run("fStays", 24, "nolaunch", {}, {}, "given"),   // the ball never leaves the lane, so nothing is pressed after the focus test
        hitch: run("hitch", 25, "hitch", {}, { pairs: 4 }),
        old: run("old", 8, "", REV(7328), {}, "given"),
        noRev: run("noRev", 23, "", { SWEK_LOOPSTANDIN_VERSION: "" }, {}, "given"),
    };
    const names = Object.keys(jobs), got = await pool(names.map((k) => jobs[k]), 12), Rr = Object.fromEntries(names.map((k, i) => [k, k === "whole" ? got[i].value : got[i]]));
    const d = Rr.whole, mine = names;
    console.log("  ----  the whole run's report (shortened: one ball a player):");
    for (const l of got[0].kept) console.log(scrub(`        ${l}`));
    console.log("  ----  every run: how it ended, its note on stage F, its records, the tests done again, the gaps no pause explains, the focus test:");
    for (const nm of names) { const x = Rr[nm]; console.log(scrub(`        ${nm.padEnd(10)} ${x.ended}; stage F ${x.stageFNote || (x.stageF && x.stageF.length ? x.stageF.map((p) => `${p.side[0].toUpperCase()}${Number.isFinite(p.reachedMs) ? Math.round(p.reachedMs) : "-"}`).join(" ") : "not run")}; ${x.recs ?? 0} records; again ${J(x.testVoids)}; gaps ${J(A.loneGaps(x.gaps, x.pauses, (x.startup || {}).unpauseMs ?? 0).map((g) => [Math.round(g.fromMs), g.s]))}; pairs ${x.link ? `${Z.linkCounts(x.link.mended).complete} whole, ${Z.linkCounts(x.link.mended).faulty} faulty` : "none"}; focus ${x.focus ? x.focus.note || `${x.focus.pairs.length} pairs${x.focus.paused ? ", paused" : ""}` : "not reached"}; ${(x.jobSeconds ?? 0).toFixed(0)} s${(x.notes || []).length ? `; notes ${x.notes.join(" | ").slice(0, 200)}` : ""}`)); }
    const say = (x) => x.balls.map((b) => `${b.player} ${b.end} ${b.inPlayS.toFixed(2)}`).join(", "), order = (x) => x.balls.map((b) => `${b.i}${b.player[0]}${b.end === "void" ? "*" : ""}`).join(" ");
    const presses = (x) => x.tells.filter((q, i) => q[3] && !(i && x.tells[i - 1][3])).map((q) => q[0]);   // when LaunchBall was told to go down
    const inside = (x, ms) => x.pauses.some((p) => ms > p.fromMs + 200 && ms < (p.toMs ?? x.endMs));

    console.log("\n  A1. A PAUSE UNDER A BALL IN THE LANE (25 s, as LaunchBall is first pressed for the second ball)");
    const la = Rr.lane;
    ok("!! the loop waits: no press inside the pause, every ball is played, none is void, and the game goes on where it stood", la.ended === "balls" && order(la) === "0N 1S 2X" && la.pauses.length === 1 && la.pauses[0].toMs - la.pauses[0].fromMs > 24000 && !presses(la).some((m) => inside(la, m)), `${la.ended}; ${say(la)}`);
    ok("!! after it the presses begin again: the launch that got the ball out was the first one counted", (() => { const f = la.launches.filter((l) => l.kind === "first"); return f.length === 3 && f.every((l) => l.left && l.presses === 1); })(), la.launches.map((l) => `${l.kind} ${l.presses}`).join(", "));   // a ball that only touches the lane in play and leaves it by itself is a `back` with no press

    console.log("\n  A2. A PAUSE UNDER A BALL IN PLAY (3 s; the script's clock runs on by 73 s)");
    const pa = Rr.play, cut = pa.balls.find((b) => b.end === "void");
    /** The seconds of a ball that the log's records really cover: the script's clock without its jumps. */
    const realS = (nm, b) => { const c = CY.readColumns(path.join(work(nm), "swek-loop.log")), jumped = Rr[nm].gaps.filter((g) => !g.open); let v = 0; for (let i = 1; i < c.recs; i++) { const t = c.t[i] - jumped.filter((g) => g.rawFrom < c.t[i]).reduce((a, g) => a + g.s, 0); if (t > b.startT && t <= b.endT && c.t[i] - c.t[i - 1] < 1) v += c.t[i] - c.t[i - 1]; } return v; };
    ok("!! the loop books it void, whatever it had lived, and the same player gets the next ball; none is booked limit that did not live its 60 s", pa.ended === "balls" && order(pa) === "0N 1S 2X* 2X" && cut.inPlayS > 0.3 && cut.inPlayS < 6 && pa.ends.void === 1 && pa.balls.every((b) => b.end !== "limit" || realS("play", b) > 59), `${order(pa)}; ${say(pa)}; the void ball's records cover ${cut ? realS("play", cut).toFixed(2) : "?"} s`);
    ok("!! the flipper that was up as the pause came was told to be down within 0.2 s, and nothing was told to be up until its end; BQ HELD", () => { const p = pa.pauses[0], before = pa.tells.filter((q) => q[0] < p.fromMs).pop(), after = pa.tells.find((q) => q[0] >= p.fromMs); return pa.pauses.length === 1 && before[1] && !after[1] && !after[2] && !after[3] && after[0] - p.fromMs < 200 && st(pa, "BQ") === "HELD"; }, rd(pa, "BQ"));
    ok("!! the game's clock: the void ball's end is where the gap begins, and the whole play is shorter than the job, though the script's clock ran on by 73 s", () => { const g = pa.gaps.find((x) => x.s > 70); return !!g && Math.abs(cut.endT - g.t) < 0.05 && pa.trace[pa.trace.length - 1][0] - pa.trace[0][0] < pa.endMs / 1000 && pa.trace.every((x, i) => !i || x[0] - pa.trace[i - 1][0] < 2.1); });
    ok("nothing stood up UNASKED in it, and the void ball is not among the seconds counted", pa.unasked.length === 0 && rd(pa, "BN").startsWith("NONE 1, SCRIPTED 1, X 1; void 1;"), rd(pa, "BN"));
    const g1 = Rr.gap;
    ok("!! a gap that VPX's log says nothing of voids the ball just the same, and is named as a gap no pause explains", g1.ended === "balls" && order(g1) === "0N* 0N 1S 2X" && g1.pauses.length === 0 && A.loneGaps(g1.gaps, g1.pauses, g1.startup.unpauseMs).length === 1 && st(g1, "BQ") === "NOT READ", `${order(g1)}; ${rd(g1, "BQ")}`);

    console.log("\n  A3. TWO HARDER PLACES");
    const e = Rr.escape, eb = e.escapes.filter((x) => x.void), bk = Rr.back;
    ok("!! a pause in the middle of an escape ends its presses at once and voids it with its ball; the ball is still freed afterwards, and the next ball's escape counts", () => { const p = e.pauses[0]; return e.ended === "balls" && order(e) === "0N* 0N 1S 2X" && eb.length === 1 && eb[0].player === "NONE" && eb[0].endedMs - p.fromMs < 200 && e.escapes.some((x) => !x.void && x.player === "NONE" && x.ball === 0) && st(e, "BQ") === "HELD"; }, `${order(e)}; ${rd(e, "BQ")}; escapes ${J(e.escapes.map((x) => [x.player, x.ball, !!x.void]))}`);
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
    ok("!! a pause that never ends: the loop waits to its hard stop, presses nothing, and says for how long it was paused", () => { const m = /paused for (\d+) s; not in front for 0 s; ended: hard stop\)$/.exec(op.words); return op.ended === "hard stop" && op.pauses.length === 1 && op.pauses[0].toMs === null && !presses(op).some((t) => inside(op, t)) && order(op) === "0N" && !!m && Math.abs(Number(m[1]) - (op.endMs - op.pauses[0].fromMs) / 1000) < 1 && st(op, "BQ") === "HELD"; }, op.words);
    const ot = Rr.openTest;
    ok("!! one that never ends inside the link test: the loop stops at its hard stop there too, with no ball and nothing pressed in it", ot.ended === "hard stop" && ot.pauses.length === 1 && ot.pauses[0].toMs === null && ot.balls.length === 0 && upIn(ot) === 0 && ot.jobSeconds < 60, `${ot.ended}; ${ot.words}`);
    ok("!! the time played has the pauses taken out", () => la.playMs < la.endMs - (la.pauses[0].toMs - la.pauses[0].fromMs) && op.playMs < op.endMs - 1000 * (op.gaps[op.gaps.length - 1].s - 1) && Math.abs(la.playMs - (la.endMs - presses(la)[0] - (la.pauses[0].toMs - la.pauses[0].fromMs))) < 100, `${(la.playMs / 1000).toFixed(1)} s of ${(la.endMs / 1000).toFixed(1)} s`);

    ok("!! the end of the play is noted as it ends, before the measures are worked out: a pause still open is not made longer by them", () => Math.abs(d.endMs - presses(d)[0] - d.playMs) < 10, `off by ${(d.endMs - presses(d)[0] - d.playMs).toFixed(1)} ms`);

    console.log("\n  A5. THE BUILD AND THE FOCUS TEST");
    const gv = Rr.given, fp = Rr.fPause, fs_ = Rr.fSlow, fr = Rr.fRefused, fk = Rr.fStick, fe = Rr.fForEver, o_ = Rr.old, nr = Rr.noRev, F = (x) => x.focus || {}, awayS = (x) => (B.awayOf(x) || []).reduce((a, [f, t]) => a + t - f, 0) / 1000;
    ok("!! an old build is told by its own -v and nothing is played: no program started, no work folder written, no record, BV MISSED, and the words", o_.ended === "the old VPX" && o_.revision === 7328 && o_.recs === 0 && o_.sent.total === 0 && o_.attempt === null && !fs.existsSync(work("old")) && st(o_, "BV") === "MISSED" && o_.words === "THE VPX THAT WAS STARTED IS THE OLD ONE; NOTHING WAS PLAYED", `${o_.ended}; ${rd(o_, "BV")}`);
    ok("!! one that names no revision is not played either", nr.ended === "the old VPX" && nr.revision === null && nr.recs === 0 && !fs.existsSync(work("noRev")) && rd(nr, "BV") === "-v named no revision", nr.ended);
    ok("!! a VPX that plays on without the focus: our window gets it for 12 s, five pairs are sent meanwhile and lose nothing, no pause; BF and BP HELD; every ball is played", gv.ended === "balls" && order(gv) === "0N 1S 2X" && F(gv).window.front === 1 && F(gv).pairs.length === 5 && !F(gv).paused && gv.pauses.length === 0 && awayS(gv) > 11 && awayS(gv) < 13.5 && st(gv, "BF") === "HELD" && st(gv, "BP") === "HELD" && /^0 of 5 pairs/.test(rd(gv, "BP")), `${rd(gv, "BF")}; ${rd(gv, "BP")}`);
    ok("!! the pairs begin a second after the window, all end before it closes, and the ball still lies in the lane: it is launched only afterwards", F(gv).pairs[0].downMs - F(gv).shownMs >= 1000 && F(gv).pairs[0].downMs - F(gv).shownMs < 1300 && F(gv).pairs[4].endMs < F(gv).closed.atMs && F(gv).closed.atMs - F(gv).shownMs > 11900 && F(gv).closed.atMs - F(gv).shownMs < 12500 && presses(gv)[0] > F(gv).closed.atMs && F(gv).toMs >= F(gv).closed.atMs, `first pair after ${F(gv).pairs[0].downMs - F(gv).shownMs} ms, last ends at ${F(gv).pairs[4].endMs - F(gv).shownMs}, closed at ${F(gv).closed.atMs - F(gv).shownMs}`);
    ok("!! one that pauses for it: BF MISSED, the pairs are broken off, nothing is told to be up in the pause, the test is not done again, and the match is played when the window has gone", fp.ended === "balls" && order(fp) === "0N 1S 2X" && F(fp).paused && F(fp).pairs.length === 0 && fp.pauses.length === 1 && fp.pauses[0].toMs - fp.pauses[0].fromMs > 11500 && upIn(fp) === 0 && st(fp, "BF") === "MISSED" && st(fp, "BP") === "NOT READ" && st(fp, "BQ") === "HELD" && J(fp.testVoids) === J({ stageF: 0, link: 0 }), `${rd(fp, "BF")}; ${rd(fp, "BQ")}`);
    ok("!! one that slows down for it, with no pause: BF MISSED by the median gap alone; the gaps in front are apart from those", st(fs_, "BF") === "MISSED" && fs_.pauses.length === 0 && fs_.awayTick.medianMs > 35 && fs_.frontTick.medianMs < 20 && fs_.ended === "balls", rd(fs_, "BF"));
    ok("!! a window that does not get the focus: said so, the pairs are sent, and BF and BP are NOT READ, not held, though nothing paused; the match is played", F(fr).window.front === 0 && F(fr).pairs.length === 5 && st(fr, "BF") === "NOT READ" && st(fr, "BP") === "NOT READ" && fr.ended === "balls" && C.formatReportBB(fr).some((l) => /did NOT get the focus; 5 pairs sent/.test(l)), rd(fr, "BF"));
    ok("!! a window that does not come up: no pair, a note, and the match is played", /^our window did not come up \(no window in this run\)$/.test(F(la).note) && F(la).pairs.length === 0 && st(la, "BF") === "NOT READ" && la.ended === "balls", F(la).note);
    ok("!! a flipper that sticks only without the focus: the link test lost nothing, BP MISSED, and it stops nothing", J([Z.linkCounts(fk.link.mended).complete, Z.linkCounts(fk.link.mended).faulty]) === "[2,0]" && st(fk, "BP") === "MISSED" && fk.ended === "balls" && order(fk) === "0N 1S 2X", `${rd(fk, "BP")}; ${fk.ended}`);
    ok("!! one that pauses, with somebody at the computer to the end: the loop waits to its hard stop with no ball, and the words say for how long it was paused and not in front", (() => { const m = /void: 0; paused for (\d+) s; not in front for (\d+) s; ended: hard stop\)$/.exec(fe.words); return fe.ended === "hard stop" && fe.balls.length === 0 && !!m && Math.abs(m[1] - m[2]) <= 1 && Number(m[1]) > 10 && st(fe, "BF") === "MISSED" && fe.jobSeconds < 60; })(), fe.words);
    ok("!! the whole run was played with VPX never in front again: BF and BP HELD, every ball counted as played not in front, and the looks begin with the awakening and go to the end", (() => { const by = B.ballsByFront(d.balls, B.awayOf(d)), sm = d.front.samples; return st(d, "BF") === "HELD" && st(d, "BP") === "HELD" && Object.values(by).every((x) => x.front.n === 0 && x.not.n === 1) && Math.abs(sm[0][0] - d.startup.unpauseMs) < 100 && d.endMs - sm[sm.length - 1][0] < 700 && awayS(d) > (d.endMs - F(d).shownMs) / 1000 - 1; })(), rd(d, "BF"));
    ok("!! every loop has stopped the helpers it started, the watcher and the window, and none is said to have ended by itself", helpersOpen.size === 0 && mine.every((nm) => !(Rr[nm].front || {}).ended), `${helpersOpen.size} still open`);
    ok("!! the focus test's presses are not taken for presses in play: where no ball is ever launched no flip and no hold is counted, and elsewhere every flip counted was sent after it", F(Rr.fStays).pairs.length === 5 && Rr.fStays.ended === "stuck in the lane" && Rr.fStays.flips.length === 0 && J(Rr.fStays.maxHeldMs) === "[0,0]" && [fr, gv, d].every((x) => x.flips.length > 0 && x.flips.every((q) => q.sendMs > F(x).toMs)), `longest hold ${J(Rr.fStays.maxHeldMs)} ms; ${Rr.fStays.ended}`);
    ok("the link test's pairs carry their own times, one after another", d.link.mended.every((p, i) => p.endMs - p.downMs >= 990 && p.endMs - p.downMs < 1200 && (!i || p.downMs >= d.link.mended[i - 1].endMs - 1)));
    if (process.platform === "win32") console.log("  ----  the two helpers' own runner is not tried with a false PowerShell on Windows; section B uses it");
    else {
        const bin = path.join(tmp, "bin"), was = process.env.PATH, shim = (lines) => { fs.mkdirSync(bin, { recursive: true }); fs.writeFileSync(path.join(bin, "powershell.exe"), `#!/bin/sh\n${lines}\n`, { mode: 0o755 }); };
        try {
            const none = await C.focusWindow(100, () => {}, 500).closed;
            process.env.PATH = `${bin}:${was}`;
            shim("printf 'FOCUS sho'; sleep 0.2; echo 'wn=1 front=0'; sleep 0.3; echo 'FOCUS closed'"); const shown = [], t1 = await C.focusWindow(100, (x) => shown.push(x), 3000).closed;
            shim("echo 'FRONT 1'; echo noise; echo 'FRONT 0'; exec sleep 20"); const fronts = [], w = C.watchFront(1, (f) => fronts.push(f)); await new Promise((res) => setTimeout(res, 500)); w.kill(); const t2 = await w.closed;
            const pidFile = path.join(tmp, "pid"); shim(`echo $$ > '${pidFile}'; echo bad >&2; exec sleep 20`); const t0 = performance.now(), t3 = await C.focusWindow(100, () => {}, 400).closed, took = performance.now() - t0; await new Promise((res) => setTimeout(res, 200)); let lives = true; try { process.kill(Number(fs.readFileSync(pidFile, "utf8")), 0); } catch (e) { lives = false; }
            shim("echo 'it cannot be' >&2; exit 3"); const t4 = await C.focusWindow(100, () => {}, 3000).closed;
            ok("!! the helpers' runner: no PowerShell at all, a line in two parts, lines that are not ours, a helper that is stopped, one that never ends (it is stopped), one that fails: each is told apart and none hangs", /ENOENT/.test(none.err) && J(shown) === J([{ shown: 1, front: 0 }]) && t1.code === 0 && t1.err === "" && J(fronts) === J([1, 0]) && !!t2 && t3.err === "no end in 500 ms" && took < 1500 && !lives && t4.code === 3 && t4.err === "it cannot be", J([none, t1, t2, t3, t4]));
        } finally { process.env.PATH = was; }
    }

    console.log("\n  A6. THE REST: THE LINK, AND THE PLUMBING");
    const s = Rr.stuck, nf = Rr.noflip, nu = Rr.nounpause;
    ok("!! the whole link test on a link that keeps only the newest datagram: 20 pairs that were read, nothing lost, BL HELD", Z.linkCounts(d.link.mended).complete === 20 && !("old" in d.link) && st(d, "BL") === "HELD" && d.testVoids.link === 0, rd(d, "BL"));
    ok("!! a flipper that sticks is seen by it, and then no ball is played", s.ended === A.LOST_AA && s.balls.length === 0 && s.launches.length === 0 && s.link.mended.some((p) => p.stuck[0]), s.ended);
    const hi = Rr.hitch, hc = Z.linkCounts(hi.link.mended);
    ok("!! a pair that no record could read, because everything stood still for 0.8 s, is neither good nor lost: one more is sent, and the match is played", hi.link.mended.length > 4 && !hi.link.mended[1].complete && hc.complete === 4 && hc.faulty === 0 && hi.testVoids.link === 0 && hi.ended === "balls" && order(hi) === "0N 1S 2X", `${hi.link.mended.length} sent, ${hc.complete} read, ${hc.faulty} faulty; ${hi.ended}`);
    ok("!! flippers that never move: ended by stage F, no link test, no ball, BL NOT READ", nf.ended === "the flippers did not answer" && nf.link === null && nf.balls.length === 0 && st(nf, "BL") === "NOT READ", nf.words);
    ok("no unpause: B0 MISSED, all after it but BT NOT READ, nothing sent", st(nu, "B0") === "MISSED" && st(nu, "BV") === "HELD" && B.ROW_IDS_BB.slice(2, -1).every((id) => st(nu, id) === "NOT READ") && nu.sent.total === 0 && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    ok("!! three balls in Round W's order; BV, B0, BC and BT HELD, BQ NOT READ with no pause, BN MISSED at one ball a player and B1 to BR NOT READ for it; the words are BN's", order(d) === "0N 1S 2X" && ["BV", "B0", "BC", "BT"].every((id) => st(d, id) === "HELD") && st(d, "BQ") === "NOT READ" && st(d, "BN") === "MISSED" && ["B1", "B2", "B3", "B4", "BR"].every((id) => st(d, id) === "NOT READ") && d.words.startsWith("TOO FEW BALLS"), d.rows.map((r) => `${r.id} ${r.status}`).join(", "));
    ok("the record is a shortened one, names this round's registration, and the brain is X by its seed and sha", d.shortened === true && Rr.lane.shortened === true && d.registration.commit === "89b7a6aca" && d.registration.file === "brain/VPX_LOOP_BB_WIP.md" && d.x.seed === VV.X_BRAIN.seed && d.x.weightsHash === VV.X_BRAIN.weightsHash);
    ok("!! every datagram was answered, and with no pause there is one a change of the flippers and one a press or release of LaunchBall", mine.filter((nm) => !["nounpause", "old", "noRev"].includes(nm)).every((nm) => Rr[nm].sent.acked === Rr[nm].sent.total && Rr[nm].sent.total === Rr[nm].sent.changes + Rr[nm].sent.repeats) && d.sent.changes === d.wants.length + 2 * d.launches.reduce((a, l) => a + l.presses, 0), J(d.sent));
    ok("!! the state is sent again about ten times a second, in a pause too", () => { const x = op.sent.repeats / (op.endMs / 1000 - 5); return x > 6 && x < 10.5; }, `${(op.sent.repeats / (op.endMs / 1000 - 5)).toFixed(1)} a second`);
    ok("stage F's ten presses all reached 0.9, and no coil hold on the game's clock is above 1,520 ms", d.stageF.length === 10 && d.stageF.every((p) => p.maxFrac >= 0.9) && [d, pa].every((x) => x.holdMsScript.every((m) => m <= 1520)));
    ok("--out wrote the same record, Round W's own rows are in it, and the report prints every row, the pauses and the void balls", () => { const o = JSON.parse(fs.readFileSync(outFile, "utf8")), t = got[0].kept.join("\n"), t2 = C.formatReportBB(pa).join("\n"); return o.words === d.words && J(o.link) === J(d.link) && o.rowsW.length === 13 && B.ROW_IDS_BB.every((id) => t.includes(`\n  ${id} `)) && t.includes("pauses after the awakening: none") && /pauses after the awakening: at \d+\.\d s for 3\.0 s/.test(t2) && /void balls 1: X after/.test(t2); });
    ok("!! the log's flippers and ball come back whole through the lines section B prints, and its gaps are the ones recorded", () => { const c = CY.readColumns(path.join(work("play"), "swek-loop.log")), text = CY.extractText(gzipSync(Buffer.from([...Y.extractLines(c)].join("\n") + "\n"))).join("\n"), back = gunzipSync(CY.extractFrom(text)).toString().trimEnd().split("\n"); const gs = []; for (let i = 1; i < c.recs; i++) if (c.t[i] - c.t[i - 1] > 1) gs.push(c.t[i - 1]); return c.recs >= pa.recs && back.length === c.recs + 1 && J(gs) === J(pa.gaps.filter((g) => !g.open).map((g) => g.rawFrom)); });
    ok("!! every run's program is gone after the loop stops", names.every((nm) => ["old", "noRev"].includes(nm) || Rr[nm].processGone === true));
    REPORT.table("A: Round BB's loop against the stand-in (release mode; NOT VPX), one run each", ["run", "ended", "balls", "void"], names.map((nm) => [nm, Rr[nm].ended, Rr[nm].balls.length, Rr[nm].ends.void]));

    const vpxDir = C.vpxDirBB(), exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx7468 in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000, hardStopS = Math.max(60, Math.min(C.LIMITS_BB.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopBB({ vpxDir, port: 48877, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportBB(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: fifteen rows BV to BT, words, a job's seconds", J(rec.rows.map((r) => r.id)) === J(B.ROW_IDS_BB) && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was X by its seed and sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.x && rec.x.seed === VV.X_BRAIN.seed && rec.x.weightsHash === VV.X_BRAIN.weightsHash);
        console.log(scrub("VPXLOOPBB_JSON " + J(compactBB(rec, { gateSecondsAtStart: gateSoFar, hardStopS }))));
        try { for (const line of CY.extractText(gzipSync(Buffer.from([...Y.extractLines(CY.readColumns(path.join(rec.work, "swek-loop.log")))].join("\n") + "\n")))) console.log(line); } catch (e) { console.log(`  ----  the extract could not be made (${e.code || "error"})`); }
        REPORT.table("B: the registered rows BV..BT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? J(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}
/** The record without its long lists of samples: what the job's log carries home. The pauses and the gaps go whole. */
function compactBB(rec, extra) {
    const r2 = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null), { trace, wants, tells, ...rest } = rec, out = { ...rest, ...extra };
    for (const key of ["front", "tickGapsMs", "decisionGapsMs", "ratios", "drains", "flips", "launches", "gameLines", "measuresU", "referenceU6", "work"]) delete out[key];
    return { ...out, pausesRead: A.readPauses(rec), front: { looks: rec.front.samples.length, ended: rec.front.ended, away: B.awayStretches(rec.front.samples, rec.startup.unpauseMs ?? 0, rec.endMs).map(([f, t]) => [Math.round(f), Math.round(t)]) }, tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length }, gameLines: rec.gameLines.slice(0, 20), trace, wants: wants.map(([t, a, b]) => [r2(t), a, b]) };
}
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
