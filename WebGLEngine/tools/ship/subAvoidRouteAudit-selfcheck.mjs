// WebGLEngine/tools/ship/subAvoidRouteAudit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidRouteAudit-selfcheck.mjs      (about 10 s: the constants, the route edge, the bands, the tally and its gate, the median split, the command on injected files and on the real records)
//
// WHAT THIS HOLDS (the tool is tools/ship/subAvoidRouteAudit.mjs; the registration is "FOLLOW-UP 28 [SERIES B]" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS  the 40 m line, the gate (ratio 2, 10 exits), the bands, the five files, the DRIFT seeds
//   2  THE ROUTE EDGE the smallest distance of the start and each waypoint to a side, on each of the four sides
//   3  THE BANDS      bandOf at its boundaries; bands; the median split
//   4  THE TALLY      NEAR is strictly under 40 m; the gate at exactly 10 exits and exactly twice the rate
//   5  THE COMMAND    injected files and missions, the text, the arms read, the refusals, the real records (a child process), an import
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 68 listed mutants of subAvoidRouteAudit.mjs: the constants, the files, the DRIFT seeds, the route edge's points, sides and min, the region default, the bands' clamps and rounding, NEAR's strict line, the tally's counts, rates and gate, the band rows, the median split, the exit codes and messages, the arms read, the exit test, the gate text, each prediction flag and its boundary, the table's columns): 57 red on the first pass, 2 did not apply (a pattern with different brackets), 9 survived.
//   Closed by rows added, all re-run RED: the A2 conditions (exactly 300 missions and 34 exits, each part alone), A3 at 18 and 17, A4 at 60 and 59 of 300, a DRIFT seed that did not exit, and the band table's lines and its + mark (a synthetic 300-mission set with chosen NEAR and exit counts): 7 of 7, with the two that had not applied.
//   LEFT, said plainly, 4 of 68, all EQUIVALENT: `nearRows.length > 0 &&` in the gate (10 exits in NEAR imply NEAR missions); the median of no rows guarded for NaN (it is NaN either way); the guard `sx.length > 0 && a27.length > 0` in A5 (with no exits the shares are NaN and every comparison is false); the main guard -> true (EQUIVALENT under the import check: process.argv[1] is undefined for `node -e`).
// 68 listed in all: 64 red, 4 left (4 equivalent).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as K from "./subAvoidRouteAudit.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as S27 from "../../brain/subAvoidSteerMissionNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

console.log("1  THE CONSTANTS");
ok("NEAR is 40 m, the gate ratio 2 and 10 exits, bands of 20 m, 6 of them, 60 missions a set", K.NEAR_M === 40 && K.GATE_RATIO === 2 && K.GATE_N === 10 && K.BAND_M === 20 && K.BANDS === 6 && K.SET_N === 60);
ok("the files are HELD22, 23, 25, 26 and 27 with their first seeds, frozen", JSON.stringify(K.FILES.map((x) => [x.set, x.file, x.first])) === JSON.stringify([["held22", "brain/subAvoidMissionHeld22.jsonl", 20181], ["held23", "brain/subAvoidMissionHeld23.jsonl", 20241], ["held25", "brain/subAvoidStuckHeld25.jsonl", 20301], ["held26", "brain/subAvoidDirectionHeld26.jsonl", 20361], ["held27", "brain/subAvoidSteerHeld27.jsonl", 20421]]) && Object.isFrozen(K.FILES));
ok("the DRIFT seeds of FOLLOW-UP 27, frozen", JSON.stringify(K.DRIFT_SEEDS) === "[20199,20202,20350,20366,20392]" && Object.isFrozen(K.DRIFT_SEEDS));

