#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopY-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round Y (brain/VPX_LOOP_Y_WIP.md, registered at f707fa4e2 and amended at cf06d2c01,
// both before any code). Run: node tools/ship/vpxLoopY-selfcheck.mjs   (about fifteen seconds: it plays the register's model table and two whole modelled flights, side by side in worker threads).
// Its Run gate is tools/ship/vpxLoopYRun-selfcheck.mjs.
//
// WHAT THIS GATE GUARDS: the register's text (its sha) and its numbers as brain/vpxLoopY.mjs holds them; Round W's flight as copied from its record; what UP is, what a hold is and when it is too long;
// whose hold it is; how Round W's log is known; the rests and the pulses; every row at its bound and its minimum; the words in their order; what is described; the extract; THE MODEL (the register's table
// line for line) and TWO MODELLED FLIGHTS in Round W's shape, one through a link that loses the left datagram of every pair and one that loses nothing, which the reading must tell apart; purity.
//
// WHAT IT DOES NOT SHOW: anything about VPX. The modelled flights are made by the fault that is looked for, so they show that the reading finds it, not that it is there. A flipper that stays up is not
// always a lost datagram: our stand-in's `still` and `stall` modes freeze the simulator with its flippers where they were, and its logs hold left flippers up for 16 to 131 s for that reason alone.
//
// SABOTAGES (58, each one edit in its own worktree; red counts in brackets; logged AFTER they were run; the runs with no edit were green). To save playing the same games each time, 55 of them ran with the model's
// seven results filled in from a clean run, so their counts leave out what the model's three checks would have added; P51, P53 and P57, which change the model, ran the gate whole.
//   P01 the register edited (1), P02 a forecast (1), P03 one record fewer (2), P04 one drain moved a tenth (1), P05 UP at 0.11 (1), P06 -999 is UP (2), P07 the right read as the left (8), P08 a gap of 0.6 (1),
//   P09 a clock running back (1), P10 a gap of 0.5 ends it (1), P11 an open hold lost (3), P12 1.7 is too long (1), P13 no rounding at a drain (1), P14 one record more (1), P15 any last time (1), P16 a last time
//   within 5 ms (1), P17 a rest read up to the escape (2), P18 over 1.9 s (1), P19 40 records not enough (1), P20 only its last record (1), P21 a hold given to the ball it ENDED in (1), P22 every player's (2),
//   P23 SCRIPTED's right ones (1), P24 20 not enough (1), P25 a fifth not enough (1), P26 5 not enough (1), P27 4 too many (1), P28 17 enough (1), P29 no minimum of 21 (1), P30 any earlier ball (1), P31 whoever's
//   ball (1), P32 no minimum of 4 (1), P33 3 of 4 enough (2), P34 a pulse judged on an old record (1), P35 judged with the left UP (1), P36 a right that was up "came up", as said (1) and P37 as judged (1), P38 the
//   left not looked at (2), P39 two tenths (1), P40 no rounding at a pulse (1), P41 no minimum of 2 (1), P42 half enough (1), P43 the words from YE (1), P44 YR NOT READ names the link (1), P45 a word changed (2),
//   P46 a hold's whole length in every ball (1), P47 5 s from the ball's end (1), P48 the hold's whole length at a rest (1), P49 the left twice (1), P50 the extract's angles swapped (1), P51 single changes lost
//   too (3), P52 the right lost as well (1), P53 another coil limit in the model (1), P54 the first ball, not the lowest (1), P55 a Node built-in imported (1), P56 the input changed (1), P57 the lossy flight
//   loses nothing (1), P58 other lines not counted (1).
//   FOUND, said plainly: P30, P34, P36 and P55 were 0 red at first. No check had a hold begun two balls before in a ball of X's, or a pulse with no record just before it and some after; nothing read what is SAID
//   of a right flipper that was up already; and the purity check looked for `from "node:` and missed a bare import. Each has a check now and was run again.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import * as V from "../../brain/vpxLoop.mjs";
import * as VV from "../../brain/vpxLoopV.mjs";
import * as Y from "../../brain/vpxLoopY.mjs";
import { loadX } from "./vpxLoopV.mjs";

