#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoop-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round Q, a trained brain plays VPX (brain/VPX_LOOP_WIP.md, registered at 67c320e99
// before any code). Run: node tools/ship/vpxLoop-selfcheck.mjs   (about a second; it starts no program and opens no socket)
// Its Run gate, which drives the command against the stand-in and, on the rig, against the real VPX, is tools/ship/vpxLoopRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's numbers as brain/vpxLoop.mjs holds them (the example table's pivots, angles and length; our pivots; the lane, the limit, the coil timeout, the launch rule, the
// order, the play budget, the forecasts, L600's sha), the register's own text (its sha as committed, so it is not edited after the code), the map (exact at both pivots, inverse of itself, lengths
// within 1 percent), the flipper fractions, our script (the three hooks, the refusal of a table with no drain, ASCII, a quoted path), the record parser, the inputs (the sim's formula, velocity from
// positions 30 ms or more apart, reset on a change of ball count), the coil rule, the players, the six orders, the ball's book (lane, quiet, launch and retry, stuck, start, the limit, a drain from
// the lane), the Mann-Whitney test (exact against brute force, with ties; the normal form against a hand calculation), every row at its boundary and the words. What it cannot guard is VPX: that is
// the rig's read, through the Run gate.
//
// SABOTAGES (50, each one edit to brain/vpxLoop.mjs, the gate run, the file restored and its md5 checked; reds counted with grep -c '^  FAIL'):
//   S01 table pivot moved 2 | S02 left start angle 120.5->121 2 | S03 lane 870->880 2 | S04 limit 60->61 2 | S05 coil 1.5->2 2 | S06 velocity dt 0.030->0.020 2
//   S07 launch retry 4000->3000 1 | S08 a forecast moved 1 | S09 y not flipped 2 | S10 fraction from the end angle 3 | S11 fraction unclamped 1 | S12 NaN angle not 0 1
//   S13 drain hook calls SwekInit 2 | S14 unread angle written 0 not -999 1 | S15 quotes in the path not doubled 1 | S17 a non-finite ball kept 1
//   S18 highest ball not lowest 1 | S19 lane test > not >= 1 | S20 no history reset on ball count 1 | S21 velocity not scaled 2 | S22 obs vy/20 1 | S23 coil never drops 1
//   S24 coil re-lifts while held 1 | S25 SCRIPTED mirrored 1 | S26 playerOf i%6 2 | S27 quiet not restarted 1 | S28 quiet 1 s -> 0.5 1 | S30 start at X<=870 1
//   S31-S33 the drain/limit book 1 each | S34 midranks off by one 3 | S35 exact p not doubled 1 | S36 tie variance dropped 1 | S37 normal form no tie correction 2
//   S38-S40 Q0 bounds 1 each | S41 QM 250->251 ms 1 | S43 QN 20->19 2 | S44 QS one-sided 1 | S45 alpha 0.05 1 | S46 LONGER/SHORTER swapped 1 | S47 QT > not >= 1
//   S48 Q0 missed gives MISSED not NOT READ 1 | S49 an added node:fs import 1.
//   FOUR WERE FINDINGS on the first sweep and were mended, then re-swept: S29 (retry timed from the FIRST press) went 0 red because the check pressed once -- it now
//   presses twice and wants the second retry at 8000 ms, 1 red; S42 (QL counting a ball that never left) went 0 red because every short-press case had left -- a
//   case of two that never left at 1 and 2 presses was added, 1 red; S50 (SwekF without the comma-to-point swap) went 0 red because nothing asked for it -- a check
//   now does, 1 red; S16's text did not match the source (my error in the list) and was re-written to drop the finite filter, 1 red.
//   AFTER THE RUN GATE'S FIRST RUN found two defects (see its header): S51 the unread angle not treated as 0 (1 red), S52 stuck without the retry gap after the fifth press (1 red),
//   each against the row added for it.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import { scripted } from "../../brain/pinball/pinballPlayers.mjs";
import { TABLE, FLIP_LEN } from "../../brain/pinball/pinballSim.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };

