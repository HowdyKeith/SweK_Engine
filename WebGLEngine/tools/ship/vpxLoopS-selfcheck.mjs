#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopS-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round S, the trained brain plays VPX, third try (brain/VPX_LOOP_S_WIP.md,
// registered at 057845fb5 before any code). Run: node tools/ship/vpxLoopS-selfcheck.mjs   (about a second; it starts no program and opens no socket)
// Its Run gate is tools/ship/vpxLoopSRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed, so it is not edited after the code) and its new numbers as brain/vpxLoopS.mjs holds them; our script's drain line with n (Round
// Q's anchors and calls, Round Q's drain sub replaced in the copy and Round Q's own text untouched); the drain's n as parsed (1 or more, else not read); the book with the multiball (a drain with n
// of 2 or more does not end the ball and its clock runs on; n of 1 or n unread ends it; a change in the number of balls empties the speed's history); THE PULSE (5 s under 50 VP units a second,
// outside the lane, in every state; at most one every 5 s; freed read within 2 s, and not read when there is no ball); every row at its minimum and its threshold, SD among them; the words in
// their order; that the module is pure.
//
// SABOTAGES (32, each one edit to brain/vpxLoopS.mjs, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run):
//   V01 pulse after 4 s (5), V02 a pulse every 4 s (2), V03 the pulse held 300 ms (1), V04 freed read within 3 s (3), V05 still under 40 (2), V06 freed above 60 (1), V07 SD minimum 4 (2),
//   V08 SD at 0.6 (2), V09 SD's forecast moved (1), V10 a drain with n=1 read as inside a multiball (4), V11 n=0 kept (1), V12 n=-1 kept (1), V13 the book's speed history kept when the number
//   of balls changes (1), V14 the pulse's speed history kept the same way (1), V15 a pulse in the lane (1), V16 motion not resetting the pulse's count (2), V17 the count not set back at a pulse
//   (0, EQUIVALENT: the next pulse also waits 5 s from the last one, and motion empties the count either way, so for a ball that stays still the two are the same rule written twice), V18 a ball
//   gone after a pulse counted not freed (1), V20 freed read with no window (3), V21 a multiball drain booking the ball (2), V22 Round Q's drain sub left in the copy (3), V23 the drain line
//   without n (1), V24 GetBalls failing written as 1 (1), V25 SD counting pulses not read (1), V26 SD left out of the rows a dead flipper stops (2), V27 the dead-flipper words skipped (1), V28 SN
//   counting still balls (1), V29 SD at exactly half missing (1), V30 a bare node: import (1), V31 S0's tick bound loosened (1), V32 the register's sha moved (1), V33 a multiball drain ending the
//   book (2).
//   V17 is the one survivor and is equivalent, as said. (There is no V19: it was dropped before the sweep, a > against a >= at 50 VP units a second that no fixture of positions can hit.)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as R from "../../brain/vpxLoopR.mjs";
import * as S from "../../brain/vpxLoopS.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ball = (x, y, vx = 0, vy = 0) => ({ x, y, vx, vy });
const rec = (t, bs) => ({ kind: "rec", t, la: 120.5, ra: -120.5, balls: bs });
const LANE = (t) => rec(t, [ball(901, 1882)]);
const AT = (t, x = 500, y = 1000) => rec(t, [ball(x, y, 3, 3)]);
const MOVING = (t) => AT(t, 500, 300 + ((t * 100) % 1500));   // 100 VP units a second, never in the lane
/** Feed f(t) every 10 ms from t0 to t1 to step (a book's onRec, or a rule's step); returns the last result, and all results if asked. */
const run = (step, t0, t1, f) => { let last = null; for (let t = t0; t <= t1 + 1e-9; t = Math.round((t + 0.01) * 1000) / 1000) last = step(f(t)); return last; };
const ticks = (t0, t1) => { const out = []; for (let t = t0; t <= t1 + 1e-9; t = Math.round((t + 0.01) * 1000) / 1000) out.push(t); return out; };

