// WebGLEngine/brain/lplc2Linger-selfcheck.mjs -- the gate of brain/lplc2Linger.mjs (Part 167: the whole growth's own trace as the judge, and an LPLC2 output that lingers).
//
// It holds: the registered constants; the figure's file; what each of Part 165's arms says of the whole growth, against a slow stepped calcium; the lingering output against its definition; that a lingering course read at
// the exponent 1 is the output, the calcium and the score of Parts 153 and 155; the scan against the slow way; the arms, edges, words, verdict and report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31): 41 breaks of the library, 41 red by name on the first draft, four UNBROKEN controls green.
//   constants (4) -> 1; the figure's file and the miss (5) -> 2b, 2c; the arms on the whole growth: AFTERGLOW as LINEAR, TIRING not emptied, COMPRESSED not bent, another decay -> 3; words and the lead (4) -> 6c, 7;
//   the lingering: a negative lag, no lag copied, adding instead of taking over, never following, decaying in empty frames, the lag's unit -> 4; the course and the scan: exponent, lag, either side not lingering, the exponent
//   twice, rises searched -> 4b, 4c, 5; ties, arms, edges, help (7) -> 6, 6b, 6c; the model's shift and decay -> 5b; the verdict's and report's words swapped (3) -> 7, 7b.
"use strict";
import fs from "node:fs";
import * as L from "./lplc2Linger.mjs";
import * as U from "./lplc2Output.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), all = (a, b, e) => a.length === b.length && a.every((x, i) => Math.abs(x - b[i]) <= e * Math.max(1, Math.abs(b[i]))), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, sum = (xs) => xs.reduce((a, b) => a + b, 0);
const r = L.LINGER167, d = D.DECAY155, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));

ok("1 the constants are Part 167's", r.lags.length === 21 && r.lags[0] === 0 && r.lags[1] === 0.1 && r.lags[20] === 2 && r.expos === d.expos && r.taus === d.taus && r.foretold === 7.5 && r.lead === 1 && r.helps === 1);

