// WebGLEngine/brain/lplc2OnT5-selfcheck.mjs -- the gate of brain/lplc2OnT5.mjs (Part 195: LPLC2's cells on Part 194's detector).
//
// It holds: the registered detectors, bars and margins; the numbers taken from Part 194's run and no others; the filters; the maps against layer193 and against a sum done by hand, in four directions and on both light paths;
// the walk against Part 183's and against the cells' sums one by one; the drive under a standing disc; the words, the bests, the verdict and the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 55 breaks of the library beside four UNBROKEN controls, all 55 red by name, the controls green.
//   settings and numbers (15) -> 1, 2, 3; the maps (16) -> 4 to 4e; the walk (7) -> 5 to 5d; the standing disc (6) -> 6; the bests, words and report (11) -> 7 to 9.
"use strict";
import fs from "node:fs";
import * as E from "./lplc2Beside.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as T from "./t5Voltage.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";
import * as Y from "./lplc2Both.mjs";
import * as Z from "./lplc2OnT5.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-12) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const r = Z.ONT5195, voltage = read("t5VoltageRun.json"), table = N.t5of175(read("arenz2017T5.json")).filters, ds = Z.detectors195(voltage), F = Z.filters195(table), cells4 = ["Tm1", "Tm2", "Tm4", "Tm9"];

ok("1 the settings are Part 195's", JSON.stringify(r.detectors.map((d) => [d.name, d.mid, d.power, d.paths.join("+")])) === JSON.stringify([["T5 TM2", "Tm2", 2, "off+on"], ["T5 TM4", "Tm4", 2, "off+on"], ["T5 TM1", "Tm1", 2, "off+on"], ["T5 TM2 POWER 1", "Tm2", 1, "off+on"], ["T5 TM2 POWER 3", "Tm2", 3, "off+on"], ["T5 TM2 DARK", "Tm2", 2, "off"]])
    && r.candidates === 3 && r.known === "THREE MIXED 0.01" && r.near === 0.25 && r.under === 15 && r.loomS === 0.001 && r.stages.join() === "PLAIN,BEND" && r.beat === 7.49 && r.by === 0.25 && r.appears === 1 && r.early === 0.5 && JSON.stringify(r.every) === '{"5":10,"10":5,"growth":5,"2.5":20}' && read("lplc2AppearanceRun.json").refit["SHARP BEND"].three.three.toFixed(2) === "7.49", JSON.stringify(r.every));
const winner = voltage.found.reduce((a, x) => (x.score < a.score ? x : a));
ok("2 the numbers are Part 194's own, the winner's first", JSON.stringify([ds[0].arr, ds[0].p]) === JSON.stringify([winner.arr, winner.p]) && ds.every((d) => d.arr.X === "Tm9" && d.arr.Z === "Tm9" && d.arr.state === "mixed" && d.arr.Y === d.mid && voltage.found.some((x) => x.p === d.p)) && [3, 4, 5].every((i) => ds[i].p === ds[0].p) && refuses(() => Z.detectors195({ found: voltage.found.filter((x) => x.arr.Y !== "Tm4") }), /no arrangement for T5 TM4/));
ok("3 Tm9 is slow, the others as measured in control", F.Tm9 === table.raw.Tm9 && ["Tm1", "Tm2", "Tm4"].every((c) => F[c] === table.control[c]) && Object.keys(F).join() === cells4.join());

