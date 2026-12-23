#!/usr/bin/env node
// WebGLEngine/tools/ship/vpxLoopZ-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). The PURE gate of round Z (brain/VPX_LOOP_Z_WIP.md, registered at 49f34b599, amended at 8768d3cf2,
// both before any code). Run: node tools/ship/vpxLoopZ-selfcheck.mjs   (a second). Its Run gate is tools/ship/vpxLoopZRun-selfcheck.mjs.
//
// IT STARTS NOTHING AND SAYS NOTHING ABOUT VPX: the register and its numbers, the datagram, a link in arithmetic that keeps only the newest datagram, the link test's reading, UNASKED, the seconds to the
// first rescue, the rows and the words, all on records made here.
//
// SABOTAGES (50, each one edit of brain/vpxLoopZ.mjs in a worktree of its own; red counts in brackets; the runs with no edit were green):
//   the datagram: P01 LaunchBall not named (1), P02 LaunchBall always down (1), P03 the left named alone when wanted (2). The link test: P04 STUCK read at the release (3), P05 UP before the press counts (1),
//   P06 UP after the release counts (1), P07 no late record read as not stuck (1), P08 every pair complete (1), P09 a flipper that never came up let pass (6), P10 a stuck one let pass (6), P11 unfinished
//   pairs counted (2), P12 the old pairs not needed (1), P13 the new not needed (1), P14 the old way judged (1). UNASKED: P15 wanting not read at a record (2), P16 marks ignored (1, after the mend below),
//   P17 any length (2), P18 no grace (3), P19 no player needed (1), P20 one stretch over two balls (1), P21 gaps ignored (1), P22 all time counted (1), P23 the share of all time (2), P24 the left for both
//   (7). The first rescue: P25 the last one (1), P26 carried to the next ball (1), P28 longer than the ball lived (1). The rows: P29 and P34 and P44 a bound one off (1 each), P30, P31 (2 each) and P33 (1) a
//   minimum dropped, P32 only the left's sticking (1), P35 ZU not needed (1), P36 to P39 the wrong seconds for Z1 to Z4 (1 each), P40 SCRIPTED's Round W for X (1), P41 anyone's escapes (1), P42 escapes
//   anywhere (1), P43 escapes for balls (1), P48 every ball counted (1), P49 level is longer (2), P50 the reason for NOT READ (1, after the mend below), P51 a digit of Round W's (1). The words: P45 not read
//   is lost (1), P46 no line for the link (1), P47 none for UNASKED (1).
//   FOUND: P16 and P50 were 0 red at first (nothing pressed between two records; no check read the reason) and have checks now. P27 took away a second 60 s limit that changed nothing: the line is gone.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import * as V from "../../brain/vpxLoop.mjs";
import * as W from "../../brain/vpxLoopW.mjs";
import * as Z from "../../brain/vpxLoopZ.mjs";
import * as P from "../../brain/vpxProbe.mjs";
import { TABLE_VPX } from "../../brain/vpxLoop.mjs";