if (!isMainThread) {
    const act = loadX().act;
    if (workerData.line) parentPort.postMessage(Y.modelLine(workerData.line[0], workerData.line[1], act));
    else { const text = [...Y.modelLog({ lost: workerData.lost, brainAct: act })].join("\r\n") + "\r\n"; const c = Y.columnsOf(text), r = Y.readingY(c); parentPort.postMessage({ recs: c.recs, drains: c.drains, other: c.other, ...r }); }
} else {
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify;
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const job = (workerData) => new Promise((resolve) => { const w = new Worker(new URL(import.meta.url), { workerData }); w.on("message", resolve); w.on("error", (e) => resolve({ failed: e.message })); });
const queue = [["X", 1], ["X", 0.5], ["X", 0], ["SCRIPTED", 0], ["SCRIPTED", 1]].map((line) => ({ line })).concat([{ lost: true }, { lost: false }]), got = [];
const pool = Promise.all([0, 1, 2].map(async () => { for (let q; (q = queue.shift());) got.push([J(q), await job(q)]); }));
const F = Y.FLIGHT_W, T0 = F.finals[0] - 25, LAST = Y.BOUNDS_Y.lastT;

console.log("\nthe register, and Round W's flight");
const reg = fs.readFileSync(path.join(ENG, Y.REGISTRATION_Y.file), "utf8"), cut = reg.indexOf("\n## 6."), text = cut < 0 ? reg : reg.slice(0, cut + 1);
ok("!! the register is the committed text (sha256 as at cf06d2c01, up to its section 6) -- not edited after the code", createHash("sha256").update(text).digest("hex") === "550a4a2b7ff626ee5593e0a0785a028907fae90339ef07602d0a52ac399143f6" && Y.REGISTRATION_Y.sha256 === "550a4a2b7ff626ee5593e0a0785a028907fae90339ef07602d0a52ac399143f6" && Y.REGISTRATION_Y.commit === "cf06d2c01");
const table = [...text.matchAll(/^\| (Y[0-9A-Z]) \| (.*?) \| (.*?) \| (\d+) \|$/gm)].map((m) => [m[1], m[2], m[3], Number(m[4])]);
ok("the seven rows and their forecasts are the register's table, in its order", J(table.map((r) => [r[0], r[3]])) === J(Y.ROW_IDS_Y.map((id) => [id, Y.FORECAST_Y[id]])) && table.length === 7, J(table.map((r) => r[0])));
ok("the bounds are the register's: 228,466 records and t 53767.7031; UP within a tenth; 0.5 s, 1.7 s; 20, a fifth, 4, 18, 2 s, 200 ms, three quarters; minimums 5, 21, 4, 2", () => {
    const has = (s) => text.includes(s), R = Y.RULES_Y, B = Y.BOUNDS_Y, M = Y.MIN_Y;
    return has("at least 228,466 `rec` lines") && has("t = 53767.7031") && B.minRecs === 228466 && B.lastT === 53767.7031 && has("within a tenth of its swing") && R.upWithin === 0.1 && has("a gap of more than 0.5 s") && R.gapS === 0.5 && has("more than 1.7 s of script clock") && R.tooLongS === 1.7
        && /at least 20 times/.test(table[1][1]) && B.YL === 20 && /at most a fifth/.test(table[2][1]) && B.YR === 0.2 && /at most 4 times/.test(table[3][1]) && B.YS === 4 && /at 18 or more of the 21/.test(table[4][1]) && B.YE === 18 && /the 2 s before/.test(table[4][1]) && R.restS === 2
        && /at least three quarters/.test(table[6][1]) && B.YP === 0.75 && /within 200 ms/.test(table[6][1]) && R.pulseS === 0.2 && J([2, 4, 5, 6].map((i) => parseInt(table[i][2], 10))) === J([M.YR, M.YE, M.YN, M.YP]) && J([M.YR, M.YE, M.YN, M.YP]) === "[5,21,4,2]";
});
ok("Round W's flight: 120 final drains in rising order from 51492.3 to 53767.7, 40 balls a player in Round V's order", F.finals.length === 120 && F.finals.every((t, i) => !i || t - F.finals[i - 1] > 5) && F.finals[0] === 51492.3 && F.finals[119] === 53767.7 && F.players.length === 120 && F.players.every((p, i) => p === VV.playerOfV(i)) && ["NONE", "SCRIPTED", "X"].every((p) => F.players.filter((q) => q === p).length === 40));
ok("!! ...and the drains give each of its 21 escapes (17 X's, 4 NONE's) and 4 pulses (X's) to the player its own record names", F.escapes.length === 21 && F.pulses.length === 4 && [...F.escapes, ...F.pulses].every(([t, , , p]) => F.players[Y.ballAt(t)] === p) && F.escapes.filter((e) => e[3] === "NONE").length === 4 && F.pulses.every((p) => p[3] === "X") && F.escapes.every((e) => Math.hypot(e[1] - 289, e[2] - 1753) <= 2));
ok("the numbers of the flight are the record's, as copied (sha256)", createHash("sha256").update(J([F.finals, F.players, F.escapes, F.pulses])).digest("hex") === "827d4f55f46f02be0260e56504fccd9fda9ad3f611f1d363019003475953bee7");

console.log("\nwhat is UP, and what is a hold");
ok("!! UP is a tenth of the swing from the raised end: the left at 75.05 and not at 75.06, the right at -75.05 and not at -75.06; past the end is UP; down, and an unread angle, are not", Y.isUp("left", 75.05) && !Y.isUp("left", 75.06) && Y.isUp("left", 70) && Y.isUp("left", 66) && !Y.isUp("left", 120.5) && Y.isUp("right", -75.05) && !Y.isUp("right", -75.06) && Y.isUp("right", -66) && !Y.isUp("right", -120.5) && !Y.isUp("left", -999) && !Y.isUp("right", -999) && !Y.isUp("left", null) && !Y.isUp("left", NaN));
const cols = (rows) => { const c = new Y.LogColumns(); for (const [t, la, ra = -120.5, x = 500, y = 900] of rows) { c.t.push(t); c.la.push(la); c.ra.push(ra); c.x.push(x); c.y.push(y); } return c; };
const spans = (c, s = "left") => J(Y.holdsOf(c, s).map((h) => [h.t0, h.t1]));
ok("a hold runs from its first UP record to its last; a record that is not UP ends it; one that is open at the end of the log counts", spans(cols([[0, 120.5], [0.1, 70], [0.2, 72], [0.3, 90], [0.4, 70], [0.5, 70]])) === "[[0.1,0.2],[0.4,0.5]]");
ok("!! a gap of 0.5 s does not end a hold, one of more does, and so does a clock that runs backwards", spans(cols([[1, 70], [1.5, 70], [2.01, 70], [2.1, 70]])) === "[[1,1.5],[2.01,2.1]]" && spans(cols([[5, 70], [5.1, 70], [1, 70], [1.1, 70]])) === "[[5,5.1],[1,1.1]]");
ok("an unread angle ends a hold; the right flipper is read by its own angle and its own ends", spans(cols([[1, 70], [1.1, -999], [1.2, 70]])) === "[[1,1],[1.2,1.2]]" && spans(cols([[1, 120.5, -70], [1.1, 120.5, -70], [1.2, 70, -120.5]]), "right") === "[[1,1.1]]");
ok("too long is more than 1.7 s: 1.7 is not, 1.75 is", !Y.tooLong({ t0: 0, t1: 1.7 }) && Y.tooLong({ t0: 0, t1: 1.75 }));
ok("a time belongs to the ball whose final drain comes next (0.05 s of rounding allowed), and to none after the last", Y.ballAt(F.finals[0]) === 0 && Y.ballAt(F.finals[0] + 0.04) === 0 && Y.ballAt(F.finals[0] + 0.06) === 1 && Y.ballAt(T0) === 0 && Y.ballAt(F.finals[119] + 1) === -1);
ok("a line is a record, a drain or neither: CR LF, a broken line and a kick line are not guessed at; the LOWEST ball is kept, and no ball is null", () => {
    const c = Y.columnsOf("SWEKPROBE init t=1\r\nSWEKPROBE rec t=2.5 la=70.25 ra=-120.5 n=2 x0=1 y0=5 vx0=0 vy0=0 x1=3 y1=9 vx1=0 vy1=0\r\nSWEKPROBE rec t=\r\nSWEKPROBE kick t=3 n=1 ok=1 err=0\nSWEKPROBE rec t=3 la=1 ra=2 n=0\nSWEKPROBE drain t=4\n");
    return J([c.t, c.la, c.ra, c.x, c.y, c.drains, c.other]) === J([[2.5, 3], [70.25, 1], [-120.5, 2], [3, null], [9, null], 1, 3]);
});

console.log("\nthe rows, on logs painted by hand in Round W's shape");
const PAINT_DT = 0.01, N = Math.ceil((LAST - T0) / PAINT_DT);
/** A log with both flippers down, painted: [side, from, to, angle?] */
const paint = (list, cut2 = null) => {
    const c = new Y.LogColumns(), idx = (t) => Math.ceil((t - T0) / PAINT_DT - 1e-6);
    c.t = Array.from({ length: N + 1 }, (_, i) => (i === N ? LAST : Math.round((T0 + i * PAINT_DT) * 1e4) / 1e4)); c.la = new Array(N + 1).fill(120.5); c.ra = new Array(N + 1).fill(-120.5); c.x = new Array(N + 1).fill(500); c.y = new Array(N + 1).fill(900);
    for (const [side, a, b, v] of list) { const arr = side === "left" ? c.la : c.ra, up = v ?? (side === "left" ? 70 : -70); for (let i = Math.max(0, idx(a)); i < Math.min(N + 1, idx(b)); i++) arr[i] = up; }
    if (cut2) { const keep = c.t.map((t) => !cut2(t)); for (const k of ["t", "la", "ra", "x", "y"]) c[k] = c[k].filter((_, i) => keep[i]); }
    return c;
};
const of = (p) => F.players.map((q, i) => (q === p ? i : -1)).filter((i) => i > 0), begin = (b) => F.finals[b - 1];
const holdsIn = (p, side, k, len = 2) => of(p).slice(0, k).map((b) => [side, begin(b) + 1, begin(b) + 1 + len]);
const st = (R, id) => R.rows.find((r) => r.id === id).status, S = (R) => J(Object.fromEntries(R.rows.slice(1).map((r) => [r.id, r.status])));
const rd = (list, cut2, flight) => Y.readingY(paint(list, cut2), flight);
const quiet = (list) => list.filter(([, a, b]) => ![...F.escapes, ...F.pulses].some(([t]) => a < t + 0.5 && b > t - 2.5));
const calm = (p) => of(p).filter((b) => ![...F.escapes, ...F.pulses].some(([t]) => begin(b) < t + 0.5 && begin(b) + 4 > t - 2.5)), inCalm = (p, side, k, len = 2) => calm(p).slice(0, k).map((b) => [side, begin(b) + 1, begin(b) + 1 + len]);
ok("Round W's log is known by its content: 228,466 records and the last time are enough; one record less, or another last time, is not", () => {
    const at = (k, t) => ({ recs: k, t: [1, t] });
    return Y.isRoundW(at(228466, LAST)) && !Y.isRoundW(at(228465, LAST)) && !Y.isRoundW(at(300000, 53767.7032)) && !Y.isRoundW(at(300000, 53767.7));
});
ok("!! no log, or one that is not Round W's: Y0 MISSED, every other row NOT READ, and the words are that the log is gone", () => [null, cols([[1, 70], [9, 70]])].every((l) => { const R = Y.readingY(l); return st(R, "Y0") === "MISSED" && R.rows.length === 7 && R.rows.slice(1).every((r) => r.status === "NOT READ") && R.words === "ROUND W'S LOG IS GONE; NOTHING WAS READ" && R.described === null; }));
const flat = rd([]);
ok("a log whose flippers never rise: YL MISSED, YR NOT READ, YS HELD, YE and YN and YP MISSED", S(flat) === J({ YL: "MISSED", YR: "NOT READ", YS: "HELD", YE: "MISSED", YN: "MISSED", YP: "MISSED" }), S(flat));
ok("!! YL: 20 left holds too long begun in X's balls hold it, 19 miss it; NONE's and SCRIPTED's do not count, nor the right's, nor holds of 1.6 s", () => { const a = inCalm("X", "left", 20); return a.length === 20 && st(rd(a), "YL") === "HELD" && st(rd([...a.slice(1), ...inCalm("NONE", "left", 5), ...inCalm("SCRIPTED", "left", 4)]), "YL") === "MISSED" && st(rd(inCalm("X", "right", 20)), "YL") === "MISSED" && st(rd(inCalm("X", "left", 20, 1.6)), "YL") === "MISSED"; });
ok("!! YR: 4 right ones against 20 left hold it, 5 miss it; against 4 left ones it is NOT READ, against 5 it is read; only X's count", () => {
    const L = (k) => inCalm("X", "left", k), R = (k) => inCalm("X", "right", k);
    return st(rd([...L(20), ...R(4)]), "YR") === "HELD" && st(rd([...L(20), ...R(5)]), "YR") === "MISSED" && st(rd([...L(4), ...R(4)]), "YR") === "NOT READ" && st(rd([...L(5), ...R(1)]), "YR") === "HELD" && st(rd([...L(5), ...R(2)]), "YR") === "MISSED" && st(rd([...L(5), ...inCalm("SCRIPTED", "right", 9)]), "YR") === "HELD";
});
ok("YS: 4 left ones in SCRIPTED's balls hold it, 5 miss it; the right's do not count", () => st(rd(inCalm("SCRIPTED", "left", 4)), "YS") === "HELD" && st(rd(inCalm("SCRIPTED", "left", 5)), "YS") === "MISSED" && st(rd(inCalm("SCRIPTED", "right", 5)), "YS") === "HELD");
ok("!! a hold belongs to the ball in which it BEGAN: one from X's ball through NONE's and into the next is X's one, whoever plays when it ends", () => { const b = of("X").find((i) => F.players[i + 1] === "NONE" && F.players[i + 2] === "SCRIPTED"); const R = rd([["left", F.finals[b] - 1, F.finals[b + 1] + 3]]); return J(R.described.tooLong) === J({ NONE: [0, 0], SCRIPTED: [0, 0], X: [1, 0] }) && R.described.tooLongShare.NONE[0] > 0; });
const upAt = (k, from = 3) => F.escapes.slice(0, k).map(([t]) => ["left", t - from, t + 0.5]);
ok("!! YE: UP through the 2 s before 18 of the 21 holds it, 17 miss it", () => st(rd(upAt(18)), "YE") === "HELD" && st(rd(upAt(17)), "YE") === "MISSED");
ok("...one record not UP in those 2 s is enough to lose a rest, at either end; one before them, or in the last 0.05 s, is not", () => {
    const with1 = (a, b) => rd([...upAt(18), ["left", F.escapes[0][0] + a, F.escapes[0][0] + b, 90]]).described.rests[0].up;
    return with1(-1.995, -1.985) === false && with1(-0.065, -0.055) === false && with1(-2.02, -2.01) === true && with1(-0.04, -0.03) === true && with1(-1, -0.99) === false;
});
ok("!! ...a rest with 40 records is read and one with 39 is not, and then YE is NOT READ: fewer than its 21", () => {
    const t = F.escapes[0][0], cutTo = (k) => (u) => u >= t - 2 - 1e-6 && u < t - 0.05 - (k - 0.5) * PAINT_DT + 1e-6, a = rd(upAt(21), cutTo(40)), b = rd(upAt(21), cutTo(39));
    return a.described.rests[0].recs === 40 && b.described.rests[0].recs === 39 && b.described.rests[0].up === null && a.rows.find((r) => r.id === "YE").read.includes("of 21 rests") && st(b, "YE") === "NOT READ";
});
const noneT = F.escapes.filter((e) => e[3] === "NONE").map((e) => e[0]), fromBefore = noneT.map((t) => ["left", begin(Y.ballAt(t)) - 0.5, t + 0.5]);
ok("!! YN: the hold at all 4 of NONE's rests began in the ball before, X's: HELD; one that began in NONE's own ball: MISSED; one that began two balls before, in a ball of X's too: MISSED", () => {
    const own = [...fromBefore.slice(1), ["left", noneT[0] - 3, noneT[0] + 0.5]], two = [...fromBefore.slice(1), ["left", begin(Y.ballAt(noneT[0]) - 1) - 0.5, noneT[0] + 0.5]];
    return st(rd(fromBefore), "YN") === "HELD" && st(rd(own), "YN") === "MISSED" && st(rd(two, null, { ...F, players: F.players.map((p, i) => (i === Y.ballAt(noneT[0]) - 2 ? "X" : p)) }), "YN") === "MISSED";
});
ok("...and when the ball before is not X's it is MISSED; with one of the 4 rests not read it is NOT READ", () => {
    const b = Y.ballAt(noneT[0]) - 1, other = { ...F, players: F.players.map((p, i) => (i === b ? "SCRIPTED" : p)) };
    return F.players[b] === "X" && st(rd(fromBefore, null, other), "YN") === "MISSED" && st(rd(fromBefore, (u) => u > noneT[1] - 2.2 && u < noneT[1] - 0.05), "YN") === "NOT READ";
});
const pulse = (k, { r = [0.04, 0.24], l = null, lv = 70, before = [] } = {}) => { const t = F.pulses[k][0]; return [...before, ["right", t + r[0], t + r[1]], ...(l ? [["left", t + l[0], t + l[1], lv]] : [])]; };
ok("!! YP: the right UP and the left still at 3 of 4 pulses holds it, at 2 of 4 misses it", () => { const both = (k) => pulse(k, { l: [0.04, 0.24] }), one = (k) => pulse(k); return st(rd([...one(0), ...one(1), ...one(2), ...both(3)]), "YP") === "HELD" && st(rd([...one(0), ...one(1), ...both(2), ...both(3)]), "YP") === "MISSED"; });
ok("...the left may move by less than a tenth of its swing (5.05 degrees), not by that much; the right must come UP by 0.25 s, and one that was UP before did not come up", () => {
    const h = (o) => rd(pulse(0, o)).described.pulses[0].held, t = F.pulses[0][0];
    return h({ l: [0.04, 0.24], lv: 115.46 }) === true && h({ l: [0.04, 0.24], lv: 115.44 }) === false && h({ r: [0.245, 0.4] }) === true && h({ r: [0.26, 0.4] }) === false && h({ before: [["right", t - 1, t + 0.1]] }) === false && J(["right", "rightBefore"].map((k) => rd(pulse(0, { before: [["right", t - 1, t + 0.1]] })).described.pulses[0][k])) === "[false,true]";
});
ok("!! ...a pulse sent with the left UP already is not judged; with 2 judged YP is read, with 1 it is NOT READ", () => {
    const upB = (k) => ["left", F.pulses[k][0] - 1, F.pulses[k][0] + 0.5], all = [0, 1, 2, 3].flatMap((k) => pulse(k)), a = rd([...all, upB(0), upB(1)]), b = rd([...all, upB(0), upB(1), upB(2)]);
    return st(a, "YP") === "HELD" && a.described.pulses.filter((p) => p.judged).length === 2 && st(b, "YP") === "NOT READ" && rd(all, (u) => Math.abs(u - F.pulses[0][0]) < 0.8).described.pulses[0].judged === false && rd(all, (u) => u > F.pulses[0][0] - 0.8 && u < F.pulses[0][0]).described.pulses[0].judged === false;
});

console.log("\nthe words, and what is described");
const W4 = Y.WORDS_Y, w = (o) => Y.wordsY(Y.ROW_IDS_Y.map((id) => ({ id, status: o[id] || "HELD" })));
ok("!! the words are the register's four lines", [W4.gone, W4.link, W4.other, W4.no].every((x) => text.includes("`" + x + "`")) && new Set(Object.values(W4)).size === 4);
ok("!! ...in its order: Y0 first, then YL missed, then YR; no other row moves them", w({ Y0: "MISSED" }) === W4.gone && w({ YL: "MISSED", YR: "NOT READ" }) === W4.no && w({ YR: "MISSED" }) === W4.other && w({ YR: "NOT READ" }) === W4.other && w({}) === W4.link && w({ YS: "MISSED", YE: "MISSED", YN: "MISSED", YP: "MISSED" }) === W4.link);
ok("described: a player's share counts a hold's part in each ball to that ball's player; the longest hold; X's holds that end with the ball", () => {
    const b = of("X").find((i) => F.players[i + 1] === "NONE"), len = (i) => F.finals[i] - begin(i), tot = (p) => F.players.reduce((s, q, i) => s + (q === p ? (i ? len(i) : 25) : 0), 0);
    const R = rd([["left", F.finals[b] - 3, F.finals[b] + 2], ["left", begin(b) + 0.5, begin(b) + 2.7]]).described, X2 = of("X").find((i) => i !== b), R2 = rd([["left", F.finals[X2] - 3, F.finals[X2] + 0.3], ["right", begin(X2) + 1, begin(X2) + 4]]).described;
    return Math.abs(R.tooLongShare.X[0] - 5.2 / tot("X")) < 0.0011 && Math.abs(R.tooLongShare.NONE[0] - 2 / tot("NONE")) < 0.0011 && R.tooLongShare.SCRIPTED[0] === 0 && Math.abs(R.longestS[0] - 4.99) < 0.02 && R.longestS[1] === 0 && R.xTooLong === 2 && R.xEndWithBall === 0 && R2.xEndWithBall === 1 && Math.abs(R2.longestS[1] - 2.99) < 0.02;
});
ok("described: at each rest the left's angle and how long it had been UP; another log of ours: its records and too long holds by side", () => { const R = rd([["left", F.escapes[0][0] - 4, F.escapes[0][0] + 1, 71.5]]).described; return R.rests.length === 21 && R.rests[0].angle === 71.5 && Math.abs(R.rests[0].heldForS - 4) < 0.02 && R.rests[1].angle === 120.5 && R.rests[1].heldForS === null && J(Y.otherLog(cols([[1, 70], [1.4, 70], [1.8, 70], [2.2, 70], [2.6, 70], [3, 70], [3.1, 120.5]]))) === J({ recs: 7, tooLong: [1, 0] }); });
ok("the extract is a line a record: time, both angles, the lowest ball; nothing where there is none", () => { const c = cols([[1.23456, 70.126, -120.5, 288.96, 1753.04]]); c.t.push(2); c.la.push(120.5); c.ra.push(-70); c.x.push(null); c.y.push(null); return J([...Y.extractLines(c)]) === J(["t,left,right,x,y", "1.2346,70.13,-120.5,289,1753", "2,120.5,-70,,"]); });

console.log("\nthe model, and two modelled flights");
ok("the link: single changes arrive; of a pair the left is lost and the right arrives; the lost one stays lost until the next left datagram", () => {
    const l = new Y.NewestOnly(1), a = []; for (const q of [[true, false], [false, true], [false, false], [true, false], [false, false]]) a.push([...l.step(q)].map(Number).join(""));
    const k = new Y.NewestOnly(0); return a.join(" ") === "10 11 10 10 00" && J(k.step([true, true])) === "[true,true]" && J(k.step([false, false])) === "[false,false]";
});
await pool;
const res = Object.fromEntries(got), line = (p, q) => res[J({ line: [p, q] })];
const regLines = [...text.matchAll(/^\| (X|SCRIPTED) \| ([0-9.]+) \| ([0-9.]+) \| (\d+), ([0-9.]+) \|$/gm)].map((m) => ({ player: m[1], pLost: +m[2], meanS: +m[3], times: +m[4], share: +m[5] }));
ok("!! the register's model table comes out again, line for line (120 balls each; the share to its two or three places)", regLines.length === 5 && regLines.every((r) => { const g = line(r.player, r.pLost); return g && g.balls === 120 && g.meanS === r.meanS && g.times === r.times && Math.abs(g.share - r.share) <= (r.share > 0.01 ? 0.005 : 0.0005); }), regLines.map((r) => J(line(r.player, r.pLost))).join(" "));
const A = res[J({ lost: true })], B = res[J({ lost: false })];
ok("!! a modelled flight whose link loses the left of every pair: all seven rows HELD, and the words name the link", A && !A.failed && A.rows.every((r) => r.status === "HELD") && A.words === W4.link && A.drains === 120, A && (A.failed || A.rows.map((r) => `${r.id} ${r.status}: ${r.read}`).join("; ")));
ok("!! the same flight through a link that loses nothing: Y0 HELD, no hold too long on either side, YL, YE, YN and YP MISSED, YR NOT READ, and the words say no", B && !B.failed && J(B.rows.map((r) => r.status)) === J(["HELD", "MISSED", "NOT READ", "HELD", "MISSED", "MISSED", "MISSED"]) && B.words === W4.no && Object.values(B.described.tooLong).flat().every((v) => v === 0), B && (B.failed || B.rows.map((r) => `${r.id} ${r.status}`).join("; ")));

console.log("\npurity");
const srcY = fs.readFileSync(path.join(ENG, "brain/vpxLoopY.mjs"), "utf8");
ok("!! brain/vpxLoopY.mjs imports no Node built-in, uses no clock, no chance of the machine's and no process", !/"node:|require\(|import\(|Date\.|Math\.random|performance|process\./.test(srcY.replace(/^\s*\/\/.*$/gm, "")));
ok("the files of the round are ASCII", ["brain/vpxLoopY.mjs", "brain/VPX_LOOP_Y_WIP.md", "tools/ship/vpxLoopY.mjs", "tools/ship/vpxLoopY-selfcheck.mjs", "tools/ship/vpxLoopYRun-selfcheck.mjs"].every((f) => !/[^\x00-\x7F]/.test(fs.readFileSync(path.join(ENG, f), "utf8"))));
ok("reading leaves its input as it was", () => { const c = paint(upAt(3)), h = () => createHash("sha256").update(J([c.t.length, c.la, c.ra])).digest("hex"), a = h(); Y.readingY(c); return h() === a; });

console.log(fails ? `\n${fails} FAILED of ${n}` : `\nall ${n} checks pass`);
process.exitCode = fails ? 1 : 0;
}
