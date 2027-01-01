// WebGLEngine/brain/t5Standing-selfcheck.mjs -- the gate of brain/t5Standing.mjs (Part 203: does the real T5 answer a standing edge as the detector does?).
//
// It holds: the registered numbers; frames of several bars by hand; the walk against Part 193's own reader; place 0 by brute force; the last 20 ms by hand; the patterns of a made-up cell, which way they run and what they are called;
// the reader's rules on made-up traces; the cells' range; the reading, its firmness and the verdict each way; the report; the file read from outside; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31, before the run was there): 65 breaks of the library beside four UNBROKEN controls; all 65 red by name (check 11, red without its run, not counted), the controls green.
"use strict";
import fs from "node:fs";
import * as F from "./lplc2FlashOnset.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as Q from "./t5Patched.mjs";
import * as R from "./t5Standing.mjs";
import * as T from "./t5Voltage.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-12) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), js = JSON.stringify, throws = (f) => { try { f(); return false; } catch { return true; } };
const r = R.STAND203, passing = read("gruntman2019T5Passing.json"), flash = read("gruntman2019T5Flash.json"), fly = read("gruntman2019T5Standing.json"), fits = read("t5PatchedRun.json");
const under = Q.under199(fits, N.t5of175(read("arenz2017T5.json")).filters, read("kohn2021TmFlash.json").cells, Q.fly199(passing, flash, read("gruntman2019T5Hold.json")), T.fly193(passing, flash, T.VOLT193.held)), dets = under.detectors, tm4 = dets.find((d) => d.mid === "Tm4");

