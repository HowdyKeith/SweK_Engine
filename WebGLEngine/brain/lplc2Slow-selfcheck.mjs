// WebGLEngine/brain/lplc2Slow-selfcheck.mjs -- the gate of brain/lplc2Slow.mjs (Part 177: Tm9's slow filter under LPLC2).
//
// It holds: the registered settings and which filter each state takes; the shared sums against V.sum161 bit for bit (cells in one window, cells alone in theirs, maps to the border); the four-detector walk against Part 175's own
// layers one at a time; the words, the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31): 36 breaks of the library, 32 red by name on the first draft, the UNBROKEN controls green.
//   settings (4) -> 1; the states' filters (3) -> 1b; the shared sums: rows' ends, stale pixels, signs, squares, territories, order (14) -> 2; refusals (3) -> 2b, 3b; the walk's filters, constants, frames (6) -> 3; words (5) -> 4 to 4c.
//   GOT THROUGH: windows told apart by their row alone, the window's first column and its first row, and the inhibition's weight. The made cells had no pixel on a rim, a weight of 1 and no two windows on one row: row 2 now has four
//   cells of random pixels with weights 0.7 and 0.3. All four go red.
"use strict";
import fs from "node:fs";
import * as D from "./lplc2Decay.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";
import * as Z from "./lplc2Slow.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = Z.SLOW177, names = ["TM9 RAW", "TM9 MIXED", "THREE RAW", "THREE MIXED"], read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), t5 = N.t5of175(read("arenz2017T5.json")), st = Z.filters177(t5.filters), W = P.POP.window;

ok("1 the settings are Part 177's", same(Object.keys(r.layers), names) && names.every((k) => r.layers[k].join(" ") === k) && same(r.states, ["RAW", "MIXED"]) && same(r.cs, [0.0001, 0.0003, 0.001, 0.003, 0.01, 0.03, 0.1, 0.3, 1]) && r.beat === 7.67);
ok("1b RAW is all as imaged; MIXED only Tm9", ["Tm1", "Tm2", "Tm9"].every((c) => st.RAW[c] === t5.filters.raw[c]) && st.MIXED.Tm1 === t5.filters.control.Tm1 && st.MIXED.Tm2 === t5.filters.control.Tm2 && st.MIXED.Tm9 === t5.filters.raw.Tm9 && st.MIXED.Tm9.lp === 0.462 && st.MIXED.Tm1.lp === 0.044 && st.RAW.Tm2.hp === 0.962);