console.log("\n1. the register's numbers and text");
ok("!! the register is the committed text (sha256 as at 67c320e99) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, V.REGISTRATION.file), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === "b8f0cf3ede523a26e0001ca7da6c8302471bbbdfa8e7e47252dea045189e03f1";
});
ok("!! the example table as read: 952 x 2162, ball 25, pivots (278.2138, 1803.2714) and (595.8690, 1803.2711), angles 120.5 -> 70 and -120.5 -> -70, length 114.65",
    V.TABLE_VPX.width === 952 && V.TABLE_VPX.height === 2162 && V.TABLE_VPX.ballRadius === 25 && V.TABLE_VPX.left.x === 278.2138 && V.TABLE_VPX.left.y === 1803.2714 && V.TABLE_VPX.right.x === 595.8690 && V.TABLE_VPX.right.y === 1803.2711
    && V.TABLE_VPX.left.start === 120.5 && V.TABLE_VPX.left.end === 70 && V.TABLE_VPX.right.start === -120.5 && V.TABLE_VPX.right.end === -70 && V.TABLE_VPX.left.length === 114.65);
ok("!! our pivots are the simulator's own (pinballSim TABLE.flippers) and its flipper length", V.SIM_PIVOTS.left.x === TABLE.flippers[0].x && V.SIM_PIVOTS.left.y === TABLE.flippers[0].y && V.SIM_PIVOTS.right.x === TABLE.flippers[1].x && V.SIM_PIVOTS.right.y === TABLE.flippers[1].y && V.SIM_PIVOTS.length === FLIP_LEN);
ok("!! section 1's rules: lane X 870, limit 60 s, coil 1.5 s, velocity over 30 ms; launch held 1000 ms, retried after 4 s, at most 5, quiet 1 s under 1",
    V.LANE_X_VPX === 870 && V.LIMIT_S === 60 && V.HOLD_LIMIT_S === 1.5 && V.VEL_MIN_DT_S === 0.030 && V.LAUNCH.holdMs === 1000 && V.LAUNCH.retryMs === 4000 && V.LAUNCH.maxPresses === 5 && V.LAUNCH.quietS === 1 && V.LAUNCH.quietSpeed === 1);
ok("!! the budget: 45 min of play, 40 balls a player, the test asked at 20, the job's 3600 s; alpha 0.01, exact up to 20 a side",
    V.PLAY.maxPlayMs === 2700000 && V.PLAY.perPlayer === 40 && V.PLAY.minPerPlayer === 20 && V.PLAY.jobLimitS === 3600 && V.ALPHA === 0.01 && V.EXACT_MAX_N === 20);
ok("!! the rows' bounds: unpause 30 s, median tick 25 ms over 10 s, a flip to 0.9 within 250 ms in 90 percent, a launch within 3 presses in 90 percent, the job 3600 s",
    V.BOUNDS.unpauseS === 30 && V.BOUNDS.medianTickMs === 25 && V.BOUNDS.tickWindowS === 10 && V.BOUNDS.flipFrac === 0.9 && V.BOUNDS.flipMs === 250 && V.BOUNDS.flipShare === 0.9 && V.BOUNDS.launchShare === 0.9 && V.BOUNDS.launchPresses === 3 && V.BOUNDS.jobS === 3600);
ok("!! the forecasts as registered: Q0 80, QM 60, QL 55, QN 60, QS 60, Q1 LONGER 15 / CANNOT 55 / SHORTER 30, Q2 50, QT 85",
    V.FORECAST.Q0 === 80 && V.FORECAST.QM === 60 && V.FORECAST.QL === 55 && V.FORECAST.QN === 60 && V.FORECAST.QS === 60 && V.FORECAST.Q1.LONGER === 15 && V.FORECAST.Q1.CANNOT === 55 && V.FORECAST.Q1.SHORTER === 30 && V.FORECAST.Q2 === 50 && V.FORECAST.QT === 85);
