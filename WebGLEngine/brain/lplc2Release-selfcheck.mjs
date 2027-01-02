// WebGLEngine/brain/lplc2Release-selfcheck.mjs -- the gate of brain/lplc2Release.mjs (Part 171: what an LPLC2 axon releases, and its calcium at six speeds of growth).
//
// It holds: the registered numbers; the growing disc at any speed against Part 151's own, frame for frame; an arm's outputs; the release against sums done here; the calcium and the curves and peaks by speed against a slow
// way, the bend on each cell; the figure's file pinned and put in the same terms; the misses; every word, the stage and the choice; the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31): 46 breaks of the library, 46 red by name, the UNBROKEN controls green.
//   numbers (2) -> 1; the disc's rate, hold, end, tail, redrawing, no speed -> 2, 2b; the frames read -> 2c; stores and exponents swapped, the power unused or absent -> 3, 3b; frames unchecked, the leak, empty frames, the
//   peak from the hold, a frame asked for twice -> 4; the bend's place, the reference speed, each normalisation, a mute cell -> 4b, 4c; the figure's three refusals and two scales -> 5b; the fast speed counted -> 5c; words,
//   bars, the named power, the stage and the choice (12) -> 6 to 6c. "BEND tires" CRASHED the first draft instead of failing a row (its made-up row had no store to misuse); it has one now, and 3 goes red.
"use strict";
import fs from "node:fs";
import * as B from "./lplc2Bend.mjs";
import * as O from "./lplc2Onset.mjs";
import * as X from "./lplc2Release.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), all = (a, b, e) => a.length === b.length && Array.from(a).every((x, i) => near(x, b[i], e)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = X.RELEASE171, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fig = read("klapoetke2017FigED3.json"), fly = X.fly171(fig);

ok("1 the numbers are Part 171's", r.power === 3.4 && same(r.edges, [3, 3.6]) && r.named === 2.2 && same(r.speeds, [2.5, 5, 10, 50, 100, 200]) && r.fast === 10 && same(r.slower, [2.5, 5]) && r.diameters.length === 17 && r.diameters[0] === 10 && r.diameters[16] === 90 && r.diameters[3] === 25 && r.from === 5 && r.to === 90 && r.foretold === 7.5 && r.peaks === 10 && r.apart === 1.5 && same(r.arms, ["BEND", "TIRE"]));

// 2. the stimulus
const s10 = X.stimulus171(10), g151 = O.stimulus151("grow"), slow = X.stimulus171(2.5), quick = X.stimulus171(200), ks = [0, 1, 2000, 2001, 2050, 2777, 3500, 4749, 4750];
ok("2 at 10 degrees/s it is Part 151's growing disc, frame for frame, until that one stops", same(s10.hold, g151.hold) && g151.last === 4750 && ks.every((k) => s10.size(k) === g151.size(k) && same(s10.frame(k).data, g151.frame(k).data)) && s10.size(4751) > 60);
ok("2b another speed takes its own time to 90 degrees, stays there, and refuses no speed", slow.last === 2000 + 17000 && s10.last === 2000 + 4250 && quick.last === 2000 + 213 && slow.n === 1 + 19000 + 500 && slow.size(slow.last) === 90 && slow.size(slow.n - 1) === 90 && near(slow.size(2000 + 1000), 10) && near(quick.size(2100), 45) && refuses(() => X.stimulus171(0), /above 0/));
ok("2c the frames read are those where the disc has the registered diameters", r.speeds.slice(0, 3).every((v) => { const s = X.stimulus171(v); return X.frames171(v).every((k, i) => near(s.size(k), r.diameters[i], 1e-9)); }) && X.frames171(200).every((k, i) => Math.abs(quick.size(k) - r.diameters[i]) <= 0.2001) && X.frames171(10)[0] === 2250);

