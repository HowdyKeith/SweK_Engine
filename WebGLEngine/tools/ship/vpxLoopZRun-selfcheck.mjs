#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopZRun-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The RUN gate of round Z (brain/VPX_LOOP_Z_WIP.md, registered at 49f34b599, amended at 8768d3cf2,
// both before any code). Run: node tools/ship/vpxLoopZRun-selfcheck.mjs   (about two minutes with no VPX; with VPX on the rig, up to 3,300 s more)
// Its pure gate is tools/ship/vpxLoopZ-selfcheck.mjs.
//
// TWO SECTIONS, as in Round W's Run gate:
//   A. THE LOOP AGAINST THE STAND-IN (tools/ship/vpxLoopStandin.mjs, our simulator behind round I's plumbing -- NOT VPX), every run in its `release` mode, on ports 49010 and up. The chief two are the same
//      brain, one that presses the left, then the right, and lets go of both at once, on a link that keeps only the newest datagram (`newest`): in ROUND W'S LOOP, UNCHANGED, a flipper must stick; in
//      this round's it must not. Also: the whole link test on that link; a link that loses nothing; a flipper that sticks from its 8th raise on, seen by the link test (no ball is then played) and, when
//      it comes later, by UNASKED; a ball rescued by a kick and by an escape; flippers that never move; no unpause. *** NOTHING HERE SAYS WHAT VPX'S OWN LINK DOES. ***
//   B. THE LOOP AGAINST THE REAL VPX, only if a VPinballX program is under ~/.swek/vpx. The FULL registered play. The rows Z0 to ZT are READ and PRINTED, NOT ASSERTED, with one line `VPXLOOPZ_JSON {...}`
//      and then the log's flippers and ball as VPXLOOPY_EXTRACT lines (Round Y's; tools/ship/vpxLoopY.mjs extractFrom turns them back), because the rig's result brings back this log and no file. Its hard
//      stop is the command's 3,300 s or what is left of 3,480 s of this gate's own clock. With no VPX, B is not run and says so.
//
// SABOTAGES (27, each one edit in its own worktree on its own ports, the gate run whole; C is tools/ship/vpxLoopZ.mjs, T is tools/ship/vpxLoopStandin.mjs; red counts in brackets; the run with no edit was
// green):
//   C: G01 a datagram a flipper in play (2), G02 repeats during the old pairs (1), G03 the old pairs sent the new way (3), G04 the link's verdict not heeded (1), G05 always taken as wanted (1), G06 never (1),
//   G08 a kick (1), G09 an escape (1) not counted as a rescue, G10 an escape without its ball (1), G11 no first-rescue seconds (2), G12 rescued at 0 s (2), G13 the state again after 400 ms only (1), G14 five
//   pairs for twenty (2), G15 LaunchBall's press left to the next repeat (1), G16 UNASKED not kept (1), G17 the shares not kept (crash), G18 a short play called whole (1), G19 the link tested on dead flippers
//   (1), G20 the new pairs filed as old (6), G21 the wants not kept (2), G22 Round W's rows not kept (1), G26 LaunchBall never named (6), G27 the ways swapped (5).
//   T: G23 `newest` losing nothing (2), G24 the sim's coil timeout left on (5), G25 a pass every 600 ms (5).
//   G07 (what is wanted not marked as it changes) is 0 red HERE: it matters only for a press between two records, and no run has one. The pure gate sees it (its P16).
//   FOUND: in a first sweep the run with no edit was itself red (a rescued ball that rolled back into the lane, where its seconds stop, against the script's clock), which hid that G02, G06 and G15 were
//   seen by nothing and G01 by luck. The check was put right, three checks were added, and all 27 were run again: the counts above are the second sweep's.
//   Section B is NOT swept and has NOT been run against the real VPX. It was rehearsed once, on 2026-12-22, in a copy whose hard stop was 150 s, with the stand-in in VPX's place (the whole link test and two
//   balls): its record and its extract were read back from the printed log. That showed the wants growing by some 2,500 a minute, past their limit of 50,000 in a full flight; it is 300,000 now.
"use strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { gzipSync, gunzipSync } from "node:zlib";
import { performance } from "node:perf_hooks";
import { fileURLToPath } from "node:url";
import { exitCleanly } from "./headlessGpu.mjs";
import * as C from "./vpxLoopZ.mjs";
import * as CW from "./vpxLoopW.mjs";
import * as CY from "./vpxLoopY.mjs";
import * as V from "../../brain/vpxLoop.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";
import * as Z from "../../brain/vpxLoopZ.mjs";
import { findVpx, defaultVpxDir } from "./vpxProbe.mjs";
import { gateReport } from "./gateReport.mjs";

