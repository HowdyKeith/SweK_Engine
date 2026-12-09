// WebGLEngine/tools/ship/bomberDiveShape-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberDiveShape.mjs (docs/BOMBER-DIVE-SHAPE.md).
// Run: node tools/ship/bomberDiveShape-selfcheck.mjs      (~2 s; IT NEVER FLIES THE ROUND -- it flies seed 9 only, and reads no record of the round's)
//   1 THE NUMBERS and the registration says the same   2 THE RULE'S TWO NEW ARGUMENTS, planted   3 THE ARENA (seed 9)   4 THREE FIGHTS (seed 9)   5 THE READINGS, planted   6 THE COMMAND
// SABOTAGED 2026-12-09, before any fight of the round, each restored after:
//   V1 STEEPER's run pilot at vsMax 4 (no change)               -> 2 red
//   V2 SHORTER released at 300 m, not 150                      -> 2 red
//   V3 the run pilot used from the first leave, not from release -> 2 red
//   V4 reading 3 the wrong way                                   -> 1 red
"use strict";
import fs from "node:fs";
import { codeOnly } from "./sourceScan.mjs";   // v4943: the refusal row reads the CODE (comments and strings stripped), not the refusal message
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberDiveShape.mjs";
import * as ANG from "./bomberSecondPassAngle.mjs";
import * as AF from "../../brain/autopilotFlight.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }

console.log("1. THE NUMBERS");
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732]];
ok("!! seeds 801-832, fresh", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)));
ok("!! the shapes: HIGH +300/300 at the default sink 4 m/s, SHORTER +150/150 at 4, STEEPER +300/300 at 12; six arms, 400 s, the bars 10, 6, 8",
    J(T.SHAPES) === J({ high: { offset: 300, release: 300, vsMax: 4 }, shorter: { offset: 150, release: 150, vsMax: 4 }, steeper: { offset: 300, release: 300, vsMax: 12 } }) && AF.AUTOPILOT_FLIGHT.vsMax === 4 &&
    J(T.ARMS) === J(["high", "shorter", "steeper", "silent+high", "silent+shorter", "silent+steeper"]) && T.SECONDS === 400 && J(T.BARS) === J({ fire: 10, hurts: 6, lives: 8 }) && T.STEEP_VS === 12 && T.shapeOf("silent+steeper") === "steeper" && T.silentArm("silent+high"));
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-DIVE-SHAPE.md"), "utf8");
ok("the registration says the same", /Fresh seeds 801-832/.test(note) && /held at \*\*\+150 m\*\*, released under \*\*150 m\*\*/.test(note) && /`vsMax` 12 m\/s instead of 4/.test(note) && /at least 10 more trainers/.test(note) && /at least 6 more of 32/.test(note) && /at least 8 fewer returners/.test(note));

console.log("\n2. THE RULE'S TWO NEW ARGUMENTS (a planted bomber at 500 m)");
const bomber = { state: { pos: [0, 0, 500] } }, calls = [], P = (tag) => (s, t) => { calls.push([tag, t.altitude]); return {}; };
const walk = (args, route) => { calls.length = 0; const w = ANG.heightRule(P("own"), bomber, ...args); for (const p of route) w({ pos: p }, { altitude: 111 }, [0, 0, 0]); return J(calls); };
const route = [[400, 0, 500], [-900, 0, 500], [-250, 0, 650], [-120, 0, 640]];   // in, out, under 300 horizontal, under 150 horizontal
ok("the defaults are the angle round's rule: released under |offset|, its own pilot throughout", walk([300], route) === J([["own", 111], ["own", 800], ["own", 111], ["own", 111]]));
ok("SHORTER's release distance: +150 m, held until under 150 m horizontally", walk([150, 600, 150], route) === J([["own", 111], ["own", 650], ["own", 650], ["own", 111]]));
const steer = []; const w = ANG.heightRule(P("own"), bomber, 300, 600, 300, (s, t) => { steer.push(t.altitude); return {}; }); calls.length = 0;
for (const p of route) w({ pos: p }, { altitude: 111 }, [0, 0, 0]);
ok("STEEPER's run pilot flies only after release, and is shown the pursuit's own target", J(calls) === J([["own", 111], ["own", 800]]) && J(steer) === J([111, 111]));
ok("runPilotFor: the default sink is the trainer's own pilot (identity); 12 m/s is the PD autopilot with vsMax 12 and nothing else", T.runPilotFor(4, AF.pilot) === AF.pilot && (() => {
    const st = T.armArena(9, "steeper").arena.crafts[1].state; const t = { altitude: 200, heading: 1, airspeed: 45 };
    return J(T.runPilotFor(12, AF.pilot)(st, t, [0, 0, 0])) === J(AF.decide(st, t, [0, 0, 0], { vsMax: 12 }).controls) && J(AF.decide(st, t, [0, 0, 0], { vsMax: 12 }).controls) !== J(AF.pilot(st, t, [0, 0, 0])); })());

