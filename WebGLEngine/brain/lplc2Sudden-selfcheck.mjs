// WebGLEngine/brain/lplc2Sudden-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). GATE for brain/lplc2Sudden.mjs and tools/ship/takeLplc2Sudden.mjs (brain/FLY_LPLC2_SUDDEN_2026-12-23.md)
//
//   node brain/lplc2Sudden-selfcheck.mjs        exit 0 all pass, 1 a row failed. Node only; no network, no browser.
//
// SABOTAGE LOG (2026-12-23, in an isolated checkout, each restored and md5-checked; the rows that went red):
//   U1 brightening counted: 1b      U2 not scaled to 1: 1, 1b, 2c      U3 half the threshold: 1, 1b, 1c, 2c      U4 no decay: 1, 1b, 1c, 2c      U5 the first frame not skipped: 1, 1b, 2c      U6 a frame of any size: 1d
//   U7 a 28 degree field: 2      U8 uncounted cells counted: 2, 2b, 2c      U9 every cell at one place: 2, 2b      U10 U11 a refusal removed: 2b      U12 a radius for a diameter: 3, 3b      U13 a sum for the mean: 3b
//   U15 U16 a refusal removed: 3b      U17 the scale without the term: 4      U18 a term too large accepted: 4      U19 the term subtracted: 4      U20 n without its upper end: 5b      U21 one size fitted for all: 5 (x2), 5b
//   U22 no refinement: 5 (x2)      U23 twice the time: 6      U24 half the speed: 1c, 6      U26 U27 U28 a line moved or one-sided: 7      U29 the threshold moved: 1, 1b, 2c, 7c      U30 a missing r/v accepted: 7b
//   U31 the command's refusal removed: 8b      U32 a circle's value edited: 8
//   After the run: U33 a second run allowed: 8c      U34 the fit's A edited: 8d, 8e      U35 the run's A edited: 8d, 8e      U36 the scale taken from the 10 ms loom: 8e      U37 the slow loom read for the slow darkening: 8e
//   Two findings, both 0 red at first: U14 POOL took the first cell's area (the row's two areas were equal; now not) and U25 a share far below the fly's counted as near (no such share was tried; now one is). 3b and 7b.
"use strict";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as GF from "./flyGfLoomModel.mjs";
import * as P from "./lplc2Population.mjs";
import * as O from "./lplc2FlashOnset.mjs";
import * as S from "./lplc2Sudden.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, ".."), TAKE = path.join(ENG, "tools", "ship", "takeLplc2Sudden.mjs"), json = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e, flat = (v, W = 8) => FE.blank(W, W, v);

// ---- 1. the layer ----
{ const l = S.createSuddenLayer({ w: 8, h: 8 }), first = [...l.step(flat(0.5))], q = Array.from({ length: 400 }, () => l.step(flat(0))[9]), a = 0.25 / 0.251, want = (k) => Math.max(0, (a ** (k + 1) - 0.25) / 0.75);
  ok("1. a step to black: nothing on the first frame, then the 0.25 s filter's decay above a quarter, and nothing once it is under", first.every((x) => x === 0) && q.every((x, k) => near(x, want(k), 1e-9)) && q[0] > 0.99 && q[345] > 0 && q[350] === 0, `from ${q[0].toFixed(4)}`); }
{ const run = (from, to) => { const l = S.createSuddenLayer({ w: 8, h: 8 }); l.step(flat(from)); return l.step(flat(to))[0]; };
  ok("1b. brightening gives nothing; a darkening of a quarter of the full step gives nothing, of half gives a third", run(0.5, 1) === 0 && run(0.5, 0.375) === 0 && near(run(0.5, 0.25), (0.5 * 0.25 / 0.251 - 0.25) / 0.75, 1e-9)); }
{ const t = S.slowTimeline(), l = S.createSuddenLayer({ w: 8, h: 8 }), p0 = S.createSuddenLayer({ w: 8, h: 8, threshold: 0 }); let most = 0, held = 0; for (let k = 0; k < t.n; k++) { const f = flat(0.5 * (1 - (Math.min(t.theta(k), 60) / 60) ** 2)); most = Math.max(most, l.step(f)[0]); held = Math.max(held, p0.step(f)[0]); }
  ok("1c. the 10 degrees/s darkening never reaches the threshold: what the filter holds is at most the 0.17 worked out by hand", most === 0 && held > 0.12 && held <= 0.17, held.toFixed(4)); }
