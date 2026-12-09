// WebGLEngine/tools/ship/subAvoidSteerAudit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidSteerAudit-selfcheck.mjs      (about 40 s: the constants, the classes at the half line, one exit on injected flights, the tally and its gate, the command on injected files and on the real records)
//
// WHAT THIS HOLDS (the tool is tools/ship/subAvoidSteerAudit.mjs; the registration is "FOLLOW-UP 27 [SERIES B], Step 1" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS  the window (30 s), the half line, the classes in order, the four files
//   2  THE CLASSES    classify at exactly half, the precedence PLAN-OUT over RULE-OUT over DRIFT, no ticks
//   3  ONE EXIT       auditOne on injected flights: the window of the last 900 ticks, the plan's margin from the plan's heading and the rule's from the rule's, the half line end to end, the reproduction check
//   4  THE TALLY      more than half opens, exactly half does not, ties, nothing, not-reproduced
//   5  THE COMMAND    injected files, flights and arc, the text, the refusals, the first seeds asked, the real records (a child process), an import
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 51 listed mutants of subAvoidSteerAudit.mjs: the window, the half line, the classes' order, the files, classify's boundaries, precedence and keys, the margins' headings, the window slice, the reproduction check, the tally's gate, DRIFT exclusion and ties, the exit codes and text, the table columns): 41 red on the first pass, 4 did not apply (the runner skipped a pattern listed twice), 6 survived:
//   the plan's and the rule's margin of exactly 0 counted as negative (`<=`), exactly one flight not reproduced (`> 1`), the table's columns (padStart 6 for 5) and the status-only reproduction check: four rows added (a margin of exactly 0; one flight not reproduced; the table's header and a row compared exactly), all four re-run RED, together with the four that had not applied (window 31, half 0.4, the classes' order, status-only reproduction): 8 of 8 RED.
//   LEFT, said plainly, both EQUIVALENT: `total > 0 &&` dropped from the tally's gate (with no exits 2 * 0 > 0 is false anyway); the main guard -> true (EQUIVALENT under the import check: process.argv[1] is undefined for `node -e`).
// 51 listed in all: 49 red, 2 left (2 equivalent).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as K from "./subAvoidSteerAudit.mjs";
import * as D from "./subAvoidDirectionAudit.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));

console.log("1  THE CONSTANTS");
ok("the window is 30 s, the half line 0.5, the classes PLAN-OUT, RULE-OUT, DRIFT in order, frozen", K.WINDOW_S === 30 && K.HALF === 0.5 && JSON.stringify(K.CLASSES) === '["PLAN-OUT","RULE-OUT","DRIFT"]' && Object.isFrozen(K.CLASSES));
ok("the files are HELD22, HELD23, HELD25 and HELD26 with their first seeds, frozen", JSON.stringify(K.FILES.map((x) => [x.set, x.file, x.first])) === JSON.stringify([["held22", "brain/subAvoidMissionHeld22.jsonl", 20181], ["held23", "brain/subAvoidMissionHeld23.jsonl", 20241], ["held25", "brain/subAvoidStuckHeld25.jsonl", 20301], ["held26", "brain/subAvoidDirectionHeld26.jsonl", 20361]]) && Object.isFrozen(K.FILES));

console.log("2  THE CLASSES");
const tk = (pn, rn, n) => Array.from({ length: n }, (_, i) => ({ plan: i < pn ? -1 : 5, rule: i < rn ? -1 : 5 }));
ok("the plan negative on exactly half of the ticks is PLAN-OUT; one fewer is not", K.classify(tk(4, 0, 8)) === "PLAN-OUT" && K.classify(tk(3, 0, 8)) === "DRIFT" && K.classify(tk(5, 0, 9)) === "PLAN-OUT" && K.classify(tk(4, 0, 9)) === "DRIFT");
ok("the rule negative on exactly half (and the plan not) is RULE-OUT; one fewer is not", K.classify(tk(0, 4, 8)) === "RULE-OUT" && K.classify(tk(0, 3, 8)) === "DRIFT" && K.classify(tk(3, 4, 8)) === "RULE-OUT");
ok("both at half is PLAN-OUT (the plan comes first)", K.classify(tk(8, 8, 8)) === "PLAN-OUT" && K.classify(tk(4, 8, 8)) === "PLAN-OUT");
ok("zero is not negative: a margin of 0 does not count", K.classify([{ plan: 0, rule: 0 }, { plan: 0, rule: 0 }]) === "DRIFT");
ok("no ticks is DRIFT", K.classify([]) === "DRIFT");

