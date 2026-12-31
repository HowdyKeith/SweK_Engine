// WebGLEngine/brain/lplc2Ways-selfcheck.mjs -- the gate of brain/lplc2Ways.mjs (Part 201: eight ways from T5's voltage to LPLC2) and of the maker of maps it added to lplc2OnT5.walk195.
//
// It holds: the registered ways and bars; the surround's mean by plain summing, and that a full field leaves nothing; the voltages by hand and as maps195's; each way by hand, reading after reading; the walk with a maker; the detectors;
// the repeat of Part 199's arms; the readings, the verdict and the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 52 breaks (49 of the library, 3 of the walk's maker) beside four UNBROKEN controls: all 52 red by name, the controls green.
"use strict";
import fs from "node:fs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as Q from "./t5Patched.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as T from "./t5Voltage.mjs";
import * as V from "./lplc2Ways.mjs";
import * as X from "./lplc2Release.mjs";
import * as Z from "./lplc2OnT5.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-12) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), at = (f) => new URL(`./${f}`, import.meta.url), read = (f) => JSON.parse(fs.readFileSync(at(f), "utf8")), js = JSON.stringify, same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const r = V.ON201, table = N.t5of175(read("arenz2017T5.json")).filters, passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), under = Q.under199(read("t5PatchedRun.json"), table, read("kohn2021TmFlash.json").cells, Q.fly199(passing, flash, read("gruntman2019T5Hold.json")), T.fly193(passing, flash, T.VOLT193.held)), ds = V.detectors201(under), by = Object.fromEntries(ds.map((d) => [d.name, d]));

ok("1 the ways and the bars are Part 201's", js(V.WAYS201.map((w) => [w.name, w.power, w.first, w.step && [w.step.hp, w.step.lp], w.around])) === js([["AS IT STANDS", 2, false, null, null], ["SUBTRACTED FIRST", 2, true, null, null], ["STEP 2.41", 2.53, false, [0.45, 2.41], null], ["STEP 0.41", 2.53, false, [0.45, 0.41], null], ["STEP 0", 2.53, false, [0.45, 0], null], ["SURROUND 15", 2, false, null, 15], ["SURROUND 7", 2, false, null, 7], ["SURROUND 15 STEP 0.41", 2.53, false, [0.45, 0.41], 15]])
    && r.detectors === V.WAYS201 && r.candidates === 8 && r.mid === "Tm4" && r.goes === 4.29 && r.stays === 22.8 && r.repeats === 1e-9 && Object.keys(Z.ONT5195).every((k) => k === "detectors" || k === "candidates" || r[k] === Z.ONT5195[k]));