console.log("\n1. the register's text and numbers");
ok("!! the register is the committed text (sha256 as at 057845fb5) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, S.REGISTRATION_S.file), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === S.REGISTRATION_S.sha256 && S.REGISTRATION_S.sha256 === "f7f2c47e5b4a43a614bbec8304e617bca8e916d9c3bac573574c916d8c2d6ab0" && S.REGISTRATION_S.commit === "057845fb5";
});
ok("!! section 1's pulse: under 50 VP units a second for 5 s, both flippers 200 ms, at most one every 5 s; freed means above 50 within 2 s",
    S.PULSE.stillSpeed === 50 && S.PULSE.stillS === 5 && S.PULSE.everyS === 5 && S.PULSE.pressMs === 200 && S.PULSE.freedSpeed === 50 && S.PULSE.freedWithinS === 2);
ok("!! section 2's minimums and forecasts: SF 10 (8 to hold), SL 10, SM 20, SD 5 pulses at half; S0 90, SF 85, SL 80, SM 80, SD 50, SN 50, SS 65, S1 10/45/45, S2 35, ST 85",
    S.MIN_S.SF === 10 && S.MIN_S.SL === 10 && S.MIN_S.SM === 20 && S.MIN_S.SD === 5 && S.SD_SHARE === 0.5 && R.ROWS.rfReached === 8 && S.FORECAST_S.S0 === 90 && S.FORECAST_S.SF === 85 && S.FORECAST_S.SL === 80 && S.FORECAST_S.SM === 80
    && S.FORECAST_S.SD === 50 && S.FORECAST_S.SN === 50 && S.FORECAST_S.SS === 65 && S.FORECAST_S.S1.LONGER === 10 && S.FORECAST_S.S1.CANNOT === 45 && S.FORECAST_S.S1.SHORTER === 45 && S.FORECAST_S.S2 === 35 && S.FORECAST_S.ST === 85
    && S.ROW_IDS_S.join() === "S0,SF,SL,SM,SD,SN,SS,S1,S2,ST");
ok("what Rounds Q and R hold and S does not change: lane 870, limit 60 s, still 50 for 10 s, stalled at 120 s, 20 balls a player, alpha 0.01, 45 minutes, 40 balls a player",
    V.LANE_X_VPX === 870 && V.LIMIT_S === 60 && R.RULES.stillSpeed === 50 && R.RULES.stillS === 10 && R.RULES.stallS === 120 && V.PLAY.minPerPlayer === 20 && V.ALPHA === 0.01 && V.PLAY.maxPlayMs === 2700000 && V.PLAY.perPlayer === 40);

console.log("\n2. our script: the drain line says n");
const TABLE = ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""];
const crlf = S.patchLoopScriptS(TABLE.join("\r\n"), { logFile: "C:\\swek\\loop.log" }), lf = S.patchLoopScriptS(TABLE.join("\n"), { logFile: "/tmp/loop.log" });
ok("!! Round Q's three anchors are hooked as Q hooks them, and the copy's drain sub writes n from GetBalls (the draining ball included: it is called before the table's own DestroyBall)", () => {
    const t = crlf.text;
    return crlf.why === "" && crlf.hooked.init && crlf.hooked.tick && crlf.hooked.drain && t.includes("Sub Drain_Hit()\r\n    SwekDrain\r\n\tDrain.DestroyBall")
        && t.includes("    SwekOut \"drain t=\" & SwekF(Timer) & \" n=\" & SwekBallsAtDrain()") && t.includes("    b = GetBalls\r\n    SwekBallsAtDrain = UBound(b) + 1\r\n    If Err.Number <> 0 Then SwekBallsAtDrain = -1");
});
ok("!! Round Q's drain sub is gone from the copy (exactly one Sub SwekDrain), and the rest of the copy is Round Q's patch byte for byte", () => {
    const q = V.patchLoopScript(TABLE.join("\r\n"), { logFile: "C:\\swek\\loop.log" }).text;
    const qDrain = "Sub SwekDrain()\r\n    SwekOut \"drain t=\" & SwekF(Timer)\r\nEnd Sub";
    return crlf.text.split("Sub SwekDrain()").length === 2 && !crlf.text.includes(qDrain) && crlf.text === q.replace(qDrain, S.DRAIN_S.join("\r\n"));
});
ok("Round Q's own script text still writes the drain line without n (its module was not edited)", V.loopCode({ logFile: "x" }).includes("    SwekOut \"drain t=\" & SwekF(Timer)\r\nEnd Sub") && !V.loopCode({ logFile: "x" }).includes("SwekBallsAtDrain"));
ok("a script with line feeds keeps line feeds, the copy is ASCII, and a script with no drain anchor says so", () => {
    const none = S.patchLoopScriptS(["Sub Table1_Init()", "End Sub"].join("\r\n"), { logFile: "x" });
    return !lf.text.includes("\r") && lf.text.includes("SwekBallsAtDrain()") && !/[^\x00-\x7F]/.test(crlf.text) && /anchor not found/.test(none.why);
});

