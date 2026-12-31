// WebGLEngine/brain/lplc2Output-selfcheck.mjs -- the gate of brain/lplc2Output.mjs (Part 165: what the recordings say an LPLC2 cell puts out at each size of a growing disc).
//
// It holds: the registered constants; the closed forms against a slow stepped calcium; the least squares against made-up answers and against tries nearby; each arm finding its own made-up outputs, constant and whole
// growth; the grids' ties; the raw sum, the shape, the words and the model's bins; the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31, 50 breaks of the library beside an UNBROKEN control that stayed green): 48 red by name, 2 equivalent.
//   constants (3): another bar for the miss, another for the whole, the bins 4-3-4 -> 1, 6c, 6, 6f. The closed forms (9): the rise ignored, equal to the leak, swapped with it, the afterglow's sign, its equal lag, a rise
//   kept beside it, after every bin, a bin early, bins that never end -> 2, 2b, 2c, 5. Least squares and the bent scale (8): negatives, the full set, weights, the handful, the 100, no bend, no Newton step, its slope
//   -> 3, 3b, 4, 4b, 5b. The arms (12): an unknown one let in, AFTERGLOW as LINEAR, the whole from one growth, K or the store tied to 110, the store not shared, or carried over, the drive without its log, ties to the last,
//   the shift ignored -> 5 to 5g. The words and the model (17): -> 6 to 7b.
//   GREEN, 2, both taken as equivalent. "Twins crash" (dividing by a pivot of nothing): exact twins give NaN, which the sign test drops, and near ones a set no better than one twin alone; 3b was sharpened with multiples and
//   it stayed green, so the guard is a belt and nothing here proves it. "Decay before lag" in the grid's
//   loops is EQUIVALENT on anything this gate can make: it differs only where two pairs tie exactly and an earlier pair does not, and all-zero traces tie every pair.
"use strict";
import fs from "node:fs";
import * as U from "./lplc2Output.mjs";
import * as D from "./lplc2Decay.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), all = (a, b, e) => a.length === b.length && a.every((x, i) => near(x, b[i], e)), tried = (f) => { try { return f(); } catch { return null; } }, refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, sum = (xs) => xs.reduce((a, b) => a + b, 0);
const r = U.OUTPUT165, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));

ok("1 the constants are Part 165's", r.bin === 0.25 && same(r.bins, [3, 4, 4]) && r.taus === D.DECAY155.taus && r.lags.length === 17 && r.lags[0] === 0 && r.lags[1] === 0.05 && r.lags[16] === 0.8 && r.fits === 5 && r.near === 10 && r.spread === 0.2 && r.half === 0.5 && r.widened === 0.1 && same(r.arms, ["LINEAR", "AFTERGLOW", "COMPRESSED", "TIRING"]) && same(r.expos, [2, 0.5, 0.1]) && r.peakStep === 0.01 && r.peakTo === 5);

// 2. the closed forms against a calcium stepped at a tenth of a millisecond: y(t) -> low-pass -> leak
const stepped = (y, tau, rise, at) => { const dt = 1e-4, out = []; let v = 0, c = 0, q = 0; for (let k = 0; q < at.length; k++) { while (q < at.length && at[q] <= k * dt + 1e-9) out[q++] = c; const x = y((k + 0.5) * dt); if (rise > 0) v += ((x - v) * dt) / rise; else v = x; c += (v - c / tau) * dt; } return out; };
const at = [0.1, 0.25, 0.6, 0.75, 1, 1.5, 3], pairs = [[1.7, 0.3], [1.2, 0], [0.5, 0.8], [0.8, 0.8]];
ok("2 an output switched on gives the stepped calcium, with a rise, without, slower than the leak, and equal to it; nothing before it starts", pairs.every(([tau, rise]) => all(at.map((t) => U.on165(t, tau, rise)), stepped(() => 1, tau, rise, at), 1e-3)) && U.on165(0, 1, 0.3) === 0 && U.on165(-1, 1, 0.3) === 0);
ok("2b an output dying away gives the stepped calcium through the leak alone", pairs.filter(([, l]) => l > 0).every(([tau, lag]) => all(at.map((t) => U.glow165(t, tau, lag)), stepped((t) => Math.exp(-t / lag), tau, 0, at), 1e-3)) && U.glow165(1, 1.7, 0) === 0 && U.glow165(-0.1, 1, 0.3) === 0);
const u3 = [30, 80, 50], of = (u, how) => U.basis165(at, u.length, how).map((row) => sum(row.map((x, j) => x * u[j]))), boxes = (t) => (t < 0.75 ? u3[Math.floor(t / 0.25)] : 0);
ok("2c a growth's bins follow each other for a quarter of a second each, then nothing -- or, for an afterglow, the last bin dying away with no rise", all(of(u3, { tau: 1.7, lag: 0.3 }), stepped(boxes, 1.7, 0.3, at), 2e-3) && all(of(u3, { tau: 1.7, lag: 0.3, glows: true }), stepped((t) => (t < 0.75 ? boxes(t) : 50 * Math.exp(-(t - 0.75) / 0.3)), 1.7, 0, at), 2e-3));