ok("!! L600 is round 12's brain 4 by its registered sha", V.L600.file === "brain/pinball12Round.jsonl" && V.L600.seed === 4 && V.L600.weightsHash === "35bdaa52f15e2460c8218334f1ed3b84dd0c3f436b1b7ba1619bf331c29eefd1");

console.log("\n2. the map and the flippers");
ok("!! the map is exact at both pivots (to 1e-4 of our units; the right pivot's y differs from the left's by 0.0003 VP units)", () => { const a = V.toSim(V.TABLE_VPX.left.x, V.TABLE_VPX.left.y), b = V.toSim(V.TABLE_VPX.right.x, V.TABLE_VPX.right.y); return near(a[0], 4.9, 1e-9) && near(a[1], 4.2, 1e-9) && near(b[0], 13.7, 1e-9) && near(b[1], 4.2, 1e-4); });
ok("!! y runs the other way: a ball nearer the top of VPX's table (smaller Y) is higher on ours", V.toSim(500, 600)[1] > V.toSim(500, 1600)[1]);
ok("toVpx is the inverse of toSim", [[0, 0], [952, 2162], [431.5, 977.25]].every(([X, Y]) => { const [x, y] = V.toSim(X, Y), [X2, Y2] = V.toVpx(x, y); return near(X, X2, 1e-9) && near(Y, Y2, 1e-9); }));
ok("!! the flipper lengths agree within 1 percent through the map (114.65 VP units -> 3.176 against 3.2)", near(V.TABLE_VPX.left.length * V.SCALE, FLIP_LEN, 0.01 * FLIP_LEN), (V.TABLE_VPX.left.length * V.SCALE).toFixed(4));
ok("!! a flipper's fraction: 0 at its start angle, 1 at its end, 0.5 halfway, clamped outside, 0 for an unread angle (-999 or NaN), both sides",
    V.flipFraction("left", 120.5) === 0 && V.flipFraction("left", 70) === 1 && near(V.flipFraction("left", 95.25), 0.5, 1e-12) && V.flipFraction("left", 130) === 0 && V.flipFraction("left", 60) === 1
    && V.flipFraction("right", -120.5) === 0 && V.flipFraction("right", -70) === 1 && near(V.flipFraction("right", -95.25), 0.5, 1e-12) && V.flipFraction("right", -60) === 1 && V.flipFraction("right", -999) === 0 && V.flipFraction("left", NaN) === 0);
ok("!! an unread angle (-999, as our script writes it) is 0 on BOTH flippers, not the left one's clamped end, and the brain's input for it is 0 (found by the Run gate's noangle run)",
    V.UNREAD_ANGLE === -999 && V.flipFraction("left", -999) === 0 && V.flipFraction("right", -999) === 0 && (() => { const ib = new V.InputBuilder(); const r = ib.push({ kind: "rec", t: 1, la: -999, ra: -999, balls: [{ x: 500, y: 1000, vx: 0, vy: 0 }] }); return r.obs[4] === 0 && r.obs[5] === 0; })());
ok("flipAngle inverts flipFraction; a side that is neither is refused", near(V.flipFraction("right", V.flipAngle("right", 0.3)), 0.3, 1e-12) && near(V.flipFraction("left", V.flipAngle("left", 0.8)), 0.8, 1e-12) && throws(() => V.flipFraction("middle", 0), /no flipper/));

console.log("\n3. our script");
const TABLE_SCRIPT = "Option Explicit\r\nSub Table1_Init()\r\n\tBallRelease.CreateBall\r\nEnd Sub\r\nSub Drain_Hit()\r\n\tDrain.DestroyBall\r\nEnd Sub\r\nSub RollingTimer_Timer()\r\nEnd Sub\r\n";
const pt = V.patchLoopScript(TABLE_SCRIPT, { logFile: 'C:\\w\\swek "loop".log' });
ok("!! the patch hooks all three: SwekInit after Table1_Init, SwekTick after RollingTimer_Timer, SwekDrain after Drain_Hit, each on the line after its anchor",
    pt.hooked.init && pt.hooked.tick && pt.hooked.drain && pt.why === "" && /Sub Table1_Init\(\)\r\n    SwekInit\r\n/.test(pt.text) && /Sub RollingTimer_Timer\(\)\r\n    SwekTick\r\n/.test(pt.text) && /Sub Drain_Hit\(\)\r\n    SwekDrain\r\n/.test(pt.text));
