#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopW-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round W (brain/VPX_LOOP_W_WIP.md, registered at da004bbd6 before any code).
// Run: node tools/ship/vpxLoopW-selfcheck.mjs   (a few seconds: it plays VX's reference, 120 balls, in our simulator; it starts no program and opens no socket).
// Its Run gate is tools/ship/vpxLoopWRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha as committed) and its numbers as brain/vpxLoopW.mjs holds them; OUR SCRIPT'S TEXT (one number at a time, FileExists alone, no date, no delete, ask 0
// not a kick, no failure silent); the lines it writes as records; WHEN TO ASK (3 s, 5 s, every ball still, one at the kicker, none in the lane) and what frees; WK's matching by number; THE DEAD SPOTS
// (nothing at the kicker, the escape first at the left base, and everywhere else Round V's rule attempt for attempt on random plays); gravity from moving windows (Round U's at path 0, a still ball
// left out); the seconds still; the window helper's text (one process, no double quote, not activated); the rescues; every row at its minimum and its band's edges; the words in their order; purity.
//
// WHAT IT DOES NOT SHOW: that VPX's script host hears an ask. The script's kick check was run once, by hand, under Wine 9.0's VBScript and scripting runtime in this box (2026-12-22): it answered asks 0,
// 1 and 2 once each with their files left in place, called Gate_Hit twice, and wrote ok=0 err=438 when Gate_Hit raised that error. Round U's check, which was silent on VPX in Round V, answered there too,
// so that engine does not reproduce VPX's silence and Round V's cause stays unknown. The helper's C# was compiled here (mcs, C# 5) and never run here.
//
// SABOTAGES (52, each one edit to brain/vpxLoopW.mjs in its own worktree, the gate run whole; red counts in brackets; logged AFTER they were run):
//   the script: P02 FileExists in an If (2), P03 its error not kept (1), P04 the number never goes on (1), P05 ask 0 kicks (1), P06 a failed Gate_Hit says ok=1 (1), P07 kickerr without its number (1),
//   P08 a kick line without n accepted (1), P50 a look every tick (1). When to ask: P01 4 s still (3), P09 anywhere on the table (1), P10 with a ball in the lane (1), P11 with another ball moving (1),
//   P12 every 4 s (1), P13 a change of balls does not start the 3 s again (1), P14 numbered from 0 (1), P15 freed read for 1 s (1), P16 an unread kick called not freed (1). WK: P17 ok=0 counts (2),
//   P18 stray kicks ignored (2), P19 an ask not yet due is a miss (2), P20 late counts (2), P21 a kick before its ask counts (1), P22 twice counts (1), P40 a stray kick with no ask not read (1). The dead
//   spots: P23 attempts at the kicker (1), P24 no escape first at the left base (2), P25 freed during the escape (2), P26 an escape read from its start (2), P27 an unread attempt as failed (1), P28 an
//   escape far from the last attempt (1), P52 every escape on the left (2). The measures: P30 net distance for path (1), P31 path 0.45 (2), P32 still under 55 (1), P33 a ball in the lane counted still (1,
//   after the mend below), P34 an unread rescue counted freed (1). The window: P35 every process's windows (1), P36 activating (1), P37 no window at all is put behind (1). The rows: P38 the channel at 15 s
//   (1), P39 rows read after a deaf channel (1), P41 every escape in WE (1), P42 half not enough (1), P43 a pause before counts (2), P44 pauses ignored (1), P45 no 60 s minimum (1), P46 30 ms (1), P47 no
//   deaf words (1), P48 the test turned round (3), P49 still counted (1), P51 gravity from 31.99 (2).
//   FOUND, said plainly: P33 was 0 red at first: no check had a ball back in the lane with its player still set; one was added and the sabotage run again. P29 (no 5 s between attempts) is 0 red and
//   EQUIVALENT: an attempt starts the 5 s of stillness again, so no attempt can come sooner whatever that line says.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as U from "../../brain/vpxLoopU.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as W from "../../brain/vpxLoopW.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const J = JSON.stringify;
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const near = (a, b, tol) => Number.isFinite(a) && Math.abs(a - b) <= tol;

