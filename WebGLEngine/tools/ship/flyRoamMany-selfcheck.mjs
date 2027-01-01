#!/usr/bin/env node
// WebGLEngine/tools/ship/flyRoamMany-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time). Gate for brain/flyMany.mjs, for --round 24 of tools/ship/flyRoamRun.mjs and for its record. Registered: brain/FLY_RAIN_WORLD_WIP.md section 24.
//
// MORE THAN ONE CELL, HELD: the flights against the note, the comers and the rings against section 1's own, the five ways of reading against models run by themselves, each forecast at its bound and one past it, and the record scored and drawn again.
//   1 THE FLIGHTS   2 THE PICTURES   3 THE READING   4 THE FORECASTS   5 THE RECORD
// SABOTAGE LOG at the foot.
"use strict";
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as C from "../../brain/flyMany.mjs";
import * as Y from "../../brain/flyRain.mjs";
import * as T from "../../brain/flyStorm.mjs";
import * as B from "../../brain/flyEyeToFrame.mjs";
import * as M from "../../brain/flyEmdLplc2Gf.mjs";
import * as V from "../../brain/flyEngineView.mjs";
import * as R from "../../world/rainGarden.mjs";
import { LASTS, createLastsModel } from "../../brain/flyLasts.mjs";
import { spikeFrames } from "../../brain/flySway.mjs";
import { loadUnits } from "./flyEyeLattice.mjs";
const ENG = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", ".."), note = fs.readFileSync(path.join(ENG, "brain", "FLY_RAIN_WORLD_WIP.md"), "utf8"), n0 = note.indexOf("\n## 24. "), n1 = note.indexOf("\n## 25. "), note24 = note.slice(n0, n1 < 0 ? undefined : n1), t0 = performance.now();
let passes = 0, fails = 0; const ok = (label, cond, detail) => { if (cond) passes++; else fails++; console.log(`  ${cond ? "PASS" : "FAIL"}  ${label}${detail ? "   " + detail : ""}`); }, q = C.MANY_RUNS, jobs = C.manyJobs(), same = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]), sec = (s) => console.log(`\n${s}   [${((performance.now() - t0) / 1000).toFixed(1)} s]`);
process.on("uncaughtException", (e) => { console.log(`  FAIL  the gate threw   ${String((e && e.stack) || e).split("\n").slice(0, 3).join(" | ").slice(0, 400)}`); process.exit(1); });

sec("1 THE FLIGHTS");
const count = (f) => jobs.filter(f).length, sets = [...new Set(jobs.map((j) => j.set))];
ok("they are the note's: 155, ten rains or storms to each kind and one dry flight for each predator", jobs.length === 155 && note24.includes("seeds 1401 to 1410 (rain) and 1411 to 1420 (storm)") && note24.includes("adds up to **155** flights") && sets.map((s) => count((j) => j.set === s)).join() === "10,10,10,10,10,30,5,50,10,10", sets.map((s) => `${s} ${count((j) => j.set === s)}`).join(", "));
ok("the seeds are the registered ones and the rain is 50 mm/h but in RECEDE LIGHT and the dry flights", jobs.every((j) => (j.set === "DRY" ? j.seed === 0 && j.R === 0 : (j.storm ? j.seed >= 1411 && j.seed <= 1420 : j.seed >= 1401 && j.seed <= 1410) && j.R === (j.set === "RECEDE LIGHT" ? 10 : 50))) && new Set(jobs.map((j) => JSON.stringify(j))).size === 155);
ok("every flight's kind is its set's, and a predator comes in LOOM, DRY and DUSK LOOM and in no other", jobs.every((j) => j.kind === ({ PASS: "pass", RECEDE: "recede", "RECEDE LIGHT": "recede", VANISH: "vanish", LOOM: "loom", DRY: "loom", "DUSK LOOM": "loom" }[j.set] || "alone")) && jobs.every((j) => !!j.storm === j.set.startsWith("DUSK")) && jobs.every((j) => !!j.way === (j.set === "RINGS")));
ok("the five predators are the note's", q.balls.map((b) => b.join(" ")).join() === "usual 1.5 30,small 0.75 30,fast 1.5 60,slow 1.5 15,slower 3 15" && note24.includes("usual (1.5 cm in radius, 30 cm/s), small (0.75, 30), fast (1.5, 60), slow (1.5, 15), slower and larger (3, 15)"));

