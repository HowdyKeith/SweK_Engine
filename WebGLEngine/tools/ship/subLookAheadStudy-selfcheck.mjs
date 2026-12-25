#!/usr/bin/env node
// WebGLEngine/tools/ship/subLookAheadStudy-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
// Run: node tools/ship/subLookAheadStudy-selfcheck.mjs
// FOLLOW-UP 45 of brain/SUB_FIELD_NAV_WIP.md: the readings by hand, the option that changes nothing at 20 m, the seas, the judgements by hand, the command, and (once flown) the recorded flights.
// SABOTAGES (2026-12-23, 19, each in a copy, restored and compared by checksum; all red): N1 the last reading left out, N2 past the goal, N3 the first 20 m cut at the goal too, N4 only the last reading, N5 the heading mirrored: the rows on the readings |
//   N6, N7 the look not handed on, N8 no goal rule: the flight rows | N9 groundings free, N10 the longer look on a tie, N12 robust without groundings, N13 L4 one-sided, N18 gained and lost exchanged: the judgements | N14 a second write, N15 --write shows the read,
//   N16 a bad path unsaid: the command | N17 the seas from 44001: the seas | N11 the added time over lost arrivals too: 0 RED at first; the row on the third arrival's 7 s was written for it, and it is red there |
//   N19 the lost seeds not printed: the row on the table
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import * as G from "./subLookAheadStudy.mjs";
import * as G44 from "./subGoalRuleStudy.mjs";
import * as T from "../../brain/subTerrain3dNav.mjs";
import * as R from "../../brain/subRoughFloor.mjs";
import { pilot } from "./subTerrainStudy.mjs";
import { endGaps } from "./subRoughFloorStudy.mjs";

let n = 0, fails = 0;
const ok = (name, c, d) => { n++; if (!c) fails++; console.log(`  ${c ? "PASS" : "FAIL"}  ${name}${d ? "   " + d : ""}`); }, same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

console.log("\n1. the readings");
ok("the registered numbers: 20, 40, 60, 80 m, look60 designated; bars 5, half, 5 percent, 5 s, 3, 2; L1 6, L2 2, L5 2, L6 1", same(G.LOOKS, { look20: 20, look40: 40, look60: 60, look80: 80 }) && G.OLD === "look20" && G.DESIGNATED === "look60" && same(G.BARS, { gain: 5, groundShare: 0.5, p: 0.05, cheap: 5, noiseReach: 3, noiseGround: 2, l1: 6, l2: 2, l5: 2, l6: 1 }));
const asked = [], flat = (x, y) => { asked.push([+x.toFixed(6), +y.toFixed(6)]); return 50; }, at = (...a) => { asked.length = 0; T.shallowestAhead(flat, ...a); return asked.map((p) => [...p]); };
ok("60 m is read at 0, 20, 40 and 60 m along the heading; 20 m at 0 and 20, and 20 m is what no number gives", same(at(5, 7, 0, 60), [[5, 7], [25, 7], [45, 7], [65, 7]]) && same(at(5, 7, 0, 20), [[5, 7], [25, 7]]) && same(at(5, 7, 0), [[5, 7], [25, 7]]));
ok("a heading of a quarter turn reads towards minus y, as the pilot's compass goes", same(at(0, 0, Math.PI / 2, 40), [[0, 0], [0, -20], [0, -40]]));
ok("never past the goal: 80 m with the goal 45 m off stops at 40, with it exactly 60 off at 60, with it 5 off the first 20 m stay", at(0, 0, 0, 80, 45).length === 3 && at(0, 0, 0, 80, 60).length === 4 && at(0, 0, 0, 80, 5).length === 2);
const wall = (x) => (x > 50 ? 15 : 40);
ok("the shallowest counts, wherever along the way it is: a wall 50 m off is seen at 60 m and not at 40, and one passed under stays seen", T.shallowestAhead(wall, 0, 0, 0, 60) === 15 && T.shallowestAhead(wall, 0, 0, 0, 40) === 40 && T.shallowestAhead((x) => (x > 10 && x < 30 ? 12 : 40), 0, 0, 0, 80) === 12);
ok("the depth target is that reading less the height, and the blind arm ignores it", T.depthTarget("any+floor", wall, [], 0, 0, 0, 38, 10, 60).depth === 5 && T.depthTarget("any+floor", wall, [], 0, 0, 0, 38, 10, 40).depth === 30 && T.depthTarget("any+floor", wall, [], 0, 0, 0, 38, 3, 60, 45).depth === 37 && T.depthTarget("any", wall, [], 0, 0, 0, 38, 10, 60).depth === 38);

