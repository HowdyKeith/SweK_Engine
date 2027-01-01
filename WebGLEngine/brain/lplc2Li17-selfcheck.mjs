// WebGLEngine/brain/lplc2Li17-selfcheck.mjs -- the gate of brain/lplc2Li17.mjs (Part 209: could an inhibition like Li17's do it at any strength).
//
// It holds: the registered numbers; the spread of made-up cells, its correction, its weights and who is left out; the bell; a pool against the filters' own answer, with and without skipped frames; the two ways by hand; a layer's units;
// which strengths are alive; a scan; the best; the reading each way; the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2027-01-01, before the run was there): 46 breaks of the library beside four UNBROKEN controls. The first time two went through (one pool for all growths, one decay for all three); 6b and 8c were written for them and all 46 are red by name, check 12 not counted.
"use strict";
import fs from "node:fs";
import * as L from "./lplc2Li17.mjs";
import * as B from "./lplc2SideBySide.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as P from "./lplc2Population.mjs";
import * as X from "./lplc2Release.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const part = (name, f) => { try { f(); } catch (e) { ok(`${name} ran`, false, e.message); } };
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), js = JSON.stringify, r = L.LI17209;

part("1", () => ok("1 the registered numbers", js([r.type, r.reaches, r.bases, r.forms, r.ways, r.widths, r.alive, r.separates, r.no]) === js(["Li17", 3, ["SUM", "FADE"], ["VOLTAGE", "IMAGED"], ["SUB", "DIV"], [1, 0.5, 2], 0.1, 3, 1.5]) && r.ks.length === 25 && near(r.ks[0], 1 / 32) && near(r.ks[24], 128) && near(r.ks[1] / r.ks[0], Math.SQRT2)));
part("2", () => {
    const at = new Map([[1, { x: 0, y: 0 }], [2, { x: 6, y: 0 }], [3, { x: 0, y: 12 }], [4, { x: 50, y: 50 }]]), row = (pre, type, post, w) => [pre, type, "gaba", post, w, w, 0, 0], one = [row(9, "Li17", 1, 2), row(9, "Li17", 2, 2), row(9, "Li17", 3, 2)];
    const a = L.field209(one, at), two = L.field209([row(9, "Li17", 1, 4), row(9, "Li17", 2, 1), row(9, "Li17", 3, 1)], at);   // plain: x var 36, y var 144 over 3 - 1: 12 and 48, mean 30
    ok("2a the spread an axis, corrected for small numbers", near(a.s, Math.sqrt(30)) && a.cells === 1 && a.reached === 3, `${a.s}`);
    ok("2b weighted by synapses", near(two.s, Math.sqrt((4 * (1 + 4) + (25 + 4) + (1 + 100)) / 6 / 2 / 0.5)), `${two.s}`);
    ok("2c another type, a cell with no place and a Li17 of two are left out, and two Li17 are weighed", js(L.field209([...one, row(8, "TmY5a", 4, 50), row(9, "Li17", 77, 50), row(7, "Li17", 1, 50), row(7, "Li17", 4, 50)], at)) === js(a) && near(L.field209([...one, row(5, "Li17", 1, 6), row(5, "Li17", 2, 6), row(5, "Li17", 3, 6), row(6, "Li17", 1, 6), row(6, "Li17", 2, 6), row(6, "Li17", 4, 6)], at).s ** 2, (42 * 0 + 24 * 30 + 18 * ((0 + 36 + 2500 - (56 * 56) / 3 + 2500 - 2500 / 3) / 4)) / 42));
});
part("3", () => { const b = L.bell209(3, 21), q = (x, y) => b[(y + 10) * 21 + x + 10]; ok("3 the bell: its middle, its width, its sum", near(b.reduce((a, v) => a + v, 0), 1) && near(q(3, 0) / q(0, 0), Math.exp(-0.5)) && near(q(0, -3), q(3, 0)) && near(q(3, 4) / q(0, 0), Math.exp(-25 / 18))); });
part("4", () => {
    const w = 21, filters = { A: { hp: 0.2, lp: 0.02, sur: 0, cen: 5, wide: 20 }, C: { hp: null, lp: 0.01, sur: 0, cen: 5, wide: 20 } }, still = P.discFrame(0, w), disc = P.discFrame(10, w), stim = { n: 23, hold: [1, 11], frame: (k) => (k < 1 ? still : disc) }, one = L.pool209(stim, { W: w, filters, sigmas: [3, 6] }), five = L.pool209(stim, { W: w, filters, sigmas: [3, 6], every: 5 });
    const eyes = N.inputs175({ w, filters, r: { ...N.INPUTS175, cells: ["A", "C"] } }), b = L.bell209(6, w); let sig = null; for (let k = 0; k <= 15; k++) sig = eyes.step(stim.frame(k)); let want = 0; for (let q = 0; q < w * w; q++) want += b[q] * sig.A.off[q];
    ok("4a a pool is the bell over the filter's answer to dark", near(one.A[1][15], want) && want > 0 && one.A[0][15] !== one.A[1][15] && one.C[1][15] !== one.A[1][15] && one.A[1][0] === 0 && Object.keys(one).join() === "A,C");
    ok("4b read every fifth frame on walk195's readings, each value standing for those before it, the last for those after", five.A[1].every((v, k) => v === one.A[1][k === 0 ? 5 : k > 20 ? 20 : Math.ceil(k / 5) * 5]), js([...five.A[1]].slice(0, 7).map((v) => +v.toFixed(5))));
});
part("5", () => ok("5 the two ways by hand, never under nought", js([...L.held209([4, 4, -3, 1], [0, 0.5, 1, 1], "SUB", 2, 3)]) === "[4,1,0,0]" && js([...L.held209([4, 4, -3, 1], [0, 0.5, 1, 1], "DIV", 2, 3)]) === js([4, 2, 0, 1 / 3])));
/** Two cells; 10 frames standing, 10 growing, 5 after. */
const course = (hold, move, g = [1, 2]) => ({ n: 26, has: new Uint8Array(26).fill(1), hold: [1, 11], last: 20, s: g.map((x) => Float64Array.from({ length: 26 }, (_, k) => x * (k === 0 ? 0 : k < 11 ? hold : k < 21 ? move : 0))) }), flat = (hold, move) => Float64Array.from({ length: 26 }, (_, k) => (k === 0 ? 0 : k < 11 ? hold : k < 21 ? move : 0));
const layer = { grow: course(9, 4), growths: [course(4, 3), course(4, 3), course(4, 3), course(4, 3)], speeds: Object.fromEntries([2.5, 5, 10, 50, 100, 200].map((v) => [v, course(0, 4)])) }, pools = { grow: flat(50, 10), growths: [0, 1, 2, 3].map(() => flat(20, 5)), speeds: Object.fromEntries([2.5, 5, 10, 50, 100, 200].map((v) => [v, flat(0, v === 200 ? 20 : 10)])) };
part("6", () => {
    const a = L.layer209(layer, pools, "SUB", 0.25), d = L.layer209(layer, pools, "DIV", 1);
    ok("6 a layer's units: the pool's and the cell's greatest from the growth's start", near(a.grow.s[0][15], 3) && near(a.grow.s[1][15], 6) && near(a.growths[3].s[0][5], 2) && near(a.growths[3].s[1][15], 5) && near(a.speeds[200].s[0][15], 2) && near(d.speeds[200].s[1][15], 8 / 3) && near(d.grow.s[0][5], 1.5) && a.grow.hold[1] === 11 && layer.grow.s[0][15] === 4, js([a.grow.s[0][15], a.growths[3].s[0][5]]));
    const own = L.layer209(layer, { ...pools, growths: [0, 5, 10, 15].map((v) => flat(20, v)) }, "SUB", 0.1); ok("6b each growth has its own pool", own.growths.map((c) => c.s[0][15].toFixed(1)).join() === "3.0,2.8,2.6,2.4", own.growths.map((c) => c.s[0][15].toFixed(1)).join());
});
part("7", () => {
    const al = (k, l = layer, p = pools) => L.alive209(l, L.layer209(l, p, "SUB", k), 1.8), dead = { ...pools, speeds: { ...pools.speeds, 10: flat(0, 11) } };
    const lame = L.layer209(layer, pools, "SUB", 0.1); lame.grow.s[0] = new Float64Array(26);
    ok("7 alive: a tenth of the mean is left, by every cell, at both growths", al(0.89) && !al(0.91) && !al(1) && !al(0.89, layer, dead) && !L.alive209(layer, lame, 1.8) && al(0.5));
});
const fly = B.fly205(read("klapoetke2017FigED4.json"), read("klapoetke2017FigED4g.json"), X.fly171(read("klapoetke2017FigED3.json")).peaks);
part("8", () => {
    const rows = L.scan209(layer, pools, "SUB", fly), d = L.scan209(layer, pools, "DIV", fly), at = (k) => B.numbers205(L.layer209(layer, pools, "SUB", k), 1.8), x = rows.find((q) => near(q.k, 0.25));
    ok("8 a scan: the strengths alive, each with its numbers, three decays, its limit and miss", rows.length === r.ks.filter((k) => k < 0.9).length && d.length === 25 - r.ks.filter((k) => 1 / (1 + k) < 0.1).length && js(x.numbers) === js(at(x.k)) && x.separations.length === 3 && near(x.separations[1], B.separation205(B.numbers205(L.layer209(layer, pools, "SUB", x.k), 1))) && x.miss === B.miss205(at(x.k), fly) && x.limit === "200 deg/s", `${rows.length}, ${d.length}`);
    const late = { ...layer, growths: layer.growths.map((c) => ({ ...c, s: c.s.map((v) => v.map((q, k) => (k > 1 && k < 11 ? 0 : q))) })) }, z = L.scan209(late, pools, "DIV", fly, r, [1.8, 0.005, 0.02])[0], sep = (tau) => B.separation205(B.numbers205(L.layer209(late, pools, "DIV", z.k), tau)); ok("8c each decay is its own", near(z.separations[1], sep(0.005)) && near(z.separations[2], sep(0.02)) && Math.abs(z.separations[1] - z.separations[0]) > 1e-3, js(z.separations));
    const none = L.scan209(layer, { ...pools, growths: [0, 1, 2, 3].map(() => flat(900, 5)) }, "SUB", fly); ok("8b nothing appearing is cut at a finite number", none[0].separations[0] === r.most);
});
const row = (k, ...s) => ({ k, separations: s, miss: 9 - k, limit: "200 deg/s", numbers: { appear: [1, 2, 3, 4], grow: [5, 6, 7, 8], speed: [1, 1, 1, 1, 1] } });
part("9", () => ok("9 the best, the weaker on a tie, null for none", L.best209([row(1, 1, 9, 9), row(2, 3, 0, 0), row(4, 3, 9, 9), row(8, 2, 9, 9)]).k === 2 && L.best209([]) === null));
part("10", () => {
    const arm = (width, ...rows) => ({ base: "SUM", form: "IMAGED", way: "SUB", width, rows }), w = (o) => L.read209(o).word, all = (a, b, c) => ({ a: arm(1, a), b: arm(0.5, b), c: arm(2, c) }), y = row(1, 3, 3, 3), n = row(1, 1.49, 9, 9), m = row(1, 1.5, 0, 0);
    ok("10 the reading each way", w(all(y, y, y)) === "A STRENGTH DOES IT" && w(all(row(1, 3, 2.9, 3), y, y)) === "HALF" && w(all(y, y, m)) === "HALF" && w(all(row(1, 2.99, 9, 9), y, y)) === "HALF" && w(all(n, n, n)) === "NO STRENGTH DOES IT" && w(all(n, n, m)) === "HALF" && w({ a: arm(1, n), z: arm(1, y), b: arm(0.5, y), c: arm(2, y) }) === "A STRENGTH DOES IT" && w({ a: arm(1), b: arm(0.5, n), c: arm(2, n) }) === "NO STRENGTH DOES IT" && L.read209({ a: arm(1, n), z: arm(1, y) }).tops[0].name === "z");
    const run = { counted: 2, seconds: 7, field: { s: 10, cells: 4, reached: 12 }, sigma: 14.142, alone: { SUM: row(1, 1).numbers, FADE: row(1, 1).numbers }, arms: { "SUM SUB IMAGED x1": arm(1, row(1, 1.2, 1, 1), row(2, 1.1, 1, 1)), "SUM DIV IMAGED x1": arm(1) } }, t = L.report209(run, fly).join("\n");
    ok("11 the report", ["PART 209: 2 cells, 7 s; Li17's spread 10.00 degrees over 4 cells reaching 12.0; the bell 14.14", "separation 6.69", "SUM alone: separation 0.25", "SUM SUB IMAGED x1: best 1.20, 1.00, 1.00 at k 1.00 (2 alive; least at 200 deg/s); miss 8.00; least miss 7.00", "SUM DIV IMAGED x1: none alive", "the best at width 1: SUM SUB IMAGED x1: appear 1.0, 2.0", "VERDICT: NO STRENGTH DOES IT"].every((s) => t.includes(s)), t.split("\n")[0]);
});
// 2027-01-01 -- what is worked out here is compared with the run within 1 part in 1e9, no longer to the bit: Node 24 raises to a power with another last digit than the Node 22 that made the run (2 ** -4.5), and the publishing computer's 24.15 had this row red with nothing wrong. Numbers that come from the run alone are still compared exactly.
// SABOTAGED: a number of the stored run moved by 1e-7 to 1e-6, or a row taken out (eight, over the four gates mended so) -> each red, this row.
part("12", () => {
    const file = new URL("./lplc2Li17Run.json", import.meta.url); if (!fs.existsSync(file)) { ok("12 the committed run is there", false, "brain/lplc2Li17Run.json does not exist"); return; }
    const run = read("lplc2Li17Run.json"), arms = Object.values(run.arms), was = read("lplc2SideBySideRun.json").numbers; ok("12 the committed run: 83 cells, 24 arms, its strengths the registered ones, its two forms not one, k 0 Part 206's", run.counted === 83 && arms.length === 24 && arms.every((a) => a.rows.length <= 25 && a.rows.every((q) => r.ks.some((k) => near(k, q.k)) && q.separations.length === 3)) && r.bases.every((b) => near(B.separation205(run.alone[b]), B.separation205(was[b][0]))) && near(run.sigma, Math.SQRT2 * run.field.s) && Object.entries(run.arms).filter(([, a]) => a.form === "VOLTAGE").every(([n, a]) => js(a.rows) !== js(run.arms[n.replace("VOLTAGE", "IMAGED")].rows)), L.report209(run, fly).at(-1));
});
part("13", () => { const mine = fs.readFileSync(new URL(import.meta.url), "utf8"), names = Object.keys(L); ok("13 every export is asked", names.every((n) => mine.includes(`L.${n}`)), `${names.length}`); });

console.log(fails ? `lplc2Li17-selfcheck: ${fails} FAILED` : "lplc2Li17-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
