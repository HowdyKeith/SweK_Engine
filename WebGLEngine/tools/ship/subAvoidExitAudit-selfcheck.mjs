// WebGLEngine/tools/ship/subAvoidExitAudit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidExitAudit-selfcheck.mjs      (about 20 s: the classes, the exits of a record, the tally and its gate, one exit re-flown, the command on injected flights and on the real records)
//
// WHAT THIS HOLDS (the tool is tools/ship/subAvoidExitAudit.mjs; the registration is "FOLLOW-UP 24 [SERIES B], Step 1" of brain/SUB_FIELD_NAV_WIP.md; the flight is brain/subAvoidMissionNav.mjs, held by its own gate):
//   1  THE CONSTANTS   the window, the gate, the classes, the two files and their first seeds
//   2  THE CLASSES     classify at each boundary (stuck beats everything; QUIET-EDGE needs no fire and an edge tick; TURNING; OTHER)
//   3  THE EXITS       exitsOf takes the avoid arm's `left` flights only; the tally and its gate at 50 percent
//   4  ONE EXIT        auditOne on injected flights (the window, the edge test's arguments, the reproduction check) and on a real exit of HELD22
//   5  THE COMMAND     injected files and flights, the text, the refusals, the real records (the decision's own numbers), a child process
//
// SABOTAGE LOG (serial, 42 listed mutants of subAvoidExitAudit.mjs: constants, class order and precedence, the exits' filters, the window, the edge test's arguments and options, the reproduction check, the tally and its gate, the command's text, exit codes and mission count): 31 red on the first pass; 6 survived and are handled so:
//   turned count -> 0, one exit's share (total > 1), exactly one flight not reproduced (> 1): three rows added (section 4 and 5), the three mutants re-run and now RED.
//   `total > 0 && share` -> `share`: EQUIVALENT (a zero total gives NaN, and NaN >= GATE is false).
//   the header's `"seed".padStart(6)` -> 5: cosmetic (the header is not asserted; the row's column is, exactly).
//   the main-guard -> true: EQUIVALENT under the import check (process.argv[1] is undefined for `node -e`, so `argv[1] && true` stays false).
// Of the 42 listed, 37 applied (5 patterns found no further occurrence and were not run): 31 red + 6 survivors; after the added rows 34 red, 3 left (2 equivalent, 1 cosmetic).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as X from "./subAvoidExitAudit.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as E from "../../brain/subEnergyNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const T = (o = {}) => ({ fired: false, turned: false, stuck: false, edge: false, ...o });

console.log("1  THE CONSTANTS");
ok("the window is 10 s, the gate half, the four classes in order", X.WINDOW_S === 10 && X.GATE === 0.5 && JSON.stringify(X.CLASSES) === '["QUIET-EDGE","STUCK","TURNING","OTHER"]' && Object.isFrozen(X.CLASSES));
ok("the two files and their first seeds are HELD22's and HELD23's", JSON.stringify(X.FILES.map((x) => [x.set, x.file, x.first])) === JSON.stringify([["held22", "brain/subAvoidMissionHeld22.jsonl", 20181], ["held23", "brain/subAvoidMissionHeld23.jsonl", 20241]]) && Object.isFrozen(X.FILES));

console.log("2  THE CLASSES");
ok("no fire and an edge tick is QUIET-EDGE", X.classify([T(), T({ edge: true }), T()]) === "QUIET-EDGE");
ok("no fire and no edge tick is OTHER", X.classify([T(), T()]) === "OTHER" && X.classify([]) === "OTHER");
ok("one stuck tick is STUCK, whatever else", X.classify([T({ fired: true, stuck: true })]) === "STUCK" && X.classify([T({ fired: true, turned: true }), T({ fired: true, stuck: true }), T({ edge: true })]) === "STUCK");
ok("fired and turned and never stuck is TURNING", X.classify([T({ fired: true, turned: true }), T(), T({ edge: true })]) === "TURNING");
ok("a fire in the window keeps an edge tick from being QUIET-EDGE", X.classify([T({ fired: true, turned: true, edge: true })]) === "TURNING" && X.classify([T({ fired: true, edge: true })]) === "OTHER");