ok("2 the detector is Part 200's MET one, the same for all eight", ds.length === 8 && ds.every((d, i) => d.name === V.WAYS201[i].name && js(d.plain) === '{"X":"Tm9","Y":"Tm4","Z":"Tm9","state":"mixed"}' && d.p === ds[0].p && js(d.arr) === js(under.detectors[1].arr) && d.paths.join() === "off,on" && typeof d.maker === "function") && Q.PATCH199 && read("t5PatchedRun.json").sets.IMAGED.some((x) => js(x.p) === js(ds[0].p) && x.score < 0.53));
let seed = 7; const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647, n = 17, names = [...new Set(["X", "Y", "Z"].map((k) => ds[0].arr[k]))], signal = (f = rand) => Object.fromEntries(names.map((c) => [c, { off: Float64Array.from({ length: n * n }, f), on: Float64Array.from({ length: n * n }, f) }]));
part("3", () => {
    const w = 9, h = 6, v = Float64Array.from({ length: w * h }, rand), out = V.around201(v, w, h, 2); let bad = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let s = 0, m = 0; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (Math.abs(i - x) <= 2 && Math.abs(j - y) <= 2) { s += v[j * w + i]; m++; } if (!near(out[y * w + x], s / m)) bad++; }
    const room = new Float64Array(w * h).fill(9); ok("3 the surround is the mean over the square, over what lies inside", bad === 0 && V.around201(v, w, h, 2, room) === room && same(Array.from(room), Array.from(out)) && V.around201(new Float64Array(w * h).fill(0.5), w, h, 3).every((x) => near(x, 0.5)));
});
const cell = (d, sig, s, q, g) => { const { a, m, i, r: b } = d.p, e = a * sig[d.arr.X][s][q - g] + m * sig[d.arr.Y][s][q], z = i * sig[d.arr.Z][s][q + g]; return Math.max(0, (e - b * z) / (1 + e + z)); }, G4 = [1, -1, n, -n].map((x) => 5 * x), c0 = 8 * n + 8;
part("4", () => {
    const d = { ...ds[0], p: { a: 2, m: 3, i: 1.5, r: 0.25 } }, sig = signal(), v = V.volts201(d, sig, "on", n), low = V.volts201({ ...d, p: { a: 0.01, m: 0.01, i: 9, r: 1 } }, sig, "on", n);
    ok("4 the four voltages by hand, none under nought, none where an arm reaches outside", v.every((m, k) => m.every((x, i) => { const at = k < 2 ? i % n : Math.floor(i / n); return at >= 5 && at < n - 5 ? near(x, cell(d, sig, "on", i, G4[k])) : x === 0; })) && v.every((m) => m[c0] > 0) && low.every((m) => m.every((x) => x >= 0)) && low.some((m) => m[c0] === 0));
    const m = Z.maps195(d, sig, n), mine = V.maker201(d, n)(sig); ok("4b as it stands is maps195, bit for bit", same(Array.from(mine.dh), Array.from(m.dh)) && same(Array.from(mine.dv), Array.from(m.dv)) && mine.q === null && m.dh.some((x) => x !== 0));
});
part("5", () => {
    const every = 4, dt = 0.001 * every, frames = [signal(), signal(), signal(() => rand() * 0.2), signal(), signal()], one = (name) => { const d = by[name], make = V.maker201(d, n, every, n, 0.001); return frames.map((f) => make(f)); };
    const v = frames.map((f) => ["off", "on"].map((s) => V.volts201(ds[0], f, s, n))), S2 = (x, p) => Math.sign(x) * Math.abs(x) ** p, sum = (f) => [0, 1].map(f).reduce((a, x) => a + x, 0), centre = (name, h) => one(name).every((m, t) => near(m.dh[c0], h(t, 0), 1e-11) && near(m.dv[c0], h(t, 2), 1e-11));
    ok("5 subtracted first, then squared with its sign", centre("SUBTRACTED FIRST", (t, k) => sum((s) => S2(v[t][s][k][c0] - v[t][s][k + 1][c0], 2))));
    const around = (m, d) => { let s = 0, c = 0; for (let y = Math.max(0, 8 - d); y <= Math.min(n - 1, 8 + d); y++) for (let x = Math.max(0, 8 - d); x <= Math.min(n - 1, 8 + d); x++) { s += m[y * n + x]; c++; } return Math.max(0, m[c0] - s / c); };
    ok("5b the surrounds: less their own mean, cut, squared, then the difference", [["SURROUND 7", 7], ["SURROUND 15", 15]].every(([name, d]) => centre(name, (t, k) => sum((s) => around(v[t][s][k], d) ** 2 - around(v[t][s][k + 1], d) ** 2))) && one("SURROUND 7").some((m) => m.dh[c0] !== 0));
    const steps = (lp, get) => { const st = {}; return frames.map((_, t) => [0, 1].map((s) => [0, 1, 2, 3].map((k) => { const q = (st[`${s}${k}`] ??= { h: 0, l: 0 }), x = get(v[t][s][k]); q.h = x + (q.h - x) * Math.exp(-dt / 0.45); const u = Math.max(0, x - q.h); q.l = lp ? u + (q.l - u) * Math.exp(-dt / lp) : u; return q.l; }))); };
    const step = (name, lp, get) => { const y = steps(lp, get); return centre(name, (t, k) => sum((s) => y[t][s][k] ** 2.53 - y[t][s][k + 1] ** 2.53)); };
    ok("5c T4's step: high-pass, cut, low-pass, power, then the difference, its memory kept from reading to reading", step("STEP 2.41", 2.41, (m) => m[c0]) && step("STEP 0.41", 0.41, (m) => m[c0]) && step("STEP 0", 0, (m) => m[c0]) && step("SURROUND 15 STEP 0.41", 0.41, (m) => around(m, 15)));
    const a = V.maker201(by["STEP 0.41"], n, every), b = by["STEP 0.41"].maker(n, every), fresh = V.maker201(by["STEP 0.41"], n, every); a(frames[0]); ok("5d a maker has its own memory and the population's step", same(Array.from(b(frames[0]).dh), Array.from(fresh(frames[0]).dh)) && P.POP.step === 0.001 && !same(Array.from(a(frames[1]).dh), Array.from(V.maker201(by["STEP 0.41"], n, every)(frames[1]).dh)) && near(b(frames[1]).dh[c0], fresh(frames[1]).dh[c0]));
});
part("6", () => {
    const w = 81, d = by["SURROUND 15"], f = under.filters, eyes = N.inputs175({ w, filters: f, r: { ...N.INPUTS175, cells: Object.keys(f) } }), grey = { w, h: w, data: new Float32Array(w * w).fill(0.5) }, dark = { w, h: w, data: new Float32Array(w * w) }; eyes.step(grey); let left = 0, had = 0; const mid = 40 * w + 40;
    for (let t = 0; t < 40; t++) { const sig = eyes.step(dark), v = V.volts201(d, sig, "off", w); had = Math.max(had, v[0][mid]); left = Math.max(left, ...v.map((m) => m[mid] - V.around201(m, w, w, 15)[mid])); } ok("6 a full field of darkness drives T5 and leaves nothing after the surround", had > 0.01 && left < 1e-9 * had, `${had.toFixed(4)}, ${left}`);
});
part("7", () => {
    const W = P.POP.window, c = [O.compile151(P.cellOptionsWith({ offset: 20, radius: 15 }), 0, 0, W)], stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 12, last: 11 }, two = [by["AS IT STANDS"], by["STEP 0"]], go = (d, every) => Z.walk195(stim, c, { filters: under.filters, detectors: d, every }), a = go(two, 1), plain = go([{ ...two[0], maker: undefined }], 1), seen = [], spy = { ...two[0], name: "SPY", maker: (w, every) => { seen.push(w, every); const m = V.maker201(two[0], w, every); return (sig) => { seen.push("r"); return m(sig); }; } }, thin = go([spy, two[0]], 3);
    ok("7 the walk takes a maker's maps, one maker a walk, one call a reading", same(Array.from(a["AS IT STANDS"].s[0]), Array.from(plain["AS IT STANDS"].s[0])) && a["AS IT STANDS"].s[0].some((x) => x !== 0) && !same(Array.from(a["STEP 0"].s[0]), Array.from(a["AS IT STANDS"].s[0])) && seen.slice(0, 2).join() === `${W},3` && seen.length === 6 && same(Array.from(thin.SPY.s[0]), Array.from(thin["AS IT STANDS"].s[0])), seen.join());
});
const was = read("lplc2PatchedRun.json"), copy = (x) => JSON.parse(js(x)), old = (s) => was.arms[S.arm173("T5 TM4 REFITTED", s)], runOf = (f) => ({ ...copy(was), own: Object.fromEntries(r.detectors.map((d) => [d.name, copy(was.own["T5 TM4 REFITTED"])])), arms: Object.fromEntries(r.detectors.flatMap((d, i) => r.stages.map((s) => { const x = copy(old(s)); x.row.arm = S.arm173(d.name, s); f(x, d.name, s, i); return [x.row.arm, x]; }))) });
part("8", () => {
    const a = runOf(() => {}), moved = (f) => { const b = runOf(() => {}); f(b); return V.repeats201(b, was); }, k = "AS IT STANDS BEND"; const short = runOf(() => {}); short.arms[k].traces.pop();
    ok("8 the repeat: the greatest difference of any number of Part 199's two arms", V.repeats201(a, was) === 0 && near(moved((b) => { b.arms[k].row.three += 0.5; }), 0.5) && near(moved((b) => { b.arms[k].timing.times[2] -= 0.25; }), 0.25) && near(moved((b) => { b.arms["AS IT STANDS PLAIN"].curves[5][3] += 2; }), 2) && near(moved((b) => { b.arms[k].peaks[1] += 3; }), 3) && near(moved((b) => { b.arms[k].silent.b += 4; }), 4) && near(moved((b) => { b.own["AS IT STANDS"].stand[1].end += 0.1; }), 0.1, 1e-9) && moved((b) => { b.arms["STEP 0 BEND"].row.three = 0; }) === 0 && V.repeats201(short, was) === Infinity);
});
part("9", () => {
    const run = runOf((x, name, s, i) => { x.row.three = 20 - i + (s === "BEND" ? 0.5 : 0); x.row.appearing = i === 2 ? 4.29 : i === 5 ? 1 : 4.3; x.fast = i === 5 ? 22.8 : 22.81; if (s === "BEND") { x.row.appearing = 0; x.fast = 0; } }), w = V.read201(run);
    ok("9 each way's better arm, and the two bars", w.map((x) => x.name).join() === V.WAYS201.map((x) => x.name).join() && w.every((x, i) => x.at === `${x.name} PLAIN` && x.three === 20 - i && x.stands === false && x.better === false) && w.map((x) => +x.goes).join("") === "00100100" && w.map((x) => +x.stays).join("") === "00000100");
    const v = V.verdict201(run), none = runOf((x) => { x.row.appearing = 9; x.fast = 50; }), good = runOf((x, n, s, i) => { x.row.three = i === 5 ? 7.24 : 9; });
    ok("9b the verdict, in the registration's words", v.startsWith("APPEARANCE GOES: STEP 2.41, SURROUND 15; FAST STAY: SURROUND 15; BEST SURROUND 15 STEP 0.41 PLAIN p 3, decay 0.7 s (AT THE EDGE: exponent): GROWTHS ") && v.endsWith("DOES NOT STAND, NOT BETTER than 7.49 (13.00)") && V.verdict201(none).startsWith("APPEARANCE GOES: NONE; FAST STAY: NONE; BEST AS IT STANDS PLAIN") && V.verdict201(good).endsWith("DOES NOT STAND, BETTER than 7.49 (7.24)"), v);
    const fly = { appears: read("klapoetke2017FigED4.json").staticPct, ...X.fly171(read("klapoetke2017FigED3.json")) }, lines = V.report201(run, fly), base = Z.report195(run, fly, r); ok("9c the report", lines.length === base.length + 8 && lines[0].startsWith("PART 201: 83 cells") && js(lines.slice(1, base.length - 1)) === js(base.slice(1, -1)) && lines[base.length - 1] === "AS IT STANDS: three 20.00, appearing 4.30, fast 22.81" && lines[base.length + 4] === "SURROUND 15: three 15.00, appearing 1.00 GOES, fast 22.80 STAY" && lines[lines.length - 1] === `VERDICT: ${v}`);
});
if (fs.existsSync(at("lplc2WaysRun.json"))) part("10", () => { const x = read("lplc2WaysRun.json"), fly = { appears: read("klapoetke2017FigED4.json").staticPct, ...X.fly171(read("klapoetke2017FigED3.json")) }, arms = V.WAYS201.flatMap((d) => r.stages.map((s) => S.arm173(d.name, s))); ok("10 the committed run: its arms, its misses its own curves', Part 200's arms again", x.registered.includes("Part 201") && Object.keys(x.arms).join() === arms.join() && V.repeats201(x, was) <= 1e-9 && arms.every((k) => { const a = x.arms[k], g = a.row; return near(S.missSpeeds173(a.curves, fly.curves), g.speeds, 1e-9) && near(Math.sqrt((g.growths ** 2 + g.speeds ** 2 + g.appearing ** 2) / 3), g.three, 1e-9) && near(Math.sqrt(g.pct.reduce((s, p, i) => s + (p - fly.appears[i]) ** 2, 0) / 4), g.appearing, 1e-9); }), V.verdict201(x).slice(0, 120)); });
else console.log("  --    brain/lplc2WaysRun.json is not there yet (the round has not run)");
const named = ["WAYS201", "ON201", "around201", "volts201", "maker201", "detectors201", "repeats201", "read201", "verdict201", "report201"];
ok("11 every export of brain/lplc2Ways.mjs is named here", Object.keys(V).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2Ways-selfcheck: ${fails} FAILED` : "lplc2Ways-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
