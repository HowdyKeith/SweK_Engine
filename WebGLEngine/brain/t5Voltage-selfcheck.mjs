// WebGLEngine/brain/t5Voltage-selfcheck.mjs -- the gate of brain/t5Voltage.mjs (fly Part 193): a motion detector settled on T5's own recordings.
// Run: node brain/t5Voltage-selfcheck.mjs   (Node; exits 1 on any failure)
// SABOTAGED in scratch worktrees (2026-12-31), 66 ways beside four UNBROKEN controls: 65 red by name, the controls green. The one that is not cannot be: the walks AREA and POOL ask for are asked for by the peaks too. Three were let through at
// first and closed holes: the edge detector left signed (a setting where the inhibition wins is tried now), an older detector's flash read at one place (two places are compared now), and the search started from its worst settings.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as L from "./lplc2Flash.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as T from "./t5Voltage.mjs";
const { T5V193, WALKS193, ARRANGEMENTS193, OLD193, signals193, walks193, laid193, volts193, numbers193, fly193, score193, inside193, steps193, search193, layer193, old193, read193, report193 } = T;
const HERE = path.dirname(fileURLToPath(import.meta.url)), read = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8")), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;
let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const throws = (fn) => { try { fn(); return false; } catch { return true; } };
/** A section that stops half way is a failure with a name, not a crash. */
const part = (name, fn) => { try { fn(); } catch (e) { ok(`${name} runs to its end`, false, e.message); } };
const R = T5V193, t5 = N.t5of175(read("arenz2017T5.json")), F = (...x) => Float64Array.from(x);

// 1. what was registered
ok("T5V193: the registration's fifteen, twelve, places and search", R.fit.length === 15 && R.held.length === 12 && new Set([...R.fit, ...R.held, R.ref]).size === 28 && R.held.every((c) => c.split(" ")[1] === "2" || c.endsWith(" 80")) && R.fit.every((c) => ["1", "4"].includes(c.split(" ")[1]) && !c.endsWith(" 80")) && R.ref === "PD 4 160" && R.W === 61 && R.apart === 5 && R.every === 5 && R.pixel === 2.25
    && R.weights.join() === "0,0.1,0.3,1,3,10,30" && R.rs.join() === "0,0.1,0.25,0.5,1" && R.factor === 1.25 && R.step === 0.05 && R.starts === 3 && R.halvings === 5 && R.gain === 1e-4 && R.fits === 1 && R.inside === 10 && R.edges === 10 && R.tie === 1.1 && R.most === 300);