console.log("3  THE EXITS AND THE TALLY");
const rec = (arm, status, seed, ticks = 100) => ({ arm, status, seed, ticks });
const ex = X.exitsOf([rec(A.DESIGNATED, "left", 5, 900), rec(A.DESIGNATED, "complete", 6), rec(E.armOf(2.5), "left", 7), rec(A.DESIGNATED, "left", 8, 77), rec(A.DESIGNATED, "collided", 9)], "held22");
ok("exitsOf takes only the avoid arm's left flights, with the set, the seed and the ticks", JSON.stringify(ex) === JSON.stringify([{ set: "held22", seed: 5, ticks: 900 }, { set: "held22", seed: 8, ticks: 77 }]));
const row = (cls, o = {}) => ({ cls, reproduced: true, ...o });
const t1 = X.tally([row("QUIET-EDGE"), row("STUCK"), row("STUCK"), row("OTHER")]);
ok("the tally counts each class and the QUIET-EDGE share", t1.counts["QUIET-EDGE"] === 1 && t1.counts.STUCK === 2 && t1.counts.TURNING === 0 && t1.counts.OTHER === 1 && t1.total === 4 && t1.share === 0.25 && !t1.opens);
ok("exactly half opens the gate, just under does not", X.tally([row("QUIET-EDGE"), row("STUCK")]).opens && !X.tally([row("QUIET-EDGE"), row("STUCK"), row("STUCK")]).opens && X.tally([row("QUIET-EDGE"), row("QUIET-EDGE"), row("STUCK")]).opens);
ok("no exits does not open the gate and has a NaN share", !X.tally([]).opens && Number.isNaN(X.tally([]).share) && X.tally([]).total === 0);
ok("a flight that did not reproduce is counted", X.tally([row("STUCK", { reproduced: false }), row("STUCK")]).notReproduced === 1 && t1.notReproduced === 0);

console.log("4  ONE EXIT");
const dt = S.DT, fake = (statusOut, ticksOut, n) => (pilot, m, arm, o) => { for (let i = 0; i < n; i++) o.onTick({ tick: i, x: 10 + i, y: 20 + i, hc: 0.5, h0: 0.6, choice: { fired: i >= n - 5, turned: false, stuck: i >= n - 3 } }); return { status: statusOut, ticks: ticksOut }; };
const calls = []; const conflict = (x, y, t, hc, h0, obs, md, o) => { calls.push([x, y, t, hc, h0, o]); return false; };
const mission = { seed: 1, scenario: { obstacles: ["o"], minDepth: 7 } };
const a1 = X.auditOne({ set: "held22", seed: 1, ticks: 700 }, mission, fake("left", 700, 700), conflict);
ok("the window is the last 300 ticks; a stuck tick in it is STUCK with the right counts", a1.window === 300 && a1.cls === "STUCK" && a1.fired === 5 && a1.stuck === 3 && a1.turned === 0 && a1.edgeTicks === 0 && a1.set === "held22" && a1.seed === 1);
ok("the edge test is asked with the tick's time, headings and the edge-only options, every tick", calls.length === 700 && calls[7][0] === 17 && calls[7][1] === 27 && near(calls[7][2], 7 * dt) && calls[7][3] === 0.5 && calls[7][4] === 0.6 && JSON.stringify(calls[7][5]) === '{"ships":false,"statics":false,"edge":true}');
function near(a, b) { return Math.abs(a - b) < 1e-12; }
ok("a flight shorter than the window uses all its ticks", X.auditOne({ set: "s", seed: 1, ticks: 40 }, mission, fake("left", 40, 40), conflict).window === 40);
ok("reproduced needs both the status left and the recorded tick count", a1.reproduced && !X.auditOne({ set: "s", seed: 1, ticks: 701 }, mission, fake("left", 700, 700), conflict).reproduced && !X.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("collided", 700, 700), conflict).reproduced);
const qe = X.auditOne({ set: "s", seed: 1, ticks: 50 }, mission, (p, m, a, o) => { for (let i = 0; i < 50; i++) o.onTick({ tick: i, x: 0, y: 0, hc: 0, h0: 0, choice: { fired: false, turned: false, stuck: false } }); return { status: "left", ticks: 50 }; }, () => true);
ok("quiet ticks with the plan's arc in the band are QUIET-EDGE with every window tick an edge tick", qe.cls === "QUIET-EDGE" && qe.edgeTicks === 50 && qe.fired === 0);
const real = X.auditOne({ set: "held22", seed: 20181, ticks: 0 }, E.missions(20181, 1).placed[0]);
ok("the real exit of seed 20,181 in HELD22 is QUIET-EDGE, left, with 300 edge ticks (its recorded tick count is read from the file in section 5)", real.cls === "QUIET-EDGE" && real.fired === 0 && real.edgeTicks === 300 && real.window === 300 && real.reproduced === false);

