// WebGLEngine/brain/lplc2Beside-selfcheck.mjs -- the gate of brain/lplc2Beside.mjs (Part 183: detectors beside LPLC2's own size and speed curves).
//
// It holds: the registered detectors, thinning and bars; each state's filters; the walk of all detectors at once against Part 175's layers walked one at a time, on the frames read and no others; a thin course's numbers against
// the whole one's; the score, the words, the ends, the best and its second target; the verdict and the report; the committed run; every export.
//
// SABOTAGED in scratch worktrees (2026-12-31): 39 breaks of the library, 38 red by name on the first draft, the UNBROKEN controls green.
//   settings and filters (9) -> 1 to 1c; the walk (7) -> 2, 2b; thin readings and the comparison (6) -> 3, 3b; the score, words, ends, the best (13) -> 4 to 4d; the text (4) -> 4e, 4f.
//   GOT THROUGH: a guard against a speed with no g, which changed nothing (a number over null is infinite, and fails the factor anyway). The guard is gone; row 4c still asks for what it did.
//   Part 185 taught the walk timed stimuli and the wait's frames (row 2c): 4 more breaks beside its own, logged in brain/lplc2Candidates-selfcheck.mjs.
"use strict";
import fs from "node:fs";
import * as E from "./lplc2Beside.mjs";
import * as N from "./lplc2Inputs.mjs";
import * as O from "./lplc2Onset.mjs";
import * as P from "./lplc2Population.mjs";
import * as V from "./lplc2Weight.mjs";
import * as Y from "./lplc2Both.mjs";

let fails = 0;
const ok = (name, good, detail = "") => { if (!good) fails++; console.log(`  ${good ? "PASS" : "FAIL"}  ${name}${detail ? "  -- " + detail : ""}`); };
const same = (a, b) => a.length === b.length && Array.from(a).every((x, i) => x === b[i]), near = (a, b, e = 1e-9) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b)), all = (a, b, e) => a.length === b.length && a.every((x, i) => near(x, b[i], e)), read = (f) => JSON.parse(fs.readFileSync(new URL(`./${f}`, import.meta.url), "utf8"));
const r = E.BESIDE183, SP = Y.BOTH181.speeds, W = P.POP.window, table = N.t5of175(read("arenz2017T5.json")).filters, F = E.filters183(table);

ok("1 the detectors are Part 183's", r.detectors.length === 25 && r.detectors.map((d) => d.name).slice(0, 6).join() === "TM1 CONTROL,TM1 CDM,TM1 RAW,TM9 CONTROL,TM9 CDM,THREE CONTROL 0.0001" && new Set(r.detectors.map((d) => d.name)).size === 25 && r.detectors.every((d) => d.name === [d.det, d.state, ...(d.det === "THREE" ? [d.c] : [])].join(" ")) && ["CONTROL", "CDM", "MIXED", "RAW"].every((s) => r.detectors.filter((d) => d.det === "THREE" && d.state === s).map((d) => d.c).join() === "0.0001,0.001,0.01,0.1,1"));
ok("1b the thinning and the bars", SP.map((v) => r.every[v]).join() === "20,10,5,1,1,1" && r.beat === 1.65 && r.by === 0.1 && r.ends.join() === "2.5,100,200" && r.end === 1.5 && r.sameF === 1 && r.sameG === 0.02 && JSON.stringify(r.old) === '{"THREE MIXED 0.0001":"THREE MIXED","THREE RAW 0.001":"THREE RAW"}');
ok("1c the nine filters by cell and state; MIXED is the corrected Tm1 and Tm2 and the raw Tm9", Object.keys(F).length === 9 && F["Tm1 CONTROL"] === table.control.Tm1 && F["Tm2 CDM"] === table.cdm.Tm2 && F["Tm9 RAW"] === table.raw.Tm9 && ["Tm1", "Tm2", "Tm9"].map((c) => E.input183(c, "MIXED")).join() === "Tm1 CONTROL,Tm2 CONTROL,Tm9 RAW" && E.input183("Tm9", "CDM") === "Tm9 CDM");