part("4", () => {
    const w = 41, eyes = N.inputs175({ w, h: 1, filters: F, r: { ...N.INPUTS175, cells: cells4 } }), pairs = ds.map((d) => [1, -1].map((s) => T.layer193(table, d.arr, d.p, w, 1, d.power, { ...T.VOLT193, apart: 5 * s }))); let bad = 0, seen = 0;
    for (let k = 0; k < 300; k++) { const f = { w, h: 1, data: Float32Array.from({ length: w }, (_, i) => (i < k / 7 ? 0 : 0.5)) }, sig = eyes.step(f), maps = pairs.map((q) => q.map((l) => l.step(f).maps)); if (sig) ds.forEach((d, i) => { const m = Z.maps195({ ...d, paths: ["off"] }, sig, w, 1).dh; for (let x = 10; x < w - 10; x++) { if (m[x] !== maps[i][0].dh[x] - maps[i][1].dh[x]) bad++; if (m[x] > 0) seen++; } }); }
    ok("4 the dark map is layer193's rightward less its leftward, bit for bit", bad === 0 && seen > 5000, `${seen} answers`);
    const n = 13, rand = (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })(), make = () => Object.fromEntries(cells4.map((c) => [c, { off: Float64Array.from({ length: n * n }, rand), on: Float64Array.from({ length: n * n }, rand) }])), sig = make(), d = { ...ds[1], p: { a: 2, m: 3, i: 1.5, r: 0.25 } }, m = Z.maps195(d, sig, n), k = 6 * n + 6;
    const by = (g, s) => { const e = 2 * sig.Tm9[s][k - g] + 3 * sig.Tm4[s][k], q = 1.5 * sig.Tm9[s][k + g]; return Math.max(0, (e - 0.25 * q) / (1 + e + q)) ** 2; };
    ok("4b by hand, right less left and down less up, both paths added", near(m.dh[k], by(5, "off") - by(-5, "off") + by(5, "on") - by(-5, "on")) && near(m.dv[k], by(5 * n, "off") - by(-5 * n, "off") + by(5 * n, "on") - by(-5 * n, "on")) && m.q === null);
    const turn = (a) => Float64Array.from(a, (_, i) => a[(i % n) * n + Math.floor(i / n)]), turned = Object.fromEntries(cells4.map((c) => [c, { off: turn(sig[c].off), on: turn(sig[c].on) }])), t = Z.maps195(d, turned, n), mirrored = Object.fromEntries(cells4.map((c) => [c, { off: sig[c].off.slice().reverse(), on: sig[c].on.slice().reverse() }])), z = Z.maps195(d, mirrored, n);
    ok("4c turned and mirrored frames give turned and mirrored maps", same(t.dv, turn(m.dh)) && same(t.dh, turn(m.dv)) && z.dh.every((v, i) => near(v, -m.dh[n * n - 1 - i])) && z.dv.every((v, i) => near(v, -m.dv[n * n - 1 - i])));
    ok("4d nothing within five degrees of the border, something inside", m.dh.every((v, i) => (i % n >= 5 && i % n < n - 5) === (v !== 0)) && m.dv.every((v, i) => (Math.floor(i / n) >= 5 && Math.floor(i / n) < n - 5) === (v !== 0)));
    const none = Z.maps195({ ...d, p: { a: 0.01, m: 0.01, i: 9, r: 1 } }, sig, n); ok("4e a voltage below nought is nothing", none.dh.every((v) => Math.abs(v) < 1e-3));
});