const T_START = performance.now();
const REPORT = gateReport("tools/ship/vpxLoopZRun-selfcheck.mjs");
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
const J = JSON.stringify, BASE = Number(process.env.SWEK_LOOPZ_PORTS) || 49010;   // the sweep moves the ports, so that several copies can run side by side

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "vpxloopz-run-"));
const pack = path.join(tmp, "exampleTable.vpz");
fs.mkdirSync(pack);
fs.writeFileSync(path.join(pack, "script.vbs"), ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n"));

const pool = async (jobs, k) => { const out = new Array(jobs.length); let next = 0; await Promise.all(Array.from({ length: Math.min(k, jobs.length) }, async () => { while (next < jobs.length) { const i = next++; out[i] = await jobs[i](); } })); return out; };
// aliveMs: the wait to see the program stay up, 15 s on VPX, 3 s here
const kitFor = (mode, extra = {}) => ({ exe: process.execPath, exePrefix: [STANDIN], tableSrc: pack, env: { SWEK_LOOPSTANDIN_MODE: ["release", mode].filter(Boolean).join(",") }, play: { perPlayer: 1, maxPlayMs: 600000 }, ...extra, limits: { aliveMs: 3000, hardStopS: 200, ...(extra.limits || {}) } });
const quiet = async (f) => { const log = console.log, kept = []; console.log = (...a) => kept.push(a.join(" ")); try { return { value: await f(), kept }; } finally { console.log = log; } };
/** Left at 0 ms, right at 100 ms, both let go at 300 ms, again every 600 ms: what Round Y saw a flipper stick after. */
const chord = () => ({ act: () => { const u = performance.now() % 600; return [u < 300 ? 1 : -1, u >= 100 && u < 300 ? 1 : -1, 0]; }, weightsHash: "chord" });
const never = { act: () => [-1, -1, 0], weightsHash: "never-presses" };

try {
    sec(`A. THE LOOP AGAINST THE STAND-IN in its release mode (our simulator -- NOT VPX), on ports ${BASE} and up`);
    W.referenceMeasuresW(); (await import("../../brain/vpxLoopU.mjs")).referenceMeasures();   // worked out once before the runs, which share this process
    const outFile = path.join(tmp, "whole.json"), work = (nm) => path.join(tmp, "w-" + nm);
    const run = (nm, k, mode, extra) => () => C.runLoopZ({ port: BASE + k, work: work(nm), kit: kitFor(mode, { brain: never, pairs: 2, ...extra }) });
    const jobs = {
        whole: () => quiet(() => C.main(["--port", String(BASE), "--work", work("whole"), "--out", outFile], { kit: kitFor("newest", { pairs: 4 }) })),
        link20: run("link20", 10, "newest", { pairs: undefined, limits: { hardStopS: 60 } }),   // the whole link test, 20 pairs each way; it stops as the play begins
        chordW: () => CW.runLoopW({ port: BASE + 1, work: work("chordW"), kit: kitFor("newest", { brain: chord() }) }),
        chordZ: run("chordZ", 2, "newest", { brain: chord() }),
        sound: run("sound", 3, "", { pairs: 4, brain: { act: () => [performance.now() % 1500 < 1200 ? 1 : -1, -1, 0], weightsHash: "holds" } }),
        stuck: run("stuck", 4, "stickleft"),
        later: run("later", 5, "stickleft", { pairs: 1 }),
        kicker: run("kicker", 6, "kicker"),
        deadleft: run("deadleft", 7, "deadleft"),
        noflip: run("noflip", 8, "noflipmove"),
        nounpause: run("nounpause", 9, "nounpause"),
    };
    const names = Object.keys(jobs), got = await pool(names.map((k) => jobs[k]), 8), Rr = Object.fromEntries(names.map((k, i) => [k, k === "whole" ? got[i].value : got[i]]));
    const d = Rr.whole, L20 = Rr.link20;
    console.log("  ----  the whole run's report (shortened: one ball a player):");
    for (const l of got[0].kept) console.log(scrub(`        ${l}`));
    const columns = (nm) => CY.readColumns(path.join(work(nm), "swek-loop.log"));
    const long = (nm) => { const c = columns(nm); return ["left", "right"].map((s) => Y.holdsOf(c, s).filter(Y.tooLong).length); };

    console.log("\n  A1. THE LINK: the same brain on a link that keeps only the newest datagram");
    const lw = long("chordW"), lz = long("chordZ");
    ok("!! ROUND W'S LOOP, UNCHANGED, gets a flipper stuck on it: at least one is UP for more than 1.7 s", Rr.chordW.balls.length === 3 && lw[0] + lw[1] >= 1, `holds of more than 1.7 s, left/right: ${lw.join("/")}`);
    ok("!! THIS ROUND'S LOOP does not: none is, nothing is UNASKED, and the brain did press both", Rr.chordZ.balls.length === 3 && lz[0] + lz[1] === 0 && Rr.chordZ.unasked.length === 0 && Rr.chordZ.wants.filter((x) => x[1] && x[2]).length >= 5, `holds of more than 1.7 s: ${lz.join("/")}; both wanted ${Rr.chordZ.wants.filter((x) => x[1] && x[2]).length} times`);
    ok("!! the whole link test there: 20 pairs each way, the old way loses something in at least 5 (ZA HELD), the new way in none (ZB HELD), and the play goes on", L20.link.old.length === 20 && L20.link.mended.length === 20 && st(L20, "ZA") === "HELD" && st(L20, "ZB") === "HELD" && L20.ended === "hard stop" && d.ended === "balls", `${rd(L20, "ZA")}; ${rd(L20, "ZB")}`);
    ok("!! on a link that loses nothing the test finds nothing, either way: it is not the test that loses datagrams", () => { const s = Rr.sound.link; return s.old.length === 4 && s.mended.length === 4 && Z.linkCounts(s.old).complete === 4 && Z.linkCounts(s.old).faulty === 0 && Z.linkCounts(s.mended).faulty === 0 && Rr.sound.ended === "balls"; }, J(Z.linkCounts(Rr.sound.link.old)));
    ok("!! every datagram was answered; the old way sent two datagrams a press and two a release and nothing else (80 in 20 pairs)", [d, L20].every((x) => x.sent.acked === x.sent.total && x.sent.total === x.sent.changes + x.sent.repeats + x.sent.oldWay) && L20.sent.oldWay === 80 && Rr.sound.sent.oldWay === 16, J([d.sent, L20.sent]));
    // link20 is left out: it is stopped in the middle of its first launch, whose press is booked only when the ball leaves the lane
    const presses = (x) => x.launches.reduce((a, l) => a + l.presses, 0);
    ok("!! ONE datagram a change, however many flippers changed, and one a press or release of LaunchBall", () => [d, Rr.sound, Rr.chordZ].every((x) => x.balls.length === 3 && x.sent.changes === x.wants.length + 2 * presses(x)), [d, Rr.sound, Rr.chordZ].map((x) => `${x.sent.changes} = ${x.wants.length} + 2 x ${presses(x)}`).join("; "));
    ok("!! nothing but the old datagrams is sent during an old pair", [d, L20, Rr.sound, Rr.chordZ].every((x) => x.link.between === 0));
    ok("!! a flipper HELD for 1.2 s because the brain wants it is not UNASKED", Rr.sound.unasked.length === 0 && Rr.sound.upShare.X[0] > 0.5, `left UP for ${Rr.sound.upShare.X[0]} of X's time, UNASKED ${Rr.sound.unasked.length}`);
    ok("!! with nothing to say the state is sent again about ten times a second", () => { const s = Rr.noflip.sent, x = Rr.sound, perS = x.sent.repeats / x.jobSeconds; return s.repeats > 50 && perS > 6 && perS < 10.5; }, `${(Rr.sound.sent.repeats / Rr.sound.jobSeconds).toFixed(1)} a second over the job`);

    console.log("\n  A2. A FLIPPER THAT STICKS IS SEEN");
    const s = Rr.stuck, l = Rr.later;
    ok("!! by the link test, and then no ball is played: ended as registered, nothing launched, no ball booked", s.ended === Z.LOST && s.balls.length === 0 && s.launches.length === 0 && s.link.mended.length === 2 && s.link.mended.some((p) => p.stuck[0]) && s.link.mended.every((p) => p.complete && !p.stuck[1]), `${s.ended}; ${J(s.link.mended)}`);
    ok("!! by UNASKED when it comes after a sound link test: at least one stretch, every one the left's, with its player, longer than 0.5 s", l.link.mended.length === 1 && l.balls.length === 3 && l.unasked.length >= 1 && l.unasked.every((x) => x.side === "left" && x.s > 0.5 && Z.PLAYERS_Z.includes(x.player) && x.ball >= 0 && x.ball <= 2) && l.watchedS > 5, l.unasked.map((x) => `${x.player}#${x.ball} ${x.s}`).join(", ") + ` of ${l.watchedS.toFixed(1)} s`);
    ok("!! its share of the time in play is seen too, and a sound flipper's is small", l.upShare.SCRIPTED && Math.max(...Z.PLAYERS_Z.map((p) => (l.upShare[p] ? l.upShare[p][0] : 0))) > 0.5 && Rr.sound.upShare.NONE[0] === 0 && Rr.sound.upShare.X[1] === 0, J([l.upShare, Rr.sound.upShare]));
    const nf = Rr.noflip;
    ok("!! flippers that never move: ended by stage F, no link test, no ball; ZA and ZB NOT READ and the words are not the link's", nf.ended === "the flippers did not answer" && nf.link === null && nf.balls.length === 0 && nf.launches.length === 0 && st(nf, "ZA") === "NOT READ" && st(nf, "ZB") === "NOT READ" && nf.words.startsWith("TOO FEW BALLS WERE PLAYED TO ASK (NONE 0, SCRIPTED 0, X 0 per player; ended: the flippers"), nf.words);

    console.log("\n  A3. THE SECONDS TO THE FIRST RESCUE");
    // a ball's seconds stop while it is back in the lane (Round R's rule), so the script's clock is held against them only for a ball that never went back
    const k = Rr.kicker, dl = Rr.deadleft, near = (a, b, tol) => Math.abs(a - b) <= tol;
    ok("!! a ball kicked out of the kicker ends its count at the kick, in every ball", k.balls.length === 3 && k.kicks.length === 3 && k.balls.every((b) => b.rescuedBy === "kick" && b.cutS > 3 && b.cutS < b.inPlayS) && k.balls.every((b, i) => b.end === "limit" || b.backs > 0 || near(b.inPlayS - b.cutS, b.endT - k.kicks[i].t, 0.6)), k.balls.map((b) => `${b.cutS.toFixed(2)} of ${b.inPlayS.toFixed(2)}`).join(", "));
    ok("!! so does one freed from the left base by an escape, and the escape knows its ball", dl.balls.length === 3 && [0, 1, 2].every((i) => dl.escapes.some((e) => e.ball === i)) && dl.escapes.every((e) => dl.balls[e.ball] && dl.balls[e.ball].player === e.player) && dl.balls.some((b) => b.end !== "limit" && b.backs === 0) && dl.balls.every((b, i) => b.rescuedBy === "escape" && b.cutS < b.inPlayS && (b.end === "limit" || b.backs > 0 || near(b.inPlayS - b.cutS, b.endT - dl.escapes.find((e) => e.ball === i).t, 0.6))), dl.balls.map((b) => `${b.cutS.toFixed(2)} of ${b.inPlayS.toFixed(2)}`).join(", "));
    ok("!! a ball nobody rescued counts as booked", Rr.sound.balls.length === 3 && Rr.sound.balls.every((b) => b.rescuedBy === null && b.cutS === b.inPlayS));

    console.log("\n  A4. THE REST OF THE PLUMBING");
    ok("the record is a shortened one, names this round's registration, and the brain is X by its seed and sha", d.shortened === true && Rr.sound.shortened === true && d.registration.commit === "8768d3cf2" && d.registration.file === "brain/VPX_LOOP_Z_WIP.md" && d.x.seed === VV.X_BRAIN.seed && d.x.weightsHash === VV.X_BRAIN.weightsHash);
    ok("!! three balls in Round W's order, each by drain or limit; Z0 and ZC HELD, ZN MISSED at one ball a player, ZT HELD; the words are ZN's", d.balls.map((b) => b.player).join() === VV.PERMS_V[0].join() && d.balls.every((b) => b.end === "drain" || b.end === "limit") && ["Z0", "ZC", "ZT"].every((id) => st(d, id) === "HELD") && st(d, "ZN") === "MISSED" && ["Z1", "Z2", "Z3", "Z4", "ZR"].every((id) => st(d, id) === "NOT READ") && d.words.startsWith("TOO FEW BALLS"), d.rows.map((r) => `${r.id} ${r.status}`).join(", "));
    ok("stage F's ten presses all reached 0.9, and no coil hold on the script clock is above 1,520 ms", d.stageF.length === 10 && d.stageF.every((p) => p.maxFrac >= 0.9) && d.holdMsScript.every((m) => m <= 1520));
    ok("--out wrote the same record, Round W's own rows are in it, and the report prints every row", () => { const o = JSON.parse(fs.readFileSync(outFile, "utf8")), t = got[0].kept.join("\n"); return o.words === d.words && J(o.link) === J(d.link) && o.rowsW.length === 13 && Z.ROW_IDS_Z.every((id) => t.includes(`\n  ${id} `)) && t.includes("UNASKED: 0 in"); });
    ok("!! the log's flippers and ball come back whole through the lines section B prints", () => { const c = columns("whole"), text = CY.extractText(gzipSync(Buffer.from([...Y.extractLines(c)].join("\n") + "\n"))).join("\n"), back = gunzipSync(CY.extractFrom(text)).toString().trimEnd().split("\n"); return c.recs >= d.recs && d.recs > 2000 && back.length === c.recs + 1; });
    const nu = Rr.nounpause;
    ok("no unpause: Z0 MISSED, all but ZT NOT READ, nothing sent", st(nu, "Z0") === "MISSED" && Z.ROW_IDS_Z.slice(1, -1).every((id) => st(nu, id) === "NOT READ") && nu.sent.total === 0 && nu.words === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
    ok("!! every run's program is gone after the loop stops", names.every((nm) => Rr[nm].processGone === true));
    REPORT.table("A: Round Z's loop against the stand-in (release mode; NOT VPX), one run each (chordW is Round W's loop)", ["run", "ended", "balls", "UNASKED"], names.map((nm) => [nm, Rr[nm].ended, Rr[nm].balls.length, Rr[nm].unasked ? Rr[nm].unasked.length : "-"]));

    const vpxDir = defaultVpxDir(), exe = findVpx(vpxDir);
    if (!exe) {
        sec("B. THE LOOP AGAINST THE REAL VPX -- NOT RUN: no VPinballX program under ~/.swek/vpx in this box. Nothing about VPX was read or asserted here.");
    } else {
        sec(`B. THE LOOP AGAINST THE REAL VPX (${scrub(exe.rel)}), the FULL registered play -- rows READ, NOT ASSERTED`);
        const gateSoFar = (performance.now() - T_START) / 1000, hardStopS = Math.max(60, Math.min(C.LIMITS_Z.hardStopS, 3480 - gateSoFar));
        console.log(`  ----  hard stop ${hardStopS.toFixed(0)} s (this gate has used ${gateSoFar.toFixed(0)} s of its 3,480 s)`);
        const rec = await C.runLoopZ({ vpxDir, port: 48877, work: null, kit: { limits: { hardStopS } } });
        for (const line of C.formatReportZ(rec)) console.log(scrub(`  ----  ${line}`));
        ok("B: the record is whole: twelve rows Z0 to ZT, words, a job's seconds", J(rec.rows.map((r) => r.id)) === J(Z.ROW_IDS_Z) && typeof rec.words === "string" && Number.isFinite(rec.jobSeconds));
        ok("B: the play was the REGISTERED one, not shortened, and the brain was X by its seed and sha", rec.shortened === false && rec.play.perPlayer === V.PLAY.perPlayer && rec.play.maxPlayMs === V.PLAY.maxPlayMs && !!rec.x && rec.x.seed === VV.X_BRAIN.seed && rec.x.weightsHash === VV.X_BRAIN.weightsHash);
        console.log(scrub("VPXLOOPZ_JSON " + J(compactZ(rec, { gateSecondsAtStart: gateSoFar, hardStopS }))));
        try { for (const line of CY.extractText(gzipSync(Buffer.from([...Y.extractLines(CY.readColumns(path.join(rec.work, "swek-loop.log")))].join("\n") + "\n")))) console.log(line); } catch (e) { console.log(`  ----  the extract could not be made (${e.code || "error"})`); }
        REPORT.table("B: the registered rows Z0..ZT, READ ONCE against the real VPX (readings, not assertions)", ["row", "forecast", "status", "read"], rec.rows.map((r) => [r.id, typeof r.forecast === "object" ? J(r.forecast) : r.forecast, r.status, scrub(r.read)]), rec.words);
    }
} finally {
    try { fs.rmSync(tmp, { recursive: true, force: true }); } catch (e) { /* a scratch folder */ }
}
/** The record without its long lists of samples: what the job's log carries home. */
function compactZ(rec, extra) {
    const r2 = (v) => (Number.isFinite(v) ? Math.round(v * 100) / 100 : null), { trace, wants, ...rest } = rec, out = { ...rest, ...extra };
    for (const key of ["tickGapsMs", "decisionGapsMs", "ratios", "drains", "flips", "launches", "gameLines", "measuresU", "referenceU6", "work"]) delete out[key];
    return { ...out, tickMedianMs: V.median(rec.tickGapsMs), decisionGapMedianMs: V.median(rec.decisionGapsMs), flips: { n: rec.flips.length, reached: rec.flips.filter((x) => Number.isFinite(x.fracReachedMs) && x.fracReachedMs <= V.BOUNDS.flipMs).length }, gameLines: rec.gameLines.slice(0, 20), trace, wants: wants.map(([t, a, b]) => [r2(t), a, b]) };
}
REPORT.write();
console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
finished = true; exitCleanly(fails ? 1 : 0);
