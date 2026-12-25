#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopT-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round T, the trained brain plays VPX, fourth try (brain/VPX_LOOP_T_WIP.md,
// registered at c9d1c17d5 before any code). Run: node tools/ship/vpxLoopT-selfcheck.mjs   (about a second; it starts no program and opens no socket)
// Its Run gate is tools/ship/vpxLoopTRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed) and its new numbers as brain/vpxLoopT.mjs holds them; our script (Round S's copy, the kick check called right after SwekTick,
// the check looking for the ask file once a second, deleting it, calling the table's OWN Gate_Hit and writing the kick line with ok=0 on an error); the kick line as parsed; THE KICK RULE (every
// ball outside the lane, each under 50 for 20 s, one within 30 VP units of Kicker1; at most one ask every 20 s; motion and a change in the number of balls start the count again; freed read within
// 2 s, not read when there is no ball); the trace with every ball; every row at its minimum and its threshold, TD without the kicker's pulses and TK; the words in their order; purity.
//
// SABOTAGES (33, each one edit to brain/vpxLoopT.mjs, the gate run, the file restored and its md5 checked; red counts in brackets; logged AFTER they were run):
//   X01 the ask after 19 s (5), X02 near the kicker at 40 (3), X03 an ask every 19 s (2), X04 freed read within 3 s (2), X05 still under 60 (2), X06 the ask looked for every 2 s (2), X07 the
//   kicker 1 VP unit off (4), X08 TK minimum 2 (2), X09 TK at 0.6 (2), X10 TN's forecast moved (1), X11 our own kick in place of the table's Gate_Hit (1), X12 the ask file never deleted (1),
//   X13 ok=0 never written (1), X14 the kick check never called (1), X15 any ok number kept (1), X16 the count not started again when the number of balls changes (1), X17 an ask with a ball in the
//   lane (1), X18 one still ball enough (2), X19 an ask with no ball at the kicker (1), X20 no 20 s between asks (1), X21 the count not set back at an ask (0, EQUIVALENT: the next ask also waits 20 s
//   from the last, and motion empties the count either way -- Round S's V17 again), X22 freed at any speed above 0 (1, after the mend below), X23 a ball gone after a kick counted not freed (1),
//   X24 an ask keeping only the lowest ball (1), X25 the trace without every ball (1), X26 TD counting the kicker's pulses (1), X27 TK counting kicks not read (1), X28 TK left out of the rows a
//   dead flipper stops (2), X29 TK at exactly half missing (1), X30 a bare node: import (1), X31 the register's sha moved (1), X32 30 VP units not near (2), X33 an ask before every ball's speed is
//   read (2).
//   FOUND ON THE SWEEP, said plainly: X22 went 0 red -- no fixture had a ball moving after a kick slower than 50 (a ball at 40 VP units a second is now one, 1 red). X21 is the one survivor and is
//   equivalent, as said.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as R from "../../brain/vpxLoopR.mjs";
import * as S from "../../brain/vpxLoopS.mjs";
import * as T from "../../brain/vpxLoopT.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const near = (a, b, tol) => Math.abs(a - b) <= tol;
const ball = (x, y) => ({ x, y, vx: 0, vy: 0 });
const rec = (t, bs) => ({ kind: "rec", t, la: 120.5, ra: -120.5, balls: bs });
const K = (t) => rec(t, [ball(448.67, 959.02)]);
const ticks = (t0, t1) => { const out = []; for (let t = t0; t <= t1 + 1e-9; t = Math.round((t + 0.01) * 1000) / 1000) out.push(t); return out; };
const asksOf = (f, t0, t1) => { const k = new T.KickRule(); const fired = []; for (const t of ticks(t0, t1)) if (k.step(f(t))) fired.push(t); return { k, fired }; };

