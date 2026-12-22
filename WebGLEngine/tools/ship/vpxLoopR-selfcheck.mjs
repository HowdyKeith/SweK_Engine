#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopR-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round R, the trained brain plays VPX, second try (brain/VPX_LOOP_R_WIP.md,
// registered at e2b86d982 before any code). Run: node tools/ship/vpxLoopR-selfcheck.mjs   (about a second; it starts no program and opens no socket)
// Its Run gate is tools/ship/vpxLoopRRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed, so it is not edited after the code) and its new numbers as brain/vpxLoopR.mjs holds them; the speed from positions; the ball's
// book (a ball released left of the lane is NOT in play -- Round Q's defect -- until it has been in the lane; unlaned at 10 s; back in the lane stops the clock and starts a fresh count of presses;
// the limit on the ball's own clock; still at 50 VP units a second for 10 s; a drain books the ball; the launch rule per episode); stage F's plan and its reading; the hold on the script clock; the
// trace; every row at its minimum and its threshold, and the words in their order; that the module is pure.
//
// SABOTAGES (34, each one edit to brain/vpxLoopR.mjs, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run):
//   T01 unlaned 12 s (2), T02 still speed 40 (1), T03 still 9 s (2), T04 stalled 100 s (1), T05 stage F up 500 ms (2), T06 stage F right first (2), T07 lifted at 0.2 (2), T08 RF minimum 9 (2),
//   T09 RM minimum 19 (2), T10 RF holds at 7 (2), T11 a forecast moved (1), T12 speed from samples of any age (3), T13 the speed history never trimmed (1), T14 a released ball counted as in the
//   lane at once -- Round Q's defect back (2), T15 an unlaned ball given 0.5 s (1), T16 presses not reset when the ball comes back (0, EQUIVALENT: the count is already emptied when the ball
//   leaves the lane, so nothing reaches the back state with presses in it), T17 the clock 1 percent fast (3), T18 still never reset by motion (1), T19 still booked as drain (1), T20 a drain of a
//   ball back in the lane books nothing (1), T21 no launch while back in the lane (1), T22 a press's time taken from its LAST record at 0.9 (1), T23 no presses read as dead flippers (1), T24 the
//   hold meter keeps the last hold, not the longest (1), T25 the trace floors instead of rounding (1), T26 RF with no minimum (1), T27 dead flippers not stopping the rows (1), T28 RL counting a
//   ball that never left (1), T29 RN counting still balls (1), T30 the dead-flipper words skipped (1), T31 the words without how the job ended (1), T32 RM with no minimum (1), T33 RF without its
//   250 ms (1), T34 a bare node: import (1).
//   FOUND ON THE FIRST SWEEP, said plainly: T13, T28 and T34 went 0 red and T33's text was mine and did not match. T13 is equivalent except in memory, and a 55-minute job is 330,000 records, so
//   the history's length is now pinned (1 red); T28 had no fixture of a ball that never left after few presses (one was added, 1 red); T34 found the purity check blind to a bare
//   `import "node:..."` (the pattern now takes it, 1 red); T33 was re-written to the real line (1 red). T16 is the one survivor and is equivalent, as said above.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as R from "../../brain/vpxLoopR.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ball = (x, y, vx = 0, vy = 0) => ({ x, y, vx, vy });
const rec = (t, b, la = 120.5, ra = -120.5) => ({ kind: "rec", t, la, ra, balls: b ? [b] : [] });
const LANE = (t, v = 0) => rec(t, ball(901, 1882, v, 0));
const REL = (t) => rec(t, ball(840.88, 1844.46, 1, 0));
const PLAYAT = (t, x = 500, y = 1000) => rec(t, ball(x, y, 3, 3));
/** Feed a book a run of records every 10 ms from t0 to t1 made by f(t). */
const run = (bk, t0, t1, f) => { let last = null; for (let t = t0; t <= t1 + 1e-9; t = Math.round((t + 0.01) * 1000) / 1000) last = bk.onRec(f(t)); return last; };

