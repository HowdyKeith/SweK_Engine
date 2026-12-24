// WebGLEngine/tools/ship/bomberLevelBreakScales-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLevelBreakScales.mjs (docs/BOMBER-LEVELBREAK-SCALES.md). Run: node tools/ship/bomberLevelBreakScales-selfcheck.mjs (~10 s; seeds 15 and 22 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   Z1 LEVEL arms flown without the level break                -> 1 red (seed 22: no targets changed)
//   Z2 every arm flown at scale 4                              -> 2 red (the scale row, seed 22)
//   Z3 reading 1's bar of 3 more rams lowered to 1             -> 2 red (constants, the readings row)
//   Z4 the checks without the first-attack check               -> 1 red (the readings row)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLevelBreakScales.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132], [5201, 5232]];
ok("!! seeds 5301-5332, fresh in the bomber line; four arms; 3 more rams to show harm", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5301 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["pitch-s3", "pitch-s3-level", "pitch-s4", "pitch-s4-level"]) && T.ADD_RAMS === 3 && path.basename(T.OUT) === "bomber-levelbreak-scales.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LEVELBREAK-SCALES.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5301-5332/.test(note) && /at least 3 more/.test(note));
const span = (a) => Math.round(T.armArena(15, a).arena.crafts[0].bomber.span * 10) / 10;
ok("!! each arm's bomber is its scale's (S3 smaller than S4)", span("pitch-s3") === span("pitch-s3-level") && span("pitch-s3") < span("pitch-s4") && span("pitch-s4") === span("pitch-s4-level"), J(T.ARMS.map(span)));
const row = (f) => [f.bomberStatus, f.levelChanged, f.hits, f.fighters.map((x) => [x.status, x.firedPerAttack])], s22 = T.ARMS.map((a) => T.flyArm(22, a)), s15 = T.ARMS.map((a) => T.flyArm(15, a));
ok("!! seeds 15 and 22 as flown when this gate was written (seen before the round, said in the RESULT): on 15 LEVEL never acts; on 22 it acts (21 and 19 targets) and changes no outcome",
    s15.every((f) => f.levelChanged === 0 && f.bomberStatus === "destroyed") && J(s22.map(row)) === J([["destroyed", 0, [{ jet: 2, hit: "jet" }, { jet: 3, hit: "jet" }], [["collided", [0]], ["collided", [29]], ["airborne", [22, 16]]]],
        ["destroyed", 21, [{ jet: 2, hit: "jet" }, { jet: 3, hit: "jet" }], [["collided", [0]], ["collided", [29]], ["airborne", [22, 16]]]], ["destroyed", 0, [], [["airborne", [0, 0]], ["airborne", [28, 0]], ["airborne", [23, 16]]]],
        ["destroyed", 19, [], [["airborne", [0, 0]], ["airborne", [28, 0]], ["airborne", [23, 16]]]]]), J(s22.map(row)));
const fx = (fp) => ({ id: 1, status: "airborne", firedPerAttack: [fp] });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, downAt: 15, levelChanged: 1, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    hits: i >= spec[a].shot && i < spec[a].shot + spec[a].ram ? [{ jet: 3, hit: "bomber" }] : [], fighters: [fx(i < spec[a].firing ? 5 : 0)] })));
const sp = { "pitch-s3": { shot: 32, ram: 0, firing: 32 }, "pitch-s3-level": { shot: 26, ram: 3, firing: 32 }, "pitch-s4": { shot: 32, ram: 0, firing: 32 }, "pitch-s4-level": { shot: 24, ram: 2, firing: 10 } }, R = T.reading(plant(sp));
ok("the readings: 3 more rams is harm (2 is not); 24 shot down; 6 fewer down in all; an arm whose jets mostly never fire their first attack is VOID",
    R.s3.r1 === "THE LEVEL BREAK ADDS RAMS" && R.s3.r2 === "GUNFIRE STILL WINS" && R.s3.r3 === "NOT SHOWN" && R.s4.checks.level === false && R.s4.r1 === "VOID" && R.s4.r3 === "VOID" &&
    T.reading(plant({ ...sp, "pitch-s4-level": { shot: 24, ram: 2, firing: 32 } })).s4.r1 === "NOT SHOWN" && T.reading(plant({ ...sp, "pitch-s4-level": { shot: 24, ram: 2, firing: 32 } })).s4.r3 === "IT COSTS THE KILL" &&
    T.report(plant(sp))["pitch-s4-level"].firedFirst === 10, J([R.s3, R.s4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLevelBreakScales.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("LEVEL BREAK is the scale-2 round's own, imported; the pitch-gain pilot; refuses to fly twice; this gate flies no seed of the round", /c\.pilot = LB\.levelPilot\(c\.pilot, b, c\)/.test(src) && /basePilot: SW\.pilotOf\(SW\.GAINS\["stern-pitch"\]\)/.test(src) &&
    /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
