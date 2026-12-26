// WebGLEngine/tools/ship/bomberSecondPassPhase-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberSecondPassPhase.mjs (docs/BOMBER-SECOND-PASS-PHASE.md).
// Run: node tools/ship/bomberSecondPassPhase-selfcheck.mjs      (~1.1-2.7 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
//   1 THE NUMBERS and the registration says the same   2 THE ANGLE OFF THE TAIL in the bomber's frame   3 THE PHASE   4 THREE FIGHTS (seed 9)   5 THE READINGS, planted   6 THE COMMAND
// SABOTAGED 2026-12-08, before any fight of the round, each restored after:
//   W1 the angle measured in the world's frame, not the bomber's -> 1 red
//   W2 HELD and RELEASED swapped                                -> 2 red
//   W3 the tail's cone at 1.0 rad, not 0.6                       -> 2 red
//   W4 the readings' share at a half, not two thirds             -> 2 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberSecondPassPhase.mjs";
import * as ANG from "./bomberSecondPassAngle.mjs";
import * as BF from "../../brain/bomberFight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632]];
ok("!! seeds 701-732, fresh: none in any earlier bomber round's set", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 701 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the three firing arms of the angle round, the tail's cone 0.6 rad, the share two thirds", J(T.ARMS) === J(["behind", "high", "low"]) && T.ARMS.every((a) => ANG.ARMS.includes(a)) && T.TAIL_CONE === 0.6 && T.SHARE === 2 / 3);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SECOND-PASS-PHASE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 701-732/.test(note) && /NO CHANGE TO THE FIGHT/.test(note.replace(/\s+/g, " ")) && /at least two thirds/.test(note) && /more than 0\.6 rad off/.test(note));

console.log("\n2. THE ANGLE OFF THE TAIL (seed 9's bomber, heading 2.08 rad, nose 0.16 rad up)");
const st = BF.build(9, "head-on").arena.crafts[0].state, at = F.attitude(st), f = [Math.cos(at.heading), -Math.sin(at.heading)], ang = (d) => T.offTail(st, [st.pos[0] + d[0], st.pos[1] + d[1], st.pos[2] + d[2]]);
ok("!! measured from the bomber's body axis: dead astern along its track reads its pitch, dead ahead pi less it, beside it pi/2", Math.abs(ang([-100 * f[0], -100 * f[1], 0]) - at.pitch) < 1e-6 && Math.abs(ang([100 * f[0], 100 * f[1], 0]) - (Math.PI - at.pitch)) < 1e-6 && Math.abs(ang([100 * f[1], -100 * f[0], 0]) - Math.PI / 2) < 1e-6,
    J([ang([-100 * f[0], -100 * f[1], 0]), at.pitch]));
ok("a point 300 m above and 300 m behind is 45 degrees and more off the tail (the angle round's release), outside the cone", ang([-300 * f[0], -300 * f[1], 300]) > T.TAIL_CONE);

console.log("\n3. THE PHASE");
ok("never left: FIRST; left with offset 0: RETURNED; left and held: HELD; left and released: RELEASED", T.phaseOf(false, 300, "held") === "FIRST" && T.phaseOf(true, 0, "first") === "RETURNED" && T.phaseOf(true, 300, "held") === "HELD" && T.phaseOf(true, -300, "released") === "RELEASED");

console.log("\n4. THREE FIGHTS (seed 9)");
const three = T.ARMS.map((a) => T.flyArm(9, a));
ok("!! the first-pass check holds on seed 9", T.firstPass(three).length === 0, J(three.map((x) => x.leftAt)));
const hi = three[1].losses;
ok("!! seed 9 HIGH, as flown when this gate was written: a first-pass loss, then two returners lost RELEASED, both outside the tail's cone", J(hi.map((x) => [x.id, x.phase, x.outsideTail])) === J([[2, "FIRST", true], [4, "RELEASED", true], [3, "RELEASED", true]]), J(hi));
ok("every loss in the record is a trainer the tally calls destroyed", three.every((x) => x.losses.every((l) => x.fighters.find((y) => y.id === l.id).status === "destroyed")));
ok("BEHIND has no HELD or RELEASED loss; HIGH and LOW no RETURNED", three[0].losses.every((x) => x.phase === "FIRST" || x.phase === "RETURNED") && three.slice(1).every((x) => x.losses.every((l) => l.phase !== "RETURNED")));

console.log("\n5. THE READINGS (planted)");
const loss = (phase, outsideTail) => ({ id: 2, t: 100, phase, returned: true, range: 200, angle: outsideTail ? 1 : 0.2, above: 0, outsideTail });
const plant = (high, low) => T.ARMS.map((a) => ({ seed: 1, arm: a, t: 400, bomberStatus: "airborne", leftAt: [null, 1, 2], fighters: [], losses: a === "high" ? high : a === "low" ? low : [loss("RETURNED", false)] }));
let R = T.reading(plant([loss("HELD", true), loss("HELD", true), loss("RELEASED", false), loss("FIRST", false)], [loss("RELEASED", true), loss("RELEASED", false), loss("HELD", false)]));
ok("HIGH 2 of 3 second-pass losses held and outside -> STOPPED ON THE APPROACH, OUTSIDE THE TAIL'S CONE (the first-pass loss is not counted)", R.high.where === "STOPPED ON THE APPROACH" && R.high.tail === "OUTSIDE THE TAIL'S CONE", J(R.high));
ok("LOW 2 of 3 released, 1 of 3 outside -> STOPPED IN THE RUN, NOT SHOWN", R.low.where === "STOPPED IN THE RUN" && R.low.tail === "NOT SHOWN", J(R.low));
R = T.reading(plant([loss("HELD", true), loss("RELEASED", true)], []));
ok("one of each -> BOTH; no second-pass losses -> BOTH and NOT SHOWN", R.high.where === "BOTH" && R.low.where === "BOTH" && R.low.tail === "NOT SHOWN" && R.void.length === 0);

console.log("\n6. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberSecondPassPhase.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-second-pass-phase.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-second-pass-phase.json")));
ok("it flies the angle round's arena, imported, not a copy", /ANG\.armArena\(seed, arm\)/.test(src) && !/function armArena/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
