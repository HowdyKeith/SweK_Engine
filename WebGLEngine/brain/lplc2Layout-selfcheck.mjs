// WebGLEngine/brain/lplc2Layout-selfcheck.mjs -- the gate of brain/lplc2Layout.mjs (Part 187: LPLC2's own layout under the three-cell detector).
//
// It holds: the registered layouts and bars; what a layout does to a cell's arms and to what it subtracts; the rings and what they allow; the walk of many layouts at once against Part 161's, on the frames read and no others; a thin
// course made whole; the screen's fit, its thirds and its agreement; what goes on to the full tests; the verdict and the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 45 breaks of the library, 41 red by name on the first draft, 3 that stop the gate with an error (a course filled out of order, a silent cell let in twice), the UNBROKEN controls green.
//   settings (8) -> 1, 1b; a cell at a layout (6) -> 2, 2b; the rings (3) -> 2c; the walk (6) -> 3; a course made whole (4) -> 3b; the screen, its thirds, its agreement (7) -> 4 to 4c; the choice and the words (11) -> 5 to 5d.
//   GOT THROUGH: the screen's joint miss printed as its growths' (row 5d's made layouts had the two alike). They differ now, and it goes red.
"use strict";
import fs from "node:fs";
import * as A from "./lplc2Layout.mjs";
import * as D from "./lplc2Decay.mjs";
import * as G from "./lplc2Growth.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";
import * as Z from "./lplc2Slow.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const r = A.LAYOUT187, W = P.POP.window, by = Object.fromEntries(r.layouts.map((l) => [l.name, l]));

ok("1 the eighteen layouts", r.layouts.map((l) => l.name).join() === "OFFSET 0.5 RADIUS 0.75,OFFSET 0.5 RADIUS 1,OFFSET 0.5 RADIUS 1.25,OFFSET 0.5 RADIUS 1.5,OFFSET 1 RADIUS 0.75,AS IT STANDS,OFFSET 1 RADIUS 1.25,OFFSET 1 RADIUS 1.5,OFFSET 1.5 RADIUS 0.75,OFFSET 1.5 RADIUS 1,OFFSET 1.5 RADIUS 1.25,OFFSET 1.5 RADIUS 1.5,SUBTRACTION 0,SUBTRACTION 2,SUBTRACTION 4,MEASURED SUBTRACTION 0,MEASURED,MEASURED SUBTRACTION 2"
    && r.layouts.every((l) => (/^OFFSET/.test(l.name) ? l.name === `OFFSET ${l.offset} RADIUS ${l.radius}` && l.sub === 1 : l.offset === 1 && l.radius === 1 && l.sub === Number(/\d$/.exec(l.name)?.[0] ?? 1)) && l.kind === (/^MEASURED/.test(l.name) ? "measured" : "discs")));
ok("1b the detector, the reading and the bars", [r.stands, r.measured, r.detector, r.state, r.c].join() === "AS IT STANDS,MEASURED,THREE,MIXED,0.0001" && r.allowed === 0.1 && r.near === 0.25 && r.under === 15 && r.beat === 7.56 && r.by === 0.25 && r.thirds.join() === "4,9" && [r.every.growth, r.every[2.5], r.every[5], r.every[10]].join() === "5,20,10,5" && S.SPEEDS173.curves.join() === "2.5,5,10");

// 2. a cell
const arms = Object.fromEntries(["+x", "-x", "+y", "-y"].map((a, i) => [a, { layer: i + 1, offset: 6 + i, radius: 12 + i }])), wide = A.arms187(arms, by["OFFSET 1.5 RADIUS 0.75"]), opt = (n) => A.options187(arms, 40, by[n]), std = G.cellOptionsFor153(arms, 40, G.AS_IT_STANDS), cut = (o) => [o.opts.lpi.weight, o.opts.tangential.weight].join(), eqM = (a, b) => ["+x", "-x", "+y", "-y"].every((k) => same(a.M[k], b.M[k]) && same(a.opts.lpi.territories[k], b.opts.lpi.territories[k]));
ok("2 the offset and the radius each by its own factor; as it stands the arms themselves", wide["-x"].offset === 7 * 1.5 && wide["-x"].radius === 13 * 0.75 && wide["-x"].layer === 2 && A.arms187(arms, by["AS IT STANDS"]) === arms && arms["-x"].offset === 7);
ok("2b its options: the discs moved, the subtraction left; or the subtraction scaled, the discs left", eqM(opt("AS IT STANDS"), std) && cut(opt("AS IT STANDS")) === cut(std) && eqM(opt("SUBTRACTION 4"), std) && cut(opt("SUBTRACTION 4")) === "4,4" && cut(opt("SUBTRACTION 0")) === "0,0" && cut(opt("OFFSET 1 RADIUS 1.5")) === "1,1" && same(opt("OFFSET 1 RADIUS 1.5").M["+x"], G.cellOptionsFor153({ ...arms, "+x": { ...arms["+x"], radius: 18 } }, 40).M["+x"]) && cut(opt("MEASURED SUBTRACTION 2")) === "2,2");
const w = read("lplc2WeightRun.json"); ok("2c the rings: half the summed difference; the discs are allowed", near(A.apart187([0.5, 0.5, 0], [0.2, 0.5, 0.3]), 0.3) && near(A.apart187(w.flat.rings, w.measured.rings), 0.035, 0.001) && A.word187(0.1) === "ALLOWED" && A.word187(0.1001) === "RULED OUT");

