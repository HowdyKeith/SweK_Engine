#!/usr/bin/env node
// WebGLEngine/tools/ship/subGoalRuleStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node tools/ship/subGoalRuleStudy-selfcheck.mjs
// FOLLOW-UP 44 of brain/SUB_FIELD_NAV_WIP.md: the rule by hand, the option that changes nothing when it is absent, the seas, the judgements by hand, the command, and (once flown) the recorded flights.
// SABOTAGES (2026-12-23, 14, each in a copy, restored and compared by checksum; all red): N1 40 m exclusive, N2 distance along x only: the rule row | N3 the height not handed on, N5 the rule on both arms: the flight rows |
//   N4 the reading ahead ignored: the depth row | N6 seeds not filtered: the seas | N7 one-sided test, N8 groundings free, N9 gained and lost exchanged, N10 robust without groundings, N13 R4 at 45: the judgements |
//   N11 a second write, N12 --write shows the read, N14 a bad path unsaid: the command. Four more after the read, for rows added then: N15 an ending dropped, N16 a band edge: their rows | N17, N18 the height without a rule, its edge: brain/subTerrain3dNav-selfcheck.mjs
"use strict";
import fs from "node:fs";
import * as G from "./subGoalRuleStudy.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as R from "../../brain/subRoughFloor.mjs";
import { pilot } from "./subTerrainStudy.mjs";
import { endGaps } from "./subRoughFloorStudy.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("\n1. the rule");
ok("the registered numbers: 3 m within 40 m of the goal; bars 8, 2, 3, 2, 5 percent; R1 8, R2 3, R4 48, R5 1", same(G.GOAL_RULE, { within: 40, altitude: 3 }) && same(G.BARS, { gain: 8, ground: 2, noiseReach: 3, noiseGround: 2, p: 0.05, r1: 8, r2: 3, r4: 48, r5: 1 }));
const goal = { x: 100, y: 0 };
ok("10 m far from the goal, 3 m from exactly 40 m in, measured in plan both ways", T.heightToHold(G.GOAL_RULE, goal, 59.9, 0) === 10 && T.heightToHold(G.GOAL_RULE, goal, 60, 0) === 3 && T.heightToHold(G.GOAL_RULE, goal, 100, -40) === 3 && T.heightToHold(G.GOAL_RULE, goal, 100, 40.1) === 10);
ok("no rule: 10 m everywhere", T.heightToHold(null, goal, 100, 0) === 10 && T.ALTITUDE === 10);
const slope = (x) => 30 - 0.1 * x;
ok("the depth target is the goal's depth or the shallower of the two readings less that height", T.depthTarget("any+floor", slope, [], 0, 0, 0, 50, 3).depth === 25 && T.depthTarget("any+floor", slope, [], 0, 0, 0, 50).depth === 18 && T.depthTarget("any+floor", slope, [], 0, 0, 0, 12, 3).depth === 12 && T.depthTarget("any", slope, [], 0, 0, 0, 50, 3).depth === 50);