// 3. outputs and release, on two cells
const n = 9, tiny = { n, has: Uint8Array.from([1, 1, 1, 1, 0, 1, 1, 1, 1]), hold: [1, 3], last: 6, s: [Float64Array.from([0, 0, 2, 4, 9, 4, 1, 3, -1]), Float64Array.from([0, 1, 0, 2, 9, 0, 6, 0, 5])] }, bendRow = { arm: "BEND", expo: 0.5, K: 40, tau: 1.2, u: 2, refill: null }, tireRow = { arm: "TIRE", expo: 0.5, u: 2, refill: null, tau: 1.2 };
const root = (c) => c.s.map((s) => Array.from(s, (x, k) => (c.has[k] && x > 0 ? Math.sqrt(x) : 0))), ob = X.outputs171(tiny, bendRow, [1, 1]), ot = X.outputs171(tiny, tireRow, [0.01, 0.02]), tired = root(tiny).map((s, i) => { let left = 1; return s.map((x) => { const o = x * left; left *= Math.exp((-2 * x * 0.001) / [0.01, 0.02][i]); return o; }); });
ok("3 BEND's output is the drive to its exponent, TIRE's that times its store sized by the totals", ob.s.every((s, i) => all(s, root(tiny)[i], 1e-12)) && ot.s.every((s, i) => all(s, tired[i], 1e-12)) && !all(ot.s[0], ob.s[0], 1e-2) && ot.hold === tiny.hold);
ok("3b the release is each cell's output to the power, then the sum; at a power of 1 the sum itself; no power is refused", [3.4, 2.2, 1].every((p) => all(X.release171(ot, p), Array.from({ length: n }, (_, k) => (tiny.has[k] ? tired[0][k] ** p + tired[1][k] ** p : 0)), 1e-12)) && refuses(() => X.release171(ot, 0), /above 0/));

// 4. calcium, curves and peaks, on made courses of the real lengths
const leaky = (y, has, tau) => { const out = []; let c = 0; for (let k = 0; k < y.length; k++) { if (has[k]) c = c * Math.exp(-0.001 / tau) + y[k] * 0.001; out.push(c); } return out; };
const cal = X.calcium171(ob, 0.01, [0, 3, 4, 4, 8]), hand = root(tiny).map((y) => leaky(y, tiny.has, 0.01));
ok("4 a cell's calcium leaks, keeps through a frame with no maps, is read where asked and peaks from the motion on", cal.at.every((row, i) => all(row, [0, 3, 4, 4, 8].map((k) => hand[i][k]), 1e-12)) && cal.top.every((t, i) => near(t, Math.max(...hand[i].slice(3)), 1e-12)) && cal.at[0][1] > 0 && near(X.calcium171({ ...ob, s: [Float64Array.from([0, 9, 9, 1, 1, 0, 0, 0, 0])], has: new Uint8Array(9).fill(1) }, 0.001, []).top[0], leaky([0, 9, 9, 1, 1, 0, 0, 0, 0], new Uint8Array(9).fill(1), 0.001)[3], 1e-12) && refuses(() => X.calcium171(ob, 1, [9]), /inside/) && refuses(() => X.calcium171(ob, 1, [-1]), /inside/) && refuses(() => X.calcium171(ob, 1, [4, 3]), /in order/));
const runs = Object.fromEntries(r.speeds.map((v, j) => { const st = X.stimulus171(v), has = new Uint8Array(st.n).fill(1); has[0] = has[2100] = 0; return [v, { n: st.n, has, hold: st.hold, last: st.last, s: [0, 1].map((i) => Float64Array.from({ length: st.n }, (_, k) => (k <= 2000 ? 0.05 * i : k <= st.last ? Math.max(0, 1 + 0.2 * j + i - Math.abs(st.size(k) - 40 - 15 * i) / 30) : 0))) }]; }));
const slowWay = (row) => { const K = row.arm === "BEND" ? row.K : null, bend = (x) => (K === null ? x : (x * (100 + K)) / (x + K)), c = Object.fromEntries(r.speeds.map((v) => [v, runs[v].s.map((y) => leaky(y, runs[v].has, row.tau))])), tops = c[10].map((x) => Math.max(...x.slice(2001))), curve = (v) => r.diameters.map((d) => { const k = 2000 + Math.round((d - 5) / (2 * v) / 0.001); return (bend((100 * c[v][0][k]) / tops[0]) + bend((100 * c[v][1][k]) / tops[1])) / 2; }), most = Math.max(...curve(10)); return { curves: Object.fromEntries(r.speeds.map((v) => [v, curve(v).map((x) => (100 * x) / most)])), peaks: r.speeds.map((v) => (bend((100 * Math.max(...c[v][0].slice(2001))) / tops[0]) + bend((100 * Math.max(...c[v][1].slice(2001))) / tops[1])) / 2) }; };
const mb = X.speeds171(runs, bendRow), mt = X.speeds171(runs, tireRow), hb = slowWay(bendRow), ht = slowWay(tireRow);
ok("4b curves and peaks at every speed, each cell of its own fast peak, through the bend and then the mean, and TIRE with none", [[mb, hb], [mt, ht]].every(([m, h]) => r.speeds.every((v) => all(m.curves[v], h.curves[v], 1e-9)) && all(m.peaks, h.peaks, 1e-9)) && Math.max(...mb.curves[10]) === 100 && near(mb.peaks[2], 100) && !all(mb.curves[5], mt.curves[5], 1e-2), mb.peaks.map((x) => x.toFixed(0)).join(", "));
ok("4c a cell that does not answer the fast disc is refused", refuses(() => X.speeds171({ ...runs, 10: { ...runs[10], s: [runs[10].s[0], new Float64Array(runs[10].n)] } }, tireRow), /1 of 2 cells/));

