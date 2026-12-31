// WebGLEngine/brain/lplc2Inputs-selfcheck.mjs -- the gate of brain/lplc2Inputs.mjs (Part 175: motion detectors made of T5's measured inputs, alone on T5's own edge curve and then under LPLC2).
//
// It holds: the registered settings and the paper's table; the field and the filters against a pixel-by-pixel slow way; each detector against its formula both ways and both axes; the edge and grating tests against what a fake
// detector is shown and gives; the miss, the choice of THREE's constant; the shared walk against Part 161's; the words, the verdict and the report; the committed run against itself; and that no export is unnamed.
//
// SABOTAGED in scratch worktrees (2026-12-31): 53 breaks of the library, 51 red by name on the first draft, the UNBROKEN controls green.
//   the arms' distance, the state -> 1, 1b; the kernel (3), the border and both passes (3) -> 2, 2b; the surround (2), the filters (5), the sign, the rest state -> 3, 3b; each detector's cells, sides, halves, place, axes (9) -> 4a to 4d;
//   the edge test (5) and the misses and constants (4) -> 5, 5b; the grating (5) -> 6; the walk (3) -> 7; bars, words, verdict, report (6) -> 8 to 8c.
//   GOT THROUGH: the null half counted (the made detector went negative only after its peak: row 5's now starts negative) and any figure taken (the one refused was short as well as wrong: row 1b now changes one thing at a time). Both go red.
"use strict";
import fs from "node:fs";
import * as D from "./lplc2Decay.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as S from "./lplc2Speeds.mjs";
import * as V from "./lplc2Weight.mjs";
import * as X from "./lplc2Release.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), all = (a, b, e) => a.length === b.length && Array.from(a).every((x, i) => near(x, b[i], e)), refuses = (f, re) => { try { f(); return false; } catch (e) { return re.test(e.message); } };
const r = N.INPUTS175, read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8")), fig = read("arenz2017T5.json"), t5 = N.t5of175(fig), F = t5.filters.control;

ok("1 the settings are Part 175's", same(r.layers, ["TM1", "TM9", "THREE"]) && same(r.old, ["SHARP", "EYE"]) && same(r.cells, ["Tm1", "Tm2", "Tm9"]) && same(r.states, ["control", "cdm", "raw"]) && r.apart === 5 && same(r.cs, [0.01, 0.03, 0.1, 0.3, 1]) && r.background === 0.5 && r.indicator === 0.35 && r.edgesBar === 10 && r.wavelength === 24 && same(r.hz, [0.1, 0.25, 0.5, 1, 1.5, 2, 3, 4, 6, 8, 12]) && same(r.band, [0.5, 1.5]) && r.settleS === 2 && r.afterS === 1 && r.tails === 3 && r.beat === 8.69);
ok("1b the paper's table and curve", F.Tm1.hp === 0.296 && F.Tm1.lp === 0.044 && F.Tm2.hp === 0.153 && F.Tm2.lp === 0.014 && F.Tm9.hp === null && F.Tm9.lp === 0.017 && F.Tm9.cen === 6.92 && F.Tm2.wide === 30.52 && F.Tm1.sur === 0.04 && t5.filters.raw.Tm9.lp === 0.462 && t5.filters.cdm.Tm2.hp === 0.018 && all(t5.control, [0.96, 0.885, 0.74, 0.44, 0.15, 0.08, 0.04], 0.006) && t5.cdm.indexOf(Math.max(...t5.cdm)) === 2 && [{ ...fig.edges, speeds: [1, 2, 3, 4, 5, 6, 7] }, { ...fig.edges, control: [1] }, { ...fig.edges, cdm: [1] }].every((edges) => refuses(() => N.t5of175({ ...fig, edges }), /seven speeds/)));

