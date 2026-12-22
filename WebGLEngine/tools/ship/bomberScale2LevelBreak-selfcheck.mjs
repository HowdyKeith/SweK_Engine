// WebGLEngine/tools/ship/bomberScale2LevelBreak-selfcheck.mjs -- UNNUMBERED (the version is chosen at ship time)
//
// The gate for tools/ship/bomberScale2LevelBreak.mjs (docs/BOMBER-SCALE2-LEVELBREAK.md). Run: node tools/ship/bomberScale2LevelBreak-selfcheck.mjs (~12 s; seeds 15, 11 and 22 only, no seed of the round).
// SAID PLAINLY: seed 22 (not a round seed) was searched out while writing this, as the first seed from 16 on where PITCH-S2 rams; there LEVEL turns the ram into a kill. Seen before the round.
// SABOTAGED 2026-12-22, before any fight of the round, each restored after:
//   V1 the band narrowed to 0.3 m                              -> 3 red (constants, the stand-in row, seed 22)
//   V2 the level break dives instead of climbing               -> 3 red (the stand-in row, seeds 22 and 11)
//   V3 the level break applied without the break test          -> 4 red (the stand-in row, seeds 22 and 11, the source row)
//   V4 reading 4 without "at least 4 fewer"                    -> 1 red (the readings row)
"use strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as T from "./bomberScale2LevelBreak.mjs";
import * as SH from "./bomberScale4Sharp.mjs";
import * as F from "../../physics/mechanics/flightModel6dof.mjs";
import { noComments } from "./sourceScan.mjs";   // the refusal must be in the code: read raw, a commented-out one passed (2026-12-22)

const HERE = path.dirname(fileURLToPath(import.meta.url)), J = JSON.stringify;
let fails = 0;
function ok(name, cond, detail) { console.log(`  ${cond ? "PASS" : "FAIL"}  ${name}${detail ? "   " + detail : ""}`); if (!cond) fails++; }
const used = [[1, 5], [101, 108], [201, 216], [301, 316], [401, 432], [501, 532], [601, 632], [701, 732], [801, 832], [901, 932], [1001, 1032], [1101, 1132], [1201, 1232], [1301, 1303], [1401, 1432], [1501, 1532], [1601, 1632], [1701, 1732], [1801, 1816], [1901, 1932], [2001, 2032], [2101, 2132], [2201, 2232], [2301, 2332], [2401, 2432], [2601, 2632], [2701, 2732], [2801, 2832], [2901, 2932], [3001, 3032], [3101, 3132], [3201, 3232], [3301, 3332], [3401, 3432], [3501, 3532], [3601, 3632], [3701, 3732], [3801, 3832], [3901, 3932], [4001, 4032], [4101, 4132], [4201, 4232], [4301, 4332], [4401, 4432], [4501, 4532], [4601, 4632], [4701, 4732], [4801, 4832], [4901, 4932], [5001, 5032], [5101, 5132]];
ok("!! seeds 5201-5232, fresh in the bomber line; three arms; a 3 m band", J(T.SEEDS) === J(Array.from({ length: 32 }, (_, i) => 5201 + i)) && T.SEEDS.every((s) => used.every(([a, b]) => s < a || s > b)) &&
    J(T.ARMS) === J(["pitch-s2", "pitch-s2-level", "pitch-s2-spaced-level"]) && T.BAND_M === 3 && path.basename(T.OUT) === "bomber-scale2-levelbreak.json");