console.log("1. the register and its numbers");
ok("!! the register is the committed text (sha256 as at da004bbd6, up to its section 6) -- not edited after the code", () => {
    const t = fs.readFileSync(path.join(ENG, "brain", "VPX_LOOP_W_WIP.md"), "utf8"), cut = t.indexOf("\n## 6.");
    return createHash("sha256").update(cut < 0 ? t : t.slice(0, cut + 1)).digest("hex") === "ac84a33e70b75e9d741352a3bbf4750cc2ea9e2e00569adfc84055bacd00b060" && W.REGISTRATION_W.sha256 === "ac84a33e70b75e9d741352a3bbf4750cc2ea9e2e00569adfc84055bacd00b060" && W.REGISTRATION_W.commit === "da004bbd6";
});
ok("!! the forecasts, minimums and rows are the register's table", () => J(W.FORECAST_W) === J({ W0: 90, WC: 85, WK: 80, WF: 75, WE: 60, WB: 75, WG: 75, WP: 45, WH: 35, WN: 60, W1: { LONGER: 5, CANNOT: 35, SHORTER: 60 }, W2: 45, WT: 85 })
    && J(W.MIN_W) === J({ WK: 1, WF: 3, WE: 3, WG: 50, WP: 1000, WH: 30 }) && J(W.ROW_IDS_W) === J(Object.keys(W.FORECAST_W)));
ok("!! the forecasts are also the numbers the register's own table prints", () => {
    const t = fs.readFileSync(path.join(ENG, "brain", "VPX_LOOP_W_WIP.md"), "utf8");
    return W.ROW_IDS_W.every((id) => { const l = t.split("\n").find((x) => x.startsWith(`| ${id} |`)), f = W.FORECAST_W[id]; return l && l.endsWith(typeof f === "object" ? `| LONGER ${f.LONGER}, CANNOT ${f.CANNOT}, SHORTER ${f.SHORTER} |` : `| ${f} |`); });
});
ok("!! the kick's and the bands' numbers: 3 s still, within 30, every 5 s, answered within 3 s, a look a second, 10 s for the channel; path 0.5; behind 5 s later, 60 s, 25 ms", () =>
    J(W.KICK_W) === J({ stillSpeed: 50, stillS: 3, nearKicker: 30, everyS: 5, answerWithinS: 3, freedSpeed: 50, freedWithinS: 2, checkEveryS: 1, channelMs: 10000 }) && J(W.LEFT_BASE) === J({ x: 289, y: 1753, near: 30 }) && W.MOVING_PATH === 0.5
    && J(W.BEHIND) === J({ againMs: 5000, minPlayS: 60, medianGapMs: 25 }) && J(W.BANDS_W) === J({ g: [32, 40], ratio: [0.67, 1.5], inside: 0.95, freedShare: 0.5 }));
ok("!! X is Round V's pinned brain, the players Round V's", () => W.X_BRAIN === VV.X_BRAIN && W.X_BRAIN.seed === 7 && W.X_BRAIN.weightsHash.startsWith("6582e02ae8c0") && W.PLAYERS_W === VV.PLAYERS_V);

console.log("\n2. our script");
const TABLE = ["Option Explicit", "Sub Table1_Init()", "End Sub", "Sub Drain_Hit()", "\tDrain.DestroyBall", "End Sub", "Sub RollingTimer_Timer()", "End Sub", ""].join("\r\n");
const P = W.patchLoopScriptW(TABLE, { logFile: "C:\\t\\a.log", askBase: "C:\\t\\a.log.kick" }), CODE = W.kickCodeW({ askBase: "C:\\t\\a.log.kick" });
const L = CODE.split("\r\n"), idx = (s) => L.findIndex((l) => l.trim() === s);
ok("!! the patch: called right after SwekTick, once; the sub appended once; Round S's drain sub kept; an anchor missing says why", () => !P.why && P.text.split("SwekKickCheck\r\n").length === 2 && P.text.includes("    SwekTick\r\n    SwekKickCheck\r\n") && P.text.split("Sub SwekKickCheck()").length === 2 && P.text.includes("SwekBallsAtDrain") && P.text.endsWith(CODE)
    && !!W.patchLoopScriptW("Sub X()\r\nEnd Sub\r\n", { logFile: "C:\\a", askBase: "C:\\b" }).why);