// 2. the field
const k8 = N.kernel175(8), sum8 = k8.reduce((s, x, i) => s + (i ? 2 * x : x), 0);
ok("2 a kernel adds up to 1, is half as high at half its width, and is cut at three deviations", near(sum8, 1, 1e-12) && near(k8[4] / k8[0], 0.5, 1e-12) && k8.length === 1 + Math.ceil(3 * 8 / 2.3548200450309493) && k8.length === 12);
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, w = 13, h = 11, pic = () => ({ w, h, data: Float32Array.from({ length: w * h }, () => rnd()) }), clamp = (x, n) => Math.max(0, Math.min(n - 1, x));
const slowSpread = (d, W, H, k) => { const o = new Float64Array(W * H), n = k.length - 1; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0; for (let j = -n; j <= n; j++) for (let i = -n; i <= n; i++) s += k[Math.abs(i)] * k[Math.abs(j)] * d[clamp(y + j, H) * W + clamp(x + i, W)]; o[y * W + x] = s; } return o; };
const p0 = pic(), k3 = N.kernel175(3.3);
ok("2b the spread is the slow way's, the border carried on outwards, and a one-row frame spreads along its row", all(N.spread175(p0.data, w, h, k3), slowSpread(p0.data, w, h, k3), 1e-9) && all(N.spread175(p0.data, w * h, 1, k8), slowSpread(p0.data, w * h, 1, k8), 1e-9) && all(N.spread175(new Float32Array(20).fill(3), 5, 4, k8), new Array(20).fill(3), 1e-12));

// 3. the filters
const frames = [pic(), pic(), pic(), pic()], order = [0, 1, 1, 2, 3, 3, 0], eyes = N.inputs175({ w, h, filters: F, step: 0.01 }), got = order.map((i) => { const s = eyes.step(frames[i]); return s && Object.fromEntries(Object.entries(s).map(([k, v]) => [k, { off: v.off.slice(), on: v.on.slice() }])); });
const slowInput = (f) => { const field = frames.map((g) => { const d = Float64Array.from(g.data, (v) => 1 - 2 * v), a = slowSpread(d, w, h, N.kernel175(f.cen)), b = slowSpread(d, w, h, N.kernel175(f.wide)), q = f.sur * (f.wide / f.cen) ** 2; return a.map((x, i) => x - q * b[i]); }); let hi = new Float64Array(w * h), lo = f.hp === null ? field[0].slice() : new Float64Array(w * h); const out = []; for (let t = 1; t < order.length; t++) { const x = field[order[t]], was = field[order[t - 1]]; hi = hi.map((v, i) => (f.hp / (f.hp + 0.01)) * (v + x[i] - was[i])); const u = f.hp === null ? x : hi; lo = lo.map((v, i) => v + (0.01 / (f.lp + 0.01)) * (u[i] - v)); out.push(lo); } return out; };
ok("3 each input is its field through its own filter from a settled first frame, split by sign", got[0] === null && ["Tm1", "Tm2", "Tm9"].every((name) => slowInput(F[name]).every((lo, t) => all(got[t + 1][name].off, lo.map((v) => Math.max(0, v)), 1e-9) && all(got[t + 1][name].on, lo.map((v) => Math.max(0, -v)), 1e-9))) && got[6].Tm9.off.some((v) => v > 0) && got[6].Tm9.on.some((v) => v > 0));
ok("3b a frame of another size or a missing filter is refused", refuses(() => eyes.step({ w: 5, h, data: p0.data }), /the frame is 5 x 11/) && refuses(() => eyes.step({ w, h: 5, data: p0.data }), /the frame is 13 x 5/) && refuses(() => N.inputs175({ w, filters: { Tm1: F.Tm1 } }), /no filter for Tm2/));

// 4. the detectors
const sig = got[6], at = (m, x, y) => m[y * w + x], byHand = (name, axis) => { const o = new Float64Array(w * h), dx = axis ? 0 : 5, dy = axis ? 5 : 0; for (const s of ["off", "on"]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const A = sig[name === "TM9" ? "Tm9" : "Tm1"][s], B = sig.Tm2[s], C = sig.Tm9[s];
    if (name === "THREE") { if (x - dx < 0 || y - dy < 0 || x + dx >= w || y + dy >= h) continue; o[y * w + x] += (at(A, x - dx, y - dy) * at(B, x, y)) / (at(C, x + dx, y + dy) + 0.1) - (at(A, x + dx, y + dy) * at(B, x, y)) / (at(C, x - dx, y - dy) + 0.1); }
    else { if (x + dx >= w || y + dy >= h) continue; o[(y + (axis ? 2 : 0)) * w + x + (axis ? 0 : 2)] += at(A, x, y) * at(B, x + dx, y + dy) - at(A, x + dx, y + dy) * at(B, x, y); } } return o; };