part("5", () => {
    const W = P.POP.window, cell = (o, R) => O.compile151(P.cellOptionsWith({ offset: o, radius: R }), 0, 0, W), cells = [cell(20, 15), cell(17, 16)], flat = cells.map((c) => V.weighted161(c, V.flat161(c))), stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 16, last: 14 }, two = [ds[0], ds[5]], K = E.BESIDE183.detectors.filter((d) => d.name === r.known);
    const every1 = Z.walk195(stim, cells, { filters: F, detectors: two, known: K }), old = E.course183(stim, cells, { filters: E.filters183(table), every: 1, detectors: K })[r.known], eyes = N.inputs175({ w: W, filters: F, r: { ...N.INPUTS175, cells: cells4 } }); let room = null, good = true, some = 0;
    for (let k = 0; k < 16; k++) { const sig = eyes.step(stim.frame(k)); if (!sig) continue; for (const d of two) { room = O.prepare151(Z.maps195(d, sig, W), W, {}, room); flat.forEach((c, i) => { const y = V.sum161(c, room, W); if (y !== every1[d.name].s[i][k]) good = false; if (y !== 0) some++; }); } }
    ok("5 the walk is the cells' own sums on the maps, frame by frame", good && some > 40 && Object.keys(every1).join() === `T5 TM2,T5 TM2 DARK,${r.known}` && every1["T5 TM2"].hold === stim.hold && every1["T5 TM2"].last === 14 && every1["T5 TM2"].n === 16 && every1["T5 TM2"].has[0] === 0 && every1["T5 TM2"].has.slice(1).every((x) => x === 1), `${some} sums`);
    ok("5b the detector that walks along is Part 183's walk, bit for bit", old.s.every((q, i) => same(q, every1[r.known].s[i])) && same(old.has, every1[r.known].has) && old.s[0].some((x) => x !== 0));
    const thin = Z.walk195(stim, cells, { filters: F, detectors: two, every: 3 })["T5 TM2"], whole = every1["T5 TM2"], at = (k) => [2, 5, 8, 11, 14, 14].find((q, i) => q >= k || i === 5);
    ok("5c read every third frame, counted from the growth's start both ways, and held between", stim.hold[1] === 6 && thin.has.every((x) => x === 1) && thin.s.every((q, i) => q.every((x, k) => x === whole.s[i][at(k)])));
    const asked = [], timed = { n: 10, last: 8, theta: (k) => 10 + Math.floor(k / 3) }, t = Z.walk195(timed, cells, { filters: F, detectors: [ds[0]], frameOf: (k) => { asked.push(k); return P.discFrame(timed.theta(k), W); } })["T5 TM2"], drawn = Z.walk195({ ...timed, frame: (k) => P.discFrame(timed.theta(k), W) }, cells, { filters: F, detectors: [ds[0]] })["T5 TM2"];
    ok("5d a timed frame is drawn once a size and read every frame", asked.join() === "0,3,6,9" && t.s.every((q, i) => same(q, drawn.s[i])) && t.s[0][9] !== 0 && t.has.slice(1).every((x) => x === 1));
});
part("6", () => {
    const n = 1400, hold = [1, 1201], course = (f) => ({ n, hold, s: [1, 2].map((g) => Float64Array.from({ length: n }, (_, k) => g * f(k))) }), grow = course((k) => (k < 1201 ? 99 : k === 1300 ? 10 : 1)), one = { ...course((k) => (k === 100 ? 4 : k === 700 ? 8 : k === 1200 ? 2 : k === 1201 ? 50 : k === 0 ? 70 : 0.1)), hold: [1, 1201] }, low = course(() => -3);
    const [a, b] = Z.stand195(grow, [one, low], { ...r, early: 0.5 }, 0.001);
    ok("6 a standing disc's drive: the first half second's largest and the last value, over the growing disc's largest", near(a.early, 0.4) && near(a.end, 0.2) && b.early === 0 && b.end === 0 && near(Z.stand195(grow, [one], r, 0.0005)[0].early, 0.8) && near(Z.stand195(grow, [{ ...one, s: [one.s[0], one.s[0]] }])[0].end, 0.15), JSON.stringify([a, b]));
});

