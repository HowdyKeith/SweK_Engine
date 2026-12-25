// WebGLEngine/tools/ship/bomberScale4ClimbBreak-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale4ClimbBreak.mjs (docs/BOMBER-SCALE4-CLIMBBREAK.md). Run: node tools/ship/bomberScale4ClimbBreak-selfcheck.mjs (~6 s; seed 15 only, no seed of the round).
// SABOTAGED 2026-12-21, before any fight of the round, each restored after:
//   C1 the break asks own - 90 m (always dives)                -> 2 red (the stand-in break row, seed 15)
//   C2 ALWAYS CLIMB never put on the fighters                   -> 2 red (the arms row, seed 15)
//   C3 every tick climbs, not only break ticks                  -> 2 red (the stand-in break row, seed 15)
//   C4 reading 4's "three times SHARP's" made "once"            -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale4ClimbBreak.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732]];
ok("!! seeds 3801-3832, fresh in the bomber line; arms BASE, SHARP, SHARP CLIMB", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 3801 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["base", "sharp", "sharp-climb"]) && path.basename(T.OUT) === "bomber-scale4-climbbreak.json");
const noteRaw = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE4-CLIMBBREAK.md"), "utf8"), note = noteRaw.replace(/\s+/g, " ");
ok("the registration says the same", /Fresh seeds 3801-3832/.test(note) && /\*\*altitude = the jet's own altitude \+ 90 m\*\*/.test(note) && /At least three times SHARP's/.test(note));
// ALWAYS CLIMB on a real jet of the round, against a stand-in bomber
const { arena } = T.armArena(15, "sharp-climb"), jet = arena.crafts[1], bom = arena.crafts[0];
ok("!! the fighters fly ALWAYS CLIMB in SHARP CLIMB only; no fighter aims at a named part (the arena's aim state is the bomber's own); the jet's break: 300 m, 40 m/s, 90 m", arena.crafts.slice(1).every((c) => c.climbChanged === 0 && c.aimPart === null) &&
    T.armArena(15, "sharp").arena.crafts.slice(1).every((c) => c.climbChanged === undefined) && jet.guide.breakRange === 300 && jet.guide.breakClosing === 40 && jet.guide.breakClimb === 90);
const seen = [], inner = (s, t) => { seen.push(t.altitude); return t; }, craft = { spec: jet.spec, guide: jet.guide, aimPart: null };
const P = T.climbPilot(inner, { status: "airborne", bomber: bom.bomber, state: { ...bom.state, pos: [200, 0, 1000], vel: [-100, 0, 0] } }, craft);
const me = (z, x = 0) => F.createState({ pos: [x, 0, z], speed: 170 }), tgt = { heading: 0, altitude: 555, airspeed: 170 };
P(me(995), tgt, [0, 0, 0]); P(me(1005), tgt, [0, 0, 0]); P(me(995, -900), tgt, [0, 0, 0]);
const Pd = T.climbPilot(inner, { status: "destroyed", bomber: bom.bomber, state: { ...bom.state, pos: [200, 0, 1000], vel: [-100, 0, 0] } }, { ...craft }); Pd(me(995), tgt, [0, 0, 0]);
ok("!! inside the break, below the bomber: asked own + 90 (1085), not a dive; above it: own + 90 (1095); outside 300 m, or with the bomber down: the target untouched; changed targets counted", J(seen) === J([1085, 1095, 555, 555]) && craft.climbChanged === 2, J([seen, craft.climbChanged]));
const three = T.ARMS.map((a) => T.flyArm(15, a)), row = (f) => [f.bomberStatus, f.roundsHit, f.climbChanged, f.fighters.map((x) => [x.status, x.extra.firedPerAttack])];
ok("!! seed 15 as flown when this gate was written (seen before the round, said in the RESULT): SHARP CLIMB shoots the bomber down, its first pass fires 18 rounds, 88 targets changed",
    J(three.map(row)) === J([["collided", 36, 0, [["airborne", [9]], ["airborne", [0]], ["collided", [27]]]], ["destroyed", 60, 0, [["airborne", [1, 22]], ["airborne", [2, 10]], ["airborne", [16, 15]]]],
        ["destroyed", 60, 88, [["airborne", [0, 24]], ["airborne", [2, 0]], ["airborne", [16, 22]]]]]), J(three.map(row)));
const fx = (fp, o = {}) => ({ id: 1, status: "airborne", fired: 5, leftAt: 20, collidedWith: null, extra: { attacks: 2, firedPerAttack: [fp, 2], takenAtSecond: 3, handBacks: [{ linedUp: true }] }, ...o });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, roundsHit: 10, climbChanged: 0, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne", fighters: [1, 2, 3].map((id) => fx(spec[a].fp, { id })) })));
const R = T.reading(plant({ base: { shot: 25, ram: 7, fp: 10 }, sharp: { shot: 17, ram: 0, fp: 1 }, "sharp-climb": { shot: 26, ram: 1, fp: 5 } }));
const Rlow = T.reading(plant({ base: { shot: 25, ram: 7, fp: 10 }, sharp: { shot: 17, ram: 0, fp: 2 }, "sharp-climb": { shot: 26, ram: 1, fp: 5 } }));
ok("the readings: the ram round's three against BASE, and the first pass at half BASE's and three times SHARP's (5 of 10 and 3x 1 fires again; against SHARP's 2 it does not)",
    R["sharp-climb"].r1 === "IT TAKES OUT THE RAMS" && R["sharp-climb"].r2 === "GUNFIRE STILL WINS" && R["sharp-climb"].r3 === "NOT SHOWN" && R["sharp-climb"].r4 === "THE FIRST PASS FIRES AGAIN" &&
    Rlow["sharp-climb"].r4 === "NOT SHOWN" && R.sharp.r3 === "IT COSTS THE KILL" && T.report(plant({ base: { shot: 25, ram: 7, fp: 10 }, sharp: { shot: 17, ram: 0, fp: 1 }, "sharp-climb": { shot: 26, ram: 1, fp: 5 } }))["sharp-climb"].firstPassFired === 480, J([R["sharp-climb"], Rlow["sharp-climb"].r4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale4ClimbBreak.mjs"), "utf8")), me2 = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the break test is the pursuit's own, on the craft's guide; the ram round's reading; refuses to fly twice; this gate flies no seed of the round",
    /D\.pursuit\(state, aimState\(craft, bomber\), craft\.spec, craft\.guide\)\.breaking/.test(src) && /S4\.reading\(fights, ARMS\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) &&
    ![...me2.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