console.log("\n3. the drain's n as parsed");
ok("!! a drain line's n is kept when it is a whole number of 1 or more; -1 (GetBalls failed), 0, 1.5 or none is null (not read)", () => {
    const d = (s) => S.lineRecordS("SWEKPROBE " + s);
    return d("drain t=4.5 n=2").n === 2 && d("drain t=4.5 n=1").n === 1 && d("drain t=4.5 n=3").n === 3 && d("drain t=4.5 n=-1").n === null && d("drain t=4.5 n=0").n === null && d("drain t=4.5 n=1.5").n === null && d("drain t=4.5").n === null && d("drain t=4.5 n=2").t === 4.5 && d("drain t=4.5 n=2").kind === "drain";
});
ok("a rec line is Round Q's record, unchanged", () => { const l = "SWEKPROBE rec t=1.25 la=120.5 ra=-70 n=2 x0=1 y0=2 vx0=3 vy0=4 x1=5 y1=6 vx1=7 vy1=8"; return JSON.stringify(S.lineRecordS(l)) === JSON.stringify(V.lineRecord(l)); });
ok("!! a drain inside a multiball is n of 2 or more, read", S.multiDrain(2) && S.multiDrain(3) && !S.multiDrain(1) && !S.multiDrain(null) && !S.multiDrain(undefined) && !S.multiDrain(2.5));

console.log("\n4. the book with the multiball");
const playing = () => { const b = new S.BallBookS(); b.onRec(LANE(0)); b.onRec(AT(1)); run((r) => b.onRec(r), 1.01, 6, MOVING); return b; };
ok("!! a drain with n=2 does NOT end the ball: nothing booked, the state stays play, and the clock runs on through it", () => {
    const b = playing(); const d = b.onDrainN(6.005, 2); run((r) => b.onRec(r), 6.01, 11, MOVING); const e = b.onDrainN(11.5, 1);
    return d.multi === true && d.booked === null && b.multiDrains === 1 && e.multi === false && e.booked && e.booked.end === "drain" && near(e.booked.inPlayS, 10, 0.03);
});
ok("!! a drain with n=1, or with n not read, ends the ball as Round R did", () => {
    const a = playing(), b = playing(); const da = a.onDrainN(6.5, 1), db = b.onDrainN(6.5, null);
    return da.booked && da.booked.end === "drain" && near(da.booked.inPlayS, 5, 0.03) && db.booked && db.booked.end === "drain" && a.state === "done" && b.state === "done" && a.multiDrains === 0;
});
ok("a drain with n=2 of a ball already ended (NONE plays it until its drain) books nothing and keeps it over; the n=1 drain after books nothing either", () => {
    const b = new S.BallBookS(); b.onRec(LANE(0)); b.onRec(AT(1)); run((r) => b.onRec(r), 1.01, 11.2, (t) => AT(t, 500, 1214)); const was = b.booked && b.booked.end;
    const m = b.onDrainN(12, 2), st1 = b.state, last = b.onDrainN(13, 1);
    return was === "still" && m.multi && m.booked === null && st1 === "over" && last.booked === null && b.state === "done";
});
ok("!! when the number of balls changes the speed's history is emptied: a still ball joined by a second still ball lower down is not read as moving (still booked 10 s after it stopped)", () => {
    const b = new S.BallBookS(); b.onRec(LANE(0)); b.onRec(AT(1)); run((r) => b.onRec(r), 1.01, 1.5, MOVING);
    run((r) => b.onRec(r), 1.51, 7, (t) => AT(t, 500, 1000));
    const at = run((r) => b.onRec(r), 7.01, 12, (t) => rec(t, [ball(500, 1000), ball(300, 1500)]));
    return b.booked && b.booked.end === "still" && near(b.booked.endT, 11.54, 0.05) && at.state === "over";
}, "with the history kept, the jump of 540 VP units reads as 18,000 a second and restarts the count");

