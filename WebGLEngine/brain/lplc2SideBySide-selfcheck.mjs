// WebGLEngine/brain/lplc2SideBySide-selfcheck.mjs -- the gate of brain/lplc2SideBySide.mjs (Part 205: an appearing disc beside a growing one at LPLC2's inputs).
//
// It holds: the registered numbers; the mark and the four ways by hand; a ring that appears against one that grows; the maker against its own parts, its memory and its two paths; the eleven detectors, two of them Part 201's own;
// the thirteen numbers of made-up courses, the calcium at nought when the growth starts; the fly's thirteen; the separation, its limit, its words and the verdict each way; the side by side; the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2027-01-01, before the run was there): 62 breaks of the library beside four UNBROKEN controls. The first time three went through (another way's mark, a fade not the one asked, one path's marks for both); 3f was written
// for them, and 2b given a mark of its own for each way; all 62 are red by name, check 11 not counted, the controls green. A sixty-third, PLACES built on another of Part 201's ways, changes nothing (they share one detector) and was taken off the list.
"use strict";
import fs from "node:fs";
import * as B from "./lplc2SideBySide.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as P from "./lplc2Population.mjs";
import * as Q from "./t5Patched.mjs";
import * as T from "./t5Voltage.mjs";
import * as V from "./lplc2Ways.mjs";
import * as X from "./lplc2Release.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), js = JSON.stringify, throws = (f) => { try { f(); return false; } catch { return true; } };
const r = B.SIDE205, passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), under = Q.under199(read("t5PatchedRun.json"), N.t5of175(read("arenz2017T5.json")).filters, read("kohn2021TmFlash.json").cells, Q.fly199(passing, flash, read("gruntman2019T5Hold.json")), T.fly193(passing, flash, T.VOLT193.held)), ways = V.detectors201(under), dets = B.detectors205(ways);