part("1", () => ok("1 the registered numbers", r.W === 61 && r.pixel === 2.25 && r.apart === 5 && r.every === 5 && r.barH === 20.25 && r.blankMs === 500 && r.afterMs === 300 && r.steps === 8 && r.last === 20 && js(r.places) === "[-1,0,1]" && r.zero === "FLASH 2 160" && r.mid === "Tm4" && js(r.decide) === js(["RIM", "RIM HELD", "WIDE 160"]) && js(r.names) === js(["STAND 160", "STAND 40", "STAND HOLD 160", "RUN PD 160", "RUN PD 40", "RUN ND 160", "RUN ND 40", "RIM", "RIM HELD", "WIDE 160", "WIDE 40", "WIDE HOLD 160"])));
part("2", () => {
    const row = (f, y = 30) => Array.from(f.data.slice(y * 61, y * 61 + 61)), same = (a, b) => a.data.every((v, i) => near(v, b.data[i])), one = R.frame203([[1, 4]], -2);
    ok("2a one bar is Part 191's bar at its place", same(one, F.barFrame(0.25, { barW: 9, barH: 20.25, W: 61 })) && row(one)[30] === 0 && near(row(R.frame203([[0, 4]]))[25], 0.5) && row(R.frame203([[0, 4]]))[26] < 0.01);
    ok("2b two that touch are one of 18 degrees, and four pixels in a row are one of 9", same(R.frame203([[-2, 4], [2, 4]]), F.barFrame(0, { barW: 18, barH: 20.25, W: 61 })) && same(R.frame203([[-1, 1], [0, 1], [1, 1], [2, 1]]), F.barFrame(1.125, { barW: 9, barH: 20.25, W: 61 })));
    ok("2c two over each other are no darker than black, none is grey", R.frame203([[0, 4], [1, 4]]).data.every((v) => v >= 0) && row(R.frame203([[0, 4], [1, 4]]))[30] === 0 && R.frame203([]).data.every((v) => v === 0.5));
});
part("3", () => {
    // Part 193's reader on the bar passing and on the flash, put beside this walk: the same voltages, sample by sample
    const cells = [tm4.arr.X, tm4.arr.Y, tm4.arr.Z], c = [...new Set(cells)], sig = (w) => T.signals193(w, under.filters, { ...T.VOLT193, cells: c }), volts = (s, m) => T.volts193({ n: 0, places: 1, x: s[tm4.arr.X].map((q) => q[m - 5]), y: s[tm4.arr.Y].map((q) => q[m]), z: s[tm4.arr.Z].map((q) => q[m + 5]) }, tm4.p).v, alike = (a, b) => { const n = Math.min(a.length, b.length); return n > 50 && Math.abs(a.length - b.length) <= 1 && Array.from({ length: n }, (_, k) => near(a[k], b[k], 1e-9)).every(Boolean); };
    const pass = R.walk203(Array.from({ length: 13 }, (_, k) => [R.frame203([[k - 6, 4]]), 40]), dets, under.filters), i = dets.indexOf(tm4), flashed = R.walk203([[R.frame203([[0, 2]], 3), 160]], [tm4], under.filters)[0], s = sig("FLASH 2 160");
    ok("3a the bar passing gives Part 193's voltages, and every detector has its own", alike(pass[i], volts(sig("PASS 4 40"), 30)) && pass.length === 3 && new Set(pass.map((v) => v[60])).size === 3);
    ok("3b a pattern `off` one way is a detector standing the other way", alike(flashed, volts(s, 27)) && !alike(flashed, volts(s, 33)));
    ok("3c a value every 5 ms from the appearance, with 300 ms after", flashed.length === 92 && flashed[0] < 0.2 * Math.max(...flashed), `${flashed.length}`);
    const tops = Array.from({ length: 51 }, (_, j) => Math.max(...volts(s, j + 5))), best = tops.indexOf(Math.max(...tops)) + 5; ok("3d place 0 is where the 4.5 degree bar answers most", R.zero203(tm4, under.filters) === 30 - best && best !== 30, `${30 - best}`);
});
part("4", () => { const v = new Float64Array(92); v[20] = 4; for (let k = 29; k <= 32; k++) v[k] = k - 28; v[28] = 50 - 48; v[33] = 3; ok("4 what is left over the last 20 ms", near(R.hold203(v, 160), 2.5 / 4) && R.hold203(new Float64Array(92), 160) === null); });
// a made-up cell: phase p has its one dark pixel at p (1 to 8), so a pattern's place says which phase it was
const cell = { cell: 1, up: 1, starts: [1, 5], phases: Array.from({ length: 8 }, (_, p) => [p + 1]), "pairs 160": [[-3, 1], [-1, 3]] };
part("5", () => {
    const s = R.shows203(cell), at = (k) => s[k].map((x) => x[0][0][0]).join(""), down = R.shows203({ ...cell, up: -1 });
    ok("5a sixteen standing patterns, eight running, two pairs and four halves", Object.keys(s).length === 30 && at("STAND 160 3") === "3" && s["STAND 160 3"][0][1] === 160 && s["STAND 40 8"][0][1] === 40 && js(s["WIDE 160 -3 1"]) === js([[[[-3, 4], [1, 4]], 160]]) && js(s["HALF 160 3"]) === js([[[[3, 4]], 160]]) && !("WIDE 40 -3 1" in s));
    ok("5b the preferred way is up when up is 1 and down when it is -1", at("RUN PD 160 1") === "1234567812345678" && at("RUN ND 160 5") === "5432187654321876" && down["RUN PD 40 1"].map((x) => x[0][0][0]).join("") === "1876543218765432" && s["RUN PD 40 1"].every((x) => x[1] === 40 && x[0][0][1] === 1));
    ok("5c a cell without gratings has its pairs only", Object.keys(R.shows203({ cell: 8, "pairs 40": [[0, 4]] })).join() === "WIDE 40 0 4,HALF 40 0,HALF 40 4");
});
part("6", () => {
    const flat = (top, n = 92, k = 10) => { const v = new Float64Array(n); v[k] = top; return v; }, tr = {}, run = (first, second, n) => { const v = new Float64Array(n), h = (n - 60) / 2; v[h >> 1] = first; v[h] = first; v[h + 1] = second; v[n - 5] = 99; return v; };
    for (const ms of [160, 40]) { for (let p = 1; p <= 8; p++) tr[`STAND ${ms} ${p}`] = flat(ms === 160 ? p : 2 * p); for (const w of ["PD", "ND"]) for (const x of [1, 5]) tr[`RUN ${w} ${ms} ${x}`] = run(50, (w === "PD" ? 10 : 4) + x, 16 * ms / 5 + 60); }
    for (let k = 29; k <= 32; k++) tr["STAND 160 8"][k] = 6; tr["HALF 160 -3"] = flat(3); tr["HALF 160 1"] = flat(4); tr["HALF 160 -1"] = flat(5); tr["HALF 160 3"] = flat(1); tr["WIDE 160 -3 1"] = flat(40); tr["WIDE 160 -1 3"] = flat(4); for (let k = 29; k <= 32; k++) tr["WIDE 160 -1 3"][k] = 1;
    const n = R.numbers203(cell, tr, 2);
    ok("6a the standing gratings at their best phase, and what is left there", n["STAND 160"] === 4 && n["STAND 40"] === 8 && n["STAND HOLD 160"] === 0.75);
    ok("6b the running ones in their second cycle alone, the mean of the two starts", n["RUN PD 160"] === 6.5 && n["RUN ND 160"] === 3.5 && n["RUN PD 40"] === 6.5 && n["RUN ND 40"] === 3.5, js([n["RUN PD 160"], n["RUN ND 40"]]));
    ok("6c standing over running, and that times what is left", near(n.RIM, 4 / 6.5) && near(n["RIM HELD"], 3 / 6.5));
    ok("6d the wide bar over the better half, at the pair whose half answers most", near(n["WIDE 160"], 0.8) && near(n["WIDE HOLD 160"], 0.25) && !("WIDE 40" in n));
    const dead = Object.fromEntries(Object.entries(tr).map(([k, v]) => [k, new Float64Array(v.length)])), z = R.numbers203(cell, dead, 1); ok("6e nothing that is silent passes for a number", z.RIM === null && z["RIM HELD"] === null && z["WIDE 160"] === null && R.numbers203(cell, tr, 0) === null);
});
const rows = (o) => [0, 1, 2].map((i) => ({ cell: i, over: Object.fromEntries(Object.entries(o).map(([k, v]) => [k, v[i]])) })), all = (x) => Object.fromEntries(r.names.map((n) => [n, x])), F3 = rows(all([1, 2, 4]));
part("7", () => {
    ok("7a the middle, the ends and the count; none; one that is no number", js(R.over203(F3, "RIM")) === js({ mid: 2, lo: 1, hi: 4, n: 3 }) && R.over203([...F3.slice(0, 2), { over: {} }], "RIM").mid === 1.5 && R.over203([{ over: {} }], "RIM") === null && throws(() => R.over203([{ over: { RIM: null } }], "RIM")));
    const m = (a, b, c) => ({ "-1": rows(all([a, a, a])), 0: rows(all([b, b, b])), 1: rows(all([c, c, c])) }), q = (a, b, c) => R.read203(F3, m(a, b, c)).RIM;
    ok("7b over the highest cell, under the lowest, inside on the ends", q(5, 5, 5).word === "OVER" && q(0.5, 0.5, 0.5).word === "UNDER" && q(4, 4, 4).word === "INSIDE" && q(1, 1, 1).word === "INSIDE" && js(q(5, 3, 0.5).model) === "[5,3,0.5]");
    ok("7c the word is place 0's, and firm only when all three say it", q(5, 3, 3).word === "INSIDE" && !q(5, 3, 3).firm && !q(3, 3, 5).firm && q(2, 3, 4).firm);
});
part("8", () => {
    const x = (word, firm = true) => ({ word, firm }), v = (a, b, c) => R.verdict203({ RIM: a, "RIM HELD": b, "WIDE 160": c }), I = x("INSIDE"), O = x("OVER"), U = x("UNDER");
    ok("8 the verdict each way", v(I, I, I) === "T5 DOES THIS" && [v(O, I, I), v(I, O, I), v(I, I, O), v(U, I, O)].every((s) => s === "DETECTOR AT FAULT") && [v(x("OVER", false), I, I), v(I, x("INSIDE", false), I), v(I, I, U), v(U, U, U)].every((s) => s === "NOT SETTLED"));
});
part("9", () => {
    const model = (k) => ({ "-1": rows(all([k, k, k])), 0: rows(all([k, k, k])), 1: rows(all([k, k, k])) }), run = { seconds: 7, detectors: [{ mid: "Tm2", zero: 1, model: model(3) }, { mid: "Tm4", zero: -2, model: model(9) }] }, t = R.report203(run, { cells: F3 }).join("\n");
    ok("9 the report", ["PART 203: 3 cells", "7 s", "T5 TM2 REFITTED, its place 0 1 degrees off (reported only): T5 DOES THIS", "T5 TM4 REFITTED, its place 0 -2 degrees off: DETECTOR AT FAULT", "  RIM: 2.00 (1.00 to 4.00, 3); 9.00, 9.00, 9.00 OVER", "RIM by cell: 0 1.00, 1 2.00, 2 4.00", "in 0 of 3 cells", "VERDICT: DETECTOR AT FAULT"].every((s) => t.includes(s)) && !t.includes("NOT FIRM"));
});
part("10", () => {
    const n = (k) => fly.cells.filter((c) => k in c.over).map((c) => c.cell).join(), good = fly.cells.every((c) => Object.values(c.over).every((v) => Number.isFinite(v) && v > -1) && (!c.phases || (c.phases.length === 8 && c.phases.every((p) => p.every((x) => Number.isInteger(x) && Math.abs(x) <= 7)) && near(c.over.RIM, c.over["STAND 160"] / c.over["RUN PD 160"], 1e-3) && near(c.over["RIM HELD"], c.over.RIM * c.over["STAND HOLD 160"], 1e-3))));
    ok("10 the file read from outside: its cells, whole numbers of pixels, ratios that agree", n("RIM") === "2,5,6,7,9,10,13,14,15,16,17" && n("WIDE 160") === "7,8,9,14" && n("WIDE 40") === "5,6" && good && fly.cells.every((c) => [40, 160].every((ms) => (c[`pairs ${ms}`] ?? []).every(([a, b]) => b - a === 4))) && fly.source.includes("CC BY-NC"));
});
part("11", () => {
    const file = new URL("./t5StandingRun.json", import.meta.url); if (!fs.existsSync(file)) { ok("11 the committed run is there", false, "brain/t5StandingRun.json does not exist"); return; }
    const run = read("t5StandingRun.json"), d = run.detectors.find((x) => x.mid === "Tm4"), c9 = fly.cells.find((c) => c.cell === 9), s = R.shows203(c9), zero = R.zero203(tm4, under.filters), some = Object.fromEntries(Object.entries(s).filter(([k]) => /^(WIDE|HALF|STAND 40|RUN .. 40)/.test(k)).map(([k, x]) => [k, R.walk203(x.map(([b, ms]) => [R.frame203(b, zero), ms]), [tm4], under.filters)[0]])), full = { ...some }; for (const k of Object.keys(s)) full[k] ??= new Float64Array(700).fill(1);
    const got = R.numbers203(c9, full, d.ref), had = d.model[0].find((x) => x.cell === 9).over; ok("11 the committed run: every cell at every place, and cell 9's wide bars and fast gratings come out again", run.detectors.length === 3 && r.places.every((p) => js(d.model[p].map((x) => x.cell)) === js(fly.cells.map((x) => x.cell))) && ["WIDE 160", "WIDE HOLD 160", "STAND 40", "RUN PD 40", "RUN ND 40"].every((k) => near(got[k], had[k], 1e-9)), R.report203(run, fly).at(-1));
});
part("12", () => { const mine = fs.readFileSync(new URL(import.meta.url), "utf8"), names = Object.keys(R); ok("12 every export is asked", names.every((n) => mine.includes(`R.${n}`)), `${names.length}`); });

console.log(fails ? `t5Standing-selfcheck: ${fails} FAILED` : "t5Standing-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