console.log("\n2. the seas and the flight");
ok("HELD45 is the first 60 clear seeds from 45001: 45100 is the last, 23 goals under 10 m; DEV is FOLLOW-UP 44's 17; none of HELD44 is in it", G.SETS.held45.length === 60 && G.SETS.held45[59] === 45100 && G.SETS.held45.filter((s) => endGaps(s).goal < 10).length === 23 && same(G.SETS.dev, G44.SETS.dev) && !G.SETS.held45.some((s) => G44.SETS.held44.includes(s)));
const bare = ({ arm, set, ...r }) => r, H44 = fs.readFileSync(new URL("../../" + G44.OUT, import.meta.url), "utf8").trim().split("\n").map((l) => JSON.parse(l)), hit = H44.find((r) => r.arm === G44.NEW && r.condition === "exact" && r.grounded), fine = H44.find((r) => r.arm === G44.NEW && r.condition === "noisy" && r.reached && r.goalGap < 10), J1 = (x) => JSON.parse(JSON.stringify(x));
ok("look20 is FOLLOW-UP 44's new arm to the last bit, on two of its recorded flights", [hit, fine].every((r) => same(bare(J1(G.fly(pilot, r.seed, "look20", r.condition))), bare(r))));
const f60 = G.fly(pilot, hit.seed, "look60", "exact"); ok("60 m is another flight on a seed where 20 m struck the ridge, and it takes the goal rule along", !same(bare(J1(f60)), bare(hit)) && f60.arm === "look60" && !same(f60.path, G44.fly(pilot, hit.seed, G44.NEW, "exact").path), `seed ${hit.seed}: ${hit.status} -> ${f60.status}`);
const low = G.SETS.dev.find((s) => endGaps(s).goal < 5), ro = R.flyRough(pilot, low, "any+floor", "exact", { look: 60 }); ok("the goal rule is on in every arm", !same(bare(J1(G.fly(pilot, low, "look60", "exact"))).path, J1(ro).path));
ok("an unknown arm is refused by name", (() => { try { G.fly(pilot, low, "look50", "exact"); return false; } catch (e) { return /look50/.test(e.message); } })());
const two = G.evaluate(pilot, [low]); ok("evaluate goes seed, condition, arm", two.length === 8 && same(two.map((r) => [r.condition, r.arm]).slice(0, 5), [["exact", "look20"], ["exact", "look40"], ["exact", "look60"], ["exact", "look80"], ["noisy", "look20"]]));

console.log("\n3. the judgements, by hand");
/** 60 flights an arm and condition: the first `r` reached (from seed `from` on), the next `g` grounded, the rest collided; `t` the arrival time. */
const make = (spec) => spec.flatMap(([condition, arm, r, g, from = 0, t = 100]) => Array.from({ length: 60 }, (_, i) => { const k = (i - from + 60) % 60, status = k < r ? "reached" : k < r + g ? "grounded" : "collided"; return { seed: i, condition, arm, status, reached: status === "reached", t: status === "reached" ? t : null, path: 1, minFloor: 1, goalGap: 5 }; }));
const J = (o, d, { mid = d, far = d, noisy = d } = {}) => G.judge(make([["exact", "look20", ...o], ["exact", "look40", ...mid], ["exact", "look60", ...d], ["exact", "look80", ...far], ["noisy", "look20", ...o], ["noisy", "look40", ...mid], ["noisy", "look60", ...noisy], ["noisy", "look80", ...far]]));
ok("LOOKING HELPS at exactly 5 more and half the groundings, not at 4 or at one over half", J([40, 10], [45, 5]).helps && !J([40, 10], [44, 5]).helps && !J([40, 10], [45, 6]).helps);
ok("PAIRED at 6 to 0, not at 5 to 0, and not when the old arm has the lead", J([40, 9], [46, 3]).paired && !J([40, 9], [45, 3]).paired && !J([46, 3], [40, 3]).paired);
ok("CHEAP is the median added time where both arrive: 5 s is, 5.1 is not, and with no pair it is not", J([40, 9], [45, 3, 0, 105]).cheap && !J([40, 9], [45, 3, 0, 105.1]).cheap && !J([0, 9], [45, 3]).cheap);
ok("a seed only one arm arrives at has no added time: 3 old arrivals, 2 of them lost, leave the third's 7 s", G.against([1, 2, 3].map((seed) => ({ seed, reached: true, t: 100 })), [[1, null], [2, null], [3, 107]].map(([seed, t]) => ({ seed, reached: t !== null, t }))).added === 7);
ok("NOISE-ROBUST at 3 fewer and 2 more groundings, not at 4 or at 3", J([40, 9], [50, 1], { noisy: [47, 3] }).robust && !J([40, 9], [50, 1], { noisy: [46, 3] }).robust && !J([40, 9], [50, 1], { noisy: [47, 4] }).robust);
ok("the choice is the arm with most arrivals, the shorter look on a tie", J([40, 9], [50, 1], { mid: [49, 1], far: [51, 1] }).chosen === "look80" && J([40, 9], [50, 1], { mid: [50, 1], far: [50, 1] }).chosen === "look40" && J([50, 1], [50, 1]).chosen === "look20");
ok("gained and lost are the seeds, by name", same(J([3, 0], [3, 0, 1]).exact.look60.gained, [3]) && same(J([3, 0], [3, 0, 1]).exact.look60.lost, [0]));
const e1 = G.expectations(J([40, 6], [45, 2, 1], { mid: [42, 2], far: [47, 0] })).map((r) => r[2]), e2 = G.expectations(J([40, 5], [44, 3, 2, 106], { mid: [42, 2], far: [47, 0], noisy: [40, 3] })).map((r) => r[2]);
ok("L1 to L8 at their edges, all held and all missed", e1.every((x) => x === true) && e2.length === 8 && e2.every((x) => x === false), `${e1} / ${e2}`);
ok("look40 above look20 in groundings misses L4 too", G.expectations(J([40, 6], [45, 2], { mid: [42, 7] }))[3][2] === false);