ok("ARRANGEMENTS193: thirty-six, all different; WALKS193: nine passes and six flashes; OLD193: ten detectors and five without the gate", ARRANGEMENTS193.length === 36 && new Set(ARRANGEMENTS193.map((x) => JSON.stringify(x))).size === 36 && WALKS193.length === 15 && WALKS193.filter((x) => x.startsWith("PASS")).length === 9 && OLD193.length === 15 && OLD193.filter((x) => x.cut === "NO GATE").length === 5);
// 2. the membrane, by hand
part("membrane", () => {
    const q = { n: 2, places: 1, x: F(1, 0), y: F(2, 0), z: F(3, 1) }, v = volts193(q, { a: 0.5, m: 0.25, i: 2, r: 0.1 });
    ok("volts193: excitations less r times the inhibition, over one and all three", near(v.v[0], (1 - 0.6) / 8) && near(v.v[1], -0.2 / 3) && v.n === 2 && v.places === 1);
});
// 3. the numbers, by hand
part("numbers", () => {
    const flat = (...x) => ({ n: x.length, places: 1, v: F(...x) }), table = { "PD 4 160": flat(-9, 10, 4, 1, 0.5), "ND 4 160": flat(-3, 2, 1), "PD 1 40": flat(5), "FLASH 1 40": { n: 2, places: 2, v: F(1, 2, 8, -20) }, "FLASH 4 160": { n: 2, places: 3, v: F(3, 1, 6, 2, -5, 1.5) } }, get = (c) => table[c];
    const x = numbers193(get, ["PD 1 40", "ND 4 160", "FLASH 1 40", "AREA 4 160", "POOL 4 160"]);   // the floor is 1: a value at it does not count
    ok("numbers193: peaks over the reference, the area at the best place, the pool over all", near(x[0], 0.5) && near(x[1], 0.2) && near(x[2], 0.8) && near(x[3], 8 / 14) && near(x[4], (3 + 8 + 1.5) / 14), JSON.stringify(x));
    ok("numbers193: nothing where the reference is not answered, and never below nought", numbers193(() => flat(-1, -2), ["PD 1 40"]) === null && numbers193((c) => (c === "PD 4 160" ? flat(1) : flat(-4)), ["ND 1 40"])[0] === 0 && numbers193((c) => (c === "PD 4 160" ? flat(1) : flat(-4)), ["AREA 4 40"]) === null);
});
// 4. the fly's side and the score
part("fly", () => {
    const pas = { cells: [1, 2, 3, 4, 5, 6].map((c) => ({ cell: c, over: { "PD 1 40": c, ...(c < 6 ? { "ND 1 40": 2 * c } : {}), ...(c < 4 ? { "PD 1 80": 1 } : {}) } })) }, fl = { times: { 40: [1, 2, 3, 4, 5, 6, 7].map((c) => ({ cell: c, area: c * 10, pool: c === 2 ? null : { 1: c * 100, 2: -1 } })) } }, q = fly193(pas, fl, ["PD 1 40", "ND 1 40", "AREA 4 40", "POOL 4 40"]);
    ok("fly193: middle cell, spread and range, of the cells that have the number and the reference", near(q[0].mid, 3.5) && near(q[0].sd, Math.sqrt(3.5)) && q[0].lo === 1 && q[0].hi === 6 && q[1].n === 5 && q[1].mid === 6 && q[2].n === 6 && q[2].hi === 60 && near(q[2].mid, 35) && q[3].n === 5 && q[3].mid === 400 && throws(() => fly193(pas, fl, ["PD 1 80"])));
    const f = [{ mid: 1, sd: 0.5, lo: 0, hi: 2 }, { mid: 3, sd: 2, lo: 2, hi: 4 }];
    ok("score193: rms over the spread, and no numbers are no fit; inside193: the range's ends are in", near(score193([2, 1], f), Math.sqrt((4 + 1) / 2)) && score193(null, f) === Infinity && inside193([2, 1.99], f).join() === "true,false" && inside193([0, 4], f).every(Boolean) && inside193([-0.1, 4.1], f).join() === "false,false");
});
// 5. steps and the search: a setting that made the numbers is found again
part("search", () => {
    const p = { a: 1, m: 0, i: 2, r: 0.03 }, s = steps193(p).map((x) => JSON.stringify(x));
    ok("steps193: a nought weight stays, r stops at nought", s.length === 6 && s.includes(JSON.stringify({ ...p, a: 1.25 })) && s.includes(JSON.stringify({ ...p, i: 1.6 })) && s.includes(JSON.stringify({ ...p, r: 0 })) && s.includes(JSON.stringify({ ...p, r: 0.08 })) && steps193({ ...p, r: 0 }).length === 5);
    let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, laid = Object.fromEntries([R.ref, ...R.fit].flatMap((c) => { const [k, w, ms] = c.split(" "); return k === "AREA" || k === "POOL" ? [] : [[c, { n: 6, places: k === "FLASH" ? 3 : 1 }]]; })); for (const q of Object.values(laid)) for (const k of ["x", "y", "z"]) q[k] = Float64Array.from({ length: q.n * q.places }, rnd);
    const small = { ...R, weights: [0, 1, 4], rs: [0, 0.5] }, truth = { a: 1.25, m: 3.2, i: 1.25, r: 0.45 }, fly = numbers193((c) => volts193(laid[c], truth), R.fit).map((mid) => ({ mid, sd: 0.1 })), got = search193(laid, fly, { r: small }), none = search193(laid, fly, { off: "i", r: small });
    ok("search193 comes down to the setting that made the numbers", got.settled && got.score < 0.05, `${got.score.toExponential(1)}, ${JSON.stringify(got.p)}`);
    const on = { a: 1, m: 4, i: 1, r: 0.5 }, bare = search193(laid, numbers193((c) => volts193(laid[c], on), R.fit).map((mid) => ({ mid, sd: 0.1 })), { r: { ...small, halvings: -1 } }); ok("search193 starts from the best of the grid", bare.score < 1e-9 && JSON.stringify(bare.p) === JSON.stringify(on));
    ok("search193: a part taken off stays off, and costs", none.p.i === 0 && none.score > got.score && search193(laid, fly, { off: "a", r: small }).p.a === 0 && search193(laid, fly, { off: "m", r: small }).p.m === 0);
});
// 6. the walks, laid out, against the two libraries they stand on
part("walks", () => {
    const one = signals193("FLASH 4 40", t5.filters.control), pass = signals193("PASS 1 40", t5.filters.control), W = R.W;
    ok("signals193: a sample every 5 ms from the bar's appearance to 300 ms after it, for four cells", one.Tm1.length === 68 && pass.Tm9.length === (13 * 40 + 300) / 5 && R.cells.every((c) => one[c][0].length === W) && one.Tm4.some((r) => r[30] > 0) && !near(Math.max(...one.Tm4.map((r) => r[30])), Math.max(...one.Tm2.map((r) => r[30])), 1e-4));
    ok("a flash is the same on both sides, and a passing bar reaches the left first", one.Tm9.every((r) => near(r[20], r[40], 1e-9)) && pass.Tm9.findIndex((r) => r[25] > 0.05) < pass.Tm9.findIndex((r) => r[35] > 0.05));
    const fake = (s) => Object.fromEntries(WALKS193.map((w) => [w, Object.fromEntries(R.cells.map((c, j) => [c, [0, 1].map((k) => Float64Array.from({ length: W }, (_, i) => i + 100 * k + 1000 * j + (s === "raw" ? 1e5 : 0)))]))])), walks = { control: fake("control"), raw: fake("raw") }, q = laid193(walks, { X: "Tm9", Y: "Tm2", Z: "Tm1", state: "mixed" }), c = laid193(walks, { X: "Tm9", Y: "Tm4", Z: "Tm1", state: "control" }), w = laid193(walks, { X: "Tm9", Y: "Tm4", Z: "Tm1", state: "raw" }), a = q["PD 1 40"], b = q["ND 1 40"], f = q["FLASH 1 40"];
    ok("laid193: X five degrees to the left, Z five to the right, the null pass the other way round, and the filters each state names", [...a.x].join() === "103025,103125" && [...a.y].join() === "1030,1130" && [...a.z].join() === "35,135" && [...b.x].join() === "103035,103135" && [...b.z].join() === "25,125" && c["PD 1 40"].x[0] === 3025 && c["PD 1 40"].y[0] === 2030 && w["PD 1 40"].y[0] === 102030 && w["PD 1 40"].z[0] === 100035);
    ok("laid193: a flash at every place that has both sides, one place's samples together", f.places === W - 10 && f.n === 2 && f.x[0] === 103000 && f.x[1] === 103100 && f.y[2] === 1006 && f.z[2 * 50 + 1] === 160);
    const all = walks193({ control: t5.filters.control, raw: t5.filters.raw }, { ...R, W: 31, cells: ["Tm1"] }); ok("walks193 has every walk under both sets of filters", ["control", "raw"].every((s) => WALKS193.every((x) => all[s][x].Tm1.length > 0)) && !near(all.raw["PASS 4 40"].Tm1[40][15], all.control["PASS 4 40"].Tm1[40][15], 1e-4));
});
// 7. the membrane as a detector on edges: the same voltage as the laid-out one
part("edges", () => {
    const p = { a: 1, m: 2, i: 3, r: 0.2 }, arr = { X: "Tm9", Y: "Tm2", Z: "Tm1", state: "mixed" }, w = 61, m1 = layer193(t5.filters, arr, p, w), m2 = layer193(t5.filters, arr, p, w, 1, 2), e = N.inputs175({ w, h: 1, filters: t5.filters.control }), g = N.inputs175({ w, h: 1, filters: t5.filters.raw }); let worst = 0, square = 0, most = 0;
    for (let k = 0; k < 300; k++) { const f = { w, h: 1, data: Float32Array.from({ length: w }, (_, i) => (i < k / 5 ? 0 : 0.5)) }, a = m1.step(f).maps, b = m2.step(f).maps, s = e.step(f), t = g.step(f); if (!a) continue; const x = t.Tm9.off[25], y = s.Tm2.off[30], z = s.Tm1.off[35], v = Math.max(0, (x + 2 * y - 0.6 * z) / (1 + x + 2 * y + 3 * z)); worst = Math.max(worst, Math.abs(a.dh[30] - v)); square = Math.max(square, Math.abs(b.dh[30] - v * v)); most = Math.max(most, v); }
    ok("layer193: the membrane's positive part at each pixel, and its square", worst < 1e-12 && square < 1e-12 && most > 0.1);
    const low = layer193(t5.filters, arr, { a: 0, m: 0.01, i: 3, r: 1 }, w); let least = 0, any = 0; for (let k = 0; k < 300; k++) { const a = low.step({ w, h: 1, data: Float32Array.from({ length: w }, (_, i) => (i < k / 5 ? 0 : 0.5)) }).maps; if (a) for (const v of a.dh) { least = Math.min(least, v); any = Math.max(any, v); } } ok("layer193 gives nothing where the inhibition wins", least === 0 && any < 0.05, `${any}`);
});
// 8. the older detectors through this reader
part("older", () => {
    const v = old193("THREE 0.01", t5.filters), rows = L.rows191(L.unit191("THREE 0.01", t5.filters), L.bars191(true, 40)), pd = v("PD 4 40"), nd = v("ND 4 40"), f = v("FLASH 4 40"), g = old193("THREE 0.01", t5.filters, "NO GATE")("PD 4 40");
    ok("old193: Part 191's rows every 5 ms, the null pass their negative, a flash place by place, and the gate taken off", pd.n === rows.length / 5 && pd.v.every((x, k) => x === rows[5 * k][30] && nd.v[k] === -x) && f.places === R.W && f.n === 68 && f.v.length === 68 * R.W && ((q) => [20, 33].every((j) => q.every((x, k) => (k % 5 ? true : f.v[j * 68 + k / 5] === x[j]))))(L.rows191(L.unit191("THREE 0.01", t5.filters), L.bars191(false, 40))) && g.v.some((x, k) => !near(x, pd.v[k], 1e-6)));
    const thin = old193("SHARP", t5.filters)("PD 1 40"); ok("old193 gives each bar its own width", thin.v.some((x) => x > 0) && Math.max(...thin.v) < Math.max(...old193("SHARP", t5.filters)("PD 4 40").v) * 1.0001 && !near(Math.max(...old193("THREE 0.01", t5.filters)("PD 1 40").v), Math.max(...pd.v), 1e-3 * Math.max(...pd.v)));
});
// 9. the words, on made-up runs
part("words", () => {
    const names = [R.ref, ...R.fit, ...R.held].filter((c) => !/AREA|POOL/.test(c)), pas = { cells: Array.from({ length: 9 }, (_, i) => ({ cell: i, over: Object.fromEntries(names.map((c) => [c, 1 + (i - 4) / 10])) })) }, fl = { times: Object.fromEntries([40, 160].map((ms) => [ms, pas.cells.map((x, i) => ({ cell: i, area: 1 + (i - 4) / 10, pool: { 1: 1 + (i - 4) / 10 } }))])) }, ed = { control: [100, 90, 80, 50, 20, 10, 5] };
    const one = (score, X, fit = 1, out = 0) => ({ arr: { X, Y: "Tm2", Z: "Tm9", state: "raw" }, score, p: { a: 1, m: 1, i: 1, r: 0 }, settled: true, fit: R.fit.map(() => fit), held: R.held.map((_, i) => (i < out ? 9 : 1)) }), run = (list, edges = ed.control) => ({ found: list, edges, edges2: edges.map((x) => x * x), without: [{ off: "i", ...one(2, "Tm1") }], near: [{ p: one(1, "Tm1").p, score: 3 }], old: [{ name: "SHARP", cut: null, fit: null, held: null }, { name: "TM9", cut: null, fit: one(1, "Tm1").fit, held: one(1, "Tm1").held }] }), w = (r) => read193(r, pas, fl, ed);
    const a = w(run([one(0.9, "Tm1"), one(0.5, "Tm9", 1, 2), one(0.56, "Tm1")])), b = w(run([one(0.5, "Tm9", 1, 3), one(0.54, "Tm9")])), c = w(run([one(0.5, "Tm9")], [100, 10, 10, 10, 10, 10, 10])), d = w(run([one(0.5, "Tm9", 1.4)]));
    ok("read193: the least score wins; all three words make T5's own, the first two its voltage only", a.win.arr.X === "Tm9" && a.word === "T5'S OWN DETECTOR" && a.inside === 10 && a.predicts && !a.unsettled && a.ties.length === 0 && b.word === "NOT T5'S" && b.inside === 9 && !b.predicts && c.word === "T5'S VOLTAGE ONLY" && !c.as && d.word === "NOT T5'S" && !d.fits && d.score > 1);
    ok("read193: a tie within a tenth, and cells not settled only where the cells differ", b.ties.length === 1 && !b.unsettled && w(run([one(0.5, "Tm9"), one(0.54, "Tm1")])).unsettled && w(run([{ ...one(0.5, "Tm9"), p: { a: 1, m: 301, i: 1, r: 0 } }])).far.join() === "m");
    const rep = report193(run([one(0.5, "Tm9", 1, 2), one(0.54, "Tm1")]), pas, fl, ed); ok("report193 says the words, every number, and every arrangement, part and older detector", rep[0].startsWith("T5: T5'S OWN DETECTOR; Tm9, Tm2, Tm9, raw;") && rep[0].includes("PREDICTS 10 of 12") && rep[0].includes("NOT SETTLED, 1 within a tenth") && [...R.fit, ...R.held].every((x) => rep.some((l) => l.startsWith(`  ${x}: `))) && rep.filter((l) => l.endsWith(" OUT")).length === 2 && rep.some((l) => l.includes("SHARP: no answer")) && rep.some((l) => l.startsWith("  i: 2.00")));
});
// 10. the fly's file, and the committed run read again
part("files", () => {
    const pas = read("gruntman2019T5Passing.json"), old = read("gruntman2019T5.json"), fl = read("gruntman2019T5Flash.json");
    ok("the fly's file is off December's recordings: fourteen cells, the reference one, December's ratios inside it", JSON.stringify(pas.sha256) === JSON.stringify(old.sha256) && pas.cells.length === 14 && pas.cells.every((x) => x.over[R.ref] === 1) && old.conditions.every((c) => c.perCell.every((x) => { const o = pas.cells.find((y) => y.cell === x.cell)?.over, k = `${c.widthDeg / 2.25} ${c.stepMs}`; return !o || near(o[`FLASH ${k}`] / o[`PD ${k}`], x.ratio, 2e-3 * x.ratio); })) && fly193(pas, fl, [...R.fit, ...R.held]).every((x) => x.sd > 0));
    if (fs.existsSync(path.join(HERE, "t5VoltageRun.json"))) {
        const run = read("t5VoltageRun.json"), q = read193(run, pas, fl, t5), filters = t5.filters, w = q.win, walks = walks193(filters), laid = laid193(walks, w.arr), again = numbers193((c) => volts193(laid[c], w.p), [...R.fit, ...R.held]), v = R.fits && N.edge175(layer193(filters, w.arr, w.p, 151), 300, { w: 151, h: 1 });
        ok("the committed run: every arrangement, its checks held, and the winner again gives its numbers and its fastest edge", run.found.length === 36 && run.old.length === 15 && run.reader.coarse < 0.05 && run.reader.fine < 1e-6 && [...w.fit, ...w.held].every((x, i) => near(x, again[i], 1e-9)) && near(score193(w.fit, q.ff), w.score, 1e-9) && near(v, run.edges[6], 1e-9) && run.found.every((x) => x.score >= w.score));
    } else console.log("  --    brain/t5VoltageRun.json is not there yet (the round has not run)");
});
console.log(fails ? `t5Voltage-selfcheck: ${fails} FAILED` : "t5Voltage-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