ok("!! it hears an ask by FileExists on the number it waits for, and nothing else of the file: no date, no delete, no open", () => CODE.includes('seen = SwekFso.FileExists("C:\\t\\a.log.kick." & SwekAskN)') && !/DateLastModified|DeleteFile|GetFile|OpenTextFile/.test(CODE) && W.askFileOf("C:\\t\\a.log.kick", 7) === "C:\\t\\a.log.kick.7");
ok("!! FileExists is read into a variable and its error looked at before the answer is used (VBScript goes into an If block whose condition failed)", () => { const a = L.findIndex((l) => l.includes("seen = SwekFso.FileExists")), b = L.findIndex((l) => l.trim() === "e = Err.Number"), c = idx("If e <> 0 Then"), d = idx("If Not seen Then Exit Sub"); return a > 0 && b === a + 1 && c > b && d > c && !/If .*FileExists/.test(CODE); });
ok("!! the number goes on BEFORE the kick, and once: one ask cannot be kicked twice; ask 0 is not a kick", () => { const a = idx("n = SwekAskN"), b = idx("SwekAskN = n + 1"), c = idx("If n > 0 Then"), g = idx("Gate_Hit"); return a > 0 && b === a + 1 && c > b && g > c && L.slice(c, g).every((l) => l.trim() !== "End If") && CODE.split("SwekAskN = ").length === 3 && L.filter((l) => l.trim() === "Gate_Hit").length === 1; });
ok("!! no failure is silent: a failing FileExists writes a kickerr line, a failing Gate_Hit ok=0 and its number, and every way past `seen` writes the kick line", () => CODE.includes('SwekOut "kickerr t=" & SwekF(Timer) & " n=" & SwekAskN & " err=" & e') && idx("If e <> 0 Then ok = 0") > idx("Gate_Hit") && L.findIndex((l) => l.includes('SwekOut "kick t="')) === L.length - 3 && CODE.includes('" n=" & n & " ok=" & ok & " err=" & e'));
ok("!! a look a second of script clock, safe over midnight (Round T's rule)", () => CODE.includes("If Timer < SwekNextLook And SwekNextLook - Timer < 2 Then Exit Sub") && CODE.includes("SwekNextLook = Timer + 1"));
ok("ASCII only; a path that is not, or that has a line end, is refused; a quote is doubled", () => { const bad = (s) => { try { W.kickCodeW({ askBase: s }); return false; } catch (e) { return true; } }; return /^[\x00-\x7F]*$/.test(P.text) && bad("C:\\\u00e9") && bad("a\nb") && W.kickCodeW({ askBase: 'a"b' }).includes('"a""b."'); });
ok("!! the lines as records: a kick with its number, ok and err; a kickerr; either without a number is null; the rest Round S's", () => {
    const r = (s) => W.lineRecordW("SWEKPROBE " + s);
    return J(r("kick t=10.5 n=3 ok=1 err=0")) === J({ kind: "kick", t: 10.5, n: 3, ok: 1, err: 0 }) && J(r("kick t=10,5 n=0 ok=0 err=-2147024891")) === J({ kind: "kick", t: 10.5, n: 0, ok: 0, err: -2147024891 }) && J(r("kickerr t=1 n=0 err=438")) === J({ kind: "kickerr", t: 1, n: 0, err: 438 })
        && r("kick t=1 ok=1 del=0") === null && r("kickerr t=1 err=4") === null && J(r("drain t=2 n=2")) === J({ kind: "drain", t: 2, n: 2 }) && r("rec t=1 la=0 ra=0 n=1 x0=1 y0=2 vx0=0 vy0=0").kind === "rec";
});