sec("2 THE PICTURES");
const usual = Y.flightRows("loom"), mine = C.comingRows(1.5, 30);
ok("the usual comer's places are section 1's own, frame by frame", mine.length === usual.length && mine.every((r, k) => ["az", "el", "dist", "theta"].every((x) => Math.abs(r[x] - usual[k][x]) < 1e-9)), `${mine.length} frames`);
ok("each of the others runs its half second of lead along its own path at its own speed, and is as wide as its size makes it", q.balls.every(([, r, speed]) => { const rows = C.comingRows(r, speed); return rows.length > Y.RAIN_RUNS.lead + 20 && rows.every((x, k) => (!k || Math.abs(rows[k - 1].dist - x.dist - speed * 0.01) < 1e-6 || k === rows.length - 1) && Math.abs(x.theta - B.ballAngleDeg(r, x.dist)) < 1e-9); }));
const life = R.GARDEN.ringLife, rain = R.makeRain(50, 7), set = R.stepRings(R.makeRings(), rain, 20 - life, 20), from = Float64Array.from(R.ringAges(set, 20)), as = (way, t = 20) => C.ringsLike(way, set, t), alive = []; for (let i = 0; i < from.length; i += 4) if (from[i + 2] >= 0 && from[i + 2] < life) alive.push(i);
ok("spreading rings are left as they are; shrinking ones have what is left of their life in place of their age; both keep every ring where it is", alive.length > 100 && same(as("spread"), from) && as("shrink").every((x, i) => (i % 4 === 2 && alive.includes(i - 2) ? Math.abs(x - (life - from[i])) < 1e-6 : x === from[i])), `${alive.length} rings`);
{
    const a = Float64Array.from(as("still")), b = Float64Array.from(as("still", 20.05)), both = alive.filter((i) => from[i + 2] + 0.05 < life), ages = alive.map((i) => a[i + 2] / life);
    ok("a still ring has the same age 50 ms later, while the rings themselves have got older", both.length > 50 && both.every((i) => a[i + 2] === b[i + 2]) && both.every((i) => Math.abs(R.ringAges(set, 20.05)[i + 2] - from[i + 2] - 0.05) < 1e-4));
    ok("still rings are of all ages, evenly: a moment's picture has as many young and old ones as before", Math.min(...ages) < 0.1 && Math.max(...ages) > 0.9 && ages.every((x) => x >= 0 && x < 1) && Math.abs(ages.reduce((s, x) => s + x, 0) / ages.length - 0.5) < 0.1 && a.every((x, i) => (i % 4 === 2 && alive.includes(i - 2) ? true : x === from[i])));
    let said = ""; try { as("round"); } catch (e) { said = e.message; } ok("a fourth way is refused by name", /round/.test(said), said);
}
const kit = Y.makeKit(loadUnits("R")), wet = { set: "LOOM", kind: "loom", R: 50, ball: "usual", seed: 21 }, few = { ...q, ringFrames: 12 };
const usualWet = C.manyValues(kit, wet), theirs = Y.flightValues(kit, { set: "LOOM", kind: "loom", R: 50, seed: 21 });
ok("the usual comer in rain gives every lens what section 1's flight gives it, in every frame", usualWet.values.length === theirs.values.length && usualWet.values.every((v, k) => same(v, theirs.values[k])));
const small = C.manyValues(kit, { ...wet, ball: "small", R: 0 }), dry = C.manyValues(kit, { ...wet, R: 0 });
ok("half as large a predator is drawn half as large, frame by frame", (() => { const rows = C.comingRows(0.75, 30), bd = Y.backdrop(kit.E, { water: null, rings: null, ball: null }, kit.P, Y.RAIN_RUNS.start); return small.values.length === rows.length && small.values.length < dry.values.length && [0, 60, 100, rows.length - 1].every((k) => same(small.values[k], Y.withBall(kit.E, bd, V.bodyAt(kit.P, rows[k].az, rows[k].el, rows[k].dist, 0.75)))); })());
const ringed = Object.fromEntries(q.rings.map((way) => [way, C.manyValues(kit, { set: "RINGS", kind: "alone", R: 50, seed: 21, way }, few).values])), bare = C.manyValues(kit, { set: "ALONE", kind: "alone", R: 50, seed: 21 }).values, wide = (a, b) => a.reduce((m, x, i) => Math.max(m, Math.abs(x - b[i])), 0);
ok("each way of ring has pictures of its own, and none is a flight without rings", new Set(Object.values(ringed).map((v) => v[5].join())).size === 3 && Object.values(ringed).every((v) => v.length === 12 && wide(v[5], bare[5]) > 1e-4));
ok("rain falls over the rings as over nobody: far up, where no ring is, the lenses see the same", (() => { const up = []; for (let i = 0; i < kit.E.n; i++) if (kit.E.eye?.dirs?.[3 * i + 2] > 0.6) up.push(i); const at = up.length ? up : [...Array(kit.E.n).keys()].filter((i) => ringed.spread[5][i] === bare[5][i]); return at.length > 100 && at.every((i) => ringed.spread[5][i] === bare[5][i] && ringed.still[5][i] === bare[5][i]); })());
ok("lightning is section 3's at dusk", (() => { const job = { set: "DUSK LOOM", kind: "loom", R: 50, storm: "dusk", seed: 21 }, a = C.manyValues(kit, job), b = T.stormValues(kit, { ...job, storm: T.STORMS.dusk }), c = Y.flightValues(kit, { kind: "loom", R: 50, seed: 21 }), lit = a.values.filter((v, i) => !same(v, c.values[i])).length; return lit > 5 && a.values.length === b.values.length && a.values.every((v, i) => same(v, b.values[i])); })());