// 2. the sums
let seed = 11; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, W2 = W + 6, noise = (p) => Float64Array.from({ length: W2 * W2 }, () => (rnd() < p ? rnd() - 0.5 : 0));
const cell = (o, R, x, y, w) => O.compile151(P.cellOptionsWith({ offset: o, radius: R }), x, y, w), wild = (px0, py0) => ({ px0, py0, own: Uint8Array.from({ length: W * W }, () => Math.floor(rnd() * 256)), lpi: 0.7, tan: 0.3 }), five = [wild(5, 2), wild(5, 2), wild(0, 2), wild(0, 6), cell(20, 15, 1, 0, W2), cell(15, 18, -3, 2, W2), cell(22, 14, 1, 0, W2), cell(17, 16, 3, 3, W2), cell(20, 20, 1, 0, W2)], old = five.map((c) => V.weighted161(c, V.flat161(c))), sums = Z.sums177(five, W2), got = new Float64Array(9);
const patch = () => { const m = { dh: new Float64Array(W2 * W2), dv: new Float64Array(W2 * W2), q: new Float64Array(W2 * W2) }; for (let y = 30; y < 60; y++) for (let x = 35; x < 70; x++) { m.dh[y * W2 + x] = rnd() - 0.5; m.dv[y * W2 + x] = rnd() - 0.5; } return m; };
let room = null; const agree = [0.9, 0.9, 0.02, 0, "patch", 0.5].map((p) => { room = O.prepare151(p === "patch" ? patch() : { dh: noise(p), dv: noise(p), q: new Float64Array(W2 * W2) }, W2, {}, room); const want = old.map((c) => V.sum161(c, room, W2)); const back = sums(room, got); return back === got && same(got, want) && (p === 0 || want.every((x) => x !== 0)); });
ok("2 cells sharing windows and alone in theirs, some with pixels on every rim: V.sum161's bits, on full, thin, empty and patchy maps, after each other", agree.every(Boolean) && five[4].lpi > 0 && five[4].tan > 0, `${agree.filter(Boolean).length} of 6`);
ok("2b weighted cells and maps with a form's part are refused", refuses(() => Z.sums177(old, W2), /discs only/) && refuses(() => sums(O.prepare151({ dh: noise(0.5), dv: noise(0.5), q: noise(0.5) }, W2, { form: "area", g: 1 }), got), /form's part/));

// 3. the walk
const cells = [cell(20, 15, 0, 0, W), cell(17, 16, 0, 0, W)], flat = cells.map((c) => V.weighted161(c, V.flat161(c))), stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 14, last: 12 }, cs = { RAW: 0.1, MIXED: 0.003 }, walk = Z.course177(stim, cells, { states: st, cs });
const eq = (a, b) => a.n === b.n && a.last === b.last && a.hold === b.hold && same(a.has, b.has) && a.s.length === b.s.length && a.s.every((x, i) => same(x, b.s[i])), one = (k, s, more = {}) => V.course161(s, flat, { W, model: N.layer175(r.layers[k][0], { w: W, filters: st[r.layers[k][1]], c: cs[r.layers[k][1]] }), ...more });
const asked = [], timed = { n: 12, last: 9, hold: [1, 3], theta: (k) => 10 + Math.floor(k / 3) }, frameOf = (k) => P.discFrame(timed.theta(k), W), timedWalk = Z.course177(timed, cells, { W, states: st, cs, frameOf: (k) => { asked.push(k); return frameOf(k); } });
ok("3 the walk is Part 175's layers one at a time under Part 161's sums, bit for bit; each state its own filters and constant; a timed frame drawn once a size", same(Object.keys(walk), names) && names.every((k) => eq(walk[k], one(k, stim)) && walk[k].s[1].some((x) => x !== 0)) && new Set(names.map((k) => walk[k].s[0][13])).size === 4 && same(asked, [0, 3, 6, 9]) && names.every((k) => eq(timedWalk[k], one(k, timed, { frameOf }))));
ok("3b the states must share Tm9's filter", refuses(() => Z.course177(stim, cells, { states: { RAW: st.RAW, MIXED: t5.filters.control }, cs }), /share Tm9/));

// 4. words
const gr = (i) => N.INPUTS175.hz.map((_, k) => (k === i ? 9 : k / 100)), row = (arm, expo, a, b, more = {}) => ({ arm, expo, tau: 1.2, ...more, growths: a, speeds: b, joint: S.joint173(a, b) }), fly = X.fly171(read("klapoetke2017FigED3.json")), traces = D.fly155(read("klapoetke2017FigED4g.json")).traces;
const arm = (q, o = {}) => ({ row: q, alone: { growths: q, speeds: q }, misses: [5, 5, 5], traces, curves: fly.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], word: "KEPT" }, ...o }), drives = { 2.5: 1, 5: 2, 10: 4, 50: 4, 100: 4, 200: 2 };
const run = { counted: 2, checked: "x", rows: [1], cs: { RAW: 0.01, MIXED: 0.3 }, cMisses: { RAW: [9, 8, 7, 6, 5, 6, 7, 8, 9], MIXED: [9, 8, 7, 6, 5, 4, 3, 2, 9] }, alone: Object.fromEntries(names.map((k, i) => [k, { edges: i === 1 ? t5.control : [1, 1, 1, 1, 1, 1, 1], gratings: gr(i + 1), drives }])), arms: { "TM9 RAW PLAIN": arm(row("TM9 RAW PLAIN", 0.25, 9, 9)), "THREE MIXED BEND": arm(row("THREE MIXED BEND", 1, 5, 7, { K: 31.62 })) } }, v = Z.verdict177(run, t5.control), lines = Z.report177(JSON.parse(JSON.stringify(run)), t5, fly);
ok("4 the verdict is in the registration's words", /^SLOW: EDGES TM9 RAW \d+\.\d\d NOT AS, TM9 MIXED 0\.00 AS, THREE RAW \d+\.\d\d \(c 0\.01\) NOT AS, THREE MIXED \d+\.\d\d \(c 0\.3\) NOT AS MEASURED; GRATINGS TM9 RAW 0\.25 Hz NOT AS, TM9 MIXED 0\.5 Hz AS, THREE RAW 1 Hz AS, THREE MIXED 1\.5 Hz AS MEASURED; TM9 RAW PLAIN p 0\.25, decay 1\.2 s: 9\.00, 9\.00; THREE MIXED BEND p 1, decay 1\.2 s, K 31\.6: 5\.00, 7\.00; BEST THREE MIXED BEND \(GROWTHS FITS, SPEEDS FIT, FAST PEAKS FORETOLD, WHOLE FORETOLD, SILENCE KEPT, TIMING KEPT\) STANDS, BETTER than Part 176's 7\.67 \(6\.08\)$/.test(v), v.slice(0, 90));
const worse = Z.verdict177({ ...run, arms: { "TM9 RAW PLAIN": arm(row("TM9 RAW PLAIN", 0.25, 7.67, 7.67), { silence: "LOST" }) } }, t5.control);
ok("4b an edge, a failure and no gain are said (7.67 itself is no gain)", /BEST TM9 RAW PLAIN \(AT THE EDGE: exponent\) \(.*SILENCE LOST.*\) DOES NOT STAND, NOT BETTER than Part 176's 7\.67 \(7\.67\)$/.test(worse));
ok("4c the report gives every detector, both constants, every arm and the verdict", lines.length === 2 + 4 + 2 + 3 + 2 * 6 + 1 && /slopes 1\.00, 1\.00, 0\.00, 0\.00, -1\.00$/.test(lines[2]) && /^THREE RAW's constant: 0\.0001: 9\.00, .*1: 9\.00$/.test(lines[6]) && /^THREE MIXED's constant: .*0\.3: 2\.00/.test(lines[7]) && /^THE FLY at 2\.5/.test(lines[8]) && /at the edge: exponent$/.test(lines[11]) && /fast peaks 80, 70, 40, miss 10\.00 FORETOLD; whole 7\.00, 7\.00, 7\.00 FORETOLD; silent .* KEPT; looms -1\.0, -20\.0, -60\.0, -160\.0 ms KEPT$/.test(lines[15]) && lines[lines.length - 1] === `VERDICT: ${v}`, String(lines.length));

// 5. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2SlowRun.json", import.meta.url))) {
    const x = read("lplc2SlowRun.json"), q = S.SPEEDS173, arms = names.flatMap((l) => q.stages.map((g) => S.arm173(l, g))), n = q.expos.length * q.taus.length, was = read("lplc2InputsRun.json").beside;
    ok("5 the committed run: every setting once, each arm the best of its rows, its misses its own curves' and traces', the constants the least misses', TM9 RAW Part 176's", x.rows.length === 4 * n * 29 && new Set(x.rows.map((z) => [z.arm, z.expo, z.tau, z.K, z.u].join())).size === x.rows.length && same(Object.keys(x.arms), arms) && r.states.every((s) => x.cs[s] === r.cs[x.cMisses[s].indexOf(Math.min(...x.cMisses[s]))] && near(N.missEdges175(x.alone[`THREE ${s}`].edges, t5.control), Math.min(...x.cMisses[s]))) && same(x.alone["TM9 RAW"].edges, was["TM9 raw"].edges)
        && arms.every((k) => { const a = x.arms[k], b = S.best173(x.rows, k); return JSON.stringify(b.joint) === JSON.stringify(a.row) && a.misses[0] === a.row.growths && D.miss155(a.traces, traces).miss === a.row.growths && near(S.missSpeeds173(a.curves, fly.curves), a.row.speeds) && S.fast173(a.peaks, fly) === a.fast; }));
} else console.log("  note  brain/lplc2SlowRun.json is not written yet, so its row is not run");

const named = ["SLOW177", "filters177", "sums177", "course177", "verdict177", "report177"];
ok("6 every export of brain/lplc2Slow.mjs is named here", same(Object.keys(Z).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Slow-selfcheck: ${fails} FAILED` : "lplc2Slow-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