console.log("\n3. when to ask, and WK's matching");
const KX = 449, KY = 959;
const play = (t1, f, rule = new W.KickRuleW()) => { const out = []; for (let k = 0; k * 0.01 <= t1 + 1e-9; k++) { const t = k * 0.01, a = rule.step({ t, balls: f(t).map(([x, y]) => ({ x, y })) }); if (a) out.push(Math.round(t * 100) / 100); } return { out, rule }; };
ok("!! a lone ball at the kicker: asked once 3 s still, then every 5 s, numbered from 1", () => { const { out, rule } = play(14, () => [[KX, KY]]); return out.length === 3 && near(out[0], 3.04, 0.03) && near(out[1] - out[0], 5, 0.011) && near(out[2] - out[1], 5, 0.011) && J(rule.asks.map((a) => a.n)) === "[1,2,3]"; }, J(play(14, () => [[KX, KY]]).out));
ok("!! no ask when no ball is at the kicker (31 VP away; one at 29), when another ball moves or lies in the lane; an ask when two lie still", () => {
    const none = (f) => play(9, f).out.length === 0;
    return none(() => [[448.67 + 31, 959.02]]) && play(9, () => [[448.67 + 29, 959.02]]).out.length === 2 && none((t) => [[KX, KY], [300 + 60 * t, 1200]]) && none(() => [[KX, KY], [901, 1882]]) && play(9, () => [[KX, KY], [289, 1753]]).out.length === 2;
});
ok("!! the 3 s are on end: a move or a change in the number of balls starts them again", () => { const a = play(8, (t) => [[t > 2 && t < 2.5 ? KX + 60 * (t - 2) : t >= 2.5 ? KX + 30 - 5 : KX, KY]]).out, b = play(5.8, (t) => (t < 2.9 ? [[KX, KY]] : [[KX, KY], [600, 1200]])).out; return a.length >= 1 && a[0] > 5.4 && b.length === 0; });
ok("!! a kick frees when any ball goes above 50 VP/s within 2 s; not freed when 2 s pass; a second kick before the first was read leaves it not read", () => {
    const go = (f) => { const r = new W.KickRuleW(), k = r.onKick({ t: 0, n: 1, ok: 1, err: 0 }); play(3, f, r); return k.freed; };
    const r = new W.KickRuleW(), k1 = r.onKick({ t: 0, n: 1, ok: 1, err: 0 }), k2 = r.onKick({ t: 1, n: 2, ok: 1, err: 0 });
    return go((t) => [[KX, KY + (t > 1.5 ? 60 * (t - 1.5) : 0)]]) === true && go((t) => [[KX, KY + (t > 2.1 ? 60 * (t - 2.1) : 0)]]) === false && go((t) => [[KX, KY + 45 * t]]) === false && k1.freed === null && k2.freed === null && r.kicks.length === 2 && J(Object.keys(k1)) === J(["t", "n", "ok", "err", "freed"]);
});
const A = (...ts) => ts.map((t, i) => ({ n: i + 1, t })), K = (...ks) => ks.map(([m, t, o = 1]) => ({ n: m, t, ok: o }));
ok("!! WK by number: all answered in time; a late one, an ok=0, one answered twice, one never asked for, one unanswered are each a miss", () =>
    W.asksAnswered(A(10, 20), K([1, 11], [2, 23]), 40).ok && !W.asksAnswered(A(10, 20), K([1, 11], [2, 23.01]), 40).ok && !W.asksAnswered(A(10), K([1, 11, 0]), 40).ok && !W.asksAnswered(A(10), K([1, 11], [1, 12]), 40).ok && !W.asksAnswered(A(10), K([1, 11], [2, 12]), 40).ok && !W.asksAnswered(A(10, 20), K([1, 11]), 40).ok && !W.asksAnswered(A(10), K([1, 9]), 40).ok);
ok("!! an ask whose 3 s had not passed at the last record is not read; at 3.01 s it is a miss; an answered one is always read", () => { const a = W.asksAnswered(A(10, 20), K([1, 11]), 23), b = W.asksAnswered(A(10, 20), K([1, 11]), 23.01), c = W.asksAnswered(A(20), K([1, 21]), 21.5); return a.ok && a.read === 1 && a.notYet === 1 && !b.ok && b.read === 2 && c.read === 1 && c.answered === 1; });

console.log("\n4. the dead spots");
const spot = (t1, f, rule = new W.DeadSpotRuleW()) => { const out = []; for (let k = 0; k * 0.01 <= t1 + 1e-9; k++) { const t = k * 0.01, at = f(t), r = rule.step({ t, balls: at ? [{ x: at[0], y: at[1] }] : [] }, "play"); if (r) out.push({ t: Math.round(t * 100) / 100, kind: r.kind, side: r.side, x: r.x, y: r.y }); } return { out, rule }; };
ok("!! nothing at the kicker, however long the ball lies there (at 30 VP too); from 31 VP the pulses go on", () => spot(40, () => [KX, KY]).out.length === 0 && spot(20, () => [448.67, 959.02 + 30]).out.length === 0 && spot(12, () => [448.67, 959.02 + 31]).out.length === 2);
ok("!! the left base: the FIRST attempt is an escape on the left, about 5 s after the ball lay still, then every 5 s; the same 30 VP away, and a pulse at 31", () => {
    const a = spot(16, () => [289, 1753]).out, b = spot(6, () => [319, 1753]).out, c = spot(6, () => [320, 1753]).out;
    return a.length === 3 && a.every((o) => o.kind === "escape" && o.side === 0) && near(a[0].t, 5.04, 0.03) && near(a[1].t - a[0].t, 5, 0.011) && b.length === 1 && b[0].kind === "escape" && c.length === 1 && c[0].kind === "pulse";
}, J(spot(16, () => [289, 1753]).out));
ok("!! the right base keeps Round V's rule: two pulses, then an escape on the right", () => { const o = spot(16, () => [585, 1753]).out; return J(o.map((x) => x.kind)) === J(["pulse", "pulse", "escape"]) && o[2].side === 1; });
ok("!! an escape is read from its end (1.8 s): moving only during it is not freed, moving within 2 s after it is", () => {
    const go = (from, to) => { const e = 5.03; return spot(9.5, (t) => { const u = t - e; return u > from && u < to ? [289 + 200 * (u - from), 1753] : u >= to ? [289 + 200 * (to - from), 1753] : [289, 1753]; }).rule.attempts[0].freed; };
    return go(0.2, 1.5) === false && go(1.9, 2.3) === true && go(3.6, 4) === true && go(3.95, 4.2) === false;
});
ok("!! away from the kicker and the left base it is Round V's rule, attempt for attempt and read for read, on 60 random plays of stops, hops, lane visits and lost balls", () => {
    let seed = 12345; const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    let attempts = 0, escapes = 0, freed = 0;
    for (let g = 0; g < 60; g++) {
        const segs = []; let t = 0; while (t < 90) { const d = 1 + rnd() * 16, spots = [[585, 1753], [600, 1753], [640, 1200], [600, 400], [901, 1880]]; segs.push({ t0: t, at: rnd() < 0.06 ? null : spots[Math.floor(rnd() * 5)], v: rnd() < 0.2 ? 80 : 0 }); t += d; }
        const a = new W.DeadSpotRuleW(), b = new VV.DeadSpotRule();
        for (let k = 0; k < 9000; k++) {
            const tt = k * 0.01; let s = segs[0]; for (const q of segs) if (q.t0 <= tt) s = q;
            const balls = s.at ? [{ x: s.at[0] + s.v * Math.sin((tt - s.t0) * 1.3), y: s.at[1] }] : [], rec = { t: tt, balls, la: 0, ra: 0 };
            const ra = a.step(rec, "play"), rb = b.step(rec, "play");
            if (!!ra !== !!rb || (ra && (ra.kind !== rb.kind || (ra.kind === "escape" && ra.side !== rb.side)))) return false;
        }
        if (J(a.attempts.map((x) => [x.kind, x.t, x.x, x.y, x.freed])) !== J(b.attempts.map((x) => [x.kind, x.t, x.x, x.y, x.freed]))) return false;
        attempts += a.attempts.length; escapes += a.escapes.length; freed += a.attempts.filter((x) => x.freed === true).length;
    }
    return attempts > 300 && escapes > 30 && freed > 10;
});