for (const [i, name] of r.layers.entries()) { const m = N.detect175(name, sig, w, h, 0.1); ok(`4${"abc"[i]} ${name} is its formula, both ways, both axes, OFF and ON`, all(m.dh, byHand(name, 0), 1e-12) && all(m.dv, byHand(name, 1), 1e-12) && m.dh.some((v) => v !== 0) && m.dv.some((v) => v !== 0) && m.q.every((v) => v === 0)); }
const lay = N.layer175("THREE", { w, h, filters: F, c: 0.2 }), eyes2 = N.inputs175({ w, h, filters: F });
ok("4d a layer is the inputs and a detector; no other name, and THREE only with its constant", lay.step(frames[0]).maps === null && eyes2.step(frames[0]) === null && same(lay.step(frames[1]).maps.dh, N.detect175("THREE", eyes2.step(frames[1]), w, h, 0.2).dh) && refuses(() => N.detect175("TM4", sig, w, h), /the detectors are/) && refuses(() => N.layer175("TM4", { w, filters: F }), /the detectors are/) && refuses(() => N.detect175("THREE", sig, w, h), /needs its constant/));

// 5. the edge test
const shown = [], fake = (give) => { shown.length = 0; return { step(f) { shown.push(f); return { maps: shown.length < 2 ? null : { dh: give(f, shown.length - 2) } }; } }; }, only = (f, v) => { const d = new Float64Array(f.w * f.h); d[Math.floor(f.h / 2) * f.w + Math.floor(f.w / 2)] = v; return d; };
const top = N.edge175(fake((f, k) => only(f, k >= 10 && k < 50 ? 2 : -5)), 10, { w: 9, h: 3, step: 0.01 }), want = (() => { let c = 0; for (let k = 0; k < 40; k++) c = c * Math.exp(-0.01 / 0.35) + 0.02; return c; })();
ok("5 the edge darkens the frame from the left at its speed until a second after it has left; the answer is the leaky peak of the middle's positive part", near(top, want, 1e-12) && shown.length === 1 + 190 && shown[0].data.every((v) => v === 0.5) && [25, 47].every((k) => [0, 1, 2].every((y) => all(shown[k].data.slice(y * 9, y * 9 + 9), Array.from({ length: 9 }, (_, i) => 0.5 * (1 - Math.max(0, Math.min(1, 0.1 * k - i)))), 1e-6))) && shown[190].data.every((v) => v === 0), top.toFixed(4));
ok("5b the misses are of per cents of each one's own largest; the constant is the least miss's, the first of a tie", all(N.pct175([1, 4, 2]), [25, 100, 50]) && refuses(() => N.pct175([0, 0]), /no answer/) && near(N.missEdges175([2, 4], [30, 40]), 25 / Math.SQRT2) && near(N.missEdges175(t5.control.map((x) => 7 * x), t5.control), 0) && (() => { const q = N.choose175([[4, 1], [4, 3], [4, 3], [4, 2], [4, 4]], [40, 30]); return q.c === 0.03 && near(q.misses[0], 50 / Math.SQRT2); })() && refuses(() => N.choose175([[1, 1]], [1, 1]), /one list a constant/));

// 6. the grating
const g2 = N.grating175(fake((f) => Float64Array.from(f.data, (v, i) => (i % 96 < 36 || i % 96 >= 60 || i < 96 ? 1000 : v - 0.25))), 2, { w: 96, h: 2, step: 0.01 }), wave = (x, k) => { const u = x / 24 - 2 * k * 0.01; return u - Math.floor(u) < 0.5 ? 1 : 0; };
const nWave = shown.length, okWave = [0, 13, 250].every((k) => [0, 5, 40, 95].every((x) => shown[k].data[x] === wave(x, k) && shown[k].data[96 + x] === wave(x, k))); N.grating175(fake((f) => new Float64Array(f.data.length)), 0.25, { w: 96, h: 1, step: 0.01 }); const nSlow = shown.length;
ok("6 the grating is a full-contrast square wave of 24 degrees drifting right; the mean positive part over the middle period and whole cycles", near(g2, 0.375, 1e-9) && nWave === 1 + 200 + 100 && okWave && nSlow === 1 + 200 + 400 && refuses(() => N.grating175(null, 1, { w: 71 }), /three periods/) && N.grating175(N.layer175("TM9", { w: 96, h: 1, filters: F }), 2, { w: 96, h: 1, step: 0.01 }) > 0, g2.toFixed(4));