console.log("\n1. the register's text and numbers");
ok("!! the register is the committed text (sha256 as at e2b86d982) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, R.REGISTRATION_R.file), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === R.REGISTRATION_R.sha256 && R.REGISTRATION_R.sha256 === "de1d166324b89fed9db34a891cae93831dc109b4328fa49b6bfd16a8fa34eee1" && R.REGISTRATION_R.commit === "e2b86d982";
});
ok("section 1's new numbers: unlaned 10 s, still under 50 VP units a second for 10 s, stalled at 120 s, a trace point a second; stage F 400 ms down, 600 ms up, five a side, left first, lifted means above 0.1",
    R.RULES.unlanedS === 10 && R.RULES.stillSpeed === 50 && R.RULES.stillS === 10 && R.RULES.stallS === 120 && R.RULES.traceEveryS === 1 && R.STAGE_F.pressMs === 400 && R.STAGE_F.releaseMs === 600 && R.STAGE_F.pressesEach === 5 && R.STAGE_F.sides.join() === "left,right" && R.STAGE_F.liftFrac === 0.1);
ok("!! section 2's minimums and forecasts: RF 10 presses (8 to hold), RL 10 launches, RM 20 presses held 250 ms; R0 85, RF 60, RL 60, RM 55, RN 45, RS 55, R1 15/55/30, R2 50, RT 85",
    R.MIN.RF === 10 && R.MIN.RL === 10 && R.MIN.RM === 20 && R.ROWS.rfReached === 8 && R.ROWS.rmHeldMs === 250 && R.FORECAST_R.R0 === 85 && R.FORECAST_R.RF === 60 && R.FORECAST_R.RL === 60 && R.FORECAST_R.RM === 55 && R.FORECAST_R.RN === 45 && R.FORECAST_R.RS === 55
    && R.FORECAST_R.R1.LONGER === 15 && R.FORECAST_R.R1.CANNOT === 55 && R.FORECAST_R.R1.SHORTER === 30 && R.FORECAST_R.R2 === 50 && R.FORECAST_R.RT === 85 && R.ROW_IDS.join() === "R0,RF,RL,RM,RN,RS,R1,R2,RT");
ok("what Round Q holds and R does not change: lane 870, limit 60 s, launch 1000 ms / 4 s / 5 presses / quiet 1 s, 20 balls a player, alpha 0.01", V.LANE_X_VPX === 870 && R.LANE_X_VPX === 870 && V.LIMIT_S === 60 && V.LAUNCH.holdMs === 1000 && V.LAUNCH.retryMs === 4000 && V.LAUNCH.maxPresses === 5 && V.LAUNCH.quietS === 1 && V.PLAY.minPerPlayer === 20 && V.ALPHA === 0.01);

console.log("\n2. the speed from positions");
ok("!! none until a sample 30 ms older exists; then the distance over the time, in VP units a second", () => {
    const s = new R.SpeedFromPositions(); const a = s.push(0, 0, 0), b = s.push(0.02, 1, 0), c = s.push(0.03, 3, 4);
    return a === null && b === null && near(c, 5 / 0.03, 1e-9);
});
ok("...and it uses the newest sample old enough (not the oldest), so a ball that stopped reads 0 within a few ticks; and it keeps only what it needs (a 55-minute job is 330,000 records)", () => { const s = new R.SpeedFromPositions(); s.push(0, 0, 0); s.push(0.04, 100, 0); let v; for (let t = 0.05; t <= 0.2; t += 0.01) v = s.push(t, 100, 0); for (let k = 0; k < 1000; k++) s.push(1 + k / 100, 100, 0); return v === 0 && s.hist.length <= 5; });