ok("...the table's own lines are kept after our call (the drain still destroys its ball)", /SwekDrain\r\n\tDrain\.DestroyBall/.test(pt.text) && /SwekInit\r\n\tBallRelease\.CreateBall/.test(pt.text));
ok("!! a table with no Drain_Hit is named as such (the loop refuses it)", V.patchLoopScript(TABLE_SCRIPT.replace("Sub Drain_Hit()", "Sub Drain2_Hit()"), { logFile: "x.log" }).why === "anchor not found: drain");
ok("our script is ASCII, quotes in the path are doubled, and a path with a line break or a non-ASCII character is refused",
    !/[^\x00-\x7F]/.test(pt.text) && pt.text.includes('OpenTextFile("C:\\w\\swek ""loop"".log", 8, True)') && throws(() => V.loopCode({ logFile: "a\nb" }), /printable ASCII/) && throws(() => V.loopCode({ logFile: "caf\u00e9.log" }), /printable ASCII/));
ok("!! the tick line writes the clock, both CurrentAngles (-999 when they cannot be read) and every ball as x0= y0= vx0= vy0=, under On Error Resume Next",
    /"rec t=" & SwekF\(Timer\) & " la=" & SwekF\(la\) & " ra=" & SwekF\(ra\) & " n=" & n/.test(pt.text) && /" x" & i & "=" & SwekF\(b\(i\)\.X\)/.test(pt.text) && /la = LeftFlipper\.CurrentAngle\r\n    If Err\.Number <> 0 Then la = -999/.test(pt.text) && /On Error Resume Next\r\n    b = GetBalls/.test(pt.text));
ok("!! numbers are written with a decimal point whatever the locale (SwekF swaps a comma for a point)", /SwekF = Replace\(CStr\(Round\(v, 4\)\), ",", "\."\)/.test(pt.text));
ok("the drain line and the init line are written", /SwekOut "drain t=" & SwekF\(Timer\)/.test(pt.text) && /SwekOut "init t=" & SwekF\(Timer\)/.test(pt.text));
ok("a script with LF line endings is patched with LF", !/\r/.test(V.patchLoopScript(TABLE_SCRIPT.replace(/\r\n/g, "\n"), { logFile: "x.log" }).text));