console.log("\n5. the measures");
const sample = (t, x, y, p = "X", seg = 0) => ({ t, x, y, n: 1, inLane: false, lf: 0, rf: 0, seg, p });
const fall = (g, k0 = 0) => { const s = []; for (let k = 0; k <= 60; k++) { const t = k / 60; s.push(sample(k0 + t, 10, 30 + 10 * t - g / 2 * t * t)); } return s; };
const lie = (secs, k0) => { const s = []; for (let k = 0; k <= secs * 60; k++) s.push(sample(k0 + k / 60, 8.9, 26.8, "X", 1)); return s; };
ok("!! gravity from moving windows: a fall reads its own g; a held ball's windows are left out and counted, where Round U's measure goes to 0", () => {
    const s = [...fall(36), ...lie(10, 5)], m = W.gravityMovingOf(s), u = U.gravityOf(s); return near(m.g, 36, 0.01) && m.still >= 35 && m.windows <= 4 && near(u.g, 0, 1e-6) && u.kept > m.kept;
}, J(W.gravityMovingOf([...fall(36), ...lie(10, 5)])));
ok("!! a window's path is the sum of its steps, at least 0.5: 0.49 over a window is still, 0.51 moves, and there and back counts", () => {
    const line = (tot) => { const s = []; for (let k = 0; k <= 15; k++) s.push(sample(k / 60, 10 + tot * k / 15, 20)); return s; }, back = []; for (let k = 0; k <= 15; k++) back.push(sample(k / 60, 10 + 0.3 * (k <= 7.5 ? k / 7.5 : 2 - k / 7.5), 20));
    return W.gravityMovingOf(line(0.49)).still === 1 && W.gravityMovingOf(line(0.51)).windows === 1 && W.gravityMovingOf(back).windows === 1;
});
const REFS = VV.referenceSamplesV(), REFM = W.referenceMeasuresW();
ok("!! at path 0 it is Round U's gravity on the whole reference; the reference's other measures are Round V's, and Round U's gravity is kept beside", () => { const a = W.gravityMovingOf(REFS.samples, 0), u = U.gravityOf(REFS.samples), v = VV.referenceMeasuresV(); return a.g === u.g && a.kept === u.kept && a.windows === u.windows && J(REFM.gravityU) === J(v.gravity) && J(REFM.strike) === J(v.strike) && J(REFM.speed) === J(v.speed) && J(REFM.place) === J(v.place) && REFM.gravity.g >= 32 && REFM.gravity.g <= 40; }, `gravity ${REFM.gravity.g}, ${REFM.gravity.still} still windows`);
ok("the reference is handed out as a fresh copy each time", () => { const a = W.referenceMeasuresW(); a.gravity.g = -1; return W.referenceMeasuresW().gravity.g === REFM.gravity.g; });
ok("!! the seconds still: under 50 VP/s in play, to that sample's player; a fast ball's, nobody's and a ball's back in the lane are not counted", () => { const slow = lie(10, 0), fast = fall(36, 20).map((s) => ({ ...s, p: "NONE", seg: 2 })), nobody = lie(5, 40).map((s) => ({ ...s, p: null, seg: 3 })), lane = lie(5, 60).map((s) => ({ ...s, inLane: true, seg: 4 })), r = W.stillSecondsOf([...slow, ...fast, ...nobody, ...lane]), edge = (v) => W.stillSecondsOf(Array.from({ length: 61 }, (_, k) => sample(k / 60, 5 + v * V.SCALE * k / 60, 20))).X; return near(r.X, 10, 0.11) && r.NONE < 0.7 && r.SCRIPTED === 0 && edge(49) > 0.8 && edge(51) === 0; }, J(W.stillSecondsOf(lie(10, 0))));
ok("!! the rescues: each kick, pulse and escape to its player, freed counted apart, one with no player to nobody", () => { const r = W.rescuesOf({ kicks: [{ player: "X", freed: true }, { player: "X", freed: false }, { player: null, freed: true }], pulses: [{ player: "NONE", freed: null }], escapes: [{ player: "SCRIPTED", freed: true }] }); return J(r.X) === J({ kicks: 2, kicksFreed: 1, pulses: 0, pulsesFreed: 0, escapes: 0, escapesFreed: 0 }) && r.NONE.pulses === 1 && r.NONE.pulsesFreed === 0 && r.SCRIPTED.escapesFreed === 1; });