const fly = { ...X.fly171(read("klapoetke2017FigED3.json")), appears: read("klapoetke2017FigED4.json").staticPct }, row = (arm, three, more = {}) => ({ arm, expo: 0.5, tau: 1.2, growths: 4, speeds: 7, appearing: 0.9, pct: [3, 6, 3, 1], three, joint: 5, ...(/BEND/.test(arm) ? { K: 31.62 } : {}), ...more });
const arm = (q, o = {}) => ({ row: q, alone: { growths: 1.5, speeds: 2.5, appearing: 0.5 }, bare: 4.25, misses: [4, 4, 4], traces: [[1, 9], [2, 8], [3, 7], [4, 6]], curves: fly.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], miss: 0.003, without: 0.004, word: "KEPT" }, ...o });
const arms = Object.fromEntries(r.detectors.flatMap((d, i) => r.stages.map((s, j) => { const k = S.arm173(d.name, s); return [k, arm(row(k, i > 2 ? 1 : 7.3 + i + j))]; }))); arms["T5 TM4 BEND"] = arm(row("T5 TM4 BEND", 6));
const own = Object.fromEntries(r.detectors.map((d) => [d.name, { target: { expo: 0.4, size: 9, speed: 1.4 }, stand: [0.1, 0.2, 0.3, 0.4].map((x) => ({ early: x, end: x / 2 })) }])), run = { counted: 2, settings: 9, checked: "x", own, arms };
part("7", () => {
    ok("7 the least of the three, the first of a tie", Z.least195([{ three: 3 }, { three: 2, a: 1 }, { three: 2, a: 2 }]).a === 1 && Z.best195(arms, ["T5 TM2", "T5 TM4", "T5 TM1"]) === "T5 TM4 BEND" && Z.best195(arms, ["T5 TM2"]) === "T5 TM2 PLAIN" && Z.best195({ ...arms, "T5 TM2 BEND": arm(row("T5 TM2 BEND", 7.3)) }, ["T5 TM2"]) === "T5 TM2 PLAIN");
    const e = (o, q = {}) => Z.ends195(arm(row("T5 TM4 BEND", 6, q), o)), w = Z.words195(arm(row("x BEND", 6, { appearing: 1.01 })));
    ok("7b STANDS asks all seven", e({}).stands && !e({}, { appearing: 1.01 }).stands && e({}, { appearing: 1 }).stands && !e({ misses: [6, 6, 6] }).stands && !e({}, { speeds: 7.6 }).stands && !e({ fast: 11 }).stands && !e({ whole: [8, 8, 8] }).stands && !e({ silence: "LOST" }).stands && !e({ timing: { word: "LOST" } }).stands && w.appearing === "DOES NOT FIT" && w.growths === "FITS");
    ok("7c BETTER is a quarter under 7.49", e({}, { three: 7.24 }).better && !e({}, { three: 7.25 }).better);
});
part("8", () => {
    const v = Z.verdict195(run), say = "ON T5: BEST T5 TM4 BEND p 0.5, decay 1.2 s, K 31.6: GROWTHS 4.00 FITS, SPEEDS 7.00 FIT, APPEARING 0.90 FITS, FAST PEAKS FORETOLD, WHOLE FORETOLD, SILENCE KEPT, TIMING KEPT: STANDS, BETTER than 7.49 (6.00); ";
    ok("8 the verdict is in the registration's words, the reported ones left out of it", v === `${say}MIDDLE CELL MATTERS`, v);
    const all = Object.fromEntries(Object.keys(arms).map((k) => [k, arm(row(k, k === "T5 TM4 BEND" ? 6 : 7))])), poor = Object.fromEntries(Object.keys(arms).map((k) => [k, arm(row(k, 9, { expo: 3, growths: 6, speeds: 8, appearing: 5 }), { misses: [6, 6, 6], silence: "LOST" })]));
    ok("8b the middle cell does not matter when the words agree, though the misses differ", Z.verdict195({ ...run, arms: all }) === `${say}WHICHEVER THE MIDDLE CELL` && /MIDDLE CELL MATTERS$/.test(Z.verdict195({ ...run, arms: { ...all, "T5 TM1 PLAIN": arm(row("T5 TM1 PLAIN", 6.5), { silence: "LOST" }) } })));
    ok("8c a poor one says so", /^ON T5: BEST T5 TM2 PLAIN p 3, decay 1\.2 s \(AT THE EDGE: exponent\): GROWTHS 6\.00 DOES NOT FIT, SPEEDS 8\.00 DO NOT FIT, APPEARING 5\.00 DOES NOT FIT, .*SILENCE LOST, TIMING KEPT: DOES NOT STAND, NOT BETTER than 7\.49 \(9\.00\); WHICHEVER/.test(Z.verdict195({ ...run, arms: poor })), Z.verdict195({ ...run, arms: poor }).slice(0, 200));
    const lines = Z.report195(JSON.parse(JSON.stringify(run)), fly);
    ok("8d the report", lines.length === 5 + 6 * 7 + 1 && lines[0] === "PART 195: 2 cells, 9 settings; x" && lines[1] === "THE FLY appearing 3.6, 6.5, 3.0, 1.1 %" && lines[5] === "T5 TM2: standing disc, drive early 10.0, 20.0, 30.0, 40.0 %, at the end 5.0, 10.0, 15.0, 20.0 %; beside the target p 0.4: SIZE 9.00, SPEED 1.40"
        && lines[16] === "  BEND: p 0.5, decay 1.2 s, K 31.6: three 6.00; growths 4.00, 4.00, 4.00 FITS, without the appearance 4.25; speeds 7.00 FIT; appearing 3.0, 6.0, 3.0, 1.0 %, miss 0.90 FITS" && /^ {4}peaks 9, 8, 7, 6 %; fast 80, 70, 40 against .*, miss 10\.00 FORETOLD; whole 7\.00, 7\.00, 7\.00 FORETOLD; silent b 0\.10, .* KEPT; looms -1\.0, -20\.0, -60\.0, -160\.0 ms \(miss 3\.00 against 4\.00\) KEPT$/.test(lines[17]) && /^ {4}at 2\.5 deg\/s: .*; at 10 deg\/s: .*; alone: growths 1\.50, speeds 2\.50, appearing 0\.50$/.test(lines[18]) && lines[47] === `VERDICT: ${v}`, lines[16]);
});
part("9", () => {
    const target = Y.target181(read("lplc2BothRun.json").arms.BEND), courses = Object.fromEntries(Y.BOTH181.speeds.map((v) => { const s = X.stimulus171(v), n = s.n; return [v, { n, hold: s.hold, last: s.last, has: new Uint8Array(n).fill(1), s: [1, 2].map((g) => Float64Array.from({ length: n }, (_, k) => (k > s.hold[1] && k < s.last ? g * (1 + Math.sin((3 * (k - s.hold[1])) / (s.last - s.hold[1]))) : 0))) }]; }));
    const mine = Z.own195(courses, target), want = E.read183(E.owns183(Object.fromEntries(Object.entries(courses).map(([v, c]) => [v, E.parts183(c, Number(v), 1)]))), target); ok("9 a detector's own curves are read by Part 183's reader", JSON.stringify(mine) === JSON.stringify({ expo: want.expo, size: want.size, speed: want.speed }) && Number.isFinite(mine.size) && mine.speed > 0, JSON.stringify(mine));
});
if (fs.existsSync(new URL("./lplc2OnT5Run.json", import.meta.url))) part("10", () => {
    const x = read("lplc2OnT5Run.json"), q = S.SPEEDS173, traces = read("klapoetke2017FigED4g.json"), names = r.detectors.flatMap((d) => r.stages.map((s) => S.arm173(d.name, s)));
    ok("10 the committed run: every arm, its misses its own curves', its three their mean square, its peaks its traces'", !!traces && x.counted === 83 && x.settings === 6 * q.expos.length * q.taus.length * (1 + q.Ks.length) && Object.keys(x.arms).join() === names.join() && names.every((k) => { const a = x.arms[k], g = a.row; return a.misses[0] === g.growths && near(S.missSpeeds173(a.curves, fly.curves), g.speeds, 1e-9) && S.fast173(a.peaks, fly) === a.fast && near(Math.sqrt((g.growths ** 2 + g.speeds ** 2 + g.appearing ** 2) / 3), g.three, 1e-9) && near(Math.sqrt(g.pct.reduce((s, p, i) => s + (p - fly.appears[i]) ** 2, 0) / 4), g.appearing, 1e-9) && a.alone.growths <= g.growths && a.alone.speeds <= g.speeds && a.alone.appearing <= g.appearing; }) && r.detectors.every((d) => x.own[d.name].stand.length === 4));
}); else console.log("  --    brain/lplc2OnT5Run.json is not there yet (the round has not run)");

const named = ["ONT5195", "detectors195", "filters195", "maps195", "walk195", "stand195", "least195", "words195", "ends195", "best195", "verdict195", "report195", "own195"];
ok("11 every export of brain/lplc2OnT5.mjs is named here", Object.keys(Z).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2OnT5-selfcheck: ${fails} FAILED` : "lplc2OnT5-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
