// WebGLEngine/tools/ship/bomberLevelBreakReach-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberLevelBreakReach.mjs (docs/BOMBER-LEVELBREAK-REACH.md). Run: node tools/ship/bomberLevelBreakReach-selfcheck.mjs (~14 s; seeds 15 and 22 only, no seed of the round).
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   LV1 LEVEL arms flown without the level break               -> 1 red (seed 22)
//   LV2 the STERN condition built head-on                      -> 3 red (constants, the start row, seed 22)
//   LV3 S2P flown with regular gunners                         -> 1 red (the constants row only: head-on on seed 22, perfect gunners fly the same fight as regular, as the reach round found on seed 15)
//   LV4 reading 4's bar of 12 jets lowered to 1                -> 1 red (the readings row)
"use strict";
import "./recordedPow.mjs";   // first: the recorded flights are node 22's, whose Math.pow this is
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberLevelBreakReach.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132], [5201, 5232], [5301, 5332]];
ok("!! seeds 5401-5432, fresh in the bomber line; three conditions; six arms", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5401 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.CONDITIONS) === J({ stern: { kind: "stern", scale: 4, gunners: "regular" }, s2p: { kind: "head-on", scale: 2, gunners: "perfect" }, s4p: { kind: "head-on", scale: 4, gunners: "perfect" } }) &&
    J(T.ARMS) === J(["pitch-stern", "level-stern", "pitch-s2p", "level-s2p", "pitch-s4p", "level-s4p"]) && path.basename(T.OUT) === "bomber-levelbreak-reach.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-LEVELBREAK-REACH.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5401-5432/.test(note) && /\*\*STERN:\*\* the stern start, scale 4, `regular`/.test(note) && /\*\*S2P:\*\* head-on, scale 2, `perfect`/.test(note));
const ahead = (a) => { const { arena } = T.armArena(15, a), b = arena.crafts[0], h = Math.atan2(b.state.vel[1], b.state.vel[0]); return arena.crafts.slice(1).map((c) => Math.sign((c.state.pos[0] - b.state.pos[0]) * Math.cos(h) + (c.state.pos[1] - b.state.pos[1]) * Math.sin(h))); };
ok("!! STERN starts behind the bomber, S2P and S4P ahead", J(ahead("level-stern")) === J([-1, -1, -1]) && J(ahead("level-s2p")) === J([1, 1, 1]) && J(ahead("pitch-s4p")) === J([1, 1, 1]));
const row = (f) => [f.bomberStatus, f.levelChanged, f.hits, f.fighters.map((x) => [x.status, x.firedPerAttack])], s22 = T.ARMS.map((a) => T.flyArm(22, a));
ok("!! seed 22 as flown when this gate was written (seen before the round, said in the RESULT): head-on at scale 2 LEVEL turns PITCH's ram into a kill; astern and at scale 4 it changes no outcome",
    J(s22.map(row)) === J([["destroyed", 0, [], [["airborne", [15]], ["airborne", [57]], ["airborne", [0]]]], ["destroyed", 0, [], [["airborne", [15]], ["airborne", [57]], ["airborne", [0]]]],
        ["collided", 0, [{ jet: 3, hit: "bomber" }], [["airborne", [21]], ["collided", [8]], ["airborne", [27]]]], ["destroyed", 13, [], [["airborne", [21, 16]], ["airborne", [3, 0]], ["airborne", [27, 0]]]],
        ["destroyed", 0, [], [["airborne", [0, 0]], ["airborne", [28, 0]], ["airborne", [23, 16]]]], ["destroyed", 19, [], [["airborne", [0, 0]], ["airborne", [28, 0]], ["airborne", [23, 16]]]]]), J(s22.map(row)));
const fx = (fp, st) => ({ id: 1, status: st, firedPerAttack: [fp] });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, downAt: 15, levelChanged: 1, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    hits: i >= spec[a].shot && i < spec[a].shot + spec[a].ram ? [{ jet: 3, hit: "bomber" }] : [], fighters: [0, 1, 2].map((k) => fx(5, i * 3 + k < spec[a].lost ? "destroyed" : "airborne")) })));
const sp = { "pitch-stern": { shot: 32, ram: 0, lost: 2 }, "level-stern": { shot: 30, ram: 0, lost: 14 }, "pitch-s2p": { shot: 26, ram: 4, lost: 0 }, "level-s2p": { shot: 20, ram: 0, lost: 0 }, "pitch-s4p": { shot: 32, ram: 0, lost: 0 }, "level-s4p": { shot: 29, ram: 3, lost: 13 } }, R = T.reading(plant(sp));
ok("the readings, each LEVEL arm against its own condition's PITCH: the gunners at 12 more jets (14 vs 2 is; 13 vs 0 is); harm at 3 more rams; 24 shot down; 6 fewer down in all",
    R.stern.r4 === "THE GUNNERS TAKE MORE JETS" && R.stern.r2 === "GUNFIRE STILL WINS" && R.s2p.r2 === "NOT SHOWN" && R.s2p.r3 === "IT COSTS THE KILL" && R.s2p.r1 === "NOT SHOWN" && R.s4p.r1 === "THE LEVEL BREAK ADDS RAMS" && R.s4p.r4 === "THE GUNNERS TAKE MORE JETS" &&
    T.reading(plant({ ...sp, "level-stern": { shot: 30, ram: 0, lost: 13 } })).stern.r4 === "NOT SHOWN" && T.report(plant(sp))["level-stern"].toGunners === 14, J([R.stern, R.s2p, R.s4p]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberLevelBreakReach.mjs"), "utf8")), me = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("LEVEL BREAK is the scale-2 round's own, imported; the line-up arena's kind and gunners options; refuses to fly twice; this gate flies no seed of the round", /x\.pilot = LB\.levelPilot\(x\.pilot, b, x\)/.test(src) &&
    /\{ kind: C\.kind, gunners: C\.gunners, basePilot: SW\.pilotOf\(SW\.GAINS\["stern-pitch"\]\) \}/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