console.log("\n1. the register's text and numbers");
ok("!! the register is the committed text (sha256 as at c9d1c17d5) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, T.REGISTRATION_T.file), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === T.REGISTRATION_T.sha256 && T.REGISTRATION_T.sha256 === "917cb772c63a438cd63bda8ac99813bebfc91b7e2103bf91ed44115b56bb94f6" && T.REGISTRATION_T.commit === "c9d1c17d5";
});
ok("!! section 1's kick: every ball under 50 for 20 s, one within 30 VP units of Kicker1 at (448.67, 959.02), at most one every 20 s, the ask looked for once a second; freed means above 50 within 2 s",
    T.KICK.stillSpeed === 50 && T.KICK.stillS === 20 && T.KICK.nearKicker === 30 && T.KICK.everyS === 20 && T.KICK.freedSpeed === 50 && T.KICK.freedWithinS === 2 && T.KICK.checkEveryS === 1 && T.KICKER.x === 448.67 && T.KICKER.y === 959.02);
ok("!! section 2's minimums and forecasts: TF 10, TL 10, TM 20, TD 5 away from the kicker, TK 3 kicks, both at half; T0 90, TF 90, TL 90, TM 85, TD 55, TK 70, TN 60, TS 55, T1 10/60/30, T2 40, TT 85",
    T.MIN_T.TF === 10 && T.MIN_T.TL === 10 && T.MIN_T.TM === 20 && T.MIN_T.TD === 5 && T.MIN_T.TK === 3 && T.SHARE_T.TD === 0.5 && T.SHARE_T.TK === 0.5 && T.FORECAST_T.T0 === 90 && T.FORECAST_T.TF === 90 && T.FORECAST_T.TL === 90 && T.FORECAST_T.TM === 85
    && T.FORECAST_T.TD === 55 && T.FORECAST_T.TK === 70 && T.FORECAST_T.TN === 60 && T.FORECAST_T.TS === 55 && T.FORECAST_T.T1.LONGER === 10 && T.FORECAST_T.T1.CANNOT === 60 && T.FORECAST_T.T1.SHORTER === 30 && T.FORECAST_T.T2 === 40 && T.FORECAST_T.TT === 85
    && T.ROW_IDS_T.join() === "T0,TF,TL,TM,TD,TK,TN,TS,T1,T2,TT");
ok("what Rounds Q, R and S hold and T does not change: the pulse (5 s, 200 ms, every 5 s), still 50 for 10 s, stalled at 120 s, lane 870, 20 balls a player, alpha 0.01, 45 minutes",
    S.PULSE.stillS === 5 && S.PULSE.pressMs === 200 && S.PULSE.everyS === 5 && R.RULES.stillSpeed === 50 && R.RULES.stillS === 10 && R.RULES.stallS === 120 && V.LANE_X_VPX === 870 && V.PLAY.minPerPlayer === 20 && V.ALPHA === 0.01 && V.PLAY.maxPlayMs === 2700000);
ok("near the kicker is within 30 VP units of its centre (30 is near, 30.01 is not)", T.nearKicker(448.67 + 30, 959.02) && !T.nearKicker(448.67 + 30.01, 959.02) && T.nearKicker(449, 959));