console.log("\n4. the records and the inputs");
const L = (s) => V.lineRecord(`12:00:00.000 I Script.Print 'SWEKPROBE ${s}'`);
ok("!! a rec line: the clock, both angles and two balls, from VPX's log form", () => { const r = L("rec t=12.5 la=120.5 ra=-70 n=2 x0=850 y0=1800 vx0=0 vy0=0 x1=400 y1=1900 vx1=3 vy1=-2"); return r.kind === "rec" && r.t === 12.5 && r.la === 120.5 && r.ra === -70 && r.balls.length === 2 && r.balls[1].y === 1900 && r.balls[1].vy === -2; });
ok("a ball with a number that is not finite is dropped; n=0 gives no balls; an unread angle stays -999; a drain and an init line; a line not ours is null", () => {
    const a = L("rec t=1 la=-999 ra=-999 n=2 x0=1e999 y0=1 vx0=0 vy0=0 x1=5 y1=6 vx1=0 vy1=0"), b = L("rec t=2 la=0 ra=0 n=0");
    return a.balls.length === 1 && a.balls[0].x === 5 && a.la === -999 && b.balls.length === 0 && L("drain t=7.25").kind === "drain" && L("drain t=7.25").t === 7.25 && L("init t=0").kind === "init" && V.lineRecord("Startup done") === null && L("ball t=1 x=1 y=1 vx=0 vy=0") === null;
});
ok("!! the ball in play is the lowest (largest Y); none for no balls", V.lowestBall([{ y: 10 }, { y: 1900 }, { y: 500 }]).y === 1900 && V.lowestBall([]) === null);
ok("!! the lane is X >= 870", V.inLane({ x: 870 }) && !V.inLane({ x: 869.99 }) && !V.inLane(null));
const rr = (t, X, Y, la = 120.5, ra = -120.5, extra = []) => ({ kind: "rec", t, la, ra, balls: [{ x: X, y: Y, vx: 0, vy: 0 }, ...extra] });
ok("!! the inputs are the sim's formula on the mapped ball: x/10 - 1, y/20 - 1, vx/40, vy/40, the two fractions", () => {
    const ib = new V.InputBuilder(); const o = ib.push(rr(1, 500, 1000, 95.25, -70)).obs, [x, y] = V.toSim(500, 1000);
    return near(o[0], x / 10 - 1, 1e-12) && near(o[1], y / 20 - 1, 1e-12) && o[2] === 0 && o[3] === 0 && near(o[4], 0.5, 1e-12) && o[5] === 1;
});
ok("!! velocity from the positions 30 ms or more apart, in our units a second (a record 10 ms back is not used)", () => {
    const ib = new V.InputBuilder(); ib.push(rr(1.000, 500, 1000)); ib.push(rr(1.020, 505, 1000)); const o = ib.push(rr(1.030, 510, 990)).obs;
    const [x0, y0] = V.toSim(500, 1000), [x1, y1] = V.toSim(510, 990);
    return near(o[2], ((x1 - x0) / 0.030) / 40, 1e-9) && near(o[3], ((y1 - y0) / 0.030) / 40, 1e-9);
});
ok("...velocity 0 until a record 30 ms older exists; a change of ball count restarts the history; no ball gives no inputs", () => {
    const ib = new V.InputBuilder(); ib.push(rr(1.000, 500, 1000)); const a = ib.push(rr(1.029, 530, 1000)).obs;
    const b = ib.push(rr(1.100, 560, 1000, 120.5, -120.5, [{ x: 400, y: 100, vx: 0, vy: 0 }])).obs;
    return a[2] === 0 && b[2] === 0 && ib.push({ kind: "rec", t: 2, la: 0, ra: 0, balls: [] }).obs === null;
});
ok("the ratio of the position speed to VPX's reported speed is recorded only for a moving ball", () => { const ib = new V.InputBuilder(); ib.push(rr(1, 500, 1000)); const r = ib.push({ kind: "rec", t: 1.05, la: 0, ra: 0, balls: [{ x: 505, y: 1000, vx: 1, vy: 0 }] }); const s = ib.push({ kind: "rec", t: 1.1, la: 0, ra: 0, balls: [{ x: 506, y: 1000, vx: 0.1, vy: 0 }] }); return near(r.vpxVelRatio, 100, 1e-6) && s.vpxVelRatio === null; });

console.log("\n5. the coil rule, the players and the order");
ok("!! the coil timeout: held 1.5 s the flipper drops, and lifts again only after a release; the other flipper is its own", () => {
    const c = new V.CoilRule(); const a = c.step([true, true], 0), b = c.step([true, false], 1.49), d = c.step([true, true], 1.5), e = c.step([true, true], 3), f = c.step([false, true], 3.01), g = c.step([true, true], 3.02);
    return a[0] && a[1] && b[0] && !b[1] && !d[0] && d[1] && !e[0] && !e[1] && !f[0] && !f[1] && g[0] && !g[1];
});
ok("!! SCRIPTED is round 1's rule on the mapped ball, NONE never flips, L600 holds where its first two outputs are above 0 and needs its brain", () => {
    const s = { x: 5.5, y: 6, vx: 0, vy: -10 }, o = [0, 0, 0, 0, 0, 0];
    return JSON.stringify(V.playerFn("SCRIPTED")(o, s)) === JSON.stringify(scripted(o, s)) && JSON.stringify(V.playerFn("NONE")(o, s)) === "[false,false]"
        && JSON.stringify(V.playerFn("L600", () => [0.2, -0.1, 0.9])(o, s)) === "[true,false]" && throws(() => V.playerFn("L600"), /needs its brain/) && throws(() => V.playerFn("RANDOM"), /no player/);
});
ok("!! the six orders are the permutations of L600, NONE, SCRIPTED in lexical order; ball i is PERMS[floor(i/3) mod 6][i mod 3]",
    V.PERMS.length === 6 && V.PERMS.map((p) => p.join(",")).join(" ") === "L600,NONE,SCRIPTED L600,SCRIPTED,NONE NONE,L600,SCRIPTED NONE,SCRIPTED,L600 SCRIPTED,L600,NONE SCRIPTED,NONE,L600"
    && [0, 1, 2, 3, 4, 5, 15, 16, 17, 18].map(V.playerOf).join(",") === "L600,NONE,SCRIPTED,L600,SCRIPTED,NONE,SCRIPTED,NONE,L600,L600");