console.log("\n3. the ball's book");
ok("!! ROUND Q'S DEFECT: a ball released at X 840.88 (left of the lane) is NOT in play; it is in play only once it has been in the lane and left it", () => {
    const b = new R.BallBookR(); const s1 = b.onRec(REL(0)); const s2 = b.onRec(rec(0.3, ball(860, 1860, 1, 0))); const s3 = b.onRec(LANE(0.6)); const s4 = b.onRec(PLAYAT(3));
    const q = new V.BallBook(); const qs = q.onRec(REL(0));
    return s1.state === "released" && !s1.started && s2.state === "released" && s3.state === "lane" && s4.started && s4.state === "play" && b.startT === 3 && qs.started === true;
}, "Round Q's book starts the same ball on its first record; R's waits for the lane");
ok("a ball never seen in the lane within 10 s of its release is booked unlaned (0 s, no player's), at 10 s and not at 9.99 s", () => {
    const b = new R.BallBookR(); b.onRec(PLAYAT(0)); const a = b.onRec(PLAYAT(9.99)); const c = b.onRec(PLAYAT(10));
    return a.ended === null && c.ended && c.ended.end === "unlaned" && c.ended.inPlayS === 0 && b.state === "over";
});
ok("!! back in the lane: the clock stops while the ball is there, the launch rule starts again with a fresh count of presses, and the clock runs again once it leaves", () => {
    const b = new R.BallBookR(); b.onRec(LANE(0)); b.pressed(0); b.onRec(PLAYAT(1)); run(b, 1.01, 11, (t) => PLAYAT(t, 500, 300 + ((t * 100) % 1500)));   // 10 s of play
    const back = b.onRec(LANE(11.01)); const fresh = b.presses.length === 0;
    run(b, 11.02, 30, (t) => LANE(t)); const clockWhileBack = b.playS;
    const w = b.wantLaunch(0); b.pressed(0); const left = b.onRec(PLAYAT(30.01));
    run(b, 30.02, 35, (t) => PLAYAT(t, 500, 300 + ((t * 100) % 1500)));
    return back.backNow && b.backs === 1 && fresh && near(clockWhileBack, 10, 0.02) && w && left.leftBack && left.launchEpisode.kind === "back" && left.launchEpisode.presses === 1 && near(b.playS, 15, 0.03);
});
ok("!! the limit is 60 s of the ball's OWN clock (time back in the lane not counted): booked limit at 60 s of play, NONE's after", () => {
    const b = new R.BallBookR(); b.onRec(LANE(0)); b.onRec(PLAYAT(1)); run(b, 1.01, 31, (t) => PLAYAT(t, 500, 300 + ((t * 100) % 1500))); run(b, 31.01, 41, (t) => LANE(t)); b.onRec(PLAYAT(41.01));
    const before = run(b, 41.02, 70.9, (t) => PLAYAT(t, 500, 300 + ((t * 100) % 1500))); const at = run(b, 70.91, 71.1, (t) => PLAYAT(t, 500, 300 + ((t * 100) % 1500)));
    return before.ended === null && b.booked && b.booked.end === "limit" && b.booked.inPlayS === 60 && b.state === "over" && !b.playing && at.state === "over";
});
ok("!! still: under 50 VP units a second for 10 s on end in play is booked still (its seconds kept, not for the test), not at 9.9 s; moving again resets it", () => {
    const b = new R.BallBookR(); b.onRec(LANE(0)); b.onRec(PLAYAT(1, 500, 600)); run(b, 1.01, 2, (t) => PLAYAT(t, 500, 600 + (t - 1) * 100));
    const nine = run(b, 2.01, 11.9, (t) => PLAYAT(t, 500, 700 + (t - 2) * 40));   // 40 units a second: still-slow
    run(b, 11.91, 12.5, (t) => PLAYAT(t, 500, 1096 + (t - 11.91) * 200));   // moving again
    const notYet = run(b, 12.51, 22.4, (t) => PLAYAT(t, 500, 1214)); const now = run(b, 22.41, 22.6, (t) => PLAYAT(t, 500, 1214));
    return nine.ended === null && notYet.ended === null && b.booked && b.booked.end === "still" && near(b.booked.inPlayS, 21.6, 0.1) && now.state === "over";
});
ok("a drain books a ball in play (or back in the lane) with its seconds; a drain of a ball that never played books nothing", () => {
    const b = new R.BallBookR(); b.onRec(LANE(0)); b.onRec(PLAYAT(1)); run(b, 1.01, 6, (t) => PLAYAT(t, 400 + t * 20)); const bk = b.onDrain(6.5);
    const c = new R.BallBookR(); c.onRec(LANE(0)); const none = c.onDrain(1);
    const d = new R.BallBookR(); d.onRec(LANE(0)); d.onRec(PLAYAT(1)); run(d, 1.01, 3, (t) => PLAYAT(t, 400 + t * 20)); d.onRec(LANE(3.01)); const backDrain = d.onDrain(4);
    return bk && bk.end === "drain" && near(bk.inPlayS, 5, 0.02) && none === null && backDrain && backDrain.end === "drain" && near(backDrain.inPlayS, 2, 0.02) && b.state === "done";
});
ok("the launch rule per episode: quiet 1 s in the lane, then 4 s after the last press, five at most, stuck 4 s after the fifth; none while in play or released", () => {
    const b = new R.BallBookR(); const r0 = b.wantLaunch(0); b.onRec(LANE(0)); const early = b.wantLaunch(0); b.onRec(LANE(1)); const go = b.wantLaunch(0);
    for (let i = 0; i < 5; i++) b.pressed(i * 4000); const s1 = b.stuck(19999), s2 = b.stuck(20000);
    const p = new R.BallBookR(); p.onRec(LANE(0)); p.onRec(PLAYAT(0.5)); run(p, 0.51, 3, (t) => PLAYAT(t, 400 + t * 20));
    return !r0 && !early && go && !s1 && s2 && !p.wantLaunch(99999) && !p.stuck(99999);
});