// 7. the shared walk
const w91 = 90, cells = [O.compile151(P.cellOptionsWith({}), 0, 0, 90), O.compile151(P.cellOptionsWith({ tangentialWeight: 2 }), 0, 0, 90)], s91 = { ...O.stimulus151("grow", { W: w91, holdS: 0.005, afterS: 0.002 }), n: 14, last: 12 }, flat = cells.map((c) => V.weighted161(c, V.flat161(c))), walk = N.course175(s91, flat, { W: w91, filters: F, c: 0.1 });
const eq = (a, b) => a.n === b.n && a.last === b.last && a.hold === b.hold && same(a.has, b.has) && a.s.length === b.s.length && a.s.every((x, i) => same(x, b.s[i])), asked = [], timed = { n: 12, last: 9, hold: [1, 3], theta: (k) => 10 + Math.floor(k / 3) }, frameOf = (k) => { asked.push(k); return P.discFrame(timed.theta(k), w91); }, timedWalk = N.course175(timed, flat, { W: w91, filters: F, c: 0.1, frameOf });
ok("7 the shared walk is Part 161's under each detector, bit for bit, and draws a timed frame once a size", r.layers.every((k) => eq(walk[k], V.course161(s91, flat, { W: w91, model: N.layer175(k, { w: w91, filters: F, c: 0.1 }) }))) && walk.TM1.s[0].some((x) => x !== 0) && !same(walk.TM1.s[0], walk.TM9.s[0]) && same(asked, [0, 3, 6, 9]) && eq(timedWalk.THREE, V.course161(timed, flat, { W: w91, model: N.layer175("THREE", { w: w91, filters: F, c: 0.1 }), frameOf: (k) => P.discFrame(timed.theta(k), w91) })));