// 3. the walk
const cell = (n) => O.compile151(opt(n), 0, 0, W), flat = (n) => { const c = cell(n); return V.weighted161(c, V.flat161(c)); }, layouts = { a: [flat("AS IT STANDS"), flat("OFFSET 0.5 RADIUS 0.75")], b: [flat("SUBTRACTION 4"), flat("OFFSET 1.5 RADIUS 1.5")] }, stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 16, last: 14 }, filters = Z.filters177(N.t5of175(read("arenz2017T5.json")).filters).MIXED;
const thin = A.walk187(stim, layouts, { model: A.model187(filters), every: 3 }), start = stim.hold[1] - 1, at = Array.from({ length: 16 }, (_, k) => k).filter((k) => k > start && (k - start) % 3 === 0), full = Object.fromEntries(["a", "b"].map((k) => [k, V.course161(stim, layouts[k], { W, model: N.layer175("THREE", { w: W, filters, c: 0.0001 }) })]));
ok("3 many layouts at once are Part 161's walk one at a time, bit for bit, on the frames read and on no others", Object.keys(thin).join() === "a,b" && at.length === 3 && ["a", "b"].every((k) => { const c = thin[k]; return c.n === 16 && c.hold === stim.hold && c.last === stim.last && Array.from(c.has).every((h, t) => h === (at.includes(t) ? 1 : 0)) && c.s.every((s, i) => at.every((t) => s[t] === full[k].s[i][t]) && s.some((x) => x !== 0) && s.every((x, t) => at.includes(t) || x === 0)); }) && thin.a.s[0][at[2]] !== thin.b.s[1][at[2]]);
const f = A.filled187({ n: 9, hold: [1, 3], last: 6, has: Uint8Array.from([0, 0, 0, 0, 1, 0, 1, 0, 0]), s: [[0, 0, 0, 0, 5, 0, 7, 0, 0], [0, 0, 0, 0, -1, 0, 2, 0, 0]] });
ok("3b a thin course made whole: each reading for the frames since the last, the last from then on, the wait nought", same(f.s[0], [0, 0, 0, 5, 5, 7, 7, 7, 7]) && same(f.s[1], [0, 0, 0, -1, -1, 2, 2, 2, 2]) && f.has.every((h) => h === 1) && f.last === 6 && refuses(() => A.filled187({ n: 2, hold: [1, 1], has: new Uint8Array(2), s: [] }), /nobody read/));