// 5. the figure, the misses
ok("5 the figure's file is the one read off the publisher's image", fig.sha256 === "12290b45adad122cf311b42205b7d439d37dbb1275707ad0dd497c8aed1a4238" && same(fig.peaks.map((p) => p.pct), [75.6, 73.7, 85.8, 73.7, 64.6, 40.7]) && same(fig.curves[0].pct.slice(4, 8), [67.4, 73.2, 70.9, 66.8]) && Math.max(...fig.curves[2].pct) === 85.5 && Math.max(...fig.curves[1].pct) === 70);
ok("5b in per cent of its fast curve's and its fast peak's; another figure is refused", Math.max(...fly.curves[10]) === 100 && near(fly.curves[2.5][5], 7320 / 85.5) && near(fly.curves[5][0], 850 / 85.5) && fly.peaks[2] === 100 && near(fly.peaks[5], 4070 / 85.8) && refuses(() => X.fly171({ ...fig, diameters: fig.diameters.slice(1) }), /not the registered/) && refuses(() => X.fly171({ ...fig, peaks: fig.peaks.slice(1) }), /not the registered/) && refuses(() => X.fly171({ ...fig, curves: fig.curves.slice().reverse() }), /not the registered/));
const off = { curves: { 2.5: fly.curves[2.5].map((x) => x + 3), 5: fly.curves[5].map((x) => x - 5), 10: fly.curves[10].map((x) => x + 40) }, peaks: fly.peaks.map((x, i) => x + (i === 2 ? 90 : 7)) }, mi = X.misses171(off, fly);
ok("5c the slower two are one miss, the fast one beside them, the peaks without the fast one's", near(mi.slower, Math.sqrt(17)) && all(mi.each, [3, 5, 40]) && near(mi.peaks, 7));