ok("1d. a frame of another size is refused", throws(() => S.createSuddenLayer({ w: 8, h: 8 }).step(flat(0.5, 9)), /the frame is 9 x 9/));

// ---- 2. the areas ----
const F = 121, cells = [{ bodyId: 1, x: 0, y: 0, counted: true }, { bodyId: 2, x: 20, y: 0, counted: true }, { bodyId: 3, x: 0, y: -25, counted: false }], fields = S.fieldsOf(cells, { W: F });
{ const c0 = 60, in30 = (i, cx, cy) => Math.hypot(i % F - c0 - cx, Math.floor(i / F) - c0 - cy) <= 30, all = Array.from({ length: F * F }, (_, i) => i), a = all.filter((i) => in30(i, 0, 0)), b = all.filter((i) => in30(i, 20, 0)), u = all.filter((i) => in30(i, 0, 0) || in30(i, 20, 0));
  ok("2. a cell's field is every pixel within 30 degrees of it, the whole field their union, and an uncounted cell has none", fields.cells.length === 2 && fields.cells[0].join() === a.join() && fields.cells[1].join() === b.join() && fields.pool.join() === u.join() && u.length < a.length + b.length);
  ok("2b. a field that leaves the frame, and no counted cell, are refused", throws(() => S.fieldsOf([{ bodyId: 7, x: 31, y: 0, counted: true }], { W: F }), /cell 7 leaves the frame/) && throws(() => S.fieldsOf([{ bodyId: 7, x: 0, y: 0, counted: false }], { W: F }), /no counted cell/)); }
{ const big = S.areasOf(2, (k) => (k ? P.discFrame(120, F) : FE.blank(F, F, 0.5)), fields, { W: F })[1], small = S.areasOf(2, (k) => (k ? P.discFrame(10, F) : FE.blank(F, F, 0.5)), fields, { W: F }), q0 = (0.25 / 0.251 - 0.25) / 0.75, own = [...P.discFrame(10, F).data].reduce((s, v) => s + Math.max(0, (1 - v / 0.5) * 0.25 / 0.251 - 0.25) / 0.75, 0);
  ok("2c. a disc over everything fills each field, a 10 degree disc counts its own pixels (a part-covered one by its own darkening) in every field that holds it, and the first frame counts nothing", near(big.cells[0], fields.cells[0].length * q0, 1e-6) && near(big.cells[1], fields.cells[1].length * q0, 1e-6) && near(big.pool, fields.pool.length * q0, 1e-6) && small[0].pool === 0 && small[0].cells.every((x) => x === 0) && own > 70 && near(small[1].pool, own, 1e-6) && small[1].cells.every((x) => near(x, small[1].pool, 1e-9))); }

// ---- 3. levelling off ----
{ const area = (d) => Math.PI * d * d / 4;
  ok("3. H is a half at a disc of K degrees, d^n / (d^n + K^n) elsewhere, 0 for no area, and near 1 far above K", near(S.level(area(12), 12, 3), 0.5, 1e-12) && near(S.level(area(24), 12, 3), 8 / 9, 1e-12) && near(S.level(area(6), 12, 2), 0.2, 1e-12) && S.level(0, 12, 3) === 0 && S.level(area(900), 9, 3) > 0.999);
  const as = [{ pool: area(30), cells: [area(20), area(10), 0] }];
  ok("3b. CELL is the mean of each cell's own level, POOL one level of the whole area; another form, K or n is refused", near(S.termOf(as, "cell", 10, 2)[0], (0.8 + 0.5 + 0) / 3, 1e-12) && near(S.termOf(as, "pool", 10, 2)[0], 0.9, 1e-12) && throws(() => S.termOf(as, "sum", 10, 2), /cell or pool/) && throws(() => S.termOf(as, "cell", 0, 2), /above 0/)); }