const note = fs.readFileSync(path.join(HERE, "..", "..", "..", "docs", "BOMBER-SCALE2-LEVELBREAK.md"), "utf8");
ok("the registration says the same", /Fresh seeds 5201-5232/.test(note) && /within \*\*3 m\*\* of the bomber's centre height/.test(note) && /at least 3 fewer/.test(note));
const { arena } = SH.armArena(15, "sharp"), jet = arena.crafts[1], bom = arena.crafts[0], seen = [], inner = (s, t) => { seen.push(t.altitude); return t; };
const stand = (x) => ({ status: "airborne", bomber: bom.bomber, state: { ...bom.state, pos: [x, 0, 1000], vel: [-100, 0, 0] } }), me = (z) => F.createState({ pos: [0, 0, z], speed: 170 }), tgt = { heading: 0, altitude: 555, airspeed: 170 };
const cr = () => ({ spec: jet.spec, guide: jet.guide, aimPart: null });
const c1 = cr(); T.levelPilot(inner, stand(200), c1)(me(999), tgt, [0, 0, 0]); T.levelPilot(inner, stand(200), cr())(me(1002.5), tgt, [0, 0, 0]); T.levelPilot(inner, stand(200), cr())(me(995), tgt, [0, 0, 0]); T.levelPilot(inner, stand(900), cr())(me(999), tgt, [0, 0, 0]);
ok("!! inside the break: 1 m below the centre climbs (1089), 2.5 m above climbs (1092.5); 5 m below is the break's own ask; outside the break untouched; changes counted", J(seen) === J([1089, 1092.5, 555, 555]) && c1.levelChanged === 1, J(seen));
const row = (f) => [f.bomberStatus, f.levelChanged, f.hits, f.fighters.map((x) => [x.status, x.firedPerAttack])];
const s22 = T.ARMS.map((a) => T.flyArm(22, a)), s11 = T.ARMS.map((a) => T.flyArm(11, a));
ok("!! seed 22 (searched out, seen before the round): PITCH-S2 rams; LEVEL and SPACED LEVEL turn the ram into a kill (13 and 14 targets changed)", J(s22.map(row)) === J([["collided", 0, [{ jet: 3, hit: "bomber" }], [["airborne", [21]], ["collided", [8]], ["airborne", [27]]]],
    ["destroyed", 13, [], [["airborne", [21, 16]], ["airborne", [3, 0]], ["airborne", [27, 0]]]], ["destroyed", 14, [], [["airborne", [21, 27]], ["airborne", [2, 0]], ["airborne", [15, 0]]]]]), J(s22.map(row)));
ok("!! seed 11 (seen before the round): LEVEL alone keeps PITCH-S2's jet-jet collision and changes nothing; SPACED LEVEL has none", J(s11.map(row)) === J([["destroyed", 0, [{ jet: 2, hit: "jet" }, { jet: 4, hit: "jet" }], [["collided", [5]], ["airborne", [23, 12]], ["collided", [28]]]],
    ["destroyed", 0, [{ jet: 2, hit: "jet" }, { jet: 4, hit: "jet" }], [["collided", [5]], ["airborne", [23, 12]], ["collided", [28]]]], ["destroyed", 9, [], [["airborne", [30, 19]], ["airborne", [3, 0]], ["airborne", [15, 0]]]]]), J(s11.map(row)));
const fx = (st) => ({ id: 1, status: st, aimPart: null, firedPerAttack: [5, 1] });
const plant = (spec) => T.ARMS.flatMap((a) => Array.from({ length: 32 }, (_, i) => ({ seed: i, arm: a, levelChanged: 1, bomberStatus: i < spec[a].shot ? "destroyed" : i < spec[a].shot + spec[a].ram ? "collided" : "airborne",
    hits: [...(i < spec[a].jj ? [{ jet: 2, hit: "jet" }] : []), ...(i >= spec[a].shot && i < spec[a].shot + spec[a].ram ? [{ jet: 3, hit: "bomber" }] : [])], fighters: [fx("airborne")] })));
const sp = { "pitch-s2": { shot: 23, ram: 7, jj: 8 }, "pitch-s2-level": { shot: 27, ram: 3, jj: 8 }, "pitch-s2-spaced-level": { shot: 22, ram: 5, jj: 2 } }, R = T.reading(plant(sp));
const Rn = T.reading(plant({ ...sp, "pitch-s2": { shot: 23, ram: 7, jj: 3 }, "pitch-s2-spaced-level": { shot: 22, ram: 5, jj: 1 } }));
ok("the readings against PITCH-S2: 3 fewer rams; 24 shot down; 6 fewer down in all; SPACED LEVEL's jet collisions at half and 4 fewer (3 to 1 is half but not 4 fewer)",
    R.valid && R["pitch-s2-level"].r1 === "THE LEVEL BREAK TAKES OUT THE RAMS" && R["pitch-s2-level"].r2 === "GUNFIRE STILL WINS" && R["pitch-s2-level"].r3 === "NOT SHOWN" && R["pitch-s2-spaced-level"].r1 === "NOT SHOWN" &&
    R["pitch-s2-spaced-level"].r4 === "THE JET COLLISIONS FALL" && Rn["pitch-s2-spaced-level"].r4 === "NOT SHOWN" && R.per["pitch-s2-level"].levelChanged === 32 && T.report(plant(sp))["pitch-s2-spaced-level"].jetJet === 2 && J(T.armArena(15, "pitch-s2-spaced-level").arena.crafts.slice(1).map((c) => c.aimPart ?? null)) === J([null, "left wing tip", "right wing tip"]), J([R["pitch-s2-level"], R["pitch-s2-spaced-level"], Rn["pitch-s2-spaced-level"].r4]));
const src = noComments(fs.readFileSync(path.join(HERE, "bomberScale2LevelBreak.mjs"), "utf8")), me2 = fs.readFileSync(fileURLToPath(import.meta.url), "utf8");
ok("the break test is the pursuit's own; the reach round's PITCH-S2 arena underneath; refuses to fly twice; this gate flies no seed of the round", /D\.pursuit\(state, CB\.aimState\(craft, bomber\), craft\.spec, craft\.guide\)\.breaking/.test(src) &&
    /PR\.armArena\(seed, "pitch-s2"\)/.test(src) && /if \(fs\.existsSync\(OUT\)\)[^\n]*not flown again/.test(src) && ![...me2.matchAll(/(?:flyArm|armArena)\(\s*(\d+)/g)].some((m) => T.SEEDS.includes(Number(m[1]))));
console.log(fails ? `\n${fails} FAIL` : "\nall checks pass");
process.exit(fails ? 1 : 0);