// 2. the walk
const cell = (o, R) => O.compile151(P.cellOptionsWith({ offset: o, radius: R }), 0, 0, W), cells = [cell(20, 15), cell(17, 16)], flat = cells.map((c) => V.weighted161(c, V.flat161(c))), stim = { ...O.stimulus151("grow", { holdS: 0.005, afterS: 0.002 }), n: 16, last: 14 }, pick = ["TM1 RAW", "TM9 CDM", "THREE CONTROL 0.01", "THREE MIXED 0.0001"].map((k) => r.detectors.find((d) => d.name === k));
const walk = E.course183(stim, cells, { filters: F, every: 3, detectors: pick }), from = stim.hold[1] - 1, readAt = Array.from({ length: 16 }, (_, k) => k).filter((k) => k > from && (k - from) % 3 === 0), filt = (d) => Object.fromEntries(["Tm1", "Tm2", "Tm9"].map((c) => [c, F[E.input183(c, d.state)]])), whole = pick.map((d) => V.course161(stim, flat, { W, model: N.layer175(d.det, { w: W, filters: filt(d), c: d.c }) }));
ok("2 all at once is Part 175's layers one at a time, bit for bit, on the frames read and on no others", Object.keys(walk).join() === pick.map((d) => d.name).join() && readAt.length === 3 && pick.every((d, i) => { const c = walk[d.name]; return c.n === 16 && c.hold === stim.hold && c.last === stim.last && Array.from(c.has).every((h, k) => h === (readAt.includes(k) ? 1 : 0)) && c.s.every((s, j) => readAt.every((k) => s[k] === whole[i].s[j][k]) && s.some((x) => x !== 0)); }) && new Set(pick.map((d) => walk[d.name].s[0][readAt[2]])).size === 4);
const every1 = E.course183(stim, cells, { filters: F, every: 1, detectors: pick }), asked = [], timed = { n: 12, last: 9, hold: [1, 3], theta: (k) => 10 + Math.floor(k / 3) }, frameOf = (k) => P.discFrame(timed.theta(k), W), tw = E.course183(timed, cells, { filters: F, every: 1, detectors: pick, frameOf: (k) => { asked.push(k); return frameOf(k); } }), eq = (a, b) => same(a.has, b.has) && a.s.every((s, j) => same(s, b.s[j]));
ok("2c read at every frame it is the whole walk, the disc's wait included; a timed stimulus is drawn once a size", pick.every((d, i) => eq(every1[d.name], whole[i]) && eq(tw[d.name], V.course161(timed, flat, { W, model: N.layer175(d.det, { w: W, filters: filt(d), c: d.c }), frameOf }))) && same(asked, [0, 3, 6, 9]));
ok("2e a whole course thinned is the thin walk's, on its frames; at 1 it is itself", pick.every((d) => { const t = E.thin183(every1[d.name], 3), w = walk[d.name]; return same(t.has, w.has) && t.n === w.n && t.s.every((s, j) => s.every((x, k) => !w.has[k] || x === w.s[j][k])) && same(E.thin183(every1[d.name], 1).has, every1[d.name].has); }));
const loom = { n: 12, last: 9, theta: timed.theta }, lw = E.course183(loom, cells, { filters: F, every: 1, detectors: pick.slice(0, 1), frameOf });
ok("2d a loom, which has no wait, is walked whole", eq(lw[pick[0].name], tw[pick[0].name]) && lw[pick[0].name].hold === undefined);
ok("2b left alone it walks the registered twenty-five", Object.keys(E.course183({ ...stim, n: 7, last: 6 }, [cells[0]], { filters: F, every: 1 })).join() === r.detectors.map((d) => d.name).join());