// ---- 4. the sum and its scale ----
{ const M = [0, 100, 400, 200], N = [0, 0.5, 1, 1], C2 = GF.CONSTANTS.C2, s = S.scaleFor(M, N, 0.6);
  ok("4. L is s M + A N, and s brings its peak to Ache's C2; with A 0 it is Part 44's own scale; a term that is there alone has none", near(Math.max(...S.sumOf(M, N, s, 0.6)), C2, 1e-9) && near(s, (C2 - 0.6) / 400, 1e-12) && near(S.scaleFor(M, N, 0), P.gfScale(400), 1e-15) && S.scaleFor(M, N, C2) === null && S.sumOf([1, 2], [3, 4], 10, 100).join() === "310,420" && throws(() => S.sumOf([1], [1, 2], 1, 1), /1 frames of M, 2 of N/)); }

// ---- 5. the fit ----
{ const as = P.POPON122.sizes.map((d) => [{ pool: Math.PI * d * d / 4, cells: [Math.PI * d * d / 4, Math.PI * d * d / 16] }]), share = (i, N, A) => 2 * A * N[0];
  for (const [form, K, n, A] of [["pool", 17, 2.5, 0.8], ["cell", 23, 3, 0.7]]) { const fly = as.map((a, i) => share(i, S.termOf(a, form, K, n), A)), f = S.fitLevel(as, fly, share, form); ok(`5. the fit finds the K, n and A that made the shares (${form})`, near(f.K, K, 0.3) && near(f.n, n, 0.1) && near(f.A, A, 0.01) && f.rss < 1e-4 && f.shares.every((x, i) => near(x, fly[i], 0.02)), `K ${f.K}, n ${f.n}, A ${f.A.toFixed(3)}`); }
  const steep = S.fitLevel(as, [0, 0, 1, 1, 1, 1], share, "pool"); ok("5b. n stays inside 1 to 6 on shares steeper than that", steep.n <= 6 && steep.n > 5.5, `n ${steep.n}`); }

// ---- 6. the slow loom ----
{ const t = S.slowTimeline(), d = P.POP.preS * 1000;
  ok("6. the slow loom: 5 degrees held 20 ms, the edge at 10 degrees a second (2.75 s) to 60, held 150 ms", t.pre === d && t.move === 2750 && t.post === 150 && t.n === d + 2750 + 150 && t.theta(0) === 5 && t.theta(d - 1) === 5 && near(t.theta(d), 5.02) && near(t.theta(d + 999), 25) && t.theta(d + 2749) === 60 && t.theta(t.n - 1) === 60 && t.t(5) === null); }

// ---- 7. the readings ----
{ const g = { near: 5, ratio: 0.1, moves: [0.005, -0.005, 0, 0] }, w = (o) => S.readForm({ ...g, ...o });
  ok("7. POSSIBLE takes the size curve, the silence and the looms together, each line inside; what failed is named", w({}).word === "POSSIBLE" && [[{ near: 4 }, /size curve/], [{ ratio: 0.101 }, /slow darkening/], [{ moves: [0, 0, 0, 0.006] }, /looms move/], [{ moves: [0, -0.006, 0, 0] }, /looms move/]].every(([o, re]) => { const r = w(o); return r.word === "NOT POSSIBLE" && r.failed.length === 1 && re.test(r.failed[0]); }) && w({ near: 0, ratio: 1, moves: [1, 1, 1, 1] }).failed.length === 3);
  ok("7b. a missing or bad value is refused", throws(() => w({ moves: [0, 0, 0] }), /every r\/v/) && throws(() => w({ ratio: NaN }), /a ratio/) && throws(() => w({ near: 2.5 }), /a count/) && throws(() => S.sizesNear([1], [1, 2]), /one share/) && S.sizesNear([0.5, 1.51, 0, -2], [0, 1, 0.5, 0]) === 2);
  ok("7c. the registered numbers cannot be moved", Object.isFrozen(S.SUDDEN) && JSON.stringify(S.SUDDEN) === '{"field":30,"threshold":0.25,"full":0.5,"near":0.5,"sizesNear":5,"silent":0.1,"moves":0.005,"speed":10,"from":5,"to":60,"rvs":[0.01,0.02,0.04,0.08],"scaleRv":0.04,"forms":["cell","pool"],"nMin":1,"nMax":6,"kMax":80}'); }