ok("every 18 balls give each player 6", () => { const c = {}; for (let i = 0; i < 36; i++) c[V.playerOf(i)] = (c[V.playerOf(i)] || 0) + 1; return c.L600 === 12 && c.NONE === 12 && c.SCRIPTED === 12; });

console.log("\n6. the ball's book");
const lane = (t, v = 0) => ({ kind: "rec", t, la: 0, ra: 0, balls: [{ x: 901, y: 2000, vx: v, vy: 0 }] });
const out = (t) => ({ kind: "rec", t, la: 0, ra: 0, balls: [{ x: 869, y: 1000, vx: 3, vy: -3 }] });
ok("!! a new ball in the lane is launched once it has been under speed 1 for 1 s of script clock (not before), and not again until 4 s after the LAST press", () => {
    const b = new V.BallBook(); b.onRec(lane(10, 0.5)); b.onRec(lane(10.99, 0.5)); const early = b.wantLaunch(0); b.onRec(lane(11.0, 0.5)); const now = b.wantLaunch(0); b.pressed(0);
    const second = !b.wantLaunch(3999) && b.wantLaunch(4000); b.pressed(4000);
    return !early && now && second && !b.wantLaunch(7999) && b.wantLaunch(8000);
});
ok("...a moving ball in the lane restarts the quiet count; no record in the lane, no launch", () => { const b = new V.BallBook(); b.onRec(lane(10, 0.5)); b.onRec(lane(10.5, 2)); b.onRec(lane(11.2, 0.5)); const a = b.wantLaunch(0); const c = new V.BallBook(); return !a && !c.wantLaunch(0); });
ok("!! the ball is in play from the first record with X under 870; five presses with the ball still in the lane 4 s after the fifth is stuck (the fifth press has its chance)", () => {
    const b = new V.BallBook(); b.onRec(lane(10)); b.onRec(lane(11)); for (let i = 0; i < 5; i++) b.pressed(i * 4000); const early = b.stuck(19999), st = b.stuck(20000), w = b.wantLaunch(99999);
    const four = new V.BallBook(); four.onRec(lane(10)); for (let i = 0; i < 4; i++) four.pressed(i * 4000);
    const c = new V.BallBook(); c.onRec(lane(10)); const s = c.onRec(out(12.5)); return !early && st && !w && !four.stuck(99999) && s.started && c.phase === "play" && c.startT === 12.5 && !c.stuck(99999);
});
ok("!! a drain ends the ball with its script-clock seconds in play; at 60 s the ball goes over and its drain reads the limit, 60 s; a drain from the lane is no ball", () => {
    const b = new V.BallBook(); b.onRec(lane(1)); b.onRec(out(2)); b.onRec(out(30)); const d = b.onDrain(14.25);
    const c = new V.BallBook(); c.onRec(out(2)); const o1 = c.onRec(out(61.99)), o2 = c.onRec(out(62)); const e = c.onDrain(70);
    const f = new V.BallBook(); f.onRec(lane(1));
    return d.end === "drain" && near(d.inPlayS, 12.25, 1e-12) && !o1.overNow && o2.overNow && c.phase === "over" && e.end === "limit" && e.inPlayS === 60 && f.onDrain(5) === null;
});