console.log("\n5. the pulse");
const pulsesOf = (f, t0, t1, state = "play") => { const p = new S.PulseRule(); const fired = []; for (const t of ticks(t0, t1)) if (p.step(f(t), state)) fired.push(t); return { p, fired }; };
ok("!! a ball still outside the lane gets a pulse 5 s after it stopped (its first speed read at 30 ms), then one every 5 s while it stays still, each not freed", () => {
    const { p, fired } = pulsesOf((t) => AT(t), 0, 20.1);
    return fired.length === 4 && near(fired[0], 5.03, 0.011) && fired.every((t, i) => i === 0 || near(t - fired[i - 1], 5, 0.011)) && p.pulses[3].freed === null && p.pulses.slice(0, 3).every((q) => q.freed === false && q.x === 500 && q.y === 1000 && q.state === "play");
}, "the last is still pending at the end, so not read; the spacing is 5 s to a tick (the script clock's floats)");
ok("!! not at 4.99 s of stillness; under 50 is still (49 is still); 50 is not (it resets the count)", () => {
    const a = pulsesOf((t) => AT(t), 0, 5.02), slow = pulsesOf((t) => AT(t, 500, 300 + t * 49), 0, 5.1), fast = pulsesOf((t) => AT(t, 500, 300 + t * 50), 0, 12);
    return a.fired.length === 0 && slow.fired.length === 1 && fast.fired.length === 0;
});
ok("!! motion resets the count: still 4 s, moving 0.5 s, still again -> the pulse comes 5 s after it stopped again", () => {
    const f = (t) => (t < 4 ? AT(t, 500, 1000) : t < 4.5 ? AT(t, 500, 1000 + (t - 4) * 200) : AT(t, 500, 1100));
    const { fired } = pulsesOf(f, 0, 10.2);
    return fired.length === 1 && near(fired[0], 9.53, 0.03);
});
ok("!! freed: the ball's speed above 50 within 2 s of the pulse is freed; moving at 40 is not; moving only after 2 s is not", () => {
    const go = (startS, v) => { const pp = new S.PulseRule(); let pt = null; for (const t of ticks(0, 9)) { const y = pt === null || t < pt + startS ? 1000 : 1000 + (t - pt - startS) * v; if (pp.step(AT(t, 500, y), "play") && pt === null) pt = t; } return pp.pulses[0].freed; };
    return go(0.5, 300) === true && go(1.9, 300) === true && go(0.5, 40) === false && go(2.2, 300) === false;
});
ok("!! no pulse while the ball is in the lane, nor with no ball; every state of the ball gets one (over and released alike)", () => {
    const lane = pulsesOf((t) => LANE(t), 0, 12), none = pulsesOf((t) => rec(t, []), 0, 12), over = pulsesOf((t) => AT(t), 0, 6, "over"), rel = pulsesOf((t) => AT(t, 840.88, 1844.46), 0, 6, "released");
    return lane.fired.length === 0 && none.fired.length === 0 && over.fired.length === 1 && over.p.pulses[0].state === "over" && rel.fired.length === 1;
});
ok("!! a ball gone within 2 s of the pulse (drained, no ball on the table) is NOT READ, never counted freed or not", () => {
    const { p } = pulsesOf((t) => (t < 5.5 ? AT(t) : rec(t, [])), 0, 9); return p.pulses.length === 1 && p.pulses[0].freed === null;
});
ok("!! a second ball appearing after a pulse is not read as the first one freed (the speed's history is emptied when the number of balls changes)", () => {
    const { p } = pulsesOf((t) => (t < 6 ? AT(t) : rec(t, [ball(500, 1000), ball(300, 1500)])), 0, 7.2); return p.pulses.length === 1 && p.pulses[0].freed === false;
});
ok("at most one pulse every 5 s, even when the rule's still count is set back", () => { const p = new S.PulseRule(); let k = 0; for (const t of ticks(0, 5.5)) if (p.step(AT(t), "play")) k++; p.stillSince = 0; let k2 = 0; for (const t of ticks(5.51, 9.9)) if (p.step(AT(t), "play")) k2++; return k === 1 && k2 === 0; });