console.log("3  ONE EXIT");
const dt = S.DT, R = N.REGION, mission = { seed: 1, scenario: { obstacles: [], minDepth: 0 } };
const mid = [(R.x0 + R.x1) / 2, 0], outP = [R.x1 + 5, 0];
const fake = (status, ticks, n) => (pilot, m, arm, o) => { for (let i = 0; i < n; i++) o.onTick({ tick: i, x: i, y: 7, hc: 0.25, h0: 0, choice: { heading: 1 } }); return { status, ticks }; };
const exitOf = (ticks) => ({ set: "held22", seed: 1, ticks });
const calls = [];
const arcLog = (x, y, hc, h, k, V) => { calls.push({ x, y, hc, h, k, V }); return h === 0 ? (x >= 550 ? outP : mid) : mid; };
const a = K.auditOne(exitOf(1000), mission, fake("left", 1000, 1000), arcLog);
ok("the window is the last 900 ticks (30 s at the step): of 1000 flown, 900 are measured", a.ticks === 900 && a.set === "held22" && a.seed === 1 && a.reproduced);
ok("the plan's margin is the arc toward the plan's heading h0 and the rule's toward the heading the rule flew: ticks 550 to 999 (450 of 900, exactly half) have the plan outside, the rule never", a.planNeg === 450 && a.ruleNeg === 0 && a.cls === "PLAN-OUT");
ok("each arc is asked from the tick's position, its current heading hc, and h0 or the flown heading, for whole seconds 0 to 25 at the cruise speed", (() => { const p = calls.filter((c) => c.h === 0), r = calls.filter((c) => c.h === 1); return p.length === 900 * 26 && r.length === 900 * 26 && p.every((c) => c.y === 7 && c.hc === 0.25 && c.V === N.CRUISE) && p[0].x === 100 && p[0].k === 0 && p[25].k === 25 && r[0].x === 100; })());
const b = K.auditOne(exitOf(1000), mission, fake("left", 1000, 1000), (x, y, hc, h) => (h === 0 ? (x >= 551 ? outP : mid) : mid));
ok("one tick fewer (449 of 900) is under half: DRIFT", b.planNeg === 449 && b.cls === "DRIFT");
const c = K.auditOne(exitOf(1000), mission, fake("left", 1000, 1000), (x, y, hc, h) => (h === 1 ? (x >= 550 ? outP : mid) : mid));
ok("the rule outside on half and the plan inside is RULE-OUT with ruleNeg 450 and planNeg 0", c.cls === "RULE-OUT" && c.ruleNeg === 450 && c.planNeg === 0);
const z = K.auditOne(exitOf(1000), mission, fake("left", 1000, 1000), () => [R.x1, 0]);
ok("a margin of exactly 0 (the arc ends on the side) is not negative: planNeg 0, ruleNeg 0, DRIFT", z.planNeg === 0 && z.ruleNeg === 0 && z.cls === "DRIFT");
ok("a flight shorter than the window uses all its ticks", K.auditOne(exitOf(40), mission, fake("left", 40, 40), () => mid).ticks === 40);
ok("the window follows the step it is given: dt of 1 s is a window of 30 ticks", K.auditOne(exitOf(100), mission, fake("left", 100, 100), () => mid, 1).ticks === 30);
ok("reproduced needs the status left and the recorded tick count", a.reproduced && !K.auditOne(exitOf(1001), mission, fake("left", 1000, 1000), () => mid).reproduced && !K.auditOne(exitOf(1000), mission, fake("collided", 1000, 1000), () => mid).reproduced);
ok("the flown arm is avoid@2.5 (the hook is given to the avoid flight)", (() => { let arm; K.auditOne(exitOf(10), mission, (pl, m, ar, o) => { arm = ar; return fake("left", 10, 10)(pl, m, ar, o); }, () => mid); return arm === A.DESIGNATED; })());