console.log("\n2. the seas and the flight");
ok("HELD44 is the first 60 clear seeds from 44001: 44108 is the last, 27 goals under 10 m; DEV the 17 clear seeds of 1 to 30", G.SETS.held44.length === 60 && G.SETS.held44[0] >= 44001 && G.SETS.held44[59] === 44108 && G.SETS.held44.filter((s) => endGaps(s).goal < 10).length === 27 && G.SETS.dev.length === 17 && G.SETS.dev[16] <= 30);
ok("every one of them starts and ends at least 3 m above the floor, and none between was passed over", G.SETS.held44.every((s) => endGaps(s).start >= 3 && endGaps(s).goal >= 3) && same(G.clearSeeds(44001, 5), G.SETS.held44.slice(0, 5)));
const low = G.SETS.dev.find((s) => endGaps(s).goal < 5), high = G.SETS.dev.find((s) => endGaps(s).goal > 20), bare = ({ arm, goalGap, ...r }) => r;
const a = G.fly(pilot, low, G.OLD, "exact"), b = G.fly(pilot, low, G.NEW, "exact"), c = G.fly(pilot, high, G.OLD, "exact"), d = G.fly(pilot, high, G.NEW, "exact");
ok("the old arm is FOLLOW-UP 34's flight, unchanged", same(bare(a), bare(R.flyRough(pilot, low, "any+floor", "exact"))) && a.arm === "any+floor");
ok("the rule changes the flight to a low goal and leaves the flight to a high one as it was", !same(bare(a), bare(b)) && same(bare(c), bare(d)) && b.arm === "any+floor+goal", `goal ${endGaps(low).goal.toFixed(1)} m up: ${a.status} -> ${b.status}`);
ok("an unknown arm is refused by name", (() => { try { G.fly(pilot, low, "any+3d", "exact"); return false; } catch (e) { return /any\+3d/.test(e.message); } })());
const two = G.evaluate(pilot, [low, high]); ok("evaluate goes seed, condition, arm", two.length === 8 && same(two.map((r) => [r.seed, r.condition, r.arm]).slice(0, 5), [[low, "exact", G.OLD], [low, "exact", G.NEW], [low, "noisy", G.OLD], [low, "noisy", G.NEW], [high, "exact", G.OLD]]));

console.log("\n3. the judgements, by hand");
ok("the sign test: 5 to 0 is 0.0625, 6 to 0 is 0.03125, 8 to 1 is 20/512, none is 1", G.signTest(5, 0) === 0.0625 && G.signTest(0, 6) === 0.03125 && Math.abs(G.signTest(8, 1) - 20 / 512) < 1e-15 && G.signTest(0, 0) === 1 && G.signTest(3, 3) === 1);
/** 60 flights an arm and condition: the first `r` reached, the next `g` grounded, the rest timed out; `from` shifts which seeds. */
const make = (spec) => { const out = []; for (const [cond, arm, r, g, from = 0] of spec) for (let i = 0; i < 60; i++) { const k = (i - from + 60) % 60, status = k < r ? "reached" : k < r + g ? "grounded" : "timeout"; out.push({ seed: i, condition: cond, arm, status, reached: status === "reached", t: 100, path: 1, minFloor: 1, goalGap: 5 }); } return out; };
const J = (o, w, x = w) => G.judge(make([["exact", G.OLD, ...o], ["exact", G.NEW, ...w], ["noisy", G.OLD, ...o], ["noisy", G.NEW, ...x]]));
ok("RULE HELPS at exactly 8 more and 2 more groundings, not at 7 or at 3", J([40, 3], [48, 5]).helps && !J([40, 3], [47, 5]).helps && !J([40, 3], [48, 6]).helps);
ok("PAIRED at 6 to 0, not at 5 to 0, and not when the old arm has the lead", J([40, 3], [46, 3]).paired && !J([40, 3], [45, 3]).paired && !J([46, 3], [40, 3]).paired);
ok("gained and lost are the seeds, by name", same(J([3, 0], [3, 0, 1]).exact.gained, [3]) && same(J([3, 0], [3, 0, 1]).exact.lost, [0]));
ok("NOISE-ROBUST at 3 fewer and 2 more groundings, not at 4 or at 3", J([40, 3], [50, 1], [47, 3]).robust && !J([40, 3], [50, 1], [46, 3]).robust && !J([40, 3], [50, 1], [47, 4]).robust);
const e1 = G.expectations(J([40, 12], [48, 9])).map((r) => r[2]), e2 = G.expectations(J([40, 13], [47, 9])).map((r) => r[2]);
ok("R1 to R6 at their edges", same(e1, [true, true, true, true, true, true]) && same(e2, [false, false, false, false, true, true]), `${e1} / ${e2}`);
ok("two lost seeds miss R5", G.expectations(J([40, 3], [50, 3, 2]))[4][2] === false && G.expectations(J([40, 3], [50, 3, 1]))[4][2] === true);