// ---- 8. the figure, the command and what is committed ----
{ const k = json("klapoetke2017ED4h.json"), y = (row) => (631 - row) / 0.7, px = [[85.5, 629.5], [133.5, 627.5], [197.5, 629.5], [262.5, 630.5]];
  ok("8. Klapoetke's circles: the committed values are their pixels' own, and the largest is under a tenth of the expansion's (so the registered second branch)", k.staticDisk.length === 4 && px.every(([cx, cy], i) => near(k.staticDisk[i].pct, y(cy), 0.06) && Math.abs((cx - 69) / 257.5 * 80 - k.staticDisk[i].deg) < 0.6) && Math.max(...k.staticDisk.map((q) => q.pct)) / k.expansionMaxPct < 0.1 && /10\.1038\/nature24626/.test(k.source)); }
const run = (...a) => { const r = spawnSync(process.execPath, [TAKE, ...a], { encoding: "utf8", timeout: 60000 }); return { code: r.status, out: r.stdout + r.stderr }; };
ok("8b. the command: --read goes alone", [["--read", "--write"], ["--read", "--fit"]].every((a) => { const r = run(...a); return r.code === 2 && /--read goes alone/.test(r.out); }));
ok("8c. neither step runs a second time", [["--fit", "--write"], ["--write"]].every((a) => { const r = run(...a); return r.code === 2 && /REFUSED: brain\/lplc2Sudden(Fit|Run)\.json exists/.test(r.out); }));
{ const f = json("lplc2SuddenFit.json"), r = json("lplc2SuddenRun.json"), at = (form) => f.fits.find((q) => q.form === form), c = at("cell"), p = at("pool");
  ok("8d. the committed fits are the ones the result reports, their own shares give the counts, and the run used them", c.K === 10 && c.n === 6 && near(c.A, 1.4964, 5e-5) && p.K === 16.25 && p.n === 6 && near(p.A, 1.1132, 5e-5) && S.sizesNear(c.shares, f.fly) === 5 && S.sizesNear(p.shares, f.fly) === 6 && r.fits.every((q) => { const w = at(q.form); return q.K === w.K && q.n === w.n && q.A === w.A; }) && r.fits.length === 2); }
{ const r = run("--read"), forms = r.out.split("---- ").slice(1), says = (i, ...res) => res.every((re) => re.test(forms[i]));
  ok("8e. the committed run still reads as it was read: NOT POSSIBLE for both, because the looms move", r.code === 0 && forms.length === 2 && says(0, /^CELL/, /over its loom 0\.000/, /r\/v 10 ms: the Giant Fiber's peak moves 9\.0/, /r\/v 20 ms: \D*12\.0/, /r\/v 40 ms: \D*12\.0/, /r\/v 80 ms: \D*16\.0/, /THE FORM: NOT POSSIBLE \(the looms move\)/) && says(1, /^POOL/, /over its loom 0\.000/, /r\/v 10 ms: the Giant Fiber's peak moves 0\.0/, /r\/v 20 ms: \D*2\.0/, /r\/v 40 ms: \D*3\.0/, /r\/v 80 ms: \D*8\.0/, /THE FORM: NOT POSSIBLE \(the looms move\)/), forms.map((x) => x.split("\n").filter((l) => /THE FORM/.test(l)).join()).join(" | ")); }

console.log(fails ? `lplc2Sudden-selfcheck: ${fails} FAILED` : "lplc2Sudden-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