console.log("\n3. THE ARENA (seed 9)");
const ar = T.armArena(9, "silent+shorter"), ah = T.armArena(9, "high");
ok("head-on, the parts trigger, 400 s, every fighter carries its arm's shape", ah.scenario.kind === "head-on" && ah.partsTrigger === true && ah.arena.seconds === 400 && ah.arena.crafts.slice(1).every((c) => c.shape === T.SHAPES.high) && ar.arena.crafts.slice(1).every((c) => c.shape === T.SHAPES.shorter));
ok("the gunners are silenced in the SILENT arms only", ar.arena.crafts[0].seats.every((s) => s.silenced) && !ah.arena.crafts[0].seats.some((s) => s.silenced));

console.log("\n4. THREE FIGHTS (seed 9)");
const three = ["high", "shorter", "steeper"].map((a) => T.flyArm(9, a));
ok("!! the first-pass check holds on seed 9", T.firstPass(three).filter((x) => !x.startsWith("silent")).length === 0);
const angHigh = ANG.flyArm(9, "high");
ok("!! HIGH here is the angle round's HIGH, fighter by fighter", J(angHigh.fighters.map((x) => [x.status, x.fired, x.killedAt])) === J(three[0].fighters.map((x) => [x.status, x.fired, x.killedAt])));
const rel = (f) => f.fighters.map((x) => x.releasedAt);
ok("!! seed 9, as flown when this gate was written: STEEPER releases where HIGH does and is lost sooner after it; SHORTER's two returners are lost before release",
    J(rel(three[0])) === J(rel(three[2])) && three[2].fighters.every((x, i) => x.releasedAt === null || x.killedAt < three[0].fighters[i].killedAt) && three[1].fighters.filter((x) => x.leftAt !== null).every((x) => x.releasedAt === null && x.status === "destroyed"), J(three.map((f) => f.fighters.map((x) => [x.releasedAt, x.killedAt && Math.round(x.killedAt)]))));
ok("losses carry a phase, and HIGH's second-pass losses on seed 9 are RELEASED", three.every((f) => f.losses.every((l) => ["FIRST", "HELD", "RELEASED"].includes(l.phase))) && three[0].losses.filter((l) => l.phase !== "FIRST").every((l) => l.phase === "RELEASED"));

console.log("\n5. THE READINGS (planted)");
const fx = (id, o) => ({ id, status: "airborne", fired: 0, killedAt: null, collidedWith: null, leftAt: 20, backAt: 150, releasedAt: 160, firstSecondShot: null, firedSecond: 0, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 12 }, (_, i) => ({ seed: i, arm: a, t: 400, roundsHit: 0, secondHits: (spec[a] || {}).hit && i < spec[a].hit ? 1 : 0, bomberStatus: "airborne", losses: [],
    fighters: [1, 2, 3].map((id) => fx(id, { firedSecond: (spec[a] || {}).fire && i * 3 + id <= spec[a].fire ? 3 : 0, status: (spec[a] || {}).lost && i * 3 + id <= spec[a].lost ? "destroyed" : "airborne", killedAt: 170 })) })));
let R = T.reading(plant({ high: { lost: 30 }, steeper: { fire: 10, hit: 6, lost: 22 }, shorter: { fire: 9, hit: 5, lost: 23 } }));
ok("STEEPER at exactly the bars -> all three readings", R.steeper.fire === "IT GETS TO FIRE" && R.steeper.hurts === "IT HURTS THE BOMBER" && R.steeper.lives === "IT LIVES LONGER", J(R.steeper));
ok("SHORTER one short of each bar -> NOT SHOWN three times", R.shorter.fire === "NOT SHOWN" && R.shorter.hurts === "NOT SHOWN" && R.shorter.lives === "NOT SHOWN", J(R.shorter));
ok("report is the readings' per-arm table, for any arm list (2026-12-09: the short-dive round reads its own arms with it)", J(T.report(plant({ high: { lost: 30 } }))) === J(T.reading(plant({ high: { lost: 30 } })).per) && Object.keys(T.report(plant({}), ["high"])).join() === "high");
ok("the run's length: release to loss (10 s here)", R.per.high.medianRunS === 10 && R.void.length === 0);

console.log("\n6. THE COMMAND");
const src = fs.readFileSync(path.join(HERE, "bomberDiveShape.mjs"), "utf8"), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("it refuses to fly again once its record exists, and writes to brain/rig-results/bomber-dive-shape.json", /if \(fs\.existsSync\(OUT\)\)[^\n]*process\.exit\(1\)/.test(codeOnly(src)) && T.OUT.endsWith(path.join("brain", "rig-results", "bomber-dive-shape.json")));
ok("it uses the angle round's height rule, imported, not a copy", /ANG\.heightRule\(/.test(src) && !/function heightRule/.test(src));
ok("this gate flies no seed of the round (only seed 9)", ![...me.matchAll(/(?:flyArm|armArena|build)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));

console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
