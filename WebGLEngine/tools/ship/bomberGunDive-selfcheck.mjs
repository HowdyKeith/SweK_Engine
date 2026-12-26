// WebGLEngine/tools/ship/bomberGunDive-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberGunDive.mjs (docs/BOMBER-GUN-DIVE.md).
// Run: node tools/ship/bomberGunDive-selfcheck.mjs      (~2.5-4.5 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
//   1 THE NUMBERS and the registration   2 THE DIVE LAW, against the autopilot it replaces one channel of   3 SIX FIGHTS (seed 9)   4 THE READINGS, CHECKS AND VOIDS, planted   5 THE COMMAND
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   T1 K_GAMMA 0.5, not 1.5                                -> 3 red
//   T2 the line of sight's elevation with its sign flipped  -> 3 red
//   T3 the law also changes the throttle                    -> 2 red
//   T4 check 3 never voids                                  -> 1 red
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberGunDive.mjs";
import * as DS from "./bomberDiveShape.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932]];
ok("!! seeds 1001-1032, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 1001 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! K_GAMMA 1.5, gamma clamped to [-1.1, 0.3]; HIGH the dive-shape round's; DIVE +300/300 and DIVE-FAR +300/450 with the law; six arms; the bars; the shares a half and a quarter",
    T.K_GAMMA === 1.5 && J(T.GAMMA_LIMITS) === J([-1.1, 0.3]) && T.SHAPES.high === DS.SHAPES.high && T.SHAPES.dive.offset === 300 && T.SHAPES.dive.release === 300 && T.SHAPES["dive-far"].release === 450 &&
    typeof T.SHAPES.dive.runPilot === "function" && J(T.ARMS) === J(["high", "dive", "dive-far", "silent+high", "silent+dive", "silent+dive-far"]) && T.BARS === DS.BARS && T.DIVE_SHARE === 0.5 && T.CRASH_SHARE === 0.25);
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-GUN-DIVE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 1001-1032/.test(note) && /`K_GAMMA` = 1\.5/.test(note) && /clamped to \[-1\.1, \+0\.3\]/.test(note) && /released under \*\*450 m\*\*/.test(note) && /fewer than a quarter of the released trainers/.test(note.replace(/\s+/g, " ")));

console.log("\n2. THE DIVE LAW");
ok("the line-of-sight elevation: 45 degrees down at 300 m out and 300 m above; level ahead is 0; steep up is clamped to +0.3, straight down to -1.1",
    Math.abs(T.gammaCmdOf([0, 0, 800], [300, 0, 500]) + Math.PI / 4) < 1e-12 && T.gammaCmdOf([0, 0, 500], [400, 0, 500]) === 0 && T.gammaCmdOf([0, 0, 0], [10, 0, 500]) === 0.3 && T.gammaCmdOf([0, 0, 900], [1, 0, 0]) === -1.1);
const st = F.createState({ pos: [0, 0, 800], speed: 45, heading: 0 }), tgt = { altitude: 500, heading: 0.1, airspeed: 48 };
const bLow = { state: { pos: [300, 0, 500] } }, bLevel = { state: { pos: [300, 0, 800] } };
const auto = AF.pilot(st, tgt, [0, 0, 0]), dLow = T.diveLaw(bLow)(st, tgt, [0, 0, 0]), dLevel = T.diveLaw(bLevel)(st, tgt, [0, 0, 0]);
ok("!! ONE channel: roll, yaw and throttle are the autopilot's to the bit; only the pitch stick differs", dLow.roll === auto.roll && dLow.yaw === auto.yaw && dLow.throttle === auto.throttle && dLow.pitch !== auto.pitch, J({ auto, dLow }));
ok("!! a bomber 45 degrees below asks for the nose DOWN (far more stick forward than the autopilot's 4 m/s sink); one level ahead asks for about the trim", dLow.pitch < auto.pitch - 0.5 && Math.abs(dLevel.pitch - AF.guidance(st, tgt).stickTrim) < 0.05, J([dLow.pitch, auto.pitch, dLevel.pitch]));

console.log("\n3. SIX FIGHTS (seed 9)");
const six = T.ARMS.map((a) => T.flyArm(9, a)), ck = T.checks(six);
ok("!! check 1 holds on seed 9", DS.firstPass(six, T.ARMS).length === 0);
ok("checks 2 and 3 pass on seed 9: every arm dives, the law flies (no crash)", Object.values(ck).every((c) => c.dives && c.flies && c.crashed === 0), J(ck));
ok("!! HIGH here is the dive-shape round's HIGH", J(DS.flyArm(9, "high").fighters) === J(six[0].fighters));
ok("!! seed 9 as flown when this gate was written: DIVE's two returners fire 4 rounds each on the second pass and land 8 hits; HIGH's fire none; the dive runs faster than HIGH (70.3 m/s against 51.9)",
    J(six[1].fighters.map((x) => x.firedSecond)) === J([0, 4, 4]) && six[1].secondHits === 8 && six[0].fighters.every((x) => x.firedSecond === 0) && six[1].fighters[2].maxRunSpeed === 70.3 && six[0].fighters[2].maxRunSpeed === 51.9,
    J(six.slice(0, 2).map((f) => [f.secondHits, f.fighters.map((x) => [x.firedSecond, x.maxRunSpeed])])));

console.log("\n4. THE READINGS, CHECKS AND VOIDS (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: 20, backAt: 150, releasedAt: 160, firstSecondShot: null, firedSecond: 0, maxRunSpeed: 60, ...o });
const plant = (spec, crash = []) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 400, roundsHit: 0, secondHits: (spec[a] || {}).hit && i < spec[a].hit ? 1 : 0, bomberStatus: "airborne", losses: [],
    fighters: [1, 2, 3].map((id) => fx(id, { firedSecond: (spec[a] || {}).fire && i * 3 + id <= spec[a].fire ? 3 : 0, status: crash.includes(a) && id === 1 ? "crashed" : (spec[a] || {}).lost && i * 3 + id <= spec[a].lost ? "destroyed" : "airborne", killedAt: 170 })) })));
let R = T.reading(plant({ high: { lost: 30 }, dive: { fire: 10, hit: 6, lost: 22 }, "dive-far": { fire: 9, hit: 5, lost: 23 } }));
ok("DIVE at the bars -> all three readings; DIVE-FAR one short -> NOT SHOWN three times", J(Object.values(R.dive)) === J(["IT GETS TO FIRE", "IT HURTS THE BOMBER", "IT LIVES LONGER"]) && Object.values(R["dive-far"]).every((v) => v === "NOT SHOWN"), J(R.dive));
R = T.reading(plant({ high: { lost: 30 }, dive: { fire: 30, hit: 12, lost: 0 } }, ["silent+dive"]));
ok("!! check 3: a third of the silent DIVE's released trainers crashed -> DIVE is VOID however good its numbers; DIVE-FAR is read", Object.values(R.dive).every((v) => v === "VOID") && R.checks.dive.flies === false && R["dive-far"].fire === "NOT SHOWN", J(R.checks.dive));
ok("the top speed in the run is reported per arm", R.per.dive.medianMaxRunSpeed === 60);

console.log("\n5. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberGunDive.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-gun-dive.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-gun-dive.json")));
ok("it flies the dive-shape round's flyArm with its own shapes; brain/autopilotFlight.mjs is not edited by it", /DS\.flyArm\(seed, arm, DS\.SECONDS, SHAPES\)/.test(src) && !/fs\.writeFileSync\([^)]*autopilot/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