// 6. the words
const T = (words) => [3.4, 3, 3.6, 2.2].map((p, i) => ({ n: p, word: words[i], miss: 0.004, without: 0.004, times: [-0.001, -0.02, -0.06, -0.16] })), kkk = ["KEPT", "KEPT", "KEPT", "LOST"], arm = (words, slower, peaks = 5) => ({ timing: T(words), miss: { slower, each: [1, 2, 3], peaks }, curves: fly.curves, peaks: fly.peaks }), W = (x) => Object.values(X.words171(x)).join();
ok("6 timing is kept at the power and both edges, lost at none, else not settled; the named power does not count", X.timing171(["KEPT", "KEPT", "KEPT"]) === "KEPT" && X.timing171(["KEPT", "LOST", "KEPT"]) === "NOT SETTLED" && X.timing171(["LOST", "LOST", "LOST"]) === "LOST" && W(arm(kkk, 7.5, 10)) === "KEPT,FORETOLD,FORETOLD" && W(arm(["LOST", "LOST", "LOST", "KEPT"], 7.51, 10.01)) === "LOST,NOT FORETOLD,NOT FORETOLD" && W(arm(["LOST", "KEPT", "LOST", "KEPT"], 1)) === "NOT SETTLED,FORETOLD,FORETOLD");
const bt = (a, b) => ({ BEND: a, TIRE: b }), good = (x) => arm(kkk, x), bad = arm(["LOST", "LOST", "LOST", "LOST"], 4);
ok("6b the stage is the smaller miss by more than 1.5", X.stage171(bt(good(5), good(6.6))) === "BEND" && X.stage171(bt(good(8), good(6.4))) === "TIRE" && X.stage171(bt(good(5), good(6.5))) === "NOT TOLD APART");
ok("6c an arm stands with its timing kept and its speeds foretold; of two the stage decides", X.choose171(bt(good(5), bad)) === "BEND STANDS, FIT NOT SETTLED" && X.choose171(bt(good(8), good(7))) === "TIRE STANDS, FIT NOT SETTLED" && X.choose171(bt(good(7), good(3))) === "TIRE STANDS, FIT NOT SETTLED" && X.choose171(bt(good(5), good(6))) === "BOTH STAND, FITS NOT SETTLED" && X.choose171(bt(bad, good(9))) === "NONE STANDS" && X.choose171(bt(arm(["KEPT", "LOST", "KEPT", "KEPT"], 2), bad)) === "NONE STANDS");
const run = { counted: 2, checked: "x", arms: bt(good(9), good(6)) }, v = X.verdict171(run), lines = X.report171(JSON.parse(JSON.stringify(run)), fly);
ok("6d the verdict is in the registration's words", v === "RELEASE: BEND TIMING KEPT (miss 4.00 ms at 3.4), SPEEDS NOT FORETOLD (9.00), PEAKS FORETOLD (5.00); TIRE TIMING KEPT (miss 4.00 ms at 3.4), SPEEDS FORETOLD (6.00), PEAKS FORETOLD (5.00); WHICH STAGE TIRE; TIRE STANDS, FIT NOT SETTLED", v.slice(0, 60));
ok("6e the report gives the fly, each power, each speed and the verdict", lines.length === 1 + 4 + 2 * 8 + 1 && /^THE FLY at 2.5 deg\/s: 85.6 % at 35 deg; 6, 30, 49/.test(lines[1]) && lines[5] === "BEND, power 3.4: looms -1.0, -20.0, -60.0, -160.0 ms, miss 4.00 against 4.00: KEPT" && /^  at 10 deg\/s: miss 3.00, 100.0 % at 50 deg/.test(lines[11]) && lines[21] === `VERDICT: ${v}`, String(lines.length));

// 7. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2ReleaseRun.json", import.meta.url))) {
    const x = read("lplc2ReleaseRun.json"), was = read("lplc2BendRun.json");
    ok("7 the committed run: Part 169's two settings, every power, and misses that are its own curves'", r.arms.every((k) => { const a = x.arms[k], b = was.arms[k]; return a.expo === b.expo && a.tau === b.tau && (k === "BEND" ? a.K === b.K : a.u === b.u && a.refill === b.refill) && same(a.timing.map((t) => t.n), [3.4, 3, 3.6, 2.2]) && JSON.stringify(X.misses171(a, fly)) === JSON.stringify(a.miss); }) && x.counted === was.counted && B.revive169(was.arms.BEND).K === was.arms.BEND.K);
} else console.log("  note  brain/lplc2ReleaseRun.json is not written yet, so its row is not run");

const named = ["RELEASE171", "stimulus171", "frames171", "outputs171", "release171", "calcium171", "speeds171", "fly171", "misses171", "timing171", "stage171", "words171", "choose171", "verdict171", "report171"];
ok("8 every export of brain/lplc2Release.mjs is named here", same(Object.keys(X).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Release-selfcheck: ${fails} FAILED` : "lplc2Release-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