// 3. thin readings
const step = P.POP.step, made = (v, every) => { const hold = 10, move = Math.round(85 / (2 * v) / step), n = 1 + hold + move + 500, has = new Uint8Array(n), s = [1, 3].map((a) => Float64Array.from({ length: n }, (_, k) => { const j = k - hold, d = 5 + 2 * v * j * step; return j <= 0 ? 900 : a * (j > move ? 0.2 : 1 + a * Math.sin(d / 14) ** 2 + d / 90) * v ** 0.3; })); for (let k = 0; k < n; k++) has[k] = every === 1 || (k > hold && (k - hold) % every === 0) ? 1 : 0; return { n, has, hold: [1, 1 + hold], last: hold + move, s }; };
const byV = (thin) => Object.fromEntries(SP.map((v) => { const e = thin ? r.every[v] : 1; return [v, E.parts183(made(v, e), v, e, [0.5, 2])]; })), a = E.owns183(byV(true), [0.5, 2]), b = E.owns183(byV(false), [0.5, 2]), s0 = E.same183(a, b);
ok("3 read thinly a course gives the whole one's f and g, and they are Part 181's own", a.map((o) => o.expo).join() === "0.5,2" && s0.same && s0.f < 0.3 && s0.g < 0.003 && [0.5, 2].every((e, i) => { const q = Y.own181(Object.fromEntries(SP.map((v) => [v, made(v, 1)])), e); return all(q.f, b[i].f, 1e-12) && SP.every((v) => near(q.g[v], b[i].g[v], 1e-12)); }), `${s0.f.toFixed(3)} points, ${(100 * s0.g).toFixed(3)} %`);
const bump = (o, w, by) => o.map((x, i) => (i ? { ...x, f: x.f.map((q, j) => (w === "f" && j === 4 ? q + by : q)), g: { ...x.g, ...(w === "g" ? { 100: x.g[100] * (1 + by) } : {}) } } : x));
ok("3b the same within 1 point and 2 %, at the worst power, size and speed", E.same183(bump(b, "f", 0.99), b).same && !E.same183(bump(b, "f", -1.01), b).same && E.same183(bump(b, "g", 0.0199), b).same && !E.same183(bump(b, "g", -0.0201), b).same && near(E.same183(bump(b, "f", -3), b).f, 3) && near(E.same183(bump(b, "g", 0.5), b).g, 0.5) && !E.same183(b.slice(0, 1), b).same);

// 4. the score and the words
const q = (size, speed) => ({ size, speed }); ok("4 the score is 1 exactly at both bars, and the larger of the two", near(E.score183(q(10, 1)), 1) && near(E.score183(q(0, 1.5)), 1) && near(E.score183(q(20, 1.6)), 2) && near(E.score183(q(5, 2.25)), 2) && [[10, 1.5, "BOTH RIGHT"], [10, 1.51, "SIZE ONLY"], [10.1, 1.5, "SPEED ONLY"], [10.1, 1.51, "NEITHER"]].every(([s, v, w]) => E.word183(q(s, v)) === w));
const f = Array.from({ length: 17 }, (_, i) => 100 * Math.exp(-(((i - 4) / 4) ** 2))), g = { 2.5: 0.5, 5: 0.6, 10: 1, 50: 2, 100: 4, 200: 4 }, T1 = { f, g }, own = (expo, off, more = {}) => ({ expo, f: f.map((x, i) => (i === 9 ? x + off : x)), g: { ...g, ...more }, apart: 2 }), rms = (off) => off / Math.sqrt(17);
const good = [own(0.5, 90), own(1, 30, { 200: 5 }), own(2, 0, { 200: 40 })], g1 = E.read183(good, T1); ok("4b a detector is read at its power of least score", g1.expo === 1 && near(g1.size, rms(30)) && near(g1.speed, 1.25) && near(g1.score, rms(30) / 10) && g1.own === good[1] && E.read183(good.slice(2), T1).expo === 2);
ok("4c the ends: within a factor of 1.5 of the fly's either way, never at a speed no output gives", E.ends183({ own: own(1, 0, { 2.5: 0.5 / 1.49, 100: 4 * 1.49 }) }, T1).join() === "2.5,100,200" && E.ends183({ own: own(1, 0, { 2.5: 0.5 / 1.51, 100: 4 * 1.51 }) }, T1).join() === "200" && E.ends183({ own: own(1, 0) }, { f, g: { ...g, 200: null } }).join() === "2.5,100");
const T2 = { f: f.map((x, i) => (i === 9 ? x + 60 : x)), g }, owns = { EYE: [own(1, 90, { 200: 40 })], "TM1 CDM": [own(1, 60, { 200: 9 })], "THREE CDM 0.01": good, "THREE CDM 1": [own(1, 40, { 2.5: 0.8 })] }, B = E.best183(owns, [T1, T2]);
ok("4d the best, its word under both targets, and whether it is better by enough and at the edge", B.at === "THREE CDM 0.01" && B.word === "BOTH RIGHT" && near(B.other.size, rms(30)) && near(B.other.speed, 1) && B.other.expo === 0.5 && B.settled === "SETTLED" && B.better === "BETTER" && !B.edge && B.ends.join() === "2.5,100,200" && E.best183({ "THREE CDM 1": owns["THREE CDM 1"] }, [T1, T2]).edge && E.best183({ "THREE CDM 0.0001": owns["THREE CDM 1"] }, [T1, T1]).edge && !E.best183({ EYE: owns.EYE }, [T1, T2]).edge
    && E.best183({ EYE: [own(1, 0)] }, [T1, T2]).settled === "NOT SETTLED" && [[1.549, "BETTER"], [1.551, "NOT BETTER"]].every(([s, w]) => E.best183({ EYE: [own(1, 0, { 200: 4 * 1.5 ** s })] }, [T1, T2]).better === w));