// 3. least squares
let seed = 5; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, B = Array.from({ length: 25 }, () => [rnd(), rnd(), rnd(), rnd()]), mul = (M, u) => M.map((row) => sum(row.map((x, j) => x * u[j]))), miss = (M, u, y, w = null) => sum(mul(M, u).map((x, i) => (x * (w ? w[i] : 1) - y[i]) ** 2));
const noisy = B.map(() => 10 * (rnd() - 0.35)), w = B.map(() => 0.2 + rnd()), best = U.nnls165(B, noisy), bestW = U.nnls165(B, noisy, w), stands = (u, wt) => u.every((x) => x >= 0) && Array.from({ length: 400 }, () => u.map((x) => Math.max(0, x + (rnd() - 0.5) * 0.4))).every((v) => miss(B, v, noisy, wt) >= miss(B, u, noisy, wt) - 1e-9);
ok("3 the least squares find a made-up answer, never go below 0, are beaten by nothing nearby, with weights or without, and give 0 when only a negative would do", all(U.nnls165(B, mul(B, [3, 0, 7, 1])), [3, 0, 7, 1], 1e-8) && stands(best, null) && stands(bestW, w) && !all(best, bestW, 1e-3) && best.some((x) => x === 0) && same(U.nnls165(B, B.map(() => -1)), [0, 0, 0, 0]) && refuses(() => U.nnls165([[1, 1, 1, 1, 1, 1, 1]], [1]), /a handful/), best.map((x) => x.toFixed(2)).join(" "));
ok("3b two bins no reading can tell apart do not break it", (() => { const u = tried(() => U.nnls165(B.map(([a]) => [a, a]), B.map(([a]) => 4 * a))); return u !== null && near(u[0] + u[1], 4, 1e-6); })() && [3, 7, 0.1, 0.7, 1.3].every((k) => { const M = B.map(([x, z]) => [x, k * x, z]), y = B.map(([x, z]) => 4 * x + z), u = U.nnls165(M, y); return u.every(Number.isFinite) && miss(M, u, y) < 1e-12; }));
ok("4 the bent scale keeps 0 and 100, lifts what lies between, and is no bend without end", U.bend165(0, 50) === 0 && near(U.bend165(100, 50), 100) && near(U.bend165(50, 50), 75) && U.bend165(37, Infinity) === 37);
const uB = [40, 0, 90, 30], yB = mul(B, uB).map((c) => U.bend165(c, 60)), nB = yB.map((y) => y + 6 * (rnd() - 0.5)), gB = U.bent165(B, nB, 60), cB = (u) => sum(mul(B, u).map((c, i) => (U.bend165(c, 60) - nB[i]) ** 2));
ok("4b outputs under a bent scale are found again, and with noise nothing nearby does better", all(U.bent165(B, yB, 60), uB, 1e-5) && Array.from({ length: 400 }, () => gB.map((x) => Math.max(0, x + (rnd() - 0.5) * 2))).every((v) => cB(v) >= cB(gB) - 1e-7));

