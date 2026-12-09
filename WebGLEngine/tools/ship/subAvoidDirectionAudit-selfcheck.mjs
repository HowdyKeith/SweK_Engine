// WebGLEngine/tools/ship/subAvoidDirectionAudit-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// Run: node tools/ship/subAvoidDirectionAudit-selfcheck.mjs      (about 30 s: the constants, the margin, the best margin, the classes, the tally and its gate, one exit on injected flights, the command on injected files and on the real records)
//
// WHAT THIS HOLDS (the tool is tools/ship/subAvoidDirectionAudit.mjs; the registration is "FOLLOW-UP 26 [SERIES B], Step 1" of brain/SUB_FIELD_NAV_WIP.md):
//   1  THE CONSTANTS  the gate (8), the room line (10 m), the classes, the three files
//   2  THE MARGIN     the smallest distance to a side over the look (whole seconds 0 to 25), negative outside
//   3  THE BEST       the largest margin over the offsets that clear the ships and the statics with the band off; none is -Infinity
//   4  THE CLASSES    classOf at its boundaries; the tally and its gate at exactly 8
//   5  ONE EXIT       auditOne on injected flights (the window, the stuck filter, the best over ticks, the reproduction check)
//   6  THE COMMAND    injected files, flights, conflict test and arc, the text, the refusals, the real records (a child process), an import
//
// SABOTAGE LOG (serial, in place, a mutant at a time, 55 listed mutants of subAvoidDirectionAudit.mjs: the gate and the room line, the classes' order and boundaries, the files, the margin's sides, look and arguments, the best margin's options, heading and max, the window, the stuck filter, the best over ticks, the reproduction check, the tally, the exit codes and text): 46 applied, 40 red on the first pass, 6 survived:
//   the time passed to the conflict test (`p.tick` for `p.tick * dt`), exactly one stuck tick (`st.length > 1`), and the exit code for a missing mission (1 for 2): three rows added, re-run RED.
//   LEFT, said plainly: `let m = Infinity` -> `1e9` in the margin (EQUIVALENT: no margin reaches 1e9); the header's padStart(8) -> 7 (COSMETIC: the header is not asserted, the rows' columns are); the main guard -> true (EQUIVALENT under the import check: process.argv[1] is undefined for `node -e`).
// 46 applied in all: 43 red, 3 left (2 equivalent, 1 cosmetic).
"use strict";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import * as K from "./subAvoidDirectionAudit.mjs";
import * as AV from "../../brain/subAvoidNav.mjs";
import * as A from "../../brain/subAvoidMissionNav.mjs";
import * as N from "../../brain/subFieldNav.mjs";
import * as S from "../../physics/mechanics/subModel6dof.mjs";