console.log("\n4. stage F");
ok("!! the plan: ten presses, five left then five right, 400 ms down every 1000 ms", () => { const p = R.stageFPlan(); return p.length === 10 && p.slice(0, 5).every((x) => x.side === "left") && p.slice(5).every((x) => x.side === "right") && p.every((x, i) => x.downAtMs === i * 1000 && x.upAtMs === i * 1000 + 400); });
ok("a press is read from its records: the largest fraction and the time from the send to the first record at 0.9; an unread angle is 0", () => {
    const recs = [{ tMs: 1010, la: 120.5, ra: 0 }, { tMs: 1040, la: 100, ra: 0 }, { tMs: 1060, la: 74, ra: 0 }, { tMs: 1080, la: 70, ra: 0 }];
    const a = R.readPress("left", 1000, recs), d = R.readPress("left", 0, [{ tMs: 5, la: -999, ra: 0 }]);
    return a.reachedMs === 60 && a.maxFrac === 1 && d.maxFrac === 0 && d.reachedMs === null;
});
ok("!! the flippers are dead only if EVERY press stayed at 0.1 or under; one press lifted to 0.11 is not dead; no presses is not dead (stage F not run)",
    R.flippersDead(Array(10).fill({ maxFrac: 0.1 })) && !R.flippersDead([...Array(9).fill({ maxFrac: 0 }), { maxFrac: 0.11 }]) && !R.flippersDead([]));

console.log("\n5. the hold on the script clock, and the trace");
ok("the hold meter keeps each side's longest held run on the script clock, in ms", () => { const h = new R.HoldMeter(); h.step(1, [true, false]); h.step(2.5, [false, true]); h.step(2.6, [true, true]); h.step(3.0, [false, false]); return h.max[0] === 1500 && h.max[1] === 500; });
ok("the trace keeps one point a second of script clock, [t, X, Y, n, state] in whole VP units", () => { const tr = new R.Trace(); for (let k = 0; k <= 300; k++) tr.push(rec(k / 100, ball(500.4, 1000.6)), "play"); return tr.points.length === 4 && tr.points[0][1] === 500 && tr.points[0][2] === 1001 && tr.points[0][3] === 1 && tr.points[0][4] === "play" && tr.points[3][0] === 3; });

console.log("\n6. the rows and the words");
const base = () => ({ startup: { startupDoneMs: 5000, unpauseMs: 5800 }, tickGapsMs: Array(100).fill(8), stageF: Array(10).fill({ side: "left", maxFrac: 1, reachedMs: 60 }), launches: Array(12).fill({ left: true, presses: 1 }),
    flips: Array(30).fill({ fracReachedMs: 60 }), balls: [], jobSeconds: 3000, ended: "balls" });
