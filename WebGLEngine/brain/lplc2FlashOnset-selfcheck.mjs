// WebGLEngine/brain/lplc2FlashOnset-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). GATE for brain/lplc2FlashOnset.mjs and tools/ship/takeLplc2FlashOnset.mjs (brain/FLY_LPLC2_ONSET_2026-12-22.md)
//
//   node brain/lplc2FlashOnset-selfcheck.mjs        exit 0 all pass, 1 a row failed. Node only; no network, no browser.
//
// SABOTAGE LOG (2026-12-22, in an isolated checkout, each restored and md5-checked; the rows that went red):
//   O1 the subtraction off by a thousandth: 1 (x3), 1b, 2e, 2f, 4      O2 the larger half-detector kept: 1b      O3 the mean of the two (y): 1b      O4 no low-pass: 1 (x3), 1b, 1d, 2d-2f, 4, 4b
//   O5 the OFF path on when only ON is asked: 1 (on)      O6 the ON path on when only OFF is asked: 1 (off), 1d      O7 the first frame not skipped: 1 (x3), 1b, 4, 4b      O8 O9 a refusal removed: 1c
//   O10 a half-covered pixel painted black: 2      O11 the steps not centred: 2c      O12 the square half a pixel off: 2e      O13 the square a degree wide: 2d      O14 the onset left out of the peak: 2g, 2h
//   O15 no fit answered with 1: 2h      O16 rho unchecked: 2h      O17 y pairs in the left arm: 3b      O18 the up arm left out: 3b      O19 rectified before the onset joins: 3d
//   O20 the tangential term dropped: 3, 3b, 3d, 4      O21 the onset scales the inhibition: 3d      O22 a surround accepted: 3e      O23 not rectified: 3, 3d      O24 uncounted cells counted: 4      O25 the g 0 trace from the g cell: 4, 4b
//   O26 a bad g accepted: 4c      O27 the dimming by d, not d squared: 4d      O28 no stop at D: 4d      O29 a bad diameter accepted: 4d      O30 O31 a line made exclusive: 5      O32 the best r/v read, not the worst: 5c
//   O33 an earlier peak not counted: 5d      O34 the darkening left out of the verdict: 5e      O35 a line moved: 5c, 5f      O36 the T5 median edited: 6      O38 O39 a missing value accepted: 5b, 5c
//   O40 a step a frame long: 2c      O41 every cell at the centre: 4      O42 the command's step refusal removed: 6b
//   After the run: O43 the run's g edited: 6c, 6d (the command stops)      O44 the fit's g edited: 6c, 6d      O45 the scale taken from the 20 ms loom: 6d      O46 a second run allowed: 6b
//   O37, a finding: the same as O42, was 0 red. Without the refusal the command still left with 2, because no run existed; 6b now reads the reason too, and O42 turns it red.
"use strict";
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url"; import { spawnSync } from "node:child_process";
import * as FE from "./flyEmdLplc2Gf.mjs";
import * as L from "./lplc2Subunits.mjs";
import * as P from "./lplc2Population.mjs";
import * as O from "./lplc2FlashOnset.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), ENG = path.resolve(HERE, ".."), TAKE = path.join(ENG, "tools", "ship", "takeLplc2FlashOnset.mjs"), json = (f) => JSON.parse(fs.readFileSync(path.join(HERE, f), "utf8"));
let fails = 0;
const ok = (name, pass, detail = "") => { if (!pass) fails++; console.log(`  ${pass ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); };
const throws = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } }, near = (a, b, e = 1e-9) => Math.abs(a - b) <= e, sum = (m) => { let s = 0; for (const x of m) s += x; return s; };
const same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);
const rnd = (() => { let s = 12345; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })();

// ---- 1. the layer ----
const W = 24, movie = Array.from({ length: 60 }, (_, k) => { const f = FE.blank(W, W, 0.5); for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { if (Math.hypot(x - 8, y - 9) < 2 + k / 9) f.data[y * W + x] = 0.1; if (k > 30 && x > 12 && y > 12 && x + y > 46 - k / 4) f.data[y * W + x] = 0.9; if (k > 20 && x > 17 && y < 6) f.data[y * W + x] = 0; } return f; });
for (const polarity of ["both", "off", "on"]) {
    const a = FE.createModel({ w: W, h: W, units: [{ x: 9, y: 9 }], params: { step: 0.001, polarity }, keepMaps: true }), b = O.createOnsetLayer({ w: W, h: W, params: { step: 0.001, polarity } }); let eq = true, seen = 0, first = null;
    movie.forEach((f, k) => { const p = a.step(f), q = b.step(f); if (k === 0) first = q; else { eq = eq && same(p.maps.dh, q.dh) && same(p.maps.dv, q.dv); seen += q.dh.filter((x) => x !== 0).length; } });
    ok(`1. the motion maps are the shared model's to the bit (polarity ${polarity}), and the first frame gives nothing`, eq && seen > 0 && first === null, `${seen} values not 0`);
}
{   // an independent reference in plain doubles, straight from the definition: hr and hl apart, then the smaller
    const S = FE.PARAMS, dt = 0.001, aH = S.tauHP / (S.tauHP + dt), aL = dt / (S.tauLP + dt), n = W * W, hp = Array(n).fill(0), lo = [Array(n).fill(0), Array(n).fill(0)], layer = O.createOnsetLayer({ w: W, h: W, params: { step: dt } }); let prev = null, worst = 0, big = 0, dhMix = 0;
    for (const f of movie) {
        const x = [...f.data].map((v) => v * S.lumScale), q = layer.step(f); if (!prev) { prev = x; continue; }
        const act = [[], []]; for (let i = 0; i < n; i++) { hp[i] = aH * (hp[i] + x[i] - prev[i]); act[0][i] = S.onGain * Math.max(0, hp[i] - S.cutOn); act[1][i] = Math.max(0, -hp[i] - S.cutOff); } prev = x;
        for (let y = 0; y < W; y++) for (let xx = 0; xx < W; xx++) for (const [d, map] of [[1, q.ch], [W, q.cv]]) {
            const i = y * W + xx, edge = d === 1 ? xx === W - 1 : y === W - 1; let r = 0, l = 0; if (!edge) for (const p of [0, 1]) { r += lo[p][i] * act[p][i + d]; l += act[p][i] * lo[p][i + d]; }
            const want = Math.min(r, l); worst = Math.max(worst, Math.abs(map[i] - want)); big = Math.max(big, want); if (d === 1) dhMix = Math.max(dhMix, Math.abs(q.dh[i] - (r - l)));
        }
        for (const p of [0, 1]) for (let i = 0; i < n; i++) lo[p][i] += aL * (act[p][i] - lo[p][i]);
    }
    ok("1b. the discarded part is the smaller of the two half-detectors, at every pixel pair and frame (against a reference written from the definition)", big > 1 && worst < big * 1e-4 && dhMix < big * 1e-4, `the largest ${big.toFixed(1)}, the worst difference ${worst.toExponential(1)}`);
}
ok("1c. a frame of another size and an unknown polarity are refused", throws(() => O.createOnsetLayer({ w: 8, h: 8 }).step(FE.blank(9, 8, 0.5)), /the frame is 9 x 8/) && throws(() => O.createOnsetLayer({ w: 8, h: 8, params: { polarity: "dim" } }), /polarity is both, off or on/));
{ const run = (from, to) => { const l = O.createOnsetLayer({ w: 8, h: 8, params: { step: 0.001, polarity: "off" } }); l.step(FE.blank(8, 8, from)); let s = 0; for (let k = 0; k < 40; k++) s += sum(l.step(FE.blank(8, 8, to)).ch); return s; };
  ok("1d. on the darkening path a frame that brightens gives nothing, one that darkens does", run(0.5, 1) === 0 && run(0.5, 0) > 0); }

// ---- 2. T5's stimuli ----
{ const dark = (f) => [...f.data].reduce((s, v) => s + (0.5 - v) / 0.5, 0), cx = (f) => { let m = 0; f.data.forEach((v, i) => { m += (0.5 - v) / 0.5 * ((i % f.w) - (f.w - 1) / 2); }); return m / dark(f); }, cy = (f) => { let m = 0; f.data.forEach((v, i) => { m += (0.5 - v) / 0.5 * (Math.floor(i / f.w) - (f.w - 1) / 2); }); return m / dark(f); };
  const a = O.barFrame(0), b = O.barFrame(2.25), n = O.barFrame(-9, { barW: 4.5 });
  ok("2. the bar covers 9 by 20.25 degrees, black on 0.5, and its centre is where it is asked", near(dark(a), 9 * 20.25, 1e-3) && near(cx(a), 0, 1e-6) && near(cy(a), 0, 1e-6) && near(cx(b), 2.25, 1e-5) && near(dark(n), 4.5 * 20.25, 1e-3) && near(cx(n), -9, 1e-5) && Math.min(...a.data) === 0 && Math.max(...a.data) === 0.5);
  ok("2b. no bar is the blank frame", O.barFrame(null).data.every((v) => v === 0.5) && O.barFrame(null).w === O.ONSET.frame); }
{ const f = O.barTimeline(false), m = O.barTimeline(true), steps = [...new Set(m.filter((x) => x !== null))];
  ok("2c. the flash is 160 ms at the centre, the moving bar nine places 2.25 degrees apart, rightward, 160 ms each; both start and end blank", f.length === 20 + 160 + 200 && f.filter((x) => x === 0).length === 160 && m.length === 20 + 9 * 160 + 200 && steps.length === 9 && steps[0] === -9 && steps[8] === 9 && steps.every((x, i) => i === 0 || near(x - steps[i - 1], 2.25)) && steps.every((s) => m.filter((x) => x === s).length === 160) && f[19] === null && f[20] === 0 && m[20] === -9 && m.at(-1) === null && O.barTimeline(true, { stepMs: 40 }).length === 20 + 360 + 200); }
{ const t = (aperture) => sum(O.t5Traces(O.barTimeline(false, { stepMs: 30, afterMs: 5 }), { aperture, barW: 40 }).c), q = [10, 15, 20].map(t);
  ok("2d. the unit sums over its whole square and no more: under a bar that covers it, 10, 15 and 20 degrees go as their areas", q[0] > 0 && near(q[1] / q[0], 2.25, 1e-3) && near(q[2] / q[0], 4, 1e-2), q.map((x) => (x / q[0]).toFixed(3)).join(", ")); }
{ const short = { stepMs: 20, positions: 5, blankMs: 5, afterMs: 5 }, go = (xs) => O.t5Traces(xs, { W: 40 }), pd = go(O.barTimeline(true, short)), nd = go(O.barTimeline(true, short).map((x) => (x === null ? x : -x))), fl = go(O.barTimeline(false, short));
  ok("2e. the unit prefers rightward: that bar drives it up, the leftward one down, by the same amount", O.t5Peak(pd, 0) > 0 && near(Math.min(...nd.m) / O.t5Peak(pd, 0), -1, 1e-3) && O.t5Peak(nd, 0) < O.t5Peak(pd, 0) / 2);
  ok("2f. a flash gives the subtraction nothing and the discarded part something (what this round is about)", Math.max(...fl.m.map(Math.abs)) < 1e-3 * Math.max(...fl.c) && Math.max(...fl.c) > 0); }
ok("2g. the peak is of the two parts together, frame by frame, and never below 0", O.t5Peak({ m: [2, 0], c: [0, 10] }, 0.1) === 2 && O.t5Peak({ m: [2, 0], c: [0, 10] }, 0.5) === 5 && O.t5Peak({ m: [-1], c: [0] }, 1) === 0);
{ const f = { m: [0], c: [1] }, m = { m: [2], c: [0] };
  ok("2h. g is where the flash is rho times the moving bar; none in [0, 1] is NOT FITTED; a rho that is not above 0 is refused", near(O.fitG(f, m, 0.25), 0.5, 1e-12) && near(O.fitG(f, { m: [2], c: [1] }, 0.25), 2 / 3, 1e-12) && O.fitG(f, m, 0.51) === null && O.fitG(f, m, 0.5) !== null && throws(() => O.fitG(f, m, 0), /rho/) && throws(() => O.fitG(f, m, NaN), /rho/)); }

// ---- 3. the cell ----
const cell = P.cellOptions(), n90 = P.POP.window ** 2, zero = () => new Float64Array(n90), put = (idx, v) => { const m = zero(); for (const i of idx) m[i] = v; return m; };
{ const w = { dh: Float64Array.from({ length: n90 }, () => rnd() - 0.4), dv: Float64Array.from({ length: n90 }, () => rnd() - 0.6), ch: Float64Array.from({ length: n90 }, rnd), cv: Float64Array.from({ length: n90 }, rnd) };
  const own = L.cellFromMaps(w.dh, w.dv, cell.M, cell.opts), out = { dh: zero(), dv: zero(), ch: w.ch, cv: w.cv }; for (const [a, m, s] of [["+x", "dh", 1], ["-x", "dh", -1], ["+y", "dv", 1], ["-y", "dv", -1]]) for (const i of cell.M[a]) out[m][i] = s;
  const o2 = L.cellFromMaps(out.dh, out.dv, cell.M, cell.opts), z = O.cellWithOnset(out, cell.M, cell.opts, 0), g = O.cellWithOnset(out, cell.M, cell.opts, 0.25), all = [["+x", w.ch], ["-x", w.ch], ["+y", w.cv], ["-y", w.cv]].reduce((s, [a, m]) => s + [...cell.M[a]].reduce((t, i) => t + m[i], 0), 0);
  ok("3. with g 0 the cell is the population's own, to the bit", o2.R > 0 && z.R === o2.R && z.R0 === o2.R && O.cellWithOnset(w, cell.M, cell.opts, 0).R === own.R && g.R0 === o2.R);
  ok("3b. with g the summed drive rises by g times the discarded part over the four arms, x pairs on the left and right arms and y pairs on the up and down", near(Math.sqrt(g.R) - Math.sqrt(g.R0), 0.25 * all, 1e-6 * all), `${(Math.sqrt(g.R) - Math.sqrt(g.R0)).toFixed(3)} against ${(0.25 * all).toFixed(3)}`); }
{ const flat = (ch, cv) => Math.sqrt(O.cellWithOnset({ dh: zero(), dv: zero(), ch, cv }, cell.M, cell.opts, 1).R), only = (a, b) => [...cell.M[a]].filter((i) => !b.some((k) => [...cell.M[k]].includes(i))), X = only("+x", ["+y", "-y"]), Y = only("+y", ["+x", "-x"]);
  ok("3c. an x pair counts in the left and right arms alone, a y pair in the up and down arms alone", X.length > 0 && Y.length > 0 && near(flat(put(X, 1), zero()), X.length, 1e-9) && flat(zero(), put(X, 1)) === 0 && near(flat(zero(), put(Y, 1)), Y.length, 1e-9) && flat(put(Y, 1), zero()) === 0);
  const inward = { dh: zero(), dv: zero(), ch: put(X, 0.001), cv: zero() }; for (const i of [...cell.M["+x"], ...cell.opts.lpi.territories["+x"]]) inward.dh[i] = -1; const r = L.cellFromMaps(inward.dh, inward.dv, cell.M, cell.opts), big = O.cellWithOnset(inward, cell.M, cell.opts, 1);
  ok("3d. the sum is rectified after the onset joins it, and the inhibition does not get the onset: inward motion with a small onset stays at 0, with a large one the cell gives the drive less the model's own inhibition", r.inhib["+x"] > 0 && big.R === 0 && (() => { const k = 1e6, q = O.cellWithOnset({ ...inward, ch: put(X, k) }, cell.M, cell.opts, 1), a4 = (o) => sum(Object.values(o)); return near(Math.sqrt(q.R) / (k * X.length + r.D - a4(r.inhib) - a4(r.tanInhib)), 1, 1e-12); })());
  ok("3e. a cell with a surround or an off-axis term is refused (the population has neither)", throws(() => O.cellWithOnset({ dh: zero(), dv: zero(), ch: zero(), cv: zero() }, cell.M, { ...cell.opts, surround: { idx: [0], weight: 1 } }, 1), /no surround/) && throws(() => O.cellWithOnset({ dh: zero(), dv: zero(), ch: zero(), cv: zero() }, cell.M, { ...cell.opts, offAxis: { territories: cell.M, weight: 1 } }, 1), /no off-axis/)); }

// ---- 4. the population ----
{ const F = 100, cells = [{ bodyId: 1, x: 0, y: 0, counted: true }, { bodyId: 2, x: 2, y: -1, counted: true }, { bodyId: 3, x: 0, y: 0, counted: false }], cellOf = () => cell, size = (k) => 20 + k * 1.5, n = 14, loom = (k) => P.discFrame(size(k), F), tl = { n, theta: size, t: () => null };
  const a = P.runLoom(null, cells, { W: F, timeline: tl, cellOf, frameOf: loom }), b = O.runOnset(n, loom, cells, { g: 0.3, cellOf, W: F }), z = O.runOnset(n, loom, cells, { g: 0, cellOf, W: F });
  ok("4. without the onset the traces are the population's own run, to the bit; with g 0 the two are one; only counted cells count", Math.max(...a.trace) > 0 && same(b.trace0, a.trace) && same(z.trace, z.trace0) && b.counted === 2 && !same(b.trace, b.trace0));
  const pop = O.runOnset(25, (k) => (k < 5 ? FE.blank(F, F, 0.5) : P.discFrame(40, F)), cells, { g: 1, cellOf, W: F });
  ok("4b. a disc that pops on: exactly 0 without the onset, above 0 with it", pop.trace0.every((x) => x === 0) && Math.max(...pop.trace) > 0 && pop.trace.slice(0, 5).every((x) => x === 0));
  ok("4c. a g that is not a finite number at least 0 is refused", [-1, NaN, undefined, "1"].every((g) => throws(() => O.runOnset(1, loom, cells, { g, cellOf, W: F }), /g is a finite number/))); }
{ const D = (d) => O.darkeningFrame(d, { W: 100 }), dark = (f) => [...f.data].reduce((s, v) => s + (0.5 - v), 0), mid = (f) => f.data[50 * 100 + 50], disc = (d) => P.discFrame(d, 100);
  ok("4d. the darkening is Klapoetke's: nothing at 0, the 60 degree disc at three quarters of the background for d = 30, black from 60 on, and at every size the loom's own total of light", D(0).data.every((v) => v === 0.5) && near(mid(D(30)), 0.375, 1e-7) && same(D(60).data, disc(60).data) && same(D(85).data, disc(60).data) && [15, 30, 45].every((d) => near(dark(D(d)) / dark(disc(d)), 1, 0.01)) && throws(() => D(-1), /diameter/) && throws(() => D(NaN), /diameter/)); }

// ---- 5. the readings ----
{ const fly = [0, 0, 1, 1.5, 1.5, 1.5], w = (m) => O.readS3b(m, fly).word;
  ok("5. reading 1: five sizes within 0.5 mV is the fly's; else a share of 0.3 mV answers; else still blind; each line is inside", w([0.5, 0, 1, 1.5, 1.5, 9]) === "AS THE FLY'S" && w([0.51, 0, 1, 1.5, 1.5, 9]) === "IT ANSWERS, BUT NOT AS THE FLY'S" && w([0, 0, 0, 0, 0, 0.3]) === "IT ANSWERS, BUT NOT AS THE FLY'S" && w([0, 0, 0, 0, 0, 0.29]) === "STILL BLIND" && O.readS3b([0.5, 0, 1, 1.5, 1.5, 9], fly).near === 5);
  ok("5b. a share missing or not a number is refused", throws(() => O.readS3b([0, 0, 0, 0, 0], fly), /S3B's sizes/) && throws(() => O.readS3b([0, 0, 0, 0, 0, NaN], fly), /S3B's sizes/)); }
{ const r = (q) => q.map((x) => ({ loom: 10, other: x })), w = (q) => O.readDarkening(r(q)).word;
  ok("5c. reading 2: silent only when every r/v is at most a tenth; one above and it answers", w([1, 1, 1, 1]) === "SILENT" && w([0, 0, 1.01, 0]) === "IT ANSWERS A DARKENING THE FLY'S LPLC2 DOES NOT" && O.readDarkening(r([0, 5, 1, 0])).worst === 0.5 && throws(() => O.readDarkening(r([0, 0, 0])), /every r\/v/) && throws(() => O.readDarkening([{ loom: 0, other: 0 }, ...r([0, 0, 0])]), /every r\/v/)); }
{ const t = [0, 0.01, 0.02, 0.03], w = (d) => O.readLooms(t.map((x, i) => x + d[i]), t).word;
  ok("5d. reading 3: every peak time within 5 ms holds, either way; one beyond and they move", w([0.005, -0.005, 0, 0]) === "THEY HOLD" && w([0, 0, 0, 0.006]) === "THEY MOVE" && w([0, -0.006, 0, 0]) === "THEY MOVE" && throws(() => O.readLooms(t, [0, 0, 0]), /every r\/v/)); }
ok("5e. SUPPORTED takes all three", O.verdict("AS THE FLY'S", "SILENT", "THEY HOLD") === "SUPPORTED" && [["STILL BLIND", "SILENT", "THEY HOLD"], ["AS THE FLY'S", "IT ANSWERS A DARKENING THE FLY'S LPLC2 DOES NOT", "THEY HOLD"], ["AS THE FLY'S", "SILENT", "THEY MOVE"]].every((q) => O.verdict(...q) === "NOT SUPPORTED"));
ok("5f. the lines are the registered ones and cannot be moved", Object.isFrozen(O.ONSET) && JSON.stringify(O.ONSET) === '{"minCells":8,"aperture":15,"barW":9,"barH":20.25,"stepDeg":2.25,"stepMs":160,"positions":9,"frame":60,"blankMs":20,"afterMs":200,"D":60,"rvs":[0.01,0.02,0.04,0.08],"scaleRv":0.04,"near":0.5,"sizesNear":5,"answers":0.3,"silent":0.1,"moves":0.005}');

// ---- 6. the T5 record and the command ----
{ const t = json("gruntman2019T5.json"), med = (r) => { const s = r.map((x) => x.ratio).sort((a, b) => a - b), h = s.length >> 1; return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2; }, own = t.conditions[0];
  ok("6. the T5 record: the registered condition first (9 degrees, 160 ms), at least 8 cells, every median its cells' own, 17 files' checksums, the citation", own.widthDeg === 9 && own.stepMs === 160 && own.cells >= O.ONSET.minCells && t.conditions.length === 6 && t.conditions.every((c) => c.cells === c.perCell.length && near(med(c.perCell), c.rho, 1.01e-4)) && Object.keys(t.sha256).length === 17 && Object.values(t.sha256).every((x) => /^[0-9a-f]{64}$/.test(x)) && /eLife 8:e50706/.test(t.source) && /CC BY-NC/.test(t.source), `rho ${own.rho} over ${own.cells} cells`); }
const run = (...a) => { const r = spawnSync(process.execPath, [TAKE, ...a], { encoding: "utf8", timeout: 60000 }); return { code: r.status, out: r.stdout + r.stderr }; };
ok("6b. the command: --read with --write or --fit is refused for that reason, and neither step runs a second time", [["--read", "--write"], ["--read", "--fit"]].every((a) => { const r = run(...a); return r.code === 2 && /--read goes alone/.test(r.out); }) && [["--fit", "--write"], ["--write"]].every((a) => { const r = run(...a); return r.code === 2 && /REFUSED: brain\/lplc2FlashOnset(Fit|Run)\.json exists/.test(r.out); }));
{ const F = json("lplc2FlashOnsetFit.json"), T = json("gruntman2019T5.json"), tr = (m) => O.t5Traces(O.barTimeline(m)), g = O.fitG(tr(false), tr(true), T.conditions[0].rho), r = json("lplc2FlashOnsetRun.json");
  ok("6c. the committed fit is this module's own, from the T5 record's first condition, and the run used it", F.fit.g === g && F.fit.rho === T.conditions[0].rho && F.fit.aperture === 15 && r.g === g && F.reported.length === 4, `g ${g.toFixed(4)}`); }
{ const r = run("--read"), has = (t) => r.out.includes(t);
  ok("6d. the committed run still reads as it was read: NOT SUPPORTED on all three", r.code === 0 && has("READING 1 (S3B): IT ANSWERS, BUT NOT AS THE FLY'S (3 of 6 sizes") && has("READING 2 (the slow darkening): IT ANSWERS A DARKENING THE FLY'S LPLC2 DOES NOT (the largest ratio 0.464") && has("READING 3 (the looms): THEY MOVE (the largest move 159.0 ms") && has("THE ROUND: NOT SUPPORTED")); }

console.log(fails ? `lplc2FlashOnset-selfcheck: ${fails} FAILED` : "lplc2FlashOnset-selfcheck: all checks pass");
process.exitCode = fails ? 1 : 0;