console.log("2  THE ROUTE EDGE");
const R = N.REGION, mis = (start, ...pts) => ({ seed: 1, scenario: { start }, points: pts });
const far = { x: 200, y: 0 };
ok("each side counts: west, east, south, north (start at the middle, one waypoint near a side)", near(K.routeEdge(mis(far, { x: R.x0 + 7, y: 0 }, far, far)), 7) && near(K.routeEdge(mis(far, { x: R.x1 - 9, y: 0 }, far, far)), 9) && near(K.routeEdge(mis(far, { x: 200, y: R.y0 + 11 }, far, far)), 11) && near(K.routeEdge(mis(far, { x: 200, y: R.y1 - 13 }, far, far)), 13));
ok("the start counts, and so does each waypoint (first, middle and last)", near(K.routeEdge(mis({ x: R.x0 + 5, y: 0 }, far, far, far)), 5) && near(K.routeEdge(mis(far, { x: R.x0 + 3, y: 0 }, far, far)), 3) && near(K.routeEdge(mis(far, far, { x: R.x0 + 4, y: 0 }, far)), 4) && near(K.routeEdge(mis(far, far, far, { x: R.x0 + 2, y: 0 })), 2));
ok("it is the smallest over all of them: the smallest of 12, 8, 30 and 21", near(K.routeEdge(mis({ x: R.x0 + 12, y: 0 }, { x: R.x0 + 8, y: 0 }, { x: R.x0 + 30, y: 0 }, { x: R.x0 + 21, y: 0 })), 8));
ok("a point outside the region has a negative edge; a custom region is used", K.routeEdge(mis(far, { x: R.x0 - 5, y: 0 }, far, far)) < 0 && near(K.routeEdge(mis({ x: 5, y: 5 }, { x: 5, y: 5 }), { x0: 0, x1: 10, y0: 0, y1: 100 }), 5));

console.log("3  THE BANDS");
ok("bandOf: [0, 20) is 0, 20 is 1, 39.99 is 1, 40 is 2, 100 and above is 5, below zero is 0", K.bandOf(0) === 0 && K.bandOf(19.99) === 0 && K.bandOf(20) === 1 && K.bandOf(39.99) === 1 && K.bandOf(40) === 2 && K.bandOf(59.99) === 2 && K.bandOf(60) === 3 && K.bandOf(99.99) === 4 && K.bandOf(100) === 5 && K.bandOf(1e6) === 5 && K.bandOf(-5) === 0);
const row = (edge, exit = false, o = {}) => ({ set: "s", seed: 1, edge, exit, ...o });
const bd = K.bands([row(5, true), row(25), row(45, true), row(45, true), row(65), row(85), row(105), row(200, true)]);
ok("bands counts missions and exits per band, from 0 m in steps of 20", bd.length === 6 && JSON.stringify(bd.map((b) => b.lo)) === "[0,20,40,60,80,100]" && JSON.stringify(bd.map((b) => b.missions)) === "[1,1,2,1,1,2]" && JSON.stringify(bd.map((b) => b.exits)) === "[1,0,2,0,0,1]");
const ms = K.medianSplit([row(1, true), row(2), row(3, true), row(4), row(5, true)]);
ok("the median split puts the median in the low half: 3 is the median of 1 to 5, low 1 to 3 (2 exits of 3), high 4 and 5 (1 of 2)", ms.split === 3 && ms.low.missions === 3 && ms.low.exits === 2 && ms.high.missions === 2 && ms.high.exits === 1);
ok("no rows give a NaN split and empty halves", (() => { const e = K.medianSplit([]); return Number.isNaN(e.split) && e.low.missions === 0 && e.high.missions === 0; })());