sec("3 THE READING");
const scale = (B.FRAME.w * B.FRAME.h) / kit.units.length, spikes = (n) => spikeFrames(M.gfSimulate(n.map((x) => x * scale)).spikes), read = C.readMany(kit, usualWet.values), plain = (() => { const m = M.createModel({ w: B.FRAME.w, h: B.FRAME.h, units: kit.units }); return usualWet.values.map((v) => m.step(B.eyeFrame(kit.map, v)).nAct); })();
ok("the counts are the paper's own model's, and asking for one cell is that model's Giant Fiber", same(read.cells, plain) && read.at[1].join() === spikes(plain).join() && read.at[1].join() === spikeFrames(Y.readFlight(kit, theirs.values).spikes).join(), `${Math.max(...read.cells)} at most`);
ok("asked for so many, a frame with fewer counts as none and one with as many counts in full", [2, 4, 6].every((need) => read.at[need].join() === spikes(read.cells.map((n) => (n < need ? 0 : n))).join()) && read.at[6].length < read.at[1].length && read.at[4][0] > read.at[1][0], q.needs.map((n) => `${n}: ${read.at[n].join(" ")}`).join(" | "));
const calm = (values, from) => { const m = createLastsModel({ units: kit.units, rule: LASTS }); return spikes(values.map((v, k) => { const n = m.step(B.eyeFrame(kit.map, v)).nAct; return k < from ? 0 : n; })); }, late = usualWet.values.slice(-22), long = usualWet.values.slice(-30), edges = [26, 27, 28, 29, 30, 31, 32].map((n) => usualWet.values.slice(-n)).filter((v) => calm(v, 24).join() !== calm(v, 25).join() && calm(v, 26).join() !== calm(v, 25).join());
ok("the calm fly is the page's model with its pause: a predator there in the first 25 frames is counted only from the 26th on", read.at.calm.join() === calm(usualWet.values, 25).join() && read.at.calm.length > 0 && calm(late, 0).length > 0 && C.readMany(kit, late).at.calm.length === 0 && C.readMany(kit, long).at.calm.join() === calm(long, 25).join() && edges.length > 0 && edges.every((v) => C.readMany(kit, v).at.calm.join() === calm(v, 25).join()) && q.pause === 25, read.at.calm.join(" "));
const line = C.runMany(kit, wet), quiet = C.runMany(kit, { set: "RINGS", kind: "alone", R: 50, seed: 21, way: "still" }, few);
ok("a flight's line has its job, its frames, its most cells, its spikes and how wide the predator was at each; without one there is no width", line.set === "LOOM" && line.n === usual.length && line.most === Math.max(...read.cells) && C.RULES.every((r) => line.at[r].join() === read.at[r].join() && line.widths[r].every((w, i) => Math.abs(w - usual[Math.min(line.at[r][i], usual.length - 1)].theta) <= 0.051)) && C.RULES.every((r) => quiet.widths[r].length === 0) && C.RULES.join() === "1,2,4,6,calm", JSON.stringify(line.widths));