const run = { counted: 2, checked: "x", own: owns }, v = E.verdict183(run, [T1, T2]), lines = E.report183(JSON.parse(JSON.stringify(run)), [T1, T2]);
ok("4e the verdict is in the registration's words, each state of THREE at its best constant", /^BESIDE: EYE \d+\.\d\d \(21\.83, 10\.00\) at p 1; TM1 CDM .* at p 1; THREE CDM 0\.01 0\.73 \(7\.28, 1\.25\) at p 1; BEST THREE CDM 0\.01 at p 1 0\.73 BOTH RIGHT SETTLED, ENDS 2\.5, 100, 200, BETTER than 1\.65$/.test(v) && /BEST THREE CDM 1 at p 1 \d\.\d\d (SIZE|SPEED) ONLY .*\(AT THE EDGE\), ENDS 100, 200/.test(E.verdict183({ ...run, own: { "THREE CDM 1": owns["THREE CDM 1"] } }, [T1, T2])) && /ENDS none, NOT BETTER/.test(E.verdict183({ ...run, own: { EYE: [own(1, 0, { 2.5: 5, 100: 40, 200: 40 })] } }, [T1, T2])), v);
ok("4f the report: the target, every detector from the best on, the verdict", lines.length === 2 + 4 + 1 && lines[0] === "PART 183: 4 detectors, 2 cells; x" && /g at 2\.5, 5, 10, 50, 100, 200: 0\.5, 0\.6, 1, 2, 4, 4$/.test(lines[1]) && lines[2].startsWith("THREE CDM 0.01: 0.73 (7.28, 1.25) at p 1 BOTH RIGHT; f ") && /g over the fly's 1\.00, 1\.00, 1\.00, 1\.00, 1\.00, 1\.25; apart 2\.0; beside the other target 0\.73 \(7\.28, 1\.00\) at p 0\.5$/.test(lines[2]) && lines[5].startsWith("EYE") && lines[6] === `VERDICT: ${v}`, String(lines.length));

// 5. the committed run, once there is one
if (fs.existsSync(new URL("./lplc2BesideRun.json", import.meta.url))) {
    const x = read("lplc2BesideRun.json"), was = read("lplc2BothRun.json").own; ok("5 the committed run: every detector at every power, the two known ones Part 182's", x.counted === 83 && Object.keys(x.own).join() === ["EYE", ...r.detectors.map((d) => d.name)].join() && Object.values(x.own).every((o) => o.map((z) => z.expo).join() === Y.BOTH181.expos.join() && o.every((z) => near(z.g[10], 1) && near(Math.max(...z.f), 100))) && Object.entries(r.old).every(([k, o]) => E.same183(x.own[k], was[o]).same));
} else console.log("  note  brain/lplc2BesideRun.json is not written yet, so its row is not run");

const named = ["BESIDE183", "input183", "filters183", "course183", "thin183", "parts183", "owns183", "same183", "score183", "read183", "word183", "ends183", "best183", "verdict183", "report183"];
ok("6 every export of brain/lplc2Beside.mjs is named here", Object.keys(E).sort().join() === named.slice().sort().join(), `${named.length} exports`);

console.log(fails ? `lplc2Beside-selfcheck: ${fails} FAILED` : "lplc2Beside-selfcheck: all checks pass");
process.exit(fails ? 1 : 0);