console.log("4  THE TALLY");
const mk = (nNear, eNear, nFar, eFar) => [...Array.from({ length: nNear }, (_, i) => row(30, i < eNear)), ...Array.from({ length: nFar }, (_, i) => row(50, i < eFar))];
ok("NEAR is strictly under 40 m: exactly 40 is far, 39.999 is near", (() => { const t = K.tally([row(40, true), row(39.999, true)]); return t.near === 1 && t.far === 1 && t.exitsNear === 1 && t.exitsFar === 1; })());
ok("the rates are exits over missions in each class", (() => { const t = K.tally(mk(20, 10, 80, 8)); return t.near === 20 && t.far === 80 && t.exitsNear === 10 && t.exitsFar === 8 && near(t.rateNear, 0.5) && near(t.rateFar, 0.1); })());
ok("10 exits in NEAR at more than twice the rate opens the gate; 9 do not", K.tally(mk(20, 10, 80, 8)).opens && !K.tally(mk(20, 9, 80, 8)).opens);
ok("exactly twice the rate opens (10 of 50 against 10 of 100, 0.2 and 0.1); a hair under does not (10 of 50 against 11 of 100)", K.tally(mk(50, 10, 100, 10)).opens && !K.tally(mk(50, 10, 100, 11)).opens);
ok("no exits among the others opens it at 10 exits; no NEAR missions never does; nothing is a closed gate", K.tally(mk(10, 10, 50, 0)).opens && !K.tally(mk(0, 0, 100, 34)).opens && !K.tally([]).opens);
ok("the registered result shape: 0 NEAR missions and 34 exits among 300 far ones gives rates 0 and 0.113", (() => { const t = K.tally(mk(0, 0, 300, 34)); return t.near === 0 && t.far === 300 && t.rateNear === 0 && near(t.rateFar, 34 / 300) && !t.opens; })());