// 8. words
const gr = (i) => r.hz.map((_, k) => (k === i ? 9 : k / 100)), al = (edges, i) => N.alone175({ edges, gratings: gr(i) }, t5.control);
ok("8 the words alone, at their bars", al(t5.control, 3).edges === "AS MEASURED" && al(t5.control.map((x, i) => (i > 1 ? x + 0.11 : x)), 3).edges === "AS MEASURED" && al(t5.control.map((x, i) => (i > 1 ? x + 0.12 : x)), 3).edges === "NOT AS MEASURED" && [[1, "NOT AS MEASURED"], [2, "AS MEASURED"], [4, "AS MEASURED"], [5, "NOT AS MEASURED"]].every(([i, q]) => al(t5.control, i).gratings === q) && al(t5.control, 5).hz === 2);
const row = (arm, expo, a, b, more = {}) => ({ arm, expo, tau: 1.2, ...more, growths: a, speeds: b, joint: S.joint173(a, b) }), fly = X.fly171(read("klapoetke2017FigED3.json")), traces = D.fly155(read("klapoetke2017FigED4g.json")).traces;
const arm = (q, o = {}) => ({ row: q, alone: { growths: q, speeds: q }, misses: [5, 5, 5], traces, curves: fly.curves, peaks: [80, 70, 40], fast: 10, whole: [7, 7, 7], silent: Object.fromEntries(O.SILENT151.map((s) => [s, 0.1])), silence: "KEPT", timing: { times: [-0.001, -0.02, -0.06, -0.16], word: "KEPT" }, ...o });
const drives = { 2.5: 1, 5: 2, 10: 4, 50: 4, 100: 4, 200: 2 }, run = { counted: 2, checked: "x", rows: [1], c: 0.1, cMisses: [5, 4, 3, 4, 5], alone: Object.fromEntries([...r.old, ...r.layers].map((k, i) => [k, { edges: i === 3 ? t5.control : [1, 1, 1, 1, 1, 1, 1], gratings: gr(i + 1), drives }])), beside: { "TM1 cdm": { edges: t5.cdm, gratings: gr(6) } }, arms: { "TM1 PLAIN": arm(row("TM1 PLAIN", 0.25, 9, 9)), "TM9 BEND": arm(row("TM9 BEND", 1, 5, 7, { K: 31.62 })) } }, v = N.verdict175(run, t5.control), lines = N.report175(JSON.parse(JSON.stringify(run)), t5, fly);
ok("8b the verdict is in the registration's words", /^INPUTS: EDGES SHARP \d+\.\d\d NOT AS, EYE \d+\.\d\d NOT AS, TM1 \d+\.\d\d NOT AS, TM9 0\.00 AS, THREE \d+\.\d\d \(c 0\.1\) NOT AS MEASURED; GRATINGS SHARP 0\.25 Hz NOT AS, EYE 0\.5 Hz AS, TM1 1 Hz AS, TM9 1\.5 Hz AS, THREE 2 Hz NOT AS MEASURED; TM1 PLAIN p 0\.25, decay 1\.2 s: 9\.00, 9\.00; TM9 BEND p 1, decay 1\.2 s, K 31\.6: 5\.00, 7\.00; BEST TM9 BEND \(GROWTHS FITS, SPEEDS FIT, FAST PEAKS FORETOLD, WHOLE FORETOLD, SILENCE KEPT, TIMING KEPT\) STANDS, BETTER than Part 174's 8\.69 \(6\.08\)$/.test(v), v.slice(0, 90));
const worse = N.verdict175({ ...run, arms: { "TM1 PLAIN": arm(row("TM1 PLAIN", 0.25, 9, 9), { silence: "LOST" }) } }, t5.control);
ok("8c an edge, a failure and no gain are said; the report gives every detector, arm and the verdict", /BEST TM1 PLAIN \(AT THE EDGE: exponent\) \(.*SILENCE LOST.*\) DOES NOT STAND, NOT BETTER than Part 174's 8\.69 \(9\.00\)$/.test(worse) && lines.length === 2 + 5 + 1 + 1 + 3 + 2 * 6 + 1 && /^T5 on edges at 3, .*: 100, 92, 77, 46, 16, 8, 4; with CDM 79, 95, 100/.test(lines[1]) && /slopes 1\.00, 1\.00, 0\.00, 0\.00, -1\.00$/.test(lines[2]) && /^beside, TM1 cdm: .*against CDM's 0\.00\); best grating 3 Hz$/.test(lines[8]) && /0\.1: 3\.00/.test(lines[7]) && lines[lines.length - 1] === `VERDICT: ${v}`, String(lines.length));

// 9. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2InputsRun.json", import.meta.url))) {
    const x = read("lplc2InputsRun.json"), q = S.SPEEDS173, names = r.layers.flatMap((l) => q.stages.map((g) => S.arm173(l, g))), n = q.expos.length * q.taus.length;
    ok("9 the committed run: every setting once, each arm the best of its rows, its misses its own curves' and traces', THREE's constant the least miss's", x.rows.length === 3 * n * 29 && new Set(x.rows.map((z) => [z.arm, z.expo, z.tau, z.K, z.u].join())).size === x.rows.length && same(Object.keys(x.arms), names) && x.c === r.cs[x.cMisses.indexOf(Math.min(...x.cMisses))] && near(N.missEdges175(x.alone.THREE.edges, t5.control), Math.min(...x.cMisses)) && names.every((k) => { const a = x.arms[k], b = S.best173(x.rows, k); return JSON.stringify(b.joint) === JSON.stringify(a.row) && a.misses[0] === a.row.growths && D.miss155(a.traces, traces).miss === a.row.growths && near(S.missSpeeds173(a.curves, fly.curves), a.row.speeds) && S.fast173(a.peaks, fly) === a.fast; }));
} else console.log("  note  brain/lplc2InputsRun.json is not written yet, so its row is not run");

const named = ["INPUTS175", "kernel175", "spread175", "inputs175", "detect175", "layer175", "edge175", "pct175", "missEdges175", "choose175", "grating175", "course175", "alone175", "verdict175", "report175", "t5of175"];
ok("10 every export of brain/lplc2Inputs.mjs is named here", same(Object.keys(N).sort(), named.slice().sort()), `${named.length} exports`);

console.log(fails ? `lplc2Inputs-selfcheck: ${fails} FAILED` : "lplc2Inputs-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