console.log("\n7. the test");
const brute = (a, b) => { const all = [...a, ...b], r = V.midranks(all), N = all.length, RA = r.slice(0, a.length).reduce((s, v) => s + v, 0); let lo = 0, hi = 0, tot = 0; const go = (i, k, s) => { if (k === a.length) { tot++; if (s <= RA + 1e-9) lo++; if (s >= RA - 1e-9) hi++; return; } if (i === N) return; go(i + 1, k + 1, s + r[i]); go(i + 1, k, s); }; go(0, 0, 0); return Math.min(1, 2 * Math.min(lo, hi) / tot); };
ok("!! the exact two-sided p equals brute force over every split, with ties (three cases)", [[[1, 2, 2, 5, 7, 9], [3, 3, 4, 8, 10, 11, 12]], [[60, 60, 3, 4], [60, 2, 1, 1, 5]], [[1, 2, 3], [4, 5, 6]]].every(([a, b]) => near(V.mannWhitney(a, b).p, brute(a, b), 1e-12)));
ok("midranks give ties their mean rank", JSON.stringify(V.midranks([5, 1, 5, 3])) === "[3.5,1,3.5,2]");
ok("!! above 20 a side, the normal form: 30 against 30 shifted by 5 gives U 587.5 and p 0.0420 (by hand: z = 137.5 / sqrt(4575))", () => { const a = [...Array(30)].map((_, i) => i + 5), b = [...Array(30)].map((_, i) => i), m = V.mannWhitney(a, b); return m.method === "normal" && m.U === 587.5 && near(m.p, 0.04200, 5e-5) && m.direction === "A"; });
ok("...with ties the variance is corrected (a sample of all-equal values gives p 1), and 21 against 20 is normal while 20 against 20 is exact", V.mannWhitney(Array(25).fill(60), Array(25).fill(60)).p === 1 && V.mannWhitney([...Array(21).keys()], [...Array(20).keys()]).method === "normal" && V.mannWhitney([...Array(20).keys()], [...Array(20).keys()]).method === "exact");
ok("an empty side gives no test", V.mannWhitney([], [1]).method === "none");

console.log("\n8. the rows and the words");
const balls = (p, xs) => xs.map((s) => ({ player: p, inPlayS: s, end: "drain" }));
const base = () => ({ startup: { startupDoneMs: 6000, unpauseMs: 7000 }, tickGapsMs: Array(100).fill(10), flips: Array(20).fill({ fracReachedMs: 100 }), launches: Array(20).fill({ left: true, presses: 1 }),
    balls: [...balls("L600", [...Array(20)].map((_, i) => 10 + i)), ...balls("SCRIPTED", [...Array(20)].map((_, i) => 10 + i)), ...balls("NONE", [...Array(20)].map((_, i) => 1 + i * 0.1))], jobSeconds: 3000 });