// 4. the screen, on made courses
const fly = X.fly171(read("klapoetke2017FigED3.json")), traces = D.fly155(read("klapoetke2017FigED4g.json")).traces, step = P.POP.step, made = (st, a, dead = false) => ({ n: st.n, hold: st.hold, last: st.last, has: new Uint8Array(st.n).fill(1), s: [1, dead ? -1 : 2].map((q) => Float64Array.from({ length: st.n }, (_, k) => { const j = (k - st.hold[1]) / Math.max(1, st.last - st.hold[1]); return j > 0 && j <= 1 ? q * a * (0.2 + Math.sin(3 * j)) : 0; })) });
const layer = (dead) => ({ grow: made(D.stimulus155("grow"), 1, dead), growths: O.STEPS151.map((n, i) => made(D.stimulus155(n), 1 / (i + 1))), speeds: Object.fromEntries(S.SPEEDS173.curves.map((v) => [v, made(X.stimulus171(v), 1)])) }), toFit = { growths: traces, curves: fly.curves }, L1 = layer(false), rows = A.screen187(L1, toFit, "X");
ok("4 the screen is Part 173's PLAIN fit at every power and decay; a layout with a silent cell has none", rows.length === S.SPEEDS173.expos.length * S.SPEEDS173.taus.length && rows.every((x) => x.arm === "X PLAIN") && JSON.stringify(rows.filter((x) => x.expo === 0.5)) === JSON.stringify(S.scan173(L1, toFit, "X", "PLAIN", 0.5)) && A.screen187(layer(true), toFit, "X") === null);
const R3 = [{ joint: 3, i: 0 }, { joint: 2, i: 1 }, { joint: 2, i: 2 }], fl = Object.fromEntries([2.5, 5, 10].map((v) => [v, new Array(17).fill(0)])), cv = Object.fromEntries([2.5, 5, 10].map((v) => [v, Array.from({ length: 17 }, (_, i) => (i < 4 ? 1 : i < 9 ? 2 : i === 16 && v === 10 ? 3 * Math.sqrt(24) : 0))]));
ok("4b the least row, the first of a tie; the misses over the first 4, the middle 5 and the last 8", A.least187(R3).i === 1 && A.thirds187(cv, fl).every((x, i) => near(x, i + 1)));
const kn = [{ expo: 1, tau: 1, joint: 9 }, { expo: 1, tau: 2, joint: 14.9 }, { expo: 2, tau: 1, joint: 15 }], mine = [{ expo: 2, tau: 1, joint: 90 }, { expo: 1, tau: 2, joint: 14.5 }, { expo: 1, tau: 1, joint: 9.1 }], gp = A.gap187(mine, kn); ok("4c the agreement: the largest gap at the same settings, under the limit only", near(gp.worst, 0.4) && gp.n === 2 && refuses(() => A.gap187(mine.slice(0, 2), kn), /missing/));

// 5. the words
const row = (k, a, b, more = {}) => ({ arm: k, expo: 0.5, tau: 1.2, ...more, growths: a, speeds: b, joint: S.joint173(a, b) }), sc = (j, apart) => ({ row: row("", 0.6 * j, Math.sqrt(1.64) * j), apart, thirds: [1, 2, 3], curves: fly.curves });
const arm = (q, o = {}) => ({ row: q, alone: { growths: q, speeds: q }, misses: [5, 5, 5], each: [1, 2, 3, 4], traces, curves: fly.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], miss: 0.003, word: "KEPT" }, ...o });
const screen = { "OFFSET 1 RADIUS 1.5": sc(5, 0.2), "OFFSET 0.5 RADIUS 1": null, "AS IT STANDS": sc(7.6, 0.035), "OFFSET 1 RADIUS 1.25": sc(7, 0.1), MEASURED: sc(8, 0) }, c1 = A.choose187(screen), full3 = ["OFFSET 1 RADIUS 1.25", "MEASURED", "OFFSET 1 RADIUS 1.5"];
ok("5 the best allowed, the measured one and the best of all go on, none twice, none that has a silent cell", c1.allowed === full3[0] && c1.all === full3[2] && c1.full.join() === full3.join() && A.choose187({ MEASURED: sc(5, 0), "AS IT STANDS": sc(6, 0.03) }).full.join() === "MEASURED" && A.choose187({ MEASURED: null, "AS IT STANDS": sc(6, 0.03) }).full.join() === "AS IT STANDS");
const arms3 = Object.fromEntries(full3.flatMap((k, i) => [[`${k} PLAIN`, arm(row(`${k} PLAIN`, 7.32, 7.32), i ? { silence: "LOST" } : {})], [`${k} BEND`, arm(row(`${k} BEND`, i === 2 ? 7 : 9, i === 2 ? 5 : 9, { K: 31.62 }))]])), run = { counted: 2, checked: "x", screen, arms: arms3 }, v = A.verdict187(run), lines = A.report187(JSON.parse(JSON.stringify(run)), fly);
ok("5b a layout's better stage, PLAIN if they tie", A.stage187(arms3, "MEASURED") === "MEASURED PLAIN" && A.stage187(arms3, full3[2]) === `${full3[2]} BEND` && A.stage187({ "X PLAIN": { row: { joint: 1 } }, "X BEND": { row: { joint: 1 } } }, "X") === "X PLAIN");
ok("5c the verdict is in the registration's words", v.startsWith("LAYOUT: AS IT STANDS 7.60; BEST ALLOWED OFFSET 1 RADIUS 1.25 7.00; BEST OF ALL OFFSET 1 RADIUS 1.5 5.00 RULED OUT; MEASURED 8.00; OFFSET 1 RADIUS 1.25 (GROWTHS FITS, SPEEDS FIT, FAST PEAKS FORETOLD, WHOLE FORETOLD, SILENCE KEPT, TIMING KEPT) STANDS, NOT BETTER than 7.56 (7.32); MEASURED (") && /MEASURED \(.*SILENCE LOST, TIMING KEPT\) DOES NOT STAND, NOT BETTER/.test(v) && /; OFFSET 1 RADIUS 1\.5 \([^)]*\) STANDS, BETTER than 7\.56 \(6\.08\)$/.test(v) && /MEASURED NOT ADMISSIBLE;/.test(A.verdict187({ screen: { MEASURED: null, "OFFSET 1 RADIUS 1.25": screen["OFFSET 1 RADIUS 1.25"], "AS IT STANDS": screen["AS IT STANDS"] }, arms: arms3 }))
    && / BETTER than 7\.56 \(7\.30\)$/.test(A.verdict187({ screen: { [full3[0]]: screen[full3[0]] }, arms: { [`${full3[0]} PLAIN`]: arm(row("", 7.3, 7.3)), [`${full3[0]} BEND`]: arm(row("", 9, 9)) } })), v.slice(0, 120));
