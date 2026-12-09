// WebGLEngine/tools/ship/subAvoidStuckAudit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidStuckAudit-selfcheck.mjs      (about 30 s: the constants, one stuck tick, the classes, the tally and its gate, one exit on injected flights, the command on injected files and on the real records)
//
// WHAT THIS HOLDS (the tool is tools/ship/subAvoidStuckAudit.mjs; the registration is "FOLLOW-UP 25 [SERIES B], Step 1" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS  the gate (6), the classes, the wide offsets (105 to 180 degrees either side, the rule's step)
//   2  A STUCK TICK   which conflictArc calls are made (the rule's options with the edge off; the wide offsets with all three on) and what they answer
//   3  THE CLASSES    classify at its precedence; the tally and its gate at exactly 6
//   4  ONE EXIT       auditOne on injected flights (the window, the stuck filter, the reproduction check)
//   5  THE COMMAND    injected files, flights and conflict test, the text, the refusals, the real records (a child process), an import
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 44 listed mutants of subAvoidStuckAudit.mjs: the gate and its constant, the classes' order, the wide offsets, the counterfactual calls (which arguments, which heading, which options), the classes' precedence, the window, the stuck filter, the reproduction check, the tally, the exit codes and text): 39 applied, 35 red on the first pass, 4 survived:
//   wide count -> 0, exactly one flight not reproduced (> 1): two rows added, re-run RED. GATE_N 7 (a duplicate pattern, not run in the pass) and GATE_N 5 run by hand after the added six-exit row: RED (5 and 4 reds).
//   the header's padStart(5) -> 4: COSMETIC (the header is not asserted; the rows' columns are, exactly).
//   the main guard -> true: EQUIVALENT under the import check (process.argv[1] is undefined for `node -e`).
// 40 applied in all: 38 red, 2 left (1 cosmetic, 1 equivalent).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as K from "./subAvoidStuckAudit.mjs";
import * as AV from "../../brain/subAvoidNav.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const near = (a, b) => Math.abs(a - b) < 1e-12;

console.log("1  THE CONSTANTS");
ok("the gate is 6 and the classes are EDGE-ONLY, WIDE, BOXED, frozen", K.GATE_N === 6 && JSON.stringify(K.CLASSES) === '["EDGE-ONLY","WIDE","BOXED"]' && Object.isFrozen(K.CLASSES));
ok("the wide offsets are 105 to 180 degrees either side in the rule's step (12), none within 90", K.WIDE_OFFSETS.length === 12 && Object.isFrozen(K.WIDE_OFFSETS) && K.WIDE_OFFSETS.every((d) => Math.abs(d) > AV.AVOID_MAX + 1e-9 && Math.abs(Math.abs(d) / AV.AVOID_STEP - Math.round(Math.abs(d) / AV.AVOID_STEP)) < 1e-9) && near(Math.max(...K.WIDE_OFFSETS), Math.PI) && near(Math.min(...K.WIDE_OFFSETS), -Math.PI) && near(Math.min(...K.WIDE_OFFSETS.map(Math.abs)), 7 * AV.AVOID_STEP));

console.log("2  A STUCK TICK");
const sc = { obstacles: ["o"], minDepth: 7 }, p = { x: 1, y: 2, t: 3, hc: 0.4, h0: 0.5 };
const calls = []; const mk = (fn) => (x, y, t, hc, h, obs, md, o) => { calls.push({ x, y, t, hc, h, obs, md, o }); return fn(h, o); };
const r0 = K.stuckTick(p, sc, mk(() => true));
ok("everything refused: neither edge-only nor wide", !r0.edgeOnly && !r0.wide && calls.length === 12 + 12);
ok("the rule's 12 offsets are asked with ships, statics and the edge OFF; the 12 wide with all three ON, the plan's heading plus the offset", calls.slice(0, 12).every((c, i) => near(c.h, 0.5 + AV.OFFSETS[i]) && JSON.stringify(c.o) === '{"ships":true,"statics":true,"edge":false}') && calls.slice(12).every((c, i) => near(c.h, 0.5 + K.WIDE_OFFSETS[i]) && JSON.stringify(c.o) === '{"ships":true,"statics":true,"edge":true}') && calls[0].x === 1 && calls[0].y === 2 && calls[0].t === 3 && calls[0].hc === 0.4 && calls[0].obs === sc.obstacles && calls[0].md === 7);
ok("a near offset clear with the edge off is edge-only (the wide test stays false when they are refused)", (() => { const r = K.stuckTick(p, sc, (x, y, t, hc, h, o, md, op) => !(op.edge === false && near(h, 0.5 + AV.OFFSETS[5]))); return r.edgeOnly && !r.wide; })());
ok("a wide offset clear with all three on is wide (and not edge-only when the near ones are refused)", (() => { const r = K.stuckTick(p, sc, (x, y, t, hc, h, o, md, op) => !(op.edge === true && near(h, 0.5 + K.WIDE_OFFSETS[3]))); return r.wide && !r.edgeOnly; })());
ok("the last near offset and the last wide offset each count", K.stuckTick(p, sc, (x, y, t, hc, h, o, md, op) => !(op.edge === false && near(h, 0.5 + AV.OFFSETS[AV.OFFSETS.length - 1]))).edgeOnly && K.stuckTick(p, sc, (x, y, t, hc, h, o, md, op) => !(op.edge === true && near(h, 0.5 + K.WIDE_OFFSETS[11]))).wide);