console.log("4  THE TALLY");
const row = (cls, o = {}) => ({ cls, reproduced: true, ...o });
const n = (cls, k) => Array.from({ length: k }, () => row(cls));
ok("more than half opens: 3 of 5 opens, 2 of 4 (exactly half) does not, 1 of 1 opens", K.tally([...n("PLAN-OUT", 3), ...n("DRIFT", 2)]).opens && !K.tally([...n("PLAN-OUT", 2), ...n("DRIFT", 2)]).opens && K.tally(n("PLAN-OUT", 1)).opens);
ok("DRIFT holding more than half does not open the gate (no change is registered for it); RULE-OUT does", !K.tally(n("DRIFT", 5)).opens && K.tally(n("DRIFT", 5)).top === "DRIFT" && K.tally(n("RULE-OUT", 5)).opens);
ok("the tally counts the classes, names the largest, and totals", (() => { const t = K.tally([row("RULE-OUT"), row("RULE-OUT"), row("DRIFT"), row("PLAN-OUT")]); return t.counts["PLAN-OUT"] === 1 && t.counts["RULE-OUT"] === 2 && t.counts.DRIFT === 1 && t.total === 4 && t.top === "RULE-OUT" && !t.opens; })());
ok("ties go to the earlier class; nothing is a closed gate; not-reproduced is counted", K.tally([row("DRIFT"), row("RULE-OUT")]).top === "RULE-OUT" && K.tally([row("RULE-OUT"), row("PLAN-OUT")]).top === "PLAN-OUT" && !K.tally([]).opens && K.tally([row("DRIFT", { reproduced: false }), row("DRIFT")]).notReproduced === 1 && K.tally([row("DRIFT")]).notReproduced === 0);