const L = G.lines(make(R.CONDITIONS.flatMap((c) => G.ARMS.map((arm, i) => [c, arm, 40 + i, 9 - i, i])))).L;
ok("the printed table has a line for each arm under each condition, the lost seeds by name, and the verdict line", L.length === 11 && L[0] === "EXACT" && L[5] === "NOISY" && /^ {2}look60 {2}reached 42\/60 {2}grounded 7 .* gained 4 lost 2 \(0, 1\)/.test(L[3]) && /most arrivals: look80$/.test(L[10]), L[3]);

console.log("\n4. the command");
const run = (argv, io = {}) => { const o = [], e = [], w = []; const code = G.command(argv, { out: (m) => o.push(m), err: (m) => e.push(m), writeFile: (f, t) => w.push([f.replace(/\\/g, "/"), t]), flights: (s) => s.flatMap((seed) => R.CONDITIONS.flatMap((condition) => G.ARMS.map((arm) => ({ seed, condition, arm, status: "reached", reached: true, t: 1, path: 1, minFloor: 1, goalGap: 5 })))), exists: () => false, ...io }); return { code, o: o.join("\n"), e: e.join("\n"), w }; };
ok("unknown set, seeds and argument are refused by name", run(["--set", "held44"]).code === 2 && run(["--set"]).code === 2 && run(["--seeds", "0"]).code === 2 && /"--bogus"/.test(run(["--bogus"]).e));
ok("--write needs the whole of held45, and a second write is refused", run(["--write"]).code === 2 && run(["--set", "held45", "--seeds", "3", "--write"]).code === 2 && run(["--set", "held45", "--write"], { exists: () => true }).code === 2);
const w = run(["--set", "held45", "--write"]); ok("--write writes 480 flights and shows none of them", w.code === 0 && w.w.length === 1 && w.w[0][0].endsWith("/" + G.OUT) && w.w[0][1].trim().split("\n").length === 480 && !/reached \d|HELPS/.test(w.o), w.o);
ok("the read scores L1 to L8; DEV does not", (run(["--set", "held45"]).o.match(/forecast/g) || []).length === 8 && !/forecast/.test(run([]).o) && !/forecast/.test(run(["--set", "held45", "--seeds", "4"]).o));
ok("a path that is not finite is said out loud", /NOT WEIGHED/.test(run([], { flights: (s) => s.flatMap((seed) => R.CONDITIONS.flatMap((condition) => G.ARMS.map((arm) => ({ seed, condition, arm, status: "left", path: NaN, minFloor: 1, goalGap: 5 })))) }).o));

const file = new URL("../../" + G.OUT, import.meta.url);
if (fs.existsSync(file)) {
    console.log("\n5. the recorded flights");
    const F = fs.readFileSync(file, "utf8").trim().split("\n").map((l) => JSON.parse(l)), again = [1, 158, 315, 472].map((i) => { const { set, ...x } = F[i]; return same(J1(G.fly(pilot, x.seed, x.arm, x.condition)), x); });
    ok("480 flights over the registered seeds, and four of them fly again to the byte", F.length === 480 && same([...new Set(F.map((r) => r.seed))], [...G.SETS.held45]) && again.every(Boolean));
    const j = G.judge(F), e = j.exact, col = (k) => G.ARMS.map((a) => e[a][k]);
    ok("as read on 2026-12-23: 52, 56, 54, 55 of 60; groundings 6, 0, 0, 0; collisions 2, 4, 6, 5; LOOKING HELPS and PAIRED not held; look40 has most; L3 and L6 missed", same(col("reached"), [52, 56, 54, 55]) && same(col("grounded"), [6, 0, 0, 0]) && same(col("collided"), [2, 4, 6, 5]) && same(e.look60.lost, [45009, 45031, 45081]) && !j.helps && !j.paired && j.cheap && j.robust && j.chosen === "look40" && same(G.expectations(j).map((r) => r[2]), [true, true, false, true, true, false, true, true]));
}
console.log(fails ? `\n[subLookAheadStudy-selfcheck] ${fails} of ${n} FAILED` : `\n[subLookAheadStudy-selfcheck] all ${n} passed`);
process.exit(fails ? 1 : 0);