console.log("3  THE CLASSES AND THE TALLY");
const T = (o) => ({ edgeOnly: false, wide: false, ...o });
ok("any edge-only tick is EDGE-ONLY, whatever else; else any wide tick is WIDE; else BOXED", K.classify([T(), T({ edgeOnly: true, wide: true })]) === "EDGE-ONLY" && K.classify([T(), T({ wide: true })]) === "WIDE" && K.classify([T(), T()]) === "BOXED" && K.classify([T({ wide: true }), T({ edgeOnly: true })]) === "EDGE-ONLY");
const row = (cls, o = {}) => ({ cls, reproduced: true, ...o });
const six = (cls, other) => [...Array(6).fill(0).map(() => row(cls)), ...Array(5).fill(0).map(() => row(other))];
ok("6 of 11 in a class opens the gate for that class, 5 does not", K.tally(six("WIDE", "BOXED")).opens && K.tally(six("WIDE", "BOXED")).top === "WIDE" && !K.tally([...Array(5).fill(0).map(() => row("WIDE")), ...Array(4).fill(0).map(() => row("BOXED")), ...Array(2).fill(0).map(() => row("EDGE-ONLY"))]).opens);
ok("the tally counts classes, skips exits with no stuck tick and names the largest", (() => { const t = K.tally([row("BOXED"), row("BOXED"), row("WIDE"), row(null)]); return t.counts.BOXED === 2 && t.counts.WIDE === 1 && t.counts["EDGE-ONLY"] === 0 && t.total === 3 && t.top === "BOXED" && !t.opens; })());
ok("ties go to the earlier class; nothing is a closed gate; not-reproduced is counted", K.tally([row("WIDE"), row("BOXED")]).top === "WIDE" && K.tally([row("BOXED"), row("WIDE")]).top === "WIDE" && !K.tally([]).opens && K.tally([row("WIDE", { reproduced: false }), row("WIDE")]).notReproduced === 1 && K.tally([row("WIDE")]).notReproduced === 0);

console.log("4  ONE EXIT");
const dt = S.DT, mission = { seed: 1, scenario: sc };
const fake = (status, ticks, n, stuckFrom) => (pilot, m, arm, o) => { for (let i = 0; i < n; i++) o.onTick({ tick: i, x: 10 + i, y: 20, hc: 0.1, h0: 0.2, choice: { stuck: i >= stuckFrom } }); return { status, ticks }; };
const cc = []; const conflict = (x, y, t, hc, h, obs, md, o) => { cc.push([x, t, o.edge]); return !(o.edge === false); };
const a1 = K.auditOne({ set: "held22", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 650), conflict);
ok("the stuck ticks of the last 300 are counted; each is asked at its own position and time; the class follows the answers", a1.stuck === 50 && a1.cls === "EDGE-ONLY" && a1.edgeOnly === 50 && a1.wide === 0 && a1.set === "held22" && a1.seed === 1 && cc[0][0] === 10 + 650 && near(cc[0][1], 650 * dt));
const a2 = K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 100), () => true);
ok("stuck ticks outside the window are not counted (stuck from tick 100: 300 in the window); everything refused is BOXED", a2.stuck === 300 && a2.cls === "BOXED" && a2.edgeOnly === 0 && a2.wide === 0);
const a3 = K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 9999), () => true);
ok("the wide ticks are counted (the WIDE exit has 20 of 20 wide ticks, 0 edge-only)", (() => { const r = K.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, fake("left", 20, 20, 0), (x, y, t, hc, h, obs, md, o) => !(o.edge === true && h - 0.2 > AV.AVOID_MAX)); return r.wide === 20 && r.edgeOnly === 0 && r.stuck === 20; })());
ok("an exit with no stuck tick in the window has class null", a3.stuck === 0 && a3.cls === null);
ok("reproduced needs the status left and the recorded tick count", a1.reproduced && !K.auditOne({ set: "s", seed: 1, ticks: 701 }, mission, fake("left", 700, 700, 0), () => true).reproduced && !K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("collided", 700, 700, 0), () => true).reproduced);
ok("the WIDE class is reached end to end when only the wide offsets clear", K.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, fake("left", 20, 20, 0), (x, y, t, hc, h, obs, md, o) => !(o.edge === true && h - 0.2 > AV.AVOID_MAX)).cls === "WIDE");