console.log("\n6. the window helper's text");
ok("!! it names one process, holds no double quote and no line end, and moves windows to the bottom without activating, moving or sizing them (flags 1 + 2 + 16)", () => { const s = W.behindScript(4321); return s.endsWith("[SwekBehind]::Run(4321)") && !/["\r\n]/.test(s) && s.includes("p == pid && IsWindowVisible(h)") && s.includes("SetWindowPos(h, new IntPtr(1), 0, 0, 0, 0, 19)") && !/ShowWindow|Minimize|SetForegroundWindow/.test(s); });
ok("a process id that is not a whole number above 0 is refused", () => [0, -1, 1.5, "7", null, undefined].every((p) => { try { W.behindScript(p); return false; } catch (e) { return true; } }));
ok("!! its answer read; put behind means at least one window and every one moved", () => J(W.behindRead("x\r\nBEHIND windows=2 moved=2 front=1\r\n")) === J({ windows: 2, moved: 2, front: 1 }) && W.behindRead("oops") === null && W.wasPutBehind({ windows: 2, moved: 2 }) && !W.wasPutBehind({ windows: 2, moved: 1 }) && !W.wasPutBehind({ windows: 0, moved: 0 }) && !W.wasPutBehind(null));

console.log("\n7. the rows and the words");
const balls = (player, secs, end = "drain") => secs.map((s, i) => ({ i, player, end, inPlayS: s }));
const lo = Array.from({ length: 20 }, (_, i) => 2 + i * 0.1), hi = Array.from({ length: 20 }, (_, i) => 30 + i);
const E = (freed, x = 289, y = 1753) => ({ x, y, freed });
const base = (x = hi, s = lo, none = lo) => ({ startup: { startupDoneMs: 100, unpauseMs: 300 }, tickGapsMs: [10, 10, 10], channel: { sentMs: 300, answeredMs: 1300 }, kickErrs: [], asks: A(10, 20, 30), kicks: K([1, 11], [2, 21], [3, 31]).map((k, i) => ({ ...k, freed: i < 2 })), lastT: 100,
    escapes: [E(true), E(true), E(false), E(null)], behind: { tries: [{ read: { windows: 1, moved: 1, front: 0 } }], sinceMs: 1000, medianGapMs: 12, playS: 60 }, gameLines: [{ kind: "pausing", tMs: 90 }, { kind: "unpausing", tMs: 300 }],
    balls: [...balls("X", x), ...balls("SCRIPTED", s), ...balls("NONE", none)], ended: "balls", jobSeconds: 1000,
    measures: { gravity: { g: 36, kept: 50, windows: 60, still: 3 }, speed: { median: 10, p90: 30, n: 2000 }, strike: { median: 50, n: 30, rises: 90 }, place: { n: 1000, inside: 0.95 } },
    reference: { gravity: { g: 36, kept: 5000, windows: 5700, still: 0 }, speed: { median: 18, p90: 48, n: 260000 }, strike: { median: 50, n: 800, rises: 4000 }, place: { n: 260000, inside: 0.999 } } });
const rows = (r) => W.scoreRowsW(r), st = (r, id) => (rows(r).find((x) => x.id === id) || {}).status, rd = (r, id) => rows(r).find((x) => x.id === id).read;
const w_ = (f) => { const r = base(); f(r); return r; };
const IDS = W.ROW_IDS_W, BETWEEN = IDS.slice(2, 12);
ok("!! a whole record: every row read in the register's order; W1 LONGER and W2 HELD for X far above both", () => J(rows(base()).map((r) => r.id)) === J(IDS) && rows(base()).every((r) => ["HELD", "LONGER"].includes(r.status)) && st(base(), "W1") === "LONGER", J(rows(base()).map((r) => [r.id, r.status])));
ok("!! W0: no unpause, one before startup, after 30 s, or a median tick over 25 ms is MISSED and leaves WC to W2 NOT READ; WT still read", () => [(r) => { r.startup.unpauseMs = null; }, (r) => { r.startup.unpauseMs = 50; }, (r) => { r.startup.unpauseMs = 30001; }, (r) => { r.tickGapsMs = [26, 26]; }].every((f) => { const x = rows(w_(f)); return x[0].status === "MISSED" && x.slice(1, 12).every((q) => q.status === "NOT READ") && x[12].status === "HELD"; }) && st(w_((r) => { r.tickGapsMs = [25]; }), "W0") === "HELD");
ok("!! WC: answered at 10.0 s HELD, at 10.001 or never MISSED, and then every row to W2 NOT READ; the kickerr number is in the read", () => { const late = w_((r) => { r.channel.answeredMs = 10301; }), none = w_((r) => { r.channel.answeredMs = null; r.kickErrs = [{ n: 0, err: 438 }]; }); return st(w_((r) => { r.channel.answeredMs = 10300; }), "WC") === "HELD" && [late, none].every((r) => st(r, "WC") === "MISSED" && BETWEEN.every((id) => st(r, id) === "NOT READ") && st(r, "WT") === "HELD") && rd(none, "WC").includes("kickerr n=0 err=438"); });
ok("!! WK: no ask NOT READ; one unanswered, one late, an ok=0 or a stray kick MISSED, a stray kick with no ask at all too", () => st(w_((r) => { r.asks = []; r.kicks = []; }), "WK") === "NOT READ" && st(w_((r) => { r.kicks.pop(); }), "WK") === "MISSED" && st(w_((r) => { r.kicks[0].t = 13.5; }), "WK") === "MISSED" && st(w_((r) => { r.kicks[0].ok = 0; }), "WK") === "MISSED" && st(w_((r) => { r.asks = []; }), "WK") === "MISSED" && st(w_((r) => { r.kicks.pop(); r.lastT = 33; }), "WK") === "HELD");
const F = (...f) => w_((r) => { r.kicks = f.map((x, i) => ({ n: i + 1, t: 11 + 10 * i, ok: 1, freed: x })); });
ok("!! WF: half of the kicks read is enough, under half MISSED, fewer than 3 read NOT READ (not-read ones not counted)", () => st(F(true, true, false, false), "WF") === "HELD" && st(F(true, false, false), "WF") === "MISSED" && st(F(true, true, null), "WF") === "NOT READ" && st(F(true, true, false), "WF") === "HELD");
const Es = (...e) => w_((r) => { r.escapes = e; });
ok("!! WE: only escapes at the left base count (30 VP in, 31 out); half is enough, fewer than 3 read NOT READ", () => st(Es(E(true), E(true), E(false), E(false)), "WE") === "HELD" && st(Es(E(true), E(false), E(false)), "WE") === "MISSED" && st(Es(E(true), E(true), E(null)), "WE") === "NOT READ" && st(Es(E(true), E(true), E(true, 585)), "WE") === "NOT READ" && st(Es(E(true, 319), E(true), E(true)), "WE") === "HELD" && st(Es(E(true, 320), E(true), E(true)), "WE") === "NOT READ");
ok("!! WB: not asked NOT READ; never behind MISSED with its words; under 60 s NOT READ; a gap over 25 ms or a pause after it MISSED, a pause before it not", () => { const b = (f) => w_((r) => f(r.behind, r)); return st(w_((r) => { r.behind = null; }), "WB") === "NOT READ" && st(b((x) => { x.sinceMs = null; x.tries = [{ read: null, err: "refused" }]; }), "WB") === "MISSED" && rd(b((x) => { x.sinceMs = null; x.tries = [{ read: null, err: "refused" }]; }), "WB").includes("refused") && st(b((x) => { x.playS = 59.9; }), "WB") === "NOT READ" && st(b((x) => { x.medianGapMs = 25; }), "WB") === "HELD" && st(b((x) => { x.medianGapMs = 25.1; }), "WB") === "MISSED" && st(b((x, r) => { r.gameLines.push({ kind: "pausing", tMs: 1001 }); }), "WB") === "MISSED" && st(b((x, r) => { r.gameLines.push({ kind: "pausing", tMs: 999 }); }), "WB") === "HELD"; });
ok("!! WG: 32 and 40 inside, 31.99 and 40.01 outside, under 50 windows NOT READ", () => [[32, "HELD"], [40, "HELD"], [31.99, "MISSED"], [40.01, "MISSED"]].every(([g, s]) => st(w_((r) => { r.measures.gravity.g = g; }), "WG") === s) && st(w_((r) => { r.measures.gravity.kept = 49; }), "WG") === "NOT READ");
ok("!! WP: 0.95 HELD, 0.9499 MISSED, under 1,000 samples NOT READ; WH: 0.67 and 1.5 inside, 0.669 and 1.501 outside, under 30 strikes NOT READ", () => st(w_((r) => { r.measures.place.inside = 0.9499; }), "WP") === "MISSED" && st(w_((r) => { r.measures.place.n = 999; }), "WP") === "NOT READ" && [[33.5, "HELD"], [75, "HELD"], [33.45, "MISSED"], [75.05, "MISSED"]].every(([m, s]) => st(w_((r) => { r.measures.strike.median = m; }), "WH") === s) && st(w_((r) => { r.measures.strike.n = 29; }), "WH") === "NOT READ");
ok("!! WN counts only drain and limit, 20 a player; W1 and W2 NOT READ under it", () => { const r = w_((q) => { q.balls[0].end = "still"; }); return st(r, "WN") === "MISSED" && st(r, "W1") === "NOT READ" && st(r, "W2") === "NOT READ" && st(w_((q) => { q.balls.forEach((b) => { if (b.player === "X") b.end = "limit"; }); }), "WN") === "HELD"; });
ok("!! W1's three words on X against SCRIPTED; W2 HELD only for X longer than NONE", () => st(base(lo, hi, lo), "W1") === "SHORTER" && st(base(hi, hi.slice().reverse(), lo), "W1") === "CANNOT" && st(base(lo, hi, hi), "W2") === "MISSED" && st(base(hi, lo, hi.slice().reverse()), "W2") === "MISSED" && st(base(hi, hi, lo), "W2") === "HELD");
ok("!! WT: 3,600 s HELD, 3,600.01 MISSED; no measures: WG, WP and WH NOT READ", () => st(w_((r) => { r.jobSeconds = 3600; }), "WT") === "HELD" && st(w_((r) => { r.jobSeconds = 3600.01; }), "WT") === "MISSED" && ["WG", "WP", "WH"].every((id) => st(w_((r) => { r.measures = null; }), id) === "NOT READ"));
ok("!! the words, in the register's order: W0, then WC, then WN (with the counts and how the job ended), then W1's word", () => {
    const w = (r) => W.wordsW(rows(r), r), t = fs.readFileSync(path.join(ENG, "brain", "VPX_LOOP_W_WIP.md"), "utf8");
    const a = w(w_((r) => { r.startup.unpauseMs = null; r.channel = null; })), c = w(w_((r) => { r.channel.answeredMs = null; r.balls = []; })), b = w(w_((r) => { r.balls = r.balls.slice(1); r.ended = "stalled"; }));
    return a === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE" && c === "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED" && t.includes(a) && t.includes(c) && t.includes(w(base())) && b === "TOO FEW BALLS WERE PLAYED TO ASK (NONE 20, SCRIPTED 20, X 19 per player; ended: stalled)"
        && w(base()).endsWith("KEEPS THE BALL ALIVE LONGER THAN THE SCRIPT") && w(base(lo, hi, lo)).endsWith("SHORTER THAN THE SCRIPT") && w(base(hi, hi.slice().reverse(), lo)).endsWith("CANNOT BE TOLD APART FROM THE SCRIPT");
});

console.log("\n8. the module is pure");
ok("!! brain/vpxLoopW.mjs imports no Node built-in (it starts nothing, opens nothing)", !/(?:from\s+|import\s*\(?\s*)["']node:/.test(fs.readFileSync(path.join(ENG, "brain", "vpxLoopW.mjs"), "utf8")));

console.log(fails ? `\n${fails} of ${n} FAIL` : `\nall ${n} checks pass`);
process.exit(fails ? 1 : 0);