console.log("\n2. our script: the kick check");
const TABLE = ["Option Explicit", "Sub Table1_Init()", "\tBallRelease.CreateBall", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", "Sub Gate_Hit", "\tKicker1.Kick 190, 10", "End Sub", ""];
const opts = { logFile: "C:\\swek\\loop.log", askFile: "C:\\swek\\loop.log.kick" };
const pt = T.patchLoopScriptT(TABLE.join("\r\n"), opts), ps = S.patchLoopScriptS(TABLE.join("\r\n"), { logFile: opts.logFile });
ok("!! the kick check is called right after our SwekTick call, once, and the rest of the copy is Round S's byte for byte with the kick code appended", () => {
    const t = pt.text;
    return pt.why === "" && t.includes("Sub RollingTimer_Timer()\r\n    SwekTick\r\n    SwekKickCheck\r\nEnd Sub") && t.split("    SwekKickCheck\r\n").length === 2
        && t === ps.text.replace("\r\n    SwekTick\r\n", "\r\n    SwekTick\r\n    SwekKickCheck\r\n") + (ps.text.endsWith("\r\n") ? "" : "\r\n") + T.kickCode({ askFile: opts.askFile });
});
ok("!! the check looks for the ask file once a second of script clock, deletes it, calls the table's OWN Gate_Hit (not a kick of ours) and writes kick t= ok= (0 when the call raised an error)", () => {
    const c = T.kickCode({ askFile: opts.askFile });
    return c.includes("    SwekNextAsk = Timer + 1") && c.includes("If Timer < SwekNextAsk And SwekNextAsk - Timer < 2 Then Exit Sub") && c.includes("If Not SwekFso.FileExists(\"C:\\swek\\loop.log.kick\") Then")
        && c.includes("    SwekFso.DeleteFile \"C:\\swek\\loop.log.kick\"") && c.includes("    ok = 1\r\n    Gate_Hit\r\n    If Err.Number <> 0 Then ok = 0") && c.includes("SwekOut \"kick t=\" & SwekF(Timer) & \" ok=\" & ok") && !/Kicker1\.Kick/.test(c)
        && c.indexOf("DeleteFile") < c.indexOf("    Gate_Hit\r\n");
});
ok("the table's own text is not edited (its Gate_Hit is still there as it was), the copy is ASCII, line feeds stay line feeds, a quote in the ask path is doubled, a path with a line break is refused, and a script with no anchors says so", () => {
    const lf = T.patchLoopScriptT(TABLE.join("\n"), opts), none = T.patchLoopScriptT("Sub X()\r\nEnd Sub", opts);
    let threw = false; try { T.kickCode({ askFile: "a\nb" }); } catch (e) { threw = true; }
    return pt.text.includes("Sub Gate_Hit\r\n\tKicker1.Kick 190, 10\r\nEnd Sub") && !/[^\x00-\x7F]/.test(pt.text) && !lf.text.includes("\r") && lf.text.includes("SwekKickCheck") && T.kickCode({ askFile: "C:\\a\"b" }).includes("C:\\a\"\"b") && threw && /anchor not found/.test(none.why);
});

console.log("\n3. the kick line as parsed");
ok("!! a kick line is { kind: kick, t, ok } with ok 1 or 0, anything else not read; drain and rec lines are Round S's", () => {
    const k = (s) => T.lineRecordT("SWEKPROBE " + s); const l = "SWEKPROBE rec t=1.25 la=120.5 ra=-70 n=1 x0=1 y0=2 vx0=3 vy0=4";
    return k("kick t=3.5 ok=1").kind === "kick" && k("kick t=3.5 ok=1").ok === 1 && k("kick t=3.5 ok=0").ok === 0 && k("kick t=3.5 ok=2").ok === null && k("kick t=3.5").ok === null && k("kick t=3.5 ok=1").t === 3.5 && k("kick ok=1") === null
        && k("drain t=2 n=2").n === 2 && JSON.stringify(T.lineRecordT(l)) === JSON.stringify(S.lineRecordS(l));
});

console.log("\n4. the kick rule");
ok("!! one ball held at the kicker: the ask comes 20 s after it stopped (its first speed read at 30 ms), not at 19.99 s, then every 20 s, each with every ball's position", () => {
    const { k, fired } = asksOf(K, 0, 60.1), early = asksOf(K, 0, 20.02);
    return fired.length === 3 && near(fired[0], 20.03, 0.011) && fired.every((t, i) => i === 0 || near(t - fired[i - 1], 20, 0.011)) && early.fired.length === 0 && JSON.stringify(k.asks[0].balls) === "[[449,959]]";
}, "the spacing is 20 s to a tick (the script clock's floats)");
ok("!! no ask for still balls none of which is at the kicker (30.01 VP units off); one within 30 is enough", () => {
    const far = asksOf((t) => rec(t, [ball(448.67 + 30.01, 959.02), ball(300, 1500)]), 0, 25), close = asksOf((t) => rec(t, [ball(448.67 + 29, 959.02), ball(300, 1500)]), 0, 25);
    return far.fired.length === 0 && close.fired.length === 1 && JSON.stringify(close.k.asks[0].balls) === "[[478,959],[300,1500]]";
});
ok("!! EVERY ball must be still: a ball at the kicker and another moving at 100 VP units a second -> no ask; a ball in the lane -> no ask", () => {
    const moving = asksOf((t) => rec(t, [ball(448.67, 959.02), ball(300, 300 + ((t * 100) % 1500))]), 0, 30), lane = asksOf((t) => rec(t, [ball(448.67, 959.02), ball(901, 1900)]), 0, 30);
    return moving.fired.length === 0 && lane.fired.length === 0;
});
ok("!! motion starts the count again: still 15 s, moving 0.5 s, still -> the ask 20 s after it stopped again; a ball at 49 is still, at 50 it is not", () => {
    const f = (t) => (t < 15 ? K(t) : t < 15.5 ? rec(t, [ball(448.67, 959.02 + (t - 15) * 60)]) : rec(t, [ball(448.67, 989.02)]));
    const a = asksOf(f, 0, 36), v49 = asksOf((t) => rec(t, [ball(448.67, 959.02), ball(200, 100 + t * 49)]), 0, 21), v50 = asksOf((t) => rec(t, [ball(448.67, 959.02), ball(200, 100 + t * 50)]), 0, 21);
    return a.fired.length === 1 && near(a.fired[0], 35.53, 0.03) && v49.fired.length === 1 && v50.fired.length === 0;
});
ok("!! a change in the number of balls starts the count again (a second still ball appears at 10 s -> the ask at 30 s, not 20 s)", () => { const { fired } = asksOf((t) => (t < 10 ? K(t) : rec(t, [ball(448.67, 959.02), ball(200, 400)])), 0, 31); return fired.length === 1 && near(fired[0], 30.03, 0.02); });
ok("at most one ask every 20 s, even when the rule's still count is set back", () => { const k = new T.KickRule(); let a = 0; for (const t of ticks(0, 21)) if (k.step(K(t))) a++; k.stillSince = 0; let b = 0; for (const t of ticks(21.01, 39.9)) if (k.step(K(t))) b++; return a === 1 && b === 0; });
ok("!! freed: some ball above 50 within 2 s of the kick line is freed; none moving is not; moving at 40 is not; moving only after 2.2 s is not; no ball on the table is NOT READ", () => {
    const go = (f) => { const k = new T.KickRule(); for (const t of ticks(0, 1)) k.step(K(t)); const kk = k.onKick(1.005, 1); for (const t of ticks(1.01, 5)) k.step(f(t)); return kk.freed; };
    return go((t) => rec(t, [ball(448.67, 959.02 + (t - 1) * 300)])) === true && go(K) === false && go((t) => rec(t, [ball(448.67, 959.02 + (t - 1) * 40)])) === false && go((t) => rec(t, [ball(448.67, 959.02 + Math.max(0, t - 3.2) * 300)])) === false && go((t) => rec(t, [])) === null;
});
ok("a kick line is kept with its ok, and a second kick before the first is read leaves the first NOT READ", () => { const k = new T.KickRule(); for (const t of ticks(0, 1)) k.step(K(t)); const a = k.onKick(1, 0), b = k.onKick(1.5, 1); return a.ok === 0 && a.freed === null && b.ok === 1 && k.kicks.length === 2 && k.pending === b; });

console.log("\n5. the trace with every ball");
ok("the trace keeps one point a second, [t, X, Y, n, state, every ball], X and Y the lowest ball, whole VP units", () => { const tr = new T.TraceT(); for (let k = 0; k <= 200; k++) tr.push(rec(k / 100, [ball(448.6, 959.4), ball(300.5, 1500.2)]), "over"); const p = tr.points[0]; return tr.points.length === 3 && p[1] === 301 && p[2] === 1500 && p[3] === 2 && p[4] === "over" && JSON.stringify(p[5]) === "[[449,959],[301,1500]]"; });

console.log("\n6. the rows and the words");
const base = () => ({ startup: { startupDoneMs: 5000, unpauseMs: 5800 }, tickGapsMs: Array(100).fill(8), stageF: Array(10).fill({ side: "left", maxFrac: 1, reachedMs: 60 }), launches: Array(12).fill({ left: true, presses: 1 }),
    flips: Array(30).fill({ fracReachedMs: 60 }), pulses: Array(6).fill({ x: 585, y: 1753, freed: true }), asks: [{}, {}, {}], kicks: Array(3).fill({ freed: true }), balls: [], jobSeconds: 3000, ended: "balls" });
const row = (r, id) => T.scoreRowsT(r).find((x) => x.id === id);
const st = (r, id) => row(r, id).status;
const AWAY = (freed) => ({ x: 585, y: 1753, freed }), AT = (freed) => ({ x: 449, y: 959, freed });
ok("the rows are T0 to TT in the register's order, each with its forecast", () => { const rows = T.scoreRowsT(base()); return rows.map((r) => r.id).join() === T.ROW_IDS_T.join() && rows.every((r) => r.forecast === T.FORECAST_T[r.id]); });
ok("!! T0 missed: every row but TT is NOT READ, and the words say the loop never reached a game", () => { const a = base(); a.startup.unpauseMs = null; return ["TF", "TL", "TM", "TD", "TK", "TN", "TS", "T1", "T2"].every((id) => st(a, id) === "NOT READ") && st(a, "TT") === "HELD" && T.wordsT(T.scoreRowsT(a), a) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE"; });
ok("!! dead flippers: TL to T2 NOT READ (TD and TK among them) and the words say the flippers did not answer", () => { const a = base(); a.stageF = Array(10).fill({ maxFrac: 0, reachedMs: null }); return ["TL", "TM", "TD", "TK", "TN", "TS", "T1", "T2"].every((id) => st(a, id) === "NOT READ") && st(a, "TF") === "MISSED" && T.wordsT(T.scoreRowsT(a), a) === "THE FLIPPERS DID NOT ANSWER THE PLUGIN"; });
ok("TF, TL and TM at their minimums and thresholds (9 / 10 / 19 presses or launches NOT READ; 8 of 10, 9 of 10, 18 of 20 hold)", () => {
    const a = base(); a.stageF = a.stageF.slice(0, 9); const b = base(); b.launches = b.launches.slice(0, 9); const c = base(); c.flips = c.flips.slice(0, 19);
    const d = base(); d.stageF = [...Array(8).fill({ maxFrac: 1, reachedMs: 250 }), ...Array(2).fill({ maxFrac: 1, reachedMs: 251 })]; const e = base(); e.launches = [...Array(9).fill({ left: true, presses: 3 }), { left: true, presses: 4 }]; const f = base(); f.flips = [...Array(18).fill({ fracReachedMs: 250 }), ...Array(2).fill({ fracReachedMs: null })];
    const g = base(); g.flips = [...Array(17).fill({ fracReachedMs: 60 }), ...Array(3).fill({ fracReachedMs: null })];
    return st(a, "TF") === "NOT READ" && st(b, "TL") === "NOT READ" && st(c, "TM") === "NOT READ" && st(d, "TF") === "HELD" && st(e, "TL") === "HELD" && st(f, "TM") === "HELD" && st(g, "TM") === "MISSED";
});
ok("!! TD counts only pulses AWAY from the kicker: 20 not freed at the kicker and 5 freed away holds; 4 away is NOT READ; 2 of 5 away misses; pulses not read are not counted", () => {
    const a = base(); a.pulses = [...Array(20).fill(AT(false)), ...Array(5).fill(AWAY(true))]; const b = base(); b.pulses = [...Array(20).fill(AT(true)), ...Array(4).fill(AWAY(true)), AWAY(null)];
    const c = base(); c.pulses = [...Array(2).fill(AWAY(true)), ...Array(3).fill(AWAY(false))]; const d = base(); d.pulses = [...Array(3).fill(AWAY(true)), ...Array(3).fill(AWAY(false))];
    return st(a, "TD") === "HELD" && st(b, "TD") === "NOT READ" && st(c, "TD") === "MISSED" && st(d, "TD") === "HELD" && /5 of 5 pulses read away from the kicker.*20 at the kicker/.test(row(a, "TD").read);
});
ok("!! TK: 2 kicks read (and 5 not read) is NOT READ; 2 of 4 freed holds (half); 1 of 3 misses", () => {
    const K3 = (t, f, u = 0) => [...Array(t).fill({ freed: true }), ...Array(f).fill({ freed: false }), ...Array(u).fill({ freed: null })];
    const a = base(); a.kicks = K3(2, 0, 5); const b = base(); b.kicks = K3(2, 2); const c = base(); c.kicks = K3(1, 2);
    return st(a, "TK") === "NOT READ" && st(b, "TK") === "HELD" && st(c, "TK") === "MISSED";
});
const balls = (p, xs, end = "drain") => xs.map((s) => ({ player: p, inPlayS: s, end }));
ok("!! TN counts only drain and limit, and the words name the count and how the job ended", () => {
    const a = base(); a.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [60], "limit"), ...balls("NONE", Array(20).fill(5))];
    const b = base(); b.balls = [...balls("L600", Array(20).fill(5)), ...balls("SCRIPTED", Array(19).fill(5)), ...balls("SCRIPTED", [9], "still"), ...balls("NONE", Array(20).fill(5))]; b.ended = "stalled";
    return st(a, "TN") === "HELD" && st(b, "TN") === "MISSED" && ["TS", "T1", "T2"].every((id) => st(b, id) === "NOT READ") && T.wordsT(T.scoreRowsT(b), b) === "TOO FEW BALLS WERE PLAYED TO ASK (L600 20, NONE 20, SCRIPTED 19; ended: stalled)";
});
ok("!! T1's three words, TS and T2, on Round Q's test at alpha 0.01; TD and TK NOT READ do not stand in the way", () => {
    const mk = (l, s, nn) => { const a = base(); a.pulses = []; a.kicks = []; a.balls = [...balls("L600", l), ...balls("SCRIPTED", s), ...balls("NONE", nn)]; return a; };
    const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
    const longer = mk(hi, lo, lo), same = mk(hi, hi.slice().reverse(), lo), shorter = mk(lo, hi, lo), w = (a) => T.wordsT(T.scoreRowsT(a), a);
    return w(longer) === V.Q1_WORDS.LONGER && w(same) === V.Q1_WORDS.CANNOT && w(shorter) === V.Q1_WORDS.SHORTER && st(same, "TS") === "HELD" && st(longer, "TS") === "MISSED" && st(longer, "T2") === "HELD" && st(shorter, "T2") === "MISSED" && st(longer, "TD") === "NOT READ" && st(longer, "TK") === "NOT READ";
});
ok("TT holds at 3600 s and misses above", () => { const a = base(); a.jobSeconds = 3600; const b = base(); b.jobSeconds = 3600.01; return st(a, "TT") === "HELD" && st(b, "TT") === "MISSED"; });

console.log("\n7. the module is pure");
ok("!! brain/vpxLoopT.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopT.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