const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), J = JSON.stringify;
let n = 0, fails = 0;
const ok = (name, cond, detail) => { n++; try { if (typeof cond === "function") cond = cond(); } catch (e) { cond = false; detail = "threw: " + e.message; } if (!cond) fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "  (" + detail + ")" : ""}`); };
const sha = (s) => createHash("sha256").update(s).digest("hex");

console.log("1. the register and its numbers");
const regAll = fs.readFileSync(path.join(ENG, Z.REGISTRATION_Z.file), "utf8"), cutAt = regAll.indexOf("\n## 6."), reg = cutAt < 0 ? regAll : regAll.slice(0, cutAt + 1);
ok("!! the register is the committed text (sha256 as at 8768d3cf2, up to its section 6) -- not edited after the code", sha(reg) === "44587e2e7c55730887cb04447300483eedc34132e70c816282c6cb1c26f4db8d" && Z.REGISTRATION_Z.sha256 === sha(reg) && Z.REGISTRATION_Z.commit === "8768d3cf2");
ok("!! the rows and forecasts are the register's own table, in its order", () => {
    const ids = [...reg.matchAll(/^\| (Z[0-9A-Z]) \| /gm)].map((m) => m[1]);
    return J(ids) === J(Z.ROW_IDS_Z) && Z.ROW_IDS_Z.every((id) => { const l = reg.split("\n").find((x) => x.startsWith(`| ${id} |`)), f = Z.FORECAST_Z[id]; return l.endsWith(typeof f === "object" ? `| LONGER ${f.LONGER}, CANNOT ${f.CANNOT}, SHORTER ${f.SHORTER} |` : `| ${f} |`); });
});
ok("!! the link's and the test's numbers, UNASKED's, the bounds and the minimums", () => J(Z.LINK_Z) === J({ repeatMs: 100, pairs: 20, pressMs: 400, releaseMs: 600, settleMs: 200, readAfterMs: 400 }) && J(Z.UNASKED_Z) === J({ longerS: 0.5, graceS: 0.2, gapS: 0.5 }) && J(Z.BOUNDS_Z) === J({ ZA: 5, ZU: 3, ZR: 3 }) && J(Z.MIN_Z) === J({ ZA: 20, ZB: 20, ZU: 60 }));
ok("!! the words are the register's own", () => [...Object.values(Z.Z1_WORDS).slice(0, 1), "THE MENDED LINK STILL LOSES A FLIPPER ON VPX; NO BALL WAS PLAYED", "A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED", "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE", "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED"].every((w) => reg.includes("`" + w + "`")) && Z.Z1_WORDS.SHORTER.endsWith(" SHORTER THAN THE SCRIPT") && Z.Z1_WORDS.CANNOT.endsWith(" CANNOT BE TOLD APART FROM THE SCRIPT"));
const mean = (v) => v.reduce((a, b) => a + b, 0) / v.length, RW = Z.ROUND_W_S;
ok("!! Round W's seconds are the record's, as copied (sha256), and give the register's medians and means", sha(J([RW.SCRIPTED, RW.X])) === "6321784c74a3dd9b23fb4601ae9016068f8228892144d6b115a5cd184ebda821" && RW.X.length === 40 && RW.SCRIPTED.length === 40 && Math.abs(V.median(RW.X) - 15.89) < 0.006 && Math.abs(mean(RW.X) - 16.62) < 0.006 && Math.abs(V.median(RW.SCRIPTED) - 18) < 0.006 && Math.abs(mean(RW.SCRIPTED) - 21.44) < 0.006);

console.log("\n2. the datagram, and a link that keeps only the newest");
const LB = P.actionBit("LeftFlipper"), RB = P.actionBit("RightFlipper"), PB = P.actionBit("LaunchBall"), eight = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [!!(k & 1), !!(k & 2), !!(k & 4)]);
ok("!! every datagram names all three, with the state wanted of each, and nothing else (all eight states)", () => eight.every((w, k) => { const m = P.decodeStateMsg(Z.wholeMsg(k + 1, w)); return m.version === 1 && m.sequence === k + 1 && m.actionMask === (LB | RB | PB) && m.actionState === ((w[0] ? LB : 0n) | (w[1] ? RB : 0n) | (w[2] ? PB : 0n)) && m.stateMask === 0; }));
// The link in arithmetic: datagrams collect between two passes; a pass applies the newest one alone.
const applyTo = (s, bytes) => { const m = P.decodeStateMsg(bytes); [LB, RB].forEach((b, i) => { if (m.actionMask & b) s[i] = (m.actionState & b) !== 0n; }); };
let seed = 12345; const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648);
const drive = (mended) => {
    const s = [false, false], want = [false, false]; let box = null, wrong = 0, q = 0;
    for (let i = 0; i < 4000; i++) {
        const next = [rnd() < 0.5, rnd() < 0.5], was = [...want]; want[0] = next[0]; want[1] = next[1];
        if (mended) box = Z.wholeMsg(++q, [...want, false]); else for (const k of [0, 1]) if (want[k] !== was[k]) box = P.actionMsg(++q, k ? "RightFlipper" : "LeftFlipper", want[k]);
        if (rnd() < 0.6 && box) { applyTo(s, box); box = null; if (s[0] !== want[0] || s[1] !== want[1]) wrong++; }
    }
    return wrong;
};
const wNew = drive(true), wOld = drive(false);
ok("!! with only the newest datagram kept, the flippers are what we want after EVERY pass; the old way leaves one wrong after many", wNew === 0 && wOld > 400, `wrong passes: the new way ${wNew}, the old way ${wOld}`);

console.log("\n3. the link test's reading");
const UP = { left: TABLE_VPX.left.end, right: TABLE_VPX.right.end }, DN = { left: TABLE_VPX.left.start, right: TABLE_VPX.right.start };
/** Records every 10 ms, each side UP from a to b (ms). */
const recsOf = (l, r, to = 1000, from = 0) => { const out = []; for (let t = from; t <= to; t += 10) out.push({ tMs: t, la: l && t >= l[0] && t < l[1] ? UP.left : DN.left, ra: r && t >= r[0] && t < r[1] ? UP.right : DN.right }); return out; };
const pair = (l, r, to, from) => Z.readPairZ(recsOf(l, r, to, from), 0, 400);
ok("!! a good pair: both came up, neither stuck", () => { const p = pair([50, 450], [50, 450]); return J(p) === J({ came: [true, true], stuck: [false, false], complete: true }) && !Z.pairFaulty(p); });
ok("!! STUCK is read 400 ms after the release: UP until 790 ms is not, until 810 ms is; each side by itself", () => !pair([50, 790], [50, 450]).stuck[0] && pair([50, 810], [50, 450]).stuck[0] && !pair([50, 810], [50, 450]).stuck[1] && pair([50, 450], [50, 810]).stuck[1] && Z.pairFaulty(pair([50, 450], [50, 810])));
ok("!! CAME UP is read between the press and the release only: a flipper that rises after the release did not come up for this press, nor one that was up before it", () => !pair([450, 700], [50, 450]).came[0] && Z.pairFaulty(pair([450, 700], [50, 450])) && !pair([-100, 0], [50, 450], 1000, -100).came[0] && !pair([50, 450], null).came[1] && Z.pairFaulty(pair([50, 450], null)));
ok("!! a pair with no record 400 ms after its release is not complete, and its STUCK is not known", () => { const p = pair([50, 900], [50, 450], 790); return !p.complete && p.stuck[0] === null && p.stuck[1] === null; });
const good = { came: [true, true], stuck: [false, false], complete: true }, stuckL = { came: [true, true], stuck: [true, false], complete: true }, lostR = { came: [true, false], stuck: [false, false], complete: true }, both = { came: [true, true], stuck: [true, true], complete: true }, half = { came: [false, true], stuck: [null, null], complete: false };
const fill = (k, ...x) => [...x, ...Array(k - x.length).fill(good)];
ok("!! the counts: complete pairs only, and each kind of loss", () => J(Z.linkCounts(fill(8, stuckL, lostR, both, half))) === J({ complete: 7, faulty: 3, stuckLeft: 2, stuckRight: 1, stuckBoth: 1, noLeft: 0, noRight: 1 }) && Z.linkCounts(null).complete === 0);
ok("!! may a ball be played: yes with 20 good new pairs whatever the old way does; not with one loss; not with 19 pairs of either way, or with no test", () => {
    const L = (o, m) => ({ old: o, mended: m });
    return Z.linkVerdict(L(Array(20).fill(stuckL), fill(20))) === null && Z.linkVerdict(L(fill(20), fill(20))) === null && Z.linkVerdict(L(fill(20), fill(20, stuckL))) === Z.LOST && Z.linkVerdict(L(fill(20), fill(20, lostR))) === Z.LOST
        && Z.linkVerdict(L(fill(20), fill(19))) === Z.NOT_TESTED && Z.linkVerdict(L(fill(19), fill(20))) === Z.NOT_TESTED && Z.linkVerdict(L(fill(20), fill(20, half))) === Z.NOT_TESTED && Z.linkVerdict(null) === Z.NOT_TESTED && Z.linkVerdict(L(fill(2), fill(2)), 2) === null && reg.includes(`ended: ${Z.LOST}`) && reg.includes(`ended: ${Z.NOT_TESTED}`);
});

console.log("\n4. UNASKED");
/** A watch over 10 ms records from 0 to `to` s: up(t) and held(t) give [left, right]; who(t) the player; skip(t) leaves a record out. */
const watchOf = (up, held, { to = 6, who = () => "X", ball = () => 0, skip = () => false } = {}) => {
    const w = new Z.UnaskedWatch(); let was = [false, false];
    for (let k = 0; k <= to * 100; k++) { const t = k / 100; if (skip(t)) continue; const u = up(t), h = held(t); w.step({ t, la: u[0] ? UP.left : DN.left, ra: u[1] ? UP.right : DN.right }, was, who(t), ball(t)); h.forEach((x, i) => { if (x !== was[i]) w.mark(i, t); }); was = h; }
    w.finish(); return w;
};
const no = () => [false, false], span = (a, b, i = 0) => (t) => { const x = t >= a && t < b; return i ? [false, x] : [x, false]; };
ok("!! a flipper that follows what is wanted is never UNASKED, however long it is wanted", () => watchOf(span(1, 4), span(0.98, 3.97)).found.length === 0);
ok("!! UP with nothing wanted: 0.5 s is not UNASKED, more than 0.5 s is one stretch, with its side, length, player and ball", () => watchOf(span(1, 1.51), no).found.length === 0 && J(watchOf(span(1, 1.6), no).found) === J([{ side: "left", t0: 1, s: 0.59, player: "X", ball: 0 }]) && J(watchOf(span(1, 3, 1), no).found.map((x) => [x.side, x.s])) === J([["right", 1.99]]));
ok("!! after a release the first 0.2 s are the flipper's own: still UP 0.7 s after it is not UNASKED, 0.75 s after it is", () => watchOf(span(1, 2.7), span(1, 2)).found.length === 0 && watchOf(span(1, 2.75), span(1, 2)).found.length === 1);
ok("!! wanting it again ends the stretch, and a press shorter than a record counts as wanting", () => { const h = (t) => [t >= 3 && t < 3.01, false], w = watchOf(span(1, 5), h).found; return w.length === 2 && Math.abs(w[0].s - 2) < 0.02 && Math.abs(w[1].t0 - 3.21) < 0.011; });
ok("!! a press that begins and ends between two records counts as wanting, by its mark alone", () => { const w = new Z.UnaskedWatch(); for (let k = 0; k <= 90; k++) { w.step({ t: k / 100, la: UP.left, ra: DN.right }, [false, false], "X", 0); if (k === 45) w.mark(0, 0.45); } return w.finish().length === 0; });
ok("!! the other flipper's being wanted does not excuse this one", () => watchOf(span(1, 3, 0), (t) => [false, t > 0.5]).found.length === 1);
ok("!! only a ball in play is watched: no player, no stretch and no time; a new ball starts a new stretch", () => { const a = watchOf(span(0, 7), no, { who: () => null }), b = watchOf(span(0, 7), no, { ball: (t) => (t < 3 ? 0 : 1), who: (t) => (t < 3 ? "X" : "NONE") }); return a.found.length === 0 && a.watchedS === 0 && J(b.found.map((x) => [x.player, x.ball])) === J([["X", 0], ["NONE", 1]]) && Math.abs(b.watchedS - 6) < 0.02; });
ok("!! a gap of more than 0.5 s between two records ends a stretch and is not counted as play", () => { const w = watchOf(span(0, 7), no, { skip: (t) => t > 2 && t < 2.6 }); return w.found.length === 2 && Math.abs(w.watchedS - 5.4) < 0.03; });
ok("a flipper halfway, or an angle that could not be read, is not UP", () => { const w = new Z.UnaskedWatch(), h = (UP.left + DN.left) / 2; for (let k = 0; k < 200; k++) w.step({ t: k / 100, la: h, ra: -999 }, [false, false], "X", 0); return w.finish().length === 0 && J(w.shares().X) === J([0, 0]); });
ok("!! each player's share of the time in play with a flipper UP", () => { const s = watchOf(span(0, 3), no, { who: (t) => (t < 4 ? "X" : "SCRIPTED") }).shares(); return Math.abs(s.X[0] - 0.75) < 0.01 && s.X[1] === 0 && J(s.SCRIPTED) === J([0, 0]) && s.NONE === null; });

console.log("\n5. a ball's seconds to its first rescue");
ok("!! the FIRST rescue ends it, whatever comes after; a ball with none keeps its seconds; the next ball starts clean; never more than it lived or than 60 s", () => { const c = new Z.CutClock(); c.rescued(7.5, "pulse"); c.rescued(12, "escape"); const a = c.of(30), b = c.of(20); c.rescued(61, "kick"); const d = c.of(60); c.rescued(9, "kick"); const e = c.of(8.9); return J([a, b, d, e]) === J([{ cutS: 7.5, rescuedBy: "pulse" }, { cutS: 20, rescuedBy: null }, { cutS: 60, rescuedBy: "kick" }, { cutS: 8.9, rescuedBy: "kick" }]); });

console.log("\n6. the rows and the words");
const balls = (player, secs, cuts = secs) => secs.map((s, i) => ({ i, player, end: "drain", inPlayS: s, cutS: cuts[i] }));
const ramp = (a, d, k = 20) => Array.from({ length: k }, (_, i) => a + i * d), lo = ramp(2, 0.1), hi = ramp(45, 0.5), mid = ramp(14, 0.4);
const base = ({ x = hi, s = lo, none = lo, xc = x, sc = s, nc = none } = {}) => ({ startup: { startupDoneMs: 100, unpauseMs: 300 }, tickGapsMs: [10, 10, 10], channel: { sentMs: 300, answeredMs: 1300 }, kickErrs: [], asks: [], kicks: [], pulses: [], escapes: [], lastT: 100, gameLines: [], behind: null,
    balls: [...balls("X", x, xc), ...balls("SCRIPTED", s, sc), ...balls("NONE", none, nc)], ended: "balls", jobSeconds: 1000, link: { old: fill(20, stuckL, stuckL, lostR, both, stuckL), mended: fill(20) }, unasked: [], watchedS: 600 });
const rows = (r) => Z.scoreRowsZ(r), st = (r, id) => rows(r).find((x) => x.id === id).status, rd = (r, id) => rows(r).find((x) => x.id === id).read, words = (r) => Z.wordsZ(rows(r), r), w_ = (f, o) => { const r = base(o); f(r); return r; };
const U3 = (k, p = "X") => Array.from({ length: k }, () => ({ side: "left", t0: 1, s: 2, player: p, ball: 0 }));
ok("!! a whole record: every row read, in the register's order", () => J(rows(base()).map((r) => r.id)) === J(Z.ROW_IDS_Z) && rows(base()).every((r) => J(r.forecast) === J(Z.FORECAST_Z[r.id]) && r.status !== "NOT READ") && st(base(), "Z1") === "LONGER" && ["Z0", "ZC", "ZA", "ZB", "ZU", "ZN", "Z2", "Z3", "ZR", "ZT"].every((id) => st(base(), id) === "HELD") && st(base(), "Z4") === "MISSED", J(rows(base()).map((r) => [r.id, r.status])));
ok("!! ZA at five faulty old pairs, not at four, and not read on 19", () => st(w_((r) => { r.link.old = fill(20, stuckL, stuckL, lostR, both); }), "ZA") === "MISSED" && st(w_((r) => { r.link.old = fill(19, stuckL, stuckL, stuckL, stuckL, stuckL); }), "ZA") === "NOT READ" && /5 of 20/.test(rd(base(), "ZA")));
ok("!! ZB misses on one loss of either kind and is not read on 19; its words say no ball was played, and stand before the count of balls", () => { const a = w_((r) => { r.link.mended = fill(20, stuckL); r.balls = []; r.ended = Z.LOST; }), b = w_((r) => { r.link.mended = fill(20, lostR); r.balls = []; }); return st(a, "ZB") === "MISSED" && st(b, "ZB") === "MISSED" && words(a) === "THE MENDED LINK STILL LOSES A FLIPPER ON VPX; NO BALL WAS PLAYED" && st(w_((r) => { r.link.mended = fill(19, stuckL); }), "ZB") === "NOT READ"; });
ok("!! no link test: ZA and ZB NOT READ, and the words are ZN's with how the job ended, never the link's", () => { const r = w_((x) => { x.link = null; x.balls = []; x.watchedS = 0; x.ended = Z.NOT_TESTED; }); return st(r, "ZA") === "NOT READ" && st(r, "ZB") === "NOT READ" && words(r) === "TOO FEW BALLS WERE PLAYED TO ASK (NONE 0, SCRIPTED 0, X 0 per player; ended: the link test was not run)"; });
ok("!! ZU at three stretches, not at four, and not read under 60 s of play; unless it HELD, Z1 and Z2 are not read and no player is judged", () => { const four = w_((r) => { r.unasked = U3(4); }), few = w_((r) => { r.watchedS = 59; }); return st(w_((r) => { r.unasked = U3(3); }), "ZU") === "HELD" && st(four, "ZU") === "MISSED" && st(few, "ZU") === "NOT READ" && [four, few].every((r) => st(r, "Z1") === "NOT READ" && st(r, "Z2") === "NOT READ" && words(r) === "A FLIPPER STILL STOOD UP UNASKED IN PLAY; NO PLAYER WAS JUDGED") && st(four, "Z3") === "HELD" && /X 4/.test(rd(four, "ZU")); });
ok("!! ZN at 20 a player ended by drain or limit; 19, or 20 with one booked still, is not enough, and then Z1 to ZR are not read", () => { const a = w_((r) => { r.balls.pop(); }), b = w_((r) => { r.balls[0].end = "still"; }), c = w_((r) => { r.balls[0].end = "limit"; }); return [a, b].every((r) => st(r, "ZN") === "MISSED" && ["Z1", "Z2", "Z3", "Z4", "ZR"].every((id) => st(r, id) === "NOT READ") && words(r).startsWith("TOO FEW BALLS WERE PLAYED TO ASK (")) && st(c, "ZN") === "HELD"; });
ok("!! Z1 is read on the seconds to the first rescue, not on those as booked, and gives its three words", () => {
    const rescuedX = base({ x: hi, xc: lo, s: mid }), level = base({ x: mid, s: mid }), best = base({ x: hi, s: mid });
    return st(rescuedX, "Z1") === "SHORTER" && words(rescuedX) === Z.Z1_WORDS.SHORTER && st(level, "Z1") === "CANNOT" && words(level) === Z.Z1_WORDS.CANNOT && st(best, "Z1") === "LONGER" && words(best) === Z.Z1_WORDS.LONGER && st(base({ x: mid, s: hi, sc: lo }), "Z1") === "LONGER";
});
ok("!! Z2 is X above NONE on the same seconds: level is a miss", () => st(base({ x: hi, xc: lo }), "Z2") === "MISSED" && st(base({ x: mid }), "Z2") === "HELD" && st(base({ x: mid, none: hi, nc: lo }), "Z2") === "HELD");
ok("!! Z3 and Z4 are read on the seconds as booked, each player against itself in Round W", () => st(base({ x: hi, xc: lo }), "Z3") === "HELD" && st(base({ x: mid }), "Z3") === "MISSED" && st(base({ s: hi, sc: lo }), "Z4") === "HELD" && st(base({ s: mid }), "Z4") === "MISSED");
ok("!! Z3 and Z4 use the right player's Round W seconds: Round W's own balls against themselves give the middle ranks", () => { const r = base({ x: [...RW.X], s: [...RW.SCRIPTED], none: ramp(2, 0.1, 40) }); return /mean ranks 40\.5 \/ 40\.5/.test(rd(r, "Z3")) && /mean ranks 40\.5 \/ 40\.5/.test(rd(r, "Z4")); });
const esc = (ball, player = "X", x = 289) => ({ player, ball, x, y: 1753, freed: true });
ok("!! ZR counts X's balls with an escape at the left base: three HELD, four MISSED; two escapes in one ball are one; another player's, or elsewhere, none", () => st(w_((r) => { r.escapes = [esc(1), esc(1), esc(2), esc(3), esc(4, "SCRIPTED"), esc(5, "X", 585)]; }), "ZR") === "HELD" && st(w_((r) => { r.escapes = [1, 2, 3, 4].map((b) => esc(b)); }), "ZR") === "MISSED");
ok("!! Z0 missed: nothing else but ZT is read, and the words", () => { const r = w_((x) => { x.startup.unpauseMs = null; }); return st(r, "Z0") === "MISSED" && Z.ROW_IDS_Z.slice(1, -1).every((id) => st(r, id) === "NOT READ") && st(r, "ZT") === "HELD" && rd(r, "ZA") === "Z0 missed" && words(r) === "THE LOOP NEVER REACHED A GAME THAT WAS AWAKE"; });
ok("!! ZC missed: the same from ZA on, and the words", () => { const r = w_((x) => { x.channel.answeredMs = null; }); return st(r, "Z0") === "HELD" && st(r, "ZC") === "MISSED" && Z.ROW_IDS_Z.slice(2, -1).every((id) => st(r, id) === "NOT READ") && words(r) === "OUR SCRIPT DOES NOT HEAR AN ASK ON THIS VPX; NO BALL WAS JUDGED"; });
ok("ZT at 3,600 s", () => st(w_((r) => { r.jobSeconds = 3600; }), "ZT") === "HELD" && st(w_((r) => { r.jobSeconds = 3601; }), "ZT") === "MISSED");
ok("scoring leaves the record as it was, and Round W's own rows can still be read from it", () => { const r = base(), a = J(r); rows(r); return J(r) === a && W.scoreRowsW({ ...r, measures: null }).length === 13; });
ok("the module says nothing outside ASCII and imports no Node built-in", () => { const s = fs.readFileSync(path.join(ENG, "brain/vpxLoopZ.mjs"), "utf8"); return /^[\x00-\x7F]*$/.test(s) && !/from "node:/.test(s); });

console.log(fails ? `\n${fails} FAILED of ${n}` : `\n${n}/${n} checks pass`);
process.exit(fails ? 1 : 0);