ok("5d the report: the layouts from the best on, the fly, every test, the verdict", lines.length === 1 + 5 + 3 + 6 * 6 + 1 && lines[1] === "OFFSET 1 RADIUS 1.5: joint 5.00 (growths 3.00, speeds 6.40) at p 0.5, decay 1.2 s; speeds by thirds 1.0, 2.0, 3.0; rings off by 0.200 RULED OUT" && lines[5] === "OFFSET 0.5 RADIUS 1: NOT ADMISSIBLE" && /^THE FLY at 2\.5/.test(lines[6]) && /^OFFSET 1 RADIUS 1\.25 BEND: p 0\.5, decay 1\.2 s, K 31\.6: joint 9\.00; growths 5\.00, 5\.00, 5\.00 FITS \(each 1\.0, 2\.0, 3\.0, 4\.0\); speeds 9\.00 DO NOT FIT$/.test(lines[15])
    && /fast peaks 80, 70, 40 against .*, miss 10\.00 FORETOLD; whole 7\.00, 7\.00, 7\.00 FORETOLD$/.test(lines[13]) && /looms -1\.0, -20\.0, -60\.0, -160\.0 ms \(miss 3\.00\) KEPT$/.test(lines[14]) && lines[45] === `VERDICT: ${v}`, String(lines.length));

// 6. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2LayoutRun.json", import.meta.url))) {
    const x = read("lplc2LayoutRun.json"), q = S.SPEEDS173, c = A.choose187(x.screen), names = c.full.flatMap((l) => ["PLAIN", "BEND"].map((g) => S.arm173(l, g)));
    ok("6 the committed run: every layout screened, the chosen ones through every test, each arm the best of its rows, its misses its own curves' and traces', MEASURED's rings Part 162's", x.counted === 83 && Object.keys(x.screen).join() === r.layouts.map((l) => l.name).join() && Object.keys(x.arms).join() === names.join() && x.rows.length === c.full.length * q.expos.length * q.taus.length * (1 + q.Ks.length)
        && Object.values(x.screen).every((s) => s === null || (near(S.missSpeeds173(s.curves, fly.curves), s.row.speeds) && near(A.apart187(s.rings, x.screen.MEASURED.rings), s.apart) && A.thirds187(s.curves, fly.curves).every((z, i) => near(z, s.thirds[i])))) && x.screen.MEASURED.rings.every((z, i) => near(z, w.measured.rings[i])) && x.screen["AS IT STANDS"].rings.every((z, i) => near(z, w.flat.rings[i]))
        && names.every((k) => { const a = x.arms[k], b = S.best173(x.rows, k); return JSON.stringify(b.joint) === JSON.stringify(a.row) && a.misses[0] === a.row.growths && D.miss155(a.traces, traces).miss === a.row.growths && near(S.missSpeeds173(a.curves, fly.curves), a.row.speeds) && S.fast173(a.peaks, fly) === a.fast; }));
} else console.log("  note  brain/lplc2LayoutRun.json is not written yet, so its row is not run");

const named = ["LAYOUT187", "arms187", "options187", "apart187", "word187", "walk187", "model187", "filled187", "screen187", "least187", "thirds187", "gap187", "choose187", "stage187", "verdict187", "report187"];
ok("7 every export of brain/lplc2Layout.mjs is named here", Object.keys(A).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2Layout-selfcheck: ${fails} FAILED` : "lplc2Layout-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