sec("4 THE FORECASTS");
const blank = () => jobs.map((j) => ({ ...j, n: 200, most: 0, at: Object.fromEntries(C.RULES.map((r) => [r, j.kind === "loom" ? [100] : []])), widths: Object.fromEntries(C.RULES.map((r) => [r, j.kind === "loom" ? [50] : []])) }));
/** Made-up answers in which every forecast holds, each at its bound. fals(rows, set, rule, n): the first n of a set are false by a rule. */
const fals = (rows, set, rule, n, f = () => true) => rows.filter((r) => r.set === set && f(r)).forEach((r, i) => { r.at[rule] = i < n ? [70] : []; }), slow = (rows, set, rule, n, w = 80, f = () => true) => rows.filter((r) => r.set === set && f(r)).forEach((r, i) => { r.widths[rule] = i < n ? [w] : [50]; }), way = (w) => (r) => r.way === w, quick = (r) => r.ball === "small" || r.ball === "fast";
const holds = () => { const r = blank(); fals(r, "RECEDE", "1", 8); fals(r, "RECEDE", "2", 1); fals(r, "VANISH", "2", 7); fals(r, "VANISH", "4", 1); fals(r, "RINGS", "1", 5, way("spread")); fals(r, "RINGS", "1", 1, way("still")); fals(r, "RINGS", "1", 3, way("shrink")); fals(r, "RINGS", "2", 2, way("spread")); fals(r, "DUSK", "1", 9); fals(r, "DUSK", "2", 2); fals(r, "DUSK", "4", 1); slow(r, "LOOM", "4", 18, 80, quick); slow(r, "LOOM", "1", 2); slow(r, "LOOM", "2", 2); slow(r, "LOOM", "calm", 2, 71); fals(r, "ALONE", "calm", 2); slow(r, "DUSK LOOM", "calm", 1); slow(r, "DUSK LOOM", "4", 2); r.filter((x) => x.set === "DRY").forEach((x) => { x.widths.calm = [56]; }); return r; };
const held = (r) => Object.entries(C.scoreMany(r)).map(([k, v]) => (v.held ? k : v.held === null ? k + "?" : k + "-")).join(" "), all = "M1 M2 M3 M4 M5 M6 M7 M8 M9 M10 M11";
ok("answers at every bound: all eleven hold", held(holds()) === all, held(holds()));
const past = { M1: [(r) => fals(r, "RECEDE", "1", 7), (r) => fals(r, "RECEDE", "2", 2)], M2: [(r) => fals(r, "VANISH", "2", 6), (r) => { fals(r, "VANISH", "4", 2); fals(r, "DUSK", "4", 0); }], M3: [(r) => fals(r, "PASS", "4", 1), (r) => fals(r, "RECEDE LIGHT", "4", 1)], M4: [(r) => slow(r, "LOOM", "4", 17, 80, quick)], M5: [(r) => slow(r, "LOOM", "1", 3), (r) => slow(r, "LOOM", "2", 3, 19)], M6: [(r) => fals(r, "RINGS", "calm", 1, way("still")), (r) => slow(r, "LOOM", "calm", 3)],
    M7: [(r) => fals(r, "RINGS", "1", 4, way("spread")), (r) => fals(r, "RINGS", "1", 2, way("still")), (r) => fals(r, "RINGS", "1", 4, way("shrink"))], M8: [(r) => fals(r, "RINGS", "2", 3, way("spread"))], M9: [(r) => fals(r, "DUSK", "1", 8), (r) => fals(r, "DUSK", "2", 1), (r) => { fals(r, "DUSK", "4", 2); fals(r, "VANISH", "4", 0); }], M10: [(r) => { slow(r, "DUSK LOOM", "calm", 2); slow(r, "DUSK LOOM", "4", 3); }, (r) => slow(r, "DUSK LOOM", "4", 1)], M11: [(r) => { r.find((x) => x.set === "DRY" && x.ball === "slow").widths.calm = [57]; }, (r) => { r.find((x) => x.set === "DRY" && x.ball === "fast").widths.calm = []; }] };