console.log("\n6. the rows and the words");
const base = () => ({ startup: { startupDoneMs: 5000, unpauseMs: 5800 }, tickGapsMs: Array(100).fill(8), stageF: Array(10).fill({ side: "left", maxFrac: 1, reachedMs: 60 }), launches: Array(12).fill({ left: true, presses: 1 }),
    flips: Array(30).fill({ fracReachedMs: 60 }), pulses: Array(6).fill({ freed: true }), balls: [], jobSeconds: 3000, ended: "balls" });
const row = (r, id) => S.scoreRowsS(r).find((x) => x.id === id);
const st = (r, id) => row(r, id).status;
ok("the rows are S0 to ST in the register's order, each with its forecast", () => { const rows = S.scoreRowsS(base()); return rows.map((r) => r.id).join() === S.ROW_IDS_S.join() && rows.every((r) => r.forecast === S.FORECAST_S[r.id]); });
ok("!! S0 missed (no unpause, or a median tick over 25 ms): every row but ST is NOT READ, and the words say the loop never reached a game", () => {
    const a = base(); a.startup.unpauseMs = null; const b = base(); b.tickGapsMs = Array(100).fill(26);
    return [a, b].every((x) => ["SF", "SL", "SM", "SD", "SN", "SS", "S1", "S2"].every((id) => st(x, id) === "NOT READ") && st(x, "S0") === "MISSED" && st(x, "ST") === "HELD" && S.wordsS(S.scoreRowsS(x), x) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE");
});
ok("!! SF: 9 presses NOT READ; 8 of 10 within 250 ms holds; 7 misses", () => { const a = base(); a.stageF = a.stageF.slice(0, 9); const b = base(); b.stageF = [...Array(8).fill({ maxFrac: 1, reachedMs: 250 }), ...Array(2).fill({ maxFrac: 0.5, reachedMs: null })]; const c = base(); c.stageF = [...Array(7).fill({ maxFrac: 1, reachedMs: 60 }), ...Array(3).fill({ maxFrac: 1, reachedMs: 251 })]; return st(a, "SF") === "NOT READ" && st(b, "SF") === "HELD" && st(c, "SF") === "MISSED"; });
ok("!! dead flippers: SL to S2 NOT READ (SD among them) and the words say the flippers did not answer", () => { const a = base(); a.stageF = Array(10).fill({ maxFrac: 0, reachedMs: null }); return ["SL", "SM", "SD", "SN", "SS", "S1", "S2"].every((id) => st(a, id) === "NOT READ") && st(a, "SF") === "MISSED" && S.wordsS(S.scoreRowsS(a), a) === "THE FLIPPERS DID NOT ANSWER THE PLUGIN"; });
ok("!! SL: 9 launches NOT READ; 9 of 10 within 3 presses holds; 8 misses", () => { const a = base(); a.launches = a.launches.slice(0, 9); const b = base(); b.launches = [...Array(9).fill({ left: true, presses: 3 }), { left: true, presses: 4 }]; const c = base(); c.launches = [...Array(8).fill({ left: true, presses: 0 }), { left: true, presses: 4 }, { left: false, presses: 1 }]; return st(a, "SL") === "NOT READ" && st(b, "SL") === "HELD" && st(c, "SL") === "MISSED"; });
ok("!! SM: 19 presses NOT READ; 18 of 20 holds; 17 misses", () => { const a = base(); a.flips = a.flips.slice(0, 19); const b = base(); b.flips = [...Array(18).fill({ fracReachedMs: 250 }), ...Array(2).fill({ fracReachedMs: null })]; const c = base(); c.flips = [...Array(17).fill({ fracReachedMs: 60 }), ...Array(3).fill({ fracReachedMs: null })]; return st(a, "SM") === "NOT READ" && st(b, "SM") === "HELD" && st(c, "SM") === "MISSED"; });
ok("!! SD: 4 read pulses (and 3 not read) is NOT READ; 3 of 6 freed holds (half); 2 of 5 misses; pulses not read are not counted either way", () => {
    const P = (t, f, u = 0) => [...Array(t).fill({ freed: true }), ...Array(f).fill({ freed: false }), ...Array(u).fill({ freed: null })];
    const a = base(); a.pulses = P(4, 0, 3); const b = base(); b.pulses = P(3, 3); const c = base(); c.pulses = P(2, 3, 9); const d = base(); d.pulses = P(5, 0, 50);
    return st(a, "SD") === "NOT READ" && st(b, "SD") === "HELD" && st(c, "SD") === "MISSED" && st(d, "SD") === "HELD" && /5 of 5 pulses read.*50 not read/.test(row(d, "SD").read);
});
const balls = (p, xs, end = "drain") => xs.map((s) => ({ player: p, inPlayS: s, end }));
ok("!! SN counts only drain and limit: 20 a player holds; 19 drains and 1 still misses, and the words name the count and how the job ended", () => {
    const a = base(); a.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [60], "limit"), ...balls("NONE", Array(20).fill(5))];
    const b = base(); b.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [9], "still"), ...balls("NONE", Array(20).fill(5))]; b.ended = "stalled";
    return st(a, "SN") === "HELD" && st(b, "SN") === "MISSED" && ["SS", "S1", "S2"].every((id) => st(b, id) === "NOT READ") && S.wordsS(S.scoreRowsS(b), b) === "TOO FEW BALLS WERE PLAYED TO ASK (L600 20, NONE 20, SCRIPTED 19; ended: stalled)";
});
ok("!! SD does not stand in the way of the question: SD NOT READ with SN held still reads S1", () => { const a = base(); a.pulses = []; const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i); a.balls = [...balls("L600", hi), ...balls("SCRIPTED", lo), ...balls("NONE", lo)]; return st(a, "SD") === "NOT READ" && st(a, "S1") === "LONGER"; });
ok("!! S1's three words, SS and S2, on Round Q's test at alpha 0.01", () => {
    const mk = (l, s, nn) => { const a = base(); a.balls = [...balls("L600", l), ...balls("SCRIPTED", s), ...balls("NONE", nn)]; return a; };
    const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
    const longer = mk(hi, lo, lo), same = mk(hi, hi.slice().reverse(), lo), shorter = mk(lo, hi, lo);
    const w = (a) => S.wordsS(S.scoreRowsS(a), a);
    return w(longer) === V.Q1_WORDS.LONGER && w(same) === V.Q1_WORDS.CANNOT && w(shorter) === V.Q1_WORDS.SHORTER && st(same, "SS") === "HELD" && st(longer, "SS") === "MISSED" && st(longer, "S2") === "HELD" && st(shorter, "S2") === "MISSED";
});
ok("ST holds at 3600 s and misses above", () => { const a = base(); a.jobSeconds = 3600; const b = base(); b.jobSeconds = 3600.01; return st(a, "ST") === "HELD" && st(b, "ST") === "MISSED"; });

console.log("\n7. the module is pure");
ok("!! brain/vpxLoopS.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopS.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