const mixed = ["reached", "reached", "grounded", "collided", "left", "timeout", "crushed"].map((status, i) => ({ status, reached: status === "reached", t: 10 + 10 * i, minFloor: i }));
ok("a cell counts each ending once, an unlisted one as other, times over arrivals, floor gaps over all", same(G.cell(mixed), { n: 7, reached: 2, grounded: 1, collided: 1, left: 1, timeout: 1, other: 1, time: 15, minFloor: 3 }));
const L = G.lines([[3, true], [6, false], [9.9, true], [10, true]].flatMap(([goalGap, hit], i) => R.CONDITIONS.flatMap((condition) => G.ARMS.map((arm) => ({ seed: i, condition, arm, status: hit || arm === G.NEW ? "reached" : "timeout", reached: hit || arm === G.NEW, t: 1, path: 1, minFloor: 1, goalGap }))))).L.join("\n");
ok("the printed bands are 3 to 6, 6 to 10 and 10 up, each goal in one", /3 to 6 m above the floor: any\+floor 1\/1, any\+floor\+goal 1\/1/.test(L) && /6 to 10 m: any\+floor 1\/2, any\+floor\+goal 2\/2/.test(L) && /10 m or more: any\+floor 1\/1/.test(L));

console.log("\n4. the command");
const run = (argv, io = {}) => { const o = [], e = [], w = []; const code = G.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (f, t) => w.push([f.replace(/\\/g, "/"), t]), flights: (s) => s.flatMap((seed) => R.CONDITIONS.flatMap((condition) => G.ARMS.map((arm) => ({ seed, condition, arm, status: "reached", reached: true, t: 1, path: 1, minFloor: 1, goalGap: 5 })))), exists: () => false, ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
ok("unknown set, seeds and argument are refused by name", run(["--set", "held34"]).code === 2 && run(["--set"]).code === 2 && run(["--seeds", "0"]).code === 2 && /"--bogus"/.test(run(["--bogus"]).e));
ok("--write needs the whole of held44", run(["--write"]).code === 2 && run(["--set", "held44", "--seeds", "3", "--write"]).code === 2);
ok("a second write is refused", run(["--set", "held44", "--write"], { exists: () => true }).code === 2);
const w = run(["--set", "held44", "--write"]); ok("--write writes 240 flights and shows none of them", w.code === 0 && w.w.length === 1 && w.w[0][0].endsWith("/" + G.OUT) && w.w[0][1].trim().split("\n").length === 240 && !/reached \d|HELPS/.test(w.o), w.o);
ok("the read scores R1 to R6; DEV does not", (run(["--set", "held44"]).o.match(/forecast/g) || []).length === 6 && !/forecast/.test(run([]).o) && !/forecast/.test(run(["--set", "held44", "--seeds", "4"]).o));
ok("a path that is not finite is said out loud", /NOT WEIGHED/.test(run([], { flights: () => [{ seed: 1, condition: "exact", arm: G.OLD, status: "left", path: NaN, minFloor: 1, goalGap: 5 }] }).o));

const file = new URL("../../" + G.OUT, import.meta.url);
if (fs.existsSync(file)) {
    console.log("\n5. the recorded flights");
    const F = fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)), again = [0, 77, 154, 231].map((i) => { const r = F[i], { set, ...x } = r; return same(JSON.parse(JSON.stringify(G.fly(pilot, r.seed, r.arm, r.condition))), x); });
    ok("240 flights over the registered seeds, and four of them fly again to the byte", F.length === 240 && same([...new Set(F.map((r) => r.seed))], [...G.SETS.held44]) && again.every(Boolean));
    const j = G.judge(F), e = j.exact;
    ok("as read on 2026-12-23: 33 and 45 of 60, 12 and 0 timeouts, 10 groundings each, 12 gained and none lost, the same with noise; R4 alone missed", e.old.reached === 33 && e.new.reached === 45 && e.old.timeout === 12 && e.new.timeout === 0 && e.old.grounded === 10 && e.new.grounded === 10 && e.gained.length === 12 && e.lost.length === 0 && j.noisy.new.reached === 45 && j.helps && j.paired && j.robust && same(G.expectations(j).map((r) => r[2]), [true, true, true, false, true, true]));
}
console.log(fails ? `\n[subGoalRuleStudy-selfcheck] ${fails} of ${n} FAILED` : `\n[subGoalRuleStudy-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