// 2. the figure
const fig = read("klapoetke2017FigED4a.json"), figG = read("klapoetke2017FigED4g.json"), whole = L.whole167(fig);
ok("2 the whole growth's trace is 25 readings off the same image as the partial ones, its bar the motion's length, its peak 94.03 % at 2.04 s", whole.pct.length === 25 && fig.sha256 === figG.sha256 && Math.abs(fig.growths[0].barS - 2.75) <= 0.25 && fig.growths[0].peakPct === 94.03 && fig.growths[0].peakS === 2.04 && whole.pct[8] === 94.01 && whole.pct[24] === 20.96 && whole.pixelS === fig.read.secondsPerPixel);
ok("2b another figure, a short trace and other times are refused", refuses(() => L.whole167(figG), /the figure's growths/) && refuses(() => L.whole167({ ...fig, growths: [{ ...fig.growths[0], growth: "5 to 20" }] }), /growths are 5 to 20/) && refuses(() => L.whole167({ ...fig, growths: [{ ...fig.growths[0], pct: [1] }] }), /times/) && refuses(() => L.whole167({ ...fig, tS: fig.tS.map((t) => t + 0.1) }), /times/));
ok("2c the miss is the root of the mean square, and two lengths are refused", L.rms167([3, 0], [0, 4]) === Math.sqrt(12.5) && refuses(() => L.rms167([1], [1, 2]), /two lengths/));

// 3. an arm's whole growth, stepped slowly: 11 quarter-seconds of output, through its own way to the trace
const u = [[30, 40, 50], [60, 70, 60, 50], [40, 30, 20, 20]], at = [0, 0.3, 1, 2.1, 2.75, 3.2, 5], step = (y, tau, rise) => { const dt = 1e-4, out = []; let v = 0, c = 0, q = 0; for (let k = 0; q < at.length; k++) { while (q < at.length && at[q] <= k * dt + 1e-9) out[q++] = c; const x = y((k + 0.5) * dt); if (rise > 0) v += ((x - v) * dt) / rise; else v = x; c += (v - c / tau) * dt; } return out; };
const bins = (q) => (t) => (t < 2.75 ? q[Math.floor(t / 0.25)] : 0), arm = (name, constant = null) => ({ arm: name, tau: 1.7, lag: 0.4, u, constant }), use = 0.01;
const tired = () => { const spent = u.map((g) => { let left = 1; return g.map((x) => { const go = use * 0.25 * x, dr = -Math.log(1 - go / left); left -= go; return dr; }); }).flat(); let left = 1; return spent.map((dr) => { const go = left * (1 - Math.exp(-dr)); left -= go; return go / (use * 0.25); }); };
const want = { LINEAR: step(bins(u.flat()), 1.7, 0.4), AFTERGLOW: step((t) => (t < 2.75 ? bins(u.flat())(t) : 20 * Math.exp(-(t - 2.75) / 0.4)), 1.7, 0), COMPRESSED: step(bins(u.flat()), 1.7, 0.4).map((c) => (c * 180) / (c + 80)), TIRING: step(bins(tired()), 1.7, 0.4) };
for (const [name, c] of [["LINEAR", null], ["AFTERGLOW", null], ["COMPRESSED", 80], ["TIRING", use]]) { const got = L.foretell167(arm(name, c), at); ok(`3 ${name}'s whole growth is the slow calcium's`, all(got, want[name], 2e-3), got.map((x) => x.toFixed(1)).join(" ")); }
ok("3b the four differ from each other", new Set(Object.values(want).map((w) => w[4].toFixed(1))).size === 4);

// 4. the lingering output
const y = Float64Array.from([0, 5, 1, 1, 9, 2, 8.9, 0]), has = Uint8Array.from([1, 1, 1, 1, 0, 1, 1, 1]), a = Math.exp(-0.001 / 0.002), v = L.linger167(y, has, 0.002);
ok("4 it follows a rise at once, falls no faster than the lag, takes the larger and not the sum, and skips a frame with no maps", all(Array.from(v), [0, 5, 5 * a, 5 * a * a, 0, Math.max(2, 5 * a ** 3), 8.9, 8.9 * a], 1e-12) && v[5] === 2 && v[2] > 1 && L.linger167(y, has, 0) === y && refuses(() => L.linger167(y, has, -1), /a lag of 0/), Array.from(v).map((x) => x.toFixed(2)).join(" "));
const made = (name, f) => { const s = D.stimulus155(name), hs = new Uint8Array(s.n).fill(1); for (const k of [0, 700, 2100, 2101]) hs[k] = 0; return { n: s.n, has: hs, hold: s.hold, last: s.last, s: [0, 1].map((i) => Float64Array.from({ length: s.n }, (_, k) => f(k - s.hold[1] + 1, i, s.last - s.hold[1] + 1))) }; };
const grow = made("grow", (j, i, m) => (j < 0 ? 0 : j <= m ? 2 + i + 1.5 * Math.sin(j / (300 + 90 * i)) : -1)), parts = O.STEPS151.map((n, g) => made(n, (j, i, m) => (j < 0 ? 0.1 * i : j <= m ? 1 + 0.4 * g + 0.5 * i * Math.cos(j / 200) : -0.5))), fly = D.fly155(figG).traces;
const c5 = L.course167(grow, 0.5, 0.7);
ok("4b a lingering course holds every cell's own output, lingering, with the course's other fields kept", [0, 1].every((i) => same(c5.s[i], L.linger167(Float64Array.from(grow.s[i], (x, k) => (grow.has[k] ? G.out153(x, 0.5) : 0)), grow.has, 0.7))) && c5.n === grow.n && c5.has === grow.has && c5.last === grow.last && c5.hold === grow.hold);
const bare = parts.map((p) => L.course167(p, 0.5, 0));
ok("4c with no lag, reading it at the exponent 1 is reading the course at its own exponent, bit for bit", D.traces155(L.course167(grow, 0.5, 0), bare, { expo: 1, tau: 1.6, rise: 0 }).every((t, g) => same(t, D.traces155(grow, parts, { expo: 0.5, tau: 1.6, rise: 0 })[g])));

// 5. the scan, against the slow way: the lingering stepped by hand, then calcium151's own leak
const small = { ...r, lags: [0, 0.3, 1], taus: [0.8, 1.87] }, scan = L.scan167(grow, parts, fly, 0.5, { r: small });
const slow = (c, i, lag, tau) => { let q = 0, ca = 0, top = 0; const out = new Float64Array(c.n), g = lag ? Math.exp(-P.POP.step / lag) : 0, k1 = Math.exp(-P.POP.step / tau); for (let k = 0; k < c.n; k++) { if (c.has[k]) { q = Math.max(q * g, G.out153(c.s[i][k], 0.5)); ca = ca * k1 + q * P.POP.step; if (k >= c.hold[1]) top = Math.max(top, ca); } out[k] = ca; } return { out, top }; };
const byHand = (cs, lag, tau, shift = 0) => { const g = [0, 1].map((i) => slow(grow, i, lag, tau)); return cs.map((c) => { const m = [0, 1].map((i) => slow(c, i, lag, tau).out); return D.samples155(c, shift).map((k) => (100 * m[0][k]) / g[0].top / 2 + (100 * m[1][k]) / g[1].top / 2); }); };
ok("5 every row of the scan is the slow way's miss, lags outside and decays inside", scan.length === 6 && scan.map((x) => `${x.expo}/${x.lag}/${x.tau}`).join() === "0.5/0/0.8,0.5/0/1.87,0.5/0.3/0.8,0.5/0.3/1.87,0.5/1/0.8,0.5/1/1.87" && scan.every((x) => Math.abs(x.miss - D.miss155(byHand(parts, x.lag, x.tau), fly).miss) < 1e-9) && new Set(scan.map((x) => x.miss)).size === 6, scan.map((x) => x.miss.toFixed(3)).join(", "));
const w5 = L.model167(L.course167(grow, 0.5, 0.3), 1.87, 0.132);
ok("5b the model's whole growth is each cell's own per cent, averaged, read at the shift", all(w5, byHand([grow], 0.3, 1.87, 0.132)[0], 1e-9) && !all(w5, byHand([grow], 0.3, 1.87)[0], 1e-6) && Math.max(...w5) <= 100 + 1e-9);

// 6. the arms and the words
const R = (expo, lag, tau, miss) => ({ expo, lag, tau, miss }), rows = [R(0.05, 0, 1.5, 6), R(0.5, 0, 1.4, 5), R(0.5, 0.3, 1.4, 3), R(0.1, 2, 3, 3), R(2, 0, 3, 14), R(2, 0.4, 1.8, 13.2), R(2, 0.5, 1.8, 13.2), R(0.1, 0, 3, 6)], arms = L.arms167(rows);
ok("6 each arm's best is the least, the first of a tie, beside its own best with no lag", arms.one.best === rows[5] && arms.one.without === rows[4] && arms.two.best === rows[2] && arms.two.without === rows[1] && refuses(() => L.arms167(rows.slice(0, 3)), /no rows/));
ok("6b the edges: a lag of 0 and the exponent 2 are none", same(L.edges167(rows[0]), ["exponent"]) && same(L.edges167(rows[3]), ["lag", "decay"]) && same(L.edges167(R(2, 0, 0.5, 1)), ["decay"]) && same(L.edges167(rows[5]), []));
ok("6c the bars: 7.5 at all three timings, a help of more than 1, a lead of 1", L.word167([7.5, 7, 1]) === "FORETOLD" && L.word167([7.6, 8, 9]) === "NOT FORETOLD" && L.word167([7, 7, 7.6]) === "NOT SETTLED" && refuses(() => L.word167([1, 2]), /three misses/) && refuses(() => L.word167([1, 2, NaN]), /three misses/)
    && L.helps167({ miss: 3 }, { miss: 4.01 }) === "HELPS" && L.helps167({ miss: 3 }, { miss: 4 }) === "DOES NOT HELP" && L.first167({ A: [5, 0, 0], B: [4, 9, 9], C: [9, 0, 0] }) === "B" && L.first167({ A: [5, 0, 0], B: [4.1, 9, 9] }) === "NO CLEAR LEAD");
const T = (x) => ({ times: [-0.001, -0.02, -0.06, -0.16], miss: x, without: 0.004, word: x > 0.005 ? "LOST" : "KEPT" }), silent = Object.fromEntries(O.SILENT151.map((s, i) => [s, i / 10])), H = (row, bareRow, w, extra) => ({ ...row, misses: [row.miss, 4.4, 4.6], each: [1, 2, 3, 4], traces: fly, without: bareRow, whole: w, wholeTrace: whole.pct, silent, silence: "KEPT", fed: T(0.009), notFed: T(0.003), circlesPct: [0.1, 0.2, 0.3, 0.4], circles: "STILL EMPTY", ...extra });
const run = { counted: 2, checked: "x", rows, arms: { LINEAR: [30, 31, 32], AFTERGLOW: [6, 8, 7], COMPRESSED: [4, 5, 6], TIRING: [12, 13, 14] }, traces: Object.fromEntries(U.OUTPUT165.arms.map((k) => [k, whole.pct])), one: H(rows[5], rows[4], [20, 21, 22]), two: H(rows[2], rows[1], [7, 6, 5], { silence: "LOST" }) }, vd = L.verdict167(run);
ok("7 the verdict is in the registration's words", vd === "LINGER: ARMS LINEAR NOT FORETOLD (30.00), AFTERGLOW NOT SETTLED (6.00), COMPRESSED FORETOLD (4.00), TIRING NOT FORETOLD (12.00), FIRST COMPRESSED; MODEL ONE lag 0.4, decay 1.8 s NOT SETTLED (miss 13.20, 14.00 without); TWO p 0.5, lag 0.3, decay 1.4 s FITS (miss 3.00, 5.00 without); LINGERING DOES NOT HELP | HELPS; WHOLE NOT FORETOLD (20.00) | FORETOLD (7.00); SILENCE KEPT | LOST; TIMING FED LOST | LOST, NOT FED KEPT | KEPT; CIRCLES STILL EMPTY | STILL EMPTY", vd.slice(0, 80));
const lines = L.report167(run, whole);
ok("7b the report gives the fly's trace, every arm, both models with what was held out, each exponent's best and the verdict", lines.length === 2 + 4 + 6 + 4 + 1 && /peak 94.0 % at 2.00 s; 1, 8, 21, 40/.test(lines[1]) && /^AFTERGLOW: miss 6.00, 8.00, 7.00/.test(lines[3]) && /^ONE: p 2, lag 0.4 s, decay 1.8 s: miss 13.20/.test(lines[6]) && /^ {2}held out: whole 7.00, 6.00, 5.00, peak 94/.test(lines[10]) && /looms fed -1.0, -20.0, -60.0, -160.0 ms \(miss 9.00 against 4.00\), not fed .*\(3.00\)/.test(lines[8]) && lines[13] === "  p 0.5: best 3.00 at lag 0.3, decay 1.4; without a lag 5.00" && lines[16] === `VERDICT: ${vd}`, String(lines.length));

// 8. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2LingerRun.json", import.meta.url))) {
    const x = read("lplc2LingerRun.json"), held = read("lplc2OutputRun.json").arms, was = read("lplc2DecayRun.json").rows.filter((q) => q.rise === 0), px = [0, figG.read.secondsPerPixel, -figG.read.secondsPerPixel], best = L.arms167(x.rows);
    ok("8 the committed run: its arms are Part 165's on this trace, its rows with no lag Part 155's, its two models the best of its rows", U.OUTPUT165.arms.every((k) => held[k].every((s, i) => L.rms167(L.foretell167(s, U.readAt165(25, px[i])), whole.pct) === x.arms[k][i])) && x.rows.length === 12 * 21 * 27 && x.rows.filter((q) => q.lag === 0).every((q) => was.find((o) => o.expo === q.expo && o.tau === q.tau).miss === q.miss)
        && [["one", best.one], ["two", best.two]].every(([k, b]) => x[k].misses[0] === b.best.miss && x[k].lag === b.best.lag && x[k].without.miss === b.without.miss && D.miss155(x[k].traces, fly).miss === b.best.miss && L.rms167(x[k].wholeTrace, whole.pct) === x[k].whole[0]), L.verdict167(x).slice(0, 90));
} else console.log("  note  brain/lplc2LingerRun.json is not written yet, so its row is not run");

const named = ["LINGER167", "whole167", "rms167", "foretell167", "word167", "first167", "linger167", "course167", "scan167", "arms167", "edges167", "helps167", "model167", "verdict167", "report167"];
ok("9 every export of brain/lplc2Linger.mjs is named here", same(Object.keys(L).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Linger-selfcheck: ${fails} FAILED` : "lplc2Linger-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