part("1", () => ok("1 the registered numbers", js(r.names) === js(["SUM", "FADE", "PLACES 5 0.1", "PLACES 5 0.3", "PLACES 5 1", "PLACES 10 0.1", "PLACES 10 0.3", "PLACES 10 1", "PLACES 15 0.1", "PLACES 15 0.3", "PLACES 15 1"]) && r.names.includes(r.guess) && js(r.as) === js({ SUM: "AS IT STANDS", FADE: "STEP 0" }) && js([r.taus, r.sizes, r.speeds, r.ref, r.moving, r.fast, r.separates, r.partly, r.times, r.beside]) === js([[1.8, 1, 3], [5, 20, 40, 60], [2.5, 5, 50, 100, 200], 10, [0, 1, 2], [2, 3, 4], 3, 1.5, [50, 100, 200, 500, 1000, 2000], [1, 2]]) && r.every.growth === 5 && r.every[2.5] === 20 && r.every[5] === 10 && r.every[10] === 5 && r.every[50] === undefined));
part("2", () => {
    ok("2a the mark is the larger of the voltage now and what is left", js([...B.mark205(Float64Array.of(4, 1, 0), Float64Array.of(1, 3, 0), 0.5)]) === "[2,3,0]");
    const w = 5, h = 5, v = [0, 1, 2, 3].map((k) => new Float64Array(25).fill(k + 1)), m = [0, 1, 2, 3].map((k) => Float64Array.from({ length: 25 }, (_, q) => (k + 1) * q)), o = B.places205(v, m, 2, w, h), at = (k, x, y) => o[k][y * w + x];
    ok("2b each way looks behind itself, and nothing is behind the edge", at(0, 3, 1) === 6 && at(1, 1, 1) === 32 && at(2, 1, 3) === 54 && at(3, 1, 1) === 256 && at(0, 1, 1) === 0 && at(1, 3, 1) === 0 && at(2, 1, 1) === 0 && at(3, 1, 3) === 0);
});
/** Signals under which every way of the detector is silent but where `lit` says: its middle cell alone lit. */
const W = 41, d0 = ways.find((d) => d.name === "AS IT STANDS"), sigOf = (lit) => { const z = () => new Float64Array(W * W), y = { off: z(), on: z() }; for (let j = 0; j < W; j++) for (let c = 0; c < W; c++) if (lit(c - 20, j - 20)) y.off[j * W + c] = 1; return Object.fromEntries(Object.keys(under.filters).map((k) => [k, k === d0.arr.Y ? y : { off: z(), on: z() }])); }, sum = (m) => [...m.dh, ...m.dv].reduce((a, x) => a + Math.abs(x), 0);
part("3", () => {
    const ring = (R) => (x, y) => x >= R && x < R + 4 && Math.abs(y) < 3, turn = (f) => B.maker205(d0, { d: 10, t: 0.3 }, W)(sigOf(f));
    ok("3a a patch lit once gives nothing at a distance wider than it, and something at a narrower one", sum(turn(ring(0))) === 0 && sum(B.maker205(d0, { d: 2, t: 0.3 }, W)(sigOf(ring(0)))) > 0);
    const m = B.maker205(d0, { d: 10, t: 0.3 }, W, 5), on = (x, y) => (y + 20) * W + x + 20; m(sigOf(ring(-6))); for (let k = 0; k < 19; k++) m(sigOf(() => false)); const o = m(sigOf(ring(4))), v = V.volts201(d0, sigOf(ring(4)), "off", W)[0][on(5, 0)], keep = Math.exp(-0.1 / 0.3);
    ok("3b a patch that goes on to the next place answers on its own way, by the voltage, and its mark fades with t", v > 0 && near(o.dh[on(5, 0)], v * v * keep) && o.dv.every((x) => x === 0) && o.dh.filter((x) => x !== 0).length === 20, `${o.dh[on(5, 0)].toFixed(5)}`);
    const b = B.maker205(d0, { d: 10, t: 0.3 }, W, 5); b(sigOf(ring(4))); const back = b(sigOf(ring(-6))); ok("3c going the other way it counts against", back.dh[on(-5, 0)] < 0 && back.q === null && near(back.dh[on(-5, 0)], -v * v * Math.exp(-0.005 / 0.3)));
    const up = B.maker205(d0, { d: 10, t: 1 }, W); up(sigOf((x, y) => Math.abs(x) < 3 && y >= -6 && y < -2)); const u = up(sigOf((x, y) => Math.abs(x) < 3 && y >= 4 && y < 8)); ok("3d the other axis by itself", u.dv[on(0, 5)] > 0 && u.dh.every((x) => x === 0));
    const two = { ...d0, paths: ["off", "on"] }, both = (f) => { const s = sigOf(f); for (const k of Object.keys(s)) s[k].on.set(s[k].off); return s; }, q = B.maker205(two, { d: 10, t: 0.3 }, W, 5), one = B.maker205(d0, { d: 10, t: 0.3 }, W, 5); q(both(ring(-6))); one(sigOf(ring(-6))); const a = q(both(ring(4))), c = one(sigOf(ring(4))); ok("3e two light paths add, each with its own marks", near(a.dh[on(5, 0)], 2 * c.dh[on(5, 0)]));
    // uneven signals on both paths, two readings 5 ms apart: put together here from the voltages, each way and each path with its own mark, t 1 s
    const mix = (R) => Object.fromEntries(Object.keys(under.filters).map((k, i) => [k, Object.fromEntries(["off", "on"].map((s, e) => [s, Float64Array.from({ length: W * W }, (_, q) => ((q * (7 + i) + R * 13 + e * 5) % 11) / 11)]))])), s1 = mix(1), s2 = mix(4), M = B.maker205(two, { d: 5, t: 1 }, W, 5); M(s1); const got = M(s2), want = { dh: new Float64Array(W * W), dv: new Float64Array(W * W) };
    for (const s of ["off", "on"]) { const a = V.volts201(d0, s1, s, W), b = V.volts201(d0, s2, s, W), o = B.places205(b, b.map((m, k) => m.map((x, q) => Math.max(x, a[k][q] * Math.exp(-0.005)))), 5, W); for (let q = 0; q < W * W; q++) { want.dh[q] += o[0][q] - o[1][q]; want.dv[q] += o[2][q] - o[3][q]; } }
    ok("3f uneven signals: each way and each path has its own mark, fading as asked", sum(got) > 1 && got.dh.every((v, q) => near(v, want.dh[q])) && got.dv.every((v, q) => near(v, want.dv[q])));
});
part("4", () => {
    const same = (a, b) => { const x = a.maker(W, 5), y = b.maker(W, 5), f = (R) => Object.fromEntries(Object.keys(under.filters).map((k, i) => [k, { off: Float64Array.from({ length: W * W }, (_, q) => ((q * (7 + i) + R * 13) % 11) / 11), on: new Float64Array(W * W) }])); let good = true; for (const R of [1, 2, 5]) { const p = x(f(R)), q = y(f(R)); good &&= p.dh.every((v, i) => v === q.dh[i]) && sum(p) > 0; } return good; };
    ok("4a SUM is Part 201's AS IT STANDS and FADE its STEP 0", dets.map((d) => d.name).join() === r.names.join() && same(dets[0], d0) && same(dets[1], ways.find((d) => d.name === "STEP 0")) && !same(dets[1], d0));
    const g = (d, n) => { const m = d.maker(W, n); m(sigOf((c) => c >= -6 && c < -2)); return m(sigOf((c) => c >= -6 + d.place.d && c < -2 + d.place.d)); };
    ok("4b each PLACES has its own distance, its own fade and the detector as it stands", dets.slice(2).every((d) => { const m = B.maker205(d0, d.place, W, 5); m(sigOf((c) => c >= -6 && c < -2)); const q = m(sigOf((c) => c >= -6 + d.place.d && c < -2 + d.place.d)), p = g(d, 5); return d.name === `PLACES ${d.place.d} ${d.place.t}` && sum(q) > 0 && p.dh.every((v, i) => v === q.dh[i]); }) && throws(() => B.detectors205(ways.slice(1))));
});
/** Two cells over 30 ms: 10 standing, then growing; `hold` and `move` are their drives in each stretch. */
const dt = P.POP.step, course = (hold, move) => ({ n: 30, has: new Uint8Array(30).fill(1), hold: [1, 11], last: 20, s: [1, 2].map((g) => Float64Array.from({ length: 30 }, (_, k) => g * (k === 0 ? 0 : k < 11 ? hold : k < 21 ? move : 0))) });
const speeds = Object.fromEntries([2.5, 5, 10, 50, 100, 200].map((v, i) => [v, course(7, i + 1)])), layer = { grow: course(9, 4), growths: [course(1, 2), course(-3, 1), course(0, 4), course(2, 0)], speeds };
part("5", () => {
    const x = B.numbers205(layer, 1.8);
    ok("5a per cents of the growing disc's, the calcium at nought when it starts", [50, 25, 100, 0].every((v, i) => near(x.grow[i], v, 1e-6)) && [1, 2, 4, 5, 6].every((v, i) => near(x.speed[i], (100 * v) / 3, 1e-6)), js(x.speed.map((v) => +v.toFixed(2))));
    ok("5b an appearance is the standing stretch alone, and no drive under nought counts", near(x.appear[0], 25, 0.01) && x.appear[1] === 0 && x.appear[2] === 0 && near(x.appear[3], 50, 0.01), js(x.appear));
    const late = { ...layer, growths: layer.growths.map((c) => ({ ...c, s: c.s.map((s) => Float64Array.from({ length: 30 }, (_, k) => (k === 1 ? 10 : 0) + (k === 11 ? 1 : 0))) })) }; ok("5c the decay given is the one used", B.numbers205({ ...late, grow: { ...late.growths[0], s: late.growths[0].s.map(() => Float64Array.from({ length: 30 }, (_, k) => (k > 10 ? 1 : 0))) } }, 0.005).grow[0] > 1.5 * B.numbers205({ ...late, grow: { ...late.growths[0], s: late.growths[0].s.map(() => Float64Array.from({ length: 30 }, (_, k) => (k > 10 ? 1 : 0))) } }, 5).grow[0]);
});
const fly = B.fly205(read("klapoetke2017FigED4.json"), read("klapoetke2017FigED4g.json"), X.fly171(read("klapoetke2017FigED3.json")).peaks);
part("6", () => ok("6 the fly's thirteen, its separation 6.7", js(fly.appear) === "[3.603,6.468,3.021,1.132]" && js(fly.grow) === "[50.71,79.72,43.3,1.49]" && js(fly.speed.map((v) => +v.toFixed(1))) === "[88.1,85.9,85.9,75.3,47.4]" && near(B.separation205(fly), 43.3 / 6.468) && B.limit205(fly) === "40 to 60" && throws(() => B.fly205({ sizesDeg: [5, 20, 40], staticPct: [] }, read("klapoetke2017FigED4g.json"), []))));
const set = (appear, grow, speed) => ({ appear, grow, speed }), z = set([1, 2, 0, 1], [20, 10, 30, 0], [0, 0, 9, 40, 50]);
part("7", () => {
    ok("7a the least that must answer over the greatest that must not", B.separation205(z) === 4.5 && B.limit205(z) === "50 deg/s" && B.separation205(set([0, 0, 0, 3], [6, 9, 9, 0], [0, 0, 9, 9, 9])) === 2 && B.limit205(set([0, 0, 0, 3], [6, 9, 9, 0], [0, 0, 9, 9, 9])) === "5 to 20" && B.separation205(set([0, 0, 0, 0], [6, 9, 9, 0], [0, 0, 9, 9, 9])) === Infinity && B.separation205(set([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 0])) === 0);
    ok("7b its words, and the miss over thirteen", B.word205(3) === "SEPARATES" && B.word205(2.99) === "PARTLY" && B.word205(1.5) === "PARTLY" && B.word205(1.49) === "NO" && B.miss205(fly, fly) === 0 && near(B.miss205(set([13, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 0]), set([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 0])), Math.sqrt(13)) && near(B.miss205(set([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 13]), set([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 0])), Math.sqrt(13)) && near(B.miss205(set([0, 0, 0, 0], [0, 0, 0, 13], [0, 0, 0, 0, 0]), set([0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0, 0])), Math.sqrt(13)));
    const two = set([6, 6, 6, 6], [20, 10, 30, 0], [0, 0, 9, 40, 50]), q = B.read205([z, z, two], fly), s = B.read205([z, z, z], fly); ok("7c the first decay speaks, and firm is all three", q.word === "SEPARATES" && !q.firm && s.firm && js(q.separations) === "[4.5,4.5,1.5]" && q.limit === "50 deg/s" && q.miss === B.miss205(z, fly));
});
part("8", () => {
    const x = (word, firm, miss) => ({ word, firm, miss }), v = (o) => js(B.verdict205(o));
    ok("8 the verdict each way", v({ a: x("NO", true, 1), b: x("SEPARATES", true, 9), c: x("SEPARATES", true, 5), d: x("SEPARATES", false, 2) }) === js({ word: "A STAGE IS WORTH BUILDING", best: "c" }) && v({ a: x("NO", true, 1), b: x("NO", false, 1) }) === js({ word: "NOTHING LOCAL WILL DO", best: null }) && v({ a: x("SEPARATES", false, 1), b: x("NO", true, 1) }) === js({ word: "HALF AN ANSWER", best: null }) && v({ a: x("PARTLY", true, 1) }) === js({ word: "HALF AN ANSWER", best: null }));
});
part("9", () => {
    const n = 4300, ramp = (f) => ({ n, hold: [1, 2001], s: [Float64Array.from({ length: n }, (_, k) => f(k)), Float64Array.from({ length: n }, () => -5)] }), b = B.beside205({ grow: ramp((k) => (k >= 2001 ? k - 2000 : 99999)), growths: [0, 1, 2, 3].map((i) => ramp((k) => (k >= 1 && k < 2001 ? 1000 * i + k : 0))) }), top = (n - 1 - 2000) / 2;
    ok("9 side by side: the ms after each start, a per cent of the growing disc's greatest, none under nought", near(b.growing[0], (100 * 25) / top) && near(b.growing[5], (100 * 1000) / top) && near(b.appearing[20][0], (100 * 525) / top) && near(b.appearing[40][5], (100 * 2000) / top) && Object.keys(b.appearing).join() === "20,40", js([b.growing[0] * top / 100, b.appearing[20][0] * top / 100]));
});
part("10", () => {
    const run = { counted: 2, seconds: 7, numbers: Object.fromEntries(r.names.map((n) => [n, [0, 1, 2].map(() => (n === r.guess ? z : set([9, 9, 9, 9], [1, 1, 1, 1], [1, 1, 1, 1, 1])))])), beside: { growing: [1, 2], appearing: { 20: [3], 40: [4] } } }, t = B.report205(run, fly).join("\n");
    ok("10 the report", ["PART 205: 2 cells, 7 s", "THE FLY: appear 3.6, 6.5, 3.0, 1.1; grow 50.7, 79.7, 43.3, 1.5; speed 88.1, 85.9, 85.9, 75.3, 47.4; separation 6.69", "SUM: NO, separation 0.11, 0.11, 0.11 at 1.8, 1, 3 s (least at 5 to 20)", "PLACES 10 0.3: SEPARATES, separation 4.50", "growing 1.0, 2.0; 20 degrees appearing 3.0; 40 degrees appearing 4.0", "VERDICT: A STAGE IS WORTH BUILDING: PLACES 10 0.3"].every((s) => t.includes(s)) && !t.includes("NOT FIRM"));
});
part("11", () => {
    const file = new URL("./lplc2SideBySideRun.json", import.meta.url); if (!fs.existsSync(file)) { ok("11 the committed run is there", false, "brain/lplc2SideBySideRun.json does not exist"); return; }
    const run = read("lplc2SideBySideRun.json"), all = Object.values(run.numbers).flat(); ok("11 the committed run: eleven by three by thirteen finite numbers of 83 cells", run.counted === 83 && Object.keys(run.numbers).join() === r.names.join() && all.length === 33 && all.every((x) => [...x.appear, ...x.grow, ...x.speed].length === 13 && [...x.appear, ...x.grow, ...x.speed].every((v) => Number.isFinite(v) && v >= 0)), B.report205(run, fly).at(-1));
});
part("12", () => { const mine = fs.readFileSync(new URL(import.meta.url), "utf8"), names = Object.keys(B); ok("12 every export is asked", names.every((n) => mine.includes(`B.${n}`)), `${names.length}`); });

console.log(fails ? `lplc2SideBySide-selfcheck: ${fails} FAILED` : "lplc2SideBySide-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