let fails = 0;
const ok = (l, c, n = "") => { if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${l}${n ? "   " + n : ""}`); };
const HERE = path.dirname(fileURLToPath(import.meta.url));
const near = (a, b, e = 1e-9) => Math.abs(a - b) <= e;

console.log("1  THE CONSTANTS");
ok("the gate is 8, the room line 10 m, the classes ROOM, GRAZES, LEAVES, BOXED in order, frozen", K.GATE_N === 8 && K.ROOM_M === 10 && JSON.stringify(K.CLASSES) === '["ROOM","GRAZES","LEAVES","BOXED"]' && Object.isFrozen(K.CLASSES));
ok("the files are HELD22, HELD23 and HELD25 with their first seeds, frozen", JSON.stringify(K.FILES.map((x) => [x.set, x.file, x.first])) === JSON.stringify([["held22", "brain/subAvoidMissionHeld22.jsonl", 20181], ["held23", "brain/subAvoidMissionHeld23.jsonl", 20241], ["held25", "brain/subAvoidStuckHeld25.jsonl", 20301]]) && Object.isFrozen(K.FILES));

console.log("2  THE MARGIN");
const R = { x0: 0, x1: 100, y0: -10, y1: 10 }, calls = [];
const arcE = (x, y, hc, h, k, V) => { calls.push([x, y, hc, h, k, V]); return [x + k, y]; };
ok("the margin is the smallest distance to a side over the arc: 50 m in and 5 m off the south-east corner side", near(K.margin(50, 5, 0, 0, arcE, R), 5) && near(K.margin(50, 0, 0, 0, arcE, R), 10) && near(K.margin(50, -3, 0, 0, arcE, R), 7));
ok("it is negative when the arc leaves: from x = 90 the arc reaches 115", near(K.margin(90, 0, 0, 0, arcE, R), -15));
ok("each of the four sides counts (west, east, south, north)", near(K.margin(3, 0, 0, 0, (x, y) => [x, y], R), 3) && near(K.margin(97, 0, 0, 0, (x, y) => [x, y], R), 3) && near(K.margin(50, -8, 0, 0, (x, y) => [x, y], R), 2) && near(K.margin(50, 9, 0, 0, (x, y) => [x, y], R), 1));
calls.length = 0; K.margin(1, 2, 0.3, 0.4, arcE, R);
ok("the arc is asked for the whole seconds 0 to 25 (26 calls), from the position, the current heading and the offset heading, at the rule's cruise speed", calls.length === 26 && calls[0][4] === 0 && calls[25][4] === 25 && calls.every((c) => c[0] === 1 && c[1] === 2 && c[2] === 0.3 && c[3] === 0.4 && c[5] === N.CRUISE));
ok("the last second matters: an arc that leaves only at k = 25 has a negative margin", K.margin(75.5, 0, 0, 0, arcE, R) < 0 && K.margin(74.5, 0, 0, 0, arcE, R) > 0);
ok("the region defaults to the field's", near(K.margin(200, 0, 0, 0, (x, y) => [x, y]), Math.min(200 - N.REGION.x0, N.REGION.x1 - 200, -N.REGION.y0, N.REGION.y1)));

console.log("3  THE BEST MARGIN");
const p = { x: 1, y: 2, t: 3, hc: 0.4, h0: 1 }, sc = { obstacles: ["o"], minDepth: 7 }, seen = [];
const arcH = (x, y, hc, h) => [400 + 40 * (h - 1), 0];
const clearOnly = (idxs) => (x, y, t, hc, h, ob, md, o) => { seen.push({ x, y, t, hc, h, ob, md, o }); return !idxs.some((i) => near(h, 1 + AV.OFFSETS[i])); };
const exp = (idxs) => Math.max(...idxs.map((i) => 40 - 40 * AV.OFFSETS[i]));
ok("the best margin is the largest over the offsets that clear (here the third and the seventh offsets; the margin falls with the offset, so the more negative offset wins)", near(K.bestMargin(p, sc, clearOnly([2, 6]), arcH), exp([2, 6])) && near(K.bestMargin(p, sc, clearOnly([6, 2]), arcH), exp([2, 6])));
ok("a refused offset is never counted: with only the widest offsets clear the margin is theirs (and the +90 degree offset alone is below the +15 degree one alone)", near(K.bestMargin(p, sc, clearOnly([10, 11]), arcH), exp([10, 11])) && K.bestMargin(p, sc, clearOnly([10]), arcH) < K.bestMargin(p, sc, clearOnly([0]), arcH) && near(K.bestMargin(p, sc, clearOnly([10]), arcH), exp([10])));
ok("no offset clearing is -Infinity", K.bestMargin(p, sc, () => true, arcH) === -Infinity);
seen.length = 0; K.bestMargin(p, sc, clearOnly([0]), arcH);
ok("every offset of the fan is asked once, at the plan's heading plus the offset, from the state, the current heading, the mission's obstacles and depth, ships and statics on and the edge OFF", seen.length === 12 && seen.every((c, i) => near(c.h, 1 + AV.OFFSETS[i]) && c.x === 1 && c.y === 2 && c.t === 3 && c.hc === 0.4 && c.ob === sc.obstacles && c.md === 7 && JSON.stringify(c.o) === '{"ships":true,"statics":true,"edge":false}'));

console.log("4  THE CLASSES AND THE TALLY");
ok("classOf: 10 is ROOM, just under is GRAZES, 0 is GRAZES, just under 0 is LEAVES, -Infinity and NaN are BOXED", K.classOf(10) === "ROOM" && K.classOf(1e9) === "ROOM" && K.classOf(9.999) === "GRAZES" && K.classOf(0) === "GRAZES" && K.classOf(-0.001) === "LEAVES" && K.classOf(-500) === "LEAVES" && K.classOf(-Infinity) === "BOXED" && K.classOf(NaN) === "BOXED");
const row = (cls, o = {}) => ({ cls, reproduced: true, ...o });
const n = (cls, k) => Array.from({ length: k }, () => row(cls));
ok("8 in a class opens the gate for it; 7 does not", K.tally([...n("LEAVES", 8), ...n("ROOM", 7)]).opens && K.tally([...n("LEAVES", 8), ...n("ROOM", 7)]).top === "LEAVES" && !K.tally([...n("LEAVES", 7), ...n("ROOM", 7), ...n("BOXED", 1)]).opens && K.GATE_N === 8);
ok("the tally counts classes, skips exits with no stuck tick and names the largest", (() => { const t = K.tally([row("BOXED"), row("BOXED"), row("GRAZES"), row(null)]); return t.counts.BOXED === 2 && t.counts.GRAZES === 1 && t.counts.ROOM === 0 && t.counts.LEAVES === 0 && t.total === 3 && t.top === "BOXED" && !t.opens; })());
ok("ties go to the earlier class; nothing is a closed gate; not-reproduced is counted", K.tally([row("GRAZES"), row("LEAVES")]).top === "GRAZES" && K.tally([row("LEAVES"), row("GRAZES")]).top === "GRAZES" && !K.tally([]).opens && K.tally([row("ROOM", { reproduced: false }), row("ROOM")]).notReproduced === 1 && K.tally([row("ROOM")]).notReproduced === 0);

console.log("5  ONE EXIT");
const dt = S.DT, mission = { seed: 1, scenario: sc };
const fake = (status, ticks, nn, stuckFrom, x = 10) => (pilot, m, arm, o) => { for (let i = 0; i < nn; i++) o.onTick({ tick: i, x: x + i, y: 20, hc: 0.1, h0: 0.2, choice: { stuck: i >= stuckFrom } }); return { status, ticks }; };
const cflt = () => false, arcI = (x, y, hc, h) => [200, 0];
const a1 = K.auditOne({ set: "held22", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 650), cflt, arcI);
ok("the stuck ticks of the last 300 are counted; the exit's best margin and class follow the answers", a1.stuck === 50 && near(a1.best, 140) && a1.cls === "ROOM" && a1.set === "held22" && a1.seed === 1 && a1.reproduced);
const a2 = K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 100), () => true, arcI);
ok("stuck ticks outside the window are not counted (300 in it); nothing clearing is BOXED with best -Infinity", a2.stuck === 300 && a2.cls === "BOXED" && a2.best === -Infinity);
ok("an exit with no stuck tick in the window has class null and best null", (() => { const r = K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 9999), cflt, arcI); return r.stuck === 0 && r.cls === null && r.best === null; })());
ok("the exit's best is the LARGEST over its stuck ticks: positions drift from x = 10 to 29, the margin is x + 40 (west side), the best is the last tick's 69", near(K.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, fake("left", 20, 20, 0), cflt, (x) => [x, 0]).best, 69));
ok("reproduced needs the status left and the recorded tick count", a1.reproduced && !K.auditOne({ set: "s", seed: 1, ticks: 701 }, mission, fake("left", 700, 700, 0), cflt, arcI).reproduced && !K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("collided", 700, 700, 0), cflt, arcI).reproduced);
ok("one stuck tick in the window is enough: the exit has a class and a best margin", (() => { const r = K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 699), cflt, arcI); return r.stuck === 1 && r.cls === "ROOM" && near(r.best, 140); })());
ok("each stuck tick is asked at its own time (tick times the step) and position", (() => { const ts = [], xs = []; K.auditOne({ set: "s", seed: 1, ticks: 700 }, mission, fake("left", 700, 700, 698), (x, y, t) => { ts.push(t); xs.push(x); return false; }, arcI); return ts.length === 2 * 12 && near(ts[0], 698 * dt) && near(ts[12], 699 * dt) && xs[0] === 698 + 10 && xs[12] === 699 + 10; })());
ok("a flight shorter than the window uses all its ticks", K.auditOne({ set: "s", seed: 1, ticks: 40 }, mission, fake("left", 40, 40, 0), cflt, arcI).stuck === 40);
ok("the classes are reached end to end: a margin of 5 is GRAZES, -5 LEAVES", K.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, fake("left", 20, 20, 0), cflt, () => [N.REGION.x1 - 5, 0]).cls === "GRAZES" && K.auditOne({ set: "s", seed: 1, ticks: 20 }, mission, fake("left", 20, 20, 0), cflt, () => [N.REGION.x1 + 5, 0]).cls === "LEAVES");

console.log("6  THE COMMAND");
const run = (argv, io = {}) => { const o = [], e = []; const code = K.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), ...io }); return { code, out: o.join("\n"), err: e.join("\n") }; };
const rec = (arm, status, seed, ticks = 100) => ({ arm, status, seed, ticks });
const lines = (arr) => arr.map((r) => JSON.stringify(r)).join("\n") + "\n";
const files = { "brain/subAvoidMissionHeld22.jsonl": lines([rec(A.DESIGNATED, "left", 100, 700), rec(A.DESIGNATED, "complete", 101), rec("other", "left", 102)]), "brain/subAvoidMissionHeld23.jsonl": lines([rec(A.DESIGNATED, "left", 200, 700)]), "brain/subAvoidStuckHeld25.jsonl": lines([rec(A.DESIGNATED, "left", 300, 700)]) };
const seedOf = (first) => (first === 20181 ? 100 : first === 20241 ? 200 : 300);
const missions = (first) => ({ placed: [{ seed: seedOf(first), scenario: { obstacles: [], minDepth: 0 } }] });
const r1 = run([], { read: (q) => files[q], fly: fake("left", 700, 700, 650), missions, conflict: cflt, arc: () => [N.REGION.x1 + 5, 0] });
ok("three injected exits: the table, the class counts, the largest class and a closed gate under 8", r1.code === 0 && /DIRECTION AUDIT \(post hoc\): 3 of 3 exits of avoid@2\.5 in HELD22, HELD23 and HELD25 were stuck on a tick of the last 10 s/.test(r1.out) && /^  held22    100 LEAVES     50     -5\.0 yes$/m.test(r1.out) && /^  held25    300 LEAVES/m.test(r1.out) && /ROOM 0, GRAZES 0, LEAVES 3, BOXED 0 of 3/.test(r1.out) && /largest class LEAVES with 3 \(the gate: a class with at least 8\): STEP 2 STAYS CLOSED$/m.test(r1.out));
ok("an exit with no stuck tick is not listed", /^DIRECTION AUDIT \(post hoc\): 0 of 3 exits/m.test(run([], { read: (q) => files[q], fly: fake("left", 700, 700, 9999), missions, conflict: cflt, arc: arcI }).out));
const many = { "brain/subAvoidMissionHeld22.jsonl": lines(Array.from({ length: 8 }, (_, i) => rec(A.DESIGNATED, "left", 400 + i, 700))), "brain/subAvoidMissionHeld23.jsonl": "", "brain/subAvoidStuckHeld25.jsonl": "" };
ok("eight exits in one class open the gate and say for which class", /STEP 2 OPENS for GRAZES$/m.test(run([], { read: (q) => many[q], fly: fake("left", 700, 700, 0), conflict: cflt, arc: () => [N.REGION.x1 - 5, 0], missions: () => ({ placed: Array.from({ length: 8 }, (_, i) => ({ seed: 400 + i, scenario: sc })) }) }).out));
const nr = run([], { read: (q) => files[q], fly: fake("collided", 700, 700, 650), missions, conflict: cflt, arc: arcI });
ok("a flight that does not reproduce says NO and is counted in the last line; one that does is not named", /^  held22 .* NO$/m.test(nr.out) && /; 3 flight\(s\) did NOT reproduce their record/.test(nr.out) && !/did NOT/.test(r1.out) && /; 1 flight\(s\) did NOT reproduce their record/.test(run([], { read: (q) => files[q], fly: (() => { let k = 0; return (...a) => fake(k++ ? "left" : "collided", 700, 700, 650)(...a); })(), missions, conflict: cflt, arc: arcI }).out));
const bad = (io) => run([], io);
ok("an argument, an unreadable file or a missing mission is refused with exit 2 and a message", run(["x"]).code === 2 && /takes no arguments/.test(run(["x"]).err) && bad({ read: () => { throw new Error("n"); } }).code === 2 && /cannot read brain\/subAvoidMissionHeld22\.jsonl/.test(bad({ read: () => { throw new Error("n"); } }).err) && /cannot read brain\/subAvoidStuckHeld25\.jsonl/.test(bad({ read: (q) => { if (/Stuck/.test(q)) throw new Error("n"); return files[q]; }, fly: fake("left", 700, 700, 0), missions, conflict: cflt, arc: arcI }).err) && /seed 100 of held22 is not among the placed missions/.test(bad({ read: (q) => files[q], fly: fake("left", 700, 700, 0), missions: () => ({ placed: [] }) }).err) && bad({ read: (q) => files[q], fly: fake("left", 700, 700, 0), missions: () => ({ placed: [] }) }).code === 2);
const asked = []; run([], { read: (q) => files[q], fly: fake("left", 700, 700, 0), conflict: cflt, arc: arcI, missions: (f, nn) => { asked.push([f, nn]); return missions(f); } });
ok("the missions are asked for from each set's first seed, 60 of them", JSON.stringify(asked) === "[[20181,60],[20241,60],[20301,60]]");
const cli = path.join(HERE, "subAvoidDirectionAudit.mjs"), real = spawnSync(process.execPath, [cli], { encoding: "utf8", timeout: 120000 });
ok("the real records: 12 of 26 exits stuck, ROOM 0, GRAZES 1, LEAVES 11, BOXED 0, STEP 2 OPENS for LEAVES, every flight reproduced (a child process)", real.status === 0 && /12 of 26 exits of avoid@2\.5/.test(real.stdout) && /ROOM 0, GRAZES 1, LEAVES 11, BOXED 0 of 12/.test(real.stdout) && /STEP 2 OPENS for LEAVES$/m.test(real.stdout) && !/ NO$/m.test(real.stdout) && !/did NOT/.test(real.stdout), real.stdout.split("\n").slice(-3).join("|"));
ok("a child process with an argument exits 2", spawnSync(process.execPath, [cli, "--x"], { encoding: "utf8" }).status === 2);
const imp = spawnSync(process.execPath, ["-e", `import(${JSON.stringify(new URL("./subAvoidDirectionAudit.mjs", import.meta.url).href)})`], { encoding: "utf8", timeout: 60000 });
ok("importing the audit runs nothing and prints nothing", imp.status === 0 && imp.stdout === "" && imp.stderr === "");

console.log(fails === 0 ? "\nall checks pass" : `\n${fails} FAILED`);
process.exitCode = fails === 0 ? 0 : 1;