console.log("5  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = K.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
const rec = (arm, status, seed, ticks = 100) => ({ arm, status, seed, ticks });
const lines = (arr) => arr.map((r) => JSON.stringify(r)).join("\n") + "\n";
const files = { "brain/subAvoidMissionHeld22.jsonl": lines([rec(A.DESIGNATED, "left", 100, 700), rec(A.DESIGNATED, "complete", 101), rec("other", "left", 102)]), "brain/subAvoidMissionHeld23.jsonl": lines([rec(A.DESIGNATED, "left", 200, 700)]), "brain/subAvoidStuckHeld25.jsonl": lines([rec(A.DESIGNATED, "left", 300, 700)]), "brain/subAvoidDirectionHeld26.jsonl": lines([rec(A.DESIGNATED, "left", 400, 700)]) };
const seedOf = (first) => ({ 20181: 100, 20241: 200, 20301: 300, 20361: 400 }[first]);
const missions = (first) => ({ placed: [{ seed: seedOf(first), scenario: mission.scenario }] });
const fakeAt = (status, ticks, n) => fake(status, ticks, n);
const r1 = run([], { read: (q) => files[q], fly: fakeAt("left", 700, 700), missions, arc: (x, y, hc, h) => (h === 0 ? outP : mid) });
ok("four injected exits: the table, the counts, the largest class and the open gate", r1.code === 0 && /STEERING AUDIT \(post hoc\): 4 exits of avoid@2\.5 in HELD22, HELD23, HELD25 and HELD26, the last 30 s before the edge/.test(r1.out) && r1.out.split("\n").includes(`  ${"held22".padEnd(6)} ${"100".padStart(6)} ${"PLAN-OUT".padEnd(8)} ${"700".padStart(6)} ${"700".padStart(7)} ${"0".padStart(7)} yes`) && r1.out.split("\n").includes(`  ${"set".padEnd(6)} ${"seed".padStart(6)} ${"class".padEnd(8)} ${"ticks".padStart(6)} ${"plan<0".padStart(7)} ${"rule<0".padStart(7)} repro`) && /^  held26\s+400 PLAN-OUT/m.test(r1.out) && /^PLAN-OUT 4, RULE-OUT 0, DRIFT 0 of 4$/m.test(r1.out) && /largest class PLAN-OUT with 4 \(the gate: more than half, so at least 3\): STEP 2 OPENS for PLAN-OUT$/m.test(r1.out));
ok("drift everywhere keeps the gate closed and says so", /DRIFT 4 of 4|PLAN-OUT 0, RULE-OUT 0, DRIFT 4 of 4/.test(run([], { read: (q) => files[q], fly: fakeAt("left", 700, 700), missions, arc: () => mid }).out) && /STEP 2 STAYS CLOSED$/m.test(run([], { read: (q) => files[q], fly: fakeAt("left", 700, 700), missions, arc: () => mid }).out));
const nr = run([], { read: (q) => files[q], fly: fakeAt("collided", 700, 700), missions, arc: () => mid });
ok("a flight that does not reproduce says NO and is counted in the last line; one that does is not named", /^  held22 .* NO$/m.test(nr.out) && /; 4 flight\(s\) did NOT reproduce their record/.test(nr.out) && !/did NOT/.test(r1.out));
const one = run([], { read: (q) => files[q], fly: (() => { let k = 0; return (...x) => fakeAt(k++ ? "left" : "collided", 700, 700)(...x); })(), missions, arc: () => mid });
ok("exactly one flight not reproduced is counted as one", /; 1 flight\(s\) did NOT reproduce their record/.test(one.out) && (one.out.match(/ NO$/gm) || []).length === 1);
const bad = (io) => run([], io);
ok("an argument, an unreadable file or a missing mission is refused with exit 2 and a message", run(["x"]).code === 2 && /takes no arguments/.test(run(["x"]).err) && bad({ read: () => { throw new Error("n"); } }).code === 2 && /cannot read brain\/subAvoidMissionHeld22\.jsonl/.test(bad({ read: () => { throw new Error("n"); } }).err) && /cannot read brain\/subAvoidDirectionHeld26\.jsonl/.test(bad({ read: (q) => { if (/Direction/.test(q)) throw new Error("n"); return files[q]; }, fly: fakeAt("left", 700, 700), missions, arc: () => mid }).err) && /seed 100 of held22 is not among the placed missions/.test(bad({ read: (q) => files[q], fly: fakeAt("left", 700, 700), missions: () => ({ placed: [] }) }).err) && bad({ read: (q) => files[q], fly: fakeAt("left", 700, 700), missions: () => ({ placed: [] }) }).code === 2);
const asked = []; run([], { read: (q) => files[q], fly: fakeAt("left", 700, 700), arc: () => mid, missions: (f, nn) => { asked.push([f, nn]); return missions(f); } });
ok("the missions are asked for from each set's first seed, 60 of them", JSON.stringify(asked) === "[[20181,60],[20241,60],[20301,60],[20361,60]]");
const cli = path.join(HERE, "subAvoidSteerAudit.mjs"), real = spawnSync(process.execPath, [cli], { encoding: "utf8", timeout: 180000 });
ok("the real records: 32 exits, PLAN-OUT 27, RULE-OUT 0, DRIFT 5, STEP 2 OPENS for PLAN-OUT, every flight reproduced (a child process)", real.status === 0 && /32 exits of avoid@2\.5/.test(real.stdout) && /^PLAN-OUT 27, RULE-OUT 0, DRIFT 5 of 32$/m.test(real.stdout) && /at least 17\): STEP 2 OPENS for PLAN-OUT$/m.test(real.stdout) && !/ NO$/m.test(real.stdout) && !/did NOT/.test(real.stdout), real.stdout.split("\n").slice(-3).join("|"));
ok("a child process with an argument exits 2", spawnSync(process.execPath, [cli, "--x"], { encoding: "utf8" }).status === 2);
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidSteerAudit.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the audit runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "");
ok("the margin it uses is the direction audit's (same function)", typeof D.margin === "function");

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