console.log("5  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = K.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
const rec = (arm, status, seed, ticks = 100) => ({ arm, status, seed, ticks });
const lines = (arr) => arr.map((r) => JSON.stringify(r)).join("\n") + "\n";
const files = { "brain/subAvoidMissionHeld22.jsonl": lines([rec(A.DESIGNATED, "left", 100, 700), rec(A.DESIGNATED, "complete", 101), rec("other", "left", 102)]), "brain/subAvoidMissionHeld23.jsonl": lines([rec(A.DESIGNATED, "left", 200, 700)]) };
const missions = (first) => ({ placed: [{ seed: first === 20181 ? 100 : 200, scenario: { obstacles: [], minDepth: 0 } }] });
const r1 = run([], { read: (q) => files[q], fly: fake("left", 700, 700, 650), missions, conflict });
ok("two injected exits: the table, the class counts, the largest class and a closed gate under 6", r1.code === 0 && /STUCK AUDIT \(post hoc\): 2 of 2 exits of avoid@2\.5 in HELD22 and HELD23 were stuck on a tick of the last 10 s/.test(r1.out) && /^  held22    100 EDGE-ONLY    50    50     0 yes$/m.test(r1.out) && /^  held23    200 EDGE-ONLY/m.test(r1.out) && /EDGE-ONLY 2, WIDE 0, BOXED 0 of 2/.test(r1.out) && /largest class EDGE-ONLY with 2 \(the gate: a class with at least 6\): STEP 2 STAYS CLOSED$/m.test(r1.out));
ok("an exit with no stuck tick is not listed and not counted as stuck", /^STUCK AUDIT \(post hoc\): 0 of 2 exits/m.test(run([], { read: (q) => files[q], fly: fake("left", 700, 700, 9999), missions, conflict }).out));
const many = { "brain/subAvoidMissionHeld22.jsonl": lines(Array.from({ length: 6 }, (_, i) => rec(A.DESIGNATED, "left", 300 + i, 700))), "brain/subAvoidMissionHeld23.jsonl": "" };
ok("six stuck exits in one class open the gate and say for which class", /STEP 2 OPENS for BOXED$/m.test(run([], { read: (q) => many[q], fly: fake("left", 700, 700, 0), conflict: () => true, missions: () => ({ placed: Array.from({ length: 6 }, (_, i) => ({ seed: 300 + i, scenario: sc })) }) }).out));
ok("a flight that does not reproduce says NO and is counted in the last line", /^  held22 .* NO$/m.test(run([], { read: (q) => files[q], fly: fake("collided", 700, 700, 650), missions, conflict }).out) && /; 2 flight\(s\) did NOT reproduce their record/.test(run([], { read: (q) => files[q], fly: fake("collided", 700, 700, 650), missions, conflict }).out) && !/did NOT/.test(r1.out));
const bad = (io) => run(io.argv || [], io);
ok("exactly one flight that does not reproduce is counted as 1 and named in the last line", /; 1 flight\(s\) did NOT reproduce their record/.test(run([], { read: (q) => files[q], fly: (() => { let k = 0; return (...a) => fake(k++ ? "left" : "collided", 700, 700, 650)(...a); })(), missions, conflict }).out));
ok("a six-exit class opens exactly at GATE_N (6) and not at the five-class tally", K.tally(Array.from({ length: 6 }, () => row("BOXED"))).opens && !K.tally(Array.from({ length: 5 }, () => row("BOXED"))).opens && K.GATE_N === 6);
ok("an argument, an unreadable file or a missing mission is refused with exit 2 and a message", run(["x"]).code === 2 && /takes no arguments/.test(run(["x"]).err) && bad({ read: () => { throw new Error("n"); } }).code === 2 && /cannot read brain\/subAvoidMissionHeld22\.jsonl/.test(bad({ read: () => { throw new Error("n"); } }).err) && /seed 100 of held22 is not among the placed missions/.test(run([], { read: (q) => files[q], fly: fake("left", 700, 700, 0), missions: () => ({ placed: [] }) }).err) && run([], { read: (q) => files[q], fly: fake("left", 700, 700, 0), missions: () => ({ placed: [] }) }).code === 2);
const asked = []; run([], { read: (q) => files[q], fly: fake("left", 700, 700, 0), conflict, missions: (f, n) => { asked.push([f, n]); return missions(f); } });
ok("the missions are asked for from each set's first seed, 60 of them", JSON.stringify(asked) === "[[20181,60],[20241,60]]");
const cli = path.join(HERE, "subAvoidStuckAudit.mjs"), real = spawnSync(process.execPath, [cli], { encoding: "utf8", timeout: 120000 });
ok("the real records: 11 of 20 exits stuck, EDGE-ONLY 11, WIDE 0, BOXED 0, STEP 2 OPENS for EDGE-ONLY, every flight reproduced (a child process)", real.status === 0 && /11 of 20 exits of avoid@2\.5/.test(real.stdout) && /EDGE-ONLY 11, WIDE 0, BOXED 0 of 11/.test(real.stdout) && /STEP 2 OPENS for EDGE-ONLY$/m.test(real.stdout) && !/ NO$/m.test(real.stdout) && !/did NOT/.test(real.stdout), real.stdout.split("\n").slice(-3).join("|"));
ok("a child process with an argument exits 2", spawnSync(process.execPath, [cli, "--x"], { encoding: "utf8" }).status === 2);
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidStuckAudit.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the audit runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "");

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