// 5. each arm on traces it made itself
const T = U.readAt165(25), shapeU = [[50, 60, 70], [80, 75, 70, 60], [50, 40, 30, 20]], how = (arm) => ({ tau: 1.7, lag: 0.3, glows: arm === "AFTERGLOW" }), fine = Array.from({ length: 501 }, (_, i) => i / 100), peak = (u, arm) => Math.max(...mul(U.basis165(fine, u.length, how(arm)), u)), sized = (arm, to) => { const k = to / peak(shapeU.flat(), arm); return shapeU.map((g) => g.map((x) => x * k)); }, traces = (u, arm, K = Infinity) => u.map((g) => mul(U.basis165(T, g.length, how(arm)), g).map((c) => U.bend165(c, K)));
const flatEq = (a, b, e = 1e-5) => all(a.flat(), b.flat(), e);
for (const arm of ["LINEAR", "AFTERGLOW"]) { const u = sized(arm, 130), s = tried(() => U.solve165(arm, traces(u, arm), T, 1.7, 0.3)); ok(`5 ${arm} finds the outputs it was given and foretells their whole growth`, s !== null && flatEq(s.u, u) && s.miss < 1e-9 && near(s.whole, 130, 1e-6) && s.constant === null && s.fit.length === 3, s && s.whole.toFixed(3)); }
const uC = sized("COMPRESSED", 100), sC = tried(() => U.solve165("COMPRESSED", traces(uC, "COMPRESSED", 70), T, 1.7, 0.3));
ok("5b COMPRESSED finds its outputs and its K from the whole being 100, which the traces alone are not told", sC !== null && near(sC.constant, 70, 1e-4) && flatEq(sC.u, uC, 1e-4) && sC.miss < 1e-6 && near(sC.whole, 100, 1e-7), sC && `K ${sC.constant.toFixed(4)}`);
// TIRING, made by hand: a store of 1, each bin's drive taking its part of what is left
const empty = (drives, use) => { let left = 1; return drives.map((d) => { const go = left * (1 - Math.exp(-use * 0.25 * d)); left -= go; return go / (use * 0.25); }); }, use = 0.003, wholeOf = (k) => peak(empty(shapeU.flat().map((x) => x * k), use), "TIRING"); let lo = 0.1, hi = 20; for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (wholeOf(m) < 100) lo = m; else hi = m; }
const drives = shapeU.map((g) => g.map((x) => x * lo)), qT = drives.map((g) => empty(g, use)), sT = tried(() => U.solve165("TIRING", traces(qT, "TIRING"), T, 1.7, 0.3));
ok("5c TIRING finds its outputs, the drives behind them and how fast the store goes; each growth starts with a full store", sT !== null && near(wholeOf(lo), 100, 1e-6) && flatEq(sT.u, qT) && flatEq(sT.drives, drives, 1e-4) && near(sT.constant, use, 1e-5) && near(sT.whole, 100, 1e-6), sT && sT.constant.toFixed(6));
const st = U.store165(qT, use); ok("5d the store gives back the drives and what they put out end to end", flatEq(st.drives, drives, 1e-9) && all(st.wholeQ, empty(drives.flat(), use), 1e-9));
const low = traces(sized("LINEAR", 60), "LINEAR"); ok("5e where the whole cannot be brought to 100, COMPRESSED and TIRING are not possible; an unknown arm is refused", U.solve165("COMPRESSED", low, T, 1.7, 0.3) === null && U.solve165("TIRING", low, T, 1.7, 0.3) === null && refuses(() => U.solve165("OTHER", low, T, 1.7, 0.3), /the arms are/));
const small = { ...r, taus: [1.2, 1.7, 2.2], lags: [0, 0.3, 0.6] }, uL = sized("LINEAR", 130), found = U.best165("LINEAR", traces(uL, "LINEAR"), T, small), dead = U.best165("LINEAR", low.map((t) => t.map(() => 0)), T, small);
ok("5f the best pair of the grid is found, a tie going to the smaller lag and then the smaller decay, and none where none is possible", found.tau === 1.7 && found.lag === 0.3 && found.arm === "LINEAR" && dead.tau === 1.2 && dead.lag === 0 && U.best165("TIRING", low, T, small) === null);
ok("5g the readings are every quarter of a second, moved together", same(U.readAt165(3), [0, 0.25, 0.5]) && same(U.readAt165(3, 0.1), [0.1, 0.35, 0.6]));