const tw = X.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, (p, m, a, o) => { for (let i = 0; i < 20; i++) o.onTick({ tick: i, x: 0, y: 0, hc: 0, h0: 0, choice: { fired: true, turned: i < 4, stuck: false } }); return { status: "left", ticks: 20 }; }, () => false);
ok("turned ticks are counted and a fire that turned is TURNING", tw.cls === "TURNING" && tw.turned === 4 && tw.fired === 20 && tw.stuck === 0);
ok("one exit alone gives its share (1, opens) and zero gives NaN", X.tally([row("QUIET-EDGE")]).share === 1 && X.tally([row("QUIET-EDGE")]).opens && X.tally([row("STUCK")]).share === 0);
ok("exactly one flight not reproduced is counted as 1", X.tally([row("STUCK", { reproduced: false })]).notReproduced === 1);
console.log("5  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = X.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
const lines = (arr) => arr.map((r) => JSON.stringify(r)).join("\n") + "\n";
const files = { "brain/subAvoidMissionHeld22.jsonl": lines([rec(A.DESIGNATED, "left", 100, 700), rec(A.DESIGNATED, "complete", 101), rec(E.armOf(2.5), "left", 102)]), "brain/subAvoidMissionHeld23.jsonl": lines([rec(A.DESIGNATED, "left", 200, 700)]) };
const missions = (first) => ({ placed: first === 20181 ? [{ seed: 100, scenario: { obstacles: [], minDepth: 0 } }] : [{ seed: 200, scenario: { obstacles: [], minDepth: 0 } }] });
const r1 = run([], { read: (p) => files[p], fly: fake("left", 700, 700), missions });
ok("two injected exits give a table, the class counts and the share, and exit 0", r1.code === 0 && /EXIT AUDIT \(post hoc\): 2 exits of avoid@2\.5 in HELD22 and HELD23, the last 10 s before the edge/.test(r1.out) && /^  held22    100 STUCK          5     0     3   300 yes$/m.test(r1.out) && /held23 +200 STUCK/.test(r1.out) && /QUIET-EDGE 0, STUCK 2, TURNING 0, OTHER 0 of 2/.test(r1.out));
ok("the gate line says STAYS CLOSED under half", /QUIET-EDGE share 0\.0 percent \(the gate: at least 50 percent\): STEP 2 STAYS CLOSED$/m.test(r1.out));
ok("exactly one not-reproduced flight is named in the last line", /; 1 flight\(s\) did NOT reproduce/.test(run([], { read: (p) => files[p], missions, fly: (() => { let k = 0; return (...a) => fake(k++ ? "left" : "collided", 700, 700)(...a); })() }).out));
const rn = run([], { read: (p) => files[p], fly: fake("left", 700, 10), missions }), rm = run([], { read: (p) => files[p], fly: fake("collided", 700, 10), missions });
ok("a flight whose status or ticks differ from its record says NO in the table and counts it in the last line", /held22 +100 .* yes$/m.test(rn.out) && /held22 +100 .* NO$/m.test(rm.out) && /; 2 flight\(s\) did NOT reproduce/.test(rm.out) && !/did NOT reproduce/.test(rn.out));
ok("an argument, an unreadable file or a missing mission is refused with exit 2", run(["x"]).code === 2 && /takes no arguments/.test(run(["x"]).err) && run([], { read: () => { throw new Error("no"); } }).code === 2 && /cannot read brain\/subAvoidMissionHeld22\.jsonl/.test(run([], { read: () => { throw new Error("no"); } }).err) && run([], { read: (p) => files[p], fly: fake("left", 700, 700), missions: () => ({ placed: [] }) }).code === 2 && /seed 100 of held22 is not among the placed missions/.test(run([], { read: (p) => files[p], fly: fake("left", 700, 700), missions: () => ({ placed: [] }) }).err));
const asked = []; run([], { read: (p) => files[p], fly: fake("left", 700, 700), missions: (f, n) => { asked.push([f, n]); return missions(f); } });
ok("the missions are asked for from each set's first seed, 60 of them", JSON.stringify(asked) === "[[20181,60],[20241,60]]");
const cli = path.join(HERE, "subAvoidExitAudit.mjs"), real2 = spawnSync(process.execPath, [cli], { encoding: "utf8", timeout: 120000 });
ok("the real records: 20 exits, QUIET-EDGE 9, STUCK 11, TURNING 0, OTHER 0, 45.0 percent: STEP 2 STAYS CLOSED, every flight reproduced (a child process)", real2.status === 0 && /20 exits of avoid@2\.5/.test(real2.stdout) && /QUIET-EDGE 9, STUCK 11, TURNING 0, OTHER 0 of 20/.test(real2.stdout) && /QUIET-EDGE share 45\.0 percent \(the gate: at least 50 percent\): STEP 2 STAYS CLOSED$/m.test(real2.stdout) && !/ NO$/m.test(real2.stdout) && !/did NOT reproduce/.test(real2.stdout), real2.stdout.split("\n").slice(-3).join("|"));
ok("a child process with an argument exits 2", spawnSync(process.execPath, [cli, "--wat"], { encoding: "utf8" }).status === 2);
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidExitAudit.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the audit runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "");

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