console.log("5  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = K.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
const rec = (arm, status, seed) => ({ arm, status, seed });
const lines = (arr) => arr.map((r) => JSON.stringify(r)).join("\n") + "\n";
const mission = (seed, edge) => ({ seed, scenario: { start: { x: R.x0 + edge, y: 0 } }, points: [far, far, far] });
const files = {
    "brain/subAvoidMissionHeld22.jsonl": lines([rec(A.DESIGNATED, "left", 100), rec(A.DESIGNATED, "complete", 101), rec("other", "left", 102)]),
    "brain/subAvoidMissionHeld23.jsonl": lines([rec(A.DESIGNATED, "left", 200)]), "brain/subAvoidStuckHeld25.jsonl": lines([rec(A.DESIGNATED, "left", 20350), rec(S27.DESIGNATED, "left", 301)]),
    "brain/subAvoidDirectionHeld26.jsonl": lines([rec(A.DESIGNATED, "collided", 400)]),
    "brain/subAvoidSteerHeld27.jsonl": lines([rec(A.DESIGNATED, "left", 500), rec(A.DESIGNATED, "complete", 501), rec(S27.DESIGNATED, "left", 500), rec(S27.DESIGNATED, "left", 501), rec(S27.DESIGNATED, "collided", 502), rec("other", "left", 503)]),
};
const edgeOf = { 100: 45, 101: 25, 200: 30, 20350: 43.6, 301: 5, 400: 70, 500: 55, 501: 90, 502: 20 };
const missions = (first) => ({ placed: Object.keys(edgeOf).map((k) => mission(Number(k), edgeOf[k])) });
const r1 = run([], { read: (q) => files[q], missions });
ok("injected files: the header counts the missions of avoid@2.5 (the other arms and avoidsteer not counted) and the exits", r1.code === 0 && /ROUTE AUDIT \(post hoc, nothing flown\): 7 missions of avoid@2\.5 in HELD22, HELD23, HELD25, HELD26 and HELD27, 4 exits; NEAR is a route edge under 40 m/.test(r1.out), r1.out.split("\n")[0]);
ok("the exits are listed with their route edge and NEAR or far, exact", r1.out.split("\n").includes(`  ${"held22".padEnd(6)} ${"100".padStart(6)} ${"45.0".padStart(8)} far`) && r1.out.split("\n").includes(`  ${"held23".padEnd(6)} ${"200".padStart(6)} ${"30.0".padStart(8)} NEAR`) && r1.out.split("\n").includes(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"edge(m)".padStart(8)} near`) && !/ 101 /.test(r1.out.split("\n").slice(1, 6).join("\n")));
ok("NEAR and far counts and rates: 2 NEAR missions (30 and 25 m) with 1 exit, 5 far with 3", /^NEAR 2 missions with 1 exits \(50\.0 %\); far 5 missions with 3 exits \(60\.0 %\)$/m.test(r1.out), r1.out.split("\n").filter((l) => /^NEAR/.test(l)).join("|"));
ok("the band table lists the six bands exactly, from 0 m, the last marked +", (() => { const L = r1.out.split("\n"), at = L.indexOf("route edge by band (m, missions, exits, exit rate):"); return at > 0 && JSON.stringify(L.slice(at + 1, at + 7)) === JSON.stringify(["    0      0     0      - %", "   20      2     1   50.0 %", "   40      3     3  100.0 %", "   60      1     0    0.0 %", "   80      1     0    0.0 %", "  100+     0     0      - %"]); })(), r1.out.split("\n").slice(7, 15).join("|"));
ok("the post hoc median line and the DRIFT line are there; the DRIFT seed 20350 is found with its edge", /post hoc, not the gate: route edge at or below its median/.test(r1.out) && /route edge 20350 43\.6$/m.test(r1.out));
ok("avoidsteer's exits on HELD27 (only that set's) against avoid@2.5's: 2 exits and 0 NEAR for steer on seeds 500 and 501; avoid@2.5 has 1", /avoidsteer@2\.5 on HELD27 \(post hoc\): 2 exits, 0 in NEAR missions; avoid@2\.5 on HELD27: 1 exits, 0 in NEAR missions/.test(r1.out), r1.out.split("\n").filter((l) => /avoidsteer/.test(l)).join("|"));
ok("the gate text: closed here (1 NEAR exit); and the predictions line scores A1 to A5", /: STEP 2 STAYS CLOSED$/m.test(r1.out) && /^predictions held: A1 missed, A2 missed, A3 missed, A4 held, A5 held$/m.test(r1.out), r1.out.split("\n").slice(-1)[0]);
const many = { ...files, "brain/subAvoidMissionHeld22.jsonl": lines(Array.from({ length: 10 }, (_, i) => rec(A.DESIGNATED, "left", 600 + i))) };
const manyMs = () => ({ placed: [...Array.from({ length: 10 }, (_, i) => mission(600 + i, 10)), ...missions().placed] });
ok("ten exits in NEAR missions and none elsewhere open the gate (the line says so)", /: STEP 2 OPENS$/m.test(run([], { read: (q) => many[q], missions: manyMs }).out));
ok("an argument, an unreadable file or a missing mission is refused with exit 2 and a message", run(["x"]).code === 2 && /takes no arguments/.test(run(["x"]).err) && run([], { read: () => { throw new Error("n"); } }).code === 2 && /cannot read brain\/subAvoidMissionHeld22\.jsonl/.test(run([], { read: () => { throw new Error("n"); } }).err) && /cannot read brain\/subAvoidSteerHeld27\.jsonl/.test(run([], { read: (q) => { if (/Steer/.test(q)) throw new Error("n"); return files[q]; }, missions }).err) && /seed 100 of held22 is not among the placed missions/.test(run([], { read: (q) => files[q], missions: () => ({ placed: [] }) }).err) && run([], { read: (q) => files[q], missions: () => ({ placed: [] }) }).code === 2);
const asked = []; run([], { read: (q) => files[q], missions: (f, nn) => { asked.push([f, nn]); return missions(f); } });
ok("the missions are asked for from each set's first seed, 60 of them", JSON.stringify(asked) === "[[20181,60],[20241,60],[20301,60],[20361,60],[20421,60]]");
const synth = (nearM, nearE, farE, total = 300) => {
    const recsBySet = K.FILES.map(() => []), edges = new Map();
    for (let i = 0; i < total; i++) { const k = Math.floor(i / 60), seed = 1000 * (k + 1) + (i % 60), isNear = i < nearM, exit = isNear ? i < nearE : (i - nearM) < farE; recsBySet[k].push(rec(A.DESIGNATED, exit ? "left" : "complete", seed)); edges.set(seed, isNear ? 30 : 50); }
    const f = Object.fromEntries(K.FILES.map((x, k) => [x.file, lines(recsBySet[k])])), ms = (first) => ({ placed: [...edges.keys()].map((sd) => mission(sd, edges.get(sd))) });
    return run([], { read: (q) => f[q], missions: ms }).out;
};
const sA = synth(60, 18, 16), sB = synth(59, 17, 17), sC = synth(60, 18, 15), sD = synth(60, 18, 16, 299);
ok("A2 needs exactly 300 missions and 34 exits: 300 and 34 holds; 33 exits or 299 missions misses", /A2 held/.test(sA) && /A2 held/.test(sB) && /A2 missed/.test(sC) && /A2 missed/.test(sD));
ok("A3 is at least 18 exits in NEAR missions: 18 holds, 17 misses", /A3 held/.test(sA) && /A3 missed/.test(sB));
ok("A4 is at least 20 percent NEAR: 60 of 300 holds, 59 misses", /A4 held/.test(sA) && /A4 missed/.test(sB));
ok("A1 on the synthetic set: 18 NEAR exits in 60 (30 %) against 16 in 240 (6.7 %) opens the gate; the line says so", /: STEP 2 OPENS$/m.test(sA.split("\n").filter((l) => /^largest question/.test(l)).join("\n")) && /A1 held/.test(sA));
const driftMs = () => ({ placed: [mission(20350, 45), mission(20199, 45)] });
const driftOut = run([], { read: (q) => (q === "brain/subAvoidStuckHeld25.jsonl" ? lines([rec(A.DESIGNATED, "complete", 20350), rec(A.DESIGNATED, "left", 20199)]) : ""), missions: driftMs }).out;
ok("a DRIFT seed that did not exit is not named (only 20199, which did)", /route edge 20199 45\.0$/m.test(driftOut) && !/20350 45\.0/.test(driftOut));
const eq = run([], { read: (q) => (q === "brain/subAvoidSteerHeld27.jsonl" ? lines([rec(A.DESIGNATED, "left", 1), rec(S27.DESIGNATED, "left", 1)]) : ""), missions: () => ({ placed: [mission(1, 30)] }) }).out;
ok("A5 holds on equal NEAR shares (both 1 of 1) and misses when avoidsteer's share is smaller", /A5 held/.test(eq) && /A5 missed/.test(run([], { read: (q) => (q === "brain/subAvoidSteerHeld27.jsonl" ? lines([rec(A.DESIGNATED, "left", 1), rec(S27.DESIGNATED, "left", 2)]) : ""), missions: () => ({ placed: [mission(1, 30), mission(2, 50)] }) }).out));
const cli = path.join(HERE, "subAvoidRouteAudit.mjs"), real = spawnSync(process.execPath, [cli], { encoding: "utf8", timeout: 120000 });
ok("the real records: 300 missions, 34 exits, NEAR 0, far 300 with 34 (11.3 %), every exit's edge between 40 and 60 m, the gate closed, A2 and A5 held (a child process)", real.status === 0 && /300 missions of avoid@2\.5 .*, 34 exits/.test(real.stdout) && /^NEAR 0 missions with 0 exits \(- %\); far 300 missions with 34 exits \(11\.3 %\)$/m.test(real.stdout) && /STEP 2 STAYS CLOSED$/m.test(real.stdout) && /A1 missed, A2 held, A3 missed, A4 missed, A5 held/.test(real.stdout) && /the smallest route edge of any mission is 40\.1 m and the largest 59\.8 m/.test(real.stdout), real.stdout.split("\n").slice(-3).join("|"));
ok("a child process with an argument exits 2", spawnSync(process.execPath, [cli, "--x"], { encoding: "utf8" }).status === 2);
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidRouteAudit.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the audit runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "");

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