for (const [id, l] of Object.entries(past)) ok(`${id} one past its bound is missed, and no other with it`, l.every((f) => { const r = holds(); f(r); return held(r) === all.replace(new RegExp(id + "(?= |$)"), id + "-"); }), l.map((f) => { const r = holds(); f(r); return held(r); }).join(" / "));
ok("with one flight missing its forecasts are not read, and the others are", held(holds().filter((r, i) => i !== 0)) === all.replace("M3", "M3?").replace("M6", "M6?") && Object.values(C.scoreMany([])).every((x) => x.held === null), held(holds().filter((r, i) => i !== 0)));
ok("in time is 20 to 70 degrees wide, by any spike and not only the first; false is any spike where nobody comes; a dry flight is neither", [[19.9], [70.1], []].every((w) => !C.inTime({ kind: "loom", widths: { 1: w } }, "1")) && [[20], [70], [14, 55]].every((w) => C.inTime({ kind: "loom", widths: { 1: w } }, "1")) && !C.isFalse({ set: "DRY", kind: "loom", at: { 1: [4] } }, "1") && !C.isFalse({ set: "DUSK LOOM", at: { 1: [4] } }, "1") && C.isFalse({ set: "DUSK", at: { 1: [4] } }, "1"));
ok("a number of cells beats the calm fly only with fewer false alarms and no fewer in time", (() => { const r = blank(); fals(r, "PASS", "calm", 2); fals(r, "PASS", "1", 2); fals(r, "PASS", "2", 1); slow(r, "DUSK LOOM", "4", 1); return C.beatsCalm(r).join() === "2,6"; })());

sec("5 THE RECORD");
const file = path.join(ENG, "brain", "fly_many.json"), RUN = path.join(ENG, "tools", "ship", "flyRoamRun.mjs");
if (!fs.existsSync(file)) console.log("  ----  brain/fly_many.json is not there yet: the run has not been made");
else {
    const rec = JSON.parse(fs.readFileSync(file, "utf8")), row = (r) => JSON.stringify(Object.fromEntries(["set", "kind", "R", "seed", "ball", "way", "storm"].filter((k) => r[k] !== undefined).map((k) => [k, r[k]])));
    ok("it holds the registered flights, in their order, and no other", rec.runs.length === 155 && rec.runs.every((r, i) => row(r) === row(jobs[i])));
    const at = (f) => rec.runs.findIndex(f), again = [at((r) => r.way === "spread"), at((r) => r.ball === "fast" && r.R > 0), at((r) => r.set === "DUSK LOOM")];
    ok("three of its flights, drawn again, give the same line", again.every((i) => JSON.stringify(C.runMany(kit, jobs[i])) === JSON.stringify(rec.runs[i])));
    const said = execFileSync(process.execPath, [RUN, "--round", "24", "--read", "brain/fly_many.json"], { cwd: ENG, encoding: "utf8" }), score = C.scoreMany(rec.runs);
    ok("the runner reads it with these forecasts", Object.entries(score).every(([id, x]) => said.includes(`${id.padEnd(3)} ${x.held ? "HELD" : "MISSED"}   ${x.said}`)) && /numbers of cells that beat the calm fly: /.test(said));
    if (note24.includes("### 24.6")) for (const [id, x] of Object.entries(score)) if (/RESULT/.test(note24)) ok(`the note's table says of ${id} what the record says`, new RegExp(`\\| ${id} \\| \\*\\*${x.held ? "HELD" : "MISSED"}\\*\\* \\|`).test(note24));
}
console.log(`\nflyRoamMany-selfcheck: ${fails ? fails + " FAIL" : "all checks pass"}   (${passes} passed, ${((performance.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(fails ? 1 : 0);
// SABOTAGE LOG (2026-12-31, in copies; 28 faults planted in brain/flyMany.mjs one at a time, each red by the row meant for it):
//   the flights: a seed too many, the storms on the rains' seeds, the light rain not light. The pictures: the lead at the usual speed, the lead at the usual width, shrinking rings that spread, still rings all half way through, still rings that go by the clock, one sort of ring whatever is asked,
//   the ball always the usual size, no rain in front of it, the ball not hiding rain, another lightning. The reading: more than so many instead of so many, a frame with enough counting as one, no pause, a pause a frame short, the calm fly on the paper's cells, widths a frame early.
//   The forecasts: dry flights among the quiet ones, in time from 10, to 80 and by the first spike alone, M4 on all five, forecasts read with flights missing, M11 one way only, an equal number beating the calm fly, lost escapes not mattering.
//   Three passed unseen at first (the ball's size, the lightning, the pause a frame short); their rows were made sharper and now see them.