const st = (r, id) => R.scoreRowsR(r).find((x) => x.id === id).status;
ok("!! R0 missed: every row but RT is NOT READ (never MISSED), and the words say the loop never reached a game", () => { const a = base(); a.startup.unpauseMs = null; const rows = R.scoreRowsR(a); return ["RF", "RL", "RM", "RN", "RS", "R1", "R2"].every((id) => st(a, id) === "NOT READ") && st(a, "RT") === "HELD" && R.wordsR(rows, a) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE"; });
ok("!! RF: 9 presses is NOT READ; 8 of 10 within 250 ms holds; 7 misses", () => { const a = base(); a.stageF = a.stageF.slice(0, 9); const b = base(); b.stageF = [...Array(8).fill({ maxFrac: 1, reachedMs: 250 }), ...Array(2).fill({ maxFrac: 0.5, reachedMs: null })]; const c = base(); c.stageF = [...Array(7).fill({ maxFrac: 1, reachedMs: 60 }), ...Array(3).fill({ maxFrac: 1, reachedMs: 251 })]; return st(a, "RF") === "NOT READ" && st(b, "RF") === "HELD" && st(c, "RF") === "MISSED"; });
ok("!! dead flippers: RL to R2 NOT READ and the words say the flippers did not answer (before the count of balls)", () => { const a = base(); a.stageF = Array(10).fill({ maxFrac: 0, reachedMs: null }); const rows = R.scoreRowsR(a); return ["RL", "RM", "RN", "RS", "R1", "R2"].every((id) => st(a, id) === "NOT READ") && st(a, "RF") === "MISSED" && R.wordsR(rows, a) === "THE FLIPPERS DID NOT ANSWER THE PLUGIN"; });
ok("!! RL: 9 launches NOT READ; 9 of 10 within 3 presses holds; 8 misses; a launch at 4 presses or one that never left does not count", () => { const a = base(); a.launches = a.launches.slice(0, 9); const b = base(); b.launches = [...Array(9).fill({ left: true, presses: 3 }), { left: true, presses: 4 }]; const c = base(); c.launches = [...Array(8).fill({ left: true, presses: 0 }), { left: true, presses: 4 }, { left: false, presses: 1 }]; return st(a, "RL") === "NOT READ" && st(b, "RL") === "HELD" && st(c, "RL") === "MISSED"; });
ok("!! RM: 19 presses NOT READ; 18 of 20 holds; 17 misses", () => { const a = base(); a.flips = a.flips.slice(0, 19); const b = base(); b.flips = [...Array(18).fill({ fracReachedMs: 250 }), ...Array(2).fill({ fracReachedMs: null })]; const c = base(); c.flips = [...Array(17).fill({ fracReachedMs: 60 }), ...Array(3).fill({ fracReachedMs: null })]; return st(a, "RM") === "NOT READ" && st(b, "RM") === "HELD" && st(c, "RM") === "MISSED"; });
const balls = (p, xs, end = "drain") => xs.map((s) => ({ player: p, inPlayS: s, end }));
ok("!! RN counts only drain and limit: 20 a player holds; 19 drains and 1 still misses, and the words name the count and how the job ended", () => {
    const a = base(); a.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [60], "limit"), ...balls("NONE", Array(20).fill(5))];
    const b = base(); b.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [9], "still"), ...balls("NONE", Array(20).fill(5))]; b.ended = "stalled";
    const rb = R.scoreRowsR(b);
    return st(a, "RN") === "HELD" && st(b, "RN") === "MISSED" && ["RS", "R1", "R2"].every((id) => st(b, id) === "NOT READ") && R.wordsR(rb, b) === "TOO FEW BALLS WERE PLAYED TO ASK (L600 20, NONE 20, SCRIPTED 19; ended: stalled)";
});
ok("!! R1's three words, RS and R2, on Round Q's test at alpha 0.01", () => {
    const mk = (l, s, nn) => { const a = base(); a.balls = [...balls("L600", l), ...balls("SCRIPTED", s), ...balls("NONE", nn)]; return a; };
    const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
    const longer = mk(hi, lo, lo), same = mk(hi, hi.slice().reverse(), lo), shorter = mk(lo, hi, lo);
    const w = (a) => R.wordsR(R.scoreRowsR(a), a);
    return w(longer) === V.Q1_WORDS.LONGER && w(same) === V.Q1_WORDS.CANNOT && w(shorter) === V.Q1_WORDS.SHORTER && st(same, "RS") === "HELD" && st(longer, "RS") === "MISSED" && st(longer, "R2") === "HELD" && st(shorter, "R2") === "MISSED";
});
ok("RT holds at 3600 s and misses above", () => { const a = base(); a.jobSeconds = 3600; const b = base(); b.jobSeconds = 3600.01; return st(a, "RT") === "HELD" && st(b, "RT") === "MISSED"; });

console.log("\n7. the module is pure");
ok("!! brain/vpxLoopR.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopR.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