// 6. the words
const tri = [[0, 10, 20, 5, 1, 0, 0, 0, 0], [1, 30, 40, 30, 5, 2, 0, 0, 0], [2, 9, 3, 1, 0, 0, 0, 0, 0]], s6 = U.sum165(tri);
ok("6 the raw traces are added up at their places: the second 0.75 s in, the third 1.75 s", same(s6.sum, [0, 10, 20, 6, 31, 40, 30, 7, 11]) && s6.peak === 40 && s6.atS === 1.25);
ok("6b the shape is each growth's mean output over the largest's", all(U.shape165([[1, 2, 3], [4, 4, 4, 4], [1, 1, 1, 1]]), [0.5, 1, 0.25]));
const S = (miss, whole, u = [[1, 1, 1], [2, 2, 2, 2], [1, 1, 1, 1]], more = {}) => ({ miss, whole, u, constant: null, tau: 1.7, lag: 0.3, ...more });
ok("6c the bars: a whole within 10 of 100, a miss of 5 or less, and both at all three timings", U.addsUp165(110) && U.addsUp165(90) && !U.addsUp165(110.1) && !U.addsUp165(89.9) && U.fits165(5) && !U.fits165(5.01) && U.word165([S(4, 100), S(5, 90), S(3, 110)]) === "ADMISSIBLE" && U.word165([S(4, 100), S(6, 100), S(4, 100)]) === "NOT SETTLED" && U.word165([S(4, 120), S(4, 120), S(4, 80)]) === "NOT ADMISSIBLE" && U.word165([null, S(4, 100), S(4, 100)]) === "NOT SETTLED" && U.word165([null, null, null]) === "NOT ADMISSIBLE");
const other = [[1.3, 1.3, 1.3], [2, 2, 2, 2], [1, 1, 1, 1]], far = [[1.5, 1.5, 1.5], [2, 2, 2, 2], [1, 1, 1, 1]], a1 = U.agree165({ A: [S(4, 100), S(4, 150, [[9, 9, 9], [1, 1, 1, 1], [1, 1, 1, 1]]), null], B: [S(4, 95, other), S(9, 100, far), null] }), a2 = U.agree165({ A: [S(4, 100)], B: [S(4, 95, far)] });
ok("6d the shape is read over admissible readings only, and settled when no share spreads past 0.20", a1.word === "SETTLED" && all(a1.low, [0.5, 1, 0.5]) && all(a1.high, [0.65, 1, 0.5]) && a2.word === "OPEN" && U.agree165({ A: [null, S(9, 100)] }).word === "NONE");
ok("6e the model's small discs: under half the lowest, inside the range widened by 0.10, or off", U.small165(0.24, a1) === "TOO WEAK ON SMALL DISCS" && U.small165(0.26, a1) === "OFF" && U.small165(0.4, a1) === "IN RANGE" && U.small165(0.75, a1) === "IN RANGE" && U.small165(0.76, a1) === "OFF" && U.small165(0.1, { word: "NONE" }) === "NOT READ");
const grow = { hold: [1, 5], last: 26, s: [Float64Array.from({ length: 40 }, (_, k) => (k < 5 ? 9 : k <= 26 ? Math.floor((k - 5) / 2) + 1 : 9)), Float64Array.from({ length: 40 }, (_, k) => (k >= 5 && k <= 26 ? 2 : -3))] }, m1 = U.model165(grow, 1).flat(), m2 = U.model165(grow, 2).flat();
ok("6f the model's output is binned over the growth alone, each cell over its own total, then averaged", m1.length === 11 && near(sum(m1), 1) && m1.every((x, j) => near(x, ((j + 1) / 66 + 1 / 11) / 2)) && near(m2[10], (121 / 506 + 1 / 11) / 2) && U.model165(grow, 1).map((g) => g.length).join() === "3,4,4" && refuses(() => U.model165({ ...grow, last: 27 }, 1), /whole number of frames/) && refuses(() => U.model165({ ...grow, s: [new Float64Array(40)] }, 1), /does not answer/));