const st = (rec, id) => V.scoreRows(rec).find((r) => r.id === id);
ok("!! Q0 at its bounds: an unpause at 30 s holds and at 30.001 s misses; one before Startup done misses; a median tick of 25 ms holds and 25.5 misses", () => {
    const a = base(); a.startup.unpauseMs = 30000; const b = base(); b.startup.unpauseMs = 30001; const c = base(); c.startup.unpauseMs = 5000; const d = base(); d.tickGapsMs = [25, 25, 25]; const e = base(); e.tickGapsMs = [25.5, 25.5, 10];
    return st(a, "Q0").status === "HELD" && st(b, "Q0").status === "MISSED" && st(c, "Q0").status === "MISSED" && st(d, "Q0").status === "HELD" && st(e, "Q0").status === "MISSED";
});
ok("!! Q0 missed leaves QM to Q2 NOT READ (never MISSED), and the words say the loop never reached a game", () => { const a = base(); a.startup.unpauseMs = null; const rows = V.scoreRows(a); return ["QM", "QL", "QN", "QS", "Q1", "Q2"].every((id) => rows.find((r) => r.id === id).status === "NOT READ") && V.words(rows) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE"; });
ok("!! QM: 18 of 20 presses within 250 ms holds, 17 misses, a press at 251 ms or never read is not within", () => { const a = base(); a.flips = [...Array(18).fill({ fracReachedMs: 250 }), { fracReachedMs: 251 }, { fracReachedMs: null }]; const b = base(); b.flips = [...Array(17).fill({ fracReachedMs: 10 }), ...Array(3).fill({ fracReachedMs: 300 })]; return st(a, "QM").status === "HELD" && st(b, "QM").status === "MISSED"; });
ok("!! QL: a ball out of the lane at 3 presses counts, at 4 does not, a stuck ball (or one that never left, at any press count) does not; 90 percent is the line", () => { const a = base(); a.launches = [...Array(9).fill({ left: true, presses: 3 }), { left: false, presses: 5 }]; const b = base(); b.launches = [...Array(8).fill({ left: true, presses: 3 }), { left: true, presses: 4 }, { left: true, presses: 1 }, { left: false, presses: 5 }]; const c = base(); c.launches = [...Array(8).fill({ left: true, presses: 1 }), { left: false, presses: 1 }, { left: false, presses: 2 }]; return st(a, "QL").status === "HELD" && st(b, "QL").status === "MISSED" && st(c, "QL").status === "MISSED"; });
ok("!! QN: 20 balls of every player holds; 19 of one misses and leaves QS, Q1 and Q2 NOT READ, and the words say too few", () => { const a = base(); a.balls = a.balls.filter((b, i) => !(b.player === "NONE" && i === a.balls.length - 1)); const rows = V.scoreRows(a); return st(base(), "QN").status === "HELD" && rows.find((r) => r.id === "QN").status === "MISSED" && rows.find((r) => r.id === "Q1").status === "NOT READ" && /^TOO FEW BALLS WERE PLAYED TO ASK/.test(V.words(rows)); });
ok("!! QS holds when SCRIPTED is longer than NONE at p < 0.01 and misses when NONE is the longer one", () => { const a = base(); const b = base(); b.balls = b.balls.map((x) => (x.player === "NONE" ? { ...x, inPlayS: x.inPlayS + 100 } : x)); return st(a, "QS").status === "HELD" && st(b, "QS").status === "MISSED"; });
ok("!! Q1's three words: equal samples CANNOT, L600 clearly longer LONGER, clearly shorter SHORTER, each with its sentence", () => {
    const a = base(), b = base(), c = base(); b.balls = b.balls.map((x) => (x.player === "L600" ? { ...x, inPlayS: x.inPlayS + 50 } : x)); c.balls = c.balls.map((x) => (x.player === "L600" ? { ...x, inPlayS: x.inPlayS - 9.5 } : x));
    return st(a, "Q1").word === "CANNOT" && st(b, "Q1").word === "LONGER" && st(c, "Q1").word === "SHORTER" && V.words(V.scoreRows(b)) === V.Q1_WORDS.LONGER && V.words(V.scoreRows(a)) === V.Q1_WORDS.CANNOT && /CANNOT BE TOLD APART FROM THE SCRIPT$/.test(V.Q1_WORDS.CANNOT);
});
ok("!! Q1 reads at alpha 0.01, two-sided: a difference with p between 0.01 and 0.05 is CANNOT", () => { const a = base(); a.balls = [...balls("L600", [...Array(30)].map((_, i) => i + 5)), ...balls("SCRIPTED", [...Array(30)].map((_, i) => i)), ...balls("NONE", [...Array(30)].map(() => 0.5))]; return st(a, "Q1").word === "CANNOT" && /p 4\.20/.test(st(a, "Q1").read); });
ok("Q2 holds when L600 beats NONE; QT holds at 3600 s and misses above", () => { const a = base(); a.jobSeconds = 3600; const b = base(); b.jobSeconds = 3600.5; return st(a, "Q2").status === "HELD" && st(a, "QT").status === "HELD" && st(b, "QT").status === "MISSED"; });

console.log("\n9. the module is pure");
ok("!! brain/vpxLoop.mjs imports no Node built-in (it starts nothing, opens nothing)", !/from\s+"node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoop.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