// 7. the verdict and the report
const model = [2, 0.5, 0.1].map((expo, i) => ({ expo, bins: [[0.1, 0.1, 0.1], [0.5, 0.5, 0.5, 0.5], [0.2, 0.2, 0.2, 0.2]].map((g, j) => g.map((x) => (j ? x : x * (1 + 2 * i)))) })), run = { checked: "x", superposition: { peak: 148.8, atS: 2.25 }, arms: { LINEAR: [S(3, 145), S(3, 140), S(3, 150)], AFTERGLOW: [S(4, 104), S(4, 100), S(6, 100)], COMPRESSED: [S(2, 100, other, { constant: 71.6 }), S(2, 100, other, { constant: 80 }), S(2, 100, other, { constant: 60 })], TIRING: [null, S(3, 100, other, { constant: 0.5, drives: far }), S(3, 100, other, { constant: 0.5, drives: far })] }, model }, v = U.verdict165(run);
ok("7 the verdict is in the registration's words", v === "OUTPUT: SUPERPOSITION 149 % DOES NOT ADD UP; LINEAR miss 3.00 FITS, whole 145 % DOES NOT ADD UP; AFTERGLOW miss 4.00 FITS, whole 104 % ADDS UP; COMPRESSED miss 2.00 FITS, K 72; TIRING NOT POSSIBLE; ADMISSIBLE COMPRESSED; NOT SETTLED AFTERGLOW, TIRING; SHAPE SETTLED 0.50-0.65 : 1.00-1.00 : 0.50-0.50; MODEL p 2 TOO WEAK ON SMALL DISCS, p 0.5 IN RANGE, p 0.1 OFF", v.slice(0, 70));
const lines = U.report165(run);
ok("7b the report gives the sum, every arm at each timing, the model's bins and the verdict", lines.length === 19 && /148.8 % at 2.25 s/.test(lines[1]) && /^LINEAR: decay 1.7 s, lag 0.3 s, miss 3.00, whole 145.0 %; output %\/s 1 1 1 \| 2 2 2 2 \| 1 1 1 1; shape 0.50 : 1.00 : 0.50$/.test(lines[2]) && /^AFTERGLOW \(a pixel earlier\)/.test(lines[6]) && /K 71.6/.test(lines[8]) && lines[11] === "TIRING: NOT POSSIBLE" && /the store 100 % used.*the drives' shape 0.75/.test(lines[12]) && /^THE MODEL at p 2: .* 10.0 10.0 10.0 \| 50.0/.test(lines[14]) && /^WORDS: LINEAR NOT ADMISSIBLE; AFTERGLOW NOT SETTLED; COMPRESSED ADMISSIBLE/.test(lines[17]) && lines[18] === `VERDICT: ${v}`);

// 8. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2OutputRun.json", import.meta.url))) {
    const x = read("lplc2OutputRun.json"), fig = D.fly155(read("klapoetke2017FigED4g.json")), tr = fig.traces.slice(0, 3), px = [0, fig.pixelS, -fig.pixelS];
    ok("8 the committed run's sum is the figure's, and every arm at every timing is what its decay and lag give, on the grid", U.sum165(tr).peak === x.superposition.peak && same(Object.keys(x.arms), r.arms) && r.arms.every((a) => x.arms[a].length === 3 && x.arms[a].every((s, i) => { if (s === null) return true; const g = U.solve165(a, tr, U.readAt165(25, px[i]), s.tau, s.lag); return r.taus.includes(s.tau) && r.lags.includes(s.lag) && g.miss === s.miss && g.whole === s.whole && same(g.u.flat(), s.u.flat()); })) && x.model.length === 3 && x.model.every((m) => near(sum(m.bins.flat()), 1)), U.verdict165(x));
} else console.log("  note  brain/lplc2OutputRun.json is not written yet, so its row is not run");

const named = ["OUTPUT165", "on165", "glow165", "basis165", "nnls165", "bend165", "bent165", "store165", "solve165", "best165", "readAt165", "sum165", "shape165", "addsUp165", "fits165", "word165", "agree165", "model165", "small165", "verdict165", "report165"];
ok("9 every export of brain/lplc2Output.mjs is named here", same(Object.keys(U).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Output-selfcheck: ${fails} FAILED` : "lplc2Output-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
